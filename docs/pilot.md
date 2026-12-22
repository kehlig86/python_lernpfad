# Pilot: Messwerte, Export und Auswertung

Für den Pilot sammelt die App Messwerte, nur im Browser. Verschickt wird nichts; Teilnehmende geben ihre Exportdatei selbst weiter.

## Was die App misst

- **Aktive Zeit pro Schritt** (`aktivSek`, dazu `begonnenAm` und `erledigtAm` im Schrittstand): zählt nur, solange die Seite sichtbar ist und in den letzten zwei Minuten getippt, geklickt oder gescrollt wurde. Ein über Nacht offener Tab verfälscht nichts.
- **Einstufungs-Durchgänge** (`einstufungsLaeufe`, die letzten zehn): Beginn, aktive Zeit gesamt, pro Aufgabe Antwort und Sekunden, Ende (übernommen, verworfen, abgebrochen).
- **Startweg** (`startweg`): der erste gewählte Einstieg, `lektion-1`, `einstufung` oder `niveau`.
- **Fehlerprotokoll** (eigener Schlüssel `python-lernpfad:protokoll:v1`, höchstens 200 Einträge): Fehler der App (Fehlerseite, unbehandelte Fehler und Promises; Rauschen wie ResizeObserver gefiltert), Python-Ladefehler und jeder Fehlversuch vor dem ersten PASS mit Meldung und Code (gekürzt auf 2000 Zeichen). Gleiche Meldungen innerhalb von 10 Sekunden zählen einmal.

## Export und Import

- **Export:** oben rechts „Fortschritt“, dann „Exportieren“. Die Datei enthält den Lernstand plus `protokoll` und `umgebung` (ausgelieferter Stand, Browser, Fenstergröße). Die Seite sagt das neben „Exportieren“ und zeigt die letzten 20 Protokolleinträge.
- **Import:** übernimmt nur den Lernstand; Protokoll und Umgebung bleiben auf dem Gerät, auf dem sie entstanden.
- „Fortschritt zurücksetzen“ leert auch das Protokoll.

## Auswertung

`scripts/auswertung.py` liest die Exportdateien und schreibt einen Bericht als Markdown. Nur Standardbibliothek, Python 3.10 oder neuer. Die Dateien vorher nach der Person benennen: Der Dateiname steht im Bericht als Name.

Exportdateien in den Ordner `pilot-daten/` legen. Er steht in `.gitignore`: Die Dateien enthalten Code und Browser-Angaben der Teilnehmenden und gehören nie ins Repo, auch nicht der Bericht.

```bash
python3 scripts/auswertung.py pilot-daten/ > pilot-daten/bericht.md   # alle .json im Ordner
python3 scripts/auswertung.py pilot-daten/anna.json --code             # Fehlversuche mit Code
```

- **Gesamt:** Startwege, Dauer der Einstufung (Median, längste; Ziel um 30, bis 40 Minuten), aktive Zeit pro Lektion (Mittel, längste; Ziel im Mittel höchstens 30 Minuten), Schritte mit Hängern (ab 10 Minuten, ab 4 Versuchen oder mit Musterlösung), häufigste Fehlversuche, App-Fehler.
- **Pro Person:** Startweg und Umgebung, jeder Einstufungs-Durchgang, was laut Einstufung überspringbar ist, Zeit pro Lektion, Hänger, jeder Fehlversuch mit Meldung (mit `--code` samt Code), App-Fehler.
- Unbrauchbare Dateien werden gemeldet und übersprungen.
- Tests: `tests/werkzeuge/auswertung.test.ts` führt das Skript in Pyodide aus.
