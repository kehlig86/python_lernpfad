# Pilot: Messwerte, Export und Auswertung

Für den Pilot sammelt die App Messwerte, nur im Browser. Verschickt wird nichts; Teilnehmende geben ihre Exportdatei selbst weiter.

## Umfang

Vor dem Pilot spielt eine Person den ganzen Pflichtteil einmal durch: [testanleitung.md](testanleitung.md).

Der Pilot umfasst **Etappe 1 „Python und erste Tests“**: die Einführung, „Wie Python tickt“, „Dein erster Robot-Test“, „Datenstrukturen“ und „Tests starten und Fehler finden“, am Ende der Abschluss der Etappe. Lektionen und Zeit stehen in der Tabelle unten. Alles danach ist sichtbar und klickbar, gehört aber nicht zur Auswertung.

## Für Coaches: Zeit und Voraussetzungen

| Etappe | Lektionen | Zeit (Plan aus `dauer_min`) | Läuft |
| --- | --- | --- | --- |
| 1 Python und erste Tests, Pflicht | 18 plus Einführung | etwa 9 Stunden | im Browser |
| 2 Web-Tests schreiben, Pflicht | 22 | etwa 12 Stunden | im Browser |
| 3 Testsuite ausbauen, Vertiefung | 5 | etwa 3 Stunden | im Browser |
| 4 Lokal und im Team, Vertiefung | 9 | etwa 5 Stunden | auf dem eigenen Rechner |
| 5 Keywords in Python, Vertiefung | 28 | etwa 13 Stunden | im Browser, der letzte Block auf dem eigenen Rechner |

Der Pflichtweg (Etappe 1 und 2) dauert mit Einführung rund 22 Stunden, alles rund 43 Stunden. Die Werte sind geschätzt; der Pilot misst die Zeit pro Lektion.

Etappe 1 bis 3 und fast die ganze Etappe 5 brauchen nur einen aktuellen Browser (Chrome oder Edge). Etappe 4 und der Block „Libraries testen“ brauchen auf dem Rechner: Python (getestet mit 3.14), das Recht, Pakete mit pip zu installieren, Zugang zu PyPI hinter dem Proxy, VS Code mit der Erweiterung RobotCode und für die Browser Library Node.js. Das früh mit der IT klären.

## Was die App misst

- **Aktive Zeit pro Schritt** (`aktivSek`, dazu `begonnenAm` und `erledigtAm` im Schrittstand): zählt nur, solange die Seite sichtbar ist und in den letzten zwei Minuten getippt, geklickt oder gescrollt wurde. Ein über Nacht offener Tab verfälscht nichts.
- **Einstufungs-Durchgänge** (`einstufungsLaeufe`, die letzten zehn): Beginn, aktive Zeit gesamt, pro Aufgabe Antwort und Sekunden, Ende (übernommen, verworfen, abgebrochen).
- **Startweg** (`startweg`): der erste gewählte Einstieg, `einfuehrung`, `lektion-1`, `einstufung` oder `niveau`.
- **Fehlerprotokoll** (eigener Schlüssel `python-lernpfad:protokoll:v1`, höchstens 200 Einträge): Fehler der App, Python-Ladefehler und jeder Fehlversuch vor dem ersten PASS mit Meldung und Code (gekürzt auf 2000 Zeichen). Gleiche Meldungen innerhalb von 10 Sekunden zählen einmal.

## Export und Import

- **Export:** oben rechts „Fortschritt“. Zwei Knöpfe:
  - „Sicherung exportieren“: nur der Lernstand (`python-lernpfad-sicherung-<datum>.json`).
  - „Für die Auswertung exportieren“: Lernstand plus Fehlerprotokoll und Umgebung (ausgelieferter Stand, Browser, Fenstergröße; `python-lernpfad-fortschritt-<datum>.json`). **Für den Pilot zählt diese Datei.**
- **Import:** übernimmt nur den Lernstand; Protokoll und Umgebung bleiben auf dem Gerät, auf dem sie entstanden. Liegt schon ein Stand vor, fragt die App erst nach und bietet an, vorher zu sichern.
- „Fortschritt zurücksetzen“ leert auch das Protokoll.
- **Unlesbarer Stand:** Kann die App den gespeicherten Fortschritt nicht lesen, legt sie eine Kopie unter `python-lernpfad:fortschritt:defekt` ab und bietet sie oben zum Herunterladen an.

## Hinweise für Teilnehmende

In die Einladung gehört dieser Satz: „Die Exportdatei enthält deinen Code und deine Fehlversuche. Nur die Pilotleitung sieht sie, sie dient nur dazu, den Kurs zu verbessern.“

Dazu, was im Alltag hilft:

- Immer im selben Browser auf demselben Rechner lernen; der Fortschritt liegt dort.
- Ab und zu „Sicherung exportieren“; die App erinnert daran.
- Am Ende des Pilots „Für die Auswertung exportieren“ und die Datei an die Pilotleitung schicken.

## Auswertung

Die Exportdateien enthalten Code und Browser-Angaben der Teilnehmenden. Sie gehören nie ins Repo, auch nicht der Bericht.

### Im Browser

**https://kehlig86.github.io/python_lernpfad/auswertung.html**, nicht aus der App verlinkt.

1. Exportdateien auf die Seite ziehen oder „Dateien auswählen“.
2. Pro Datei den Namen im Bericht eintragen. Dateien, die noch wie jeder Export heißen, stehen als „Person 1“, „Person 2“ …; doppelte Namen markiert die Seite.
3. Bei Bedarf „Fehlversuche mit Code zeigen“.
4. „Bericht herunterladen“ speichert den Bericht als Markdown.

Die Seite führt dasselbe `scripts/auswertung.py` in Pyodide aus, der Bericht ist derselbe wie auf der Kommandozeile. Die Dateien werden nicht hochgeladen und nicht im Browser gespeichert; neu laden leert die Seite.

### Auf der Kommandozeile

`scripts/auswertung.py` liest die Exportdateien und schreibt einen Bericht als Markdown. Nur Standardbibliothek, getestet mit Python 3.14. Die Dateien vorher nach der Person benennen: Der Dateiname steht im Bericht als Name. Exportdateien in den Ordner `pilot-daten/` legen; er steht in `.gitignore`.

```bash
python3 scripts/auswertung.py pilot-daten/ > pilot-daten/bericht.md   # alle .json im Ordner
python3 scripts/auswertung.py pilot-daten/anna.json --code             # Fehlversuche mit Code
python3 scripts/auswertung.py pilot-daten/ --aggregiert                  # nur Zahlen für alle, ohne Namen
```

### Was der Bericht zeigt

- **Gesamt:** wie viele Etappe 1 und den Pflichtweg erreicht haben, Startwege, Dauer der Einstufung (Median, längste; Ziel um 30, bis 40 Minuten), Dauer pro Lektion (aktive Zeit bis zum Abschluss, Mittel und längste, neben `dauer_min`; „zu lang“ ab dem 1,5-Fachen), nur angefangene Lektionen, Schritte mit Hängern (ab 10 Minuten, ab 4 Versuchen oder mit Musterlösung), häufigste Fehlversuche mit ihren Meldungen, App-Fehler, abgeschlossene Mini-Projekte und Abschlüsse und wie viele davon ohne Tipps und Musterlösung.
- **Angefangen und nur angesehen:** Angefangen ist eine Lektion mit mindestens einem erledigten Schritt oder ab 1 Minute aktiver Zeit. Darunter gilt sie als nur angesehen und zählt in keine Dauer.
- **Pro Person** (nicht mit `--aggregiert`): Stand pro Etappe (abgeschlossen, dazu laut Einstufung überspringbar), Startweg und Umgebung, jeder Einstufungs-Durchgang und bei mehreren der Vergleich pro Thema, Mini-Projekte und Abschlüsse mit der Hilfe dafür, Zeit und Stand pro Lektion, Hänger, jeder Fehlversuch mit Meldung (mit `--code` samt Code), App-Fehler.
- **Uhrzeiten** stehen in der Ortszeit des auswertenden Rechners; der Bericht nennt den Abstand zu UTC.
- Unbrauchbare Dateien und Exporte eines älteren Formats werden gemeldet und übersprungen.
