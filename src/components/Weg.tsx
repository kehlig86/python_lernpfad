// „Dein Weg“ auf der Startseite: für Neue eine kurze Zeitleiste und darunter, was jede Stufe bringt,
// für Wiederkehrende der Lernpfad mit Fortschritt.
import { istUeberspringbar } from '../lib/einstufung';
import type { Fortschritt } from '../lib/fortschritt';
import { STUFE_1, STUFE_1_BLOECKE, STUFE_2, ZIEL } from '../lib/kurs';
import { bloeckeText, kursStand, lehrplan, type PlanBlock } from '../lib/lehrplan';
import { einfuehrungsLektionen } from '../lib/lernweg';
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

const Fahne = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M5 21V4M5 4h11l-2 4 2 4H5" />
  </svg>
);

/** Dauer der Einführung: „3 × 15 Minuten“ (oder „je etwa 15 Minuten“) bei gleicher Dauer, sonst die Summe. */
export function einfuehrungsDauer(einfuehrung: Lektion[], form: 'mal' | 'je' = 'mal'): string {
  const dauer = einfuehrung.map((l) => l.dauerMin);
  if (!dauer.every((d) => d === dauer[0])) return `etwa ${dauer.reduce((a, b) => a + b, 0)} Minuten`;
  return form === 'je' ? `je etwa ${dauer[0]} Minuten` : `${dauer.length} × ${dauer[0]} Minuten`;
}

/**
 * Für den ersten Besuch, neben „Wo fängst du an?“: der Weg als kurze Zeitleiste.
 * Was jede Stufe bringt, steht darunter in StufenDetails.
 */
export function WegKurz({ lektionen, einstufungMinuten }: { lektionen: Lektion[]; einstufungMinuten: number | null }) {
  const stand = kursStand(lektionen);
  const bereit = STUFE_1_BLOECKE.filter((b) => stand.fertig.includes(b.block) || stand.teilweise.includes(b.block)).map((b) => b.block);
  const einfuehrung = einfuehrungsDauer(einfuehrungsLektionen(lektionen));
  return (
    <section className="start-abschnitt" aria-labelledby="weg-titel">
      <div className="abschnitt-kopf">
        <h2 id="weg-titel">Dein Weg</h2>
        <p>Zwei Stufen bis zum eigenen Robot-Test.</p>
      </div>
      <div className="weg-kurz">
        <ol className="zeitleiste">
          <li>
            <span className="zeitleiste-marke zeitleiste-marke-leise" aria-hidden="true">0</span>
            <div>
              <p className="zeitleiste-titel">Vorab, freiwillig</p>
              <p>{einstufungMinuten !== null ? 'Einführung oder Einstufung, je nachdem, wo du stehst.' : 'Die Einführung, wenn Programmieren neu für dich ist.'}</p>
              <p className="weg-meta">{einstufungMinuten !== null ? `${einfuehrung} oder etwa ${einstufungMinuten} Minuten` : einfuehrung}</p>
            </div>
          </li>
          <li>
            <span className="zeitleiste-marke zeitleiste-marke-voll" aria-hidden="true">1</span>
            <div>
              <p className="zeitleiste-titel">{STUFE_1.titel}</p>
              <p>{STUFE_1.kurz}</p>
              {bereit.length > 0 && (
                <span className="zeitleiste-bloecke" role="img" aria-label={`${bloeckeText(bereit)} von ${STUFE_1_BLOECKE.length} bereit`}>
                  {STUFE_1_BLOECKE.map((b) => (
                    <span key={b.block} className={bereit.includes(b.block) ? 'bereit' : undefined} />
                  ))}
                </span>
              )}
              <p className="weg-meta">
                {STUFE_1_BLOECKE.length} Blöcke, {STUFE_1.dauerKurz}.
                {bereit.length > 0 && ` ${bloeckeText(bereit)} ${bereit.length === 1 ? 'ist' : 'sind'} bereit.`}
              </p>
            </div>
          </li>
          <li>
            <span className="zeitleiste-marke zeitleiste-marke-rand" aria-hidden="true">2</span>
            <div>
              <p className="zeitleiste-titel">{STUFE_2.titel}</p>
              <p>{STUFE_2.kurz}</p>
              <p className="weg-meta">
                {STUFE_2.bloecke.length} Blöcke, {STUFE_2.dauer}
              </p>
            </div>
          </li>
          <li>
            <span className="zeitleiste-marke zeitleiste-marke-ziel" aria-hidden="true">
              <Fahne />
            </span>
            <div>
              <p className="zeitleiste-titel">Am Ziel</p>
              <p>{ZIEL}</p>
            </div>
          </li>
        </ol>
        <p className="weg-kurz-link">
          <a href="#stufen">Was du in jeder Stufe lernst</a>
        </p>
      </div>
    </section>
  );
}

/** Für den ersten Besuch, unter Wahl und Weg: was jede Stufe bringt, mit den Blöcken und den Lektionen, die es schon gibt. */
export function StufenDetails({ fortschritt, lektionen, onOeffne }: WegProps) {
  const verfuegbar = new Map(lektionen.map((l) => [l.id, l]));
  const stand = kursStand(lektionen);
  const bereit = new Set([...stand.fertig, ...stand.teilweise]);
  const bereiteBloecke = STUFE_1_BLOECKE.filter((b) => bereit.has(b.block));
  return (
    <section id="stufen" className="start-abschnitt stufen" aria-labelledby="stufen-titel">
      <h2 id="stufen-titel">Was du in den Stufen lernst</h2>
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
    </section>
  );
}

interface BlockProps {
  block: PlanBlock;
  verfuegbar: Map<string, Lektion>;
  fortschritt: Fortschritt;
  onOeffne: (id: string) => void;
}

/** Ein Block im Lernpfad: fertig eingeklappt, sonst mit allen Lektionen offen. */
function BlockKarte({ titel, block, verfuegbar, fortschritt, onOeffne }: BlockProps & { titel: string }) {
  const fertig = block.lektionen.filter((p) => fortschritt.lektionen[p.id]?.abgeschlossenAm).length;
  const alle = fertig === block.lektionen.length;
  const kopf = (
    <>
      <span className="block-titel">{titel}</span>
      <span className={alle ? 'block-stand block-stand-fertig' : 'block-stand'}>
        {alle ? `${fertig} von ${fertig} abgeschlossen` : `${fertig} von ${block.lektionen.length}`}
      </span>
    </>
  );
  return alle ? (
    <details className="block-karte lektionen-liste block-fertig">
      <summary className="block-kopf">{kopf}</summary>
      <Lektionsliste block={block} verfuegbar={verfuegbar} fortschritt={fortschritt} onOeffne={onOeffne} />
    </details>
  ) : (
    <div className="block-karte">
      <h3 className="block-kopf">{kopf}</h3>
      <Lektionsliste block={block} verfuegbar={verfuegbar} fortschritt={fortschritt} onOeffne={onOeffne} />
    </div>
  );
}

/** Die Einführung im Lernpfad: als Block, sobald sie angefangen ist; sonst eingeklappt als freiwilliges Angebot. */
function EinfuehrungsKarte({ fortschritt, lektionen, verfuegbar, onOeffne }: Omit<BlockProps, 'block'> & { lektionen: Lektion[] }) {
  const block: PlanBlock = {
    stufe: 0,
    block: 0,
    titel: lehrplan.einfuehrung.titel,
    lektionen: lehrplan.einfuehrung.lektionen.map((l) => ({ ...l, fuehrt_ein: [] })),
  };
  const einfuehrung = einfuehrungsLektionen(lektionen);
  const begonnen = einfuehrung.some((l) => fortschritt.lektionen[l.id]);
  if (!einfuehrung.length) return null;
  if (begonnen) {
    return <BlockKarte titel={block.titel} block={block} verfuegbar={verfuegbar} fortschritt={fortschritt} onOeffne={onOeffne} />;
  }
  return (
    <details className="block-karte lektionen-liste block-fertig">
      <summary className="block-kopf">
        <span className="block-titel">{block.titel}, freiwillig</span>
        <span className="block-stand">
          {einfuehrung.length} kurze Lektionen, {einfuehrungsDauer(einfuehrung)}
        </span>
      </summary>
      <Lektionsliste block={block} verfuegbar={verfuegbar} fortschritt={fortschritt} onOeffne={onOeffne} />
    </details>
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
      <EinfuehrungsKarte fortschritt={fortschritt} lektionen={lektionen} verfuegbar={verfuegbar} onOeffne={onOeffne} />
      {STUFE_1_BLOECKE.filter((b) => !offen.includes(b)).map((b) => (
        <BlockKarte
          key={b.block}
          titel={`Stufe 1, Block ${b.block}: ${b.titel}`}
          block={b}
          verfuegbar={verfuegbar}
          fortschritt={fortschritt}
          onOeffne={onOeffne}
        />
      ))}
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
