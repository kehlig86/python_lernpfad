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
  stufe: number;
  block: number;
  titel: string;
  lektionen: PlanLektion[];
}

export const lehrplan = roh as { konzepte: Record<string, string>; bloecke: PlanBlock[] };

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
