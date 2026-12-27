// Log eines Robot-Laufs aus output.xml: pro Test Status und Meldung, darunter jeder Schritt mit Argumenten
// und den Meldungen von Log. log.html selbst darf die App wegen der CSP nicht zeigen (docs/architektur.md).
import type { RobotSchritt, RobotTest } from '../lib/pyRunner';

function statusKlasse(status: string) {
  return status === 'PASS' ? 'pass' : status === 'FAIL' ? 'fail' : 'neutral';
}

function Schritt({ schritt }: { schritt: RobotSchritt }) {
  return (
    <li className={`robot-log-schritt robot-log-${schritt.art}`}>
      <span className={`robot-log-status robot-log-status-${statusKlasse(schritt.status)}`}>{schritt.status}</span>
      <code className="robot-log-name">{schritt.name}</code>
      {schritt.args.map((a, i) => (
        <code key={i} className="robot-log-arg">
          {a}
        </code>
      ))}
      {schritt.meldungen.length > 0 && (
        <ul className="robot-log-meldungen">
          {schritt.meldungen.map((m, i) => (
            <li key={i}>
              <span className="robot-log-stufe">{m.stufe}</span> {m.text}
            </li>
          ))}
        </ul>
      )}
      {schritt.kinder.length > 0 && (
        <ol className="robot-log-kinder">
          {schritt.kinder.map((k, i) => (
            <Schritt key={i} schritt={k} />
          ))}
        </ol>
      )}
    </li>
  );
}

/** Aufklappbares Log unter der Konsole. Ist ein Test rot, ist es offen: Dort sieht man, an welchem Schritt er bricht (F121). */
export function RobotLog({ tests }: { tests: RobotTest[] }) {
  if (!tests.length) return null;
  return (
    <details className="protokoll-block robot-log" open={tests.some((t) => t.status === 'FAIL')}>
      <summary>Log: jeder Schritt mit Argumenten und Meldungen</summary>
      {tests.map((t) => (
        <section key={t.name} className="robot-log-test" aria-label={`Test ${t.name}`}>
          <h4>
            <span className={`robot-log-status robot-log-status-${statusKlasse(t.status)}`}>{t.status}</span> {t.name}
            {t.tags.length > 0 && <span className="robot-log-tags">Tags: {t.tags.join(', ')}</span>}
          </h4>
          {t.meldung && <p className="robot-log-meldung">{t.meldung}</p>}
          <ol className="robot-log-kinder">
            {t.schritte.map((s, i) => (
              <Schritt key={i} schritt={s} />
            ))}
          </ol>
        </section>
      ))}
    </details>
  );
}
