import roh from '../../lessons/lehrplan.json';
import type { Lektion } from './lektion';

interface PlanLektion {
  id: string;
  titel: string;
  /** "projekt" = Mini-Projekt am Blockende; fehlt bei regulären Lektionen. */
  art?: 'projekt';
  fuehrt_ein: string[];
}

export interface PlanBlock {
  /** Fach und Kennung: 1 Python, 2 Robot Framework im Browser, 3 lokal. Bestimmt nicht die Reihenfolge. */
  stufe: number;
  block: number;
  /** Etappe, zu der der Block gehört; die Reihenfolge der Blöcke im Lehrplan ist die Lernreihenfolge. */
  etappe: number;
  titel: string;
  /** 2 bis 3 Sätze „Das kannst du jetzt“ für den Abschluss des Blocks. */
  kannst: string[];
  lektionen: PlanLektion[];
}

export interface PlanEtappe {
  nummer: number;
  titel: string;
  /** Etappe 1 und 2 sind der gemeinsame Pflichtweg, 3 und 4 Vertiefung (Beschluss 28.12.2026, G-001). */
  art: 'Pflicht' | 'Vertiefung';
  ziel: string;
}

/** Freiwillige Einführung vor Stufe 1: führt keine Konzepte ein. */
interface PlanEinfuehrung {
  titel: string;
  lektionen: { id: string; titel: string }[];
}

export const lehrplan = roh as { konzepte: Record<string, string>; einfuehrung: PlanEinfuehrung; etappen: PlanEtappe[]; bloecke: PlanBlock[] };

/** Etikett eines Blocks nach seinem Fach: So bleibt sichtbar, worum es geht, ohne Stufen-Nummern (F118). */
export const ETIKETT: Record<number, string> = { 1: 'Python', 2: 'Robot Framework', 3: 'Lokal' };

/** Position jeder Lektion in der Lernreihenfolge: Einführung zuerst, dann die Blöcke in Lehrplan-Reihenfolge. */
const RANG = new Map<string, number>(
  [...lehrplan.einfuehrung.lektionen, ...lehrplan.bloecke.flatMap((b) => b.lektionen)].map((l, i) => [l.id, i]),
);

/** Rang in der Lernreihenfolge; unbekannte Lektionen ganz ans Ende. */
export function kursRang(id: string): number {
  return RANG.get(id) ?? Number.MAX_SAFE_INTEGER;
}

/** Block des Lehrplans zu Stufe und Blocknummer. */
export function planBlock(stufe: number, block: number): PlanBlock | undefined {
  return lehrplan.bloecke.find((b) => b.stufe === stufe && b.block === block);
}

/** Etappe einer Lektion (über ihren Block); undefined für die Einführung. */
export function etappeVon(l: { stufe: number; block: number }): PlanEtappe | undefined {
  const b = planBlock(l.stufe, l.block);
  return b && lehrplan.etappen.find((e) => e.nummer === b.etappe);
}

/** Blöcke einer Etappe in Lernreihenfolge. */
export function etappenBloecke(nummer: number): PlanBlock[] {
  return lehrplan.bloecke.filter((b) => b.etappe === nummer);
}

/**
 * Geplante Lektionen, die Vorwissen für `lektion` einführen, aber noch nicht vorhanden sind.
 * Verschwindet von selbst, sobald diese Lektionen im Repo liegen.
 */
export function fehlendesVorwissen(lektion: Lektion, vorhanden: Lektion[]): PlanLektion[] {
  const da = new Set(vorhanden.map((l) => l.id));
  const einfuehrung = new Map<string, PlanLektion>();
  for (const block of lehrplan.bloecke) for (const l of block.lektionen) for (const k of l.fuehrt_ein) einfuehrung.set(k, l);
  const fehlend = new Map<string, PlanLektion>();
  for (const k of lektion.braucht) {
    const l = einfuehrung.get(k);
    if (l && !da.has(l.id)) fehlend.set(l.id, l);
  }
  return [...fehlend.values()];
}
