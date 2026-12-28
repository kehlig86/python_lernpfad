// Glossar als Flyout von rechts: aus jeder Ansicht über die Kopfleiste, zum kurzen Nachschauen.
// Nicht modal: Die Seite bleibt lesbar. Esc oder „Schließen“ führt zurück zum Knopf, der es geöffnet hat.
import { useEffect, useId, useRef, useState } from 'react';
import { GLOSSAR_BEREICHE, glossarSuche, type GlossarBereich } from '../lib/glossar';
import type { Lektion } from '../lib/lektion';

/** `Code` in Backticks als <code>, sonst Text. Ohne Markdown-Bibliothek: Das Glossar gehört zum ersten Laden. */
function MitCode({ text }: { text: string }) {
  return (
    <>
      {text.split('`').map((teil, i) => (i % 2 ? <code key={i}>{teil}</code> : teil))}
    </>
  );
}

interface Props {
  lektionen: Lektion[];
  onSchliessen: () => void;
  onLektion: (id: string) => void;
}

export function Glossar({ lektionen, onSchliessen, onLektion }: Props) {
  const [suche, setSuche] = useState('');
  const eingabe = useRef<HTMLInputElement>(null);
  const titelId = useId();
  const treffer = glossarSuche(suche);
  const titelVon = new Map(lektionen.map((l) => [l.id, l.titel]));

  useEffect(() => {
    eingabe.current?.focus();
  }, []);

  return (
    // div statt aside: role=dialog ist auf aside nicht erlaubt (axe, U15).
    <div
      className="glossar"
      role="dialog"
      aria-labelledby={titelId}
      onKeyDown={(e) => {
        if (e.key === 'Escape') {
          e.stopPropagation();
          onSchliessen();
        }
      }}
    >
      <div className="glossar-kopf">
        <h2 id={titelId}>Glossar</h2>
        <button type="button" className="knopf knopf-hell glossar-zu" onClick={onSchliessen}>
          Schließen
        </button>
      </div>
      <label className="glossar-suche">
        <span>Begriff suchen</span>
        <input ref={eingabe} type="search" value={suche} onChange={(e) => setSuche(e.target.value)} placeholder="etwa Keyword, Liste, Selektor" />
      </label>
      <p className="glossar-anzahl" role="status">
        {suche.trim() ? `${treffer.length} ${treffer.length === 1 ? 'Begriff' : 'Begriffe'} gefunden` : `${treffer.length} Begriffe`}
      </p>
      <div className="glossar-liste">
        {(Object.keys(GLOSSAR_BEREICHE) as GlossarBereich[]).map((bereich) => {
          const eintraege = treffer.filter((e) => e.bereich === bereich);
          if (!eintraege.length) return null;
          return (
            <section key={bereich} aria-label={GLOSSAR_BEREICHE[bereich]}>
              <h3>{GLOSSAR_BEREICHE[bereich]}</h3>
              <dl>
                {eintraege.map((e) => (
                  <div key={e.begriff} className="glossar-eintrag">
                    <dt>{e.begriff}</dt>
                    <dd>
                      <MitCode text={e.erklaerung} />
                      {e.lektion && titelVon.has(e.lektion) && (
                        <button type="button" className="knopf-link glossar-lektion" onClick={() => onLektion(e.lektion!)}>
                          Lektion: {titelVon.get(e.lektion)}
                        </button>
                      )}
                    </dd>
                  </div>
                ))}
              </dl>
            </section>
          );
        })}
        {treffer.length === 0 && <p>Dazu gibt es noch keinen Eintrag. Versuch ein anderes Wort.</p>}
      </div>
    </div>
  );
}
