// Schritt typ=bericht: einen Text in Feldern schreiben, etwa eine Fehlerbeschreibung, und danach mit einem Beispiel vergleichen.
// Freien Text kann die App nicht bewerten. Darum zeigt sie erst nach dem Schreiben ein Beispiel pro Feld, und ein
// Selbstcheck nennt, worauf es ankommt. Der Text wird wie jeder Code-Entwurf mit dem Lernstand im Browser gespeichert.
import { useId, useState } from 'react';
import { Seiten } from './Beilagen';
import { Hintergrund } from './Schritte';
import type { SchrittProps } from './Schritte';
import { Markdown, MarkdownZeile } from './Markdown';
import { Merksatz } from './Protokoll';

/** Gespeicherte Texte lesen: JSON-Liste, ein Eintrag pro Feld. Passt sie nicht (mehr), beginnt der Bericht leer. */
export function leseEntwurf(code: string | undefined, anzahl: number): string[] {
  try {
    const liste: unknown = JSON.parse(code ?? '');
    if (Array.isArray(liste) && liste.length === anzahl && liste.every((t) => typeof t === 'string')) return liste as string[];
  } catch {
    // kein gespeicherter Entwurf
  }
  return Array<string>(anzahl).fill('');
}

/** Ein paar Zeichen reichen: Es geht um „nicht leer gelassen“, nicht um eine Länge. */
const GEFUELLT = 3;

export function BerichtSchritt({ schritt, stand, niveau, weiterText, onStand, onWeiter }: SchrittProps) {
  const [texte, setTexte] = useState(() => leseEntwurf(stand.code, schritt.felder.length));
  const [verglichen, setVerglichen] = useState(stand.erledigt);
  const [haken, setHaken] = useState<boolean[]>(() => schritt.selbstcheck.map(() => stand.erledigt));
  const id = useId();
  const leer = texte.filter((t) => t.trim().length < GEFUELLT).length;
  const offen = haken.filter((h) => !h).length;

  const schreibe = (i: number, text: string) => {
    const neu = texte.map((t, j) => (j === i ? text : t));
    setTexte(neu);
    onStand({ code: JSON.stringify(neu) });
  };

  return (
    <div className="aufgabe aufgabe-bericht">
      <section className="lesen">
        <Markdown text={schritt.text} />
        <Hintergrund text={schritt.hintergrund} niveau={niveau} />
        <Seiten beilagen={schritt.beilagen} />
        {schritt.tipps.length > 0 && (
          <details className="lokal-hilfe">
            <summary>Wie fange ich an?</summary>
            {schritt.tipps.map((tipp, i) => (
              <div key={i} className="tipp">
                <Markdown text={tipp} />
              </div>
            ))}
          </details>
        )}
      </section>
      <section className="werkbank werkbank-bericht" aria-label="Bericht">
        <div className="werkbank-kopf">
          <span className="datei">Dein Bericht</span>
          <span className="werkbank-hinweis">wird nicht verschickt</span>
        </div>
        <div className="bericht-felder">
          {schritt.felder.map((feld, i) => (
            <div key={feld.name} className="bericht-feld">
              <label htmlFor={`${id}-${i}`}>{feld.name}</label>
              <p id={`${id}-${i}-frage`} className="bericht-frage">
                <MarkdownZeile text={feld.frage} />
              </p>
              <textarea
                id={`${id}-${i}`}
                aria-describedby={`${id}-${i}-frage`}
                rows={2}
                value={texte[i]}
                onChange={(e) => schreibe(i, e.target.value)}
              />
              {verglichen && (
                <div className="bericht-beispiel">
                  <span>Beispiel</span>
                  <MarkdownZeile text={feld.beispiel} />
                </div>
              )}
            </div>
          ))}
        </div>
        {verglichen && (
          <>
            <p className="bericht-pruefen">Vergleich deine Sätze mit dem Beispiel und bessere nach. Wörtlich gleich müssen sie nicht sein. Prüf dich selbst:</p>
            <ul className="selbstcheck">
              {schritt.selbstcheck.map((punkt, i) => (
                <li key={i}>
                  <label>
                    <input
                      type="checkbox"
                      checked={haken[i]}
                      disabled={stand.erledigt}
                      onChange={(e) => setHaken((alt) => alt.map((h, j) => (j === i ? e.target.checked : h)))}
                    />
                    <MarkdownZeile text={punkt} />
                  </label>
                </li>
              ))}
            </ul>
          </>
        )}
        {stand.erledigt && <Merksatz text={schritt.merksatz} />}
        <div className="werkbank-aktionen">
          {stand.erledigt ? (
            <button type="button" className="knopf knopf-weiter" onClick={onWeiter}>
              {weiterText}
            </button>
          ) : verglichen ? (
            <button type="button" className="knopf knopf-weiter" disabled={offen > 0} onClick={() => onStand({ erledigt: true, versuche: 1 })}>
              {offen > 0 ? `Fertig (noch ${offen} offen)` : 'Fertig'}
            </button>
          ) : (
            <button type="button" className="knopf knopf-weiter" disabled={leer > 0} onClick={() => setVerglichen(true)}>
              {leer > 0 ? `Mit dem Beispiel vergleichen (noch ${leer} ${leer === 1 ? 'Feld' : 'Felder'} leer)` : 'Mit dem Beispiel vergleichen'}
            </button>
          )}
        </div>
      </section>
    </div>
  );
}
