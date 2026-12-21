// Fortschritt liegt nur im Browser (localStorage). Export/Import als JSON schützt vor gelöschten Browserdaten.
import { NIVEAUS, type Lektion, type Niveau } from './lektion';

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
  /** Zeitpunkt des letzten Exports; steuert die Erinnerung zum Sichern. */
  gesichertAm?: string;
  geaendertAm: string;
}

// Das ":v1" im Schlüssel ist historisch und bleibt: Ein neuer Schlüssel würde gespeicherten Fortschritt verlieren.
// Die Formatversion steht im Feld `version` (aktuell 2), Umstellungen erledigt migriere().
const SCHLUESSEL = 'python-lernpfad:fortschritt:v1';

export function leererFortschritt(): Fortschritt {
  return { version: 2, lektionen: {}, geaendertAm: new Date().toISOString() };
}

function istFortschritt(wert: unknown): wert is Fortschritt {
  if (!wert || typeof wert !== 'object') return false;
  const f = wert as Partial<Fortschritt>;
  return (f.version === 1 || f.version === 2) && !!f.lektionen && typeof f.lektionen === 'object';
}

const istObjekt = (w: unknown): w is Record<string, unknown> => !!w && typeof w === 'object' && !Array.isArray(w);
const istNiveau = (w: unknown): w is Niveau => NIVEAUS.includes(w as Niveau);
const alsText = (w: unknown): string | undefined => (typeof w === 'string' ? w : undefined);
const alsDatum = (w: unknown): string | undefined => (typeof w === 'string' && !Number.isNaN(Date.parse(w)) ? w : undefined);
const alsZahl = (w: unknown, standard: number): number => (typeof w === 'number' && Number.isFinite(w) && w >= 0 ? w : standard);

function bereinigeSchritt(w: unknown): SchrittStand | undefined {
  if (!istObjekt(w)) return undefined;
  return {
    erledigt: w.erledigt === true,
    versuche: alsZahl(w.versuche, 0),
    ...(typeof w.code === 'string' && { code: w.code }),
    ...(typeof w.vorhersage === 'string' && { vorhersage: w.vorhersage }),
    ...(typeof w.vorhersageRichtig === 'boolean' && { vorhersageRichtig: w.vorhersageRichtig }),
    ...(w.loesungGeladen === true && { loesungGeladen: true }),
    ...(w.mitLoesung === true && { mitLoesung: true }),
    ...(typeof w.tippsGezeigt === 'number' && { tippsGezeigt: alsZahl(w.tippsGezeigt, 0) }),
  };
}

function bereinigeLektion(w: unknown): LektionStand | undefined {
  if (!istObjekt(w)) return undefined;
  const schritte: Record<string, SchrittStand> = {};
  for (const [id, roh] of Object.entries(istObjekt(w.schritte) ? w.schritte : {})) {
    const stand = bereinigeSchritt(roh);
    if (stand) schritte[id] = stand;
  }
  return {
    schritte,
    ...(istNiveau(w.niveau) && { niveau: w.niveau }),
    ...(typeof w.version === 'number' && { version: w.version }),
    ...(alsText(w.aktiv) && { aktiv: alsText(w.aktiv) }),
    ...(alsText(w.abgeschlossenAm) && { abgeschlossenAm: alsText(w.abgeschlossenAm) }),
  };
}

/**
 * Nimmt nur Werte mit bekannter Form an. Schützt davor, dass eine fremde, bearbeitete oder künftige
 * Fortschritts-Datei die App dauerhaft lahmlegt (sie wird ja gespeichert und bei jedem Start wieder geladen).
 */
function bereinige(f: Fortschritt): Fortschritt {
  const lektionen: Record<string, LektionStand> = {};
  for (const [id, roh] of Object.entries(f.lektionen)) {
    const stand = bereinigeLektion(roh);
    if (stand) lektionen[id] = stand;
  }
  const einstufung = Object.fromEntries(Object.entries(istObjekt(f.einstufung) ? f.einstufung : {}).filter(([, n]) => istNiveau(n)));
  const karten: Record<string, KartenStand> = {};
  for (const [id, k] of Object.entries(istObjekt(f.karten) ? f.karten : {})) {
    if (istObjekt(k) && typeof k.faellig === 'string') {
      karten[id] = { box: alsZahl(k.box, 0), faellig: k.faellig, richtig: alsZahl(k.richtig, 0), falsch: alsZahl(k.falsch, 0) };
    }
  }
  return {
    version: f.version,
    lektionen,
    ...(istNiveau(f.niveau) && { niveau: f.niveau }),
    ...(Object.keys(einstufung).length && { einstufung }),
    ...(alsText(f.eingestuftAm) && { eingestuftAm: alsText(f.eingestuftAm) }),
    ...(Object.keys(karten).length && { karten }),
    ...(alsText(f.zuletzt) && { zuletzt: alsText(f.zuletzt) }),
    ...(alsDatum(f.gesichertAm) && { gesichertAm: alsDatum(f.gesichertAm) }),
    geaendertAm: alsText(f.geaendertAm) ?? new Date().toISOString(),
  };
}

export function ladeFortschritt(): Fortschritt {
  try {
    const roh = localStorage.getItem(SCHLUESSEL);
    if (!roh) return leererFortschritt();
    const wert = JSON.parse(roh);
    return istFortschritt(wert) ? bereinige(wert) : leererFortschritt();
  } catch {
    return leererFortschritt();
  }
}

/** Nur für den Notausgang der Fehlerseite: gespeicherten Fortschritt entfernen. */
export function loescheFortschritt(): void {
  try {
    localStorage.removeItem(SCHLUESSEL);
  } catch {
    // Speicher blockiert: nichts zu löschen.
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

// Safari löscht Website-Daten nach sieben Tagen Nutzung ohne Besuch der Seite. Eine Woche ist deshalb die Grenze.
const SICHERN_NACH_TAGEN = 7;

/**
 * Erinnerung zum Sichern: Es gibt erledigte Schritte, und sie stecken in keinem Export,
 * oder der letzte Export ist mindestens eine Woche alt und seitdem hat sich etwas geändert.
 */
export function sicherungFaellig(f: Fortschritt, jetzt = new Date()): boolean {
  const etwasGeschafft = Object.values(f.lektionen).some((l) => Object.values(l.schritte).some((s) => s.erledigt));
  if (!etwasGeschafft) return false;
  if (!f.gesichertAm) return true;
  const gesichert = Date.parse(f.gesichertAm);
  if (Number.isNaN(gesichert)) return true;
  const alt = jetzt.getTime() - gesichert >= SICHERN_NACH_TAGEN * 24 * 60 * 60 * 1000;
  return alt && Date.parse(f.geaendertAm) > gesichert;
}

export function importiereFortschritt(text: string): Fortschritt {
  let wert: unknown;
  try {
    wert = JSON.parse(text);
  } catch {
    throw new Error('Die Datei ist kein gültiges JSON.');
  }
  if (!istFortschritt(wert)) throw new Error('Die Datei ist kein Export aus dem Python-Lernpfad.');
  return bereinige(wert);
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
