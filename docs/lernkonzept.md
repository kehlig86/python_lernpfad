# Lernkonzept

Wie die App Lernende führt: Niveaus, Einstufung, Wiederholung und Startseite. Wie man Lektionen dafür schreibt, steht in [lektionen-schreiben.md](lektionen-schreiben.md).

## Ein Grundtext, Hilfen pro Niveau

Jede Lektion hat einen Text für alle. Das Niveau steuert Zusatzschritte, Startcode, Tipps und den Hintergrund; es gibt keine drei Textfassungen pro Lektion.

## Niveaus

Einstieg ergänzt einzelne Werte in fertigem Code. Ab Basis wird selbst geschrieben. Je höher das Niveau, desto weniger Lesen und desto mehr Schreiben.

| | Einstieg | Basis | Sicher |
| --- | --- | --- | --- |
| Für wen | „Ich fange gerade an.“ | „Ich kenne die Grundbegriffe.“ | „Ich lese Python und will es anwenden.“ |
| Erklärung | ausführlich, mit Aufwärm-Schritt | kurz | kompakt, „Warum“ aufgeklappt |
| Vorhersagen | 2 | 1 | 0–1 |
| Schreibaufgabe | 1, Gerüst mit Lücken: einzelne Werte in `___` ergänzen | 1, Gerüst mit Kommentaren: ganze Zeilen selbst schreiben | 2, frei: normal + Herausforderung mit Sonderfällen |
| Startcode | `start-einstieg`, sonst `start` | `start` | `start-sicher`, sonst `start` |
| Tipps | sofort | nach 1 Fehlversuch | nach 2 Fehlversuchen |

- Musterlösung: erst nach 2 Fehlversuchen und wenn alle Tipps aufgedeckt sind.
- Welches Niveau gilt: für diese Lektion gewählt (Seitenleiste) > Einstufung > allgemein gewählt (Einstufungsseite oder „Ändern“ auf der Startseite) > Einstieg.
- Nach jeder Lektion schlägt die App ein anderes Niveau vor, wenn alles glatt lief oder öfter die Musterlösung nötig war.
- Beim Wechsel des Niveaus folgt unveränderter Startcode dem neuen Niveau, eigener Code bleibt. Zusatzschritte (mit `niveau=…`) sperren nachfolgende Schritte nicht; in der Schrittliste heißen sie „freiwillig“. Schritte hinter einem offenen Pflichtschritt heißen „noch offen“ (nicht „gesperrt“); ein Klick darauf sagt „Schließe zuerst Schritt N ab.“ (G-022). Der Knopf vor einer leeren Vorhersage heißt „Tippe zuerst deine Vorhersage“ und hat vollen Kontrast mit gestricheltem Rand (G-025).
- Eine falsche Vorhersage ist kein Testergebnis: Sie zeigt „DANEBEN“ in Orange statt FAIL, in der Schrittliste „erledigt, daneben“ (F136). Fehlermeldungen nennen die Zeile vorn, bei Tippfehlern im Namen auch Pythons Vorschlag („Meintest du `print`?“, F133).

## Einstufung (Stufe 0)

Der Test setzt sich aus den Einstufungsaufgaben der Lektionen zusammen (Abschnitte mit `zweck=einstufung`), in Lernreihenfolge (Etappen, siehe unten). Er deckt Stufe 1 und 2 ab, aber nicht am Stück: Die Blöcke bauen aufeinander auf, der erste Block, der nicht sitzt, ist der Start, und alles danach ist für diese Person erst einmal egal.

- **Teil 1:** die Blöcke aus `einstufung_teil_1` im Lehrplan („Wie Python tickt“ und „Datenstrukturen“) am Stück, etwa 30 Minuten. Das ist die Einstufung, die die Startseite anbietet.
- **Block-Checks:** Jeder weitere Block ist ein eigener Abschnitt (6 bis 10 Aufgaben, 10 bis 20 Minuten), in der Reihenfolge des Lehrplans über die Stufen hinweg: nach Teil 1 kommt „Erste Tests“ (Robot Framework), danach Etappe 2. Angeboten wird er an zwei Stellen: im Ergebnis eines Abschnitts, wenn dessen letzter Block sitzt („Übernehmen und weiterprüfen“, ohne Startseite direkt in die erste Aufgabe), und im Lernpfad am Block, der an der Reihe ist, solange er weder geprüft noch angefangen ist („Kennst du das schon?“). Im Text heißt er „Block-Check: „Titel““.
- **Stufe 2:** Jeder Block ist ein Block-Check mit den Einstufungsaufgaben seiner Lektionen (1 bis 2 pro Lektion, Robot-Code, auch mit Beilagen, Kommandozeile und `.py`-Datei). Angeboten wird er wie in Stufe 1. „Neu für dich“ startet im geprüften Block, nie davor: Der empfohlene Start berücksichtigt nur Lektionen ab diesem Block in der Lernreihenfolge. Danach können auch Python-Blöcke folgen, etwa nach „Variablen und Daten“ die Blöcke von Etappe 3. Robot Framework lädt zu Beginn des Checks. Stufe 2 hat Niveaus wie Stufe 1; Stufe 3 läuft ohne Niveau und ohne Einstufung.
- **Sitzt:** Ein Block sitzt, wenn mindestens die Hälfte seiner regulären Lektionen teilweise bekannt oder sicher ist. Ob ein Block geprüft ist, steht im gespeicherten Ergebnis pro Konzept; ein eigenes Feld gibt es nicht. Ergebnisse bleiben pro Abschnitt gespeichert, Unterbrechen kostet höchstens den laufenden Block. Bevor Kopfzeile oder Neuladen ihn verwerfen, fragt die App nach.
- **Ergebnis eines Block-Checks:** was der Block spart („3 Lektionen überspringbar, etwa 1 Stunde 20 Minuten gespart“), der empfohlene Start aus allen bisherigen Ergebnissen, die Lektionen des Blocks. Das Standard-Niveau ändert ein Block-Check nicht.

- **Ablauf:** keine Tipps, keine Musterlösung. Bei Vorhersagen zählt die erste, Codeaufgaben haben 2 Versuche. „Weiß ich nicht“ und „Einstufung beenden“ gehen jederzeit. Fehlschläge erscheinen neutral („NOTIERT“, „NOCH NICHT“), nicht als rotes FAIL. In den ersten drei Aufgaben steht, dass Überspringen in Ordnung ist.
- **Abbruch-Angebot:** Waren die ersten drei Themen ohne einen Treffer, bietet die Einstufung beim nächsten Themenwechsel an, aufzuhören und mit Lektion 1 zu starten. In einem Block-Check kommt das Angebot schon nach zwei Themen: Dann ist dieser Block der Start.
- **Dauer-Schätzung:** Vorhersage etwa 1 Minute, Codeaufgabe etwa 2,5 Minuten.
- **Bewertung pro Lektion:** alle Aufgaben richtig und mindestens zwei = Sicher (überspringbar), mindestens die Hälfte = Basis, sonst Einstieg. Das Ergebnis gilt für jedes Konzept, das die Lektion einführt (`fortschritt.einstufung`), und wird erst mit dem Übernehmen gespeichert. „Übernehmen und starten“ öffnet den empfohlenen Start, „Übernehmen, zum Lernpfad“ führt zum Lernpfad.
- **Standard-Niveau** (bis 28.12. „allgemeines Niveau“): gilt für alles, was die Einstufung nicht abdeckt (Mini-Projekte, spätere Blöcke, Robot Framework ohne Block-Check). Ungeprüftes läuft auf Einstieg (Beschluss 27.12.2026, F129): Teil 1 hebt das Standard-Niveau nie an; steht es höher, schlägt ein vorausgewähltes Häkchen vor, es auf Einstieg zurückzusetzen. Wer mehr will, stellt es selbst um oder macht den Block-Check. In der Lektion heißt die Auswahl „Niveau“, jede Option mit Kurzbeschreibung („Einstieg: Lücken füllen, viel Hilfe“); darunter steht, was ohne eigene Wahl gilt („Gilt nur für diese Lektion. Dein Standard ist Einstieg.“ oder „Empfohlen für dich: Basis.“, G-023).
- **Überspringbar:** Sitzen alle Konzepte einer Lektion, zeigt der Lernpfad sie als „überspringbar“. Ein Mini-Projekt ist überspringbar, wenn jede reguläre Lektion seines Blocks es ist; das Ergebnis bietet es dann als freiwillige Praxisprobe an. Abgehakt wird nichts.
- **Freischaltung:** Die Einstufung erscheint, sobald alle regulären Lektionen aus Block 1 und 2 vorhanden sind (Mini-Projekte zählen nicht). Vorher lässt sie sich über `?vorschau=einstufung` ausprobieren.

## Wiederholung

Jede Lektion bringt Wiederholungskarten mit: kurzer Code, Lernende sagen die Ausgabe voraus.

- Nach dem Abschluss einer Lektion werden ihre Karten angelegt, ab morgen fällig. Lief die Lektion holprig (Musterlösung oder falsche Vorhersage), sind sie sofort fällig.
- Richtig beantwortete Karten kommen nach 1, 3, 7, 14 und 30 Tagen wieder (Leitner), falsche am nächsten Tag.
- Fällige Karten zeigen die Startseite und der Beginn jeder neuen Lektion.

## Etappen

Der Lernpfad ist in vier Etappen gegliedert; die Reihenfolge der Blöcke im Lehrplan ist die Lernreihenfolge (Konzept 26.12.2026). Etappe 1 und 2 sind der gemeinsame Pflichtweg für alle im Team, Etappe 3 und 4 Vertiefung (Beschluss 28.12.2026 nach dem Gutachten, ersetzt „Mindeststandard legt das Team fest“ vom 27.12.). Etappe 1 „Grundlagen“: „Wie Python tickt“ und „Datenstrukturen“, dann „Erste Tests“ mit Robot Framework bis zum Lesen von Log und Report und zur Lektion „Fehler beschreiben“ (werkzeugneutral: Titel, Schritte, erwartet gegen tatsächlich, Umgebung und Version, Anhang; G-007). Ziel: verstehen, wo ein Test bricht, einfache Fehler selbst reparieren und andere melden. Etappe 2 „Tests schreiben“ beginnt mit „Web-Grundlagen“ (Browser Library lesen, DevTools, stabile Selektoren, Mini-Projekt „Selektoren im Testshop“; G-006), danach „Ablaufsteuerung“ (mit „Eingebaute Helfer“ statt Comprehensions), „Funktionen und Module“, die Robot-Blöcke „Variablen und Daten“, „Eigene Keywords und Struktur“, „Ablauf und Organisation“ (das Mini-Projekt wiederholt das Melden eines Fehlers) und „Web-Tests: Warten und Abschluss“. Vertiefung: Etappe 3 „Libraries in Python“ (Fehler und Dateien, Klassen, Brücke, eigene Libraries), Etappe 4 „Lokal und im Team“ (Stufe 3).

- Seit dem neuen Lehrplan (G-010, vor dem Pilot) gibt es keine Stufen- und Blocknummern mehr: Lektionen und Blöcke haben sprechende IDs (`dictionaries`, `erste-tests`), jeder Block ein Fach. Sichtbar sind nur Etappen und Blöcke, am Block ein Etikett „Python“, „Robot Framework“ oder „Lokal“. Fortschritt aus der Zeit davor wird nicht übernommen.
- Das Niveau gehört zur Lektion; jede Etappe ist auf jedem Niveau erreichbar.
- Nach der letzten Lektion eines geschafften Blocks ersetzt die Karte „Block geschafft“ den Lektionsabschluss, mit 2 bis 3 Sätzen „Das kannst du jetzt“ aus dem Lehrplan (`kannst`). Am letzten Block einer erreichten Etappe wird daraus „Etappe N geschafft“ mit dem Angebot der nächsten Etappe. Die letzte Lektion von Etappe 1 ist der Etappen-Abschluss (F46): vier Aufgaben ohne Tipps, je einem Block zugeordnet. Die Karte zeigt dann pro Block „x von y gelöst“ und als Weiche „Bereit für Etappe 2“ oder „Wiederhole zuerst: <Block>“ (Hauptknopf) mit „Trotzdem weiter“ daneben. Gesperrt wird nichts.
- Bewusst so (KI-Review 27.12.2026, von Kai bestätigt): `TRY/EXCEPT` in Robot Framework kommt in Etappe 2, `try/except` in Python erst in Etappe 3. Virtuelle Umgebungen und pip erklärt Etappe 3 im Browser; eingerichtet wird beides in Etappe 4 auf dem eigenen Rechner.
- Eine Etappe ist erreicht, wenn jede Lektion abgeschlossen oder laut Einstufung überspringbar ist. Der Stand wird aus den Lektionsständen berechnet, nicht gespeichert; die Pilot-Auswertung zeigt ihn pro Person, Überspringbares getrennt.
- Block-Checks folgen der Lernreihenfolge über die Fächer hinweg: Nach Teil 1 der Einstufung kommt „Erste Tests“.

## Startseite

- **Erster Besuch** (kein Startweg, keine Lektion, keine Einstufung): Ziel „Von null zum eigenen Robot-Test“, darunter zuerst der Nutzen fürs Team („Am Ende schreibst, startest und reparierst du die Robot-Tests deines Teams selbst.“), daneben ein Beispieltest mit PASS und einer Zeile, was PASS und FAIL heißen. Darunter links „Wo fängst du an?“ mit drei Sätzen und je einem Weg. Jede Zeile hat nur den Satz, eine kurze Zeile dazu, die Dauer mit Uhr-Symbol und den Knopf; breit stehen die Knöpfe bündig untereinander. Der erste Weg trägt die Marke „Im Zweifel hier starten“ und bei der Dauer „überspringbar“: „Code habe ich noch nie geschrieben.“ (Einführung, hervorgehoben), „Ich habe schon Code gesehen, aber Python ist neu.“ (Lektion 1), „Ich kenne Python schon etwas.“ („Meinen Stand prüfen“, Einstufung). Das Wort „Niveau“ fällt hier noch nicht. Rechts daneben „Dein Weg“ als kurze Zeitleiste: vorab Einführung oder Einstufung, Etappe 1 mit der Marke „Dein erstes Ziel“; jede Etappe nur mit Titel, Art (Pflicht oder Vertiefung) und Umfang in Stunden, bei Etappe 1 dazu der Rhythmus als Beispiel („mit 1 Stunde pro Woche etwa 2 Monate“), dann das Ziel. Was eine Etappe bringt, steht nur unten (G-024). Auf dem Handy untereinander. Ganz unten „Was du in den Etappen lernst“: je Etappe Ziel, Umfang, „Danach kannst du“ (der erste Meilenstein-Satz jedes Blocks) und die Blöcke mit Etikett; die Lektionen stehen in einer aufklappbaren Liste.
- **Glossar:** In der Kopfleiste jeder Ansicht. Öffnet rechts ein Flyout (nicht modal) mit Suche über Begriff, Suchwörter und Erklärung, gruppiert nach Python, Robot Framework und „In dieser App“. Jeder Begriff verlinkt die Lektion, die ihn einführt. Esc oder „Schließen“ führt zurück zum Knopf. Die Einträge stehen in `src/lib/glossar.ts`.
- **Danach:** oben „Weiter, wo du warst“ (oder „Als Nächstes“), fällige Wiederholungen, die Erinnerung zum Sichern; darunter „Dein Weg“ mit allgemeinem Niveau („Ändern“, „Einstufung machen“), dem Gesamtfortschritt (abgeschlossen von allen Lektionen ab Stufe 1, überspringbare, pro Stufe) und den Lektionen pro Block, abgeschlossene und spätere Blöcke zugeklappt, mit einem Zeichen zum Aufklappen. Eine abgeschlossene Lektion heißt „Wiederholung empfohlen“, wenn ihre Karten fällig sind oder ein Schritt nur mit der Musterlösung bestanden wurde. Die Einführung steht als eigener Block vorn, sobald sie angefangen ist, sonst eingeklappt als freiwilliges Angebot. Für „Als Nächstes“ zählt sie nur, solange noch keine Lektion ab Stufe 1 begonnen ist.
- **Einstufungsseite:** Ablauf in drei Schritten, Kasten „Programmieren ist neu für dich?“ mit dem Weg zur Einführung (nur beim ersten Besuch), darunter die drei Niveaus zum Selbstwählen.
- **Startweg** (`startweg` im Fortschritt: `einfuehrung`, `lektion-1`, `einstufung` oder `niveau`): der erste gewählte Weg, für die Pilot-Auswertung. Ändert `geaendertAm` nicht. Wer einmal gewählt hat, sieht „Wo fängst du an?“ nicht wieder.

## Einführung

Freiwillig vor Stufe 1, für alle, die noch nie programmiert haben: drei Lektionen à etwa 15 Minuten (`lessons/einfuehrung/`).

- „Was ist ein Programm?“: Code, Programm, Skript, Anweisung, ausführen, Ausgabe, Funktion; ein Blick auf einen Robot-Test (Keyword, Konsole, Testprotokoll).
- „Die Werkbank“: Ausführen und Protokoll (PASS, FAIL), Vorhersage, Lücken, Code ändern und zurücksetzen, Tipps, Musterlösung, Wiederholungskarten, Niveau.
- „Fehler sind normal“: Fehlermeldung lesen (deutscher Hinweis, markierte Zeile, Fehlerart), Abbruch gegen Syntaxfehler, typische Tippfehler, Sonderzeichen auf Windows- und Mac-Tastatur.

Sie führt keine Konzepte ein und zeigt nur, was Lektion 1 einführt; Lektion 1 erklärt alles noch einmal selbst. Sie hat kein Niveau (immer wie Einstieg) und keine Einstufungsaufgaben. Am Ende geht es mit Lektion 1 weiter oder mit der Einstufung. Die Einstufung empfiehlt die Einführung, wenn Lektion 1 und 2 beide „Neu für dich“ sind; der Ausstieg nach drei unbekannten Themen führt direkt dorthin und übernimmt das Ergebnis.

## Fortschritt sichern

Der Fortschritt liegt nur im Browser. Safari löscht Website-Daten nach sieben Tagen Nutzung ohne Besuch der Seite. Darum:

- Der Abschluss einer Lektion erinnert ans Sichern, sobald eine abgeschlossene Lektion in keinem Export steckt (nach einem Export frühestens nach einer Woche wieder, und nur wenn Neues dazukam). Der Kasten steht neutral unter den Knöpfen, damit er den Erfolg nicht übertönt (F131).
- Bis dahin trägt „Fortschritt“ oben rechts einen orangen Punkt.
- Die App bittet den Browser um dauerhaften Speicher (`navigator.storage.persist()`), sobald es etwas zu verlieren gibt. Die Seite „Fortschritt“ sagt, ob der Browser zugestimmt hat; sonst rät sie, regelmäßig zu sichern.
- Import: Gibt es schon einen Stand, fragt die App erst nach und nennt beide Stände (Lektionen, Datum). Wahl: „Erst sichern, dann ersetzen“, „Ersetzen“ oder „Abbrechen“ (vorausgewählt).
- Mehrere Tabs: Speichert ein Tab, übernimmt der andere den Stand (`storage`-Ereignis) und meldet das einmal. So überschreibt keiner den anderen.
- Zurücksetzen: „Fortschritt“ → „Fortschritt zurücksetzen …“, mit Rückfrage und Hinweis auf den Export. Gelöscht werden nur die Daten dieser App, nicht die anderer Seiten unter derselben Pages-Adresse.
