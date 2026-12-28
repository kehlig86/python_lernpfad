// „Dein Weg“ auf der Startseite: für Neue eine kurze Zeitleiste der Etappen und darunter, was jede Etappe bringt,
// für Wiederkehrende der Lernpfad mit Fortschritt, gegliedert nach Etappen und Blöcken.
import { blockCheckAnbieten, einstufungsAufgaben, geschaetzteMinuten, istUeberspringbar, type EinstufungsStufe } from '../lib/einstufung';
import type { Fortschritt } from '../lib/fortschritt';
import { ETAPPEN_HINWEIS, WARUM_PYTHON, ZIEL } from '../lib/kurs';
import { ETIKETT, etappenBloecke, lehrplan, type PlanBlock, type PlanEtappe } from '../lib/lehrplan';
import { einfuehrungsLektionen, etappenUmfang, lernpfadStand, naechsteLektion, rhythmusText, wiederholungEmpfohlen } from '../lib/lernweg';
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

/** „Pflicht, etwa 8 Stunden“: Art und Umfang einer Etappe aus dauer_min (G-001, G-002). */
function umfangText(etappe: PlanEtappe, lektionen: Lektion[]): string {
  return `${etappe.art}, etwa ${etappenUmfang(etappe.nummer, lektionen).stunden} Stunden`;
}

/** Fach eines Blocks als kleines Etikett: Python, Robot Framework oder Lokal (F118). */
function Etikett({ block }: { block: PlanBlock }) {
  return <span className={`block-etikett block-etikett-${block.stufe}`}>{ETIKETT[block.stufe]}</span>;
}

/** Eine Etappe in der Zeitleiste: Etappe 1 als erstes Ziel mit Ziel-Satz, die übrigen mit Titel und Umfang (F93). */
function ZeitleisteEtappe({ etappe, lektionen }: { etappe: PlanEtappe; lektionen: Lektion[] }) {
  const erste = etappe.nummer === 1;
  return (
    <li className={erste ? 'zeitleiste-ziel-erst' : undefined}>
      <span className={`zeitleiste-marke ${erste ? 'zeitleiste-marke-voll' : 'zeitleiste-marke-rand'}`} aria-hidden="true">
        {etappe.nummer}
      </span>
      <div>
        {erste && <span className="etappe-marke">Dein erstes Ziel</span>}
        <p className="zeitleiste-titel">
          Etappe {etappe.nummer}: {etappe.titel}
        </p>
        {/* Was die Etappe bringt, steht nur in „Was du in den Etappen lernst“ (G-024). */}
        <p className="weg-meta">{umfangText(etappe, lektionen)}</p>
        {erste && <p className="weg-rhythmus">Zum Beispiel {rhythmusText(etappenUmfang(1, lektionen).stunden)}.</p>}
      </div>
    </li>
  );
}

/**
 * Für den ersten Besuch, neben „Wo fängst du an?“: der Weg als kurze Zeitleiste der Etappen.
 * Was jede Etappe bringt, steht darunter in EtappenDetails.
 */
export function WegKurz({ lektionen, einstufungMinuten }: { lektionen: Lektion[]; einstufungMinuten: number | null }) {
  const einfuehrung = einfuehrungsDauer(einfuehrungsLektionen(lektionen));
  return (
    <section className="start-abschnitt" aria-labelledby="weg-titel">
      <div className="abschnitt-kopf">
        <h2 id="weg-titel">Dein Weg</h2>
        <p>Etappe 1 und 2 sind der gemeinsame Weg für alle im Team. Etappe 3 und 4 vertiefen.</p>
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
          {lehrplan.etappen.map((e) => (
            <ZeitleisteEtappe key={e.nummer} etappe={e} lektionen={lektionen} />
          ))}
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
            href="#etappen"
            onClick={(e) => {
              // Die Adresse gehört der Ansicht (#/…): springen, ohne den Hash zu ändern.
              e.preventDefault();
              const ziel = document.getElementById('etappen-titel');
              ziel?.scrollIntoView({ block: 'start' });
              ziel?.focus({ preventScroll: true });
            }}
          >
            Was du in den Etappen lernst
          </a>
        </p>
      </div>
    </section>
  );
}

/**
 * Für den ersten Besuch, unter Wahl und Weg: jede Etappe mit Ziel, ihren Blöcken und den Lektionen.
 * Die Sätze „Das kannst du danach“ kommen aus den Block-Meilensteinen: eine Quelle, keine Dopplung (F93).
 */
export function EtappenDetails({ fortschritt, lektionen, onOeffne }: WegProps) {
  const verfuegbar = new Map(lektionen.map((l) => [l.id, l]));
  return (
    <section id="etappen" className="start-abschnitt stufen" aria-labelledby="etappen-titel">
      <h2 id="etappen-titel" tabIndex={-1}>
        Was du in den Etappen lernst
      </h2>
      {lehrplan.etappen.map((e) => {
        const bloecke = etappenBloecke(e.nummer);
        return (
          <div className="weg-karte" key={e.nummer}>
            <div className="weg-karte-kopf">
              <h3>
                Etappe {e.nummer}: {e.titel}
              </h3>
              {/* Umfang und Ziel stehen schon im Zeitstrahl darüber; hier nur, was neu ist (U14). */}
              <span className="weg-meta">{e.art}</span>
            </div>
            <div className="weg-spalten">
              <div>
                <p className="weg-zwischen">Danach kannst du</p>
                <ul className="weg-nutzen">
                  {bloecke.map((b) => (
                    <li key={`${b.stufe}-${b.block}`}>{b.kannst[0]}</li>
                  ))}
                </ul>
              </div>
              {(e.nummer === 1 || ETAPPEN_HINWEIS[e.nummer]) && (
                <p className="weg-warum">
                  {e.nummer === 1 && (
                    <>
                      <strong>Warum zuerst Python?</strong> {WARUM_PYTHON}
                    </>
                  )}
                  {ETAPPEN_HINWEIS[e.nummer]}
                </p>
              )}
            </div>
            <ul className={`weg-bloecke weg-bloecke-${bloecke.length}`} aria-label={`Blöcke von Etappe ${e.nummer}`}>
              {bloecke.map((b) => (
                <li key={`${b.stufe}-${b.block}`} className="weg-block weg-block-bereit">
                  <Etikett block={b} />
                  {b.titel}
                </li>
              ))}
            </ul>
            <details className="lektionen-liste">
              <summary>Lektionen von Etappe {e.nummer} ansehen</summary>
              {bloecke.map((b) => (
                <div key={`${b.stufe}-${b.block}`} className="lektionen-block">
                  <h4>{b.titel}</h4>
                  <Lektionsliste block={b} verfuegbar={verfuegbar} fortschritt={fortschritt} onOeffne={onOeffne} />
                </div>
              ))}
            </details>
          </div>
        );
      })}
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
function BlockKarte({ titel, block, verfuegbar, fortschritt, onOeffne, spaeter = false, check, ebene = 'h4', etikett = true }: BlockProps & {
  titel: string;
  spaeter?: boolean;
  check?: BlockCheck;
  /** h4 in einer Etappe, h3 direkt unter „Dein Weg“ (Einführung). */
  ebene?: 'h3' | 'h4';
  /** Fach-Etikett (Python, Robot Framework, Lokal); die Einführung hat keins. */
  etikett?: boolean;
}) {
  const Kopf = ebene;
  const fertig = block.lektionen.filter((p) => fortschritt.lektionen[p.id]?.abgeschlossenAm).length;
  const alle = fertig === block.lektionen.length;
  const kopf = (
    <>
      <span className="block-titel">
        {titel}
        {etikett && <Etikett block={block} />}
      </span>
      <span className={alle ? 'block-stand block-stand-fertig' : 'block-stand'}>{alle ? (etikett ? '✓ Block geschafft' : '✓ erledigt') : `${fertig} von ${block.lektionen.length}`}</span>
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
    etappe: 0,
    kannst: [],
    titel: lehrplan.einfuehrung.titel,
    lektionen: lehrplan.einfuehrung.lektionen.map((l) => ({ ...l, fuehrt_ein: [] })),
  };
  const einfuehrung = einfuehrungsLektionen(lektionen);
  const begonnen = einfuehrung.some((l) => fortschritt.lektionen[l.id]);
  if (!einfuehrung.length) return null;
  if (begonnen) {
    return <BlockKarte titel={block.titel} block={block} verfuegbar={verfuegbar} fortschritt={fortschritt} onOeffne={onOeffne} ebene="h3" etikett={false} />;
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
  const vorhanden = (b: PlanBlock) => b.lektionen.some((l) => verfuegbar.has(l.id));
  // Lernreihenfolge = Reihenfolge im Lehrplan, über die Stufen hinweg (Etappen).
  const weg = lehrplan.bloecke.filter(vorhanden);
  // Blöcke bis zur nächsten Lektion stehen offen, spätere eingeklappt: So bleibt der Lernpfad überschaubar.
  const naechste = naechsteLektion(fortschritt, lektionen);
  const aktuell = Math.max(0, weg.findIndex((b) => b.stufe === naechste?.stufe && b.block === naechste.block));
  // Block-Check nur am Block, der an der Reihe ist, solange er weder geprüft noch angefangen ist (Python und Robot im Browser).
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
      titel={b.titel}
      block={b}
      verfuegbar={verfuegbar}
      fortschritt={fortschritt}
      onOeffne={onOeffne}
      spaeter={weg.indexOf(b) > aktuell}
      check={check(b)}
    />
  );
  // Nach Etappen gruppiert: jede Etappe mit Überschrift und eigenem Balken, offen ist nur die Etappe,
  // in der die nächste Lektion liegt. Sichtbar sind nur Etappen und Blöcke, keine Stufen-Nummern (F118).
  const stand = lernpfadStand(fortschritt, lektionen);
  const aktuelleEtappe = weg[aktuell]?.etappe ?? 1;
  return (
    <section className="start-abschnitt" aria-labelledby="weg-titel">
      <div className="abschnitt-kopf abschnitt-kopf-zeile">
        <h2 id="weg-titel">Dein Weg</h2>
        <p className="weg-niveau">
          Standard-Niveau: {NIVEAU_INFO[niveau].name}.{' '}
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
      {stand.proEtappe.map(({ etappe, gesamt, fertig, erreicht }) => {
        const bloecke = weg.filter((b) => b.etappe === etappe.nummer);
        const hinweis = ETAPPEN_HINWEIS[etappe.nummer];
        return (
          <details key={etappe.nummer} className="weg-stufe" open={etappe.nummer === aktuelleEtappe}>
            <summary className="weg-stufe-kopf">
              <h3 className="weg-stufe-titel">
                Etappe {etappe.nummer}: {etappe.titel}
              </h3>
              <span className="weg-stufe-stand">{erreicht ? '✓ geschafft' : `${fertig} von ${gesamt}`}</span>
              {gesamt > 0 && (
                <span className="weg-stufe-balken" aria-hidden="true">
                  <span style={{ width: `${(fertig / gesamt) * 100}%` }} />
                </span>
              )}
            </summary>
            <div className="weg-stufe-inhalt">
              <p className="weg-stufe-hinweis">
                {etappe.art}: {etappe.ziel}
                {hinweis && ` ${hinweis}`}
              </p>
              {bloecke.map(karte)}
            </div>
          </details>
        );
      })}
    </section>
  );
}
