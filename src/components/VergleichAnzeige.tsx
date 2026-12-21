import type { Vergleich } from '../lib/lektion';
import type { Ergebnis } from '../lib/pyRunner';
import { Markdown } from './Markdown';
import { StatusChip } from './Protokoll';

interface Props {
  vergleich: Vergleich | null;
  ergebnis: Ergebnis | null;
  vorhersage: string;
  erklaerung?: string;
}

/** Ergebnis einer Vorhersage: PASS/FAIL, beide Ausgaben nebeneinander, Denkfehler und Erklärung. */
export function VergleichAnzeige({ vergleich, ergebnis, vorhersage, erklaerung }: Props) {
  if (!vergleich) return null;
  return (
    <section className="protokoll" aria-live="polite">
      <div className="protokoll-leiste">
        <StatusChip status={vergleich.richtig ? 'bestanden' : 'nicht_bestanden'} />
        <span className="protokoll-titel">{vergleich.richtig ? 'Vorhersage stimmt' : 'Vorhersage weicht ab'}</span>
      </div>
      {vergleich.hinweis && <p className="protokoll-meldung meldung-pass">{vergleich.hinweis}</p>}
      {ergebnis?.status === 'ok' && (
        <div className="vergleich">
          <div className="protokoll-block">
            <h3>Deine Vorhersage</h3>
            <pre>{vorhersage}</pre>
          </div>
          <div className="protokoll-block">
            <h3>Tatsächliche Ausgabe</h3>
            <pre>{ergebnis.ausgabe}</pre>
          </div>
        </div>
      )}
      {ergebnis && ergebnis.status !== 'ok' && <p className="protokoll-meldung meldung-fail">{ergebnis.meldung}</p>}
      {vergleich.denkfehler && (
        <div className="denkfehler">
          <h3>Typischer Denkfehler</h3>
          <Markdown text={vergleich.denkfehler.erklaerung} />
        </div>
      )}
      {erklaerung && !vergleich.denkfehler && <Markdown text={erklaerung} className="erklaerung" />}
    </section>
  );
}
