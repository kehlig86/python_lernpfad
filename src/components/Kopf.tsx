import { useGleitWahl } from './gleitWahl';

// Kopf: Marke links, rechts die Navigation als Knopfgruppe (Lernpfad, Fortschritt).
// Auf Seiten außerhalb der Lektion fluchtet er mit der Inhaltsspalte, in der Lektion geht er über die volle Breite.

interface Props {
  /** Bereich, in dem man gerade ist: Lektion, Einstufung und Wiederholung gehören zum Lernpfad. */
  bereich: 'lernpfad' | 'fortschritt';
  /** Genau die Seite des Bereichs ist offen (Startseite bzw. „Dein Fortschritt“), nicht nur ein Teil davon. */
  seiteOffen: boolean;
  /** Lektion: volle Breite über Seitenleiste und Inhalt. */
  breit: boolean;
  /** Es gibt Geschafftes, das in keiner Sicherung steckt: oranger Punkt am Fortschritt. */
  ungesichert: boolean;
  onLernpfad: () => void;
  onFortschritt: () => void;
  /** Das Glossar ist offen (Flyout rechts). */
  glossarOffen: boolean;
  onGlossar: () => void;
}

function aktuell(gewaehlt: boolean, seiteOffen: boolean) {
  if (!gewaehlt) return undefined;
  return seiteOffen ? 'page' : 'true';
}

export function Kopf({ bereich, seiteOffen, breit, ungesichert, onLernpfad, onFortschritt, glossarOffen, onGlossar }: Props) {
  const gleit = useGleitWahl(bereich === 'lernpfad' ? 0 : 1);
  return (
    <header className={breit ? 'kopf kopf-breit' : 'kopf'}>
      <div className="kopf-innen">
        <button type="button" className="marke" onClick={onLernpfad} title="Zur Startseite">
          <span className="marke-zeichen" aria-hidden="true">
            ›_
          </span>
          <span className="marke-text">Python-Lernpfad</span>
          <span className="marke-variante">4 Etappen</span>
        </button>
        <div className="kopf-rechts">
        <button
          type="button"
          id="glossar-knopf"
          className="kopf-glossar"
          aria-expanded={glossarOffen}
          aria-label="Glossar"
          title="Fachbegriffe nachschlagen"
          onClick={onGlossar}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2V5Z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
            <path d="M4 19a2 2 0 0 1 2-2h13M9 8h6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
          <span className="kopf-glossar-text">Glossar</span>
        </button>
        <nav className={`hauptnav ${gleit.className}`} style={gleit.style} aria-label="Hauptnavigation">
          <button type="button" className="hauptnav-knopf" aria-current={aktuell(bereich === 'lernpfad', seiteOffen)} onClick={onLernpfad}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <circle cx="5" cy="5" r="2" stroke="currentColor" strokeWidth="2" />
              <circle cx="19" cy="19" r="2" stroke="currentColor" strokeWidth="2" />
              <path d="M7 5h7a3 3 0 0 1 0 6h-4a3 3 0 0 0 0 6h7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            Lernpfad
          </button>
          <button
            type="button"
            className="hauptnav-knopf"
            aria-current={aktuell(bereich === 'fortschritt', seiteOffen)}
            title={ungesichert ? 'Noch nicht gesichert: Fortschritt ansehen und sichern' : 'Fortschritt ansehen, sichern und laden'}
            aria-label={ungesichert ? 'Fortschritt, noch nicht gesichert' : undefined}
            onClick={onFortschritt}
          >
            <span className="hauptnav-symbol">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M4 20h16M7 16v-4M12 16V8M17 16V5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>
              {ungesichert && <span className="ungesichert-punkt" aria-hidden="true" />}
            </span>
            Fortschritt
          </button>
        </nav>
        </div>
      </div>
    </header>
  );
}
