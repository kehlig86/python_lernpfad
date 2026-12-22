# Python-Lernpfad

Web-App zum Lernen von Python mit dem Ziel Robot Framework. Python läuft per Pyodide (WebAssembly) direkt im Browser. Kein Backend, kein Login: Der Fortschritt bleibt im Browser des Lernenden.

Stand: Stufe 1 mit Block 1 (4 Lektionen und Mini-Projekt „Konfig-Skript“) und Block 2 (Listen, Listen ändern und ausschneiden, Dictionaries, Tupel und Sets, Welche Struktur wann?, Mini-Projekt „Testdaten pro Umgebung“), jeweils in drei Niveaus. Die Einstufung (Stufe 0) über Block 1 und 2 ist freigeschaltet: 18 Aufgaben, etwa 30 Minuten.

## Schnellstart

```bash
npm ci
npm run dev        # http://localhost:5173
npm test           # Lehrplan, Lektionen und App-Logik prüfen (Vitest + Pyodide)
npm run lint:unused  # ungenutzte Dateien, Exporte und Abhängigkeiten finden (knip)
npm run build      # Ausgabe in public/
npm run test:e2e   # Oberfläche im Browser testen (Playwright, nach dem Build)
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
| Fortschritt | `src/lib/fortschritt.ts` | localStorage, Export/Import als JSON, Bereinigung, Migration, Erinnerung zum Sichern |
| Fehlerprotokoll | `src/lib/protokoll.ts` | lokaler Ringpuffer für App-Fehler, Python-Ladefehler und Fehlversuche, geht mit dem Export weiter |
| Aktive Zeit | `src/lib/zeit.ts` | Sekunden pro Schritt und Einstufungsaufgabe, nur sichtbar und ohne Leerlauf |
| Ansicht | `src/lib/ansicht.ts` | Seitenleiste eingeklappt (breit gemerkt, getrennt vom Fortschritt; schmal immer eingeklappt) |
| Änderungen | `src/lib/fortschrittReducer.ts` | alle Änderungen am Fortschritt als Aktionen, ohne Browser testbar |
| Ablauf | `src/lib/ablauf.ts` | aktiver Schritt, Sperren, Abschluss |
| Wiederholung | `src/lib/wiederholung.ts` | Leitner-Boxen, Fälligkeit |
| Einstufung | `src/lib/einstufung.ts` | Aufgaben sammeln, auswerten, Freischaltung |
| Kursinhalt | `src/lib/kurs.ts` | Zielbild, Nutzen und Blöcke von Stufe 1 und 2 für die Startseite |
| Startseite | `src/components/Startseite.tsx`, `Weg.tsx` | erster Besuch: Ziel, zwei Wege, „Dein Weg“; danach: weiter, wo du warst, Lernpfad mit Fortschritt |
| Dein Fortschritt | `src/components/FortschrittSeite.tsx` | eigene Seite: exportieren, importieren, Fehlerprotokoll, zurücksetzen |
| Kopf | `src/components/Kopf.tsx` | Marke und Navigation (Lernpfad, Fortschritt) als Knopfgruppe |
| Werkbank-Kopf | `src/components/WerkbankKopf.tsx` | Dateiname, Hinweis und Python-Status über dem Code |
| Vorhersage | `src/components/Vorhersage.tsx` | Ausgabe vorhersagen und vergleichen, gemeinsam für Lektion, Wiederholung, Einstufung |
| Fehlerseite | `src/components/Fehlergrenze.tsx` | statt weißer Seite: Fortschritt exportieren, neu laden, zurücksetzen |
| Konzept-Analyse | `tests/konzepte.py` | erkennt per AST, welche Konzepte Code benutzt |

Entscheidungen:

- **Kein CDN.** Pyodide, Monaco und Schriften liegen im Build. Läuft hinter Netskope/Proxy, solange die eigene Pages-Domain erreichbar ist.
- **Worker statt Haupt-Thread.** Eine Endlosschleife friert die Seite nicht ein. Abbruch per `worker.terminate()`, weil GitLab Pages keine COOP/COEP-Header für SharedArrayBuffer-Interrupts setzen kann. Neustart dauert ca. 2 s.
- **Relative Pfade** (`base: './'`). Funktioniert unter jeder Pages-URL ohne Konfiguration.
- **Gleicher Runner in Browser und CI.** Die Tests laden `static/runner.py` in Pyodide unter Node.
- **Spätes Laden.** Startseite ohne Editor und ohne Python (Haupt-Bundle ca. 260 KB). Monaco und Pyodide laden erst mit der ersten Lektion.
- **Content Security Policy** als Meta-Tag (nur im Build, `vite.config.ts`): nur eigene Skripte, keine fremden Server, keine Plugins. Pages können keine Header setzen. E2E-Tests schlagen bei jedem CSP-Verstoß fehl.
- **Robuster Fortschritt.** Gespeicherter und importierter Fortschritt wird beim Laden bereinigt: unbekannte Niveaus, kaputte Schritte oder Karten fliegen raus, statt die App dauerhaft lahmzulegen. Speicherschlüssel `python-lernpfad:fortschritt:v1`: Das `v1` ist historisch und bleibt, sonst wäre gespeicherter Fortschritt weg. Die Formatversion steht im Feld `version` (aktuell 2).
- **Barrierefreiheit.** Nach jedem Schrittwechsel steht der Fokus auf der Überschrift. Texte erfüllen WCAG AA (Kontrast mindestens 4,5:1, geprüft mit axe).
- **DOMPurify** bereinigt das HTML aus Markdown. Monacos eigene, veraltete DOMPurify-Kopie wird per `overrides` in `package.json` auf dieselbe Version gehoben (`npm audit`: 0 Schwachstellen).
- **Ein Grundtext, Hilfen pro Niveau.** Keine drei Textfassungen pro Lektion. Das Niveau steuert Zusatzschritte, Startcode, Tipps und den Hintergrund.

## Niveaus

Einstieg ergänzt einzelne Werte in fertigem Code. Ab Basis wird selbst geschrieben. Je höher das Niveau, desto weniger Lesen und desto mehr Schreiben.

| | Einstieg | Basis | Sicher |
| --- | --- | --- | --- |
| Für wen | „Ich fange gerade an.“ | „Ich kenne die Grundbegriffe.“ | „Ich lese Python und will es anwenden.“ |
| Erklärung | ausführlich, mit Aufwärm-Schritt | kurz | kompakt, „Warum“ aufgeklappt |
| Vorhersagen | 2 | 1 | 0–1 |
| Schreibaufgabe | 1, Gerüst mit Lücken: einzelne Werte in `___` ergänzen | 1, Gerüst mit Kommentaren: ganze Zeilen selbst schreiben | 2, frei: normal + Herausforderung mit Sonderfällen |
| Startcode | `start-einstieg`, sonst `start` | `start` | `start-sicher`, sonst `start` |
| Tipps | sofort | nach 1 Fehlversuch | nach 2 Fehlversuchen |

Musterlösung: erst nach 2 Fehlversuchen und wenn alle Tipps aufgedeckt sind.

Welches Niveau gilt: für diese Lektion gewählt (Seitenleiste) > Einstufungstest (Stufe 0) > allgemein gewählt (Einstufungsseite oder „Ändern“ auf der Startseite) > Einstieg. Nach jeder Lektion schlägt die App ein anderes Niveau vor, wenn alles glatt lief oder öfter die Musterlösung nötig war.

Beim Wechsel des Niveaus folgt unveränderter Startcode dem neuen Niveau, eigener Code bleibt. Zusatzschritte (mit `niveau=…`) sperren nachfolgende Schritte nicht.

## Kopf und Knöpfe

Entwurf: Design-Canvas „Python-Lernpfad“, Reihe „Kopfleiste A, ausgearbeitet“.

- **Kopf**: links die Marke (zur Startseite), rechts die Navigation als Knopfgruppe „Lernpfad“ und „Fortschritt“. Der gewählte Teil ist dunkel mit gelbem Symbol (`aria-current="page"` auf der Seite selbst, `"true"` in Lektion, Einstufung und Wiederholung). Außerhalb der Lektion fluchtet der Kopf mit der Inhaltsspalte (`--spalte`), in der Lektion geht er über die volle Breite.
- **Oranger Punkt** am Fortschritt, solange Geschafftes in keiner Sicherung steckt (`sicherungFaellig`); der Name lautet dann „Fortschritt, noch nicht gesichert“.
- **Kein Zurück-Link** in Seitenleiste, Einstufung und „Dein Fortschritt“: Das übernimmt die Navigation.
- **Python-Status** steht über dem Code (Werkbank), nicht im Kopf.
- **Knöpfe** (`src/styles.css`, Abschnitt Knöpfe): Hauptaktion grün (`.knopf-weiter`, höchstens eine pro Bereich), Nebenaktion weiß mit Rand `--knopf-rand` (3,4:1, `.knopf-hell`), Textlink blau unterstrichen nur im Satz (`.knopf-link`), Navigation (`.hauptnav`), auf der Werkbank gelb (`.knopf-ausfuehren`) und hell umrandet (`.knopf-leise`). Höhe 40 px, Handy 44, Ecken 8 px.

## Startseite

- **Erster Besuch** (kein Startweg, keine Lektion, keine Einstufung): Ziel „Von null zum eigenen Robot-Test“ mit einem Beispieltest, dann „Wo fängst du an?“ mit zwei Wegen („Mit Lektion 1 starten“, „Zur Einstufung“), dann „Dein Weg“: Einstufung (freiwillig), Stufe 1 und Stufe 2 untereinander, jeweils mit Nutzen und Blöcken. Fertige Blöcke sind als bereit markiert; die Lektionen von Block 1 und 2 stehen in einer aufklappbaren Liste.
- **Danach**: oben die Karte „Weiter, wo du warst“ (oder „Als Nächstes“), fällige Wiederholungen, Erinnerung zum Sichern; darunter „Dein Weg“ mit allgemeinem Niveau („Ändern“, „Einstufung machen“), den Lektionen pro Block, abgeschlossene Blöcke zugeklappt.
- **Einstufungsseite**: Ablauf in drei Schritten, Kasten „Ganz neu bei Python?“ (nur beim ersten Besuch), darunter die drei Niveaus zum Selbstwählen. Während der ersten drei Aufgaben steht dort, dass Überspringen in Ordnung ist.
- **Startweg** (`startweg` im Fortschritt: `lektion-1`, `einstufung` oder `niveau`): der erste gewählte Weg, für die Pilot-Auswertung. Ändert `geaendertAm` nicht.

## Wiederholung

Jede Lektion bringt Wiederholungskarten mit: kurzer Code, Lernende sagen die Ausgabe voraus. Nach dem Abschluss einer Lektion werden ihre Karten angelegt, ab morgen fällig. Lief die Lektion holprig (Musterlösung oder falsche Vorhersage), sind sie sofort fällig. Richtig beantwortete Karten kommen nach 1, 3, 7, 14, 30 Tagen wieder (Leitner), falsche am nächsten Tag. Fällige Karten zeigt die Startseite und der Beginn jeder neuen Lektion.

## Einstufung (Stufe 0)

Der Einstufungstest setzt sich aus den Einstufungsaufgaben der Lektionen zusammen (Abschnitte mit `zweck=einstufung`), erste Version: Block 1 und 2 in Lernreihenfolge.

- Ablauf: keine Tipps, keine Musterlösung. Bei Vorhersagen zählt die erste, Codeaufgaben haben 2 Versuche. „Weiß ich nicht“ und „Einstufung beenden“ gehen jederzeit. Fehlschläge erscheinen neutral („NOTIERT“, „NOCH NICHT“), nicht als rotes FAIL.
- Abbruch-Angebot: Waren die ersten drei Themen ohne einen Treffer, bietet die Einstufung beim nächsten Themenwechsel an, aufzuhören und mit Lektion 1 zu starten.
- Dauer-Schätzung: Vorhersage etwa 1 Minute, Codeaufgabe etwa 2,5 Minuten.
- Bewertung pro Lektion: alle Aufgaben richtig und mindestens zwei = Sicher (überspringbar), mindestens die Hälfte = Basis, sonst Einstieg. Das Ergebnis gilt für jedes Konzept, das die Lektion einführt (`fortschritt.einstufung`), und wird erst mit dem Übernehmen gespeichert: „Übernehmen und starten“ öffnet direkt den empfohlenen Start, „Nur übernehmen“ führt zum Lernpfad.
- Allgemeines Niveau: Es gilt für alles, was die Einstufung nicht abdeckt (Mini-Projekte, spätere Blöcke). Das Ergebnis schlägt das häufigste Niveau der eingestuften Lektionen vor (bei Gleichstand das niedrigere); weicht es vom bisherigen ab, setzt ein vorausgewähltes Häkchen es mit.
- Niveau einer Lektion: eigene Wahl pro Lektion > Einstufung > allgemeines Niveau > Einstieg.
- Sitzen alle Konzepte einer Lektion, zeigt der Lernpfad sie als „überspringbar“. Ein Mini-Projekt ist überspringbar, wenn jede reguläre Lektion seines Blocks es ist; das Ergebnis bietet es dann als freiwillige Praxisprobe an. Abgehakt wird nichts.
- Freischaltung: Die Einstufung erscheint auf der Startseite, sobald alle regulären Lektionen aus Block 1 und 2 vorhanden sind (Mini-Projekte zählen nicht). Vorher lässt sie sich über `?vorschau=einstufung` ausprobieren.

## Pilot-Auswertung: Zeit und Fehlerprotokoll

Für den Pilot sammelt die App Messwerte, nur im Browser. Verschickt wird nichts; Teilnehmende geben ihre Exportdatei selbst weiter.

- **Aktive Zeit pro Schritt** (`aktivSek`, dazu `begonnenAm` und `erledigtAm` im Schrittstand): zählt nur, solange die Seite sichtbar ist und in den letzten zwei Minuten getippt, geklickt oder gescrollt wurde. Ein über Nacht offener Tab verfälscht nichts.
- **Einstufungs-Durchgänge** (`einstufungsLaeufe`, die letzten zehn): Beginn, aktive Zeit gesamt, pro Aufgabe Antwort und Sekunden, Ende (übernommen, verworfen, abgebrochen).
- **Fehlerprotokoll** (eigener Schlüssel `python-lernpfad:protokoll:v1`, höchstens 200 Einträge): Fehler der App (Fehlerseite, unbehandelte Fehler und Promises; Rauschen wie ResizeObserver gefiltert), Python-Ladefehler und jeder Fehlversuch vor dem ersten PASS mit Meldung und Code (gekürzt auf 2000 Zeichen). Gleiche Meldungen innerhalb von 10 Sekunden zählen einmal.
- **Export**: Lernstand plus `protokoll` und `umgebung` (ausgelieferter Stand, Browser, Fenstergröße). Die Seite „Dein Fortschritt“ (Navigation oben rechts: „Fortschritt“) sagt das neben „Exportieren“ und zeigt die letzten 20 Protokolleinträge.
- **Import**: übernimmt nur den Lernstand; Protokoll und Umgebung bleiben auf dem Gerät, auf dem sie entstanden. „Fortschritt zurücksetzen“ leert auch das Protokoll.

Auswertung der Exportdateien (nur Standardbibliothek, Python 3.10+, Ausgabe Markdown):

```bash
python3 scripts/auswertung.py pilot/ > bericht.md        # alle .json im Ordner, Dateiname = Name im Bericht
python3 scripts/auswertung.py pilot/anna.json --code     # Fehlversuche mit Code
```

- **Gesamt**: Startwege, Dauer der Einstufung (Median, längste; Ziel um 30, bis 40 Minuten), aktive Zeit pro Lektion (Mittel, längste; Ziel im Mittel höchstens 30 Minuten), Schritte mit Hängern (ab 10 Minuten, ab 4 Versuchen oder mit Musterlösung), häufigste Fehlversuche, App-Fehler.
- **Pro Person**: Startweg und Umgebung, jeder Einstufungs-Durchgang, was laut Einstufung überspringbar ist, Zeit pro Lektion, Hänger, jeder Fehlversuch mit Meldung (mit `--code` samt Code), App-Fehler.
- Tests: `tests/auswertung.test.ts` führt das Skript in Pyodide aus.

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
dauer_min: 30
version: 2
fuehrt_ein: [dict, get]
braucht: [print, strings, variablen, listen, index, len]
ziele:
  - Werte in einem Dictionary über ihren Schlüssel nachschlagen
  - Mit .get() nachschlagen, ohne dass das Programm abstürzt
---

## Zwei Listen, ein Problem {id=zwei-listen typ=info niveau=einstieg}

Nur für Einstieg sichtbar.

## Was gibt der Code aus? {id=len-vorhersagen typ=vorhersage}

```python code
status = {"DEV": "gruen", "INT": "gelb"}
print(len(status))
```

```text denkfehler
4
---
`len()` zählt die Paare, nicht die einzelnen Werte.
```

## Server-Steckbrief {id=server-steckbrief typ=schreiben alt=selbst-schreiben-server-steckbrief}

**Aufgabe:** …

```python start-einstieg
server = {"name": ___, "port": ___}
print(server[___])
```

```python start
server = {
    # Einträge name und port
}
# Port ausgeben
```

```python start-sicher
# Dein Code
```

```text tipp
Erster Tipp. Beliebig viele, sie werden der Reihe nach aufgedeckt.
```

```python check
pruefe(server.get("port") == 8443, "Verständliche Meldung, was noch fehlt.")
```

```python loesung
server = {"name": "INT", "port": 8443}
print(server["port"])
```

```python falsch
server = {"name": "INT", "port": "8443"}
print(server["port"])
```

```markdown merksatz
Text steht in Anführungszeichen, Zahlen nicht.
```

## Herausforderung: … {id=herausforderung typ=schreiben niveau=sicher}

…

## Wofür in Robot Framework? {id=robot typ=robot}

```robot
&{SERVER}    name=INT    port=8443
```

## Wiederholung {typ=karten}

```python karte
status = {"DEV": "gruen"}
print(status.get("PROD", "fehlt"))
```
````

Schritt-Typen in PRIMM-Reihenfolge (vorhersagen, ausführen, untersuchen, ändern, selbst schreiben):

| typ | Pflicht-Blöcke | Ablauf |
| --- | --- | --- |
| `info` | – | lesen, weiter |
| `vorhersage` | `code` (optional `erklaerung`, `denkfehler`) | Ausgabe tippen, ausführen, vergleichen; die erste Vorhersage zählt |
| `aendern` | `start`, `check`, `loesung` | funktionierenden Code an einer Stelle anpassen |
| `luecke` | `start`, `check`, `loesung` | `___` ersetzen |
| `bug` | `start`, `check`, `loesung` | Fehler finden und beheben |
| `schreiben` | `start`, `check`, `loesung` | selbst schreiben |
| `robot` | – | „Wofür in Robot Framework?“, immer der letzte Schritt |

Pflicht bei Aufgaben außerdem: mindestens ein `falsch` (typische falsche Lösung, die die Prüfung ablehnen muss) und ein `merksatz` (erscheint nach dem PASS). Schreibaufgaben brauchen zusätzlich mindestens ein `richtig`: eine andere richtige Lösung, so wie Lernende sie schreiben (neu zuweisen wie `name = name.upper()`, Zwischenvariable, andere Schreibweise). Die Prüfung muss sie annehmen; Lernende sehen sie nie. Optional: `start-einstieg`, `start-sicher`, beliebig viele `tipp`. Bei allen Typen außer `robot`: `hintergrund`.

Mini-Projekte am Blockende tragen `art: projekt` im Frontmatter (und im Lehrplan); der Titel beginnt mit „Mini-Projekt:“, entscheidend ist aber `art`.

Überschrift: `id=` ist Pflicht und ändert sich nie, der Fortschritt hängt daran. Muss eine ID doch wechseln, kommt die alte in `alt=`, ihr Fortschritt wird übernommen. Ändert sich der Inhalt einer Lektion so, dass gespeicherter Code nicht mehr passt, wird `version:` im Frontmatter erhöht: Gespeicherter Code offener Schritte wird dann verworfen, erledigte Schritte bleiben erledigt. `denkfehler`: typische falsche Vorhersage, dann `---`, dann die Erklärung. Der Vergleich ignoriert Leerzeichen am Zeilenende und Anführungszeichen um ganze Zeilen. Innerhalb von `[ ]`, `( )` und `{ }` zählen Anführungszeichen und Leerzeichen nicht: `["b", "c"]` gilt wie `['b', 'c']`, die App zeigt dann die genaue Schreibweise. Ein Denkfehler muss sich auch in diesem lockeren Vergleich von der echten Ausgabe unterscheiden, das prüft `npm test`.

Einstufungsaufgaben: Ein Abschnitt mit `zweck=einstufung` in der Überschrift erscheint nicht im Lektionsablauf. Er ist eine Aufgabe für den späteren Einstufungstest (Stufe 0) und prüft die neuen Konzepte der Lektion. Erlaubt sind `vorhersage`, `luecke`, `bug`, `aendern` und `schreiben`, nur mit `start` (keine Niveau-Varianten), ohne `niveau` und ohne Pflicht-`merksatz`. Die Abschnitte stehen am Ende der Datei:

```markdown
## Einstufung: Syntaxfehler reparieren {id=einstufung-syntaxfehler-reparieren typ=bug zweck=einstufung}
```

Im `check`-Block verfügbar: alle Namen aus dem Code der Lernenden, `ausgabe` (stdout als String), `code` (Quelltext), `pruefe(bedingung, meldung)` und `nochmal(**variablen)`.

`nochmal()` führt den Code der Lernenden erneut aus und ersetzt dabei die erste Zuweisung auf oberster Ebene an jeden genannten Namen durch den neuen Wert. Spätere Zuweisungen wie `name = name.upper()` bleiben und rechnen mit dem neuen Wert weiter. Ergebnis: alle Variablen plus `ausgabe`. So prüft man das Verhalten, statt Code-Text zu durchsuchen:

```python
fall = nochmal(int_config={"timeout": 10})
pruefe(fall.wirksam["timeout"] == 10, "Funktioniert dein Code auch mit anderen Daten?")
```

Regeln für Prüfungen:

- Testdaten eindeutig wählen: Prüft man eine Ausgabe, darf kein anderer Wert im Code dieselbe Ausgabe erzeugen (nicht `INT` und `QA` beide `gelb`).
- Verhalten prüfen (`ausgabe`, Variablen, `nochmal`), nicht Code-Text (`"30" in code`). Ausnahme: Die Aufgabe dreht sich um den Code selbst, etwa „mach die Zeile zum Kommentar“ oder „mit einem einzigen `print()`“.
- Typische Fehler als `falsch` hinterlegen; die Pipeline stellt sicher, dass die Prüfung sie ablehnt.
- Andere richtige Lösungen als `richtig` hinterlegen; die Pipeline stellt sicher, dass die Prüfung sie annimmt. Prüfungen in beide Richtungen ausprobieren: Wird Falsches abgelehnt? Wird anders geschriebenes Richtiges angenommen?
- In `nochmal()` alle Eingaben variieren, die das Ergebnis beeinflussen (nicht nur `bestanden`, auch `gesamt`). Sonst besteht eine Lösung mit fest eingetragener Zahl.

Regeln für den Text:

- ein neues Konzept pro Schritt
- höchstens 3 Sätze, dann Code
- jedes Fachwort beim ersten Auftreten erklären
- nur Konzepte aus früheren Lektionen benutzen (prüft `npm test`)
- Einstieg-Lücken: mindestens eine Lücke pro Aufgabe verlangt Nachdenken (welcher Schlüssel?), nicht nur Abschreiben aus der Aufgabe

## Was `npm test` prüft

- Lehrplan: jedes Konzept wird genau einmal eingeführt; jeder Block endet mit einem Mini-Projekt (`art: projekt`, Titel „Mini-Projekt: …“, keine neuen Konzepte).
- `braucht` enthält nur Konzepte aus früheren Lektionen.
- Aller gezeigte Code (Beispiele, Startcode, Lösung, Karten, Einstufungsaufgaben) und jede `richtig`-Lösung nutzt nur `braucht` + `fuehrt_ein`. Erkannt per AST: Schleifen, Funktionen, if, Dictionaries, f-Strings usw. Methoden nur grob. Absichtlich kaputter Startcode (Syntaxfehler) wird übersprungen; die Musterlösung daneben wird geprüft.
- Musterlösung und jede `richtig`-Lösung bestehen, jede Startcode-Variante und jede `falsch`-Lösung besteht nicht; jede Aufgabe hat einen Merksatz, jede Schreibaufgabe mindestens ein `richtig`.
- Vorhersage-Code und Karten laufen fehlerfrei, Denkfehler weichen von der echten Ausgabe ab.
- Pipelines: GitHub Actions sind auf Commit-SHAs festgelegt; das Playwright-Image in `.gitlab-ci.yml` passt zur Playwright-Version im Lockfile.
- Fortschritt: kaputte oder fremde Werte beim Import werden bereinigt, gültige bleiben unverändert.
- Kursregeln:
  - 1 bis 3 Lernziele
  - genau ein `robot`-Schritt, als letzter Schritt, für alle Niveaus
  - mindestens eine Aufgabe `schreiben` auf jedem Niveau
  - Einstieg: `start-einstieg` einer Schreibaufgabe ist die Musterlösung mit Lücken `___`; jede Lücke ist ein einzelner Wert (eine Zeile, höchstens 40 Zeichen; Kommentarzeilen zählen nicht)
  - Basis und Sicher: kein `___` im Startcode von Schreibaufgaben
  - das Gerüst nimmt ab: Codezeilen im Startcode Einstieg > Basis > Sicher
  - Sicher: mindestens zwei Schreibaufgaben
  - Lesen nimmt von Einstieg zu Sicher ab, Schreiben nimmt zu
  - mindestens 2 Wiederholungskarten
  - 1 bis 2 Einstufungsaufgaben, die mindestens ein neues Konzept der Lektion nutzen; sie werden geprüft wie Aufgaben (Lösung besteht, Startcode und `falsch` nicht)
  - Mini-Projekt (`art: projekt`, letzte Lektion jedes Blocks): keine neuen Konzepte, keine Einstufungsaufgaben, mindestens ein gezeigtes Skript mit 20 oder mehr Codezeilen. Das Skript steht in vielen Blöcken; jede Zeile des Skripts aus der Vorhersage darf nur in höchstens einem Drittel der Kopien anders sein. So fällt auf, wenn eine Änderung nicht in alle Kopien übernommen wurde.

## End-to-End-Tests

`e2e/lernpfad.spec.ts` testet die gebaute Seite im Browser, in jedem Test ohne Verstoß gegen die Content Security Policy: Startseite beim ersten Besuch ohne Python und nach einer Pause mit „Weiter“, Lektion 1 (Syntaxfehler reparieren, Zeile per Kommentar abschalten), Kopf (Navigation mit aktueller Seite, oranger Punkt bis zum Export, kein Python-Status im Kopf), Fortschritt zurücksetzen (Seite „Dein Fortschritt“, erst nach Rückfrage), Einstufung (Einstiegsseite mit Kasten für Einsteiger und gewähltem Startweg; Ablauf bis zum übernommenen Ergebnis mit Niveau-Vorschlag; Abbruch-Angebot mit „Übernehmen und starten“; Weiter-Knöpfe breit neben dem Text, schmal unter der Werkbank), Niveau selbst wählen und später ändern, Pilot (Fehlversuch im Fehlerprotokoll, Exportdatei mit Protokoll, Umgebung und aktiver Zeit), Listen (Vorhersage in anderer Listen-Schreibweise, deutscher Indexfehler), Welche Struktur wann? (deutscher Hinweis auf die falsche Ebene), Mini-Projekte Block 1 und 2 (deutscher Fehlerhinweis, Reparatur an der Abbruchstelle wird abgelehnt, an der Ursache angenommen), Seitenleiste (einklappen, gemerkt nach dem Neuladen; Handy: Aufgabe oben, Schritte aufklappbar), Tipps unter der Werkbank, Erinnerung zum Sichern mit Export, Lückenaufgabe mit falscher und richtiger Antwort, Denkfehler, Abbruch einer Endlosschleife, Herausforderung mit versteckten Testfällen, Migration alter Fortschrittsdaten, Abschluss und Wiederholung.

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

## Deployment

Beide Pipelines machen dasselbe: Lektionen prüfen, bauen, Default-Branch als statische Seite ausliefern, danach die ausgelieferte Seite prüfen (Live-Check, siehe oben).

**GitHub** (`.github/workflows/pages.yml`)

- Pull Requests: prüfen, bauen, End-to-End-Tests.
- Push auf `main`: zusätzlich nach GitHub Pages deployen.
- Actions auf Commit-SHAs festgelegt. Dependabot (`.github/dependabot.yml`) schlägt montags Updates für npm und Actions vor; kleine Updates gebündelt. Bei einem Playwright-Update das Image in beiden Workflows und in `.gitlab-ci.yml` mitziehen (ein Test erinnert daran).
- Einmalig: *Settings → Pages → Source: GitHub Actions*.
- URL: https://kehlig86.github.io/python_lernpfad/

**GitLab** (`.gitlab-ci.yml`)

- Prüft auf jedem Branch (inkl. End-to-End-Tests im Playwright-Image) und deployt den Default-Branch nach GitLab Pages.
- URL danach unter *Deploy → Pages*. Sichtbarkeit auf Projektmitglieder einschränken: *Settings → General → Visibility → Pages*.

**Zeitlimits** (gegen hängende Jobs; ein Test in `tests/pipeline.test.ts` verlangt sie für jeden Job)

| Wo | Limit | Normal |
| --- | --- | --- |
| GitHub `pruefen-und-bauen` | 25 Min, End-to-End 12 | etwa 3 Min |
| GitHub `deploy` | 10 Min | unter 1 Min |
| GitHub `live` | 30 Min, Live-Check 15 | etwa 3 Min |
| GitLab, alle Jobs | 20 Min (`pages` 15) | |
| Playwright in Pipelines (`globalTimeout`) | 10 Min, live 14 | 1 bis 2 Min |

Browser auf GitHub: Beide Jobs mit Browser-Tests laufen im Playwright-Image `mcr.microsoft.com/playwright:v<Version>-noble` (wie in GitLab). Chromium, WebKit und ihre Systempakete sind dort schon installiert; der Job holt nichts per `apt-get`. Anlass: Am 22.12. hing die Installation zweimal an einer langsamen Paketquelle, einmal über 20 Minuten. Bei einem Playwright-Update die Image-Version in beiden Workflows und in `.gitlab-ci.yml` mitziehen; ein Test erinnert daran.

## Grenzen

- `input()` geht nicht; Aufgaben arbeiten mit festen Werten.
- Fortschritt gilt pro Browser. Wechsel des Rechners: exportieren und importieren. Safari löscht Website-Daten nach sieben Tagen Nutzung ohne Besuch der Seite; deshalb erinnert der Abschluss einer Lektion ans Sichern, solange Geschafftes in keinem Export steckt (nach einem Export frühestens nach einer Woche wieder, und nur wenn Neues dazukam).
- Zurücksetzen: oben rechts „Fortschritt“ → „Fortschritt zurücksetzen …“ (mit Rückfrage und Hinweis auf den Export). Löscht nur die Daten dieser App, nicht die anderer Seiten unter derselben Pages-Adresse.
- Ab Stufe 2 (Robot Framework) braucht es lokales Python; Robot Framework läuft nicht im Browser.
- Erstes Laden: ca. 13 MB Pyodide, danach aus dem Browser-Cache.
- Solange Lektionen fehlen, zeigt eine Lektion an, welches Vorwissen aus noch nicht fertigen Lektionen sie voraussetzt (`fehlendesVorwissen` in `src/lib/lehrplan.ts`).
