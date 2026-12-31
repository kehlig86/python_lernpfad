import type { Lektion } from './lektion';

export interface Spickzettel {
  titel: string;
  /** Markdown zwischen </summary> und </details>, etwa eine Tabelle. */
  inhalt: string;
  /** Index des ersten Schritts, in dem der Spickzettel steht: ab dort ist er über den Knopf erreichbar. */
  abSchritt: number;
}

const MUSTER = /<details class="spickzettel">\s*<summary>([\s\S]*?)<\/summary>([\s\S]*?)<\/details>/g;

/** Spickzettel einer Lektion, in der Reihenfolge der sichtbaren Schritte. */
export function spickzettelVon(schritte: Lektion['schritte']): Spickzettel[] {
  const liste: Spickzettel[] = [];
  schritte.forEach((s, i) => {
    for (const m of `${s.text}\n${s.hintergrund ?? ''}`.matchAll(MUSTER)) {
      liste.push({ titel: m[1].replace(/^Spickzettel:\s*/, '').trim(), inhalt: m[2].trim(), abSchritt: i });
    }
  });
  return liste;
}
