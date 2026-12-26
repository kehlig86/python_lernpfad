// Einstufungstest (Stufe 0): Aufgaben kommen aus den Lektionsdateien (Abschnitte mit zweck=einstufung).
// Ergebnis pro Lektion -> Niveau für jedes Konzept, das die Lektion einführt. Gespeichert in fortschritt.einstufung.
import type { EinstufungsAntwort, Fortschritt } from './fortschritt';
import { kursRang, lehrplan, planBlock, type PlanBlock } from './lehrplan';
import { NIVEAUS, type Lektion, type Niveau, type Schritt } from './lektion';

/**
 * Teil 1 der Einstufung: Block 1 und 2 am Stück, etwa 30 Minuten. Danach geht es blockweise weiter:
 * jeder weitere Block von Stufe 1 ist ein eigener kurzer Abschnitt (Block-Check), freiwillig und einzeln speicherbar.
 * In Stufe 2 ist jeder Block ein Block-Check, auch Block 1 und 2.
 */
export const TEIL_1 = [1, 2];
const EINSTUFUNG_BLOECKE = TEIL_1;

/** Stufen mit Einstufung. Stufe 3 läuft auf dem eigenen Rechner und hat keine. */
export type EinstufungsStufe = 1 | 2;

/** Ein Block mit Einstufung, eindeutig über Stufe (Fach) und Nummer. */
export interface BlockSchluessel {
  stufe: EinstufungsStufe;
  block: number;
}

/** Name eines Blocks für Texte: sein Titel in Anführungszeichen. Nummern sagen seit den Etappen nichts mehr (F118). */
export function blockName(block: number, stufe: EinstufungsStufe = 1): string {
  return `„${planBlock(stufe, block)?.titel ?? `Block ${block}`}“`;
}

export interface EinstufungsAufgabe {
  schluessel: string;
  lektion: Lektion;
  schritt: Schritt;
}

/** richtig/falsch nach Bearbeitung; offen = "Weiß ich nicht" oder nicht mehr bearbeitet. */
export type Antwort = EinstufungsAntwort;

/** Höchstens so viele Prüfungen pro Aufgabe, danach zählt sie als falsch. */
export const VERSUCHE_PRO_AUFGABE = 2;

/** Überspringbar (Sicher) erst ab so vielen richtigen Aufgaben einer Lektion: eine einzelne ist zu wenig Beleg. */
const MIN_RICHTIG_FUER_SICHER = 2;

/** Nach so vielen Themen ohne einen Treffer bietet die Einstufung an, aufzuhören: in Teil 1 nach drei, in einem Block-Check nach zwei. */
const THEMEN_OHNE_TREFFER = 3;
export const THEMEN_OHNE_TREFFER_BLOCK = 2;

/** Aufgaben in Lernreihenfolge aus allen vorhandenen Lektionen der abgedeckten Blöcke. */
export function einstufungsAufgaben(lektionen: Lektion[], bloecke = EINSTUFUNG_BLOECKE, stufe: EinstufungsStufe = 1): EinstufungsAufgabe[] {
  return lektionen
    .filter((l) => l.stufe === stufe && !l.einfuehrung && bloecke.includes(l.block))
    .flatMap((lektion) => lektion.einstufung.map((schritt) => ({ schluessel: `${lektion.id}#${schritt.slug}`, lektion, schritt })));
}

/**
 * Die Einstufung erscheint erst, wenn jede reguläre Lektion der abgedeckten Blöcke vorhanden ist.
 * Mini-Projekte (keine neuen Konzepte) zählen nicht mit.
 */
export function einstufungFreigeschaltet(plan: PlanBlock[], lektionen: Lektion[], bloecke = EINSTUFUNG_BLOECKE): boolean {
  const vorhanden = new Set(lektionen.map((l) => l.id));
  const noetig = plan
    .filter((b) => b.stufe === 1 && bloecke.includes(b.block))
    .flatMap((b) => b.lektionen.filter((l) => l.art !== 'projekt'));
  return noetig.length > 0 && noetig.every((l) => vorhanden.has(l.id));
}

/**
 * Alle Aufgaben einer Lektion richtig (mindestens zwei) -> sicher; mindestens die Hälfte -> basis; sonst einstieg.
 */
export function niveauAusAntworten(antworten: Antwort[]): Niveau {
  const richtig = antworten.filter((a) => a === 'richtig').length;
  if (richtig === antworten.length && richtig >= MIN_RICHTIG_FUER_SICHER) return 'sicher';
  if (richtig > 0 && richtig * 2 >= antworten.length) return 'basis';
  return 'einstieg';
}

interface LektionsAuswertung {
  lektion: Lektion;
  niveau: Niveau;
  richtig: number;
  anzahl: number;
}

export interface Auswertung {
  lektionen: LektionsAuswertung[];
  /** Niveau pro Konzept, so wie es in fortschritt.einstufung gespeichert wird. */
  konzepte: Record<string, Niveau>;
}

export function auswerten(aufgaben: EinstufungsAufgabe[], antworten: Record<string, Antwort>): Auswertung {
  const proLektion = new Map<Lektion, Antwort[]>();
  for (const a of aufgaben) {
    proLektion.set(a.lektion, [...(proLektion.get(a.lektion) ?? []), antworten[a.schluessel] ?? 'offen']);
  }
  const lektionen = [...proLektion].map(([lektion, liste]) => ({
    lektion,
    niveau: niveauAusAntworten(liste),
    richtig: liste.filter((x) => x === 'richtig').length,
    anzahl: liste.length,
  }));
  const konzepte: Record<string, Niveau> = {};
  for (const e of lektionen) for (const k of e.lektion.fuehrtEin) konzepte[k] = e.niveau;
  return { lektionen, konzepte };
}

/**
 * Vorschlag für das allgemeine Niveau, das für Lektionen ohne Einstufung gilt (Mini-Projekte, spätere Blöcke):
 * das häufigste Ergebnis der eingestuften Lektionen, bei Gleichstand das niedrigere.
 */
export function allgemeinesNiveau(auswertung: Auswertung): Niveau {
  const anzahl = NIVEAUS.map((n) => auswertung.lektionen.filter((e) => e.niveau === n).length);
  return NIVEAUS[anzahl.indexOf(Math.max(...anzahl))];
}

/**
 * Überspringbar: Alle Konzepte der Lektion sitzen laut Einstufung. Ein Mini-Projekt führt nichts Neues ein; es ist
 * überspringbar, wenn jede reguläre Lektion seines Blocks es ist. Wird nur angezeigt, nicht abgehakt.
 */
export function istUeberspringbar(lektion: Lektion, einstufung: Fortschritt['einstufung'], lektionen: Lektion[]): boolean {
  if (!lektion.projekt) return lektion.fuehrtEin.length > 0 && lektion.fuehrtEin.every((k) => einstufung?.[k] === 'sicher');
  const block = lektionen.filter((l) => !l.projekt && l.stufe === lektion.stufe && l.block === lektion.block);
  return block.length > 0 && block.every((l) => istUeberspringbar(l, einstufung, lektionen));
}

/**
 * Erste Lektion ab Stufe 1, die laut Einstufung nicht überspringbar ist. Die Einführung empfiehlt einfuehrungEmpfohlen().
 * Mit `ab` erst ab diesem Block: Ein Block-Check in Stufe 2 empfiehlt keine Lektion aus Stufe 1, die er gar nicht geprüft hat.
 */
export function empfohlenerStart(
  lektionen: Lektion[],
  einstufung: Fortschritt['einstufung'],
  ab?: { stufe: number; block: number },
): Lektion | undefined {
  const imBlock = ab ? lektionen.filter((l) => l.stufe === ab.stufe && l.block === ab.block).map((l) => kursRang(l.id)) : [];
  const abRang = imBlock.length ? Math.min(...imBlock) : -1;
  return lektionen.find((l) => !l.einfuehrung && kursRang(l.id) >= abRang && !istUeberspringbar(l, einstufung, lektionen));
}

/**
 * Sitzen die ersten beiden Lektionen nicht (beide „Neu für dich“), fehlen die Grundlagen:
 * Dann empfiehlt die Einstufung die Einführung vor Lektion 1.
 */
export function einfuehrungEmpfohlen(auswertung: Auswertung): boolean {
  const [erste, zweite] = auswertung.lektionen;
  return !!erste && !!zweite && erste.niveau === 'einstieg' && zweite.niveau === 'einstieg';
}

/** Überspringbare Mini-Projekte: Im Ergebnis als freiwillige Praxisprobe angeboten. */
export function praxisproben(lektionen: Lektion[], einstufung: Fortschritt['einstufung']): Lektion[] {
  return lektionen.filter((l) => l.projekt && istUeberspringbar(l, einstufung, lektionen));
}

/**
 * Abbruch-Angebot vor der Aufgabe mit Index `naechster`: Sie beginnt ein neues Thema, und in allen bisherigen
 * Themen (mindestens THEMEN_OHNE_TREFFER) war keine Aufgabe richtig. Dann ist Lektion 1 der richtige Start.
 */
export function abbruchAnbieten(
  aufgaben: EinstufungsAufgabe[],
  antworten: Record<string, Antwort>,
  naechster: number,
  themenOhneTreffer = THEMEN_OHNE_TREFFER,
): boolean {
  if (naechster <= 0 || naechster >= aufgaben.length) return false;
  if (aufgaben[naechster].lektion === aufgaben[naechster - 1].lektion) return false;
  const bisher = aufgaben.slice(0, naechster);
  const themen = new Set(bisher.map((a) => a.lektion)).size;
  return themen >= themenOhneTreffer && bisher.every((a) => antworten[a.schluessel] !== 'richtig');
}

/** Grobe Dauer: Vorhersage etwa 1 Minute, Code-Aufgabe etwa 2,5 Minuten; auf 5 Minuten gerundet, mindestens 5. */
export function geschaetzteMinuten(aufgaben: EinstufungsAufgabe[]): number {
  const summe = aufgaben.reduce((m, a) => m + (a.schritt.typ === 'vorhersage' ? 1 : 2.5), 0);
  return Math.max(5, Math.round(summe / 5) * 5);
}

// ---------------------------------------------------------------------------------------------
// Blockweise Einstufung: Block-Checks für Block 3 bis 7 von Stufe 1 und alle Blöcke von Stufe 2. Ob ein Block
// geprüft ist, steht schon im gespeicherten Ergebnis pro Konzept; ein eigenes Feld im Fortschritt braucht es nicht.
// Konzepte sind über die Stufen hinweg eindeutig (Stufe 2 beginnt mit rf-), darum reicht ein gemeinsames Ergebnis.

/** Reguläre Lektionen (ohne Mini-Projekt) eines Blocks. */
function regulaereLektionen(block: number, lektionen: Lektion[], stufe: EinstufungsStufe): Lektion[] {
  return lektionen.filter((l) => l.stufe === stufe && l.block === block && !l.projekt && !l.einfuehrung);
}

/** Niveau einer Lektion laut Einstufung; undefined, wenn sie nicht geprüft ist. */
function lektionsNiveau(lektion: Lektion, einstufung: Fortschritt['einstufung']): Niveau | undefined {
  const k = lektion.fuehrtEin[0];
  return k ? einstufung?.[k] : undefined;
}

/** Geprüft: Für jede reguläre Lektion des Blocks gibt es ein Ergebnis (auch „neu für dich“). */
export function blockGeprueft(block: number, lektionen: Lektion[], einstufung: Fortschritt['einstufung'], stufe: EinstufungsStufe = 1): boolean {
  const regulaer = regulaereLektionen(block, lektionen, stufe);
  return regulaer.length > 0 && regulaer.every((l) => l.fuehrtEin.every((k) => einstufung?.[k] !== undefined));
}

/** Sitzt: geprüft, und mindestens die Hälfte der Lektionen ist teilweise bekannt oder sicher. */
export function blockSitzt(block: number, lektionen: Lektion[], einstufung: Fortschritt['einstufung'], stufe: EinstufungsStufe = 1): boolean {
  if (!blockGeprueft(block, lektionen, einstufung, stufe)) return false;
  const regulaer = regulaereLektionen(block, lektionen, stufe);
  const bekannt = regulaer.filter((l) => lektionsNiveau(l, einstufung) !== 'einstieg').length;
  return bekannt * 2 >= regulaer.length;
}

/** Ein Block-Check ist möglich für Blöcke mit Einstufungsaufgaben: in Stufe 1 nach Teil 1, in Stufe 2 jeder. */
function blockCheckMoeglich(block: number, lektionen: Lektion[], stufe: EinstufungsStufe): boolean {
  return !(stufe === 1 && TEIL_1.includes(block)) && einstufungsAufgaben(lektionen, [block], stufe).length > 0;
}

/**
 * Nächster Block nach `block` in der Lernreihenfolge (Etappen), für den es einen Block-Check gibt; null nach dem letzten.
 * Über die Stufen hinweg: Nach Teil 1 kommt „Erste Tests“ (Robot Framework), danach „Ablaufsteuerung“ (Python).
 */
export function naechsterBlockCheck(block: number, lektionen: Lektion[], stufe: EinstufungsStufe = 1): BlockSchluessel | null {
  const reihe = lehrplan.bloecke;
  const ab = reihe.findIndex((b) => b.stufe === stufe && b.block === block);
  for (const b of reihe.slice(ab + 1)) {
    if ((b.stufe === 1 || b.stufe === 2) && blockCheckMoeglich(b.block, lektionen, b.stufe)) return { stufe: b.stufe, block: b.block };
  }
  return null;
}

/**
 * Weiterprüfen anbieten nach einem Abschnitt: nur wenn sein letzter Block sitzt und danach noch ein Block-Check kommt.
 * Wer hier schon Lücken hat, startet in diesem Block; weitere Aufgaben würden nur Zeit kosten.
 */
export function weiterpruefenNach(
  bloecke: number[],
  lektionen: Lektion[],
  einstufung: Fortschritt['einstufung'],
  stufe: EinstufungsStufe = 1,
): BlockSchluessel | null {
  const letzter = Math.max(...bloecke);
  if (!blockSitzt(letzter, lektionen, einstufung, stufe)) return null;
  return naechsterBlockCheck(letzter, lektionen, stufe);
}

/**
 * Block-Check im Lernpfad anbieten: Der Block ist an der Reihe, noch nicht geprüft und noch nicht angefangen.
 * So kommt die Frage „Kennst du das schon?“ dann, wenn sie zählt, statt alles vorab zu prüfen.
 */
export function blockCheckAnbieten(block: number, lektionen: Lektion[], fortschritt: Fortschritt, stufe: EinstufungsStufe = 1): boolean {
  if (!blockCheckMoeglich(block, lektionen, stufe) || blockGeprueft(block, lektionen, fortschritt.einstufung, stufe)) return false;
  return !lektionen.some((l) => l.stufe === stufe && l.block === block && fortschritt.lektionen[l.id]);
}

/** Was ein Abschnitt spart: überspringbare Lektionen seiner Blöcke (mit Mini-Projekt) und ihre Dauer in Minuten. */
export function ersparnis(
  bloecke: number[],
  lektionen: Lektion[],
  einstufung: Fortschritt['einstufung'],
  stufe: EinstufungsStufe = 1,
): { lektionen: number; minuten: number } {
  const frei = lektionen.filter((l) => l.stufe === stufe && bloecke.includes(l.block) && !l.einfuehrung && istUeberspringbar(l, einstufung, lektionen));
  return { lektionen: frei.length, minuten: frei.reduce((m, l) => m + l.dauerMin, 0) };
}

/** 45 → "etwa 45 Minuten", 60 → "etwa 1 Stunde", 140 → "etwa 2 Stunden 20 Minuten" (auf 5 Minuten gerundet). */
export function dauerText(minuten: number): string {
  const gerundet = Math.max(5, Math.round(minuten / 5) * 5);
  const h = Math.floor(gerundet / 60);
  const m = gerundet % 60;
  if (h === 0) return `etwa ${m} Minuten`;
  const stunden = h === 1 ? '1 Stunde' : `${h} Stunden`;
  return m ? `etwa ${stunden} ${m} Minuten` : `etwa ${stunden}`;
}
