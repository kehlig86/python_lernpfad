// Überblick über den ganzen Kurs für die Startseite: wohin der Weg führt und was die Etappen bringen.
// Etappen und Blöcke kommen aus dem Lehrplan, hier steht nur der Text dazu.

/** Ziel des Kurses, als Beispiel auf der Startseite: ein schlanker Robot-Test, wie er am Ende des Wegs steht. */
export const ZIELBILD = {
  datei: 'dein_erster_test.robot',
  test: 'Anmeldung zeigt Dashboard',
  schritte: [['Öffne Stage Client', '${ENV}'], ['Melde Benutzer An'], ['Dashboard Sollte Sichtbar Sein']] as string[][],
};

/** Am Ziel des Wegs, als letzter Punkt von „Dein Weg“. */
export const ZIEL = 'Ein echter Test für die Testsuite des Teams, von der ersten Zeile bis zum grünen Lauf.';

/** Geplante Lernzeit pro Woche, nur für das Rhythmus-Beispiel; der Umfang steht in Stunden (G-002). */
export const STUNDEN_PRO_WOCHE = 1;

/** Warum Etappe 1 mit Python beginnt, obwohl das Ziel Robot-Tests sind. */
export const WARUM_PYTHON =
  'Robot Framework ist in Python gebaut, unter jedem Testschritt läuft Python. Mit den ersten zwei Python-Blöcken liest du Testdaten und Fehlermeldungen, danach geht es direkt mit Robot-Tests weiter.';

/** Hinweis über den Blöcken einer Etappe im Lernpfad; nur, wo er etwas sagt. */
export const ETAPPEN_HINWEIS: Record<number, string> = {
  4: 'Läuft auf deinem eigenen Rechner: Du brauchst Python (getestet mit 3.14) und das Recht, Pakete zu installieren.',
};
