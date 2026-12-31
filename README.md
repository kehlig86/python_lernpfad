# Python-Lernpfad

Ein geführter Lernweg in die Testautomatisierung: erst Python lesen und schreiben, dann Robot Framework im Browser, zuletzt auf dem eigenen Rechner. Für Testerinnen und Tester im Team, die noch nicht programmieren oder erste Erfahrung mit Robot Framework haben.

**Zur App:** https://kehlig86.github.io/python_lernpfad/

Die App läuft komplett im Browser. Python und Robot Framework kommen per Pyodide (WebAssembly) mit, es gibt kein Backend und keinen Login. Der Fortschritt bleibt im Browser der Lernenden.

## Inhalt

Der Kurs hat fünf Etappen. Etappe 1 und 2 sind der gemeinsame Pflichtweg für alle im Team, komplett im Browser. Alles danach ist Vertiefung. Python kommt immer kurz bevor Robot Framework es braucht.

| Etappe | Blöcke | Lektionen | Zeit | Läuft |
| --- | --- | --- | --- | --- |
| 1 Python und erste Tests, Pflicht | „Wie Python tickt“, „Dein erster Robot-Test“, „Datenstrukturen“, „Tests starten und Fehler finden“ | 18; dazu die Einführung | etwa 9 Stunden | im Browser |
| 2 Web-Tests schreiben, Pflicht | „Web-Grundlagen“, „Variablen“, „if, for und Funktionen“, „Eigene Keywords“, „Umgebungen und Projektaufbau“, „Warten und Abschluss“ | 22 | etwa 12 Stunden | im Browser |
| 3 Testsuite ausbauen, Vertiefung | „Tags, Ablauf und Testdaten“, „Web-Suite für den Shop“ | 5 | etwa 3 Stunden | im Browser |
| 4 Lokal und im Team, Vertiefung | „Auf dem eigenen Rechner“, „Abschlussprojekt“ | 9 | etwa 5 Stunden | auf dem eigenen Rechner |
| 5 Keywords in Python, Vertiefung | „Schleifen und Auswertung“, „Module“, „Fehler und Dateien“, „Klassen“, „Debugging und Pakete“, „Eigene Python-Libraries“, „Libraries testen“ | 28 | etwa 13 Stunden | im Browser, der letzte Block auf dem eigenen Rechner |

Die Zeiten kommen aus `dauer_min` im Lehrplan. Jede Person lernt in ihrem Tempo; der Stand bleibt gespeichert.

Jede Lektion gehört zu einem Fach: Python, Robot Framework (im Browser, mit echtem Robot Framework 7.5.1) oder Lokal (auf dem eigenen Rechner). Das Fach steht als Etikett am Block.

## So lernt man damit

- **Drei Wege zum Start:** mit der Einführung (3 kurze Lektionen für alle, die noch nie programmiert haben), direkt mit Lektion 1 oder mit der Einstufung.
- **Lektionen** von 15 bis 45 Minuten: Ausgabe vorhersagen, Code ändern, Fehler finden, selbst schreiben.
- **Drei Niveaus** (Einstieg, Basis, Sicher) im Browser: Alle lernen dasselbe; das Niveau bestimmt, wie viel erklärt wird und wie viel man selbst schreibt.
- **Einstufung**, freiwillig: Teil 1 zu Beginn (etwa 30 Minuten), danach ein Block-Check am Block, der an der Reihe ist. Was schon sitzt, ist danach als überspringbar markiert, und jede eingestufte Lektion startet auf dem passenden Niveau.
- **Mini-Projekt** am Ende jedes größeren Blocks: ein fremdes Skript oder eine fremde Testsuite lesen, reparieren und erweitern. Danach zeigt die Karte „Block geschafft“, was man jetzt kann, und bei Python-Blöcken eine Frage zum Erklären im Team.
- **Abschluss von Etappe 1 und 2:** Aufgaben aus jedem Block der Etappe. Der zweite endet mit zwei eigenen Web-Tests ohne Lücken. Danach empfiehlt die App, weiterzumachen oder zuerst einen Block zu wiederholen. Gesperrt wird nichts.
- **Web-Tests** im Browser übt man mit einem Übungsbrowser, der einige Keywords der Browser Library an Übungsseiten nachbildet.
- **Etappe 4** wechselt auf den eigenen Rechner: einrichten, VS Code, der erste lokale Lauf, echte Browser Library, Pipeline; Übungen mit Selbstcheck. Am Ende steht ein eigener Test in der Pipeline des Teams.
- **Wiederholungskarten** kommen in wachsenden Abständen wieder.
- **Glossar** in der Kopfleiste: Fachbegriffe nachschlagen, mit Sprung in die Lektion, die sie einführt.
- **Links:** Jede Ansicht hat eine eigene Adresse (etwa `#/lektion/der-erste-test`). Browser-Zurück bleibt in der App.
- **Fortschritt sichern:** oben rechts „Fortschritt“, dann „Sicherung exportieren“. Mit der Datei geht es auf einem anderen Gerät weiter.

## Pilot

Vor dem Pilot testet eine Person den ganzen Pflichtteil durch: [docs/testanleitung.md](docs/testanleitung.md). Der Pilot selbst umfasst Etappe 1. Die App misst dafür die aktive Zeit pro Schritt und protokolliert Fehlversuche, nur im Browser. Teilnehmende geben ihre Datei („Für die Auswertung exportieren“) selbst an die Pilotleitung weiter. Ausgewertet wird auf der Seite **Pilot auswerten** (https://kehlig86.github.io/python_lernpfad/auswertung.html), ohne Installation und ohne Upload. Details: [docs/pilot.md](docs/pilot.md).

## Mitarbeiten

| Thema | Dokument |
| --- | --- |
| Eine Lektion schreiben oder ändern | [docs/lektionen-schreiben.md](docs/lektionen-schreiben.md) |
| Niveaus, Einstufung, Wiederholung, Startseite | [docs/lernkonzept.md](docs/lernkonzept.md) |
| Aufbau der App, Laufzeit, Knopf-Konzept | [docs/architektur.md](docs/architektur.md) |
| Lokal starten, Tests, Pipelines | [docs/dev-setup.md](docs/dev-setup.md) |
| Ausliefern, zurückrollen, häufige Fragen | [docs/betrieb.md](docs/betrieb.md) |
| Messwerte, Export und Auswertung im Pilot | [docs/pilot.md](docs/pilot.md) |
| Den Pflichtteil vor dem Pilot durchtesten | [docs/testanleitung.md](docs/testanleitung.md) |

Zum Lernen muss niemand etwas installieren. Lokal starten braucht man nur, um Lektionen zu schreiben oder an der App zu arbeiten. Jede Änderung prüft die Pipeline, bevor sie live geht.

## Aufbau des Repos

| Pfad | Inhalt |
| --- | --- |
| `lessons/` | die Lektionen als Markdown, eine Datei pro Lektion unter `<fach>/<block-id>/<id>.md`, Mini-Projekte als Quelle `<id>.quelle.md` (die `.md` wird erzeugt), dazu `lehrplan.json` mit der Reihenfolge (Etappe → Block → Lektion) |
| `src/` | die App (React, TypeScript): `components/` Oberfläche, `lib/` Logik ohne Oberfläche, `styles/` Stile nach Bereichen, `auswertung/` die Seite „Pilot auswerten“ |
| `static/` | wird unverändert ausgeliefert: Python-Runner, Worker der App und der Auswertung, `robot/` (Robot-Framework-Wheel und Übungsbrowser), `lizenzen/`, Pyodide (beim Bauen kopiert) |
| `tests/` | `kurs/` Lektionen und Kursregeln, `app/` App-Logik, `werkzeuge/` Pipelines, Doku, Auswertung und Mini-Projekte, `e2e/` Browser-Tests |
| `scripts/` | Pyodide kopieren, Mini-Projekte erzeugen, Pilot-Exporte auswerten, Gegenprobe des Übungsbrowsers mit der echten Browser Library |
| `docs/` | die Dokumente aus der Tabelle oben |
| `.github/` | Workflows (Prüfen und Deploy, Live-Check) und Dependabot |
| `index.html`, `auswertung.html`, `vite.config.ts` | Einstieg der App und der Auswertung, Build; in `vite.config.ts` stehen auch die Vitest-Einstellungen |
| `package.json` | Abhängigkeiten, Befehle, Node-Version, Einstellungen für knip |
| `playwright.config.ts` | Browser-Tests, lokal und in den Pipelines |
| `LICENSE`, `LICENSE-INHALTE.md`, `NOTICE` | Lizenzen: Code Apache-2.0, Inhalte CC BY 4.0, Drittsoftware |
| `tsconfig.json` | TypeScript-Einstellungen |

Entstehen lokal und stehen in `.gitignore`: `dist/` (Build), `node_modules/`, `test-results/`, `pilot-daten/` (Exportdateien aus dem Pilot), die erzeugten Mini-Projekte.

## Grenzen

- `input()` geht nicht; Aufgaben arbeiten mit festen Werten.
- Der Fortschritt gilt pro Browser. Safari löscht Website-Daten nach sieben Tagen ohne Besuch; darum erinnert die App ans Sichern.
- Mehrere Tabs gleichen sich ab. Gleichzeitig in zwei Tabs an derselben Aufgabe zu tippen, bringt trotzdem nichts.
- Die erste Übung lädt etwa 13 MB Pyodide, der erste Robot-Schritt zusätzlich knapp 1 MB Robot Framework; danach kommt beides aus dem Browser-Cache.
- Robot Framework im Browser: Browser Library und SeleniumLibrary gehen nicht, ebenso `[Timeout]` und die Bibliotheken `Process`, `Telnet`, `Dialogs` und `Screenshot`.
- Etappe 4 braucht lokales Python: Die echte Browser Library, Dateien auf dem Rechner und die Pipeline gehen nicht im Browser.

## Lizenz

Copyright 2026 Kai Ehlig. Der Code steht unter der [Apache License 2.0](LICENSE), die Lektionen und die Dokumentation unter [CC BY 4.0](LICENSE-INHALTE.md): nutzen, teilen und ändern erlaubt, mit Namensnennung. Mitgelieferte Drittsoftware: [NOTICE](NOTICE) und die Seite „Lizenzen und Hinweise“ in der App.
