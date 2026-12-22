// „Dein Weg“ auf der Startseite: für Neue der Überblick über beide Stufen und was sie bringen,
// für Wiederkehrende der Lernpfad mit Fortschritt.
import { istUeberspringbar } from '../lib/einstufung';
import type { Fortschritt } from '../lib/fortschritt';
import { STUFE_1, STUFE_1_BLOECKE, STUFE_2, ZIEL } from '../lib/kurs';
import { bloeckeText, kursStand, type PlanBlock } from '../lib/lehrplan';
import { sichtbareSchritte, type Lektion, type Niveau } from '../lib/lektion';
import { lektionsNiveau, NIVEAU_INFO } from '../lib/niveau';

function status(l: Lektion, f: Fortschritt, alle: Lektion[]) {
  const stand = f.lektionen[l.id];
  const schritte = sichtbareSchritte(l, lektionsNiveau(l, f));
  const erledigt = schritte.filter((s) => stand?.schritte[s.slug]?.erledigt).length;
  if (stand?.abgeschlossenAm) return { text: 'abgeschlossen', art: 'fertig', anteil: 1 };
  if (erledigt) return { text: `${erledigt} von ${schritte.length} Schritten`, art: 'laeuft', anteil: erledigt / schritte.length };
  if (istUeberspringbar(l, f.einstufung, alle)) return { text: 'überspringbar', art: 'ueberspringbar', anteil: 0 };
  return { text: `ca. ${l.dauerMin} Min`, art: 'offen', anteil: 0 };
}

/** Die Lektionen eines Blocks als Zeilen; noch nicht vorhandene als „geplant“. */
function Lektionsliste({ block, verfuegbar, fortschritt, onOeffne }: {
  block: PlanBlock;
  verfuegbar: Map<string, Lektion>;
  fortschritt: Fortschritt;
  onOeffne: (id: string) => void;
}) {
  return (
    <ol className="pfad-liste">
      {block.lektionen.map((plan, i) => {
        const l = verfuegbar.get(plan.id);
        if (!l) {
          return (
            <li key={plan.id} className="pfad-zeile geplant">
              <span className="pfad-nr">{i + 1}</span>
              <span className="pfad-titel">{plan.titel}</span>
              <span className="pfad-status">folgt</span>
            </li>
          );
        }
        const st = status(l, fortschritt, [...verfuegbar.values()]);
        return (
          <li key={plan.id}>
            <button type="button" className={`pfad-zeile pfad-${st.art}`} onClick={() => onOeffne(l.id)}>
              <span className="pfad-nr">{st.art === 'fertig' ? '✓' : i + 1}</span>
              <span className="pfad-titel">{l.titel}</span>
              <span className="pfad-status">{st.text}</span>
              <span className="pfad-balken" aria-hidden="true">
                <span style={{ width: `${st.anteil * 100}%` }} />
              </span>
            </button>
          </li>
        );
      })}
    </ol>
  );
}

interface WegProps {
  fortschritt: Fortschritt;
  lektionen: Lektion[];
  onOeffne: (id: string) => void;
}

/** Für den ersten Besuch: Einstufung, Stufe 1, Stufe 2, Ziel. Jede Stufe sagt, was sie bringt. */
export function WegUeberblick({ fortschritt, lektionen, onOeffne, einstufungMinuten }: WegProps & { einstufungMinuten: number | null }) {
  const verfuegbar = new Map(lektionen.map((l) => [l.id, l]));
  const stand = kursStand(lektionen);
  const bereit = new Set([...stand.fertig, ...stand.teilweise]);
  const bereiteBloecke = STUFE_1_BLOECKE.filter((b) => bereit.has(b.block));
  return (
    <section className="start-abschnitt" aria-labelledby="weg-titel">
      <div className="abschnitt-kopf">
        <h2 id="weg-titel">Dein Weg</h2>
        <p>Zwei Stufen, Schritt für Schritt geführt. Jede endet mit etwas, das du im Testalltag direkt brauchst.</p>
      </div>
      <ol className="weg">
        {einstufungMinuten !== null && (
          <li className="weg-etappe">
            <span className="weg-marke weg-marke-leise" aria-hidden="true">0</span>
            <div className="weg-karte weg-karte-leise">
              <p>
                <strong>Einstufung, freiwillig.</strong> Was du schon kannst, überspringst du.
              </p>
              <span className="weg-meta">etwa {einstufungMinuten} Minuten</span>
            </div>
          </li>
        )}
        <li className="weg-etappe">
          <span className="weg-marke weg-marke-voll" aria-hidden="true">1</span>
          <div className="weg-karte">
            <div className="weg-karte-kopf">
              <h3>{STUFE_1.titel}</h3>
              <span className="weg-meta">
                {STUFE_1_BLOECKE.length} Blöcke, {STUFE_1.dauer}
              </span>
            </div>
            <div className="weg-spalten">
              <div>
                <p className="weg-zwischen">Das bringt dir Stufe 1</p>
                <ul className="weg-nutzen">
                  {STUFE_1.nutzen.map((n) => (
                    <li key={n}>{n}</li>
                  ))}
                </ul>
              </div>
              <p className="weg-warum">
                <strong>Warum zuerst Python?</strong> {STUFE_1.warum}
              </p>
            </div>
            <ul className="weg-bloecke" aria-label="Blöcke von Stufe 1">
              {STUFE_1_BLOECKE.map((b) => (
                <li key={b.block} className={bereit.has(b.block) ? 'weg-block weg-block-bereit' : 'weg-block'}>
                  <strong>
                    Block {b.block}
                    {bereit.has(b.block) ? ', bereit' : ''}
                  </strong>
                  {b.titel}
                </li>
              ))}
            </ul>
            {bereiteBloecke.length > 0 && (
              <details className="lektionen-liste">
                <summary>Lektionen von {bloeckeText(bereiteBloecke.map((b) => b.block))} ansehen</summary>
                {bereiteBloecke.map((b) => (
                  <div key={b.block} className="lektionen-block">
                    <h4>
                      Block {b.block}: {b.titel}
                    </h4>
                    <Lektionsliste block={b} verfuegbar={verfuegbar} fortschritt={fortschritt} onOeffne={onOeffne} />
                  </div>
                ))}
              </details>
            )}
          </div>
        </li>
        <li className="weg-etappe">
          <span className="weg-marke weg-marke-rand" aria-hidden="true">2</span>
          <div className="weg-karte">
            <div className="weg-karte-kopf">
              <h3>{STUFE_2.titel}</h3>
              <span className="weg-meta">
                {STUFE_2.bloecke.length} Blöcke, {STUFE_2.dauer}
              </span>
            </div>
            <div className="weg-spalten">
              <div>
                <p className="weg-zwischen">Das bringt dir Stufe 2</p>
                <ul className="weg-nutzen">
                  {STUFE_2.nutzen.map((n) => (
                    <li key={n}>{n}</li>
                  ))}
                </ul>
              </div>
              <div className="weg-abschluss">
                <p className="weg-zwischen">Abschlussprojekt</p>
                <p>{STUFE_2.abschluss}</p>
              </div>
            </div>
            <ul className="weg-bloecke weg-bloecke-6" aria-label="Blöcke von Stufe 2, folgen nach Stufe 1">
              {STUFE_2.bloecke.map((titel, i) => (
                <li key={titel} className="weg-block">
                  <strong>Block {i + 1}</strong>
                  {titel}
                </li>
              ))}
            </ul>
          </div>
        </li>
        <li className="weg-etappe weg-ziel">
          <span className="weg-marke weg-marke-ziel" aria-hidden="true">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 21V4M5 4h11l-2 4 2 4H5" />
            </svg>
          </span>
          <p>
            <strong>Am Ziel</strong> {ZIEL}
          </p>
        </li>
      </ol>
    </section>
  );
}

/** Für Wiederkehrende: fertige Blöcke eingeklappt, laufende mit allen Lektionen, der Rest als Ausblick. */
export function WegFortschritt({ fortschritt, lektionen, onOeffne, onNiveau, onEinstufung }: WegProps & {
  onNiveau: () => void;
  onEinstufung: (() => void) | null;
}) {
  const verfuegbar = new Map(lektionen.map((l) => [l.id, l]));
  const niveau: Niveau = fortschritt.niveau ?? 'einstieg';
  const offen = STUFE_1_BLOECKE.filter((b) => !b.lektionen.some((l) => verfuegbar.has(l.id)));
  return (
    <section className="start-abschnitt" aria-labelledby="weg-titel">
      <div className="abschnitt-kopf abschnitt-kopf-zeile">
        <h2 id="weg-titel">Dein Weg</h2>
        <p className="weg-niveau">
          Allgemeines Niveau: {NIVEAU_INFO[niveau].name}.{' '}
          <button type="button" className="knopf-link" onClick={onNiveau}>
            Ändern
          </button>
          {onEinstufung && (
            <>
              {' '}
              oder{' '}
              <button type="button" className="knopf-link" onClick={onEinstufung}>
                {fortschritt.eingestuftAm ? 'Einstufung wiederholen' : 'Einstufung machen'}
              </button>
            </>
          )}
        </p>
      </div>
      {STUFE_1_BLOECKE.filter((b) => !offen.includes(b)).map((b) => {
        const fertig = b.lektionen.filter((p) => fortschritt.lektionen[p.id]?.abgeschlossenAm).length;
        const kopf = (
          <>
            <span className="block-titel">
              Stufe 1, Block {b.block}: {b.titel}
            </span>
            <span className={fertig === b.lektionen.length ? 'block-stand block-stand-fertig' : 'block-stand'}>
              {fertig === b.lektionen.length ? `${fertig} von ${fertig} abgeschlossen` : `${fertig} von ${b.lektionen.length}`}
            </span>
          </>
        );
        return fertig === b.lektionen.length ? (
          <details key={b.block} className="block-karte lektionen-liste block-fertig">
            <summary className="block-kopf">{kopf}</summary>
            <Lektionsliste block={b} verfuegbar={verfuegbar} fortschritt={fortschritt} onOeffne={onOeffne} />
          </details>
        ) : (
          <div key={b.block} className="block-karte">
            <h3 className="block-kopf">{kopf}</h3>
            <Lektionsliste block={b} verfuegbar={verfuegbar} fortschritt={fortschritt} onOeffne={onOeffne} />
          </div>
        );
      })}
      {offen.length > 0 && (
        <details className="weg-folgt">
          <summary>In Stufe 1 folgen noch {bloeckeText(offen.map((b) => b.block))}</summary>
          <p>{offen.map((b) => b.titel).join(', ')}.</p>
        </details>
      )}
      <div className="weg-stufe2">
        <p>
          <strong>{STUFE_2.titel}.</strong> Einrichten, Selektoren, Testdesign, eigene Keywords und ein Abschlussprojekt für die
          Testsuite des Teams.
        </p>
        <span className="weg-meta">startet nach Stufe 1</span>
      </div>
    </section>
  );
}
