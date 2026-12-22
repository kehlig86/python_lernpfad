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
  /** Die Seite „Dein Fortschritt“ ist offen: Der Knopf zeigt das an. */
  aufFortschritt: boolean;
}

export function Kopf({ neu, onStart, onImport, onFortschritt, aufFortschritt }: Props) {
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
          <button
            type="button"
            className="knopf kopf-knopf"
            onClick={onFortschritt}
            aria-current={aufFortschritt ? 'page' : undefined}
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path d="M2 14.2h12M4.5 11.5V9M8 11.5V6M11.5 11.5V2.8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
            Dein Fortschritt
          </button>
        )}
      </div>
    </header>
  );
}
