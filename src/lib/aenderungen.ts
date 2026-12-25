/**
 * Änderungsnotiz für Teilnehmende (O9): was sich für sie spürbar geändert hat, neueste zuerst.
 * Wiederkehrende sehen auf der Startseite die Einträge seit ihrem letzten Besuch, bis sie „Gelesen“ klicken.
 * Ein Eintrag pro Release-Tag, höchstens fünf kurze Punkte; interne Umbauten gehören nicht hierher.
 */
export interface Aenderung {
  /** JJJJ-MM-TT */
  datum: string;
  punkte: string[];
}

const AENDERUNGEN: Aenderung[] = [
  {
    datum: '2026-12-25',
    punkte: [
      'Stufe 2 läuft komplett im Browser, mit Übungen zu Web-Tests an Übungsseiten.',
      'Glossar oben rechts: Fachbegriffe kurz nachschlagen, mit Sprung in die passende Lektion.',
      'Jede Ansicht hat einen eigenen Link, und Browser-Zurück bleibt in der App.',
      'Unter „Fortschritt“ gibt es jetzt „Sicherung exportieren“ und „Für die Auswertung exportieren“. Mehrere Tabs gleichen sich ab.',
      '„Dein Weg“ zeigt den Gesamtfortschritt und empfiehlt Wiederholungen.',
    ],
  },
];

const SCHLUESSEL = 'python-lernpfad:aenderungen-gesehen';

/**
 * Einträge seit dem letzten Besuch. Wer „Gelesen“ geklickt hat, sieht nur Neueres. Wer es noch nie geklickt hat,
 * sieht, was nach seinem letzten gespeicherten Lernstand dazukam (`seit`, ein ISO-Datum).
 */
export function neueAenderungen(gesehen: string | null, seit: string | undefined, liste: Aenderung[] = AENDERUNGEN): Aenderung[] {
  const grenze = gesehen ?? (seit ? seit.slice(0, 10) : null);
  if (!grenze) return [];
  return liste.filter((a) => a.datum > grenze);
}

export function aenderungenGesehen(): string | null {
  try {
    return localStorage.getItem(SCHLUESSEL);
  } catch {
    return null;
  }
}

/** Merkt sich den neuesten Eintrag als gelesen. Eigener Schlüssel: zählt nicht als Lernstand und nicht als „ungesichert“. */
export function aenderungenAlsGelesen(liste: Aenderung[] = AENDERUNGEN): void {
  try {
    if (liste[0]) localStorage.setItem(SCHLUESSEL, liste[0].datum);
  } catch {
    // Speicher blockiert: Dann erscheint die Notiz beim nächsten Besuch wieder.
  }
}
