// Der Lernweg mit freiwilliger Einführung: welche Lektion als Nächstes dran ist und wo Lektion 1 liegt.
// Die Einführung (art: einfuehrung) steht vor Stufe 1, zählt aber nur für alle, die sie angefangen haben.
import { istUeberspringbar } from './einstufung';
import type { Fortschritt } from './fortschritt';
import { etappeVon, LETZTE_PFLICHT, lehrplan, planBlock, type PlanBlock, type PlanEtappe } from './lehrplan';
import type { Lektion } from './lektion';

/** Lektionen der Einführung, in Reihenfolge. */
export function einfuehrungsLektionen(lektionen: Lektion[]): Lektion[] {
  return lektionen.filter((l) => l.einfuehrung);
}

/** Lektionen ab Stufe 1, ohne Einführung. */
export function kursLektionen(lektionen: Lektion[]): Lektion[] {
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

export interface EtappenStand {
  etappe: PlanEtappe;
  gesamt: number;
  fertig: number;
  /** Nicht abgeschlossen, aber laut Einstufung überspringbar. */
  perEinstufung: number;
  /** Jede Lektion abgeschlossen oder laut Einstufung überspringbar. */
  erreicht: boolean;
}

export interface LernpfadStand {
  gesamt: number;
  fertig: number;
  ueberspringbar: number;
  /** Dasselbe nur für den Pflichtweg: Er ist das gemeinsame Ziel, die Vertiefung zählt nicht gegen einen. */
  pflicht: { gesamt: number; fertig: number; ueberspringbar: number; erreicht: boolean };
  proEtappe: EtappenStand[];
}

/**
 * Stand einer Etappe, berechnet aus den Lektionsständen statt gespeichert: So braucht es keine Migration.
 * Überspringbare Lektionen zählen für „erreicht“ mit, im Export getrennt ausgewiesen.
 */
export function etappenStand(nummer: number, f: Fortschritt, lektionen: Lektion[]): EtappenStand {
  const etappe = lehrplan.etappen.find((e) => e.nummer === nummer)!;
  const drin = kursLektionen(lektionen).filter((l) => etappeVon(l)?.nummer === nummer);
  const fertig = drin.filter((l) => !!f.lektionen[l.id]?.abgeschlossenAm);
  const perEinstufung = drin.filter((l) => !f.lektionen[l.id]?.abgeschlossenAm && istUeberspringbar(l, f.einstufung, lektionen));
  return {
    etappe,
    gesamt: drin.length,
    fertig: fertig.length,
    perEinstufung: perEinstufung.length,
    erreicht: drin.length > 0 && fertig.length + perEinstufung.length === drin.length,
  };
}

/** Was in einer Etappe noch offen ist (UX-21): Lektionen ohne Abschluss, die laut Einstufung nicht überspringbar sind. */
export function etappenRest(nummer: number, f: Fortschritt, lektionen: Lektion[]): { offen: number; minuten: number } {
  const offen = kursLektionen(lektionen).filter(
    (l) => etappeVon(l)?.nummer === nummer && !f.lektionen[l.id]?.abgeschlossenAm && !istUeberspringbar(l, f.einstufung, lektionen),
  );
  return { offen: offen.length, minuten: offen.reduce((summe, l) => summe + l.dauerMin, 0) };
}

/** Restzeit grob und ehrlich: unter einer Stunde in Minuten, sonst auf halbe Stunden gerundet. */
export function restText(minuten: number): string {
  if (minuten < 60) return `etwa ${Math.max(5, Math.round(minuten / 5) * 5)} Minuten`;
  const stunden = Math.round(minuten / 30) / 2;
  return `etwa ${String(stunden).replace('.', ',')} ${stunden === 1 ? 'Stunde' : 'Stunden'}`;
}

/** Gesamtfortschritt ohne Einführung (F53): abgeschlossen, überspringbar und pro Etappe. */
export function lernpfadStand(f: Fortschritt, lektionen: Lektion[]): LernpfadStand {
  const kurs = kursLektionen(lektionen);
  const fertig = (l: Lektion) => !!f.lektionen[l.id]?.abgeschlossenAm;
  const zaehle = (menge: Lektion[]) => ({
    gesamt: menge.length,
    fertig: menge.filter(fertig).length,
    ueberspringbar: menge.filter((l) => !fertig(l) && istUeberspringbar(l, f.einstufung, lektionen)).length,
  });
  const pflicht = zaehle(kurs.filter((l) => (etappeVon(l)?.nummer ?? 0) <= LETZTE_PFLICHT));
  return {
    ...zaehle(kurs),
    pflicht: { ...pflicht, erreicht: pflicht.gesamt > 0 && pflicht.fertig + pflicht.ueberspringbar === pflicht.gesamt },
    proEtappe: lehrplan.etappen.map((e) => etappenStand(e.nummer, f, lektionen)),
  };
}

/** Umfang einer Etappe: Lektionen, Minuten und gerundete Stunden, alles aus dauer_min (G-002). */
export function etappenUmfang(nummer: number, lektionen: Lektion[]): { lektionen: number; minuten: number; stunden: number } {
  const drin = kursLektionen(lektionen).filter((l) => etappeVon(l)?.nummer === nummer);
  const minuten = drin.reduce((m, l) => m + l.dauerMin, 0);
  return { lektionen: drin.length, minuten, stunden: Math.max(1, Math.round(minuten / 60)) };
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

export interface Meilenstein {
  block: PlanBlock;
  /** Stand der Etappe des Blocks. */
  etappe: EtappenStand;
  /** Letzter Block der Etappe und die Etappe erreicht: Die Karte wird zum Etappen-Abschluss. */
  etappeGeschafft: boolean;
  /** Mit dieser Etappe ist der ganze Pflichtweg geschafft: eigener Moment, danach beginnt die Vertiefung. */
  pflichtGeschafft: boolean;
  /** Alle Etappen sind erreicht, auch die Vertiefung: das Endziel. */
  endzielErreicht: boolean;
  /** Nächste Etappe, beim Etappen-Abschluss. */
  naechsteEtappe?: PlanEtappe;
  /** Was die Vertiefung bringt, mit Umfang; nur wenn der Pflichtweg gerade geschafft ist. */
  vertiefung: { etappe: PlanEtappe; stunden: number }[];
  /** Bilanz des Blocks (U10): selbst abgeschlossene Lektionen und aktive Lernzeit darin in Minuten. */
  bilanz: { lektionen: number; aktivMin: number };
}

/**
 * Block-Meilenstein nach einer Lektion (F119): Sie ist die letzte ihres Blocks, und jede Lektion des Blocks ist
 * abgeschlossen oder laut Einstufung überspringbar. Dann ersetzt die Karte „Block geschafft“ den Lektionsabschluss.
 */
export function meilensteinNach(lektion: Lektion, f: Fortschritt, lektionen: Lektion[]): Meilenstein | null {
  if (lektion.einfuehrung) return null;
  const block = planBlock(lektion.blockId);
  if (!block || block.lektionen.at(-1)?.id !== lektion.id) return null;
  const imBlock = lektionen.filter((l) => l.blockId === lektion.blockId);
  const geschafft = imBlock.every((l) => f.lektionen[l.id]?.abgeschlossenAm || istUeberspringbar(l, f.einstufung, lektionen));
  if (!geschafft) return null;
  const etappe = etappenStand(block.etappe, f, lektionen);
  const letzterDerEtappe = lehrplan.bloecke.filter((b) => b.etappe === block.etappe).at(-1) === block;
  const etappeGeschafft = etappe.erreicht && letzterDerEtappe;
  const naechsteEtappe = etappeGeschafft ? lehrplan.etappen.find((e) => e.nummer === block.etappe + 1) : undefined;
  const stand = lernpfadStand(f, lektionen);
  const pflichtGeschafft = etappeGeschafft && block.etappe === LETZTE_PFLICHT && stand.pflicht.erreicht;
  const endzielErreicht = etappeGeschafft && stand.proEtappe.every((e) => e.erreicht);
  const vertiefung = pflichtGeschafft
    ? lehrplan.etappen.slice(LETZTE_PFLICHT).map((e) => ({ etappe: e, stunden: etappenUmfang(e.nummer, lektionen).stunden }))
    : [];
  const fertig = imBlock.filter((l) => f.lektionen[l.id]?.abgeschlossenAm);
  const sek = fertig.reduce((summe, l) => summe + Object.values(f.lektionen[l.id].schritte).reduce((s, st) => s + (st.aktivSek ?? 0), 0), 0);
  return { block, etappe, etappeGeschafft, pflichtGeschafft, endzielErreicht, naechsteEtappe, vertiefung, bilanz: { lektionen: fertig.length, aktivMin: Math.round(sek / 60) } };
}
