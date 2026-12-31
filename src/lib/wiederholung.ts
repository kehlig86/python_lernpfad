// Wiederholung nach dem Leitner-Prinzip: richtig -> nächste Box, längerer Abstand; falsch -> zurück auf Box 0.
import type { Fortschritt, KartenStand } from './fortschritt';
import type { Lektion, Sprache } from './lektion';

/** Tage bis zur nächsten Wiederholung je Box. */
const ABSTAND_TAGE = [1, 3, 7, 14, 30];

/** Höchstens so viele Karten am Stück: Aufwärmen soll kurz bleiben. Der Rest bleibt fällig und kommt beim nächsten Mal. */
export const KARTEN_PRO_RUNDE = 6;

/** Karten einer Runde, die am längsten fälligen zuerst. */
export function runde<T>(karten: T[]): T[] {
  return karten.slice(0, KARTEN_PRO_RUNDE);
}

/** „6 Karten, etwa 6 Minuten“: eine Karte lesen, vorhersagen und vergleichen dauert etwa eine Minute. */
export function rundeText(faellig: number): string {
  const n = Math.min(faellig, KARTEN_PRO_RUNDE);
  return `${n} ${n === 1 ? 'Karte' : 'Karten'}, etwa ${n} ${n === 1 ? 'Minute' : 'Minuten'}`;
}

export interface Karte {
  schluessel: string;
  lektion: Lektion;
  code: string;
  sprache: Sprache;
}

export function heute(datum = new Date()): string {
  const d = new Date(datum.getTime() - datum.getTimezoneOffset() * 60_000);
  return d.toISOString().slice(0, 10);
}

export function plusTage(tag: string, tage: number): string {
  const [j, m, d] = tag.split('-').map(Number);
  return heute(new Date(j, m - 1, d + tage));
}

function kartenVon(lektion: Lektion): Karte[] {
  return lektion.karten.map(({ code, sprache }, i) => ({ schluessel: `${lektion.id}#${i + 1}`, lektion, code, sprache }));
}

/**
 * Karten einer abgeschlossenen Lektion anlegen. Lief die Lektion holprig
 * (Musterlösung oder falsche Vorhersage), sind die Karten sofort fällig, sonst morgen.
 */
export function kartenAnlegen(
  karten: Record<string, KartenStand> | undefined,
  lektion: Lektion,
  holprig: boolean,
): Record<string, KartenStand> {
  const neu = { ...karten };
  const tag = heute();
  for (const k of kartenVon(lektion)) {
    if (!neu[k.schluessel]) neu[k.schluessel] = { box: 0, faellig: holprig ? tag : plusTage(tag, 1), richtig: 0, falsch: 0 };
  }
  return neu;
}

export function kartenBewerten(stand: KartenStand, richtig: boolean): KartenStand {
  const box = richtig ? Math.min(stand.box + 1, ABSTAND_TAGE.length - 1) : 0;
  return {
    box,
    faellig: plusTage(heute(), richtig ? ABSTAND_TAGE[box] : 1),
    richtig: stand.richtig + (richtig ? 1 : 0),
    falsch: stand.falsch + (richtig ? 0 : 1),
  };
}

/** Karten aus abgeschlossenen Lektionen; fällige zuerst, dann nach Fälligkeit sortiert. */
export function angelegteKarten(fortschritt: Fortschritt, lektionen: Lektion[]): (Karte & { stand: KartenStand })[] {
  return lektionen
    .flatMap(kartenVon)
    .flatMap((k) => {
      const stand = fortschritt.karten?.[k.schluessel];
      return stand ? [{ ...k, stand }] : [];
    })
    .sort((a, b) => a.stand.faellig.localeCompare(b.stand.faellig) || a.stand.box - b.stand.box);
}

export function faelligeKarten(fortschritt: Fortschritt, lektionen: Lektion[], ausser?: string) {
  const tag = heute();
  return angelegteKarten(fortschritt, lektionen).filter((k) => k.stand.faellig <= tag && k.lektion.id !== ausser);
}
