import type { Vergleich } from '../lib/lektion';
import type { Ergebnis } from '../lib/pyRunner';
import { zeilenVergleich, type Zeile } from '../lib/zeilenVergleich';
import { Markdown } from './Markdown';
import { StatusChip } from './Protokoll';

interface Props {
  vergleich: Vergleich | null;
  ergebnis: Ergebnis | null;
  vorhersage: string;
  erklaerung?: string;
  /** Einstufung: daneben liegende Vorhersage neutral als "notiert" zeigen. */
  sanft?: boolean;
}

/** Ausgabe mit markierten Abweichungen: abweichende Zeilen getönt, die abweichende Stelle hervorgehoben. */
function Markiert({ zeilen, seite }: { zeilen: Zeile[]; seite: 'vorhersage' | 'ausgabe' }) {
  return (
    <pre className="ausgabe ausgabe-markiert">
      {zeilen.map((z, i) => (
        <span key={i} className={`vz vz-${z.art}`}>
          {z.art === 'allein' && <span className="sr-only">{seite === 'vorhersage' ? 'Zeile zu viel: ' : 'Zeile fehlt in deiner Vorhersage: '}</span>}
          {z.teile.map((t, k) =>
            t.markiert ? (
              <mark key={k} className="vz-stelle">
                {t.text}
              </mark>
            ) : (
              t.text
            ),
          )}
        </span>
      ))}
    </pre>
  );
}

/** Ergebnis einer Vorhersage: PASS/FAIL, beide Ausgaben nebeneinander, Denkfehler und Erklärung. */
export function VergleichAnzeige({ vergleich, ergebnis, vorhersage, erklaerung, sanft = false }: Props) {
  if (!vergleich) return null;
  const notiert = sanft && !vergleich.richtig;
  const unterschiede = !vergleich.richtig && ergebnis?.status === 'ok' ? zeilenVergleich(vorhersage, ergebnis.ausgabe) : null;
  return (
    <section className="protokoll" aria-live="polite">
      <div className="protokoll-leiste">
        {/* Eine Schätzung ist kein Testergebnis: daneben heißt DANEBEN, nicht rotes FAIL (F136). */}
        {notiert ? (
          <span className="chip chip-neutral">NOTIERT</span>
        ) : vergleich.richtig ? (
          <StatusChip status="bestanden" />
        ) : (
          <span className="chip chip-warn" title="Vorhersage weicht ab">
            DANEBEN
          </span>
        )}
        <span className="protokoll-titel">
          {vergleich.richtig ? 'Vorhersage stimmt' : notiert ? 'Nicht ganz. Das Thema kommt in der Lektion dran.' : 'Vorhersage weicht ab'}
        </span>
      </div>
      {vergleich.hinweis && <p className="protokoll-meldung meldung-pass">{vergleich.hinweis}</p>}
      {ergebnis?.status === 'ok' &&
        (vergleich.richtig ? (
          <div className="vergleich">
            <div className="protokoll-block">
              <h2>Deine Vorhersage</h2>
              <pre className="ausgabe">{vorhersage}</pre>
            </div>
            <div className="protokoll-block">
              <h2>Tatsächliche Ausgabe</h2>
              <pre className="ausgabe">{ergebnis.ausgabe}</pre>
            </div>
          </div>
        ) : (
          // Daneben: zeigen, WO es abweicht, damit man nicht Zeichen für Zeichen selbst vergleichen muss.
          <>
            <div className="vergleich">
              <div className="protokoll-block">
                <h2>Deine Vorhersage</h2>
                <Markiert zeilen={unterschiede!.vorhersage} seite="vorhersage" />
              </div>
              <div className="protokoll-block">
                <h2>Tatsächliche Ausgabe</h2>
                <Markiert zeilen={unterschiede!.ausgabe} seite="ausgabe" />
              </div>
            </div>
            <p className="vergleich-legende">
              <mark className="vz-stelle">Markiert</mark> ist, wo deine Vorhersage abweicht.
            </p>
          </>
        ))}
      {ergebnis && ergebnis.status !== 'ok' && <p className="protokoll-meldung meldung-fail">{ergebnis.meldung}</p>}
      {vergleich.denkfehler && (
        <div className="denkfehler">
          <h2>Typischer Denkfehler</h2>
          <Markdown text={vergleich.denkfehler.erklaerung} />
        </div>
      )}
      {erklaerung && !vergleich.denkfehler && <Markdown text={erklaerung} className="erklaerung" />}
    </section>
  );
}
