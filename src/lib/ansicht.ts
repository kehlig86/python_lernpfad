// Ansichts-Vorlieben, getrennt vom Lernfortschritt: Sie wandern nicht in den Export und überleben ein Zurücksetzen.

const SCHLUESSEL = 'python-lernpfad:ansicht:v1';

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
