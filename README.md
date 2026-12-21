# Python-Lernpfad

Web-App zum Lernen von Python mit dem Ziel Robot Framework. Python läuft per Pyodide (WebAssembly) direkt im Browser. Kein Backend, kein Login: Der Fortschritt bleibt im Browser des Lernenden.

Stand: Durchstich mit einer Lektion (Stufe 1, Block 2, Lektion 3: Dictionaries) in drei Niveaus.

## Schnellstart

```bash
npm ci
npm run dev        # http://localhost:5173
npm test           # Lehrplan und Lektionen gegen echtes Python prüfen
npm run build      # Ausgabe in public/
npm run preview    # gebaute Seite lokal ansehen
```

Voraussetzung: Node.js 22. `npm run dev` und `npm run build` kopieren Pyodide automatisch von `node_modules/` nach `static/pyodide/`.

## Architektur

| Teil | Datei | Aufgabe |
| --- | --- | --- |
| Lehrplan | `lessons/lehrplan.json` | Reihenfolge aller Lektionen, welche Konzepte wo eingeführt werden |
| Lektionen | `lessons/**/*.md` | Inhalt als Markdown, Prüf-Code inklusive |
| Parser | `src/lib/lektion.ts` | Markdown → Schritte; von App und Tests genutzt |
| Niveau | `src/lib/niveau.ts` | Einstieg / Basis / Sicher pro Lektion |
| Python-Worker | `static/py-worker.mjs` | lädt Pyodide im Web Worker |
| Runner | `static/runner.py` | führt Code aus, wertet Prüfungen aus, kürzt Tracebacks |
| Timeout | `src/lib/pyRunner.ts` | beendet den Worker nach 5 s und startet ihn neu |
| Fortschritt | `src/lib/fortschritt.ts` | localStorage + Export/Import als JSON |
| Konzept-Analyse | `tests/konzepte.py` | erkennt per AST, welche Konzepte Code benutzt |

Entscheidungen:

- **Kein CDN.** Pyodide, Monaco und Schriften liegen im Build. Läuft hinter Netskope/Proxy, solange die eigene Pages-Domain erreichbar ist.
- **Worker statt Haupt-Thread.** Eine Endlosschleife friert die Seite nicht ein. Abbruch per `worker.terminate()`, weil GitLab Pages keine COOP/COEP-Header für SharedArrayBuffer-Interrupts setzen kann. Neustart dauert ca. 2 s.
- **Relative Pfade** (`base: './'`). Funktioniert unter jeder Pages-URL ohne Konfiguration.
- **Gleicher Runner in Browser und CI.** Die Tests laden `static/runner.py` in Pyodide unter Node.
- **Ein Grundtext, Hilfen pro Niveau.** Keine drei Textfassungen pro Lektion. Das Niveau steuert Zusatzschritte, Startcode, Tipps und den Hintergrund.

## Niveaus

| | Einstieg | Basis | Sicher |
| --- | --- | --- | --- |
| Zusatzschritte (`niveau=…`) | ja | je nach Schritt | je nach Schritt |
| Startcode | `start-einstieg`, sonst `start` | `start` | `start-sicher`, sonst `start` |
| Tipps | sofort | nach 1 Fehlversuch | nach 2 Fehlversuchen |
| „Warum ist das so?“ | eingeklappt | eingeklappt | offen |

Musterlösung: erst nach 2 Fehlversuchen und wenn alle Tipps aufgedeckt sind.

Das Niveau wählt man pro Lektion in der Seitenleiste. Später setzt der Einstufungstest (Stufe 0) `fortschritt.einstufung` pro Konzept; ohne Handauswahl gilt dann das schwächste Konzept der Lektion. Ohne Einstufung: Einstieg.

Beim Wechsel des Niveaus folgt unveränderter Startcode dem neuen Niveau, eigener Code bleibt. Zusatzschritte sperren nachfolgende Schritte nicht. Wer das Niveau mitten in der Lektion senkt, bleibt an seiner Stelle.

## Lektion schreiben

1. Lektion in `lessons/lehrplan.json` eintragen (falls noch nicht da).
2. Datei unter `lessons/stufe-<n>/<block>/` anlegen. Die App findet sie automatisch.
3. `npm test` laufen lassen.

````markdown
---
id: s1-b02-l03
titel: Dictionaries – nachschlagen statt zählen
stufe: 1
block: 2
block_titel: Datenstrukturen
nummer: 3
dauer_min: 25
fuehrt_ein: [dict, get]
braucht: [print, strings, variablen, listen, index, len]
---

## Zwei Listen, ein Problem {typ=info niveau=einstieg}

Nur für Einstieg sichtbar.

## Schlüssel und Wert {typ=info}

Erklärtext. Code-Blöcke ohne Rolle sind Beispiele.

```markdown hintergrund
Das Warum. Für Einstieg und Basis eingeklappt.
```

## Neue Umgebung QA {typ=aendern}

**Aufgabe:** …

```python start
status = {"DEV": "gruen"}
```

```python start-einstieg
status = {"DEV": "gruen"}

# 1. Lege QA an:
```

```text tipp
Erster Tipp. Beliebig viele, sie werden der Reihe nach aufgedeckt.
```

```python check
pruefe(status.get("QA") == "gelb", "Verständliche Meldung, was noch fehlt.")
```

```python loesung
status = {"DEV": "gruen", "QA": "gelb"}
```
````

Schritt-Typen in PRIMM-Reihenfolge (vorhersagen, ausführen, untersuchen, ändern, selbst schreiben):

| typ | Pflicht-Blöcke | Ablauf |
| --- | --- | --- |
| `info` | – | lesen, weiter |
| `vorhersage` | `code` (optional `erklaerung`) | Ausgabe tippen, ausführen, vergleichen; die erste Vorhersage zählt |
| `aendern` | `start`, `check`, `loesung` | funktionierenden Code an einer Stelle anpassen |
| `luecke` | `start`, `check`, `loesung` | `___` ersetzen |
| `bug` | `start`, `check`, `loesung` | Fehler finden und beheben |
| `schreiben` | `start`, `check`, `loesung` | selbst schreiben |

Optional bei Aufgaben: `start-einstieg`, `start-sicher`, beliebig viele `tipp`. Bei allen Typen: `hintergrund`.

Im `check`-Block verfügbar: alle Namen aus dem Code der Lernenden, `ausgabe` (stdout als String), `code` (Quelltext) und `pruefe(bedingung, meldung)`.

Regeln für den Text:

- ein neues Konzept pro Schritt
- höchstens 3 Sätze, dann Code
- jedes Fachwort beim ersten Auftreten erklären
- nur Konzepte aus früheren Lektionen benutzen (prüft `npm test`)

## Was `npm test` prüft

- Lehrplan: jedes Konzept wird genau einmal eingeführt.
- `braucht` enthält nur Konzepte aus früheren Lektionen.
- Aller gezeigte Code (Beispiele, Startcode, Lösung) nutzt nur `braucht` + `fuehrt_ein`. Erkannt per AST: Schleifen, Funktionen, if, Dictionaries, f-Strings usw. Methoden nur grob.
- Musterlösung besteht, jede Startcode-Variante besteht nicht.
- Vorhersage-Code läuft fehlerfrei.

## Deployment

Beide Pipelines machen dasselbe: Lektionen prüfen, bauen, Default-Branch als statische Seite ausliefern.

**GitHub** (`.github/workflows/pages.yml`)

- Pull Requests: prüfen und bauen.
- Push auf `main`: zusätzlich nach GitHub Pages deployen.
- Einmalig: *Settings → Pages → Source: GitHub Actions*.
- URL: https://kehlig86.github.io/python_lernpfad/

**GitLab** (`.gitlab-ci.yml`)

- Prüft auf jedem Branch und deployt den Default-Branch nach GitLab Pages.
- URL danach unter *Deploy → Pages*. Sichtbarkeit auf Projektmitglieder einschränken: *Settings → General → Visibility → Pages*.

## Grenzen

- `input()` geht nicht; Aufgaben arbeiten mit festen Werten.
- Fortschritt gilt pro Browser. Wechsel des Rechners: exportieren und importieren.
- Ab Stufe 2 (Robot Framework) braucht es lokales Python; Robot Framework läuft nicht im Browser.
- Erstes Laden: ca. 13 MB Pyodide, danach aus dem Browser-Cache.
