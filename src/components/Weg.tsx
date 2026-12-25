// „Dein Weg“ auf der Startseite: für Neue eine kurze Zeitleiste und darunter, was jede Stufe bringt,
// für Wiederkehrende der Lernpfad mit Fortschritt.
import { blockCheckAnbieten, einstufungsAufgaben, geschaetzteMinuten, istUeberspringbar, type EinstufungsStufe } from '../lib/einstufung';
import type { Fortschritt } from '../lib/fortschritt';
import { GESAMT_DAUER, STUFE_1, STUFE_1_BLOECKE, STUFE_2, STUFE_2_BLOECKE, STUFE_3, STUFE_3_BLOECKE, ZIEL } from '../lib/kurs';
import { bereitText, bloeckeText, kursStand, lehrplan, type PlanBlock } from '../lib/lehrplan';
import { einfuehrungsLektionen, lernpfadStand, naechsteLektion, wiederholungEmpfohlen } from '../lib/lernweg';
import { faelligeKarten } from '../lib/wiederholung';
import { sichtbareSchritte, type Lektion, type Niveau } from '../lib/lektion';
import { lektionsNiveau, NIVEAU_INFO } from '../lib/niveau';

function status(l: Lektion, f: Fortschritt, alle: Lektion[], faellig: Set<string>) {
  const stand = f.lektionen[l.id];
  const schritte = sichtbareSchritte(l, lektionsNiveau(l, f));
  const erledigt = schritte.filter((s) => stand?.schritte[s.slug]?.erledigt).length;
  if (stand?.abgeschlossenAm) {
    return wiederholungEmpfohlen(l, f, faellig)
      ? { text: 'Wiederholung empfohlen', art: 'wiederholen', anteil: 1 }
      : { text: 'abgeschlossen', art: 'fertig', anteil: 1 };
  }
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
  const alle = [...verfuegbar.values()];
  const faellig = new Set(faelligeKarten(fortschritt, alle).map((k) => k.lektion.id));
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
        const st = status(l, fortschritt, alle, faellig);
        return (
          <li key={plan.id}>
            <button type="button" className={`pfad-zeile pfad-${st.art}`} onClick={() => onOeffne(l.id)}>
              <span className="pfad-nr">{st.art === 'fertig' || st.art === 'wiederholen' ? '✓' : i + 1}</span>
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

/** Nummern der Blöcke einer Stufe, von denen es schon Lektionen gibt. */
function bereiteNummern(lektionen: Lektion[], stufe: number): number[] {
  const stand = kursStand(lektionen, lehrplan.bloecke, stufe);
  return [...stand.fertig, ...stand.teilweise].sort((a, b) => a - b);
}

/** Stand nur zeigen, solange eine Stufe teilweise fertig ist; ist alles da, sagt „bereit“ Lernenden nichts. */
const teilweise = (bereit: number[], gesamt: number) => bereit.length > 0 && bereit.length < gesamt;

/** Die Blöcke einer Stufe als Kacheln, darunter aufklappbar die Lektionen der Blöcke, die es schon gibt. */
function BlockUebersicht({ stufe, bloecke, verfuegbar, fortschritt, onOeffne, lektionen }: WegProps & {
  stufe: number;
  bloecke: PlanBlock[];
  verfuegbar: Map<string, Lektion>;
}) {
  const bereit = new Set(bereiteNummern(lektionen, stufe));
  const bereiteBloecke = bloecke.filter((b) => bereit.has(b.block));
  return (
    <>
      <ul
        className={bloecke.length === 6 ? 'weg-bloecke weg-bloecke-6' : 'weg-bloecke'}
        aria-label={bereiteBloecke.length ? `Blöcke von Stufe ${stufe}` : `Blöcke von Stufe ${stufe}, folgen`}
      >
        {bloecke.map((b) => (
          <li key={b.block} className={bereit.has(b.block) ? 'weg-block weg-block-bereit' : 'weg-block'}>
            <strong>
              Block {b.block}
              {/* Nur die Ausnahme nennen: Blöcke, die noch fehlen, solange es schon welche gibt. */}
              {bereit.size > 0 && !bereit.has(b.block) ? ', folgt' : ''}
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
    </>
  );
}

/** Eine spätere Stufe in der Zeitleiste: Titel und Umfang. Was sie bringt, steht nur unten in StufenDetails (F93). */
function ZeitleisteStufe({ nummer, info, bloecke, bereit }: {
  nummer: number;
  info: { titel: string; dauer: string };
  bloecke: PlanBlock[];
  bereit: number[];
}) {
  return (
    <li>
      <span className="zeitleiste-marke zeitleiste-marke-rand" aria-hidden="true">{nummer}</span>
      <div>
        <p className="zeitleiste-titel">{info.titel}</p>
        {teilweise(bereit, bloecke.length) && (
          <span className="zeitleiste-bloecke" role="img" aria-label={bereitText(bereit, bloecke.length)}>
            {bloecke.map((b) => (
              <span key={b.block} className={bereit.includes(b.block) ? 'bereit' : undefined} />
            ))}
          </span>
        )}
        <p className="weg-meta">
          {bloecke.length} Blöcke, {info.dauer}.{teilweise(bereit, bloecke.length) && ` ${bereitText(bereit, bloecke.length)}.`}
        </p>
      </div>
    </li>
  );
}

/**
 * Für den ersten Besuch, neben „Wo fängst du an?“: der Weg als kurze Zeitleiste.
 * Was jede Stufe bringt, steht darunter in StufenDetails.
 */
export function WegKurz({ lektionen, einstufungMinuten }: { lektionen: Lektion[]; einstufungMinuten: number | null }) {
  const bereit = bereiteNummern(lektionen, 1);
  const bereit2 = bereiteNummern(lektionen, 2);
  const bereit3 = bereiteNummern(lektionen, 3);
  const einfuehrung = einfuehrungsDauer(einfuehrungsLektionen(lektionen));
  return (
    <section className="start-abschnitt" aria-labelledby="weg-titel">
      <div className="abschnitt-kopf">
        <h2 id="weg-titel">Dein Weg</h2>
        <p>Drei Stufen bis zum eigenen Robot-Test, zusammen {GESAMT_DAUER}.</p>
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
              {teilweise(bereit, STUFE_1_BLOECKE.length) && (
                <span className="zeitleiste-bloecke" role="img" aria-label={bereitText(bereit, STUFE_1_BLOECKE.length)}>
                  {STUFE_1_BLOECKE.map((b) => (
                    <span key={b.block} className={bereit.includes(b.block) ? 'bereit' : undefined} />
                  ))}
                </span>
              )}
              <p className="weg-meta">
                {STUFE_1_BLOECKE.length} Blöcke, {STUFE_1.dauerKurz}.
                {teilweise(bereit, STUFE_1_BLOECKE.length) && ` ${bereitText(bereit, STUFE_1_BLOECKE.length)}.`}
              </p>
            </div>
          </li>
          <ZeitleisteStufe nummer={2} info={STUFE_2} bloecke={STUFE_2_BLOECKE} bereit={bereit2} />
          <ZeitleisteStufe nummer={3} info={STUFE_3} bloecke={STUFE_3_BLOECKE} bereit={bereit3} />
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
          <a
            href="#stufen"
            onClick={(e) => {
              // Die Adresse gehört der Ansicht (#/…): springen, ohne den Hash zu ändern.
              e.preventDefault();
              const ziel = document.getElementById('stufen-titel');
              ziel?.scrollIntoView({ block: 'start' });
              ziel?.focus({ preventScroll: true });
            }}
          >
            Was du in jeder Stufe lernst
          </a>
        </p>
      </div>
    </section>
  );
}

/** Für den ersten Besuch, unter Wahl und Weg: was jede Stufe bringt, mit den Blöcken und den Lektionen, die es schon gibt. */
export function StufenDetails({ fortschritt, lektionen, onOeffne }: WegProps) {
  const verfuegbar = new Map(lektionen.map((l) => [l.id, l]));
  return (
    <section id="stufen" className="start-abschnitt stufen" aria-labelledby="stufen-titel">
      <h2 id="stufen-titel" tabIndex={-1}>
        Was du in den Stufen lernst
      </h2>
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
        <BlockUebersicht stufe={1} bloecke={STUFE_1_BLOECKE} verfuegbar={verfuegbar} fortschritt={fortschritt} lektionen={lektionen} onOeffne={onOeffne} />
      </div>
      {[
        { nummer: 2, info: STUFE_2, bloecke: STUFE_2_BLOECKE },
        { nummer: 3, info: STUFE_3, bloecke: STUFE_3_BLOECKE },
      ].map(({ nummer, info, bloecke }) => (
        <div className="weg-karte" key={nummer}>
          <div className="weg-karte-kopf">
            <h3>{info.titel}</h3>
            <span className="weg-meta">
              {bloecke.length} Blöcke, {info.dauer}
            </span>
          </div>
          <div className="weg-spalten">
            <div>
              <p className="weg-zwischen">Das bringt dir Stufe {nummer}</p>
              <ul className="weg-nutzen">
                {info.nutzen.map((n) => (
                  <li key={n}>{n}</li>
                ))}
              </ul>
            </div>
            <div className="weg-abschluss">
              <p className="weg-zwischen">{nummer === 2 ? 'Abschluss' : 'Abschlussprojekt'}</p>
              <p>{info.abschluss}</p>
            </div>
          </div>
          <BlockUebersicht stufe={nummer} bloecke={bloecke} verfuegbar={verfuegbar} fortschritt={fortschritt} lektionen={lektionen} onOeffne={onOeffne} />
        </div>
      ))}
    </section>
  );
}

interface BlockProps {
  block: PlanBlock;
  verfuegbar: Map<string, Lektion>;
  fortschritt: Fortschritt;
  onOeffne: (id: string) => void;
}

/** Angebot „Kennst du das schon?“ am Block, der an der Reihe ist. */
interface BlockCheck {
  aufgaben: number;
  minuten: number;
  onClick: () => void;
}

/** Ein Block im Lernpfad: fertig oder noch weit voraus eingeklappt, sonst mit allen Lektionen offen. */
function BlockKarte({ titel, block, verfuegbar, fortschritt, onOeffne, spaeter = false, check, ebene = 'h4' }: BlockProps & {
  titel: string;
  spaeter?: boolean;
  check?: BlockCheck;
  /** h4 in einer Stufe, h3 direkt unter „Dein Weg“ (Einführung). */
  ebene?: 'h3' | 'h4';
}) {
  const Kopf = ebene;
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
  return alle || spaeter ? (
    <details className="block-karte lektionen-liste block-fertig">
      <summary className="block-kopf">{kopf}</summary>
      <Lektionsliste block={block} verfuegbar={verfuegbar} fortschritt={fortschritt} onOeffne={onOeffne} />
    </details>
  ) : (
    <div className="block-karte">
      <Kopf className="block-kopf">{kopf}</Kopf>
      {check && (
        <p className="block-check">
          <span>
            <strong>Kennst du das schon?</strong> Block-Check: {check.aufgaben} Aufgaben, etwa {check.minuten} Minuten. Was sitzt, ist danach
            überspringbar.
          </span>
          <button type="button" className="knopf knopf-hell" onClick={check.onClick}>
            Block-Check machen
          </button>
        </p>
      )}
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
    return <BlockKarte titel={block.titel} block={block} verfuegbar={verfuegbar} fortschritt={fortschritt} onOeffne={onOeffne} ebene="h3" />;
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

/** Gesamtfortschritt über alle Stufen (F53): Balken, Zahl und pro Stufe. */
function Gesamtfortschritt({ fortschritt, lektionen }: { fortschritt: Fortschritt; lektionen: Lektion[] }) {
  const stand = lernpfadStand(fortschritt, lektionen);
  if (!stand.gesamt) return null;
  return (
    <div className="weg-gesamt">
      <p className="weg-gesamt-text">
        <strong>
          {stand.fertig} von {stand.gesamt} Lektionen abgeschlossen
        </strong>
        {stand.ueberspringbar > 0 && `, ${stand.ueberspringbar} laut Einstufung überspringbar`}.
      </p>
      <div
        className="weg-gesamt-balken"
        role="progressbar"
        aria-label="Lektionen abgeschlossen"
        aria-valuemin={0}
        aria-valuemax={stand.gesamt}
        aria-valuenow={stand.fertig}
      >
        <span style={{ width: `${(stand.fertig / stand.gesamt) * 100}%` }} />
      </div>
    </div>
  );
}

/** Für Wiederkehrende: fertige Blöcke eingeklappt, laufende mit allen Lektionen, der Rest als Ausblick. */
export function WegFortschritt({ fortschritt, lektionen, onOeffne, onNiveau, onEinstufung, onBlockCheck }: WegProps & {
  onNiveau: () => void;
  onEinstufung: (() => void) | null;
  onBlockCheck: ((block: number, stufe: EinstufungsStufe) => void) | null;
}) {
  const verfuegbar = new Map(lektionen.map((l) => [l.id, l]));
  const niveau: Niveau = fortschritt.niveau ?? 'einstieg';
  const offen = STUFE_1_BLOECKE.filter((b) => !b.lektionen.some((l) => verfuegbar.has(l.id)));
  const vorhanden = (b: PlanBlock) => b.lektionen.some((l) => verfuegbar.has(l.id));
  const weg = [...STUFE_1_BLOECKE, ...STUFE_2_BLOECKE, ...STUFE_3_BLOECKE].filter(vorhanden);
  // Blöcke bis zur nächsten Lektion stehen offen, spätere eingeklappt: So bleibt der Lernpfad überschaubar.
  const naechste = naechsteLektion(fortschritt, lektionen);
  const aktuell = Math.max(0, weg.findIndex((b) => b.stufe === naechste?.stufe && b.block === naechste.block));
  // Block-Check nur am Block, der an der Reihe ist, solange er weder geprüft noch angefangen ist (Stufe 1 und 2).
  const check = (b: PlanBlock): BlockCheck | undefined => {
    if (!onBlockCheck || (b.stufe !== 1 && b.stufe !== 2) || weg.indexOf(b) !== aktuell) return undefined;
    const stufe: EinstufungsStufe = b.stufe;
    if (!blockCheckAnbieten(b.block, lektionen, fortschritt, stufe)) return undefined;
    const aufgaben = einstufungsAufgaben(lektionen, [b.block], stufe);
    return { aufgaben: aufgaben.length, minuten: geschaetzteMinuten(aufgaben), onClick: () => onBlockCheck(b.block, stufe) };
  };
  const karte = (b: PlanBlock) => (
    <BlockKarte
      key={`${b.stufe}-${b.block}`}
      titel={`Block ${b.block}: ${b.titel}`}
      block={b}
      verfuegbar={verfuegbar}
      fortschritt={fortschritt}
      onOeffne={onOeffne}
      spaeter={weg.indexOf(b) > aktuell}
      check={check(b)}
    />
  );
  // Nach Stufen gruppiert (F100): jede Stufe mit Überschrift und eigenem Balken, offen ist nur die Stufe,
  // in der die nächste Lektion liegt. Die Blöcke darin brauchen dann kein „Stufe 1, …“ mehr.
  const stand = lernpfadStand(fortschritt, lektionen);
  const aktuelleStufe = weg[aktuell]?.stufe ?? 1;
  const stufen = [
    { info: STUFE_1, nummer: 1, bloecke: STUFE_1_BLOECKE.filter(vorhanden), hinweis: null as string | null },
    { info: STUFE_2, nummer: 2, bloecke: STUFE_2_BLOECKE.filter(vorhanden), hinweis: STUFE_2.voraussetzung },
    { info: STUFE_3, nummer: 3, bloecke: STUFE_3_BLOECKE.filter(vorhanden), hinweis: STUFE_3.voraussetzung },
  ];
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
      <Gesamtfortschritt fortschritt={fortschritt} lektionen={lektionen} />
      <EinfuehrungsKarte fortschritt={fortschritt} lektionen={lektionen} verfuegbar={verfuegbar} onOeffne={onOeffne} />
      {stufen.map(({ info, nummer, bloecke, hinweis }) => {
        const zahl = stand.proStufe.find((x) => x.stufe === nummer);
        return (
          <details key={nummer} className="weg-stufe" open={nummer === aktuelleStufe}>
            <summary className="weg-stufe-kopf">
              <h3 className="weg-stufe-titel">{info.titel}</h3>
              {zahl && (
                <span className="weg-stufe-stand">
                  {zahl.fertig} von {zahl.gesamt}
                </span>
              )}
              {zahl && zahl.gesamt > 0 && (
                <span className="weg-stufe-balken" aria-hidden="true">
                  <span style={{ width: `${(zahl.fertig / zahl.gesamt) * 100}%` }} />
                </span>
              )}
            </summary>
            <div className="weg-stufe-inhalt">
              {hinweis && <p className="weg-stufe-hinweis">{hinweis}</p>}
              {bloecke.length ? bloecke.map(karte) : <p className="weg-stufe-hinweis">{info.kurz}</p>}
              {nummer === 1 && offen.length > 0 && (
                <details className="weg-folgt">
                  <summary>In Stufe 1 folgen noch {bloeckeText(offen.map((b) => b.block))}</summary>
                  <p>{offen.map((b) => b.titel).join(', ')}.</p>
                </details>
              )}
            </div>
          </details>
        );
      })}
    </section>
  );
}
