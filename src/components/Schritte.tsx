import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { beobachteSchmal, istSchmal } from '../lib/ansicht';
import type { SchrittStand } from '../lib/fortschritt';
import type { StandAenderung } from '../lib/fortschrittReducer';
import { editorSprache, laufDateien, startFuer, type Niveau, type Schritt, type Vergleich } from '../lib/lektion';
import { mischen } from '../lib/mischen';
import { NIVEAU_INFO } from '../lib/niveau';
import { pyRunner, type Ergebnis, type RunnerZustand } from '../lib/pyRunner';
import { AUSFUEHREN_TASTE } from '../lib/tasten';
import { BefehlZeile } from './BefehlZeile';
import { Beilagen, Seiten } from './Beilagen';
import { CodeEditor } from './CodeEditor';
import { ErstHinweis, hinweisErledigt } from './ErstHinweis';
import { Markdown, MarkdownZeile } from './Markdown';
import { Merksatz, Protokoll, StatusChip } from './Protokoll';
import { VergleichAnzeige } from './VergleichAnzeige';
import { ladefehlerErgebnis, useVorhersage, VorhersageEingabe } from './Vorhersage';
import { WerkbankKopf } from './WerkbankKopf';


export interface SchrittProps {
  schritt: Schritt;
  stand: SchrittStand;
  niveau: Niveau;
  pyZustand: RunnerZustand;
  weiterText: string;
  onStand: (aenderung: StandAenderung) => void;
  onWeiter: () => void;
  /** Gescheiterter Versuch vor dem ersten PASS, fürs Fehlerprotokoll. */
  onFehlversuch?: (ergebnis: Ergebnis, code: string) => void;
  /** Letzter Schritt der Lektion: Dann gibt es kein „Später erledigen“. */
  istLetzter?: boolean;
}

/** Status, die als gescheiterter Versuch ins Fehlerprotokoll gehen. Eine offene Lücke ist kein Versuch. */
export const FEHLVERSUCH: Ergebnis['status'][] = ['fehler', 'nicht_bestanden', 'timeout'];


export function AusfuehrenKnopf({ pyZustand, laeuft, onClick, text = 'Ausführen', gesperrt = false, robot = false }: {
  pyZustand: RunnerZustand;
  laeuft: boolean;
  onClick: () => void;
  text?: string;
  gesperrt?: boolean;
  /** Robot-Schritt: erst ausführbar, wenn Robot Framework geladen ist. */
  robot?: boolean;
}) {
  const robotZustand = useSyncExternalStore(pyRunner.abonnieren, () => pyRunner.aktuellerRobotZustand);
  // Lädt Robot Framework noch, wartet der Knopf sichtbar darauf; schlägt das Laden fehl, bleibt er aktiv und lädt beim Klick neu.
  const robotLaedt = robot && pyZustand === 'bereit' && (robotZustand === 'laedt' || robotZustand === 'aus');
  const bereit = pyZustand === 'bereit' && !robotLaedt;
  return (
    <button
      type="button"
      className={`knopf knopf-ausfuehren${gesperrt && bereit && !laeuft ? ' knopf-noch-nicht' : ''}${laeuft || pyZustand === 'laedt' || robotLaedt ? ' knopf-laeuft' : ''}`}
      onClick={onClick}
      disabled={!bereit || laeuft || gesperrt}
      aria-busy={laeuft || pyZustand === 'laedt' || robotLaedt || undefined}
    >
      {pyZustand === 'laedt' || pyZustand === 'aus' ? 'Startet …' : robotLaedt ? 'Robot Framework lädt …' : laeuft ? 'Läuft …' : text}
      {bereit && !laeuft && !gesperrt && <kbd className="kbd-dunkel nur-tastatur">{AUSFUEHREN_TASTE}+Enter</kbd>}
    </button>
  );
}

/** "Warum ist das so?": für Einstieg und Basis eingeklappt, für Sicher offen. */
export function Hintergrund({ text, niveau }: { text?: string; niveau: Niveau }) {
  if (!text) return null;
  return (
    <details className="hintergrund" open={niveau === 'sicher'}>
      <summary>Warum ist das so?</summary>
      <Markdown text={text} />
    </details>
  );
}

/** So viel vom Protokoll soll nach dem Ausführen mindestens zu sehen sein: Ergebnis und Meldung. */
const PROTOKOLL_SICHTBAR_PX = 180;

/** Nach dem Ausführen das Ergebnis ins Bild holen, statt die Lernenden danach suchen zu lassen: am Handy ganz, am Laptop den Anfang. */
function ergebnisZeigen(werkbank: HTMLElement | null) {
  if (!werkbank) return;
  const behavior = matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
  requestAnimationFrame(() => {
    const protokoll = werkbank.querySelector('.protokoll');
    if (!protokoll) return;
    if (istSchmal()) return protokoll.scrollIntoView({ block: 'nearest', behavior });
    const fehlt = protokoll.getBoundingClientRect().top + PROTOKOLL_SICHTBAR_PX - window.innerHeight;
    if (fehlt > 0) window.scrollBy({ top: fehlt, behavior });
  });
}

/** Breit oder schmal: steuert, wo die Tipps stehen. */
export function useSchmal(): boolean {
  const [schmal, setSchmal] = useState(istSchmal);
  useEffect(() => beobachteSchmal(setSchmal), []);
  return schmal;
}

export function TippLeiste({ tipps, gezeigt, fehlversuche, niveau, onZeigen }: {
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
          <>
            {gezeigt === 0 && <ErstHinweis id="tipp">Hängst du fest? Die Tipps kommen der Reihe nach, jeder verrät etwas mehr.</ErstHinweis>}
            <button
              type="button"
              className="knopf knopf-tipp"
              onClick={() => {
                hinweisErledigt('tipp');
                onZeigen();
              }}
            >
              {gezeigt === 0 ? 'Tipp anzeigen' : 'Nächster Tipp'} ({gezeigt + 1} von {tipps.length})
            </button>
          </>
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
  const { ergebnis, vergleich: neuerVergleich, laeuft, vergleichen: pruefen } = useVorhersage(schritt.code!, schritt.denkfehler, schritt.sprache, laufDateien(schritt).dateien);
  const robot = schritt.sprache === 'robot';
  const vorhersage = stand.vorhersage ?? '';
  const leer = !vorhersage.trim();
  const werkbankRef = useRef<HTMLElement>(null);

  const vergleichen = async () => {
    if (laeuft || pyZustand !== 'bereit' || leer) return;
    const v = await pruefen(vorhersage);
    ergebnisZeigen(werkbankRef.current);
    // Gewertet wird die erste Vorhersage; danach darf man weiter ausprobieren.
    if (v) onStand((s) => (s.erledigt ? {} : { erledigt: true, versuche: 1, vorhersageRichtig: v.richtig }));
  };

  // Nach dem Neuladen gibt es kein Ergebnis mehr, aber die gespeicherte Wertung.
  const vergleich: Vergleich | null = neuerVergleich ?? (stand.erledigt ? { richtig: !!stand.vorhersageRichtig } : null);
  // Tipps vor der ersten Vorhersage: Gewertet wird nur ein Versuch, also gibt es keine Fehlversuche, nach denen sie kämen.
  // Auf Einstieg sofort, auf Basis und Sicher nicht (dort zählt das eigene Lesen).
  const schmal = useSchmal();
  const tippLeiste = !stand.erledigt && (
    <TippLeiste
      tipps={schritt.tipps}
      gezeigt={stand.tippsGezeigt ?? 0}
      fehlversuche={0}
      niveau={niveau}
      onZeigen={() => onStand((s) => ({ tippsGezeigt: (s.tippsGezeigt ?? 0) + 1 }))}
    />
  );

  return (
    <div className="aufgabe">
      <section className="lesen">
        <Markdown text={schritt.text} />
        <Hintergrund text={schritt.hintergrund} niveau={niveau} />
        <Seiten beilagen={schritt.beilagen} />
        {!schmal && tippLeiste}
      </section>
      <section className="werkbank" aria-label="Werkbank" ref={werkbankRef}>
        <WerkbankKopf datei={robot ? 'beispiel.robot' : 'beispiel.py'} hinweis="nur lesen" robot={robot} />
        <CodeEditor wert={schritt.code!} sprache={robot ? 'robotframework' : 'python'} label="Beispielcode, nur lesen" nurLesen />
        <Beilagen beilagen={schritt.beilagen} />
        <VorhersageEingabe
          wert={vorhersage}
          zeilen={4}
          robot={robot}
          onAenderung={(neu) => onStand({ vorhersage: neu })}
          onAbschicken={() => void vergleichen()}
        />
        <div className="werkbank-aktionen">
          <AusfuehrenKnopf
            pyZustand={pyZustand}
            laeuft={laeuft}
            onClick={() => {
              hinweisErledigt('vorhersage');
              void vergleichen();
            }}
            gesperrt={leer}
            text={leer ? 'Tippe zuerst deine Vorhersage' : 'Ausführen und vergleichen'}
            robot={robot}
          />
          {stand.erledigt && (
            <button type="button" className="knopf knopf-weiter" onClick={onWeiter}>
              {weiterText}
            </button>
          )}
        </div>
        {!stand.erledigt && (
          <ErstHinweis id="vorhersage" dunkel>
            Gewertet wird deine erste Vorhersage. Danach darfst du weiter ausprobieren.
          </ErstHinweis>
        )}
        <VergleichAnzeige vergleich={vergleich} ergebnis={ergebnis} vorhersage={vorhersage} erklaerung={schritt.erklaerung} />
      </section>
      {schmal && tippLeiste}
    </div>
  );
}

export function AufgabeSchritt({ schritt, stand, niveau, pyZustand, weiterText, onStand, onWeiter, onFehlversuch }: SchrittProps) {
  const [ergebnis, setErgebnis] = useState<Ergebnis | null>(null);
  const [laeuft, setLaeuft] = useState(false);
  const [markerAktiv, setMarkerAktiv] = useState(false);
  const [absturzErwartet, setAbsturzErwartet] = useState(false);
  const [nochStartcode, setNochStartcode] = useState(false);
  const start = startFuer(schritt, niveau);
  const code = stand.code ?? start;
  const tippsGezeigt = stand.tippsGezeigt ?? 0;
  const robot = schritt.sprache === 'robot';
  const befehl = stand.befehl ?? schritt.befehl;
  useEffect(() => {
    if (robot) pyRunner.robotVorbereiten();
  }, [robot]);

  const editorWert = useRef<(() => string) | null>(null);
  const werkbankRef = useRef<HTMLElement>(null);
  const ausfuehren = async (aktuellerCode = editorWert.current?.() ?? code) => {
    if (laeuft || pyZustand !== 'bereit') return;
    hinweisErledigt('ausfuehren');
    setLaeuft(true);
    try {
      const e = await pyRunner.ausfuehren(aktuellerCode, schritt.check, schritt.sprache, { befehl, ...laufDateien(schritt) });
      setErgebnis(e);
      setMarkerAktiv(true);
      ergebnisZeigen(werkbankRef.current);
      setAbsturzErwartet(schritt.typ === 'bug' && !stand.erledigt && stand.versuche === 0 && aktuellerCode === start);
      // Unveränderter Startcode ist Ausprobieren, kein Versuch: zählt nicht und bringt die Musterlösung nicht näher.
      // Ausnahme Fehlersuche: Dort ist der erste Lauf mit dem kaputten Code der gewollte erste Schritt.
      const unveraendert =
        schritt.typ !== 'bug' && aktuellerCode === start && befehl === schritt.befehl && !['bestanden', 'luecke'].includes(e.status);
      setNochStartcode(unveraendert && !stand.erledigt);
      if (!stand.erledigt && !unveraendert && FEHLVERSUCH.includes(e.status)) onFehlversuch?.(e, aktuellerCode);
      // Versuche zählen nur bis zum ersten PASS; eine offene Lücke ist kein Versuch.
      onStand((s) => {
        if (s.erledigt || e.status === 'luecke' || unveraendert) return {};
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
    setNochStartcode(false);
  };

  // Musterlösung erst, wenn alle Tipps aufgedeckt sind und zwei Versuche gescheitert sind.
  const loesungAnbieten =
    !stand.erledigt && stand.versuche >= 2 && tippsGezeigt >= schritt.tipps.length && code !== schritt.loesung;
  const schmal = useSchmal();
  const tippLeiste = !stand.erledigt && (
    <TippLeiste
      tipps={schritt.tipps}
      gezeigt={tippsGezeigt}
      fehlversuche={stand.versuche}
      niveau={niveau}
      onZeigen={() => onStand((s) => ({ tippsGezeigt: (s.tippsGezeigt ?? 0) + 1 }))}
    />
  );

  return (
    <div className="aufgabe">
      <section className="lesen">
        <Markdown text={schritt.text} />
        <Hintergrund text={schritt.hintergrund} niveau={niveau} />
        {/* Breit: Tipps direkt unter dem Aufgabentext, wo man liest, wenn man hängt (UX-13), vor der langen Übungsseite: So
            bleiben Tipp und Editor zusammen im Bild. Schmal: unter der Werkbank. */}
        {!schmal && tippLeiste}
        <Seiten beilagen={schritt.beilagen} />
      </section>
      <div className="werkbank-spalte">
        <section className="werkbank" aria-label="Werkbank" ref={werkbankRef}>
          <WerkbankKopf
            datei={robot ? schritt.datei : 'dein_code.py'}
            hinweis={stand.loesungGeladen && code === schritt.loesung && 'Musterlösung geladen'}
            robot={robot}
          />
          <CodeEditor
            wert={code}
            sprache={robot ? editorSprache(schritt.datei) : 'python'}
            label={robot && editorSprache(schritt.datei) === 'robotframework' ? 'Dein Robot-Code' : 'Dein Python-Code'}
            fehlerZeile={markerAktiv ? ergebnis?.zeile : null}
            fehlerText={ergebnis?.meldung}
            onAenderung={(neu) => {
              if (neu !== code) {
                onStand({ code: neu });
                setMarkerAktiv(false);
                setNochStartcode(false);
              }
            }}
            onAusfuehren={(aktuell) => void ausfuehren(aktuell)}
            aktuell={editorWert}
          />
          <Beilagen beilagen={schritt.beilagen} />
          {befehl !== undefined && (
            <BefehlZeile wert={befehl} onAenderung={(neu) => onStand({ befehl: neu })} onAusfuehren={() => void ausfuehren()} />
          )}
          <div className="werkbank-aktionen">
            <AusfuehrenKnopf pyZustand={pyZustand} laeuft={laeuft} onClick={() => void ausfuehren()} robot={robot} />
            <button
              type="button"
              className="knopf knopf-leise"
              onClick={() => setzeCode(start, schritt.befehl !== undefined ? { befehl: schritt.befehl } : {})}
              disabled={code === start && befehl === schritt.befehl}
            >
              Code zurücksetzen
            </button>
            {loesungAnbieten && (
              <button type="button" className="knopf knopf-leise" onClick={() => {
                  hinweisErledigt('musterloesung');
                  setzeCode(schritt.loesung!, { loesungGeladen: true, ...(schritt.befehlLoesung && { befehl: schritt.befehlLoesung }) });
                }}
              >
                Musterlösung laden
              </button>
            )}
            {stand.erledigt && (
              <button type="button" className="knopf knopf-weiter" onClick={onWeiter}>
                {weiterText}
              </button>
            )}
          </div>
          {!ergebnis && !stand.erledigt && (
            <ErstHinweis id="ausfuehren" dunkel>
              „Ausführen“ startet deinen Code und prüft ihn gleich. Schneller geht es mit {AUSFUEHREN_TASTE} + Enter.
            </ErstHinweis>
          )}
          {ergebnis && !stand.erledigt && !robot && (
            <ErstHinweis id="protokoll" dunkel>
              Im Protokoll darunter steht das Ergebnis: PASS heißt gelöst, FAIL noch nicht. Weiter geht es nach einem PASS.
            </ErstHinweis>
          )}
          {ergebnis?.log && (
            <ErstHinweis id="protokoll-robot" dunkel>
              Oben steht, ob die Aufgabe gelöst ist. PASS und FAIL in der Ausgabe gehören zu deinem Test.
            </ErstHinweis>
          )}
          {loesungAnbieten && (
            <ErstHinweis id="musterloesung" dunkel>
              Die Musterlösung lädt fertigen Code. Der Schritt zählt dann als „mit Musterlösung“, und die Wiederholungskarten
              kommen schon heute.
            </ErstHinweis>
          )}
          {nochStartcode && !laeuft && (
            <p className="startcode-hinweis" role="status">
              Das ist noch der Startcode. Ändere ihn, dann prüfe ich deine Lösung. Dieser Lauf zählt nicht als Versuch.
            </p>
          )}
          <Protokoll
            ergebnis={ergebnis}
            laeuft={laeuft}
            bereitsBestanden={stand.erledigt}
            merksatz={schritt.merksatz}
            tracebackOffen={niveau !== 'einstieg'}
            absturzErwartet={absturzErwartet}
            robot={robot}
          />
        </section>
        {schmal && tippLeiste}
      </div>
    </div>
  );
}

/** Mehrfachauswahl, etwa „Was passiert bei diesem Robot-Test?“. Gewertet wird die erste Antwort, danach darf man weiter wählen. */
export function FrageSchritt({ schritt, stand, niveau, weiterText, onStand, onWeiter }: SchrittProps) {
  const [gewaehlt, setGewaehlt] = useState<number | null>(null);
  const [daneben, setDaneben] = useState<number[]>([]);
  const richtigIndex = schritt.wahlen.findIndex((w) => w.richtig);
  // In der Datei steht die richtige Antwort meist zuerst: gemischt anzeigen, fest pro Frage, damit die Reihenfolge beim Neuladen bleibt.
  const reihenfolge = mischen(schritt.wahlen.length, schritt.slug);
  const wahl = gewaehlt === null ? null : schritt.wahlen[gewaehlt];
  const gefunden = gewaehlt === richtigIndex || (gewaehlt === null && stand.erledigt);

  const waehle = (i: number) => {
    const w = schritt.wahlen[i];
    setGewaehlt(i);
    if (!w.richtig) setDaneben((alt) => (alt.includes(i) ? alt : [...alt, i]));
    onStand((s) => (s.erledigt ? {} : { erledigt: true, versuche: 1, vorhersageRichtig: w.richtig, vorhersage: w.text }));
  };

  return (
    <div className="aufgabe aufgabe-frage">
      <section className="lesen">
        <Markdown text={schritt.text} />
        <Seiten beilagen={schritt.beilagen} imTest={false} />
        <Hintergrund text={schritt.hintergrund} niveau={niveau} />
      </section>
      <section className="werkbank werkbank-frage" aria-label="Antworten">
        <div className="werkbank-kopf">
          <span className="datei">Antwort wählen</span>
          <span className="werkbank-hinweis">eine ist richtig</span>
        </div>
        <div className="frage-wahlen" role="group" aria-label="Antworten">
          {reihenfolge.map((i, pos) => {
            const w = schritt.wahlen[i];
            const art = daneben.includes(i) ? 'daneben' : gefunden && i === richtigIndex ? 'richtig' : '';
            return (
              <button
                key={i}
                type="button"
                className={`frage-wahl ${art && `frage-wahl-${art}`}`}
                aria-pressed={gewaehlt === i}
                onClick={() => waehle(i)}
              >
                <span className="frage-marke" aria-hidden="true">
                  {art === 'richtig' ? '✓' : art === 'daneben' ? '✗' : String.fromCharCode(65 + pos)}
                </span>
                <MarkdownZeile text={w.text} />
                {art && <span className="sr-only">{art === 'richtig' ? ' (richtig)' : ' (falsch)'}</span>}
              </button>
            );
          })}
        </div>
        {(wahl || stand.erledigt) && (
          <section className="protokoll" aria-live="polite">
            <div className="protokoll-leiste">
              <StatusChip status={gefunden ? 'bestanden' : 'nicht_bestanden'} />
              <span className="protokoll-titel">
                {wahl ? (gefunden ? 'Richtig' : 'Nicht ganz. Wähle eine andere Antwort.') : stand.vorhersageRichtig ? 'Beim ersten Versuch richtig' : 'Beim ersten Versuch daneben'}
              </span>
            </div>
            {wahl && !gefunden && <Markdown text={wahl.erklaerung} className="erklaerung" />}
            {gefunden && schritt.erklaerung && <Markdown text={schritt.erklaerung} className="erklaerung" />}
          </section>
        )}
        {/* Weiter erst mit der richtigen Antwort vor Augen; die erste Wahl ist schon gespeichert (F40). */}
        {gefunden && (
          <div className="werkbank-aktionen">
            <button type="button" className="knopf knopf-weiter" onClick={onWeiter}>
              {weiterText}
            </button>
          </div>
        )}
      </section>
    </div>
  );
}

/** Übung auf dem eigenen Rechner: Anleitung links, Selbstcheck zum Abhaken rechts. */
export function LokalSchritt({ schritt, stand, niveau, weiterText, onStand, onWeiter, istLetzter }: SchrittProps) {
  const [haken, setHaken] = useState<boolean[]>(() => schritt.selbstcheck.map(() => stand.erledigt));
  const offen = haken.filter((h) => !h).length;

  // Anleitung in voller Breite, Selbstcheck darunter (F98): Befehle brechen sonst in der schmalen Spalte um.
  return (
    <div className="aufgabe aufgabe-lokal">
      <section className="lesen">
        <Markdown text={schritt.text} kopieren />
        <Hintergrund text={schritt.hintergrund} niveau={niveau} />
        {schritt.tipps.length > 0 && (
          <details className="lokal-hilfe">
            <summary>Klappt etwas nicht?</summary>
            {schritt.tipps.map((tipp, i) => (
              <div key={i} className="tipp">
                <Markdown text={tipp} kopieren />
              </div>
            ))}
          </details>
        )}
      </section>
      <section className="werkbank werkbank-lokal" aria-label="Selbstcheck">
        <div className="werkbank-kopf">
          <span className="datei">Selbstcheck</span>
          <span className="werkbank-hinweis">auf deinem Rechner</span>
        </div>
        <ul className="selbstcheck">
          {schritt.selbstcheck.map((punkt, i) => (
            <li key={i}>
              <label>
                <input
                  type="checkbox"
                  checked={haken[i]}
                  disabled={stand.erledigt}
                  onChange={(e) => setHaken((alt) => alt.map((h, j) => (j === i ? e.target.checked : h)))}
                />
                <MarkdownZeile text={punkt} />
              </label>
            </li>
          ))}
        </ul>
        {stand.erledigt && <Merksatz text={schritt.merksatz} />}
        <div className="werkbank-aktionen">
          {stand.erledigt ? (
            <button type="button" className="knopf knopf-weiter" onClick={onWeiter}>
              {weiterText}
            </button>
          ) : (
            <>
              {!istLetzter && (
                <button type="button" className="knopf knopf-leise" onClick={onWeiter}>
                  Später erledigen
                </button>
              )}
              <button type="button" className="knopf knopf-weiter" disabled={offen > 0} onClick={() => onStand({ erledigt: true, versuche: 1 })}>
                {offen > 0 ? `Abhaken (noch ${offen} offen)` : 'Abhaken'}
              </button>
            </>
          )}
        </div>
      </section>
    </div>
  );
}
