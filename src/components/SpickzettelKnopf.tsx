// Spickzettel der Lektion über alle folgenden Schritte erreichbar: Knopf am Schritt, Flyout von rechts wie das Glossar.
// Nicht modal, damit Aufgabe und Spickzettel nebeneinander lesbar bleiben.
import { useEffect, useId, useRef, useState } from 'react';
import type { Spickzettel } from '../lib/spickzettel';
import { Markdown } from './Markdown';

export function SpickzettelKnopf({ zettel }: { zettel: Spickzettel[] }) {
  const [offen, setOffen] = useState(false);
  const knopf = useRef<HTMLButtonElement>(null);
  const zu = useRef<HTMLButtonElement>(null);
  const titelId = useId();
  useEffect(() => {
    if (offen) zu.current?.focus();
  }, [offen]);
  if (!zettel.length) return null;
  const schliessen = () => {
    setOffen(false);
    knopf.current?.focus();
  };
  return (
    <>
      <button ref={knopf} type="button" className="spickzettel-knopf" aria-expanded={offen} onClick={() => (offen ? schliessen() : setOffen(true))}>
        <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z" />
          <path d="M14 3v6h6M8 13h8M8 17h5" />
        </svg>
        Spickzettel
      </button>
      {offen && (
        <div
          className="glossar spickzettel-flyout"
          role="dialog"
          aria-labelledby={titelId}
          onKeyDown={(e) => {
            if (e.key === 'Escape') {
              e.stopPropagation();
              schliessen();
            }
          }}
        >
          <div className="glossar-kopf">
            <h2 id={titelId}>Spickzettel</h2>
            <button ref={zu} type="button" className="knopf knopf-hell glossar-zu" onClick={schliessen}>
              Schließen
            </button>
          </div>
          <div className="glossar-liste">
            {zettel.map((z) => (
              <section key={z.titel}>
                <h3>{z.titel}</h3>
                <Markdown text={z.inhalt} />
              </section>
            ))}
          </div>
        </div>
      )}
    </>
  );
}
