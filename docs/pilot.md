# Pilot: Messwerte, Export und Auswertung

Für den Pilot sammelt die App Messwerte, nur im Browser. Verschickt wird nichts; Teilnehmende geben ihre Exportdatei selbst weiter.

## Umfang

Der Pilot testet **Etappe 1 „Grundlagen“** komplett: die Einführung, Python Block 1 und 2 und „Erste Tests“ mit Robot Framework (18 Lektionen plus Einführung, darunter der Abschluss als Weiche zu Etappe 2, etwa 8 Stunden, bei 1 Stunde pro Woche etwa 2 Monate). Alles danach ist sichtbar und klickbar, gehört aber nicht zur Auswertung. Eine Frage ist, ob die Karten „Block geschafft“ und „Etappe 1 geschafft“ beim Weitermachen helfen; Tor 1 prüft vorher einen Robot-Lauf auf dem Firmenrechner.

## Für Coaches: Zeit und Voraussetzungen

| Etappe | Lektionen | Zeit (Plan aus dauer_min) | Läuft |
| --- | --- | --- | --- |
| 1 Grundlagen, Pflicht | 17 plus Einführung | etwa 8 Stunden | im Browser |
| 2 Tests schreiben, Pflicht | 33 | etwa 18 Stunden | im Browser |
| 3 Libraries in Python, Vertiefung | 18 | etwa 8 Stunden | im Browser |
| 4 Lokal und im Team, Vertiefung | 10 | etwa 6 Stunden | auf dem eigenen Rechner |

Der Pflichtweg (Etappe 1 und 2) sind mit Einführung rund 27 Stunden, alles rund 41 Stunden; bei 1 Stunde pro Woche ist der Pflichtweg etwa ein halbes Jahr. Die Werte sind geschätzt, der Pilot misst die Zeit pro Lektion. Ein zweiter Pilot für Etappe 2 folgt (G-019). Etappe 1 bis 3 brauchen nur einen aktuellen Browser. Für Etappe 4 früh mit der IT klären (L6): Python (Mindestversion noch offen, getestet wird mit 3.14; G-014), das Recht, Pakete mit pip zu installieren, Zugang zu PyPI hinter dem Proxy, VS Code mit der Erweiterung RobotCode und für die Browser Library Node.js. Ohne diese Rechte endet der Kurs für die Person nach Etappe 3.

## Was die App misst

- **Aktive Zeit pro Schritt** (`aktivSek`, dazu `begonnenAm` und `erledigtAm` im Schrittstand): zählt nur, solange die Seite sichtbar ist und in den letzten zwei Minuten getippt, geklickt oder gescrollt wurde. Ein über Nacht offener Tab verfälscht nichts.
- **Einstufungs-Durchgänge** (`einstufungsLaeufe`, die letzten zehn): Beginn, aktive Zeit gesamt, pro Aufgabe Antwort und Sekunden, Ende (übernommen, verworfen, abgebrochen).
- **Startweg** (`startweg`): der erste gewählte Einstieg, `einfuehrung`, `lektion-1`, `einstufung` oder `niveau`. Die Lektionen der Einführung stehen in der Auswertung vorn, mit „Einführung:“ vor dem Titel.
- **Fehlerprotokoll** (eigener Schlüssel `python-lernpfad:protokoll:v1`, höchstens 200 Einträge): Fehler der App (Fehlerseite, unbehandelte Fehler und Promises; Rauschen wie ResizeObserver gefiltert), Python-Ladefehler und jeder Fehlversuch vor dem ersten PASS mit Meldung und Code (gekürzt auf 2000 Zeichen). Gleiche Meldungen innerhalb von 10 Sekunden zählen einmal.

## Export und Import

- **Export:** oben rechts „Fortschritt“. Zwei Knöpfe: „Sicherung exportieren“ (nur der Lernstand, `python-lernpfad-sicherung-<datum>.json`) und „Für die Auswertung exportieren“ (Lernstand plus `protokoll` und `umgebung`: ausgelieferter Stand, Browser, Fenstergröße; `python-lernpfad-fortschritt-<datum>.json`). Für den Pilot zählt die zweite; die Seite erklärt den Unterschied und zeigt darunter die letzten 20 Protokolleinträge. Die Erinnerungen zum Sichern, das Speicher-Banner und der Abschluss einer Lektion exportieren die Sicherung, die Fehlerseite die Datei für die Auswertung. Beide lassen sich importieren.
- **Import:** übernimmt nur den Lernstand; Protokoll und Umgebung bleiben auf dem Gerät, auf dem sie entstanden.
- „Fortschritt zurücksetzen“ leert auch das Protokoll.
- **Unlesbarer Stand:** Kann die App den gespeicherten Fortschritt nicht lesen, legt sie eine Kopie unter `python-lernpfad:fortschritt:defekt` ab und bietet sie oben zum Herunterladen an. Damit lässt sich der alte Stand von Hand retten.

## Hinweise für Teilnehmende

In die Einladung gehört dieser Satz: „Die Exportdatei enthält deinen Code und deine Fehlversuche. Nur ich sehe sie, sie dient nur dazu, den Kurs zu verbessern.“

Warnhinweise zur Bedienung braucht es nicht mehr:

- Mehrere Tabs gleichen sich ab (seit 25.12.): Jeder Tab übernimmt, was der andere speichert, und meldet das einmal.
- Browser-Zurück bleibt in der App (Hash-Routing, 25.12.).
- Ein Import über einen vorhandenen Stand fragt erst nach und bietet an, vorher zu sichern.

## Auswertung

Die Exportdateien enthalten Code und Browser-Angaben der Teilnehmenden. Sie gehören nie ins Repo, auch nicht der Bericht.

### Im Browser

**https://kehlig86.github.io/python_lernpfad/auswertung.html**, nicht aus der App verlinkt.

1. Exportdateien auf die Seite ziehen oder „Dateien auswählen“.
2. Pro Datei den Namen im Bericht eintragen. Dateien, die noch wie jeder Export heißen (`python-lernpfad-fortschritt-<datum>.json`), stehen als „Person 1“, „Person 2“ …; doppelte Namen markiert die Seite.
3. Bei Bedarf „Fehlversuche mit Code zeigen“.
4. „Bericht herunterladen“ speichert den Bericht als Markdown.

Die Seite führt dasselbe `scripts/auswertung.py` in Pyodide aus (Worker `static/auswertung-worker.mjs`), der Bericht ist derselbe wie auf der Kommandozeile. Die Dateien werden nicht hochgeladen und nicht im Browser gespeichert; neu laden leert die Seite. Ein Browser-Test prüft beides.

### Auf der Kommandozeile

`scripts/auswertung.py` liest die Exportdateien und schreibt einen Bericht als Markdown. Nur Standardbibliothek; getestet wird mit Python 3.14 (in Pyodide), eine Mindestversion ist noch nicht festgelegt (G-014). Die Dateien vorher nach der Person benennen: Der Dateiname steht im Bericht als Name.

Exportdateien in den Ordner `pilot-daten/` legen; er steht in `.gitignore`.

```bash
python3 scripts/auswertung.py pilot-daten/ > pilot-daten/bericht.md   # alle .json im Ordner
python3 scripts/auswertung.py pilot-daten/anna.json --code             # Fehlversuche mit Code
python3 scripts/auswertung.py pilot-daten/ --aggregiert                  # nur Zahlen für alle, ohne Namen (G-017)
```

**Datenschutz (G-017, offen):** Im Pilot sieht nur Kai die Exporte. Für den Team-Start sind Messung und Auswertung pro Person noch nicht mit Betriebsrat und Datenschutz abgestimmt; bei 12 bis 15 Personen bleibt auch ein Mittelwert personenbezogen. Bis zur schriftlichen Klärung: nur `--aggregiert`, Code nur freiwillig, Löschfrist und Einladungstext festlegen. Kein Rechtsrat.

- **Gesamt:** wie viele Etappe 1 erreicht haben, Startwege, Dauer der Einstufung (Median, längste; Ziel um 30, bis 40 Minuten), Dauer pro Lektion (aktive Zeit bis zum Abschluss, Mittel und längste, neben der geplanten Dauer `dauer_min`; „zu lang“ ab dem 1,5-Fachen), wie viele eine Lektion nur angefangen haben, Schritte mit Hängern (ab 10 Minuten, ab 4 Versuchen oder mit Musterlösung), häufigste Fehlversuche nach Schritt mit ihren Meldungen, App-Fehler, abgeschlossene Mini-Projekte und wie viele davon ohne Tipps und Musterlösung.
- **Angefangen und nur angesehen:** Angefangen ist eine Lektion mit mindestens einem erledigten Schritt oder ab 1 Minute aktiver Zeit. Darunter gilt sie als nur angesehen; sie steht getrennt und zählt in keine Dauer.
- **Pro Person:** Stand pro Etappe (abgeschlossen, dazu laut Einstufung überspringbar, „erreicht“), Startweg und Umgebung (Browser kurz, z. B. „Chrome 150, macOS“), jeder Einstufungs-Durchgang, bei mehreren der Vergleich pro Thema (erster gegen letzter Durchgang, nur Aufgaben aus beiden; ein Signal, weil er auch Wiedererkennen misst), Mini-Projekte mit der Hilfe dafür (ohne Hilfe, mit Tipps, mit Musterlösung; ohne Hilfe ist der Nachweis, dass der Block im Zusammenhang sitzt), was laut Einstufung überspringbar ist, Zeit und Stand pro Lektion, Hänger, jeder Fehlversuch mit Meldung (mit `--code` samt Code), App-Fehler.
- **Uhrzeiten** stehen in der Ortszeit des auswertenden Rechners bzw. Browsers; der Bericht nennt den Abstand zu UTC. Im Export stehen sie in UTC.
- Unbrauchbare Dateien werden gemeldet und übersprungen, auch Exporte aus der Zeit vor dem neuen Lehrplan (Format 1 und 2).
- **Pflichtweg:** Der Bericht zählt, wer Etappe 1 und wer den Pflichtweg (Etappe 1 und 2) erreicht hat.
- Tests: `tests/werkzeuge/auswertung.test.ts` führt das Skript in Pyodide aus, auch den Einstieg der Seite (`auswertung_fuer_seite`); `tests/e2e/auswertung.spec.ts` prüft die Seite im Browser.
