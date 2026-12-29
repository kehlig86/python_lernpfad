# Entwicklung: lokal starten, testen, ausliefern

Zum Lernen braucht niemand etwas davon: Die App läuft auf GitHub Pages. Lokal starten lohnt sich, um Lektionen zu schreiben oder an der App zu arbeiten. Jede Änderung prüft die Pipeline ohnehin im Pull Request.

## Lokal starten

Voraussetzung: Node.js 22 (steht als `engines` in `package.json`).

```bash
npm ci
npm run dev          # http://localhost:5173, Auswertung unter /auswertung.html
npm test             # Lehrplan, Lektionen und App-Logik prüfen (Vitest + Pyodide)
npm run lint:unused  # ungenutzte Dateien, Exporte und Abhängigkeiten finden (knip)
npm run build        # Ausgabe in dist/
npm run check:bundle # Größe der Startseite nach dem Build (Grenze 450 KB gzip)
npm run preview      # gebaute Seite lokal ansehen
```

`npm run dev` und `npm run build` kopieren Pyodide automatisch von `node_modules/` nach `static/pyodide/`. Vite, Vitest und Playwright erzeugen beim Start die Mini-Projekte aus ihren Quellen (`lessons/**/*.quelle.md`, siehe [lektionen-schreiben.md](lektionen-schreiben.md#quelle-statt-ausgeschriebener-kopien-g-012)); von Hand mit `npm run mini-projekte`.

## Tests

| Was | Befehl | Prüft |
| --- | --- | --- |
| Unit- und Kurstests | `npm test` | alles unter `tests/` außer `e2e/`, siehe nächste Tabelle |
| Ungenutzter Code | `npm run lint:unused` | Dateien, Exporte und Abhängigkeiten, die niemand nutzt |
| Größe der Startseite | `npm run check:bundle` | Haupt-Bundle nach dem Build unter 450 KB gzip (F137) |
| Oberfläche im Browser | `npm run test:e2e` | die gebaute Seite in Chrome; in Pipelines dazu die Tests mit `@live` in Firefox |
| Live-Check | siehe unten | die ausgelieferte Seite |

`tests/` ist nach Zweck gegliedert. Vitest nimmt jede Datei `*.test.ts`, Playwright jede `*.spec.ts` unter `tests/e2e/`.

| Ordner | Prüft |
| --- | --- |
| `tests/kurs/` | Lektionen und Kursregeln ([lektionen-schreiben.md](lektionen-schreiben.md#was-npm-test-an-lektionen-prüft)); `konzepte.py` erkennt per AST, welche Konzepte Code benutzt |
| `tests/app/` | App-Logik, Fortschritt (kaputte oder fremde Werte beim Import werden bereinigt, gültige bleiben), Pilot-Werkzeuge |
| `tests/werkzeuge/` | Pipelines, Links in der Doku, Auswertungsskript und Namen auf der Auswertungsseite |
| `tests/e2e/` | die gebaute App (`lernpfad.spec.ts`) und die Auswertungsseite (`auswertung.spec.ts`) im Browser; gemeinsame Helfer in `hilfen.ts` |

Die Pipeline-Tests (`tests/werkzeuge/pipeline.test.ts`) prüfen: GitHub Actions sind auf Commit-SHAs festgelegt, jeder Job hat ein Zeitlimit, die Playwright-Images in beiden Workflows passen zur Playwright-Version im Lockfile, kein Workflow installiert Browser selbst, der Deploy lädt `dist/` hoch. Außerdem prüfen sie, dass jeder Link in README und `docs/` auf eine vorhandene Datei und Überschrift zeigt.

### End-to-End-Tests

`tests/e2e/lernpfad.spec.ts` testet die gebaute App im Browser, `tests/e2e/auswertung.spec.ts` die Auswertungsseite, in jedem Test ohne Verstoß gegen die Content Security Policy. Abgedeckt sind die Startseite (erster Besuch, Rückkehr), Kopf und Navigation, Lektionen und ihre Aufgabentypen, Einstufung, Wiederholung, Fortschritt sichern, laden und zurücksetzen, die Pilot-Werkzeuge, das Handy-Layout und Barrierefreiheit mit axe. Lücken füllen die Tests meist per `insertText`; ein Test tippt mit echten Tastendrücken, damit Editor-Automatik und schnelles Tippen mitgeprüft sind. Die genaue Liste zeigt `npx playwright test --list`.

```bash
npm run build
npx playwright install chromium     # einmalig
npm run test:e2e
# oder mit vorhandenem Chrome: PW_CHROMIUM_PATH=/usr/bin/google-chrome npm run test:e2e
# zusätzlich als iPhone (WebKit): npx playwright install webkit, dann PW_WEBKIT=1 npm run test:e2e
# Firefox-Smoke: npx playwright install firefox, dann PW_FIREFOX=1; Edge (installierter Microsoft Edge nötig): PW_EDGE=1
```

Browser-Matrix (Beschluss 28.12.2026, G-029): Chromium ist Pflicht und läuft in jeder Pipeline vollständig. Firefox läuft in jeder Pipeline als Smoke-Test (Tests mit `@live`). Tests mit `@iphone` laufen seltener: im Live-Check nach jedem Deploy in WebKit (Safari-Unterbau) mit iPhone-13-Bildschirm. Edge braucht einen installierten Microsoft Edge, den das Playwright-Image nicht hat; Edge prüft darum Tor 1 von Hand auf dem Firmenrechner, lokal geht es mit `PW_EDGE=1`. Das ersetzt kein echtes iPhone, fängt aber die meisten Safari-Probleme ab.

### Live-Check

Tests mit `@live` prüfen die ausgelieferte Seite, in Chrome und als iPhone. Der erste prüft, ob der erwartete Commit ausgeliefert ist: Der Build schreibt ihn als Meta-Tag `lernpfad-version` in die Seite (lokal `lokal`); der Test lädt bis zu 3 Minuten neu, bis das Pages-CDN den neuen Stand liefert.

- `.github/workflows/live-check.yml` läuft nach jedem erfolgreichen Deploy von `main`, montags früh und auf Knopfdruck (*Actions → Live-Check → Run workflow*).
- Von Hand gegen eine beliebige Adresse:

```bash
LIVE_URL=https://kehlig86.github.io/python_lernpfad/ ERWARTETE_VERSION=<commit> npx playwright test
```

Der Live-Check ersetzt nicht den Blick von Hand: Tippen im Editor auf einem echten iPhone und das Firmennetz (Netskope) prüft nur ein Mensch.

## Ausliefern

GitHub Actions prüft, baut und liefert aus; danach prüft der Live-Check die ausgelieferte Seite.

Merken Teilnehmende eine Änderung (neue Inhalte, andere Bedienung), kommt ein kurzer Eintrag in `src/lib/aenderungen.ts`: Wiederkehrende sehen ihn auf der Startseite unter „Neu seit deinem letzten Besuch“, bis sie „Gelesen“ klicken. Interne Umbauten gehören nicht hinein.

**Prüfen und Deploy** (`.github/workflows/pages.yml`)

- Pull Requests: prüfen, bauen, End-to-End-Tests.
- Push auf `main`: zusätzlich nach GitHub Pages deployen, danach Live-Check.
- Actions sind auf Commit-SHAs festgelegt. Dependabot (`.github/dependabot.yml`) schlägt montags Updates für npm und Actions vor; kleine Updates gebündelt.
- Einmalig: *Settings → Pages → Source: GitHub Actions*.
- URL: https://kehlig86.github.io/python_lernpfad/

### Browser in den Pipelines

Alle Jobs mit Browser-Tests laufen im Playwright-Image `mcr.microsoft.com/playwright:v<Version>-noble`. Chromium, Firefox, WebKit und ihre Systempakete sind dort schon installiert; kein Job holt etwas per `apt-get`. Anlass: Am 22.12.2026 hing die Installation auf GitHub zweimal an einer langsamen Paketquelle, einmal über 20 Minuten.

Bei einem Playwright-Update die Image-Version in beiden Workflows mitziehen; ein Test erinnert daran.

### Zeitlimits

Gegen hängende Jobs; ein Test verlangt sie für jeden Job.

| Wo | Limit | Normal |
| --- | --- | --- |
| GitHub `pruefen-und-bauen` | 25 Min, End-to-End 12 | etwa 3 Min |
| GitHub `deploy` | 10 Min | unter 1 Min |
| GitHub `live` | 30 Min, Live-Check 15 | etwa 3 Min |
| Playwright in Pipelines (`globalTimeout`) | 10 Min, live 14 | 1 bis 2 Min |
