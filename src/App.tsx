import { lazy, Suspense, useEffect, useReducer, useState, useSyncExternalStore } from 'react';
import { Kopf } from './components/Kopf';
import { Startseite } from './components/Startseite';
import { importiereFortschritt, ladeFortschritt, migriere, speichereFortschritt } from './lib/fortschritt';
import { fortschrittReducer } from './lib/fortschrittReducer';
import { lektionen } from './lib/lektionen';
import { pyRunner } from './lib/pyRunner';
import { angelegteKarten, faelligeKarten, type Karte } from './lib/wiederholung';

// Editor (Monaco) und Python werden erst geladen, wenn eine Lektion oder die Wiederholung geöffnet wird.
const LektionsAnsicht = lazy(() => import('./components/LektionsAnsicht'));
const Wiederholung = lazy(() => import('./components/Wiederholung').then((m) => ({ default: m.Wiederholung })));

type Ansicht = { art: 'start' } | { art: 'lektion'; id: string } | { art: 'wiederholung'; karten: Karte[] };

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

  const zumStart = () => setAnsicht({ art: 'start' });
  const laden = <p className="laden">Wird geladen …</p>;

  let inhalt;
  if (ansicht.art === 'lektion') {
    const lektion = lektionen.find((l) => l.id === ansicht.id) ?? lektionen[0];
    inhalt = (
      <Suspense fallback={laden}>
        <LektionsAnsicht
          lektion={lektion}
          fortschritt={fortschritt}
          pyZustand={pyZustand}
          dispatch={dispatch}
          onLernpfad={zumStart}
          onWiederholen={() => starteWiederholung(false)}
        />
      </Suspense>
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
        />
      </main>
    );
  }

  return (
    <div className="app">
      <Kopf
        fortschritt={fortschritt}
        onStart={zumStart}
        onImport={(datei) => void importieren(datei)}
        onHinweis={(text) => setHinweis({ text, art: 'ok' })}
      />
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
