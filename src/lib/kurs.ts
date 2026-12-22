// Überblick über den ganzen Kurs für die Startseite: was jede Stufe bringt und wohin der Weg führt.
// Stufe 1 kommt aus dem Lehrplan; Stufe 2 steht dort noch nicht, darum ihre Blöcke hier.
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
  nutzen: [
    'Robot-Tests und Fehlermeldungen lesen und verstehen, was dahinter passiert',
    'Testdaten sauber ablegen, etwa die Konfiguration pro Umgebung',
    'Abläufe steuern, eigene Funktionen schreiben, Fehler abfangen',
  ],
  warum:
    'Robot Framework ist in Python gebaut. Unter jedem Testschritt läuft Python. Wer es lesen kann, versteht seine Tests wirklich und baut fehlende Schritte selbst.',
};

export const STUFE_2 = {
  titel: 'Stufe 2: Robot-Tests selbst schreiben',
  dauer: 'etwa 6 bis 8 Wochen, auf deinem eigenen Rechner',
  nutzen: [
    'Robot Framework einrichten, Tests starten, Log und Report lesen',
    'Browser-Tests mit stabilen Selektoren und der Browser Library',
    'Tests sauber aufbauen: eigene Keywords, Setup, Tags, Daten pro Umgebung',
    'eigene Keywords in Python schreiben',
  ],
  abschluss: 'Du schreibst einen echten Test für die Testsuite des Teams, von der ersten Zeile bis zum grünen Lauf.',
  bloecke: ['Robot zum Laufen bringen', 'Grundlagen und Struktur', 'Selektoren', 'Testdesign', 'Eigene Python-Libraries', 'Abschlussprojekt'],
};

export const ZIEL = 'verstehst du, wie Testautomatisierung funktioniert, schreibst eigene Robot-Tests und findest selbst heraus, warum einer rot ist.';

/** Blöcke von Stufe 1 aus dem Lehrplan. */
export const STUFE_1_BLOECKE = lehrplan.bloecke.filter((b) => b.stufe === 1);
