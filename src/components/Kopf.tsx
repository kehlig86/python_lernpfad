import { useSyncExternalStore } from 'react';
import { pyRunner } from '../lib/pyRunner';
import { ImportKnopf } from './ImportKnopf';

function PythonStatus() {
  const zustand = useSyncExternalStore(pyRunner.abonnieren, () => pyRunner.aktuellerZustand);
  if (zustand === 'aus') return null;
  const text = { laedt: 'Python lädt …', bereit: 'Python bereit', fehler: 'Python nicht verfügbar' }[zustand];
  return (
    <span className={`py-status py-${zustand}`} role="status">
      <span className="py-punkt" aria-hidden="true" />
      {text}
    </span>
  );
}

interface Props {
  /** Erster Besuch: statt „Dein Fortschritt“ nur Laden von einem anderen Gerät. */
  neu: boolean;
  onStart: () => void;
  onImport: (datei: File) => void;
  onFortschritt: () => void;
}

export function Kopf({ neu, onStart, onImport, onFortschritt }: Props) {
  return (
    <header className="kopf">
      <button type="button" className="marke" onClick={onStart} title="Zur Startseite">
        <span className="marke-zeichen" aria-hidden="true">
          ›_
        </span>
        <span className="marke-text">Python-Lernpfad</span>
      </button>
      <div className="kopf-rechts">
        <PythonStatus />
        {neu ? (
          <ImportKnopf className="knopf-link kopf-link" onImport={onImport}>
            Fortschritt laden
          </ImportKnopf>
        ) : (
          <button type="button" className="knopf knopf-hell" onClick={onFortschritt}>
            Dein Fortschritt
          </button>
        )}
      </div>
    </header>
  );
}
