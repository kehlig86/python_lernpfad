// Einstufungstest (Stufe 0): Aufgaben kommen aus den Lektionsdateien (Abschnitte mit zweck=einstufung).
// Ergebnis pro Lektion -> Niveau für jedes Konzept, das die Lektion einführt. Gespeichert in fortschritt.einstufung.
import type { Fortschritt } from './fortschritt';
import type { PlanBlock } from './lehrplan';
import type { Lektion, Niveau, Schritt } from './lektion';

/** Blöcke von Stufe 1, die die erste Version der Einstufung abdeckt. */
const EINSTUFUNG_BLOECKE = [1, 2];

export interface EinstufungsAufgabe {
  schluessel: string;
  lektion: Lektion;
  schritt: Schritt;
}

/** richtig/falsch nach Bearbeitung; offen = "Weiß ich nicht" oder nicht mehr bearbeitet. */
export type Antwort = 'richtig' | 'falsch' | 'offen';

/** Höchstens so viele Prüfungen pro Aufgabe, danach zählt sie als falsch. */
export const VERSUCHE_PRO_AUFGABE = 2;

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
    .flatMap((b) => b.lektionen.filter((l) => l.fuehrt_ein.length > 0));
  return noetig.length > 0 && noetig.every((l) => vorhanden.has(l.id));
}

/** Alle Aufgaben einer Lektion richtig -> sicher; mindestens die Hälfte -> basis; sonst einstieg. */
export function niveauAusAntworten(antworten: Antwort[]): Niveau {
  const richtig = antworten.filter((a) => a === 'richtig').length;
  if (antworten.length > 0 && richtig === antworten.length) return 'sicher';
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

/** Überspringbar: Alle Konzepte der Lektion sitzen laut Einstufung. Wird nur angezeigt, nicht abgehakt. */
export function istUeberspringbar(lektion: Lektion, einstufung: Fortschritt['einstufung']): boolean {
  return lektion.fuehrtEin.length > 0 && lektion.fuehrtEin.every((k) => einstufung?.[k] === 'sicher');
}

/** Erste Lektion, die laut Einstufung nicht überspringbar ist. */
export function empfohlenerStart(lektionen: Lektion[], einstufung: Fortschritt['einstufung']): Lektion | undefined {
  return lektionen.find((l) => !istUeberspringbar(l, einstufung));
}

/** Grobe Dauer: etwa eine Minute pro Aufgabe, mindestens 5 Minuten. */
export function geschaetzteMinuten(aufgaben: EinstufungsAufgabe[]): number {
  return Math.max(5, Math.round(aufgaben.length / 5) * 5);
}
