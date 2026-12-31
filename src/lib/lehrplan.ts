import roh from '../../lessons/lehrplan.json' with { type: 'json' };

// Der Lehrplan ist verschachtelt: Etappe → Block → Lektion. Die Reihenfolge in der Datei ist die Lernreihenfolge;
// Nummern (Etappe 1, Lektion 3 im Block) entstehen nur hier für die Anzeige (Gutachten G-010).

/** Fach eines Blocks: Python, Robot Framework im Browser oder auf dem eigenen Rechner. Bestimmt nicht die Reihenfolge. */
export type Fach = 'python' | 'robot' | 'lokal';

interface PlanLektion {
  /** Dateiname ohne .md unter lessons/<fach>/<block-id>/. */
  id: string;
  titel: string;
  dauer_min: number;
  /** "projekt" = Mini-Projekt am Blockende, "abschluss" = Abschluss der Etappe danach (F46); fehlt bei regulären Lektionen. */
  art?: 'projekt' | 'abschluss';
  fuehrt_ein: string[];
}

interface RohBlock {
  id: string;
  fach: Fach;
  titel: string;
  /** Warum der Block jetzt dran ist: Verbindung zwischen Python und Robot Framework, auf der Startseite und nach dem Block davor. */
  warum: string;
  /** 2 bis 3 Sätze „Das kannst du jetzt“ für den Abschluss des Blocks. */
  kannst: string[];
  /** Eine Frage zum Erklären, für ein kurzes Gespräch mit Kollegen; in jedem Python-Block des Pflichtwegs. */
  frage?: string;
  lektionen: PlanLektion[];
}

export interface PlanBlock extends RohBlock {
  /** Nummer der Etappe, zu der der Block gehört (aus der Position im Lehrplan). */
  etappe: number;
}

interface RohEtappe {
  titel: string;
  /** Etappe 1 und 2 sind der gemeinsame Pflichtweg, 3 bis 5 Vertiefung (Beschluss 31.12.2026). */
  art: 'Pflicht' | 'Vertiefung';
  ziel: string;
  /** Drei Sätze „Danach kannst du“ für die Startseite (UX-04); die Blöcke haben ihre eigenen. */
  danach: string[];
  bloecke: RohBlock[];
}

export interface PlanEtappe extends Omit<RohEtappe, 'bloecke'> {
  /** 1, 2, …: Position im Lehrplan. */
  nummer: number;
}

/** Freiwillige Einführung vor Etappe 1: führt keine Konzepte ein. */
interface PlanEinfuehrung {
  titel: string;
  lektionen: { id: string; titel: string; dauer_min: number }[];
}

const plan = roh as { konzepte: Record<string, string>; einfuehrung: PlanEinfuehrung; einstufung_teil_1: string[]; etappen: RohEtappe[] };

export const lehrplan = {
  konzepte: plan.konzepte,
  einfuehrung: plan.einfuehrung,
  /** Blöcke, die Teil 1 der Einstufung prüft. */
  einstufungTeil1: plan.einstufung_teil_1,
  etappen: plan.etappen.map(({ bloecke: _b, ...e }, i): PlanEtappe => ({ ...e, nummer: i + 1 })),
  /** Alle Blöcke in Lernreihenfolge, mit ihrer Etappe. */
  bloecke: plan.etappen.flatMap((e, i) => e.bloecke.map((b): PlanBlock => ({ ...b, etappe: i + 1 }))),
};

/** Letzte Etappe des Pflichtwegs: Danach haben alle im Team dasselbe Ziel erreicht, der Rest vertieft. */
export const LETZTE_PFLICHT = Math.max(...lehrplan.etappen.filter((e) => e.art === 'Pflicht').map((e) => e.nummer));

/** Etikett eines Blocks nach seinem Fach: So bleibt sichtbar, worum es geht (F118). */
export const ETIKETT: Record<Fach, string> = { python: 'Python', robot: 'Robot Framework', lokal: 'Lokal' };

const reihe = [...lehrplan.einfuehrung.lektionen, ...lehrplan.bloecke.flatMap((b) => b.lektionen)];

/** Position jeder Lektion in der Lernreihenfolge: Einführung zuerst, dann die Blöcke in Lehrplan-Reihenfolge. */
const RANG = new Map<string, number>(reihe.map((l, i) => [l.id, i]));

/** Rang in der Lernreihenfolge; unbekannte Lektionen ganz ans Ende. */
export function kursRang(id: string): number {
  return RANG.get(id) ?? Number.MAX_SAFE_INTEGER;
}

/** Block des Lehrplans zu seiner ID. */
export function planBlock(id: string): PlanBlock | undefined {
  return lehrplan.bloecke.find((b) => b.id === id);
}

/** Etappe einer Lektion (über ihren Block); undefined für die Einführung. */
export function etappeVon(l: { blockId: string }): PlanEtappe | undefined {
  const b = planBlock(l.blockId);
  return b && lehrplan.etappen[b.etappe - 1];
}

/** Blöcke einer Etappe in Lernreihenfolge. */
export function etappenBloecke(nummer: number): PlanBlock[] {
  return lehrplan.bloecke.filter((b) => b.etappe === nummer);
}

/** Was der Lehrplan über eine Lektion weiß: Block, Fach, Nummer im Block und die erlaubten Konzepte. */
export interface PlanInfo {
  fach: Fach | 'einfuehrung';
  blockId: string;
  blockTitel: string;
  /** Position im Block (bzw. in der Einführung), ab 1. */
  nummer: number;
  /**
   * Konzepte aus allen früheren Lektionen, berechnet statt gepflegt: Eine Lektion darf alles nutzen, was vor ihr
   * eingeführt ist, plus ihre eigenen Konzepte (G-010).
   */
  braucht: string[];
}

const INFO = new Map<string, PlanInfo>();
{
  lehrplan.einfuehrung.lektionen.forEach((l, i) =>
    INFO.set(l.id, { fach: 'einfuehrung', blockId: 'einfuehrung', blockTitel: lehrplan.einfuehrung.titel, nummer: i + 1, braucht: [] }),
  );
  const bisher: string[] = [];
  for (const b of lehrplan.bloecke) {
    b.lektionen.forEach((l, i) => {
      INFO.set(l.id, { fach: b.fach, blockId: b.id, blockTitel: b.titel, nummer: i + 1, braucht: [...bisher] });
      bisher.push(...l.fuehrt_ein);
    });
  }
}

/** Lehrplan-Daten einer Lektion; undefined, wenn sie nicht im Lehrplan steht. */
export function planInfo(id: string): PlanInfo | undefined {
  return INFO.get(id);
}
