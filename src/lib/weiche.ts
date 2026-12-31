// Weiche am Ende einer Etappe (F46): Der Etappen-Abschluss prüft jeden Block der Etappe mit Aufgaben ohne Tipps.
// Das Ergebnis ist eine Empfehlung, keine Sperre: weiter zur nächsten Etappe oder zuerst einen Block wiederholen.
import { schrittStand } from './ablauf';
import type { LektionStand, SchrittStand } from './fortschritt';
import { ANTWORT_TYPEN, type Lektion, type Schritt } from './lektion';
import { lehrplan, planBlock, type PlanBlock } from './lehrplan';

/**
 * Höchstens zwei Fehlversuche vor dem PASS. Wer öfter danebenliegt, sucht noch. Bei typ=bug zählt der erste Lauf, der
 * den Fehler zeigt, nicht mit (wie in niveau.ts).
 */
const MAX_FEHLVERSUCHE = 2;
/** Freies Schreiben entsteht Zeile für Zeile: Wer oft ausführt, arbeitet richtig. Darum sind dort mehr Anläufe erlaubt. */
const MAX_FEHLVERSUCHE_SCHREIBEN = 8;

interface BlockErgebnis {
  block: PlanBlock;
  /** Aufgaben dieses Blocks im Abschluss. */
  aufgaben: number;
  /** Davon gelöst: richtig beantwortet bzw. ohne Musterlösung und mit nicht zu vielen Fehlversuchen. */
  geloest: number;
}

export interface Weiche {
  bloecke: BlockErgebnis[];
  /** Alle Aufgaben gelöst: bereit für die nächste Etappe. */
  bereit: boolean;
  /** Erster Block in Lernreihenfolge mit einer ungelösten Aufgabe; null, wenn bereit. */
  wiederholen: PlanBlock | null;
}

/** Zählt eine Aufgabe als gelöst? Antworten zählen beim ersten Mal, Code-Aufgaben ohne Musterlösung. */
export function geloest(schritt: Schritt, st: SchrittStand): boolean {
  if (!st.erledigt) return false;
  if (ANTWORT_TYPEN.includes(schritt.typ)) return !!st.vorhersageRichtig;
  const erlaubt = (schritt.typ === 'schreiben' ? MAX_FEHLVERSUCHE_SCHREIBEN : MAX_FEHLVERSUCHE) + 1 + (schritt.typ === 'bug' ? 1 : 0);
  return !st.mitLoesung && st.versuche <= erlaubt;
}

/** Ergebnis des Etappen-Abschlusses; null für andere Lektionen. Blöcke in der Reihenfolge des Lehrplans. */
export function weiche(lektion: Lektion, stand: LektionStand | undefined): Weiche | null {
  if (!lektion.etappenAbschluss) return null;
  const nachBlock = new Map<string, BlockErgebnis>();
  for (const s of lektion.schritte) {
    if (!s.block) continue;
    const block = planBlock(s.block);
    if (!block) continue;
    const e = nachBlock.get(block.id) ?? { block, aufgaben: 0, geloest: 0 };
    e.aufgaben += 1;
    if (geloest(s, schrittStand(stand, s.slug))) e.geloest += 1;
    nachBlock.set(block.id, e);
  }
  const rang = (b: PlanBlock) => lehrplan.bloecke.findIndex((x) => x.id === b.id);
  const bloecke = [...nachBlock.values()].sort((a, b) => rang(a.block) - rang(b.block));
  const offen = bloecke.find((b) => b.geloest < b.aufgaben)?.block ?? null;
  return { bloecke, bereit: bloecke.length > 0 && !offen, wiederholen: offen };
}
