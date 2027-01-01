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
- Beim Wechsel des Niveaus folgt unveränderter Startcode dem neuen Niveau, eigener Code bleibt. Zusatzschritte (mit `niveau=…`) sperren nachfolgende Schritte nicht; in der Schrittliste heißen sie „freiwillig“. Schritte hinter einem offenen Pflichtschritt heißen „noch offen“; ein Klick darauf sagt „Schließe zuerst Schritt N ab.“ Der Knopf vor einer leeren Vorhersage heißt „Tippe zuerst deine Vorhersage“.
- Eine falsche Vorhersage ist kein Testergebnis: Sie zeigt „DANEBEN“ in Orange statt FAIL, in der Schrittliste „erledigt, daneben“. Fehlermeldungen nennen die Zeile vorn, bei Tippfehlern im Namen auch Pythons Vorschlag („Meintest du `print`?“).

## Einstufung

Der Test setzt sich aus den Einstufungsaufgaben der Lektionen zusammen (Abschnitte mit `zweck=einstufung`), in Lernreihenfolge (Etappen, siehe unten). Er deckt alle Lektionen im Browser ab, aber nicht am Stück: Die Blöcke bauen aufeinander auf, der erste Block, der nicht sitzt, ist der Start, und alles danach ist für diese Person erst einmal egal.

- **Teil 1:** die Blöcke aus `einstufung_teil_1` im Lehrplan („Wie Python tickt“ und „Datenstrukturen“) am Stück, etwa 30 Minuten. Das ist die Einstufung, die die Startseite anbietet.
- **Block-Checks:** Jeder weitere Block ist ein eigener Abschnitt (6 bis 10 Aufgaben, 10 bis 20 Minuten), in der Reihenfolge des Lehrplans über die Fächer hinweg: nach Teil 1 kommt „Dein erster Robot-Test“, der zwischen den beiden Python-Blöcken liegt, danach „Tests starten und Fehler finden“ und Etappe 2. Angeboten wird er an zwei Stellen: im Ergebnis eines Abschnitts, wenn dessen letzter Block sitzt („Übernehmen und weiterprüfen“, ohne Startseite direkt in die erste Aufgabe), und im Lernpfad am Block, der an der Reihe ist, solange er weder geprüft noch angefangen ist („Kennst du das schon?“). Im Text heißt er „Block-Check: „Titel““.
- **Robot-Blöcke:** Jeder ist ein Block-Check mit den Einstufungsaufgaben seiner Lektionen (1 bis 2 pro Lektion, Robot-Code, auch mit Beilagen, Kommandozeile und `.py`-Datei). „Neu für dich“ startet im geprüften Block, nie davor: Der empfohlene Start berücksichtigt nur Lektionen ab diesem Block in der Lernreihenfolge. Robot Framework lädt zu Beginn des Checks. Etappe 4 läuft ohne Niveau und ohne Einstufung.
- **Sitzt:** Ein Block sitzt, wenn mindestens die Hälfte seiner regulären Lektionen teilweise bekannt oder sicher ist. Ob ein Block geprüft ist, steht im gespeicherten Ergebnis pro Konzept; ein eigenes Feld gibt es nicht. Ergebnisse bleiben pro Abschnitt gespeichert, Unterbrechen kostet höchstens den laufenden Block. Bevor Kopfzeile oder Neuladen ihn verwerfen, fragt die App nach.
- **Ergebnis eines Block-Checks:** was der Block spart („3 Lektionen überspringbar, etwa 1 Stunde 20 Minuten gespart“), der empfohlene Start aus allen bisherigen Ergebnissen, die Lektionen des Blocks. Das Standard-Niveau ändert ein Block-Check nicht.

- **Ablauf:** keine Tipps, keine Musterlösung. Bei Vorhersagen zählt die erste, Codeaufgaben haben 2 Versuche. „Weiß ich nicht“ und „Einstufung beenden“ gehen jederzeit. Fehlschläge erscheinen neutral („NOTIERT“, „NOCH NICHT“), nicht als rotes FAIL. In den ersten drei Aufgaben steht, dass Überspringen in Ordnung ist.
- **Abbruch-Angebot:** Waren die ersten drei Themen ohne einen Treffer, bietet die Einstufung beim nächsten Themenwechsel an, aufzuhören und mit Lektion 1 zu starten. In einem Block-Check kommt das Angebot schon nach zwei Themen: Dann ist dieser Block der Start.
- **Dauer-Schätzung:** Vorhersage etwa 1 Minute, Codeaufgabe etwa 2,5 Minuten.
- **Bewertung pro Lektion:** alle Aufgaben richtig und mindestens zwei = Sicher (überspringbar), mindestens die Hälfte = Basis, sonst Einstieg. Das Ergebnis gilt für jedes Konzept, das die Lektion einführt (`fortschritt.einstufung`), und wird erst mit dem Übernehmen gespeichert. „Übernehmen und starten“ öffnet den empfohlenen Start, „Übernehmen, zum Lernpfad“ führt zum Lernpfad.
- **Standard-Niveau:** gilt für alles, was die Einstufung nicht abdeckt (Mini-Projekte, spätere Blöcke, Robot Framework ohne Block-Check). Ungeprüftes läuft auf Einstieg: Teil 1 hebt das Standard-Niveau nie an; steht es höher, schlägt ein vorausgewähltes Häkchen vor, es auf Einstieg zurückzusetzen. Wer mehr will, stellt es selbst um oder macht den Block-Check. In der Lektion steht das Niveau als eine Zeile („Niveau: Einstieg · ändern“); erst „ändern“ öffnet die Auswahl, jede Option mit Kurzbeschreibung („Einstieg: Lücken füllen, viel Hilfe“); darunter steht, was ohne eigene Wahl gilt („Gilt nur für diese Lektion. Dein Standard ist Einstieg.“ oder „Empfohlen für dich: Basis.“).
- **Überspringbar:** Sitzen alle Konzepte einer Lektion, zeigt der Lernpfad sie als „überspringbar“. Ein Mini-Projekt ist überspringbar, wenn jede reguläre Lektion seines Blocks es ist, der Abschluss einer Etappe, wenn das für alle Blöcke der Etappe gilt; das Ergebnis bietet beides dann als freiwillige Praxisprobe an. Abgehakt wird nichts.

## Lektionsende

Das Ende einer Lektion ist ein Erfolgsmoment: PASS-Marke, „Lektion geschafft“, die Bilanz der Aufgaben („Alle 5 Aufgaben beim ersten Versuch, ohne Tipps.“), die aktive Lernzeit und der Balken der Etappe, der um die gerade geschaffte Lektion wächst, mit dem, was in der Etappe noch offen ist. Darunter „Das kannst du jetzt“, in Python-Lektionen der freiwillige Ausblick auf Robot Framework (eingeklappt), der Vorschlag zum Niveau (Lob in Grün) und als Hauptknopf die nächste Lektion mit Dauer. Der Rückblick Schritt für Schritt steht eingeklappt unter „Schritte ansehen“.

## Wiederholung

Jede Lektion bringt Wiederholungskarten mit: kurzer Code, Lernende sagen die Ausgabe voraus.

- Nach dem Abschluss einer Lektion werden ihre Karten angelegt, ab morgen fällig. Lief die Lektion holprig (Musterlösung oder falsche Vorhersage), sind sie sofort fällig.
- Richtig beantwortete Karten kommen nach 1, 3, 7, 14 und 30 Tagen wieder (Leitner), falsche am nächsten Tag.
- Fällige Karten zeigen die Startseite und der Beginn jeder neuen Lektion.

## Etappen

Der Lernpfad ist in fünf Etappen gegliedert; die Reihenfolge der Blöcke im Lehrplan ist die Lernreihenfolge. Etappe 1 und 2 sind der gemeinsame Pflichtweg für alle im Team, komplett im Browser. Etappe 3 bis 5 sind Vertiefung.

Leitgedanke der Reihenfolge: **Python kommt immer kurz bevor Robot Framework es braucht**, dann wird es dort angewendet. Jeder Block hat dafür im Lehrplan einen Satz `warum`; er steht auf der Startseite am Anfang des Blocks und auf der Karte „Block geschafft“ des Blocks davor.

- **Etappe 1 „Python und erste Tests“:** „Wie Python tickt“, dann „Dein erster Robot-Test“, damit klar ist, wofür Python da ist. „Datenstrukturen“ und „Tests starten und Fehler finden“ bis zur Lektion „Fehler beschreiben“ (Titel, Schritte, erwartet gegen tatsächlich, Umgebung und Version, Anhang). Ziel: verstehen, wo ein Test bricht, einfache Fehler selbst reparieren und melden.
- **Etappe 2 „Web-Tests schreiben“:** „Web-Grundlagen“ (Browser Library lesen, DevTools, stabile Selektoren), „Variablen“, dann „if, for und Funktionen“ in Python direkt vor „Eigene Keywords“, „Umgebungen und Projektaufbau“ und „Warten“. Ziel: eigene Web-Tests schreiben und die Python-Grundlagen erklären können.
- **Etappe 3 „Testsuite ausbauen“:** „Tags, Ablauf und Testdaten“ und „Web-Suite für den Shop“.
- **Etappe 4 „Lokal und im Team“:** „Auf dem eigenen Rechner“ und das Abschlussprojekt bis in die Pipeline.
- **Etappe 5 „Keywords in Python“:** Schleifen und Auswertung, Module, Fehler und Dateien, Klassen, Debugging und Pakete, eigene Libraries und ihre Tests.

Weitere Regeln:

- Lektionen und Blöcke haben sprechende IDs (`dictionaries`, `erste-tests`), jeder Block ein Fach. Sichtbar sind Etappen und Blöcke, am Block ein Etikett „Python“, „Robot Framework“ oder „Lokal“.
- Das Niveau gehört zur Lektion; jede Etappe ist auf jedem Niveau erreichbar.
- Nach der letzten Lektion eines geschafften Blocks ersetzt die Karte „Block geschafft“ den Lektionsabschluss, mit 2 bis 3 Sätzen „Das kannst du jetzt“ aus dem Lehrplan (`kannst`). Python-Blöcke des Pflichtwegs haben dazu eine Frage zum Erklären im Team (`frage`). Am letzten Block einer erreichten Etappe wird daraus „Etappe N geschafft“ mit dem Angebot der nächsten Etappe, nach Etappe 2 „Pflichtteil geschafft“. Dort steht die ganze Vertiefung mit dem, was jede Etappe bringt, und dem Endziel: An dieser Stelle entscheidet sich, ob jemand weitermacht. Sind alle Etappen erreicht, heißt die Karte „Endziel erreicht“.
- **Zwei Ziele:** Das Teamziel (Ende von Etappe 2) erreichen alle. Das Endziel (Ende der Vertiefung) ist freiwillig. Beide Texte stehen in `src/lib/kurs.ts`.
- **Abschluss von Etappe 1 und 2:** die letzte Lektion der Etappe, Aufgaben aus jedem ihrer Blöcke, mit Tipps und auf Einstieg mit Lücken. Etappe 2 endet mit zwei eigenen Web-Tests ohne Lücken. Die Karte zeigt pro Block „x von y gelöst“ und als Weiche „Bereit für Etappe 2“ (nach Etappe 2 „Alles sitzt“) oder „Wiederhole zuerst: <Block>“ (Hauptknopf) mit „Trotzdem weiter“ daneben. Gesperrt wird nichts.
- `TRY/EXCEPT` in Robot Framework kommt in Etappe 3, `try/except` in Python in Etappe 5. Eine venv richtet Etappe 4 auf dem eigenen Rechner ein; wie virtuelle Umgebungen und pip im Einzelnen funktionieren, erklärt Etappe 5.
- Eine Etappe ist erreicht, wenn jede Lektion abgeschlossen oder laut Einstufung überspringbar ist. Der Stand wird aus den Lektionsständen berechnet, nicht gespeichert; die Pilot-Auswertung zeigt ihn pro Person, Überspringbares getrennt.

## Startseite

- **Erster Besuch** (kein Startweg, keine Lektion, keine Einstufung): Ziel „Von null zum eigenen Robot-Test“, darunter zuerst der Nutzen fürs Team („Am Ende schreibst, startest und reparierst du die Robot-Tests deines Teams selbst.“), daneben ein Beispieltest mit PASS und einer Zeile, was PASS und FAIL heißen. Darunter links „Wo fängst du an?“ mit drei Sätzen und je einem Weg. Jede Zeile hat nur den Satz, eine kurze Zeile dazu, die Dauer mit Uhr-Symbol und den Knopf; breit stehen die Knöpfe bündig untereinander. Der erste Weg trägt die Marke „Im Zweifel hier starten“ und bei der Dauer „überspringbar“: „Code habe ich noch nie geschrieben.“ (Einführung, hervorgehoben), „Ich habe schon Code gesehen, aber Python ist neu.“ (Lektion 1), „Ich kenne Python schon etwas.“ („Meinen Stand prüfen“, Einstufung). Das Wort „Niveau“ fällt hier noch nicht. Rechts daneben „Dein Weg“ als kurze Zeitleiste: vorab Einführung oder Einstufung, Etappe 1 mit der Marke „Dein erstes Ziel“; jede Etappe mit Titel, einem Satz, was sie bringt, Art (Pflicht oder Vertiefung) und Umfang in Stunden, bei Etappe 1 dazu „In deinem Tempo, dein Stand bleibt gespeichert“, keine Hochrechnung auf Wochen. Nach Etappe 2 steht das Teamziel „Pflichtteil geschafft“, nach der Vertiefung das Endziel „Du gestaltest die Testsuite mit“. Ein Klick auf eine Etappe öffnet ihre Inhalte in einem Fenster rechts (`src/components/Inhalte.tsx`), die Startseite bleibt kurz. Erst der „Überblick“: Ziel, „Danach kannst du“ und die Blöcke mit grober Zeit als Balken; dann „Alle Lektionen“ mit dem Grund für jeden Block, den Lektionen und einer Suche über alle Etappen. Je weiter man hineingeht, desto genauer wird es; exakte Minuten stehen erst bei der Lektion, damit Zeitangaben keinen Druck machen. Das Fenster ist nur zum Ansehen: „Einstieg wählen“ führt zurück zu „Wo fängst du an?“. Auf dem Handy untereinander.
- **Glossar:** In der Kopfleiste jeder Ansicht. Öffnet rechts ein Flyout (nicht modal) mit Suche über Begriff, Suchwörter und Erklärung, gruppiert nach Python, Robot Framework und „In dieser App“. Jeder Begriff verlinkt die Lektion, die ihn einführt. Esc oder „Schließen“ führt zurück zum Knopf. Die Einträge stehen in `src/lib/glossar.ts`.
- **Danach:** oben „Weiter, wo du warst“ (oder „Als Nächstes“), fällige Wiederholungen, die Erinnerung zum Sichern; darunter „Dein Weg“ mit allgemeinem Niveau („Ändern“, „Einstufung machen“), dem nächsten Ziel (die Etappe der nächsten Lektion mit offenen Lektionen und Restzeit), klein dem Stand des Pflichtteils (abgeschlossen, überspringbar; die Vertiefung zählt erst danach), Teamziel und Endziel als Zeile zwischen den Etappen und den Lektionen pro Block, abgeschlossene und spätere Blöcke zugeklappt, mit einem Zeichen zum Aufklappen. Eine abgeschlossene Lektion heißt „Wiederholung empfohlen“, wenn ihre Karten fällig sind oder ein Schritt nur mit der Musterlösung bestanden wurde. Die Einführung steht als eigener Block vorn, sobald sie angefangen ist, sonst eingeklappt als freiwilliges Angebot. Für „Als Nächstes“ zählt sie nur, solange noch keine Lektion von Etappe 1 begonnen ist.
- **Einstufungsseite:** Ablauf in drei Schritten, Kasten „Programmieren ist neu für dich?“ mit dem Weg zur Einführung (nur beim ersten Besuch), darunter die drei Niveaus zum Selbstwählen.
- **Startweg** (`startweg` im Fortschritt: `einfuehrung`, `lektion-1`, `einstufung` oder `niveau`): der erste gewählte Weg, für die Pilot-Auswertung. Ändert `geaendertAm` nicht. Wer einmal gewählt hat, sieht „Wo fängst du an?“ nicht wieder.

## Einführung

Freiwillig vor Etappe 1, für alle, die noch nie programmiert haben: drei Lektionen à etwa 15 Minuten (`lessons/einfuehrung/`).

- „Was ist ein Programm?“: Programm, Anweisung, Code im ersten Schritt, Skript erst beim ersten Editor, dann ausführen, Ausgabe, Funktion; ein Blick auf einen Robot-Test (Keyword, Konsole, Testprotokoll).
- „Die Werkbank“: Vorhersage, Lücken, Code ändern und zurücksetzen, selbst schreiben, Wiederholungskarten, Niveau. Wie Ausführen, Protokoll, Tipps und Musterlösung funktionieren, sagt die Werkbank selbst: ein kurzer Hinweis, wo das Element zum ersten Mal auftaucht, einmal pro Browser.
- „Fehler sind normal“: Fehlermeldung lesen (deutscher Hinweis, markierte Zeile, Fehlerart), Abbruch gegen Syntaxfehler, typische Tippfehler, Sonderzeichen auf Windows- und Mac-Tastatur.

Sie führt keine Konzepte ein und zeigt nur, was Lektion 1 einführt; Lektion 1 erklärt alles noch einmal selbst. Sie hat kein Niveau (immer wie Einstieg) und keine Einstufungsaufgaben. Am Ende geht es mit Lektion 1 weiter oder mit der Einstufung. Die Einstufung empfiehlt die Einführung, wenn Lektion 1 und 2 beide „Neu für dich“ sind; der Ausstieg nach drei unbekannten Themen führt direkt dorthin und übernimmt das Ergebnis.

## Fortschritt sichern

Der Fortschritt liegt nur im Browser. Safari löscht Website-Daten nach sieben Tagen Nutzung ohne Besuch der Seite. Darum:

- Der Abschluss einer Lektion erinnert ans Sichern, sobald eine abgeschlossene Lektion in keinem Export steckt (nach einem Export frühestens nach einer Woche wieder, und nur wenn Neues dazukam). Der Kasten steht neutral unter den Knöpfen, damit er den Erfolg nicht übertönt.
- Bis dahin trägt „Fortschritt“ oben rechts einen orangen Punkt.
- Die App bittet den Browser um dauerhaften Speicher (`navigator.storage.persist()`), sobald es etwas zu verlieren gibt. Die Seite „Fortschritt“ sagt, ob der Browser zugestimmt hat; sonst rät sie, regelmäßig zu sichern.
- Import: Gibt es schon einen Stand, fragt die App erst nach und nennt beide Stände (Lektionen, Datum). Wahl: „Erst sichern, dann ersetzen“, „Ersetzen“ oder „Abbrechen“ (vorausgewählt).
- Mehrere Tabs: Speichert ein Tab, übernimmt der andere den Stand (`storage`-Ereignis) und meldet das einmal. So überschreibt keiner den anderen.
- Zurücksetzen: „Fortschritt“ → „Fortschritt zurücksetzen …“, mit Rückfrage und Hinweis auf den Export. Gelöscht werden nur die Daten dieser App, nicht die anderer Seiten unter derselben Pages-Adresse.

## Bewegung

Bewegung zeigt, was sich durch eine Aktion geändert hat. Sie ist spürbar, aber dezent.

- Dauern: 120 ms (Hover, Farbe), 220 ms (Aufklappen, Wechsel), 400 ms (Erfolg). Eine Kurve: `--kurve`.
- Umschalter (Lernpfad/Fortschritt, Windows/macOS/Linux): Marker gleitet zur Wahl (`useGleitWahl`).
- Aufklapper und Glossar wachsen aus ihrem Auslöser.
- „Ausführen“ zeigt ein Lauflicht, solange Code läuft; das Ergebnis blendet ein, PASS ploppt kurz auf.
- Schritt erledigt: Häkchen füllt sich einmal, nur beim Erledigen, nicht beim Öffnen.
- Lektion lädt: Skelett im Layout der Lektion statt leerer Fläche.
- Fortschritt löschen: Knopf 2 s gedrückt halten, Loslassen bricht ab.
- `prefers-reduced-motion`: alles springt sofort in den Endzustand.
- Bewusst nicht: Text-Morphing, Seitenwechsel-Animation, Ein- und Ausblenden ganzer Seiten.
