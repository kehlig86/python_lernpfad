# Python-Lernpfad

Ein geführter Lernweg in die Testautomatisierung: erst Python lesen und schreiben, dann Robot Framework im Browser, zuletzt auf dem eigenen Rechner. Für Testerinnen und Tester im Team, die noch nicht programmieren oder erste Erfahrung mit Robot Framework haben.

**Zur App:** https://kehlig86.github.io/python_lernpfad/

Die App läuft komplett im Browser. Python und Robot Framework kommen per Pyodide (WebAssembly) mit, es gibt kein Backend und keinen Login. Der Fortschritt bleibt im Browser der Lernenden.

## Stand

| Stufe | Inhalt | Stand |
| --- | --- | --- |
| Einführung | 3 kurze Lektionen (je etwa 15 Minuten) für alle, die noch nie programmiert haben | fertig |
| Einstufung | Teil 1 („Wie Python tickt“ und „Datenstrukturen“): 18 Aufgaben, etwa 30 Minuten; danach freiwillige Block-Checks je Block | Block-Checks für jeden weiteren Python-Block und jeden Robot-Block |
| 1 | Python lesen und schreiben: 7 Blöcke, 37 Lektionen | fertig, jeder Block mit Mini-Projekt |
| 2 | Robot Framework im Browser: 7 Blöcke, 32 Lektionen, echtes Robot Framework 7.5.1 in der App | fertig, jeder Block mit Mini-Projekt; das von „Web-Tests: Warten und Abschluss“ ist der Abschluss, ein Web-Test für den Übungsshop. Nach „Erste Tests“ prüft der Abschluss von Etappe 1 jeden Block der Etappe und empfiehlt weiterzugehen oder einen Block zu wiederholen (F46) |
| 3 | Lokal und im Team: 2 Blöcke, 10 Lektionen. Installation, VS Code mit RobotCode, erster lokaler Lauf, Browser Library, pytest; Abschlussprojekt bis in die Pipeline | fertig, Übungen auf dem eigenen Rechner mit Selbstcheck |

Fachliche Prüfung: Alle Reviews bisher waren KI-Reviews (Stufe 1 Block 4 bis 7 am 25.12.2026, Stufe 2 und 3 am 27.12.2026, Gutachten am 28.12.2026). Status: **KI-geprüft, menschlich: Stichprobe offen.** Vor dem Team-Start liest eine Person mit Robot-Erfahrung Etappe 1 komplett und etwa 10 % von Etappe 2, und mindestens 20 Robot-Beispiele laufen lokal mit Robot Framework 7.5.1.

Das Gutachten vom 28.12.2026 (Note 2,2 für einen Pilot, 2,6 für den Regelbetrieb) hat 30 Befunde (G-001 bis G-030). Umgesetzt (29.12.2026): Texte zum Pflichtweg (P0), neuer Lehrplan mit eigenen Kennungen (P1, alter Fortschritt gilt nicht mehr), Comprehensions raus (P2), Web-Grundlagen vorn in Etappe 2 und „Fehler beschreiben“ (P3), Kursregeln und Browser-Matrix (P4/P5), Lizenzseite und Betriebsdoku (P6).

Offen vor dem Team-Start:

- **Tor 1:** Kai prüft auf dem Firmenrechner in Chrome und Edge (G-003).
- **Menschliche Prüfung:** Robot-Stichprobe, 20 Beispiele lokal mit Robot Framework 7.5.1, Lesetest der Einführung (G-004, G-019, G-021).
- **Klärungen:** Datenschutz und Betriebsrat für die Pilot-Auswertung (G-017), zweite Person für den Betrieb (G-018), Anmeldung per Session, Hausregeln und KI-Mini-Projekt im Team (G-020), Python-Version (G-014).
- **Später:** Spike lokale Tests (G-015).

Details: [docs/betrieb.md](docs/betrieb.md) und der Projektplan.

Die Lernreihenfolge folgt vier **Etappen** (seit 26.12.2026). Die Stufen oben sind das Fach, nicht die Reihenfolge:

| Etappe | Blöcke | Lektionen | Zeit (Plan) |
| --- | --- | --- | --- |
| 1 Grundlagen, Pflicht | „Wie Python tickt“, „Datenstrukturen“, „Erste Tests“ (mit „Fehler beschreiben“) | 17, dazu die Einführung | etwa 8 Stunden |
| 2 Tests schreiben, Pflicht | „Web-Grundlagen“, „Ablaufsteuerung“, „Funktionen und Module“, „Variablen und Daten“, „Eigene Keywords und Struktur“, „Ablauf und Organisation“, „Web-Tests: Warten und Abschluss“ | 33 | etwa 18 Stunden |
| 3 Libraries in Python, Vertiefung | „Fehler und Dateien“, „Klassen“, „Brücke zu Robot Framework“, „Eigene Python-Libraries“ | 18 | etwa 8 Stunden |
| 4 Lokal und im Team, Vertiefung | Stufe 3 | 10 | etwa 6 Stunden |

Die Zeiten kommen aus `dauer_min` im Lehrplan; der Pilot misst sie nach. Geplant ist 1 Stunde Lernzeit pro Woche, für Etappe 1 also etwa 2 Monate.

## So lernt man damit

- **Etappen:** Etappe 1 und 2 sind der gemeinsame Pflichtweg für alle im Team (Beschluss 28.12.2026): verstehen, wo ein Robot-Test bricht, und eigene Tests schreiben. Etappe 3 und 4 vertiefen, mit Betreuung. Nach jedem Block zeigt eine Karte „Block geschafft“, was man jetzt kann.
- **Drei Wege zum Start:** mit der Einführung, direkt mit Lektion 1 oder mit der Einstufung.
- **Kleine Lektionen** von 25 bis 40 Minuten: Ausgabe vorhersagen, Code ändern, Fehler finden, selbst schreiben. In Stufe 1 endet jede mit „Wofür in Robot Framework?“.
- **Drei Niveaus** (Einstieg, Basis, Sicher) in Stufe 1 und 2: Alle lernen dasselbe; das Niveau bestimmt, wie viel erklärt wird und wie viel man selbst schreibt.
- **Einstufung**, freiwillig: Teil 1 zu Beginn, danach ein Block-Check am Block, der an der Reihe ist („Kennst du das schon?“). Was schon sitzt, ist danach als überspringbar markiert, und jede eingestufte Lektion startet auf dem passenden Niveau. Was die Einstufung nicht geprüft hat, läuft auf Einstieg.
- **Mini-Projekt** am Ende jedes Blocks: ein fremdes Skript lesen, reparieren und erweitern.
- **Stufe 2** lehrt Robot Framework im Browser, im selben Format wie Stufe 1: echtes Robot Framework läuft in der App und prüft die Aufgaben. Web-Tests übt Block 6 mit einem Übungsbrowser und Selektor-Schritten an Übungsseiten.
- **Stufe 3** wechselt auf den eigenen Rechner: einrichten, VS Code, der erste lokale Lauf, echte Browser Library, pytest, Pipeline; Übungen mit Selbstcheck. Am Ende steht ein eigener Test in der Pipeline des Teams.
- **Wiederholungskarten** kommen in wachsenden Abständen wieder.
- **Glossar** in der Kopfleiste jeder Ansicht: Fachbegriffe kurz nachschlagen, mit Sprung in die Lektion, die sie einführt.
- **Eigene Adressen:** Jede Ansicht hat einen Link (etwa `#/lektion/der-erste-test`). Browser-Zurück bleibt in der App, Neuladen öffnet dieselbe Ansicht.
- **Fortschritt sichern**: oben rechts „Fortschritt“, dann „Sicherung exportieren“. Mit der Datei geht es auf einem anderen Gerät weiter. Für den Pilot oder eine Fehlermeldung gibt es dort „Für die Auswertung exportieren“ (mit Fehlerprotokoll und Browserangaben).

## Pilot

Der Pilot testet Etappe 1: Einführung, Python Block 1 und 2 und „Erste Tests“ mit Robot Framework. Dafür misst die App aktive Zeit pro Schritt und protokolliert Fehlversuche, nur im Browser. Teilnehmende geben ihre Exportdatei selbst an die Pilotleitung weiter; sie enthält ihren Code und ihre Fehlversuche, und nur die Pilotleitung sieht sie. Ausgewertet wird im Browser auf der Seite **Pilot auswerten** (https://kehlig86.github.io/python_lernpfad/auswertung.html), ohne Installation und ohne Upload. Details: [docs/pilot.md](docs/pilot.md).

Freigaben auf dem Weg ins Team: **Tor 1** ist die Abnahme vor dem Pilot (auch auf dem Firmenrechner), **Tor 2** die Auswertung des Pilots nach Technik, Didaktik und Akzeptanz; danach startet das Team.

## Mitarbeiten

| Thema | Dokument |
| --- | --- |
| Eine Lektion schreiben oder ändern | [docs/lektionen-schreiben.md](docs/lektionen-schreiben.md) |
| Niveaus, Einstufung, Wiederholung, Startseite | [docs/lernkonzept.md](docs/lernkonzept.md) |
| Aufbau der App, Entscheidungen, Knopf-Konzept | [docs/architektur.md](docs/architektur.md) |
| Lokal starten, Tests, Pipelines, Deployment | [docs/dev-setup.md](docs/dev-setup.md) |
| Ausliefern, zurückrollen, Lektion ändern, häufige Fragen, Speicher im Browser | [docs/betrieb.md](docs/betrieb.md) |
| Messwerte, Export und Auswertung im Pilot; Zeit und Voraussetzungen der Etappen für Coaches | [docs/pilot.md](docs/pilot.md) |

Zum Lernen muss niemand etwas installieren. Lokal starten braucht man nur, um Lektionen zu schreiben oder an der App zu arbeiten. Jede Änderung prüft die Pipeline, bevor sie live geht.

## Aufbau des Repos

| Pfad | Inhalt |
| --- | --- |
| `lessons/` | die Lektionen als Markdown, eine Datei pro Lektion unter `<fach>/<block-id>/<id>.md`, Mini-Projekte als Quelle `<id>.quelle.md` (die `.md` wird erzeugt), dazu `lehrplan.json` mit der Reihenfolge (Etappe → Block → Lektion) |
| `src/` | die App (React, TypeScript): `components/` Oberfläche, `lib/` Logik ohne Oberfläche, `auswertung/` die Seite „Pilot auswerten“ |
| `static/` | wird unverändert ausgeliefert: Python-Runner, Worker der App und der Auswertung, `robot/` (Robot-Framework-Wheel und Übungsbrowser), Pyodide (beim Bauen kopiert) |
| `tests/` | `kurs/` Lektionen und Kursregeln, `app/` App-Logik, `werkzeuge/` Pipelines, Doku und Auswertung, `e2e/` Browser-Tests |
| `scripts/` | Pyodide kopieren, Pilot-Exporte auswerten, Gegenprobe des Übungsbrowsers mit der echten Browser Library |
| `docs/` | die Dokumente aus der Tabelle oben |
| `static/lizenzen/` | Lizenztext von Robot Framework für die Seite „Lizenzen und Hinweise“ |
| `.github/` | Workflows (Prüfen und Deploy, Live-Check) und Dependabot |
| `index.html`, `auswertung.html`, `vite.config.ts` | Einstieg der App und der Auswertung, Build; in `vite.config.ts` stehen auch die Vitest-Einstellungen |
| `package.json` | Abhängigkeiten, Befehle, Node-Version, Einstellungen für knip |
| `playwright.config.ts` | Browser-Tests, lokal und in den Pipelines |
| `LICENSE`, `LICENSE-INHALTE.md`, `NOTICE` | Lizenzen: Code Apache-2.0, Inhalte CC BY 4.0, Drittsoftware |
| `tsconfig.json` | TypeScript-Einstellungen |

Entstehen lokal und stehen in `.gitignore`: `dist/` (Build), `node_modules/`, `test-results/`, `pilot-daten/` (Exportdateien aus dem Pilot).

## Grenzen

- `input()` geht nicht; Aufgaben arbeiten mit festen Werten.
- Der Fortschritt gilt pro Browser. Safari löscht Website-Daten nach sieben Tagen ohne Besuch; darum erinnert die App ans Sichern.
- Mehrere Tabs gleichen sich ab: Jeder übernimmt, was der andere speichert. Gleichzeitig in zwei Tabs an derselben Aufgabe zu tippen, bringt trotzdem nichts.
- Die erste Übung lädt etwa 13 MB Pyodide, der erste Robot-Schritt zusätzlich knapp 1 MB Robot Framework; danach kommt beides aus dem Browser-Cache.
- Robot Framework im Browser: Browser Library und SeleniumLibrary gehen nicht, ebenso `[Timeout]` und die Bibliotheken `Process`, `Telnet`, `Dialogs` und `Screenshot`. Web-Tests übt Stufe 2 mit dem Übungsbrowser, einer Nachbildung einiger Keywords der Browser Library für Übungsseiten.
- Stufe 3 braucht lokales Python: Die echte Browser Library, Dateien auf dem Rechner und die Pipeline gehen nicht im Browser.

## Lizenz

Copyright 2026 Kai Ehlig. Der Code steht unter der [Apache License 2.0](LICENSE), die Lektionen und die Dokumentation unter [CC BY 4.0](LICENSE-INHALTE.md): nutzen, teilen und ändern erlaubt, mit Namensnennung. Mitgelieferte Drittsoftware: [NOTICE](NOTICE) und die Seite „Lizenzen und Hinweise“ in der App.
