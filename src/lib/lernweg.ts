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
