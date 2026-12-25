// Der Lernweg mit freiwilliger Einführung: welche Lektion als Nächstes dran ist und wo Lektion 1 liegt.
// Die Einführung (art: einfuehrung) steht vor Stufe 1, zählt aber nur für alle, die sie angefangen haben.
import { istUeberspringbar } from './einstufung';
import type { Fortschritt } from './fortschritt';
import type { Lektion } from './lektion';

/** Lektionen der Einführung, in Reihenfolge. */
export function einfuehrungsLektionen(lektionen: Lektion[]): Lektion[] {
  return lektionen.filter((l) => l.einfuehrung);
}

/** Lektionen ab Stufe 1, ohne Einführung. */
function kursLektionen(lektionen: Lektion[]): Lektion[] {
  return lektionen.filter((l) => !l.einfuehrung);
}

/** Lektion 1 von Stufe 1. */
export function ersteLektion(lektionen: Lektion[]): Lektion {
  return kursLektionen(lektionen)[0];
}

const offen = (f: Fortschritt) => (l: Lektion) => !f.lektionen[l.id]?.abgeschlossenAm;

/** Erste noch nicht abgeschlossene Lektion der Einführung; undefined, wenn alle abgeschlossen sind. */
export function offeneEinfuehrung(f: Fortschritt, lektionen: Lektion[]): Lektion | undefined {
  return einfuehrungsLektionen(lektionen).find(offen(f));
}

/**
 * Die Einführung gehört zum Weg, sobald jemand sie angefangen hat, und solange noch keine Lektion
 * ab Stufe 1 begonnen ist. Wer zu Lektion 1 springt, hat sie damit hinter sich gelassen.
 */
function einfuehrungLaeuft(f: Fortschritt, lektionen: Lektion[]): boolean {
  const begonnen = (l: Lektion) => !!f.lektionen[l.id];
  return einfuehrungsLektionen(lektionen).some(begonnen) && !kursLektionen(lektionen).some(begonnen);
}

/** Die Lektion für „Weiter“: zuletzt geöffnet und offen, sonst die erste offene, die nicht überspringbar ist. */
export function naechsteLektion(f: Fortschritt, lektionen: Lektion[]): Lektion | undefined {
  const istOffen = offen(f);
  const zuletzt = lektionen.find((l) => l.id === f.zuletzt);
  if (zuletzt && istOffen(zuletzt)) return zuletzt;
  const weg = einfuehrungLaeuft(f, lektionen) ? lektionen : kursLektionen(lektionen);
  return weg.find((l) => istOffen(l) && !istUeberspringbar(l, f.einstufung, lektionen)) ?? weg.find(istOffen);
}

export interface LernpfadStand {
  gesamt: number;
  fertig: number;
  ueberspringbar: number;
  proStufe: { stufe: number; gesamt: number; fertig: number }[];
}

/** Gesamtfortschritt über Stufe 1 bis 3, ohne Einführung (F53): abgeschlossen, überspringbar und pro Stufe. */
export function lernpfadStand(f: Fortschritt, lektionen: Lektion[]): LernpfadStand {
  const kurs = kursLektionen(lektionen);
  const fertig = (l: Lektion) => !!f.lektionen[l.id]?.abgeschlossenAm;
  const stufen = [...new Set(kurs.map((l) => l.stufe))].sort((a, b) => a - b);
  return {
    gesamt: kurs.length,
    fertig: kurs.filter(fertig).length,
    ueberspringbar: kurs.filter((l) => !fertig(l) && istUeberspringbar(l, f.einstufung, lektionen)).length,
    proStufe: stufen.map((stufe) => {
      const in_stufe = kurs.filter((l) => l.stufe === stufe);
      return { stufe, gesamt: in_stufe.length, fertig: in_stufe.filter(fertig).length };
    }),
  };
}

/**
 * „Wiederholung empfohlen“ (O8): eine abgeschlossene Lektion, deren Wiederholungskarten fällig sind
 * oder in der ein Schritt nur mit der Musterlösung bestanden wurde.
 */
export function wiederholungEmpfohlen(l: Lektion, f: Fortschritt, mitFaelligenKarten: Set<string>): boolean {
  const stand = f.lektionen[l.id];
  if (!stand?.abgeschlossenAm) return false;
  return mitFaelligenKarten.has(l.id) || Object.values(stand.schritte).some((s) => s.mitLoesung);
}
