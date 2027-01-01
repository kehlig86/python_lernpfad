import { useEffect, useState, useSyncExternalStore } from 'react';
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

/**
 * Solange geladen wird: sagen, dass das nur beim ersten Mal dauert, ohne Technik (UX-11). Sonst wirkt die Seite wie
 * hängengeblieben. Nach dem ersten Start in diesem Browser kommt der Hinweis nicht wieder.
 */
const GESTARTET = 'python-lernpfad-vier:werkbank-gestartet';

function schonGestartet(): boolean {
  try {
    return localStorage.getItem(GESTARTET) === 'ja';
  } catch {
    return false;
  }
}

function LadeHinweis({ robot }: { robot: boolean }) {
  const python = useSyncExternalStore(pyRunner.abonnieren, () => pyRunner.aktuellerZustand);
  const robotFramework = useSyncExternalStore(pyRunner.abonnieren, () => pyRunner.aktuellerRobotZustand);
  const fertig = python === 'bereit' && (!robot || robotFramework === 'bereit');
  const [frueher] = useState(schonGestartet);
  useEffect(() => {
    if (!fertig) return;
    try {
      localStorage.setItem(GESTARTET, 'ja');
    } catch {
      /* ohne Speicher kommt der Hinweis eben wieder */
    }
  }, [fertig]);
  if (frueher) return null;
  let text = '';
  if (python === 'laedt') text = 'Einen Moment, die Werkbank startet. Nur beim ersten Mal dauert es länger.';
  else if (robot && python === 'bereit' && robotFramework !== 'bereit' && robotFramework !== 'fehler') {
    text = 'Robot Framework startet …';
  }
  return text ? <p className="werkbank-ladehinweis">{text}</p> : null;
}

/** Robot Framework ließ sich nicht laden: sagen, was das heißt, und einen neuen Versuch anbieten. */
function RobotLadefehler() {
  const python = useSyncExternalStore(pyRunner.abonnieren, () => pyRunner.aktuellerZustand);
  const robotFramework = useSyncExternalStore(pyRunner.abonnieren, () => pyRunner.aktuellerRobotZustand);
  if (python !== 'bereit' || robotFramework !== 'fehler') return null;
  return (
    <div className="werkbank-ladefehler" role="alert">
      <p>
        Robot Framework konnte nicht geladen werden ({pyRunner.robotFehlermeldung.replace(/^Robot Framework: /, '').replace(/^Robot Framework nicht ladbar \((.+)\)$/, '$1')}). Prüf die
        Internetverbindung; im Firmennetz blockiert manchmal ein Proxy .whl-Dateien.
      </p>
      <button type="button" className="knopf knopf-hell" onClick={() => pyRunner.robotVorbereiten()}>
        Erneut laden
      </button>
    </div>
  );
}

/** Kopfzeile der Werkbank: Dateiname links, rechts ein Hinweis (etwa „nur lesen“) und der Zustand von Python oder Robot Framework. */
export function WerkbankKopf({ datei, hinweis, robot = false }: { datei: string; hinweis?: string | false; robot?: boolean }) {
  return (
    <>
      <div className="werkbank-kopf">
        <span className="datei">{datei}</span>
        <span className="werkbank-kopf-rechts">
          {hinweis && <span className="werkbank-hinweis">{hinweis}</span>}
          <LaufzeitStatus robot={robot} />
        </span>
      </div>
      <LadeHinweis robot={robot} />
      {robot && <RobotLadefehler />}
    </>
  );
}
