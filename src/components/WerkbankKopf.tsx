import { useSyncExternalStore } from 'react';
import { pyRunner } from '../lib/pyRunner';

/**
 * Zustand der Laufzeit dort, wo er zählt: über dem Code. Vor dem ersten Laden (aus) nichts.
 * In Robot-Schritten zählt Robot Framework: Es lädt nach Python, solange es fehlt, heißt der Zustand „lädt“.
 */
function LaufzeitStatus({ robot }: { robot: boolean }) {
  const python = useSyncExternalStore(pyRunner.abonnieren, () => pyRunner.aktuellerZustand);
  const robotFramework = useSyncExternalStore(pyRunner.abonnieren, () => pyRunner.aktuellerRobotZustand);
  if (python === 'aus') return null;
  const zustand = robot && python === 'bereit' ? (robotFramework === 'aus' ? 'laedt' : robotFramework) : python;
  const name = robot ? 'Robot Framework' : 'Python';
  const text = { laedt: `${name} lädt …`, bereit: `${name} bereit`, fehler: `${name} nicht verfügbar` }[zustand];
  return (
    <span className={`py-status py-${zustand}`} role="status">
      <span className="py-punkt" aria-hidden="true" />
      {text}
    </span>
  );
}

/** Kopfzeile der Werkbank: Dateiname links, rechts ein Hinweis (etwa „nur lesen“) und der Zustand von Python oder Robot Framework. */
export function WerkbankKopf({ datei, hinweis, robot = false }: { datei: string; hinweis?: string | false; robot?: boolean }) {
  return (
    <div className="werkbank-kopf">
      <span className="datei">{datei}</span>
      <span className="werkbank-kopf-rechts">
        {hinweis && <span className="werkbank-hinweis">{hinweis}</span>}
        <LaufzeitStatus robot={robot} />
      </span>
    </div>
  );
}
