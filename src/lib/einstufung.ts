// Einstufungstest (Stufe 0): Aufgaben kommen aus den Lektionsdateien (Abschnitte mit zweck=einstufung).
// Ergebnis pro Lektion -> Niveau für jedes Konzept, das die Lektion einführt. Gespeichert in fortschritt.einstufung.
import type { EinstufungsAntwort, Fortschritt } from './fortschritt';
import type { PlanBlock } from './lehrplan';
import { NIVEAUS, type Lektion, type Niveau, type Schritt } from './lektion';

/** Blöcke von Stufe 1, die die erste Version der Einstufung abdeckt. */
const EINSTUFUNG_BLOECKE = [1, 2];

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

/** Nach so vielen Themen ohne einen Treffer bietet die Einstufung an, aufzuhören. */
const THEMEN_OHNE_TREFFER = 3;

/** Aufgaben in Lernreihenfolge aus allen vorhandenen Lektionen der abgedeckten Blöcke. */
export function einstufungsAufgaben(lektionen: Lektion[], bloecke = EINSTUFUNG_BLOECKE): EinstufungsAufgabe[] {
  return lektionen
    .filter((l) => l.stufe === 1 && bloecke.includes(l.block))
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

/** Erste Lektion ab Stufe 1, die laut Einstufung nicht überspringbar ist. Die Einführung empfiehlt einfuehrungEmpfohlen(). */
export function empfohlenerStart(lektionen: Lektion[], einstufung: Fortschritt['einstufung']): Lektion | undefined {
  return lektionen.find((l) => !l.einfuehrung && !istUeberspringbar(l, einstufung, lektionen));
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
export function abbruchAnbieten(aufgaben: EinstufungsAufgabe[], antworten: Record<string, Antwort>, naechster: number): boolean {
  if (naechster <= 0 || naechster >= aufgaben.length) return false;
  if (aufgaben[naechster].lektion === aufgaben[naechster - 1].lektion) return false;
  const bisher = aufgaben.slice(0, naechster);
  const themen = new Set(bisher.map((a) => a.lektion)).size;
  return themen >= THEMEN_OHNE_TREFFER && bisher.every((a) => antworten[a.schluessel] !== 'richtig');
}

/** Grobe Dauer: Vorhersage etwa 1 Minute, Code-Aufgabe etwa 2,5 Minuten; auf 5 Minuten gerundet, mindestens 5. */
export function geschaetzteMinuten(aufgaben: EinstufungsAufgabe[]): number {
  const summe = aufgaben.reduce((m, a) => m + (a.schritt.typ === 'vorhersage' ? 1 : 2.5), 0);
  return Math.max(5, Math.round(summe / 5) * 5);
}
