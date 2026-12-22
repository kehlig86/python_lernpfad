import { useSyncExternalStore } from 'react';
import { pyRunner } from '../lib/pyRunner';

/** Zustand von Python dort, wo er zählt: über dem Code. Vor dem ersten Laden (aus) nichts. */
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

/** Kopfzeile der Werkbank: Dateiname links, rechts ein Hinweis (etwa „nur lesen“) und der Python-Status. */
export function WerkbankKopf({ datei, hinweis }: { datei: string; hinweis?: string | false }) {
  return (
    <div className="werkbank-kopf">
      <span className="datei">{datei}</span>
      <span className="werkbank-kopf-rechts">
        {hinweis && <span className="werkbank-hinweis">{hinweis}</span>}
        <PythonStatus />
      </span>
    </div>
  );
}
