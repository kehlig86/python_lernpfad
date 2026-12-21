import { useState } from 'react';
import type { SchrittStand } from '../lib/fortschritt';
import { normalisiereAusgabe, startFuer, type Niveau, type Schritt } from '../lib/lektion';
import { NIVEAU_INFO } from '../lib/niveau';
import { pyRunner, type Ergebnis, type RunnerZustand } from '../lib/pyRunner';
import { CodeEditor } from './CodeEditor';
import { Markdown } from './Markdown';
import { Protokoll, StatusChip } from './Protokoll';

export type StandAenderung = Partial<SchrittStand> | ((stand: SchrittStand) => Partial<SchrittStand>);

interface SchrittProps {
  schritt: Schritt;
  stand: SchrittStand;
  niveau: Niveau;
  pyZustand: RunnerZustand;
  weiterText: string;
  onStand: (aenderung: StandAenderung) => void;
  onWeiter: () => void;
}

function ladefehlerErgebnis(fehler: unknown): Ergebnis {
  return {
    status: 'fehler',
    ausgabe: '',
    meldung: `Python konnte nicht geladen werden: ${fehler instanceof Error ? fehler.message : String(fehler)}`,
    traceback: '',
    zeile: null,
    dauerMs: 0,
  };
}

function AusfuehrenKnopf({ pyZustand, laeuft, onClick, text = 'Ausführen', gesperrt = false }: {
  pyZustand: RunnerZustand;
  laeuft: boolean;
  onClick: () => void;
  text?: string;
  gesperrt?: boolean;
}) {
  const bereit = pyZustand === 'bereit';
  return (
    <button type="button" className="knopf knopf-ausfuehren" onClick={onClick} disabled={!bereit || laeuft || gesperrt}>
      {pyZustand === 'laedt' ? 'Python lädt …' : laeuft ? 'Läuft …' : text}
      {bereit && !laeuft && !gesperrt && <kbd className="kbd-dunkel">Strg+Enter</kbd>}
    </button>
  );
}

/** "Warum ist das so?": für Einstieg und Basis eingeklappt, für Sicher offen. */
function Hintergrund({ text, niveau }: { text?: string; niveau: Niveau }) {
  if (!text) return null;
  return (
    <details className="hintergrund" open={niveau === 'sicher'}>
      <summary>Warum ist das so?</summary>
      <Markdown text={text} />
    </details>
  );
}

function TippLeiste({ tipps, gezeigt, fehlversuche, niveau, onZeigen }: {
  tipps: string[];
  gezeigt: number;
  fehlversuche: number;
  niveau: Niveau;
  onZeigen: () => void;
}) {
  if (!tipps.length) return null;
  const ab = NIVEAU_INFO[niveau].tippsAbFehlversuch;
  const frei = fehlversuche >= ab;
  const fehlen = ab - fehlversuche;
  return (
    <section className="tipps" aria-label="Tipps">
      {tipps.slice(0, gezeigt).map((tipp, i) => (
        <div key={i} className="tipp">
          <span className="tipp-nummer">Tipp {i + 1}</span>
          <Markdown text={tipp} />
        </div>
      ))}
      {gezeigt < tipps.length &&
        (frei ? (
          <button type="button" className="knopf knopf-tipp" onClick={onZeigen}>
            {gezeigt === 0 ? 'Tipp anzeigen' : 'Nächster Tipp'} ({gezeigt + 1} von {tipps.length})
          </button>
        ) : (
          <p className="tipp-gesperrt">
            Tipps gibt es nach {fehlen === 1 ? 'einem weiteren Fehlversuch' : `${fehlen} weiteren Fehlversuchen`}. Erst
            selbst probieren.
          </p>
        ))}
    </section>
  );
}

export function InfoSchritt({ schritt, niveau, weiterText, onWeiter }: SchrittProps) {
  return (
    <div className="info">
      <Markdown text={schritt.text} />
      <Hintergrund text={schritt.hintergrund} niveau={niveau} />
      <button type="button" className="knopf knopf-weiter" onClick={onWeiter}>
        {weiterText}
      </button>
    </div>
  );
}

export function VorhersageSchritt({ schritt, stand, niveau, pyZustand, weiterText, onStand, onWeiter }: SchrittProps) {
  const [ergebnis, setErgebnis] = useState<Ergebnis | null>(null);
  const [laeuft, setLaeuft] = useState(false);
  const vorhersage = stand.vorhersage ?? '';
  const leer = !vorhersage.trim();

  const vergleichen = async () => {
    if (laeuft || pyZustand !== 'bereit' || leer) return;
    setLaeuft(true);
    try {
      const e = await pyRunner.ausfuehren(schritt.code!);
      setErgebnis(e);
      const richtig = e.status === 'ok' && normalisiereAusgabe(e.ausgabe) === normalisiereAusgabe(vorhersage);
      // Gewertet wird die erste Vorhersage; danach darf man weiter ausprobieren.
      onStand((s) => (s.erledigt ? {} : { erledigt: true, versuche: 1, vorhersageRichtig: richtig }));
    } catch (fehler) {
      setErgebnis(ladefehlerErgebnis(fehler));
    } finally {
      setLaeuft(false);
    }
  };

  const richtig = ergebnis ? normalisiereAusgabe(ergebnis.ausgabe) === normalisiereAusgabe(vorhersage) : stand.vorhersageRichtig;

  return (
    <div className="aufgabe">
      <section className="lesen">
        <Markdown text={schritt.text} />
        <Hintergrund text={schritt.hintergrund} niveau={niveau} />
      </section>
      <section className="werkbank" aria-label="Werkbank">
        <div className="werkbank-kopf">
          <span className="datei">beispiel.py</span>
          <span className="werkbank-hinweis">nur lesen</span>
        </div>
        <CodeEditor wert={schritt.code!} label="Beispielcode, nur lesen" nurLesen />
        <label className="vorhersage">
          <span>Deine Vorhersage</span>
          <textarea
            value={vorhersage}
            rows={4}
            spellCheck={false}
            placeholder="Eine Zeile pro print()"
            onChange={(e) => onStand({ vorhersage: e.target.value })}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
                e.preventDefault();
                void vergleichen();
              }
            }}
          />
        </label>
        <div className="werkbank-aktionen">
          <AusfuehrenKnopf
            pyZustand={pyZustand}
            laeuft={laeuft}
            onClick={vergleichen}
            gesperrt={leer}
            text={leer ? 'Erst Vorhersage eintippen' : 'Ausführen und vergleichen'}
          />
          {stand.erledigt && (
            <button type="button" className="knopf knopf-weiter" onClick={onWeiter}>
              {weiterText}
            </button>
          )}
        </div>
        {(ergebnis || stand.erledigt) && (
          <section className="protokoll" aria-live="polite">
            <div className="protokoll-leiste">
              <StatusChip status={richtig ? 'bestanden' : 'nicht_bestanden'} />
              <span className="protokoll-titel">{richtig ? 'Vorhersage stimmt' : 'Vorhersage weicht ab'}</span>
            </div>
            {ergebnis?.status === 'ok' && (
              <div className="vergleich">
                <div className="protokoll-block">
                  <h3>Deine Vorhersage</h3>
                  <pre>{vorhersage}</pre>
                </div>
                <div className="protokoll-block">
                  <h3>Tatsächliche Ausgabe</h3>
                  <pre>{ergebnis.ausgabe}</pre>
                </div>
              </div>
            )}
            {ergebnis && ergebnis.status !== 'ok' && <p className="protokoll-meldung meldung-fail">{ergebnis.meldung}</p>}
            {schritt.erklaerung && <Markdown text={schritt.erklaerung} className="erklaerung" />}
          </section>
        )}
      </section>
    </div>
  );
}

export function AufgabeSchritt({ schritt, stand, niveau, pyZustand, weiterText, onStand, onWeiter }: SchrittProps) {
  const [ergebnis, setErgebnis] = useState<Ergebnis | null>(null);
  const [laeuft, setLaeuft] = useState(false);
  const [markerAktiv, setMarkerAktiv] = useState(false);
  const start = startFuer(schritt, niveau);
  const code = stand.code ?? start;
  const tippsGezeigt = stand.tippsGezeigt ?? 0;

  const ausfuehren = async (aktuellerCode = code) => {
    if (laeuft || pyZustand !== 'bereit') return;
    setLaeuft(true);
    try {
      const e = await pyRunner.ausfuehren(aktuellerCode, schritt.check);
      setErgebnis(e);
      setMarkerAktiv(true);
      // Versuche zählen nur bis zum ersten PASS; eine offene Lücke ist kein Versuch.
      onStand((s) => {
        if (s.erledigt || e.status === 'luecke') return {};
        const bestanden = e.status === 'bestanden';
        return { versuche: s.versuche + 1, erledigt: bestanden, ...(bestanden ? { mitLoesung: !!s.loesungGeladen } : {}) };
      });
    } catch (fehler) {
      setErgebnis(ladefehlerErgebnis(fehler));
    } finally {
      setLaeuft(false);
    }
  };

  const setzeCode = (neu: string, extra: Partial<SchrittStand> = {}) => {
    onStand({ code: neu, ...extra });
    setErgebnis(null);
    setMarkerAktiv(false);
  };

  // Musterlösung erst, wenn alle Tipps aufgedeckt sind und zwei Versuche gescheitert sind.
  const loesungAnbieten =
    !stand.erledigt && stand.versuche >= 2 && tippsGezeigt >= schritt.tipps.length && code !== schritt.loesung;

  return (
    <div className="aufgabe">
      <section className="lesen">
        <Markdown text={schritt.text} />
        <Hintergrund text={schritt.hintergrund} niveau={niveau} />
        {!stand.erledigt && (
          <TippLeiste
            tipps={schritt.tipps}
            gezeigt={tippsGezeigt}
            fehlversuche={stand.versuche}
            niveau={niveau}
            onZeigen={() => onStand((s) => ({ tippsGezeigt: (s.tippsGezeigt ?? 0) + 1 }))}
          />
        )}
      </section>
      <section className="werkbank" aria-label="Werkbank">
        <div className="werkbank-kopf">
          <span className="datei">dein_code.py</span>
          {code === schritt.loesung && <span className="werkbank-hinweis">Musterlösung geladen</span>}
        </div>
        <CodeEditor
          wert={code}
          label="Dein Python-Code"
          fehlerZeile={markerAktiv ? ergebnis?.zeile : null}
          fehlerText={ergebnis?.meldung}
          onAenderung={(neu) => {
            if (neu !== code) {
              onStand({ code: neu });
              setMarkerAktiv(false);
            }
          }}
          onAusfuehren={(aktuell) => void ausfuehren(aktuell)}
        />
        <div className="werkbank-aktionen">
          <AusfuehrenKnopf pyZustand={pyZustand} laeuft={laeuft} onClick={() => void ausfuehren()} />
          <button type="button" className="knopf knopf-leise" onClick={() => setzeCode(start)} disabled={code === start}>
            Code zurücksetzen
          </button>
          {loesungAnbieten && (
            <button type="button" className="knopf knopf-leise" onClick={() => setzeCode(schritt.loesung!, { loesungGeladen: true })}>
              Musterlösung laden
            </button>
          )}
          {stand.erledigt && (
            <button type="button" className="knopf knopf-weiter" onClick={onWeiter}>
              {weiterText}
            </button>
          )}
        </div>
        <Protokoll ergebnis={ergebnis} laeuft={laeuft} bereitsBestanden={stand.erledigt} />
      </section>
    </div>
  );
}
