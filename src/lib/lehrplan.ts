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

export interface KursStand {
  /** Blöcke von Stufe 1, deren Lektionen alle vorhanden sind. */
  fertig: number[];
  /** Blöcke mit einem Teil der Lektionen. */
  teilweise: number[];
  /** Blöcke ohne vorhandene Lektion. */
  offen: number[];
}

/** Was vom Kurs schon da ist, damit niemand den Stand für den ganzen Kurs hält. */
export function kursStand(vorhanden: Lektion[], bloecke = lehrplan.bloecke): KursStand {
  const da = new Set(vorhanden.map((l) => l.id));
  const stand: KursStand = { fertig: [], teilweise: [], offen: [] };
  for (const b of bloecke.filter((b) => b.stufe === 1)) {
    const anzahl = b.lektionen.filter((l) => da.has(l.id)).length;
    stand[anzahl === b.lektionen.length ? 'fertig' : anzahl > 0 ? 'teilweise' : 'offen'].push(b.block);
  }
  return stand;
}

/** [1] → "Block 1", [1, 2] → "Block 1 und 2", [3, 4, 5] → "Block 3 bis 5", [1, 2, 4] → "Block 1, 2 und 4". */
export function bloeckeText(nummern: number[]): string {
  if (nummern.length >= 3 && nummern.every((n, i) => i === 0 || n === nummern[i - 1] + 1)) {
    return `Block ${nummern[0]} bis ${nummern.at(-1)}`;
  }
  return `Block ${nummern.length > 1 ? `${nummern.slice(0, -1).join(', ')} und ${nummern.at(-1)}` : nummern[0]}`;
}

export function kursStandText({ fertig, teilweise, offen }: KursStand): string {
  const da = [
    fertig.length ? `${bloeckeText(fertig)} ${fertig.length > 1 ? 'sind' : 'ist'} fertig` : '',
    teilweise.length ? `${bloeckeText(teilweise)} in Teilen` : '',
  ].filter(Boolean);
  const folgt = offen.length ? `${bloeckeText(offen)} und Stufe 2 mit Robot Framework folgen.` : 'Stufe 2 mit Robot Framework folgt.';
  return da.length ? `Stand: ${da.join(', ')}. ${folgt}` : `Stand: Der Kurs entsteht gerade. ${folgt}`;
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
