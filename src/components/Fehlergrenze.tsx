// Fängt Fehler beim Anzeigen ab: statt einer weißen Seite gibt es einen Weg hinaus,
// ohne dass der gespeicherte Fortschritt verloren geht.
import { Component, type ErrorInfo, type ReactNode } from 'react';
import { exportiereFuerAuswertung, ladeFortschritt, loescheFortschritt } from '../lib/fortschritt';
import { protokolliere } from '../lib/protokoll';

interface Zustand {
  fehler: Error | null;
  bestaetigen: boolean;
}

export class Fehlergrenze extends Component<{ children: ReactNode }, Zustand> {
  state: Zustand = { fehler: null, bestaetigen: false };

  static getDerivedStateFromError(fehler: Error): Partial<Zustand> {
    return { fehler };
  }

  componentDidCatch(fehler: Error, info: ErrorInfo) {
    console.error('Python-Lernpfad:', fehler, info.componentStack);
    protokolliere({ art: 'app', meldung: `${fehler.name}: ${fehler.message}`, stapel: `${fehler.stack ?? ''}\n${info.componentStack ?? ''}`.trim() });
  }

  render() {
    const { fehler, bestaetigen } = this.state;
    if (!fehler) return this.props.children;
    return (
      <main className="haupt haupt-breit fehlerseite">
        <div className="abschluss">
          <h1>Da ist etwas schiefgelaufen</h1>
          <p className="abschluss-lead">
            Die Seite konnte nicht angezeigt werden. Dein Fortschritt ist weiter im Browser gespeichert. Sichere ihn zuerst,
            dann lade die Seite neu.
          </p>
          <div className="abschluss-knoepfe">
            <button type="button" className="knopf knopf-weiter" onClick={() => exportiereFuerAuswertung(ladeFortschritt())}>
              Fortschritt exportieren
            </button>
            <button type="button" className="knopf knopf-hell" onClick={() => window.location.reload()}>
              Seite neu laden
            </button>
          </div>
          <p className="abschluss-hinweis fehlerseite-zuruecksetzen">
            Hilft das nicht, setz den Fortschritt zurück. Exportiere ihn vorher, dann kannst du ihn später wieder importieren.
          </p>
          <p>
            {bestaetigen ? (
              <button
                type="button"
                className="knopf knopf-gefahr"
                onClick={() => {
                  loescheFortschritt();
                  window.location.reload();
                }}
              >
                Ja, Fortschritt löschen
              </button>
            ) : (
              <button type="button" className="knopf knopf-hell" onClick={() => this.setState({ bestaetigen: true })}>
                Fortschritt zurücksetzen
              </button>
            )}
          </p>
          <details className="fehlerseite-details">
            <summary>Technische Details</summary>
            <pre>{fehler.message}</pre>
          </details>
        </div>
      </main>
    );
  }
}
