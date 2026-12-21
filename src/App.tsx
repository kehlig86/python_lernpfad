import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { AufgabeSchritt, InfoSchritt, VorhersageSchritt, type StandAenderung } from './components/Schritte';
import {
  exportiereFortschritt,
  importiereFortschritt,
  ladeFortschritt,
  speichereFortschritt,
  type Fortschritt,
  type LektionStand,
  type SchrittStand,
} from './lib/fortschritt';
import { alleStarts, istAufgabe, NIVEAUS, sichtbareSchritte, type Niveau, type Schritt, type SchrittTyp } from './lib/lektion';
import { lektionen } from './lib/lektionen';
import { lektionsNiveau, NIVEAU_INFO } from './lib/niveau';
import { pyRunner } from './lib/pyRunner';

const ABSCHLUSS = '__abschluss';

const TYP_NAME: Record<SchrittTyp, string> = {
  info: 'Erklärung',
  vorhersage: 'Ausgabe vorhersagen',
  luecke: 'Lücke füllen',
  bug: 'Fehler finden',
  aendern: 'Code ändern',
  schreiben: 'Selbst schreiben',
};

const LEERER_SCHRITT: SchrittStand = { erledigt: false, versuche: 0 };

function schrittStand(stand: LektionStand | undefined, slug: string): SchrittStand {
  return stand?.schritte[slug] ?? LEERER_SCHRITT;
}

function anzahlErledigt(schritte: Schritt[], stand: LektionStand | undefined): number {
  return schritte.filter((s) => schrittStand(stand, s.slug).erledigt).length;
}

function PythonStatus() {
  const zustand = useSyncExternalStore(pyRunner.abonnieren, () => pyRunner.aktuellerZustand);
  const text = { laedt: 'Python lädt …', bereit: 'Python bereit', fehler: 'Python nicht verfügbar' }[zustand];
  return (
    <span className={`py-status py-${zustand}`} role="status">
      <span className="py-punkt" aria-hidden="true" />
      {text}
    </span>
  );
}

function NiveauWahl({ niveau, onWahl }: { niveau: Niveau; onWahl: (n: Niveau) => void }) {
  return (
    <fieldset className="niveau">
      <legend>Niveau</legend>
      <div className="niveau-knoepfe" role="radiogroup">
        {NIVEAUS.map((n) => (
          <label key={n} className={n === niveau ? 'niveau-knopf gewaehlt' : 'niveau-knopf'}>
            <input type="radio" name="niveau" value={n} checked={n === niveau} onChange={() => onWahl(n)} />
            {NIVEAU_INFO[n].name}
          </label>
        ))}
      </div>
      <p className="niveau-text">{NIVEAU_INFO[niveau].beschreibung}</p>
      <p className="niveau-hinweis">Später stellt der Einstufungstest das automatisch ein.</p>
    </fieldset>
  );
}

function Abschluss({ titel, schritte, stand, onZuSchritt }: {
  titel: string;
  schritte: Schritt[];
  stand: LektionStand | undefined;
  onZuSchritt: (i: number) => void;
}) {
  const beschreibe = (typ: SchrittTyp, s: SchrittStand) => {
    if (typ === 'info') return 'gelesen';
    if (typ === 'vorhersage') return s.vorhersageRichtig ? 'Vorhersage richtig' : 'Vorhersage daneben';
    if (s.mitLoesung) return 'mit Musterlösung';
    const versuche = s.versuche === 1 ? 'beim ersten Versuch' : `nach ${s.versuche} Versuchen`;
    const tipps = s.tippsGezeigt ? `, ${s.tippsGezeigt} ${s.tippsGezeigt === 1 ? 'Tipp' : 'Tipps'}` : '';
    return versuche + tipps;
  };
  return (
    <div className="abschluss">
      <h1>Lektion abgeschlossen</h1>
      <p className="abschluss-lead">{titel}</p>
      <ol className="abschluss-liste">
        {schritte.map((s, i) => {
          const st = schrittStand(stand, s.slug);
          const schwach = (s.typ === 'vorhersage' && !st.vorhersageRichtig) || st.mitLoesung;
          return (
            <li key={s.slug}>
              <button type="button" className="abschluss-zeile" onClick={() => onZuSchritt(i)}>
                <span className="abschluss-titel">{s.titel}</span>
                <span className={schwach ? 'abschluss-wert schwach' : 'abschluss-wert'}>{beschreibe(s.typ, st)}</span>
              </button>
            </li>
          );
        })}
      </ol>
      <p className="abschluss-hinweis">
        Schritte mit Musterlösung oder falscher Vorhersage lohnen eine Wiederholung in ein paar Tagen.
      </p>
      <button type="button" className="knopf knopf-weiter" onClick={() => onZuSchritt(0)}>
        Lektion von vorn ansehen
      </button>
    </div>
  );
}

export function App() {
  const [fortschritt, setFortschritt] = useState<Fortschritt>(ladeFortschritt);
  const [speicherOk, setSpeicherOk] = useState(true);
  const [hinweis, setHinweis] = useState<{ text: string; art: 'ok' | 'fehler' } | null>(null);
  const [lektionId, setLektionId] = useState(lektionen[0]?.id);
  const pyZustand = useSyncExternalStore(pyRunner.abonnieren, () => pyRunner.aktuellerZustand);
  const importFeld = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setSpeicherOk(speichereFortschritt(fortschritt));
  }, [fortschritt]);

  useEffect(() => {
    if (!hinweis) return;
    const t = setTimeout(() => setHinweis(null), 5000);
    return () => clearTimeout(t);
  }, [hinweis]);

  const lektion = lektionen.find((l) => l.id === lektionId) ?? lektionen[0];
  if (!lektion) return <p className="leer">Keine Lektionen gefunden. Lege eine .md-Datei unter lessons/ an.</p>;

  const stand = fortschritt.lektionen[lektion.id];
  const niveau = lektionsNiveau(lektion, fortschritt);
  const schritte = sichtbareSchritte(lektion, niveau);
  const ersterOffener = schritte.findIndex((s) => !schrittStand(stand, s.slug).erledigt);
  const allesErledigt = ersterOffener === -1;
  // Gesperrt ist ein Schritt, solange ein früherer Pflichtschritt offen ist.
  // Zusatzschritte (mit niveau=…) sperren nichts: Wer das Niveau senkt, bleibt an seiner Stelle.
  const gesperrt = (i: number) => schritte.slice(0, i).some((s) => !s.niveaus && !schrittStand(stand, s.slug).erledigt);
  const zeigeAbschluss = allesErledigt && stand?.aktiv === ABSCHLUSS;
  let aktivIndex = schritte.findIndex((s) => s.slug === stand?.aktiv);
  if (aktivIndex === -1 || gesperrt(aktivIndex)) aktivIndex = allesErledigt ? schritte.length - 1 : ersterOffener;
  const schritt = schritte[aktivIndex];
  const istLetzter = aktivIndex === schritte.length - 1;
  const erledigt = anzahlErledigt(schritte, stand);

  const aendereLektion = (aenderung: (s: LektionStand) => LektionStand) => {
    setFortschritt((f) => ({
      ...f,
      geaendertAm: new Date().toISOString(),
      lektionen: { ...f.lektionen, [lektion.id]: aenderung(f.lektionen[lektion.id] ?? { schritte: {} }) },
    }));
  };

  const aendereSchritt = (slug: string, aenderung: StandAenderung) => {
    aendereLektion((s) => {
      const alt = s.schritte[slug] ?? LEERER_SCHRITT;
      const patch = typeof aenderung === 'function' ? aenderung(alt) : aenderung;
      return { ...s, schritte: { ...s.schritte, [slug]: { ...alt, ...patch } } };
    });
  };

  const geheZu = (ziel: number | typeof ABSCHLUSS) => {
    aendereLektion((s) => ({
      ...s,
      aktiv: ziel === ABSCHLUSS ? ABSCHLUSS : schritte[ziel].slug,
      abgeschlossenAm: ziel === ABSCHLUSS ? (s.abgeschlossenAm ?? new Date().toISOString()) : s.abgeschlossenAm,
    }));
    window.scrollTo({ top: 0 });
  };

  const weiter = () => {
    if (schritt.typ === 'info') aendereSchritt(schritt.slug, { erledigt: true, versuche: 1 });
    geheZu(istLetzter ? ABSCHLUSS : aktivIndex + 1);
  };

  // Niveau wechseln: unveränderter Startcode folgt dem neuen Niveau, eigener Code bleibt.
  const setzeNiveau = (neu: Niveau) => {
    aendereLektion((s) => {
      const schritteNeu = { ...s.schritte };
      for (const sch of lektion.schritte) {
        const st = schritteNeu[sch.slug];
        if (st?.code !== undefined && !st.erledigt && istAufgabe(sch.typ) && alleStarts(sch).includes(st.code)) {
          schritteNeu[sch.slug] = { ...st, code: undefined };
        }
      }
      return { ...s, niveau: neu, schritte: schritteNeu };
    });
  };

  const importieren = async (datei: File) => {
    try {
      const neu = importiereFortschritt(await datei.text());
      setFortschritt(neu);
      setHinweis({ text: 'Fortschritt importiert.', art: 'ok' });
    } catch (fehler) {
      setHinweis({ text: fehler instanceof Error ? fehler.message : 'Import fehlgeschlagen.', art: 'fehler' });
    }
  };

  const schrittProps = {
    schritt,
    stand: schrittStand(stand, schritt.slug),
    niveau,
    pyZustand,
    weiterText: istLetzter ? 'Lektion abschließen' : `Weiter zu Schritt ${aktivIndex + 2}`,
    onStand: (a: StandAenderung) => aendereSchritt(schritt.slug, a),
    onWeiter: weiter,
  };

  return (
    <div className="app">
      <header className="kopf">
        <div className="marke">
          <span className="marke-zeichen" aria-hidden="true">
            ›_
          </span>
          <span className="marke-text">Python-Lernpfad</span>
        </div>
        <div className="kopf-rechts">
          <PythonStatus />
          <button
            type="button"
            className="knopf knopf-hell"
            onClick={() => {
              exportiereFortschritt(fortschritt);
              setHinweis({ text: 'Fortschritt als JSON-Datei heruntergeladen.', art: 'ok' });
            }}
          >
            Fortschritt exportieren
          </button>
          <button type="button" className="knopf knopf-hell" onClick={() => importFeld.current?.click()}>
            Importieren
          </button>
          <input
            ref={importFeld}
            type="file"
            accept="application/json,.json"
            hidden
            onChange={(e) => {
              const datei = e.target.files?.[0];
              if (datei) void importieren(datei);
              e.target.value = '';
            }}
          />
        </div>
      </header>

      {!speicherOk && (
        <p className="banner banner-warn">
          Der Browser blockiert den lokalen Speicher. Dein Fortschritt geht beim Schließen verloren. Sichere ihn mit
          „Fortschritt exportieren“.
        </p>
      )}
      {pyZustand === 'fehler' && (
        <p className="banner banner-fehler">
          Python konnte nicht geladen werden ({pyRunner.fehlermeldung}). Lade die Seite neu. Im Firmennetz prüfen, ob
          .wasm-Dateien vom Proxy blockiert werden.
        </p>
      )}

      <div className="rumpf">
        <aside className="seite">
          <nav aria-label="Lektionen" className="lektionen">
            {lektionen.map((l) => {
              const lStand = fortschritt.lektionen[l.id];
              const lSchritte = sichtbareSchritte(l, lektionsNiveau(l, fortschritt));
              return (
                <button
                  key={l.id}
                  type="button"
                  className="lektion-knopf"
                  aria-current={l.id === lektion.id ? 'page' : undefined}
                  onClick={() => setLektionId(l.id)}
                >
                  <span className="lektion-ort">
                    Stufe {l.stufe}, Block {l.block}: {l.blockTitel}
                  </span>
                  <span className="lektion-titel">{l.titel}</span>
                  <span className="lektion-meta">
                    {anzahlErledigt(lSchritte, lStand)} von {lSchritte.length} Schritten, ca. {l.dauerMin} Min
                  </span>
                </button>
              );
            })}
          </nav>

          <NiveauWahl niveau={niveau} onWahl={setzeNiveau} />

          <ol className="schritt-liste" aria-label="Schritte dieser Lektion">
            {schritte.map((s, i) => {
              const st = schrittStand(stand, s.slug);
              const zu = gesperrt(i);
              const aktuell = !zeigeAbschluss && i === aktivIndex;
              const markerArt = st.erledigt ? 'erledigt' : aktuell ? 'aktiv' : zu ? 'gesperrt' : 'offen';
              return (
                <li key={s.slug}>
                  <button
                    type="button"
                    className="schritt-knopf"
                    aria-current={aktuell ? 'step' : undefined}
                    disabled={zu}
                    onClick={() => geheZu(i)}
                  >
                    <span className={`marker marker-${markerArt}`} aria-hidden="true">
                      {st.erledigt ? '✓' : i + 1}
                    </span>
                    <span className="schritt-text">
                      <span className="schritt-titel">{s.titel}</span>
                      <span className="schritt-typ">
                        {TYP_NAME[s.typ]}
                        {st.erledigt ? ', erledigt' : zu ? ', gesperrt' : s.niveaus ? ', Zusatzschritt' : ''}
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>

          <div className="fortschritt">
            <div
              className="balken"
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={schritte.length}
              aria-valuenow={erledigt}
              aria-label="Fortschritt in dieser Lektion"
            >
              <span style={{ width: `${(erledigt / schritte.length) * 100}%` }} />
            </div>
            <p>
              {erledigt} von {schritte.length} Schritten erledigt
            </p>
          </div>
        </aside>

        <main className="haupt">
          {zeigeAbschluss ? (
            <Abschluss titel={lektion.titel} schritte={schritte} stand={stand} onZuSchritt={geheZu} />
          ) : (
            <>
              <div className="schritt-kopf">
                <p className="schritt-ort">
                  Schritt {aktivIndex + 1} von {schritte.length}
                  <span className={`typ-marke typ-${schritt.typ}`}>{TYP_NAME[schritt.typ]}</span>
                </p>
                <h1>{schritt.titel}</h1>
              </div>
              {schritt.typ === 'info' && <InfoSchritt key={`${schritt.slug}-${niveau}`} {...schrittProps} />}
              {schritt.typ === 'vorhersage' && <VorhersageSchritt key={`${schritt.slug}-${niveau}`} {...schrittProps} />}
              {istAufgabe(schritt.typ) && <AufgabeSchritt key={`${schritt.slug}-${niveau}`} {...schrittProps} />}
            </>
          )}
        </main>
      </div>

      {hinweis && (
        <p className={`toast toast-${hinweis.art}`} role="status">
          {hinweis.text}
        </p>
      )}
    </div>
  );
}
