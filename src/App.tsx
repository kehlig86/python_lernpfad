import { lazy, Suspense, useEffect, useReducer, useState, useSyncExternalStore } from 'react';
import { Kopf } from './components/Kopf';
import { Startseite } from './components/Startseite';
import { einstufungFreigeschaltet, einstufungsAufgaben } from './lib/einstufung';
import {
  exportiereFortschritt,
  importiereFortschritt,
  ladeFortschritt,
  leererFortschritt,
  migriere,
  sicherungFaellig,
  speichereFortschritt,
} from './lib/fortschritt';
import { fortschrittReducer } from './lib/fortschrittReducer';
import { lehrplan } from './lib/lehrplan';
import { lektionen } from './lib/lektionen';
import { leereProtokoll } from './lib/protokoll';
import { pyRunner } from './lib/pyRunner';
import { angelegteKarten, faelligeKarten, type Karte } from './lib/wiederholung';

// Editor (Monaco) und Python werden erst geladen, wenn eine Lektion, die Wiederholung oder die Einstufung geöffnet wird.
const LektionsAnsicht = lazy(() => import('./components/LektionsAnsicht'));
const Wiederholung = lazy(() => import('./components/Wiederholung').then((m) => ({ default: m.Wiederholung })));
const EinstufungsAnsicht = lazy(() => import('./components/EinstufungsAnsicht'));

type Ansicht = { art: 'start' } | { art: 'lektion'; id: string } | { art: 'wiederholung'; karten: Karte[] } | { art: 'einstufung' };

const einstufung = einstufungsAufgaben(lektionen);
// Sichtbar, sobald Block 1 und 2 komplett sind. Vorher nur zum Ausprobieren über ?vorschau=einstufung.
const einstufungSichtbar =
  einstufungFreigeschaltet(lehrplan.bloecke, lektionen) ||
  new URLSearchParams(window.location.search).get('vorschau') === 'einstufung';

export function App() {
  const [fortschritt, dispatch] = useReducer(fortschrittReducer, undefined, () => migriere(ladeFortschritt(), lektionen));
  const [speicherOk, setSpeicherOk] = useState(true);
  const [hinweis, setHinweis] = useState<{ text: string; art: 'ok' | 'fehler' } | null>(null);
  const [ansicht, setAnsicht] = useState<Ansicht>({ art: 'start' });
  const pyZustand = useSyncExternalStore(pyRunner.abonnieren, () => pyRunner.aktuellerZustand);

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

  const oeffneLektion = (id: string) => {
    dispatch({ typ: 'zuletzt', lektion: id });
    setAnsicht({ art: 'lektion', id });
  };

  const starteWiederholung = (alle: boolean) => {
    const karten = alle ? angelegteKarten(fortschritt, lektionen) : faelligeKarten(fortschritt, lektionen);
    if (karten.length) setAnsicht({ art: 'wiederholung', karten });
  };

  const importieren = async (datei: File) => {
    try {
      dispatch({ typ: 'ersetzen', fortschritt: migriere(importiereFortschritt(await datei.text()), lektionen) });
      setHinweis({ text: 'Fortschritt importiert.', art: 'ok' });
    } catch (fehler) {
      setHinweis({ text: fehler instanceof Error ? fehler.message : 'Import fehlgeschlagen.', art: 'fehler' });
    }
  };

  // Export merkt sich den Zeitpunkt: Danach schweigt die Erinnerung zum Sichern eine Woche lang.
  const exportieren = () => {
    const am = new Date().toISOString();
    exportiereFortschritt({ ...fortschritt, gesichertAm: am });
    dispatch({ typ: 'gesichert', am });
    setHinweis({ text: 'Export gestartet. Die Datei landet meist im Ordner Downloads.', art: 'ok' });
  };

  const zumStart = () => setAnsicht({ art: 'start' });
  const laden = <p className="laden">Wird geladen …</p>;

  let inhalt;
  if (ansicht.art === 'lektion') {
    const lektion = lektionen.find((l) => l.id === ansicht.id) ?? lektionen[0];
    inhalt = (
      <Suspense fallback={laden}>
        <LektionsAnsicht
          key={lektion.id}
          lektion={lektion}
          fortschritt={fortschritt}
          pyZustand={pyZustand}
          dispatch={dispatch}
          onLernpfad={zumStart}
          onWiederholen={() => starteWiederholung(false)}
          sicherungFaellig={sicherungFaellig(fortschritt)}
          onExport={exportieren}
        />
      </Suspense>
    );
  } else if (ansicht.art === 'einstufung') {
    inhalt = (
      <main className="haupt haupt-breit">
        <Suspense fallback={laden}>
          <EinstufungsAnsicht
            aufgaben={einstufung}
            lektionen={lektionen}
            pyZustand={pyZustand}
            allgemein={fortschritt.niveau ?? 'einstieg'}
            onUebernehmen={({ konzepte, niveau, startId }) => {
              dispatch({ typ: 'einstufung', konzepte, niveau });
              setHinweis({ text: 'Einstufung übernommen.', art: 'ok' });
              if (startId) oeffneLektion(startId);
              else zumStart();
            }}
            onAbbrechen={zumStart}
            onLauf={(lauf) => dispatch({ typ: 'einstufungs-lauf', lauf })}
          />
        </Suspense>
      </main>
    );
  } else if (ansicht.art === 'wiederholung') {
    inhalt = (
      <main className="haupt haupt-breit">
        <Suspense fallback={laden}>
          <Wiederholung
            karten={ansicht.karten}
            pyZustand={pyZustand}
            onBewertet={(schluessel, richtig) => dispatch({ typ: 'karte-bewertet', schluessel, richtig })}
            onFertig={zumStart}
          />
        </Suspense>
      </main>
    );
  } else {
    inhalt = (
      <main className="haupt haupt-breit">
        <Startseite
          fortschritt={fortschritt}
          lektionen={lektionen}
          onNiveau={(niveau) => dispatch({ typ: 'allgemeines-niveau', niveau })}
          onOeffne={oeffneLektion}
          onWiederholen={starteWiederholung}
          einstufung={einstufungSichtbar && einstufung.length > 0 ? einstufung : null}
          onEinstufung={() => setAnsicht({ art: 'einstufung' })}
          onExport={exportieren}
          onZuruecksetzen={() => {
            leereProtokoll();
            dispatch({ typ: 'ersetzen', fortschritt: leererFortschritt() });
            setHinweis({ text: 'Fortschritt zurückgesetzt.', art: 'ok' });
            window.scrollTo({ top: 0 });
          }}
        />
      </main>
    );
  }

  return (
    <div className="app">
      <Kopf onStart={zumStart} onImport={(datei) => void importieren(datei)} onExport={exportieren} />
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
      {inhalt}
      {hinweis && (
        <p className={`toast toast-${hinweis.art}`} role="status">
          {hinweis.text}
        </p>
      )}
    </div>
  );
}
