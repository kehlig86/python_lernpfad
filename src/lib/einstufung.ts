// Einstufungstest: Aufgaben kommen aus den Lektionsdateien (Abschnitte mit zweck=einstufung).
// Ergebnis pro Lektion -> Niveau für jedes Konzept, das die Lektion einführt. Gespeichert in fortschritt.einstufung.
import type { EinstufungsAntwort, Fortschritt } from './fortschritt';
import { kursRang, lehrplan, planBlock, type PlanBlock } from './lehrplan';
import { NIVEAUS, type Lektion, type Niveau, type Schritt } from './lektion';

/**
 * Teil 1 der Einstufung: die Blöcke aus `einstufung_teil_1` im Lehrplan am Stück, etwa 30 Minuten. Danach geht es
 * blockweise weiter: Jeder andere Block mit Einstufungsaufgaben ist ein eigener kurzer Abschnitt (Block-Check),
 * freiwillig und einzeln speicherbar. Blöcke heißen über ihre ID aus dem Lehrplan (G-010).
 */
export const TEIL_1: readonly string[] = lehrplan.einstufungTeil1;

/** Name eines Blocks für Texte: sein Titel in Anführungszeichen (F118). */
export function blockName(block: string): string {
  return `„${planBlock(block)?.titel ?? block}“`;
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
export function einstufungsAufgaben(lektionen: Lektion[], bloecke: readonly string[] = TEIL_1): EinstufungsAufgabe[] {
  return lektionen
    .filter((l) => !l.einfuehrung && bloecke.includes(l.blockId))
    .flatMap((lektion) => lektion.einstufung.map((schritt) => ({ schluessel: `${lektion.id}#${schritt.slug}`, lektion, schritt })));
}

/**
 * Die Einstufung erscheint erst, wenn jede reguläre Lektion der abgedeckten Blöcke vorhanden ist.
 * Mini-Projekte (keine neuen Konzepte) zählen nicht mit.
 */
export function einstufungFreigeschaltet(plan: PlanBlock[], lektionen: Lektion[], bloecke: readonly string[] = TEIL_1): boolean {
  const vorhanden = new Set(lektionen.map((l) => l.id));
  const noetig = plan
    .filter((b) => bloecke.includes(b.id))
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
 * Häufigstes Ergebnis der eingestuften Lektionen, bei Gleichstand das niedrigere. Bestimmt nur die Überschrift des
 * Ergebnisses; das allgemeine Niveau für Ungeprüftes bleibt Einstieg (F129).
 */
export function haeufigstesNiveau(auswertung: Auswertung): Niveau {
  const anzahl = NIVEAUS.map((n) => auswertung.lektionen.filter((e) => e.niveau === n).length);
  return NIVEAUS[anzahl.indexOf(Math.max(...anzahl))];
}

/**
 * Überspringbar: Alle Konzepte der Lektion sitzen laut Einstufung. Ein Mini-Projekt führt nichts Neues ein; es ist
 * überspringbar, wenn jede reguläre Lektion seines Blocks es ist (steht es allein im Block, die seiner Etappe), ein Etappen-Abschluss, wenn das für alle geprüften Blöcke
 * gilt. Wird nur angezeigt, nicht abgehakt.
 */
export function istUeberspringbar(lektion: Lektion, einstufung: Fortschritt['einstufung'], lektionen: Lektion[]): boolean {
  if (!lektion.projekt && !lektion.etappenAbschluss) return lektion.fuehrtEin.length > 0 && lektion.fuehrtEin.every((k) => einstufung?.[k] === 'sicher');
  // Mini-Projekt: die regulären Lektionen seines Blocks. Etappen-Abschluss (F46): die aller Blöcke, die er prüft.
  const bloecke = lektion.etappenAbschluss ? new Set(lektion.schritte.flatMap((s) => (s.block ? [s.block] : []))) : new Set([lektion.blockId]);
  const lehrt = lektionen.filter((l) => !l.projekt && !l.etappenAbschluss && !l.einfuehrung);
  let regulaer = lehrt.filter((l) => bloecke.has(l.blockId));
  if (!regulaer.length && lektion.projekt) regulaer = lehrt.filter((l) => planBlock(l.blockId)?.etappe === planBlock(lektion.blockId)?.etappe);
  return regulaer.length > 0 && regulaer.every((l) => istUeberspringbar(l, einstufung, lektionen));
}

/**
 * Erste Lektion ab Stufe 1, die laut Einstufung nicht überspringbar ist. Die Einführung empfiehlt einfuehrungEmpfohlen().
 * Mit `ab` erst ab diesem Block: Ein Block-Check empfiehlt keine frühere Lektion, die er gar nicht geprüft hat.
 */
export function empfohlenerStart(lektionen: Lektion[], einstufung: Fortschritt['einstufung'], ab?: string): Lektion | undefined {
  const imBlock = ab ? lektionen.filter((l) => l.blockId === ab).map((l) => kursRang(l.id)) : [];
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

/** Überspringbare Mini-Projekte und Etappen-Abschlüsse: Im Ergebnis als freiwillige Praxisprobe angeboten. */
export function praxisproben(lektionen: Lektion[], einstufung: Fortschritt['einstufung']): Lektion[] {
  return lektionen.filter((l) => (l.projekt || l.etappenAbschluss) && istUeberspringbar(l, einstufung, lektionen));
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
// Blockweise Einstufung: Block-Checks für jeden Block mit Einstufungsaufgaben außer Teil 1. Ob ein Block geprüft ist,
// steht schon im gespeicherten Ergebnis pro Konzept; ein eigenes Feld im Fortschritt braucht es nicht.
// Konzepte sind über die Fächer hinweg eindeutig (Robot Framework beginnt mit rf-), darum reicht ein gemeinsames Ergebnis.

/** Reguläre Lektionen (ohne Mini-Projekt) eines Blocks. */
function regulaereLektionen(block: string, lektionen: Lektion[]): Lektion[] {
  return lektionen.filter((l) => l.blockId === block && !l.projekt && !l.etappenAbschluss && !l.einfuehrung);
}

/** Niveau einer Lektion laut Einstufung; undefined, wenn sie nicht geprüft ist. */
function lektionsNiveau(lektion: Lektion, einstufung: Fortschritt['einstufung']): Niveau | undefined {
  const k = lektion.fuehrtEin[0];
  return k ? einstufung?.[k] : undefined;
}

/** Geprüft: Für jede reguläre Lektion des Blocks gibt es ein Ergebnis (auch „neu für dich“). */
export function blockGeprueft(block: string, lektionen: Lektion[], einstufung: Fortschritt['einstufung']): boolean {
  const regulaer = regulaereLektionen(block, lektionen);
  return regulaer.length > 0 && regulaer.every((l) => l.fuehrtEin.every((k) => einstufung?.[k] !== undefined));
}

/** Sitzt: geprüft, und mindestens die Hälfte der Lektionen ist teilweise bekannt oder sicher. */
export function blockSitzt(block: string, lektionen: Lektion[], einstufung: Fortschritt['einstufung']): boolean {
  if (!blockGeprueft(block, lektionen, einstufung)) return false;
  const regulaer = regulaereLektionen(block, lektionen);
  const bekannt = regulaer.filter((l) => lektionsNiveau(l, einstufung) !== 'einstieg').length;
  return bekannt * 2 >= regulaer.length;
}

/** Ein Block-Check ist möglich für jeden Block mit Einstufungsaufgaben außer denen von Teil 1. */
export function blockCheckMoeglich(block: string, lektionen: Lektion[]): boolean {
  return !TEIL_1.includes(block) && einstufungsAufgaben(lektionen, [block]).length > 0;
}

/**
 * Nächster Block nach `bloecke` in der Lernreihenfolge (Etappen), für den es einen Block-Check gibt; null nach dem letzten.
 * Über die Fächer hinweg und ohne Lücke: Teil 1 prüft zwei Python-Blöcke, dazwischen liegt „Dein erster Robot-Test“.
 * Der kommt darum zuerst, danach „Tests starten und Fehler finden“.
 */
export function naechsterBlockCheck(bloecke: readonly string[], lektionen: Lektion[], einstufung: Fortschritt['einstufung'] = undefined): string | null {
  const reihe = lehrplan.bloecke;
  const ab = reihe.findIndex((b) => bloecke.includes(b.id));
  return (
    reihe
      .slice(ab + 1)
      .find((b) => !bloecke.includes(b.id) && blockCheckMoeglich(b.id, lektionen) && !blockGeprueft(b.id, lektionen, einstufung))?.id ?? null
  );
}

/**
 * Weiterprüfen anbieten nach einem Abschnitt: nur wenn sein letzter Block sitzt und danach noch ein Block-Check kommt.
 * Wer hier schon Lücken hat, startet in diesem Block; weitere Aufgaben würden nur Zeit kosten.
 */
export function weiterpruefenNach(bloecke: readonly string[], lektionen: Lektion[], einstufung: Fortschritt['einstufung']): string | null {
  const letzter = [...bloecke].sort((a, b) => lehrplan.bloecke.findIndex((x) => x.id === a) - lehrplan.bloecke.findIndex((x) => x.id === b)).at(-1);
  if (!letzter || !blockSitzt(letzter, lektionen, einstufung)) return null;
  return naechsterBlockCheck(bloecke, lektionen, einstufung);
}

/**
 * Block-Check im Lernpfad anbieten: Der Block ist an der Reihe, noch nicht geprüft und noch nicht angefangen.
 * So kommt die Frage „Kennst du das schon?“ dann, wenn sie zählt, statt alles vorab zu prüfen.
 */
export function blockCheckAnbieten(block: string, lektionen: Lektion[], fortschritt: Fortschritt): boolean {
  if (!blockCheckMoeglich(block, lektionen) || blockGeprueft(block, lektionen, fortschritt.einstufung)) return false;
  return !lektionen.some((l) => l.blockId === block && fortschritt.lektionen[l.id]);
}

/** Was ein Abschnitt spart: überspringbare Lektionen seiner Blöcke (mit Mini-Projekt) und ihre Dauer in Minuten. */
export function ersparnis(bloecke: readonly string[], lektionen: Lektion[], einstufung: Fortschritt['einstufung']): { lektionen: number; minuten: number } {
  const frei = lektionen.filter((l) => bloecke.includes(l.blockId) && !l.einfuehrung && istUeberspringbar(l, einstufung, lektionen));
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
