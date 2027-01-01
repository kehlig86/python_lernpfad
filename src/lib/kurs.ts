// Überblick über den ganzen Kurs für die Startseite: wohin der Weg führt und was die Etappen bringen.
// Etappen und Blöcke kommen aus dem Lehrplan, hier steht nur der Text dazu.

/** Ziel des Kurses, als Beispiel auf der Startseite: ein schlanker Robot-Test, wie er am Ende des Wegs steht. */
export const ZIELBILD = {
  datei: 'dein_erster_test.robot',
  test: 'Anmeldung zeigt Dashboard',
  schritte: [['Öffne Stage Client', '${ENV}'], ['Melde Benutzer An'], ['Dashboard Sollte Sichtbar Sein']] as string[][],
};

/** Teamziel: Ende des Pflichtwegs, in „Dein Weg“ nach Etappe 2 und auf der Karte „Pflichtteil geschafft“. */
export const TEAMZIEL = { titel: 'Pflichtteil geschafft', text: 'Du verstehst rote Tests, reparierst vorhandene und schreibst eigene Web-Tests.' };

/** Endziel nach der letzten Etappe: Der Weg hört nicht beim Teamziel auf, wer weitermacht, sieht wofür. */
export const ENDZIEL = {
  titel: 'Du gestaltest die Testsuite mit',
  text: 'Deine Tests laufen in der Pipeline des Teams. Fehlt ein Keyword, schreibst du es selbst in Python.',
};

/** Warum Etappe 1 mit Python beginnt, obwohl das Ziel Robot-Tests sind. */
export const WARUM_PYTHON =
  'Robot Framework ist in Python gebaut, unter jedem Testschritt läuft Python. Python kommt darum immer kurz bevor du es in einem Robot-Test brauchst, der erste Test schon im zweiten Block.';

/** Hinweis über den Blöcken einer Etappe im Lernpfad; nur, wo er etwas sagt. */
export const ETAPPEN_HINWEIS: Record<number, string> = {
  4: 'Läuft auf deinem eigenen Rechner: Du brauchst Python (getestet mit 3.14) und das Recht, Pakete zu installieren.',
  5: 'Der letzte Block läuft auf deinem eigenen Rechner, alles davor im Browser.',
};
