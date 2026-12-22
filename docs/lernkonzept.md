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
- Beim Wechsel des Niveaus folgt unveränderter Startcode dem neuen Niveau, eigener Code bleibt. Zusatzschritte (mit `niveau=…`) sperren nachfolgende Schritte nicht.

## Einstufung (Stufe 0)

Der Test setzt sich aus den Einstufungsaufgaben der Lektionen zusammen (Abschnitte mit `zweck=einstufung`), in der ersten Version über Block 1 und 2 in Lernreihenfolge.

- **Ablauf:** keine Tipps, keine Musterlösung. Bei Vorhersagen zählt die erste, Codeaufgaben haben 2 Versuche. „Weiß ich nicht“ und „Einstufung beenden“ gehen jederzeit. Fehlschläge erscheinen neutral („NOTIERT“, „NOCH NICHT“), nicht als rotes FAIL. In den ersten drei Aufgaben steht, dass Überspringen in Ordnung ist.
- **Abbruch-Angebot:** Waren die ersten drei Themen ohne einen Treffer, bietet die Einstufung beim nächsten Themenwechsel an, aufzuhören und mit Lektion 1 zu starten.
- **Dauer-Schätzung:** Vorhersage etwa 1 Minute, Codeaufgabe etwa 2,5 Minuten.
- **Bewertung pro Lektion:** alle Aufgaben richtig und mindestens zwei = Sicher (überspringbar), mindestens die Hälfte = Basis, sonst Einstieg. Das Ergebnis gilt für jedes Konzept, das die Lektion einführt (`fortschritt.einstufung`), und wird erst mit dem Übernehmen gespeichert. „Übernehmen und starten“ öffnet den empfohlenen Start, „Nur übernehmen“ führt zum Lernpfad.
- **Allgemeines Niveau:** gilt für alles, was die Einstufung nicht abdeckt (Mini-Projekte, spätere Blöcke). Das Ergebnis schlägt das häufigste Niveau der eingestuften Lektionen vor (bei Gleichstand das niedrigere); weicht es vom bisherigen ab, setzt ein vorausgewähltes Häkchen es mit.
- **Überspringbar:** Sitzen alle Konzepte einer Lektion, zeigt der Lernpfad sie als „überspringbar“. Ein Mini-Projekt ist überspringbar, wenn jede reguläre Lektion seines Blocks es ist; das Ergebnis bietet es dann als freiwillige Praxisprobe an. Abgehakt wird nichts.
- **Freischaltung:** Die Einstufung erscheint, sobald alle regulären Lektionen aus Block 1 und 2 vorhanden sind (Mini-Projekte zählen nicht). Vorher lässt sie sich über `?vorschau=einstufung` ausprobieren.

## Wiederholung

Jede Lektion bringt Wiederholungskarten mit: kurzer Code, Lernende sagen die Ausgabe voraus.

- Nach dem Abschluss einer Lektion werden ihre Karten angelegt, ab morgen fällig. Lief die Lektion holprig (Musterlösung oder falsche Vorhersage), sind sie sofort fällig.
- Richtig beantwortete Karten kommen nach 1, 3, 7, 14 und 30 Tagen wieder (Leitner), falsche am nächsten Tag.
- Fällige Karten zeigen die Startseite und der Beginn jeder neuen Lektion.

## Startseite

- **Erster Besuch** (kein Startweg, keine Lektion, keine Einstufung): Ziel „Von null zum eigenen Robot-Test“ mit einem Beispieltest, dann „Wo fängst du an?“ mit zwei Wegen („Mit Lektion 1 starten“, „Zur Einstufung“), dann „Dein Weg“: Einstufung (freiwillig), Stufe 1 und Stufe 2 untereinander, jeweils mit Nutzen und Blöcken. Fertige Blöcke sind als bereit markiert; ihre Lektionen stehen in einer aufklappbaren Liste.
- **Danach:** oben „Weiter, wo du warst“ (oder „Als Nächstes“), fällige Wiederholungen, die Erinnerung zum Sichern; darunter „Dein Weg“ mit allgemeinem Niveau („Ändern“, „Einstufung machen“) und den Lektionen pro Block, abgeschlossene Blöcke zugeklappt.
- **Einstufungsseite:** Ablauf in drei Schritten, Kasten „Ganz neu bei Python?“ (nur beim ersten Besuch), darunter die drei Niveaus zum Selbstwählen.
- **Startweg** (`startweg` im Fortschritt: `lektion-1`, `einstufung` oder `niveau`): der erste gewählte Weg, für die Pilot-Auswertung. Ändert `geaendertAm` nicht. Wer einmal gewählt hat, sieht „Wo fängst du an?“ nicht wieder.

## Fortschritt sichern

Der Fortschritt liegt nur im Browser. Safari löscht Website-Daten nach sieben Tagen Nutzung ohne Besuch der Seite. Darum:

- Der Abschluss einer Lektion erinnert ans Sichern, solange Geschafftes in keinem Export steckt (nach einem Export frühestens nach einer Woche wieder, und nur wenn Neues dazukam).
- Bis dahin trägt „Fortschritt“ oben rechts einen orangen Punkt.
- Zurücksetzen: „Fortschritt“ → „Fortschritt zurücksetzen …“, mit Rückfrage und Hinweis auf den Export. Gelöscht werden nur die Daten dieser App, nicht die anderer Seiten unter derselben Pages-Adresse.
