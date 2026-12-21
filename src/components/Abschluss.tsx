import { useState } from 'react';
import { istHolprig, schrittStand } from '../lib/ablauf';
import type { LektionStand, SchrittStand } from '../lib/fortschritt';
import { NIVEAUS, type Lektion, type Niveau, type Schritt, type SchrittTyp } from '../lib/lektion';
import { NIVEAU_INFO, niveauVorschlag } from '../lib/niveau';

interface Props {
  lektion: Lektion;
  schritte: Schritt[];
  stand: LektionStand | undefined;
  niveau: Niveau;
  onZuSchritt: (index: number) => void;
  onNiveau: (niveau: Niveau) => void;
  onLernpfad: () => void;
  sicherungFaellig: boolean;
  onExport: () => void;
}

/**
 * Erinnerung zum Sichern. Bleibt nach dem Export stehen, statt mitsamt dem Knopf zu verschwinden.
 * Ob die Datei wirklich gespeichert wurde, verrät der Browser nicht: deshalb „gestartet“, nicht „gesichert“.
 */
function Sichern({ faellig, onExport }: { faellig: boolean; onExport: () => void }) {
  const [gesichert, setGesichert] = useState(false);
  if (!faellig && !gesichert) return null;
  return (
    <section className="sichern" aria-labelledby="sichern-titel">
      <h2 id="sichern-titel">Fortschritt sichern</h2>
      <p>
        Dein Fortschritt liegt nur in diesem Browser. Manche Browser, etwa Safari, löschen ihn, wenn du die Seite etwa eine
        Woche nicht öffnest. Auch „Browserdaten löschen“ entfernt ihn. Ein Export sichert ihn als Datei, mit „Importieren“
        holst du ihn zurück.
      </p>
      {gesichert ? (
        <p className="sichern-ok" role="status">
          Export gestartet. Schau kurz nach, ob die Datei angekommen ist, meist im Ordner Downloads.
        </p>
      ) : (
        <button
          type="button"
          className="knopf knopf-hell"
          onClick={() => {
            onExport();
            setGesichert(true);
          }}
        >
          Fortschritt exportieren
        </button>
      )}
    </section>
  );
}

function beschreibe(typ: SchrittTyp, s: SchrittStand): string {
  if (typ === 'info' || typ === 'robot') return 'gelesen';
  if (typ === 'vorhersage') return s.vorhersageRichtig ? 'Vorhersage richtig' : 'Vorhersage daneben';
  if (s.mitLoesung) return 'mit Musterlösung';
  const versuche = s.versuche === 1 ? 'beim ersten Versuch' : `nach ${s.versuche} Versuchen`;
  const tipps = s.tippsGezeigt ? `, ${s.tippsGezeigt} ${s.tippsGezeigt === 1 ? 'Tipp' : 'Tipps'}` : '';
  return versuche + tipps;
}

export function Abschluss({ lektion, schritte, stand, niveau, onZuSchritt, onNiveau, onLernpfad, sicherungFaellig, onExport }: Props) {
  const vorschlag = niveauVorschlag(niveau, schritte, stand);
  return (
    <div className="abschluss">
      <h1 ref={(h) => h?.focus({ preventScroll: true })} tabIndex={-1}>
        Lektion abgeschlossen
      </h1>
      <p className="abschluss-lead">{lektion.titel}</p>

      <section className="lernziele lernziele-erreicht" aria-label="Erreichte Lernziele">
        <h2>Das kannst du jetzt</h2>
        <ul>
          {lektion.ziele.map((z) => (
            <li key={z}>{z}</li>
          ))}
        </ul>
      </section>

      {vorschlag && (
        <section className="vorschlag">
          <p>
            {NIVEAUS.indexOf(vorschlag) > NIVEAUS.indexOf(niveau)
              ? `Das lief glatt: alles beim ersten Versuch, ohne Tipps. Willst du die nächsten Lektionen auf ${NIVEAU_INFO[vorschlag].name} machen?`
              : `Hier hast du öfter die Musterlösung gebraucht. Willst du die nächsten Lektionen auf ${NIVEAU_INFO[vorschlag].name} machen?`}
          </p>
          <button type="button" className="knopf knopf-hell" onClick={() => onNiveau(vorschlag)}>
            Auf {NIVEAU_INFO[vorschlag].name} umstellen
          </button>
        </section>
      )}

      <ol className="abschluss-liste">
        {schritte.map((s, i) => {
          const st = schrittStand(stand, s.slug);
          const schwach = (s.typ === 'vorhersage' && !st.vorhersageRichtig) || st.mitLoesung;
          return (
            <li key={s.slug}>
              <button type="button" className="abschluss-zeile" onClick={() => onZuSchritt(i)}>
                <span className="abschluss-titel">{s.titel}</span>
                <span className={schwach ? 'abschluss-wert schwach' : 'abschluss-wert'}>{beschreibe(s.typ, st)}</span>
              </button>
            </li>
          );
        })}
      </ol>
      <p className="abschluss-hinweis">
        {lektion.karten.length} Wiederholungskarten zu dieser Lektion sind angelegt.{' '}
        {istHolprig(schritte, stand) ? 'Weil nicht alles glatt lief, sind sie schon heute fällig.' : 'Sie sind ab morgen fällig.'}
      </p>
      <Sichern faellig={sicherungFaellig} onExport={onExport} />
      <div className="abschluss-knoepfe">
        <button type="button" className="knopf knopf-weiter" onClick={onLernpfad}>
          Zum Lernpfad
        </button>
        <button type="button" className="knopf knopf-hell" onClick={() => onZuSchritt(0)}>
          Lektion von vorn ansehen
        </button>
      </div>
    </div>
  );
}
