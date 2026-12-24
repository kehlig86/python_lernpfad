// Überblick über den ganzen Kurs für die Startseite: was jede Stufe bringt und wohin der Weg führt.
// Die Blöcke beider Stufen kommen aus dem Lehrplan, hier steht nur der Text dazu.
import { lehrplan } from './lehrplan';

/** Ziel des Kurses, als Beispiel auf der Startseite: ein schlanker Robot-Test, wie er am Ende von Stufe 2 steht. */
export const ZIELBILD = {
  datei: 'dein_erster_test.robot',
  test: 'Anmeldung zeigt Dashboard',
  schritte: [['Öffne Stage Client', '${ENV}'], ['Melde Benutzer An'], ['Dashboard Sollte Sichtbar Sein']] as string[][],
};

export const STUFE_1 = {
  titel: 'Stufe 1: Python lesen und schreiben',
  dauer: 'etwa 12 Wochen bei drei Lektionen pro Woche',
  dauerKurz: 'etwa 12 Wochen',
  // Stufe 1 ist der Einstieg in Python. Robot Framework ist der Grund dafür, nicht der Inhalt.
  kurz: 'Python von Grund auf: Code lesen und schreiben, mit Daten arbeiten, eigene Funktionen bauen. Die Basis für Robot Framework.',
  nutzen: [
    'Python-Code lesen und Fehlermeldungen verstehen',
    'Mit Daten arbeiten: Listen, Dictionaries, Dateien und JSON',
    'Abläufe steuern, eigene Funktionen und Klassen schreiben, Fehler abfangen',
  ],
  warum:
    'Robot Framework ist in Python gebaut, unter jedem Testschritt läuft Python. Mit den Grundlagen aus Stufe 1 verstehst du, was in deinen Tests passiert, und hast die Basis für Stufe\u00a02.',
};

export const STUFE_2 = {
  titel: 'Stufe 2: Robot-Tests selbst schreiben',
  dauer: 'etwa 9 Wochen, auf deinem eigenen Rechner',
  kurz: 'Robot Framework einrichten, stabile Selektoren, eigene Keywords in Python.',
  nutzen: [
    'Robot Framework einrichten, Tests starten, Log und Report lesen',
    'Browser-Tests mit stabilen Selektoren und der Browser Library',
    'Tests sauber aufbauen: eigene Keywords, Setup, Tags, Daten pro Umgebung',
    'eigene Keywords in Python schreiben',
  ],
  abschluss: 'Du schreibst einen echten Test für die Testsuite des Teams, von der ersten Zeile bis zum grünen Lauf.',
  /** Was Lernende für Stufe 2 mitbringen, steht auf dem Lernpfad über den Blöcken. */
  voraussetzung: 'Läuft auf deinem eigenen Rechner: Du brauchst Python 3.10 oder neuer und das Recht, Pakete zu installieren.',
};

/** Am Ziel des Wegs, als letzter Punkt von „Dein Weg“. */
export const ZIEL = 'Ein echter Test für die Testsuite des Teams, von der ersten Zeile bis zum grünen Lauf.';

/** Blöcke von Stufe 1 aus dem Lehrplan. */
export const STUFE_1_BLOECKE = lehrplan.bloecke.filter((b) => b.stufe === 1);

/** Blöcke von Stufe 2 aus dem Lehrplan. */
export const STUFE_2_BLOECKE = lehrplan.bloecke.filter((b) => b.stufe === 2);
