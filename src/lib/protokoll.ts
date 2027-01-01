// Fehlerprotokoll für den Pilot: bleibt im Browser (eigener Schlüssel, nicht im Lernstand) und geht nur mit der
// Exportdatei weiter, die Lernende selbst verschicken. Es wird nichts automatisch gesendet.
import type { Niveau } from './lektion';

type ProtokollArt = 'app' | 'python-laden' | 'fehlversuch';

export interface ProtokollEintrag {
  zeit: string;
  art: ProtokollArt;
  meldung: string;
  lektion?: string;
  schritt?: string;
  niveau?: Niveau;
  /** Fehlversuch in der Einstufung statt in einer Lektion. */
  einstufung?: true;
  /** Status der Ausführung: fehler, nicht_bestanden, timeout. */
  status?: string;
  /** Code des Fehlversuchs, gekürzt. */
  code?: string;
  /** Stacktrace eines App-Fehlers, gekürzt. */
  stapel?: string;
}

const SCHLUESSEL = 'python-lernpfad-vier:protokoll:v1';
export const MAX_EINTRAEGE = 200;
const MAX_CODE = 2000;
const MAX_MELDUNG = 500;
const MAX_STAPEL = 1500;
/** Gleiche Meldung innerhalb dieser Zeit nur einmal: Eine Schleife soll das Protokoll nicht fluten. */
const DOPPELT_MS = 10_000;

const ARTEN: ProtokollArt[] = ['app', 'python-laden', 'fehlversuch'];

function kuerze(text: string, max: number): string {
  return text.length > max ? `${text.slice(0, max)} …[gekürzt]` : text;
}

function bereinige(w: unknown): ProtokollEintrag | undefined {
  if (!w || typeof w !== 'object') return undefined;
  const e = w as Record<string, unknown>;
  if (typeof e.zeit !== 'string' || typeof e.meldung !== 'string' || !ARTEN.includes(e.art as ProtokollArt)) return undefined;
  const text = (k: string) => (typeof e[k] === 'string' ? { [k]: e[k] } : {});
  return {
    zeit: e.zeit,
    art: e.art as ProtokollArt,
    meldung: e.meldung,
    ...text('lektion'),
    ...text('schritt'),
    ...text('niveau'),
    ...text('status'),
    ...text('code'),
    ...text('stapel'),
    ...(e.einstufung === true && { einstufung: true as const }),
  };
}

export function ladeProtokoll(): ProtokollEintrag[] {
  try {
    const roh = JSON.parse(localStorage.getItem(SCHLUESSEL) ?? '[]');
    return Array.isArray(roh) ? roh.map(bereinige).filter((e): e is ProtokollEintrag => !!e).slice(-MAX_EINTRAEGE) : [];
  } catch {
    return [];
  }
}

function speichere(liste: ProtokollEintrag[]): void {
  try {
    localStorage.setItem(SCHLUESSEL, JSON.stringify(liste));
  } catch {
    // Speicher voll oder blockiert: mit der jüngeren Hälfte noch einmal, sonst aufgeben. Das Protokoll ist kein Lernstand.
    try {
      localStorage.setItem(SCHLUESSEL, JSON.stringify(liste.slice(-Math.floor(MAX_EINTRAEGE / 2))));
    } catch {
      // nichts zu tun
    }
  }
}

/** Neuer Eintrag ans Ende; ältere fallen ab MAX_EINTRAEGE heraus. */
export function protokolliere(eintrag: Omit<ProtokollEintrag, 'zeit'>, jetzt = new Date()): void {
  const neu: ProtokollEintrag = {
    ...eintrag,
    zeit: jetzt.toISOString(),
    meldung: kuerze(eintrag.meldung, MAX_MELDUNG),
    ...(eintrag.code !== undefined && { code: kuerze(eintrag.code, MAX_CODE) }),
    ...(eintrag.stapel !== undefined && { stapel: kuerze(eintrag.stapel, MAX_STAPEL) }),
  };
  const liste = ladeProtokoll();
  const letzter = liste.at(-1);
  if (
    letzter &&
    letzter.art === neu.art &&
    letzter.meldung === neu.meldung &&
    letzter.code === neu.code &&
    jetzt.getTime() - Date.parse(letzter.zeit) < DOPPELT_MS
  ) {
    return;
  }
  speichere([...liste, neu].slice(-MAX_EINTRAEGE));
}

/** Platz für den Lernstand: Nur die jüngsten Einträge bleiben. Der Lernstand ist wichtiger als das Protokoll. */
export function protokollKuerzen(behalten = 20): void {
  const liste = ladeProtokoll();
  if (liste.length > behalten) speichere(liste.slice(-behalten));
}

export function leereProtokoll(): void {
  try {
    localStorage.removeItem(SCHLUESSEL);
  } catch {
    // Speicher blockiert: nichts zu löschen.
  }
}

/** Harmloses Rauschen des Browsers oder des Editors, kein Fehler der App. */
export function istRauschen(meldung: string): boolean {
  return /ResizeObserver loop|^Canceled(: Canceled)?$/.test(meldung);
}
