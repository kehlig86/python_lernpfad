// Fortschritt liegt nur im Browser (localStorage). Export/Import als JSON schützt vor gelöschten Browserdaten.
import { NIVEAUS, type Lektion, type Niveau } from './lektion';
import { ladeProtokoll, protokollKuerzen, type ProtokollEintrag } from './protokoll';

export interface SchrittStand {
  erledigt: boolean;
  versuche: number;
  code?: string;
  /** Robot-Aufgaben: zuletzt benutzte Kommandozeile. */
  befehl?: string;
  vorhersage?: string;
  vorhersageRichtig?: boolean;
  /** Musterlösung wurde mindestens einmal geladen. */
  loesungGeladen?: boolean;
  /** Beim ersten PASS war die Musterlösung schon geladen. */
  mitLoesung?: boolean;
  /** Anzahl aufgedeckter Tipps. */
  tippsGezeigt?: number;
  /** Aktive Zeit in diesem Schritt in Sekunden (Seite sichtbar, keine zwei Minuten Leerlauf). Für die Pilot-Auswertung. */
  aktivSek?: number;
  /** Erstmals aktive Zeit gemessen. */
  begonnenAm?: string;
  /** Erstmals erledigt. */
  erledigtAm?: string;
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

export type EinstufungsAntwort = 'richtig' | 'falsch' | 'offen';

/** Ein Durchgang der Einstufung, für die Pilot-Auswertung (Dauer, Hänger pro Aufgabe). */
export interface EinstufungsLauf {
  begonnenAm: string;
  /** Aktive Zeit gesamt in Sekunden. */
  aktivSek: number;
  /** Pro bearbeiteter Aufgabe (Schlüssel "<lektions-id>#<schritt>"): Antwort und aktive Sekunden. */
  aufgaben: Record<string, { antwort: EinstufungsAntwort; sek: number }>;
  ende: 'uebernommen' | 'verworfen' | 'abgebrochen';
}

/** Wie jemand eingestiegen ist: mit der Einführung, direkt mit Lektion 1, über die Einstufung oder mit selbst gewähltem Niveau. */
export type Startweg = 'einfuehrung' | 'lektion-1' | 'einstufung' | 'niveau';
const STARTWEGE: Startweg[] = ['einfuehrung', 'lektion-1', 'einstufung', 'niveau'];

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
  /** Die letzten Durchgänge der Einstufung, auch abgebrochene. */
  einstufungsLaeufe?: EinstufungsLauf[];
  /** Der erste gewählte Einstieg, für die Pilot-Auswertung. */
  startweg?: Startweg;
  karten?: Record<string, KartenStand>;
  /** Zuletzt geöffnete Lektion, für "Weiter, wo du warst". */
  zuletzt?: string;
  /** Zeitpunkt des letzten Exports; steuert die Erinnerung zum Sichern. */
  gesichertAm?: string;
  geaendertAm: string;
}

// Das ":v1" im Schlüssel ist historisch und bleibt: Ein neuer Schlüssel würde gespeicherten Fortschritt verlieren.
// Die Formatversion steht im Feld `version` (aktuell 2), Umstellungen erledigt migriere().
export const SCHLUESSEL = 'python-lernpfad:fortschritt:v1';

export function leererFortschritt(): Fortschritt {
  return { version: 2, lektionen: {}, geaendertAm: new Date().toISOString() };
}

const istObjekt = (w: unknown): w is Record<string, unknown> => !!w && typeof w === 'object' && !Array.isArray(w);

function istFortschritt(wert: unknown): wert is Fortschritt {
  if (!istObjekt(wert)) return false;
  const f = wert as Partial<Fortschritt>;
  // Ein Array als lektionen ist kein Export dieser App: Angenommen würde es den Fortschritt durch einen leeren ersetzen.
  return (f.version === 1 || f.version === 2) && istObjekt(f.lektionen);
}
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
    ...(typeof w.befehl === 'string' && { befehl: w.befehl }),
    ...(typeof w.vorhersage === 'string' && { vorhersage: w.vorhersage }),
    ...(typeof w.vorhersageRichtig === 'boolean' && { vorhersageRichtig: w.vorhersageRichtig }),
    ...(w.loesungGeladen === true && { loesungGeladen: true }),
    ...(w.mitLoesung === true && { mitLoesung: true }),
    ...(typeof w.tippsGezeigt === 'number' && { tippsGezeigt: alsZahl(w.tippsGezeigt, 0) }),
    ...(typeof w.aktivSek === 'number' && { aktivSek: alsZahl(w.aktivSek, 0) }),
    ...(alsDatum(w.begonnenAm) && { begonnenAm: alsDatum(w.begonnenAm) }),
    ...(alsDatum(w.erledigtAm) && { erledigtAm: alsDatum(w.erledigtAm) }),
  };
}

export const MAX_EINSTUFUNGS_LAEUFE = 10;
const ANTWORTEN: EinstufungsAntwort[] = ['richtig', 'falsch', 'offen'];
const ENDEN: EinstufungsLauf['ende'][] = ['uebernommen', 'verworfen', 'abgebrochen'];

function bereinigeLauf(w: unknown): EinstufungsLauf | undefined {
  if (!istObjekt(w) || !alsDatum(w.begonnenAm) || !ENDEN.includes(w.ende as EinstufungsLauf['ende'])) return undefined;
  const aufgaben: EinstufungsLauf['aufgaben'] = {};
  for (const [k, a] of Object.entries(istObjekt(w.aufgaben) ? w.aufgaben : {})) {
    if (istObjekt(a) && ANTWORTEN.includes(a.antwort as EinstufungsAntwort)) {
      aufgaben[k] = { antwort: a.antwort as EinstufungsAntwort, sek: alsZahl(a.sek, 0) };
    }
  }
  return { begonnenAm: w.begonnenAm as string, aktivSek: alsZahl(w.aktivSek, 0), aufgaben, ende: w.ende as EinstufungsLauf['ende'] };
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
  const laeufe = (Array.isArray(f.einstufungsLaeufe) ? f.einstufungsLaeufe : [])
    .map(bereinigeLauf)
    .filter((l): l is EinstufungsLauf => !!l)
    .slice(-MAX_EINSTUFUNGS_LAEUFE);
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
    ...(laeufe.length && { einstufungsLaeufe: laeufe }),
    ...(STARTWEGE.includes(f.startweg as Startweg) && { startweg: f.startweg }),
    ...(Object.keys(karten).length && { karten }),
    ...(alsText(f.zuletzt) && { zuletzt: alsText(f.zuletzt) }),
    ...(alsDatum(f.gesichertAm) && { gesichertAm: alsDatum(f.gesichertAm) }),
    geaendertAm: alsText(f.geaendertAm) ?? new Date().toISOString(),
  };
}

/** Hier landet ein gespeicherter Stand, den die App nicht lesen konnte, statt beim nächsten Speichern verloren zu gehen. */
const SCHLUESSEL_DEFEKT = 'python-lernpfad:fortschritt:defekt';

export function ladeFortschritt(): Fortschritt {
  let roh: string | null = null;
  try {
    roh = localStorage.getItem(SCHLUESSEL);
    if (!roh) return leererFortschritt();
    const wert = JSON.parse(roh);
    if (istFortschritt(wert)) return bereinige(wert);
  } catch {
    // Unlesbar: unten sichern.
  }
  if (roh) sichereDefektenStand(roh);
  return leererFortschritt();
}

function sichereDefektenStand(roh: string): void {
  try {
    // Eine ältere Kopie bleibt: Sie ist näher am letzten guten Stand.
    if (!localStorage.getItem(SCHLUESSEL_DEFEKT)) localStorage.setItem(SCHLUESSEL_DEFEKT, roh);
  } catch {
    // Speicher blockiert oder voll: Dann fehlt nur die Kopie.
  }
}

/** Kopie eines unlesbaren Stands, solange sie nicht verworfen ist. */
export function defekterStand(): string | null {
  try {
    return localStorage.getItem(SCHLUESSEL_DEFEKT);
  } catch {
    return null;
  }
}

export function verwirfDefektenStand(): void {
  try {
    localStorage.removeItem(SCHLUESSEL_DEFEKT);
  } catch {
    // Speicher blockiert: nichts zu verwerfen.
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

/**
 * Liefert false, wenn der Browser-Speicher blockiert ist (z. B. strenge Datenschutz-Einstellungen).
 * Ist er nur voll, macht das Fehlerprotokoll Platz: Der Lernstand geht vor.
 */
export function speichereFortschritt(fortschritt: Fortschritt): boolean {
  const text = JSON.stringify(fortschritt);
  try {
    localStorage.setItem(SCHLUESSEL, text);
    return true;
  } catch {
    try {
      protokollKuerzen();
      localStorage.setItem(SCHLUESSEL, text);
      return true;
    } catch {
      return false;
    }
  }
}

export interface Umgebung {
  /** Ausgelieferter Stand der App (Commit), aus dem meta-Tag lernpfad-version. */
  version: string;
  browser: string;
  fenster: string;
}

/**
 * Inhalt der Exportdatei: Lernstand plus Fehlerprotokoll und Umgebung für die Pilot-Auswertung.
 * Beim Import zählt nur der Lernstand; Protokoll und Umgebung bleiben auf dem Gerät, auf dem sie entstanden.
 */
export function exportDaten(fortschritt: Fortschritt, protokoll: ProtokollEintrag[], umgebung: Umgebung) {
  return { ...fortschritt, protokoll, umgebung };
}

function aktuelleUmgebung(): Umgebung {
  return {
    version: document.querySelector('meta[name="lernpfad-version"]')?.getAttribute('content') ?? 'unbekannt',
    browser: navigator.userAgent,
    fenster: `${window.innerWidth}x${window.innerHeight}`,
  };
}

/** Sicherung: nur der Lernstand, zum Wiederherstellen oder für ein anderes Gerät. */
export function exportiereSicherung(fortschritt: Fortschritt): void {
  herunterladen(JSON.stringify(fortschritt, null, 2), 'sicherung');
}

/**
 * Für die Auswertung: Lernstand plus Fehlerprotokoll (mit Code aus Fehlversuchen) und Browserangaben.
 * Lässt sich ebenso importieren; der Dateiname bleibt der bisherige, die Pilot-Auswertung erkennt ihn.
 */
export function exportiereFuerAuswertung(fortschritt: Fortschritt): void {
  const daten = exportDaten(fortschritt, ladeProtokoll(), aktuelleUmgebung());
  herunterladen(JSON.stringify(daten, null, 2), 'fortschritt');
}

/** Die Kopie eines unlesbaren Stands unverändert herunterladen, damit sich der alte Fortschritt retten lässt. */
export function exportiereDefektenStand(roh: string): void {
  herunterladen(roh, 'defekter-stand');
}

function herunterladen(text: string, art: string): void {
  const datum = new Date().toISOString().slice(0, 10);
  const blob = new Blob([text], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `python-lernpfad-${art}-${datum}.json`;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/**
 * Erster Besuch: noch keinen Weg gewählt, keine Lektion begonnen, nicht eingestuft.
 * Dann zeigt die Startseite den Einstieg statt „Weiter“. Wer einmal gewählt hat, sieht „Wo fängst du an?“ nicht wieder.
 */
export function istNeu(f: Fortschritt): boolean {
  return Object.keys(f.lektionen).length === 0 && !f.eingestuftAm && !f.startweg;
}

// Safari löscht Website-Daten nach sieben Tagen Nutzung ohne Besuch der Seite. Eine Woche ist deshalb die Grenze.
const SICHERN_NACH_TAGEN = 7;

/**
 * Erinnerung zum Sichern: Es gibt eine abgeschlossene Lektion, und sie steckt in keinem Export,
 * oder der letzte Export ist mindestens eine Woche alt und seitdem hat sich etwas geändert.
 * Erst ab der ersten abgeschlossenen Lektion, damit die Erinnerung nicht schon im ersten Schritt stört (F131).
 */
export function sicherungFaellig(f: Fortschritt, jetzt = new Date()): boolean {
  const etwasGeschafft = Object.values(f.lektionen).some((l) => !!l.abgeschlossenAm);
  if (!etwasGeschafft) return false;
  if (!f.gesichertAm) return true;
  const gesichert = Date.parse(f.gesichertAm);
  if (Number.isNaN(gesichert)) return true;
  const alt = jetzt.getTime() - gesichert >= SICHERN_NACH_TAGEN * 24 * 60 * 60 * 1000;
  return alt && Date.parse(f.geaendertAm) > gesichert;
}

/**
 * Stand, den ein anderer Tab gespeichert hat (storage-Ereignis, F36). Unlesbares wird ignoriert: Der eigene Stand bleibt.
 * null als Wert heißt, der andere Tab hat zurückgesetzt.
 */
export function standAusAnderemTab(roh: string | null): Fortschritt | null {
  if (roh === null) return leererFortschritt();
  try {
    const wert = JSON.parse(roh);
    return istFortschritt(wert) ? bereinige(wert) : null;
  } catch {
    return null;
  }
}

export type SpeicherSchutz = 'dauerhaft' | 'fluechtig' | 'unbekannt';

/**
 * Bittet den Browser, den Speicher nicht von selbst zu löschen (F42). Safari löscht sonst nach 7 Tagen ohne Besuch;
 * Chrome gewährt es meist still, Safari oft nur für Apps vom Home-Bildschirm.
 */
export async function speicherDauerhaft(storage: StorageManager | undefined = globalThis.navigator?.storage): Promise<SpeicherSchutz> {
  if (!storage?.persist || !storage.persisted) return 'unbekannt';
  try {
    if (await storage.persisted()) return 'dauerhaft';
    return (await storage.persist()) ? 'dauerhaft' : 'fluechtig';
  } catch {
    return 'unbekannt';
  }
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
