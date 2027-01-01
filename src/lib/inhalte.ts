// Inhalte der Etappen zum Ansehen (Fenster aus „Dein Weg“): Dauer der Blöcke und Suche über alle Lektionen.
import { lehrplan, planBlock, type PlanBlock } from './lehrplan';
import type { Lektion } from './lektion';
import { kursLektionen } from './lernweg';

/** Dauer eines Blocks in Minuten, nur vorhandene Lektionen. */
export function blockDauer(block: PlanBlock, lektionen: Lektion[]): number {
  return lektionen.filter((l) => l.blockId === block.id).reduce((m, l) => m + l.dauerMin, 0);
}

/** Bewusst grob, damit die Zeit Orientierung gibt und keinen Druck macht: „etwa 3 Std.“, unter 45 Minuten „unter 1 Std.“. */
export function grobeDauer(minuten: number): string {
  return minuten < 45 ? 'unter 1 Std.' : `etwa ${Math.round(minuten / 60)} Std.`;
}

/** Lektionen, deren Titel oder Block das Suchwort enthält, in Lernreihenfolge; ohne Suchwort keine. */
export function lektionsSuche(suche: string, lektionen: Lektion[]): { lektion: Lektion; block: PlanBlock }[] {
  const wort = suche.trim().toLowerCase();
  if (!wort) return [];
  const verfuegbar = new Map(kursLektionen(lektionen).map((l) => [l.id, l]));
  return lehrplan.bloecke
    .flatMap((b) => b.lektionen.flatMap((p) => verfuegbar.get(p.id) ?? []))
    .map((lektion) => ({ lektion, block: planBlock(lektion.blockId)! }))
    .filter(({ lektion, block }) => `${lektion.titel} ${block.titel}`.toLowerCase().includes(wort));
}
