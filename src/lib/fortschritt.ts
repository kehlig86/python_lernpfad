// Fortschritt liegt nur im Browser (localStorage). Export/Import als JSON schützt vor gelöschten Browserdaten.
import type { Lektion, Niveau } from './lektion';

export interface SchrittStand {
  erledigt: boolean;
  versuche: number;
  code?: string;
  vorhersage?: string;
  vorhersageRichtig?: boolean;
  /** Musterlösung wurde mindestens einmal geladen. */
  loesungGeladen?: boolean;
  /** Beim ersten PASS war die Musterlösung schon geladen. */
  mitLoesung?: boolean;
  /** Anzahl aufgedeckter Tipps. */
  tippsGezeigt?: number;
}

export interface LektionStand {
  schritte: Record<string, SchrittStand>;
  /** Niveau nur für diese Lektion; sonst gilt Einstufung bzw. das allgemeine Niveau. */
  niveau?: Niveau;
  /** Inhaltsversion der Lektion, mit der dieser Stand entstand. */
  version?: number;
  aktiv?: string;
  abgeschlossenAm?: string;
}

/** Leitner-Box einer Wiederholungskarte. Schlüssel: "<lektions-id>#<nummer>". */
export interface KartenStand {
  box: number;
  /** Fällig ab diesem Tag (YYYY-MM-DD, lokale Zeit). */
  faellig: string;
  richtig: number;
  falsch: number;
}

export interface Fortschritt {
  /** Formatversion des gespeicherten Fortschritts. */
  version: 1 | 2;
  lektionen: Record<string, LektionStand>;
  /** Allgemeines Niveau, auf der Startseite gewählt. */
  niveau?: Niveau;
  /** Niveau pro Konzept aus dem Einstufungstest (Stufe 0). */
  einstufung?: Record<string, Niveau>;
  /** Zeitpunkt der letzten übernommenen Einstufung. */
  eingestuftAm?: string;
  karten?: Record<string, KartenStand>;
  /** Zuletzt geöffnete Lektion, für "Weiter, wo du warst". */
  zuletzt?: string;
  geaendertAm: string;
}

const SCHLUESSEL = 'python-lernpfad:fortschritt:v1';

export function leererFortschritt(): Fortschritt {
  return { version: 2, lektionen: {}, geaendertAm: new Date().toISOString() };
}

function istFortschritt(wert: unknown): wert is Fortschritt {
  if (!wert || typeof wert !== 'object') return false;
  const f = wert as Partial<Fortschritt>;
  return (f.version === 1 || f.version === 2) && !!f.lektionen && typeof f.lektionen === 'object';
}

export function ladeFortschritt(): Fortschritt {
  try {
    const roh = localStorage.getItem(SCHLUESSEL);
    if (!roh) return leererFortschritt();
    const wert = JSON.parse(roh);
    return istFortschritt(wert) ? wert : leererFortschritt();
  } catch {
    return leererFortschritt();
  }
}

/** Liefert false, wenn der Browser-Speicher blockiert ist (z. B. strenge Datenschutz-Einstellungen). */
export function speichereFortschritt(fortschritt: Fortschritt): boolean {
  try {
    localStorage.setItem(SCHLUESSEL, JSON.stringify(fortschritt));
    return true;
  } catch {
    return false;
  }
}

export function exportiereFortschritt(fortschritt: Fortschritt): void {
  const datum = new Date().toISOString().slice(0, 10);
  const blob = new Blob([JSON.stringify(fortschritt, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `python-lernpfad-fortschritt-${datum}.json`;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function importiereFortschritt(text: string): Fortschritt {
  let wert: unknown;
  try {
    wert = JSON.parse(text);
  } catch {
    throw new Error('Die Datei ist kein gültiges JSON.');
  }
  if (!istFortschritt(wert)) throw new Error('Die Datei ist kein Export aus dem Python-Lernpfad.');
  return wert;
}

/**
 * Bringt gespeicherten Fortschritt auf den Stand der aktuellen Lektionen:
 * - Fortschritt unter alten Schritt-IDs (alt=…) wandert zur neuen ID.
 * - Hat sich die Inhaltsversion einer Lektion geändert, wird gespeicherter Code offener Schritte
 *   verworfen (er passt nicht mehr zur Aufgabe). Erledigte Schritte bleiben erledigt.
 */
export function migriere(fortschritt: Fortschritt, lektionen: Lektion[]): Fortschritt {
  const lektionenNeu = { ...fortschritt.lektionen };
  for (const lektion of lektionen) {
    const alt = lektionenNeu[lektion.id];
    if (!alt) continue;
    const schritte = { ...alt.schritte };
    let aktiv = alt.aktiv;
    for (const schritt of lektion.schritte) {
      for (const alteId of schritt.alt) {
        if (schritte[alteId] && !schritte[schritt.slug]) schritte[schritt.slug] = schritte[alteId];
        delete schritte[alteId];
        if (aktiv === alteId) aktiv = schritt.slug;
      }
    }
    if ((alt.version ?? 1) !== lektion.version) {
      for (const [id, stand] of Object.entries(schritte)) {
        if (!stand.erledigt && stand.code !== undefined) schritte[id] = { ...stand, code: undefined };
      }
    }
    lektionenNeu[lektion.id] = { ...alt, schritte, aktiv, version: lektion.version };
  }
  return { ...fortschritt, version: 2, lektionen: lektionenNeu };
}
