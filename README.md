# Python-Lernpfad

Ein geführter Lernweg in die Testautomatisierung: erst Python lesen und schreiben, dann Robot Framework im Browser, zuletzt auf dem eigenen Rechner. Für Testerinnen und Tester im Team, die noch nicht programmieren oder erste Erfahrung mit Robot Framework haben.

**Zur App:** https://kehlig86.github.io/python_lernpfad/

Die App läuft komplett im Browser. Python und Robot Framework kommen per Pyodide (WebAssembly) mit, es gibt kein Backend und keinen Login. Der Fortschritt bleibt im Browser der Lernenden.

## Stand

| Stufe | Inhalt | Stand |
| --- | --- | --- |
| 0 | Einstufung: Teil 1 mit 18 Aufgaben, etwa 30 Minuten, danach freiwillige Block-Checks | über Stufe 1 und 2, ab Stufe 1 Block 3 blockweise |
| 1 | Python lesen und schreiben, 7 Blöcke, 37 Lektionen | alle 7 Blöcke fertig, je mit Mini-Projekt; im Pilot getestet werden Block 1 und 2 |
| 2 | Robot Framework im Browser: 6 Blöcke, echtes Robot Framework in der App | im Umbau (Branch `stufe-2-browser`): umgebaute Blöcke im Format von Stufe 1 |
| 3 | Lokal und im Team: Installation, Browser Library, pytest, Abschlussprojekt mit Pipeline | 2 Blöcke, Übungen auf dem eigenen Rechner mit Selbstcheck |

## So lernt man damit

- **Kleine Lektionen** von etwa 25 Minuten: Ausgabe vorhersagen, Code ändern, Fehler finden, selbst schreiben. In Stufe 1 endet jede mit „Wofür in Robot Framework?“.
- **Drei Niveaus** (Einstieg, Basis, Sicher): Alle lernen dasselbe; das Niveau bestimmt, wie viel erklärt wird und wie viel man selbst schreibt.
- **Einstufung** zu Beginn, freiwillig: Was schon sitzt, ist danach als überspringbar markiert, und jede Lektion startet auf dem passenden Niveau.
- **Mini-Projekt** am Ende jedes Blocks: ein fremdes Skript lesen, reparieren und erweitern.
- **Stufe 2** lehrt Robot Framework im Browser, im selben Format wie Stufe 1: echtes Robot Framework läuft in der App und prüft die Aufgaben. Web-Tests übt Block 6 mit einem Übungsbrowser und Selektor-Schritten an Übungsseiten.
- **Stufe 3** wechselt auf den eigenen Rechner: einrichten, VS Code, der erste lokale Lauf, echte Browser Library, pytest, Pipeline; Übungen mit Selbstcheck. Am Ende steht ein eigener Test in der Pipeline des Teams.
- **Wiederholungskarten** kommen in wachsenden Abständen wieder.
- **Fortschritt sichern**: oben rechts „Fortschritt“, dann „Sicherung exportieren“. Mit der Datei geht es auf einem anderen Gerät weiter. Für den Pilot oder eine Fehlermeldung gibt es dort „Für die Auswertung exportieren“ (mit Fehlerprotokoll und Browserangaben).

## Pilot

Für den Pilot misst die App aktive Zeit pro Schritt und protokolliert Fehlversuche, nur im Browser. Teilnehmende geben ihre Exportdatei selbst weiter. Ausgewertet wird im Browser auf der Seite **Pilot auswerten** (https://kehlig86.github.io/python_lernpfad/auswertung.html), ohne Installation und ohne Upload. Details: [docs/pilot.md](docs/pilot.md).

## Mitarbeiten

| Thema | Dokument |
| --- | --- |
| Eine Lektion schreiben oder ändern | [docs/lektionen-schreiben.md](docs/lektionen-schreiben.md) |
| Niveaus, Einstufung, Wiederholung, Startseite | [docs/lernkonzept.md](docs/lernkonzept.md) |
| Aufbau der App, Entscheidungen, Knopf-Konzept | [docs/architektur.md](docs/architektur.md) |
| Lokal starten, Tests, Pipelines, Deployment | [docs/dev-setup.md](docs/dev-setup.md) |
| Messwerte, Export und Auswertung im Pilot | [docs/pilot.md](docs/pilot.md) |

Zum Lernen muss niemand etwas installieren. Lokal starten braucht man nur, um Lektionen zu schreiben oder an der App zu arbeiten. Jede Änderung prüft die Pipeline, bevor sie live geht.

## Aufbau des Repos

| Pfad | Inhalt |
| --- | --- |
| `lessons/` | die Lektionen als Markdown, eine Datei pro Lektion, nach Stufe und Block |
| `src/` | die App (React, TypeScript): `components/` Oberfläche, `lib/` Logik ohne Oberfläche, `auswertung/` die Seite „Pilot auswerten“ |
| `static/` | wird unverändert ausgeliefert: Python-Runner, Worker der App und der Auswertung, Pyodide (beim Bauen kopiert) |
| `tests/` | `kurs/` Lektionen und Kursregeln, `app/` App-Logik, `werkzeuge/` Pipelines, Doku und Auswertung, `e2e/` Browser-Tests |
| `scripts/` | Pyodide kopieren, Pilot-Exporte auswerten, Gegenprobe des Übungsbrowsers mit der echten Browser Library |
| `docs/` | die Dokumente aus der Tabelle oben |
| `.github/` | Workflows (Prüfen und Deploy, Live-Check) und Dependabot |
| `index.html`, `auswertung.html`, `vite.config.ts` | Einstieg der App und der Auswertung, Build; in `vite.config.ts` stehen auch die Vitest-Einstellungen |
| `package.json` | Abhängigkeiten, Befehle, Node-Version, Einstellungen für knip |
| `playwright.config.ts` | Browser-Tests, lokal und in den Pipelines |
| `tsconfig.json` | TypeScript-Einstellungen |

Entstehen lokal und stehen in `.gitignore`: `dist/` (Build), `node_modules/`, `test-results/`, `pilot-daten/` (Exportdateien aus dem Pilot).

## Grenzen

- `input()` geht nicht; Aufgaben arbeiten mit festen Werten.
- Der Fortschritt gilt pro Browser. Safari löscht Website-Daten nach sieben Tagen ohne Besuch; darum erinnert die App ans Sichern.
- Das erste Laden holt etwa 13 MB Pyodide, danach kommt es aus dem Browser-Cache.
- Stufe 3 braucht lokales Python: Die echte Browser Library, Dateien auf dem Rechner und die Pipeline gehen nicht im Browser.
