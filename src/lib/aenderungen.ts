/**
 * Änderungsnotiz für Teilnehmende (O9): was sich für sie spürbar geändert hat, neueste zuerst.
 * Wiederkehrende sehen auf der Startseite die Einträge seit ihrem letzten Besuch, bis sie „Gelesen“ klicken.
 * Ein Eintrag pro Release-Tag, höchstens drei Punkte mit je einem kurzen Satz (bis 60 Zeichen): Die Notiz soll man
 * mit einem Blick erfassen (F95). Interne Umbauten gehören nicht hierher.
 */
export interface Aenderung {
  /** JJJJ-MM-TT */
  datum: string;
  punkte: string[];
}

const AENDERUNGEN: Aenderung[] = [
  {
    datum: '2027-01-01',
    punkte: [
      'Nach dem Pflichtteil führt die Vertiefung zu einem Endziel.',
      'Jede Etappe zeigt gleich, was sie dir bringt.',
    ],
  },
  {
    datum: '2026-12-31',
    punkte: [
      'Neue Reihenfolge: Python kommt, kurz bevor du es brauchst.',
      'Pflicht sind Etappe 1 und 2, beide komplett im Browser.',
      'Dein Lernstand bleibt, erledigte Lektionen zählen weiter.',
    ],
  },
  {
    datum: '2026-12-27',
    punkte: [
      'Robot-Konsole und Log lassen sich besser lesen.',
      'Code im Text zeigt jetzt jedes Leerzeichen.',
      'Code auf dem Handy wird umbrochen statt abgeschnitten.',
    ],
  },
  {
    datum: '2026-12-26',
    punkte: [
      'Der Lernpfad ist jetzt in Etappen gegliedert.',
      'Etappe 1: die Grundlagen für alle, mit Robot-Tests.',
      'Nach jedem Block siehst du, was du jetzt kannst.',
    ],
  },
  {
    datum: '2026-12-25',
    punkte: [
      'Robot Framework läuft komplett im Browser.',
      'Glossar oben rechts für Fachbegriffe.',
      '„Dein Weg“ zeigt deinen Gesamtfortschritt.',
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
