import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { AufgabeSchritt, InfoSchritt, VorhersageSchritt, type StandAenderung } from './components/Schritte';
import { Startseite } from './components/Startseite';
import { Wiederholung } from './components/Wiederholung';
import {
  exportiereFortschritt,
  importiereFortschritt,
  ladeFortschritt,
  migriere,
  speichereFortschritt,
  type Fortschritt,
  type LektionStand,
  type SchrittStand,
} from './lib/fortschritt';
import { alleStarts, istAufgabe, NIVEAUS, sichtbareSchritte, startFuer, type Lektion, type Niveau, type Schritt, type SchrittTyp } from './lib/lektion';
import { lektionen } from './lib/lektionen';
import { lektionsNiveau, NIVEAU_INFO, niveauVorschlag, standardNiveau } from './lib/niveau';
import { pyRunner, type RunnerZustand } from './lib/pyRunner';
import { angelegteKarten, faelligeKarten, kartenAnlegen, kartenBewerten, type Karte } from './lib/wiederholung';

const ABSCHLUSS = '__abschluss';

const TYP_NAME: Record<SchrittTyp, string> = {
  info: 'Erklärung',
  vorhersage: 'Ausgabe vorhersagen',
  luecke: 'Lücken füllen',
  bug: 'Fehler finden',
  aendern: 'Code ändern',
  schreiben: 'Selbst schreiben',
  robot: 'Robot Framework',
};

/** Bezeichnung im Niveau: Hat der Startcode Lücken, ist es für dieses Niveau eine Lückenaufgabe. */
function typName(schritt: Schritt, niveau: Niveau): string {
  if (istAufgabe(schritt.typ) && schritt.typ !== 'luecke' && startFuer(schritt, niveau).includes('___')) return 'Lücken füllen';
  return TYP_NAME[schritt.typ];
}

const LEERER_SCHRITT: SchrittStand = { erledigt: false, versuche: 0 };

type Ansicht = { art: 'start' } | { art: 'lektion'; id: string } | { art: 'wiederholung'; karten: Karte[] };

function schrittStand(stand: LektionStand | undefined, slug: string): SchrittStand {
  return stand?.schritte[slug] ?? LEERER_SCHRITT;
}

function anzahlErledigt(schritte: Schritt[], stand: LektionStand | undefined): number {
  return schritte.filter((s) => schrittStand(stand, s.slug).erledigt).length;
}

function istHolprig(schritte: Schritt[], stand: LektionStand | undefined): boolean {
  return schritte.some((s) => {
    const st = schrittStand(stand, s.slug);
    return st.mitLoesung || (s.typ === 'vorhersage' && st.erledigt && !st.vorhersageRichtig);
  });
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

function Lernziele({ ziele }: { ziele: string[] }) {
  return (
    <section className="lernziele" aria-label="Lernziele">
      <h2>Nach dieser Lektion kannst du</h2>
      <ul>
        {ziele.map((z) => (
          <li key={z}>{z}</li>
        ))}
      </ul>
    </section>
  );
}

function Abschluss({ lektion, schritte, stand, niveau, karten, onZuSchritt, onNiveau, onLernpfad }: {
  lektion: Lektion;
  schritte: Schritt[];
  stand: LektionStand | undefined;
  niveau: Niveau;
  karten: number;
  onZuSchritt: (i: number) => void;
  onNiveau: (n: Niveau) => void;
  onLernpfad: () => void;
}) {
  const vorschlag = niveauVorschlag(niveau, schritte, stand);
  const beschreibe = (typ: SchrittTyp, s: SchrittStand) => {
    if (typ === 'info' || typ === 'robot') return 'gelesen';
    if (typ === 'vorhersage') return s.vorhersageRichtig ? 'Vorhersage richtig' : 'Vorhersage daneben';
    if (s.mitLoesung) return 'mit Musterlösung';
    const versuche = s.versuche === 1 ? 'beim ersten Versuch' : `nach ${s.versuche} Versuchen`;
    const tipps = s.tippsGezeigt ? `, ${s.tippsGezeigt} ${s.tippsGezeigt === 1 ? 'Tipp' : 'Tipps'}` : '';
    return versuche + tipps;
  };
  return (
    <div className="abschluss">
      <h1>Lektion abgeschlossen</h1>
      <p className="abschluss-lead">{lektion.titel}</p>

      <section className="lernziele lernziele-erreicht" aria-label="Erreichte Lernziele">
        <h2>Das kannst du jetzt</h2>
        <ul>
          {lektion.ziele.map((z) => (
            <li key={z}>{z}</li>
          ))}
        </ul>
      </section>

      {vorschlag && (
        <section className="vorschlag">
          <p>
            {NIVEAUS.indexOf(vorschlag) > NIVEAUS.indexOf(niveau)
              ? `Das lief glatt: alles beim ersten Versuch, ohne Tipps. Willst du die nächsten Lektionen auf ${NIVEAU_INFO[vorschlag].name} machen?`
              : `Hier hast du öfter die Musterlösung gebraucht. Willst du die nächsten Lektionen auf ${NIVEAU_INFO[vorschlag].name} machen?`}
          </p>
          <button type="button" className="knopf knopf-hell" onClick={() => onNiveau(vorschlag)}>
            Auf {NIVEAU_INFO[vorschlag].name} umstellen
          </button>
        </section>
      )}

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
        {karten} Wiederholungskarten zu dieser Lektion sind angelegt.{' '}
        {istHolprig(schritte, stand) ? 'Weil nicht alles glatt lief, sind sie schon heute fällig.' : 'Sie sind ab morgen fällig.'}
      </p>
      <div className="abschluss-knoepfe">
        <button type="button" className="knopf knopf-weiter" onClick={onLernpfad}>
          Zum Lernpfad
        </button>
        <button type="button" className="knopf knopf-hell" onClick={() => onZuSchritt(0)}>
          Lektion von vorn ansehen
        </button>
      </div>
    </div>
  );
}

export function App() {
  const [fortschritt, setFortschritt] = useState<Fortschritt>(() => migriere(ladeFortschritt(), lektionen));
  const [speicherOk, setSpeicherOk] = useState(true);
  const [hinweis, setHinweis] = useState<{ text: string; art: 'ok' | 'fehler' } | null>(null);
  const [ansicht, setAnsicht] = useState<Ansicht>({ art: 'start' });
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

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [ansicht]);

  const aendere = (aenderung: (f: Fortschritt) => Fortschritt) =>
    setFortschritt((f) => ({ ...aenderung(f), geaendertAm: new Date().toISOString() }));

  const setzeAllgemeinesNiveau = (niveau: Niveau) => aendere((f) => ({ ...f, niveau }));

  const oeffneLektion = (id: string) => {
    aendere((f) => ({ ...f, zuletzt: id }));
    setAnsicht({ art: 'lektion', id });
  };

  const starteWiederholung = (alle: boolean) => {
    const karten = alle ? angelegteKarten(fortschritt, lektionen) : faelligeKarten(fortschritt, lektionen);
    if (karten.length) setAnsicht({ art: 'wiederholung', karten });
  };

  const importieren = async (datei: File) => {
    try {
      const neu = migriere(importiereFortschritt(await datei.text()), lektionen);
      setFortschritt(neu);
      setHinweis({ text: 'Fortschritt importiert.', art: 'ok' });
    } catch (fehler) {
      setHinweis({ text: fehler instanceof Error ? fehler.message : 'Import fehlgeschlagen.', art: 'fehler' });
    }
  };

  const kopf = (
    <header className="kopf">
      <button type="button" className="marke" onClick={() => setAnsicht({ art: 'start' })} aria-label="Zum Lernpfad">
        <span className="marke-zeichen" aria-hidden="true">
          ›_
        </span>
        <span className="marke-text">Python-Lernpfad</span>
      </button>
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
  );

  const banner = (
    <>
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
    </>
  );

  const toast = hinweis && (
    <p className={`toast toast-${hinweis.art}`} role="status">
      {hinweis.text}
    </p>
  );

  let inhalt;
  if (ansicht.art === 'start') {
    inhalt = (
      <main className="haupt haupt-breit">
        <Startseite
          fortschritt={fortschritt}
          lektionen={lektionen}
          onNiveau={setzeAllgemeinesNiveau}
          onOeffne={oeffneLektion}
          onWiederholen={starteWiederholung}
        />
      </main>
    );
  } else if (ansicht.art === 'wiederholung') {
    inhalt = (
      <main className="haupt haupt-breit">
        <Wiederholung
          karten={ansicht.karten}
          pyZustand={pyZustand}
          onBewertet={(schluessel, richtig) =>
            aendere((f) => {
              const alt = f.karten?.[schluessel];
              return alt ? { ...f, karten: { ...f.karten, [schluessel]: kartenBewerten(alt, richtig) } } : f;
            })
          }
          onFertig={() => setAnsicht({ art: 'start' })}
        />
      </main>
    );
  } else {
    const lektion = lektionen.find((l) => l.id === ansicht.id) ?? lektionen[0];
    inhalt = (
      <LektionsAnsicht
        lektion={lektion}
        fortschritt={fortschritt}
        pyZustand={pyZustand}
        aendere={aendere}
        onLernpfad={() => setAnsicht({ art: 'start' })}
        onWiederholen={() => starteWiederholung(false)}
      />
    );
  }

  return (
    <div className="app">
      {kopf}
      {banner}
      {inhalt}
      {toast}
    </div>
  );
}

function LektionsAnsicht({ lektion, fortschritt, pyZustand, aendere, onLernpfad, onWiederholen }: {
  lektion: Lektion;
  fortschritt: Fortschritt;
  pyZustand: RunnerZustand;
  aendere: (aenderung: (f: Fortschritt) => Fortschritt) => void;
  onLernpfad: () => void;
  onWiederholen: () => void;
}) {
  const stand = fortschritt.lektionen[lektion.id];
  const niveau = lektionsNiveau(lektion, fortschritt);
  const standard = standardNiveau(lektion, fortschritt);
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
  const nichtsBegonnen = erledigt === 0;
  const faelligAndere = faelligeKarten(fortschritt, lektionen, lektion.id).length;

  const aendereLektion = (aenderung: (s: LektionStand) => LektionStand) => {
    aendere((f) => ({
      ...f,
      lektionen: { ...f.lektionen, [lektion.id]: aenderung(f.lektionen[lektion.id] ?? { schritte: {}, version: lektion.version }) },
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
    aendere((f) => {
      const alt = f.lektionen[lektion.id] ?? { schritte: {}, version: lektion.version };
      const fertig = ziel === ABSCHLUSS;
      const neu: LektionStand = {
        ...alt,
        aktiv: fertig ? ABSCHLUSS : schritte[ziel].slug,
        abgeschlossenAm: fertig ? (alt.abgeschlossenAm ?? new Date().toISOString()) : alt.abgeschlossenAm,
      };
      return {
        ...f,
        lektionen: { ...f.lektionen, [lektion.id]: neu },
        karten: fertig ? kartenAnlegen(f.karten, lektion, istHolprig(schritte, neu)) : f.karten,
      };
    });
    window.scrollTo({ top: 0 });
  };

  const weiter = () => {
    if (schritt.typ === 'info' || schritt.typ === 'robot') aendereSchritt(schritt.slug, { erledigt: true, versuche: 1 });
    geheZu(istLetzter ? ABSCHLUSS : aktivIndex + 1);
  };

  // Niveau wechseln: unveränderter Startcode folgt dem neuen Niveau, eigener Code bleibt.
  const setzeNiveau = (neu: Niveau | undefined) => {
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
    <div className="rumpf">
      <aside className="seite">
        <button type="button" className="zurueck" onClick={onLernpfad}>
          ‹ Lernpfad
        </button>
        <div className="lektion-karte">
          <span className="lektion-ort">
            Stufe {lektion.stufe}, Block {lektion.block}: {lektion.blockTitel}
          </span>
          <span className="lektion-titel">{lektion.titel}</span>
          <span className="lektion-meta">ca. {lektion.dauerMin} Min</span>
        </div>

        <label className="niveau-wahl">
          <span>Niveau dieser Lektion</span>
          <select
            value={stand?.niveau ?? ''}
            onChange={(e) => setzeNiveau((e.target.value || undefined) as Niveau | undefined)}
          >
            <option value="">Allgemein: {NIVEAU_INFO[standard].name}</option>
            {NIVEAUS.map((n) => (
              <option key={n} value={n}>
                {NIVEAU_INFO[n].name}
              </option>
            ))}
          </select>
        </label>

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
                      {typName(s, niveau)}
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
          <Abschluss
            lektion={lektion}
            schritte={schritte}
            stand={stand}
            niveau={niveau}
            karten={lektion.karten.length}
            onZuSchritt={geheZu}
            onNiveau={(n) => aendere((f) => ({ ...f, niveau: n }))}
            onLernpfad={onLernpfad}
          />
        ) : (
          <>
            {nichtsBegonnen && faelligAndere > 0 && (
              <div className="hinweis-leiste">
                <span>
                  {faelligAndere} Wiederholungs{faelligAndere === 1 ? 'karte' : 'karten'} aus früheren Lektionen{' '}
                  {faelligAndere === 1 ? 'ist' : 'sind'} fällig. Zwei Minuten zum Aufwärmen?
                </span>
                <button type="button" className="knopf knopf-hell" onClick={onWiederholen}>
                  Erst wiederholen
                </button>
              </div>
            )}
            <div className="schritt-kopf">
              <p className="schritt-ort">
                Schritt {aktivIndex + 1} von {schritte.length}
                <span className={`typ-marke typ-${schritt.typ}`}>{typName(schritt, niveau)}</span>
              </p>
              <h1>{schritt.titel}</h1>
            </div>
            {aktivIndex === 0 && <Lernziele ziele={lektion.ziele} />}
            {(schritt.typ === 'info' || schritt.typ === 'robot') && <InfoSchritt key={`${schritt.slug}-${niveau}`} {...schrittProps} />}
            {schritt.typ === 'vorhersage' && <VorhersageSchritt key={`${schritt.slug}-${niveau}`} {...schrittProps} />}
            {istAufgabe(schritt.typ) && <AufgabeSchritt key={`${schritt.slug}-${niveau}`} {...schrittProps} />}
          </>
        )}
      </main>
    </div>
  );
}
