# Architektur

Eine statische Web-App (React, Vite, TypeScript). Python läuft per Pyodide in einem Web Worker, Robot Framework im selben Worker, der Editor ist Monaco. Lektionen sind Markdown-Dateien im Repo.

## Module

| Teil | Datei | Aufgabe |
| --- | --- | --- |
| Lehrplan | `lessons/lehrplan.json`, `src/lib/lehrplan.ts` | Etappe → Block → Lektion in Lernreihenfolge; Block-ID und Fach (`python`, `robot`, `lokal`), welche Konzepte wo eingeführt werden. Nummern, Block der Lektion und erlaubte Konzepte berechnet `lehrplan.ts` (G-010) |
| Lektionen | `lessons/**/*.md` | Inhalt als Markdown, Prüf-Code inklusive |
| Parser | `src/lib/lektion.ts` | Markdown → Schritte; von App und Tests genutzt |
| Niveau | `src/lib/niveau.ts` | Einstieg / Basis / Sicher pro Lektion |
| Python-Worker | `static/py-worker.mjs` | lädt Pyodide im Web Worker, Robot Framework erst mit dem ersten Robot-Schritt |
| Robot Framework | `static/robot/*.whl` | Wheel von PyPI, wird im Worker entpackt (siehe unten) |
| Übungsbrowser | `static/robot/Uebungsbrowser.py` | eigene Nachbildung einiger Keywords der Browser Library für Übungsseiten (Block 6) |
| Übungsseiten | `vite.config.ts` (`uebungsseiten()`), `static/uebung/verhalten.js` | die `.html`-Beilagen der Lektionen als Seiten unter `uebung/`, für die echte Browser Library im Abschlussprojekt; `verhalten.js` spielt die `data-`-Attribute des Übungsbrowsers nach (F92) |
| Runner | `static/runner.py` | führt Python- und Robot-Code aus, wertet Prüfungen aus, kürzt Tracebacks, deutsche Fehlerhinweise |
| Timeout | `src/lib/pyRunner.ts` | beendet den Worker nach 5 s (Robot: 20 s) und startet ihn neu |
| Fortschritt | `src/lib/fortschritt.ts` | localStorage, Export/Import als JSON, Bereinigung, Migration, Erinnerung zum Sichern, Abgleich zwischen Tabs, dauerhafter Speicher |
| Änderungen | `src/lib/fortschrittReducer.ts` | alle Änderungen am Fortschritt als Aktionen, ohne Browser testbar |
| Fehlerprotokoll | `src/lib/protokoll.ts` | lokaler Ringpuffer für App-Fehler, Python-Ladefehler und Fehlversuche, geht mit dem Export für die Auswertung weiter |
| Aktive Zeit | `src/lib/zeit.ts` | Sekunden pro Schritt und Einstufungsaufgabe, nur sichtbar und ohne Leerlauf |
| Ansicht | `src/lib/ansicht.ts` | Seitenleiste eingeklappt (breit gemerkt, getrennt vom Fortschritt; schmal immer eingeklappt) |
| Ablauf | `src/lib/ablauf.ts` | aktiver Schritt, Sperren, Abschluss |
| Wiederholung | `src/lib/wiederholung.ts` | Leitner-Boxen, Fälligkeit |
| Einstufung | `src/lib/einstufung.ts` | Aufgaben sammeln, auswerten, Freischaltung, überspringbar, Block-Checks (geprüft, sitzt, weiterprüfen) |
| Adresse | `src/lib/route.ts` | Ansicht ↔ Hash (`#/lektion/<id>`, `#/fortschritt`, `#/einstufung/<block-id>`); Browser-Zurück bleibt in der App, mit offenen Einstufungs-Antworten fragt sie erst |
| Kursinhalt | `src/lib/kurs.ts` | Zielbild, Nutzen und Blöcke von Stufe 1 und 2 für die Startseite |
| Startseite | `src/components/Startseite.tsx`, `Weg.tsx` | erster Besuch und Rückkehr, „Dein Weg“ |
| Dein Fortschritt | `src/components/FortschrittSeite.tsx` | oben der Stand je Etappe und die aktive Lernzeit (F127), darunter Sicherung und Export für die Auswertung, importieren, Fehlerprotokoll, zurücksetzen |
| Kopf | `src/components/Kopf.tsx` | Marke, Glossar-Knopf und Navigation (Lernpfad, Fortschritt) als Knopfgruppe |
| Glossar | `src/lib/glossar.ts`, `src/components/Glossar.tsx` | Fachbegriffe mit Erklärung und Lektion, Suche; Flyout rechts, aus jeder Ansicht |
| Änderungsnotiz | `src/lib/aenderungen.ts` | was sich für Teilnehmende geändert hat; Wiederkehrende sehen neue Einträge auf der Startseite, bis „Gelesen“ (eigener Speicherschlüssel, kein Lernstand) |
| Werkbank-Kopf | `src/components/WerkbankKopf.tsx` | Dateiname, Hinweis und Status von Python oder Robot Framework über dem Code |
| Vorhersage | `src/components/Vorhersage.tsx` | Ausgabe vorhersagen und vergleichen, gemeinsam für Lektion, Wiederholung, Einstufung |
| Fehlerseite | `src/components/Fehlergrenze.tsx` | statt weißer Seite: Fortschritt mit Fehlerprotokoll exportieren, neu laden, zurücksetzen |
| Konzept-Analyse | `tests/kurs/konzepte.py` | erkennt per AST, welche Konzepte Code benutzt |
| Auswertung | `scripts/auswertung.py` | Exportdateien des Pilots als Markdown-Bericht, auf der Kommandozeile und auf der Auswertungsseite |
| Auswertungsseite | `auswertung.html`, `src/auswertung/`, `static/auswertung-worker.mjs` | eigene Seite im selben Build: Dateien ablegen, Namen eintragen, Bericht ansehen und herunterladen; nichts verlässt den Browser |
| Einstufung (Ansicht) | `src/components/EinstufungsAnsicht.tsx`, `src/components/einstufung/` | Ablauf und Zustand in der Ansicht; Aufgaben (Vorhersage, Code) und Ergebnis (Gruppen, Knöpfe, Weiterprüfen) in eigenen Dateien |
| Mini-Projekte | `scripts/mini-projekte.mjs` | erzeugt `mini-projekt-<id>.md` aus `<id>.quelle.md` (Diffs gegen ein Skript), beim Start von Vite und Playwright |
| Stile | `src/styles.css`, `src/styles/` | `styles.css` bindet die Bereiche in fester Reihenfolge ein (Kaskade); ein Test meldet Klassen, die im Code nicht vorkommen |

## Laufzeit, Versionen und Browser

| Teil | Version | Wo festgelegt |
| --- | --- | --- |
| Pyodide | 314.0.8 mit Python 3.14.2 | `package.json`, beim Bauen nach `static/pyodide/` kopiert |
| Robot Framework | 7.5.1 (Wheel, reines Python) | `static/robot/`, Prüfsumme im Kurstest |
| Monaco | 0.58 | `package.json` |
| Node für Build und Tests | ab 22 | `package.json` (`engines`) |

- **Browser (G-029):** Jede Pipeline testet die gebaute App vollständig in Chromium und als Smoke-Test (`@live`) in Firefox. Der Live-Check nach jedem Deploy prüft Chromium und das iPhone (WebKit). Edge (Chromium-Unterbau) prüft Tor 1 von Hand auf dem Firmenrechner, lokal mit `PW_EDGE=1`; das Playwright-Image enthält keinen Edge. Nötig sind WebAssembly, Web Worker als ES-Modul und `localStorage`; ohne Speicher warnt ein Banner.
- **Grenzen der Laufzeit:** Ein Lauf bricht nach 5 s ab (Robot Framework 20 s), der Worker startet neu (etwa 2 s); der Code im Editor bleibt. Füllt Code den Speicher, kommt ein `MemoryError` mit deutschem Hinweis, Python läuft danach weiter. Meldet der Worker einen internen Fehler, startet er sicherheitshalber neu. Rekursion fängt der Runner als `RecursionError`, auch mit hochgesetztem Limit erholt sich die Laufzeit. Browser-Tests decken Endlosschleife, Speicherfresser, tiefe Rekursion, Robot-Timeout und einen Ladefehler von Robot Framework ab.
- **Netzwerk aus dem eigenen Code:** Die Content Security Policy (`connect-src 'self'`) gilt für die Seite. Im Worker kann Code der Lernenden über Pyodide (`js.fetch`, `pyodide.http`) trotzdem Anfragen stellen. Das ist gewollt offen: Es ist der eigene Code im eigenen Browser, mit den Rechten der eigenen Sitzung. Lektionen brauchen kein Netzwerk.

## Entscheidungen

- **Kein CDN.** Pyodide, Monaco und Schriften liegen im Build. Die App läuft hinter Netskope und Proxy, solange die eigene Pages-Domain erreichbar ist.
- **Worker statt Haupt-Thread.** Eine Endlosschleife friert die Seite nicht ein. Abbruch per `worker.terminate()`, weil GitHub Pages keine COOP/COEP-Header für SharedArrayBuffer-Interrupts setzen kann. Neustart dauert etwa 2 s.
- **Relative Pfade** (`base: './'`). Funktioniert unter jeder Pages-URL ohne Konfiguration.
- **Gleicher Runner in Browser und CI.** Die Tests laden `static/runner.py` in Pyodide unter Node.
- **Spätes Laden.** Die Startseite kommt ohne Editor und ohne Python aus. Das Haupt-Bundle enthält alle Lektionen (gemessen 28.12.2026: rund 380 KB gzip, 25 ms zum Einlesen aller 79 Lektionen); Monaco (rund 700 KB gzip) und Pyodide (rund 6 MB) laden erst mit der ersten Lektion. Lektionen einzeln nachzuladen hieße, App, Einstufung und Wiederholung asynchron umzubauen, für rund 300 KB auf der Startseite; das lohnt erst bei deutlichem Wachstum. `npm run check:bundle` (auch in der Pipeline) meldet, wenn die Startseite über 450 KB gzip wächst (F137).
- **Content Security Policy** als Meta-Tag (nur im Build, `vite.config.ts`): nur eigene Skripte, keine fremden Server, keine Plugins. Pages können keine Header setzen. Die E2E-Tests schlagen bei jedem CSP-Verstoß fehl.
- **Robuster Fortschritt.** Gespeicherter und importierter Fortschritt wird beim Laden bereinigt: Unbekannte Niveaus, kaputte Schritte oder Karten fliegen raus, statt die App dauerhaft lahmzulegen. Speicherschlüssel `python-lernpfad:fortschritt:v1`: Das `v1` ist historisch und bleibt, sonst wäre gespeicherter Fortschritt weg. Die Formatversion steht im Feld `version` (aktuell 2). Ist der Stand ganz unlesbar, legt `ladeFortschritt()` den Rohwert unter `python-lernpfad:fortschritt:defekt` ab, bevor der leere Stand ihn überschreibt; ein Hinweis bietet die Kopie zum Herunterladen an.
- **Barrierefreiheit.** Nach jedem Schrittwechsel steht der Fokus auf der Überschrift. Texte erfüllen WCAG AA (Kontrast mindestens 4,5:1), Ränder von Bedienelementen mindestens 3:1. Ein E2E-Test prüft neun Ansichten mit axe (WCAG 2.1 AA). Codeblöcke im Text sind per Tastatur erreichbar (`tabindex`), weil sie seitlich scrollen können. Im Editor rückt Tab ein; Esc (ohne offenes Widget) setzt den Fokus auf das nächste Bedienelement, ein Hinweis unten rechts im Editor und das Label für Screenreader sagen das.
- **Editor und eigene Eingaben.** Monaco meldet jede Änderung, die App speichert sie und gibt sie als `wert` zurück. Beim schnellen Tippen kommt dieser Wert oft erst an, wenn schon weitergetippt wurde. `CodeEditor` merkt sich darum eigene Eingaben und setzt nur Werte von außen (Code zurücksetzen, Musterlösung). `autoSurround` ist aus: Sonst setzt Monaco eine markierte Lücke beim Tippen eines Anführungszeichens selbst in Anführungszeichen.
- **Einstufung verlassen.** Antworten liegen bis zum Übernehmen nur in der Ansicht. Kopfzeile und Neuladen fragen deshalb vorher nach (`onOffen` meldet die Zahl an die App).
- **DOMPurify** bereinigt das HTML aus Markdown. Monacos eigene, veraltete DOMPurify-Kopie wird per `overrides` in `package.json` auf dieselbe Version gehoben (`npm audit`: 0 Schwachstellen).
- **Fehlendes Vorwissen.** Solange Lektionen fehlen, zeigt eine Lektion an, welches Vorwissen aus noch nicht fertigen Lektionen sie voraussetzt (`fehlendesVorwissen` in `src/lib/lehrplan.ts`).

## Robot Framework im Browser

Seit Dezember 2026 läuft in Stufe 2 echtes Robot Framework im Browser. Es ist reines Python ohne Abhängigkeiten und läuft deshalb in Pyodide.

- **Auslieferung.** Das Wheel liegt unter `static/robot/` und kommt mit dem Build von der eigenen Pages-Domain, wie Pyodide. Kein CDN, kein neuer Host in `connect-src`. Größe etwa 0,8 MB.
- **Laden.** Ein Schritt mit `sprache=robot` bittet den Worker beim Öffnen, Robot Framework zu laden (`pyRunner.robotVorbereiten`). Der Worker holt das Wheel und `Uebungsbrowser.py`, `installiere_robot()` entpackt das Wheel nach `site-packages` und legt den Übungsbrowser daneben. Bis dahin zeigt der Werkbank-Kopf „Robot Framework lädt …“. Startet der Worker nach einem Timeout neu, lädt er Robot Framework gleich wieder. Scheitert das Laden, zeigt der Werkbank-Kopf „Robot Framework nicht verfügbar“ und darunter einen Hinweis mit dem Grund und „Erneut laden“; ein Lauf meldet dann, dass der Code nicht gelaufen ist.
- **Lauf.** `fuehre_robot_aus()` schreibt den Code und die Beilagen nach `/tmp/robot-lauf/` (Datei im Editor, `tests.robot`, Resource-Dateien, Libraries, Übungsseiten), wechselt dorthin, startet `robot.run` mit Konsole im Speicher (56 Zeichen breit, die App bricht sie nicht um, F121) und ohne `log.html`/`report.html`, liest `output.xml` mit `ExecutionResult` und führt den Prüf-Code aus. Was der Prüf-Code sieht, steht in `docs/lektionen-schreiben.md`.
- **Gemessen** (headless Chromium, lokaler Server, 2 Kerne): Python bereit nach etwa 5,2 s, Robot Framework bereit nach etwa 6,3 s, also etwa 1 s mehr. Ein Lauf dauert 0,2 bis 0,3 s. Über das Netz kommt die Übertragung von 0,8 MB dazu.
- **Grenzen.** `[Timeout]` geht nicht („Timeouts are not supported on this platform.“). Die Bibliotheken `Process`, `Telnet`, `Dialogs` und `Screenshot` gehen nicht; `BuiltIn`, `Collections`, `String`, `DateTime`, `XML` und `OperatingSystem` (Dateien im Speicher des Browsers) gehen. Browser Library und SeleniumLibrary gehen nicht. Für Block 6 gibt es stattdessen den **Übungsbrowser**: Er bildet einige Keywords der Browser Library über Übungsseiten aus `.html`-Dateien nach (eigener HTML-Parser und CSS-Teilmenge in Python, kein XPath, echte Wartezeiten). Am 25.12.2026 mit Browser Library 21.1 verglichen: 32 Fälle, Status gleich, erste Zeile der Meldung gleich bis auf den Library-Namen in Robots Argument-Meldung; alle Aufgaben von Block 6 verhalten sich mit der echten Library wie erwartet. Die Gegenprobe liegt in `scripts/browser-gegenprobe/`. Selektoren mit XPath und die Darstellung der Seite übernimmt der Schritttyp `selektor` im Hauptthread (`src/lib/selektor.ts` gegen ein echtes DOM aus `DOMParser`, gerendert im Shadow DOM, ohne Skripte). Eigene Python-Libraries laufen neben der `.robot`-Datei (Block 5).
- **Log-Ansicht.** Die App zeigt nach jedem Lauf eine eigene Ansicht aus `output.xml` (`src/components/RobotLog.tsx`); ist ein Test rot, ist sie aufgeklappt (F121).
- **`log.html`** lässt sich in der App nicht zeigen: Ein `blob:`-iframe verbietet die CSP (`default-src 'self'`), in einem `srcdoc`-iframe gilt die CSP weiter und blockiert die eingebetteten Skripte („Opening Robot Framework log failed“). Die CSP dafür zu lockern kommt nicht in Frage. Weg für später: eine eigene Ansicht aus `output.xml`, auf Wunsch zusätzlich `log.html` herunterladen (per `rebot`, öffnet lokal ohne CSP).
- **Neue Version.** Wheel von PyPI laden, SHA-256 mit dem Wert auf pypi.org vergleichen, die Datei in `static/robot/` ersetzen, Dateiname in `static/py-worker.mjs` (`ROBOT_WHEEL`) und in `tests/kurs/lektionen.test.ts` (`ROBOT_WHEEL`, `SHA256`) anpassen, `npm test` und die E2E-Tests laufen lassen. Ein Test schlägt fehl, wenn Datei, Hash und Worker nicht zusammenpassen.

## Oberfläche: Kopf und Knöpfe

Entwurf: Design-Canvas „Python-Lernpfad“, Reihe „Kopfleiste A, ausgearbeitet“.

- **Kopf:** links die Marke (zur Startseite), rechts die Navigation als Knopfgruppe „Lernpfad“ und „Fortschritt“. Der gewählte Teil ist dunkel mit gelbem Symbol (`aria-current="page"` auf der Seite selbst, `"true"` in Lektion, Einstufung und Wiederholung). Außerhalb der Lektion fluchtet der Kopf mit der Inhaltsspalte (`--spalte`), in der Lektion geht er über die volle Breite.
- **Oranger Punkt** am Fortschritt, sobald eine abgeschlossene Lektion in keiner Sicherung steckt (`sicherungFaellig`, F131); der Name lautet dann „Fortschritt, noch nicht gesichert“. Der Kasten „Fortschritt sichern“ steht neutral unter den Knöpfen am Lektionsende, nicht davor.
- **Kein Zurück-Link** in Seitenleiste, Einstufung und „Dein Fortschritt“: Das übernimmt die Navigation.
- **Python-Status** steht über dem Code (Werkbank), nicht im Kopf.
- **Knöpfe** (`src/styles/knoepfe.css`):

| Art | Klasse | Aussehen |
| --- | --- | --- |
| Hauptaktion | `.knopf-weiter` | grün, höchstens eine pro Bereich: der nächste Lernschritt |
| Nebenaktion | `.knopf-hell` | weiß, Rand `--knopf-rand` (3,4:1) |
| Textlink | `.knopf-link` | blau unterstrichen, nur im Satz |
| Navigation | `.hauptnav` | Knopfgruppe im Kopf |
| Werkbank | `.knopf-ausfuehren`, `.knopf-leise` | gelb bzw. hell umrandet |

Höhe 40 px, auf dem Handy 44 px, Ecken 8 px.
