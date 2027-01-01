// Ansichts-Vorlieben, getrennt vom Lernfortschritt: Sie wandern nicht in den Export und überleben ein Zurücksetzen.

const SCHLUESSEL = 'python-lernpfad-vier:ansicht:v1';

interface Ansicht {
  /** Seitenleiste in Lektionen auf breiten Bildschirmen eingeklappt. */
  seiteEingeklappt?: boolean;
}

function lese(): Ansicht {
  try {
    const wert: unknown = JSON.parse(localStorage.getItem(SCHLUESSEL) ?? '{}');
    return typeof wert === 'object' && wert !== null ? (wert as Ansicht) : {};
  } catch {
    return {};
  }
}

export function seiteEingeklapptGemerkt(): boolean {
  return lese().seiteEingeklappt === true;
}

export function merkeSeiteEingeklappt(eingeklappt: boolean): void {
  try {
    localStorage.setItem(SCHLUESSEL, JSON.stringify({ ...lese(), seiteEingeklappt: eingeklappt }));
  } catch {
    // Speicher blockiert: gilt dann nur bis zum Neuladen.
  }
}

/** Schmale Bildschirme (Handy): Seitenleiste steht über der Aufgabe und ist anfangs eingeklappt. */
const SCHMAL = '(max-width: 820px)';

export function istSchmal(): boolean {
  return typeof window.matchMedia === 'function' && window.matchMedia(SCHMAL).matches;
}

/** Meldet Wechsel zwischen schmal und breit (Tablet drehen, Fenster ziehen). Liefert die Abmeldung. */
export function beobachteSchmal(rueckruf: (schmal: boolean) => void): () => void {
  if (typeof window.matchMedia !== 'function') return () => {};
  const abfrage = window.matchMedia(SCHMAL);
  const wechsel = () => rueckruf(abfrage.matches);
  abfrage.addEventListener('change', wechsel);
  return () => abfrage.removeEventListener('change', wechsel);
}

/** Betriebssystem für Befehle auf dem eigenen Rechner (UX-20): einmal gewählt, gilt es in allen Lektionen. */
export type Betriebssystem = 'windows' | 'unix';
const OS_SCHLUESSEL = 'python-lernpfad-vier:betriebssystem';
const osHoerer = new Set<() => void>();

export function betriebssystem(): Betriebssystem {
  try {
    return localStorage.getItem(OS_SCHLUESSEL) === 'unix' ? 'unix' : 'windows';
  } catch {
    return 'windows';
  }
}

export function setzeBetriebssystem(os: Betriebssystem): void {
  try {
    localStorage.setItem(OS_SCHLUESSEL, os);
  } catch {
    /* ohne Speicher gilt die Wahl bis zum Neuladen nicht: dann eben wieder Windows */
  }
  osHoerer.forEach((h) => h());
}

export function beobachteBetriebssystem(hoerer: () => void): () => void {
  osHoerer.add(hoerer);
  return () => osHoerer.delete(hoerer);
}

/**
 * Hinweise beim ersten Kontakt (UX-28): einmal gezeigt, wo ein Bedienelement zum ersten Mal auftaucht, danach nie
 * wieder. Gemerkt pro Browser, getrennt vom Lernfortschritt.
 */
const HINWEISE_SCHLUESSEL = 'python-lernpfad-vier:hinweise-gesehen';
const hinweisHoerer = new Set<() => void>();
let hinweiseCache: string | null = null;

function hinweiseRoh(): string {
  if (hinweiseCache === null) {
    try {
      hinweiseCache = localStorage.getItem(HINWEISE_SCHLUESSEL) ?? '';
    } catch {
      hinweiseCache = '';
    }
  }
  return hinweiseCache;
}

export function hinweisGesehen(id: string): boolean {
  return hinweiseRoh().split(',').includes(id);
}

export function merkeHinweis(id: string): void {
  if (hinweisGesehen(id)) return;
  hinweiseCache = [hinweiseRoh(), id].filter(Boolean).join(',');
  try {
    localStorage.setItem(HINWEISE_SCHLUESSEL, hinweiseCache);
  } catch {
    /* ohne Speicher gilt es bis zum Neuladen */
  }
  hinweisHoerer.forEach((h) => h());
}

export function beobachteHinweise(hoerer: () => void): () => void {
  hinweisHoerer.add(hoerer);
  return () => hinweisHoerer.delete(hoerer);
}

export const hinweiseStand = (): string => hinweiseRoh();
