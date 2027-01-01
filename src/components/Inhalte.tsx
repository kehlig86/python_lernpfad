// Inhalte einer Etappe als Fenster von rechts, aus „Dein Weg“ beim ersten Besuch: erst kurz, dann genauer.
// „Überblick“ sagt, was die Etappe bringt und wie sie sich aufteilt; „Alle Lektionen“ nennt jede Lektion und warum ein Block dran ist.
// Nur zum Ansehen: Gestartet wird über „Wo fängst du an?“, damit niemand am passenden Einstieg vorbeiläuft.
import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import { ETAPPEN_HINWEIS } from '../lib/kurs';
import { ETIKETT, etappenBloecke, lehrplan } from '../lib/lehrplan';
import type { Lektion } from '../lib/lektion';
import { blockDauer, grobeDauer, lektionsSuche } from '../lib/inhalte';
import { etappenUmfang } from '../lib/lernweg';
import { Etikett } from './Weg';

const REITER = [
  ['ueberblick', 'Überblick'],
  ['lektionen', 'Alle Lektionen'],
] as const;
type Reiter = (typeof REITER)[number][0];

interface Props {
  /** Etappe, mit der das Fenster aufgeht. */
  start: number;
  lektionen: Lektion[];
  /** Fenster ist zu; einstieg: Es soll bei „Wo fängst du an?“ weitergehen. */
  onZu: (einstieg: boolean) => void;
}

export function Inhalte({ start, lektionen, onZu }: Props) {
  const [nummer, setNummer] = useState(start);
  const [reiter, setReiter] = useState<Reiter>('ueberblick');
  const [suche, setSuche] = useState('');
  const fenster = useRef<HTMLDialogElement>(null);
  const inhalt = useRef<HTMLDivElement>(null);
  const einstieg = useRef(false);
  const id = useId();

  // Modal: Der Browser hält den Fokus im Fenster, schließt mit Esc und gibt den Fokus an die Etappe zurück.
  useEffect(() => {
    const d = fenster.current;
    if (d && !d.open) d.showModal();
  }, []);
  // Neue Etappe oder anderer Reiter beginnt oben.
  useEffect(() => {
    inhalt.current?.scrollTo(0, 0);
  }, [nummer, reiter]);

  const etappe = lehrplan.etappen[nummer - 1];
  const naechste = lehrplan.etappen[nummer];
  const umfang = etappenUmfang(nummer, lektionen);
  const bloecke = etappenBloecke(nummer);
  const laengster = Math.max(...bloecke.map((b) => blockDauer(b, lektionen)));
  const titel = new Map(lektionen.map((l) => [l.id, l]));
  const treffer = lektionsSuche(suche, lektionen);

  const waehleEtappe = (n: number) => {
    setNummer(n);
    setSuche('');
  };
  const reiterTaste = (e: KeyboardEvent) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault();
    const neu: Reiter = reiter === 'ueberblick' ? 'lektionen' : 'ueberblick';
    setReiter(neu);
    document.getElementById(`${id}-${neu}`)?.focus();
  };

  return (
    <dialog
      ref={fenster}
      className="inhalte"
      aria-labelledby={`${id}-titel`}
      onClose={() => onZu(einstieg.current)}
      // Klick neben das Fenster trifft das dialog-Element selbst, alles andere ein Kind.
      onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
    >
      <div className="inhalte-rahmen">
        <div className="inhalte-kopf">
          <h2 id={`${id}-titel`}>Inhalte des Lernpfads</h2>
          <button type="button" className="inhalte-zu" aria-label="Schließen" onClick={() => fenster.current?.close()}>
            <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>
        <div className="inhalte-etappen" role="group" aria-label="Etappe wählen">
          {lehrplan.etappen.map((e) => (
            <button key={e.nummer} type="button" aria-pressed={e.nummer === nummer} aria-label={`Etappe ${e.nummer}: ${e.titel}`} title={e.titel} onClick={() => waehleEtappe(e.nummer)}>
              {e.nummer}
            </button>
          ))}
        </div>
        <div className="inhalte-titel" aria-live="polite">
          <h3>
            Etappe {nummer}: {etappe.titel}
          </h3>
          <p>
            {etappe.art}, {umfang.lektionen} Lektionen, etwa {umfang.stunden} Stunden
          </p>
        </div>
        <div className="inhalte-reiter" role="tablist" aria-label="Ansicht" onKeyDown={reiterTaste}>
          {REITER.map(([art, text]) => (
            <button key={art} type="button" role="tab" id={`${id}-${art}`} aria-selected={reiter === art} aria-controls={`${id}-inhalt`} tabIndex={reiter === art ? 0 : -1} onClick={() => setReiter(art)}>
              {text}
            </button>
          ))}
        </div>
        <div ref={inhalt} className="inhalte-inhalt" role="tabpanel" id={`${id}-inhalt`} aria-labelledby={`${id}-${reiter}`} tabIndex={0}>
          {reiter === 'ueberblick' ? (
            <>
              <p className="inhalte-ziel">{etappe.ziel}</p>
              <h4>Danach kannst du</h4>
              <ul className="inhalte-danach">
                {etappe.danach.map((d) => (
                  <li key={d}>{d}</li>
                ))}
              </ul>
              <h4>Das kommt auf dich zu</h4>
              <ul className="inhalte-bloecke">
                {bloecke.map((b) => (
                  <li key={b.id}>
                    <span>
                      <strong>{b.titel}</strong> <span className="inhalte-fach">{ETIKETT[b.fach]}</span>
                    </span>
                    <span className="inhalte-zeit">{grobeDauer(blockDauer(b, lektionen))}</span>
                    <span className="inhalte-balken" aria-hidden="true">
                      <span className={`inhalte-balken-${b.fach}`} style={{ width: `${(blockDauer(b, lektionen) / laengster) * 100}%` }} />
                    </span>
                  </li>
                ))}
              </ul>
              {ETAPPEN_HINWEIS[nummer] && <p className="inhalte-hinweis">{ETAPPEN_HINWEIS[nummer]}</p>}
            </>
          ) : (
            <>
              <label className="inhalte-suche">
                <span>Lektion suchen, in allen Etappen</span>
                <input type="search" value={suche} onChange={(e) => setSuche(e.target.value)} placeholder="etwa Listen oder Selektoren" />
              </label>
              <p className="inhalte-anzahl" role="status">
                {suche.trim() && `${treffer.length} ${treffer.length === 1 ? 'Lektion' : 'Lektionen'} gefunden`}
              </p>
              {suche.trim() ? (
                <ul className="inhalte-lektionen">
                  {treffer.map((t) => (
                    <li key={t.lektion.id}>
                      <span>
                        <strong>{t.lektion.titel}</strong>
                        <span className="inhalte-ort">
                          Etappe {t.block.etappe}, {t.block.titel}
                        </span>
                      </span>
                      <span className="inhalte-zeit">{t.lektion.dauerMin} Min</span>
                    </li>
                  ))}
                </ul>
              ) : (
                bloecke.map((b) => (
                  <section key={b.id} className="inhalte-abschnitt">
                    <h4>
                      {b.titel} <Etikett block={b} />
                    </h4>
                    <p>{b.warum}</p>
                    <ul className="inhalte-lektionen">
                      {b.lektionen.map((l) => (
                        <li key={l.id}>
                          <span>{titel.get(l.id)?.titel ?? l.titel}</span>
                          <span className="inhalte-zeit">{titel.has(l.id) ? `${titel.get(l.id)!.dauerMin} Min` : 'folgt'}</span>
                        </li>
                      ))}
                    </ul>
                  </section>
                ))
              )}
            </>
          )}
        </div>
        <div className="inhalte-fuss">
          <button
            type="button"
            className="knopf knopf-weiter"
            onClick={() => {
              einstieg.current = true;
              fenster.current?.close();
            }}
          >
            Einstieg wählen
          </button>
          {naechste && (
            <button type="button" className="knopf knopf-hell" onClick={() => waehleEtappe(naechste.nummer)}>
              Etappe {naechste.nummer} ansehen
            </button>
          )}
        </div>
      </div>
    </dialog>
  );
}
