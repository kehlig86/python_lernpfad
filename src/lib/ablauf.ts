// Ablauf einer Lektion: welcher Schritt aktiv ist, was gesperrt ist, ob sie abgeschlossen ist. Reine Funktionen.
import type { LektionStand, SchrittStand } from './fortschritt';
import { ANTWORT_TYPEN, type Schritt } from './lektion';

export const ABSCHLUSS = '__abschluss';

export const LEERER_SCHRITT: SchrittStand = { erledigt: false, versuche: 0 };

export function schrittStand(stand: LektionStand | undefined, slug: string): SchrittStand {
  return stand?.schritte[slug] ?? LEERER_SCHRITT;
}

/** Holprig: Musterlösung gebraucht oder eine Vorhersage daneben. Dann sind die Wiederholungskarten sofort fällig. */
export function istHolprig(schritte: Schritt[], stand: LektionStand | undefined): boolean {
  return schritte.some((s) => {
    const st = schrittStand(stand, s.slug);
    return !!st.mitLoesung || (ANTWORT_TYPEN.includes(s.typ) && st.erledigt && !st.vorhersageRichtig);
  });
}

export interface Ablauf {
  aktivIndex: number;
  erledigt: number;
  allesErledigt: boolean;
  zeigeAbschluss: boolean;
  /**
   * Gesperrt, solange ein früherer Pflichtschritt offen ist. Zusatzschritte (niveau=…) sperren nichts, Übungen auf dem
   * eigenen Rechner (typ=lokal) auch nicht: Man kann sie später abhaken. Abgeschlossen ist die Lektion erst danach.
   */
  gesperrt: (index: number) => boolean;
  /** Der Pflichtschritt vor `index`, der noch offen ist (Index), sonst -1: für „Schließe zuerst Schritt N ab“. */
  offenVor: (index: number) => number;
}

export function ablauf(schritte: Schritt[], stand: LektionStand | undefined): Ablauf {
  const erledigt = schritte.map((s) => schrittStand(stand, s.slug).erledigt);
  const ersterOffener = erledigt.indexOf(false);
  const allesErledigt = ersterOffener === -1;
  const sperrt = (s: Schritt, j: number) => !s.niveaus && s.typ !== 'lokal' && !erledigt[j];
  const offenVor = (index: number) => schritte.slice(0, index).findIndex(sperrt);
  const gesperrt = (index: number) => offenVor(index) !== -1;
  let aktivIndex = schritte.findIndex((s) => s.slug === stand?.aktiv);
  if (aktivIndex === -1 || gesperrt(aktivIndex)) aktivIndex = allesErledigt ? schritte.length - 1 : ersterOffener;
  return {
    aktivIndex,
    erledigt: erledigt.filter(Boolean).length,
    allesErledigt,
    zeigeAbschluss: allesErledigt && stand?.aktiv === ABSCHLUSS,
    gesperrt,
    offenVor,
  };
}
