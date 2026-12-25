// Überblick über den ganzen Kurs für die Startseite: was jede Stufe bringt und wohin der Weg führt.
// Die Blöcke beider Stufen kommen aus dem Lehrplan, hier steht nur der Text dazu.
import { lehrplan } from './lehrplan';

/** Ziel des Kurses, als Beispiel auf der Startseite: ein schlanker Robot-Test, wie er am Ende des Wegs steht. */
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
  titel: 'Stufe 2: Robot Framework im Browser',
  dauer: 'etwa 10 Wochen, komplett im Browser',
  kurz: 'Robot Framework von Grund auf, ohne Installation: Tests schreiben und lesen, Variablen, eigene Keywords, Libraries in Python.',
  nutzen: [
    'Tests schreiben, starten und das Ergebnis lesen',
    'Variablen, Listen und Daten pro Umgebung',
    'Eigene Keywords, Resource-Dateien, Setup, Tags und datengetriebene Tests',
    'Eigene Keywords in Python schreiben und Web-Tests verstehen',
  ],
  abschluss: 'Zum Abschluss erweiterst du im Browser eine Web-Testsuite für einen Übungs-Shop: eigene Keywords, Setup, Tags, stabile Selektoren, Warten statt Schlafen.',
  /** Was Lernende für Stufe 2 mitbringen, steht auf dem Lernpfad über den Blöcken. */
  voraussetzung: 'Läuft komplett im Browser, wie Stufe 1. Installieren musst du nichts.',
};

export const STUFE_3 = {
  titel: 'Stufe 3: Lokal und im Team',
  dauer: 'etwa 4 Wochen, auf deinem eigenen Rechner',
  kurz: 'Robot Framework auf dem eigenen Rechner: einrichten, VS Code, der erste lokale Lauf, Browser Library, pytest, Pipeline und ein echter Test für das Team.',
  nutzen: [
    'Robot Framework, VS Code und die Browser Library auf dem eigenen Rechner einrichten',
    'Tests im Terminal starten und Log und Report lesen',
    'Eigene Libraries mit pytest testen und Tests in die Pipeline bringen',
  ],
  abschluss: 'Du schreibst einen echten Test für die Testsuite des Teams, von der ersten Zeile bis zum grünen Lauf.',
  voraussetzung: 'Läuft auf deinem eigenen Rechner: Du brauchst Python 3.10 oder neuer und das Recht, Pakete zu installieren.',
};

/** Am Ziel des Wegs, als letzter Punkt von „Dein Weg“. */
/** Gesamtdauer der drei Stufen, Summe der Angaben oben bei drei Lektionen pro Woche. */
export const GESAMT_DAUER = 'etwa 26 Wochen bei drei Lektionen pro Woche';

export const ZIEL = 'Ein echter Test für die Testsuite des Teams, von der ersten Zeile bis zum grünen Lauf.';

/** Blöcke von Stufe 1 aus dem Lehrplan. */
export const STUFE_1_BLOECKE = lehrplan.bloecke.filter((b) => b.stufe === 1);

/** Blöcke von Stufe 2 aus dem Lehrplan. */
export const STUFE_2_BLOECKE = lehrplan.bloecke.filter((b) => b.stufe === 2);

/** Blöcke von Stufe 3 aus dem Lehrplan. */
export const STUFE_3_BLOECKE = lehrplan.bloecke.filter((b) => b.stufe === 3);
