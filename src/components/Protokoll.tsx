import type { Ergebnis, Status } from '../lib/pyRunner';
import { AUSFUEHREN_TASTE } from '../lib/tasten';
import { Markdown } from './Markdown';
import { RobotLog } from './RobotLog';

const CHIP: Record<Status, { text: string; art: string; titel: string }> = {
  bestanden: { text: 'PASS', art: 'pass', titel: 'Bestanden' },
  nicht_bestanden: { text: 'FAIL', art: 'fail', titel: 'Noch nicht bestanden' },
  fehler: { text: 'FEHLER', art: 'fail', titel: 'Der Code ist abgestürzt' },
  luecke: { text: 'LÜCKE', art: 'warn', titel: 'Lücke noch offen' },
  timeout: { text: 'TIMEOUT', art: 'warn', titel: 'Abgebrochen' },
  ok: { text: 'OK', art: 'neutral', titel: 'Ausgeführt' },
};

/**
 * Bei Robot-Aufgaben gehören PASS und FAIL dem Test. Ob die Aufgabe gelöst ist, sagt die Leiste mit eigenen Wörtern:
 * Sonst stünde bei einem Test, der rot sein soll, oben „PASS“ und darunter „FAIL“.
 */
const CHIP_ROBOT: Partial<typeof CHIP> = {
  bestanden: { text: 'GELÖST', art: 'pass', titel: 'Aufgabe gelöst' },
  nicht_bestanden: { text: 'NOCH NICHT', art: 'fail', titel: 'Aufgabe noch nicht gelöst' },
};

const chipFuer = (status: Status, robot: boolean) => (robot && CHIP_ROBOT[status]) || CHIP[status];

/** Syntax- und Einrückungsfehler: Der Code ist gar nicht erst gestartet (Meldungstexte aus runner.py). */
function titelFuer(ergebnis: Ergebnis): string {
  if (ergebnis.status === 'fehler' && /^(Syntaxfehler|Die Einrückung)/.test(ergebnis.meldung)) return 'Der Code startet nicht';
  if (ergebnis.status === 'bestanden' && ergebnis.log?.some((t) => t.status === 'FAIL')) return 'Aufgabe gelöst: Der Test ist rot, wie er hier sein soll';
  return chipFuer(ergebnis.status, !!ergebnis.log).titel;
}

/** `Code` in Meldungen als Code zeigen statt mit sichtbaren Backticks (F133). */
function mitCode(text: string) {
  return text.split(/(`[^`\n]+`)/).map((teil, i) =>
    teil.length > 2 && teil.startsWith('`') && teil.endsWith('`') ? <code key={i}>{teil.slice(1, -1)}</code> : teil,
  );
}

/** sanft (Einstufung): Fehlschläge neutral statt rot, "NOCH NICHT" statt "FAIL". */
export function StatusChip({ status, sanft = false, robot = false }: { status: Status; sanft?: boolean; robot?: boolean }) {
  const chip = chipFuer(status, robot);
  const neutral = sanft && chip.art === 'fail';
  return (
    <span className={`chip chip-${neutral ? 'neutral' : chip.art}`} title={chip.titel}>
      {neutral && status === 'nicht_bestanden' ? 'NOCH NICHT' : chip.text}
    </span>
  );
}

interface Props {
  ergebnis: Ergebnis | null;
  laeuft: boolean;
  bereitsBestanden: boolean;
  /** Einstufung: Fehlschläge neutral darstellen. */
  sanft?: boolean;
  merksatz?: string;
  /** Traceback nach einem Absturz aufgeklappt zeigen. Im Niveau Einstieg zu: Der deutsche Hinweis steht darüber. */
  tracebackOffen?: boolean;
  /** „Fehler finden“, erster Lauf mit dem Startcode: Der Absturz ist gewollt und erscheint neutral (UX-15). */
  absturzErwartet?: boolean;
  /** Robot-Aufgabe: „GELÖST“ statt „PASS“. */
  robot?: boolean;
}

export function Merksatz({ text }: { text?: string }) {
  if (!text) return null;
  return (
    <div className="merksatz">
      <h2>Merke</h2>
      <Markdown text={text} />
    </div>
  );
}

export function Protokoll({ ergebnis, laeuft, bereitsBestanden, merksatz, sanft = false, tracebackOffen = true, absturzErwartet = false, robot = false }: Props) {
  if (laeuft) {
    return (
      <section className="protokoll" aria-live="polite" aria-busy="true">
        <div className="protokoll-leiste" key="laeuft">
          <span className="chip chip-neutral">LÄUFT</span>
          <span>Code wird ausgeführt …</span>
        </div>
      </section>
    );
  }

  if (!ergebnis) {
    return (
      <section className="protokoll" aria-live="polite">
        <div className="protokoll-leiste">
          {bereitsBestanden ? (
            <>
              <StatusChip status="bestanden" robot={robot} />
              <span>Diese Aufgabe hast du schon gelöst.</span>
            </>
          ) : (
            <span>
              Noch nicht ausgeführt.{' '}
              <span className="nur-tastatur">
                <kbd>{AUSFUEHREN_TASTE}</kbd> + <kbd>Enter</kbd> führt den Code aus, <kbd>Esc</kbd> verlässt den Editor.
              </span>
            </span>
          )}
        </div>
        {bereitsBestanden && <Merksatz text={merksatz} />}
      </section>
    );
  }

  const erwartet = absturzErwartet && ergebnis.status === 'fehler';
  const art = erwartet ? 'neutral' : CHIP[ergebnis.status].art;
  return (
    <section className="protokoll" aria-live="polite">
      {/* Eigene Schlüssel: Nach jedem Lauf wird das Ergebnis neu eingehängt und blendet ein (Übergang 6). */}
      <div className="protokoll-leiste" key="ergebnis">
        {erwartet ? <span className="chip chip-neutral">ERWARTET</span> : <StatusChip status={ergebnis.status} sanft={sanft} robot={!!ergebnis.log} />}
        <span className="protokoll-titel">{erwartet ? 'Wie erwartet: Der Code stürzt ab. Lies die Meldung.' : titelFuer(ergebnis)}</span>
        <span className="protokoll-dauer">{ergebnis.dauerMs} ms</span>
      </div>
      {ergebnis.meldung && <p className={`protokoll-meldung meldung-${art}`}>{mitCode(ergebnis.meldung)}</p>}
      {ergebnis.ausgabe && (
        <div className="protokoll-block">
          <h2>Ausgabe</h2>
          <pre className={ergebnis.log ? 'ausgabe robot-konsole' : 'ausgabe'}>{ergebnis.ausgabe}</pre>
        </div>
      )}
      {ergebnis.log && <RobotLog tests={ergebnis.log} />}
      {ergebnis.status === 'bestanden' && <Merksatz text={merksatz} />}
      {ergebnis.traceback && (
        <details className="protokoll-block traceback" open={tracebackOffen && ergebnis.status === 'fehler'}>
          <summary>Traceback</summary>
          <pre>{ergebnis.traceback}</pre>
        </details>
      )}
    </section>
  );
}
