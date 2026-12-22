# Entwicklung: lokal starten, testen, ausliefern

Zum Lernen braucht niemand etwas davon: Die App läuft auf GitHub Pages. Lokal starten lohnt sich, um Lektionen zu schreiben oder an der App zu arbeiten. Jede Änderung prüft die Pipeline ohnehin im Pull Request.

## Lokal starten

Voraussetzung: Node.js 22.

```bash
npm ci
npm run dev          # http://localhost:5173
npm test             # Lehrplan, Lektionen und App-Logik prüfen (Vitest + Pyodide)
npm run lint:unused  # ungenutzte Dateien, Exporte und Abhängigkeiten finden (knip)
npm run build        # Ausgabe in public/
npm run preview      # gebaute Seite lokal ansehen
```

`npm run dev` und `npm run build` kopieren Pyodide automatisch von `node_modules/` nach `static/pyodide/`.

## Tests

| Was | Befehl | Prüft |
| --- | --- | --- |
| Unit- und Kurstests | `npm test` | Lektionen und Kursregeln ([lektionen-schreiben.md](lektionen-schreiben.md#was-npm-test-an-lektionen-prüft)), App-Logik, Fortschritt (kaputte oder fremde Werte beim Import werden bereinigt, gültige bleiben), Pilot-Werkzeuge und Auswertungsskript, Pipelines |
| Ungenutzter Code | `npm run lint:unused` | Dateien, Exporte und Abhängigkeiten, die niemand nutzt |
| Oberfläche im Browser | `npm run test:e2e` | die gebaute Seite in Chrome, in Pipelines zusätzlich als iPhone |
| Live-Check | siehe unten | die ausgelieferte Seite |

Die Pipeline-Tests (`tests/pipeline.test.ts`) prüfen: GitHub Actions sind auf Commit-SHAs festgelegt, jeder Job hat ein Zeitlimit, die Playwright-Images in beiden Workflows und in `.gitlab-ci.yml` passen zur Playwright-Version im Lockfile, kein Workflow installiert Browser selbst. Außerdem prüfen sie, dass jeder Link in README und `docs/` auf eine vorhandene Datei und Überschrift zeigt.

### End-to-End-Tests

`e2e/lernpfad.spec.ts` testet die gebaute Seite im Browser, in jedem Test ohne Verstoß gegen die Content Security Policy. Abgedeckt sind die Startseite (erster Besuch, Rückkehr), Kopf und Navigation, Lektionen und ihre Aufgabentypen, Einstufung, Wiederholung, Fortschritt sichern, laden und zurücksetzen, die Pilot-Werkzeuge und das Handy-Layout. Die genaue Liste zeigt `npx playwright test --list`.

```bash
npm run build
npx playwright install chromium     # einmalig
npm run test:e2e
# oder mit vorhandenem Chrome: PW_CHROMIUM_PATH=/usr/bin/google-chrome npm run test:e2e
# zusätzlich als iPhone (WebKit): npx playwright install webkit, dann PW_WEBKIT=1 npm run test:e2e
```

Tests mit `@iphone` laufen in Pipelines zusätzlich in WebKit (Safari-Unterbau) mit iPhone-13-Bildschirm. Das ersetzt kein echtes iPhone, fängt aber die meisten Safari-Probleme ab.

### Live-Check

Tests mit `@live` prüfen die ausgelieferte Seite, in Chrome und als iPhone. Der erste prüft, ob der erwartete Commit ausgeliefert ist: Der Build schreibt ihn als Meta-Tag `lernpfad-version` in die Seite (lokal `lokal`); der Test lädt bis zu 3 Minuten neu, bis das Pages-CDN den neuen Stand liefert.

- GitHub: `.github/workflows/live-check.yml` läuft nach jedem erfolgreichen Deploy von `main`, montags früh und auf Knopfdruck (*Actions → Live-Check → Run workflow*).
- GitLab: Job `live-pruefen` nach dem Deploy, nur mit der CI/CD-Variable `LIVE_PRUEFEN=ja`. Ist Pages auf Projektmitglieder beschränkt, kommt der Runner ohne Anmeldung nicht auf die Seite; dann die Variable weglassen.
- Von Hand gegen eine beliebige Adresse:

```bash
LIVE_URL=https://kehlig86.github.io/python_lernpfad/ ERWARTETE_VERSION=<commit> npx playwright test
```

Der Live-Check ersetzt nicht den Blick von Hand: Tippen im Editor auf einem echten iPhone und das Firmennetz (Netskope) prüft nur ein Mensch.

## Ausliefern

Beide Pipelines machen dasselbe: Lektionen prüfen, bauen, den Default-Branch als statische Seite ausliefern, danach die ausgelieferte Seite prüfen.

**GitHub** (`.github/workflows/pages.yml`)

- Pull Requests: prüfen, bauen, End-to-End-Tests.
- Push auf `main`: zusätzlich nach GitHub Pages deployen, danach Live-Check.
- Actions sind auf Commit-SHAs festgelegt. Dependabot (`.github/dependabot.yml`) schlägt montags Updates für npm und Actions vor; kleine Updates gebündelt.
- Einmalig: *Settings → Pages → Source: GitHub Actions*.
- URL: https://kehlig86.github.io/python_lernpfad/

**GitLab** (`.gitlab-ci.yml`)

- Prüft auf jedem Branch (inklusive End-to-End-Tests im Playwright-Image) und deployt den Default-Branch nach GitLab Pages.
- URL danach unter *Deploy → Pages*. Sichtbarkeit auf Projektmitglieder einschränken: *Settings → General → Visibility → Pages*.

### Browser in den Pipelines

Alle Jobs mit Browser-Tests laufen im Playwright-Image `mcr.microsoft.com/playwright:v<Version>-noble`. Chromium, WebKit und ihre Systempakete sind dort schon installiert; kein Job holt etwas per `apt-get`. Anlass: Am 22.12.2026 hing die Installation auf GitHub zweimal an einer langsamen Paketquelle, einmal über 20 Minuten.

Bei einem Playwright-Update die Image-Version in beiden Workflows und in `.gitlab-ci.yml` mitziehen; ein Test erinnert daran.

### Zeitlimits

Gegen hängende Jobs; ein Test verlangt sie für jeden Job.

| Wo | Limit | Normal |
| --- | --- | --- |
| GitHub `pruefen-und-bauen` | 25 Min, End-to-End 12 | etwa 3 Min |
| GitHub `deploy` | 10 Min | unter 1 Min |
| GitHub `live` | 30 Min, Live-Check 15 | etwa 3 Min |
| GitLab, alle Jobs | 20 Min (`pages` 15) | |
| Playwright in Pipelines (`globalTimeout`) | 10 Min, live 14 | 1 bis 2 Min |
