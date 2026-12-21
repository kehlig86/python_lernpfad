import { useRef, useSyncExternalStore } from 'react';
import { exportiereFortschritt, type Fortschritt } from '../lib/fortschritt';
import { pyRunner } from '../lib/pyRunner';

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
  fortschritt: Fortschritt;
  onStart: () => void;
  onImport: (datei: File) => void;
  onHinweis: (text: string) => void;
}

export function Kopf({ fortschritt, onStart, onImport, onHinweis }: Props) {
  const importFeld = useRef<HTMLInputElement>(null);
  return (
    <header className="kopf">
      <button type="button" className="marke" onClick={onStart} aria-label="Zum Lernpfad">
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
            onHinweis('Fortschritt als JSON-Datei heruntergeladen.');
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
            if (datei) onImport(datei);
            e.target.value = '';
          }}
        />
      </div>
    </header>
  );
}
