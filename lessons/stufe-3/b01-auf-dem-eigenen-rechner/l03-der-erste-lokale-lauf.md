---
id: s3-b01-l03
titel: Der erste lokale Lauf
stufe: 3
block: 1
block_titel: Auf dem eigenen Rechner
nummer: 3
dauer_min: 30
version: 1
fuehrt_ein: [rf-lokaler-lauf]
braucht: [print, strings, kommentare, variablen, zahlen, rechnen, bool, type, typumwandlung, objekte, methoden, f-strings, listen, index, len, in, listen-aendern, slicing, dict, get, tupel, sets, verschachtelt, vergleiche, bool-logik, if, einrueckung, for, range, while, schleifen-steuerung, zaehlmuster, assert, comprehensions, funktionen, return, parameter, scope, module, eigene-module, exceptions, raise, dateien, with, dateien-schreiben, json, klassen, self, zustand, klassen-design, debugging, venv, pip, rf-testfall, rf-libraries, rf-ausfuehren, rf-log, rf-variablen, rf-listen-dicts, rf-gueltigkeit, rf-umgebungen, rf-keywords, rf-argumente, rf-resources, rf-projekt, rf-kontrollfluss, rf-setup, rf-tags, rf-daten, rf-python-library, rf-library-meldungen, rf-library-klasse, rf-browser, rf-devtools, rf-selektoren, rf-warten, rf-installation, rf-vscode]
ziele:
  - Tests im Terminal starten und Ergebnisse in einen eigenen Ordner schreiben
  - log.html und report.html öffnen und lesen
  - Ergebnisordner aus dem Repository heraushalten
---

## Vom Editor ins Terminal {id=vom-editor-ins-terminal typ=info}

In der App lief der Befehl unter dem Editor, das Log stand direkt darunter. Auf deinem Rechner startest du denselben Befehl im Terminal, mit aktiver venv:

```text
robot test.robot
```

Robot Framework schreibt dann drei Dateien in den Ordner, in dem du gerade stehst:

| Datei | Inhalt |
| --- | --- |
| `output.xml` | alle Ergebnisse für Werkzeuge, etwa die Pipeline |
| `log.html` | jeder Schritt mit Argumenten und Meldungen, wie die Log-Ansicht der App |
| `report.html` | Übersicht: grüne und rote Tests, Statistik nach Tags |

Damit sie nicht zwischen den Tests landen, gibt es einen eigenen Ordner:

```text
robot --outputdir ergebnisse tests/
```

- `--outputdir` (kurz `-d`) legt den Ordner für die drei Dateien fest. Fehlt er, legt Robot Framework ihn an.
- `tests/` statt einer Datei startet alle `.robot`-Dateien im Ordner und darunter, wie bei den Testprojekten im Block „Eigene Keywords und Struktur“.
- Alles, was du in der App im Befehl hattest, geht hier genauso: `--test`, `--include`, `--exclude`, `--variable`.

Die Ergebnisse gehören nicht ins Repository. Eine Datei `.gitignore` im Projektordner sagt Git, was es auslassen soll:

```text
.venv/
ergebnisse/
```

```markdown hintergrund
Nach dem Lauf gibt `robot` einen Rückgabewert: 0, wenn alles grün ist, sonst die Zahl der roten Tests (höchstens 250). Die Pipeline erkennt daran, ob der Lauf gescheitert ist. Im Terminal zeigt `echo $?` (Windows PowerShell: `$LASTEXITCODE`) den Wert.

`log.html` und `report.html` sind einfache Dateien. Du öffnest sie per Doppelklick im Browser. Im Log klappst du mit einem Klick auf einen Test seine Schritte auf.
```

## Wo liegt das Log? {id=wo-liegt-das-log typ=frage}

Du stehst im Ordner `robot-lernen` und startest `robot -d ergebnisse tests/`. Wo findest du danach das Log?

```text wahl-richtig
In `robot-lernen/ergebnisse/log.html`.
```

```text wahl
In `robot-lernen/tests/log.html`, neben den Tests.
---
Ohne `-d` läge es im aktuellen Ordner `robot-lernen`. Mit `-d ergebnisse` kommt es in den Ordner `ergebnisse`.
```

```text wahl
Nirgends, das Log gibt es nur in der App.
---
Auf deinem Rechner schreibt Robot Framework `log.html` bei jedem Lauf. Die App hat es nur direkt angezeigt.
```

```markdown erklaerung
`-d` bestimmt den Ordner für `output.xml`, `log.html` und `report.html`. So bleiben die Tests sauber, und ein Eintrag in `.gitignore` hält die Ergebnisse aus dem Repository.
```

## Was gehört in die .gitignore? {id=was-gehoert-in-die-gitignore typ=frage}

Dein Projekt hat `.venv/`, `ergebnisse/`, `tests/`, `resources/` und `requirements.txt`. Was gehört in die `.gitignore`?

```text wahl-richtig
`.venv/` und `ergebnisse/`
```

```text wahl
`ergebnisse/` und `requirements.txt`
---
`requirements.txt` muss ins Repository: Daraus baut jede Kollegin und die Pipeline die Umgebung nach.
```

```text wahl
Nichts, dann haben alle dieselben Dateien.
---
Die venv ist groß und an deinen Rechner gebunden, die Ergebnisse ändern sich bei jedem Lauf. Beides gehört nicht ins Repository.
```

```markdown erklaerung
Ins Repository kommt, was andere brauchen, um die Tests zu starten: Tests, Resource-Dateien, Libraries, `requirements.txt`. Was jeder Lauf oder jeder Rechner neu erzeugt, bleibt draußen.
```

## Laufen lassen und lesen {id=laufen-lassen-und-lesen typ=lokal}

1. Leg im Ordner `robot-lernen` einen Ordner `tests` an und verschieb `test.robot` dorthin. Ergänze einen zweiten Test mit dem Tag `smoke`:

```robot
*** Test Cases ***
Erster lokaler Test
    Log To Console    Hallo vom eigenen Rechner
    Should Be Equal    INT    INT

Rauchtest
    [Tags]    smoke
    VAR    @{umgebungen}    DEV    QA
    Length Should Be    ${umgebungen}    2
```

2. Starte die Tests, öffne danach `ergebnisse/log.html` im Browser und klapp einen Test auf:

```text
robot -d ergebnisse tests/
```

3. Starte nur die Smoke-Tests:

```text
robot -d ergebnisse --include smoke tests/
```

4. Mach `Erster lokaler Test` absichtlich rot (`INT    QA`), starte erneut und schau dir in `ergebnisse/report.html` den roten Test an. Mach ihn danach wieder grün.
5. Leg die `.gitignore` mit `.venv/` und `ergebnisse/` an.

```markdown selbstcheck
- `ergebnisse/` enthält `output.xml`, `log.html` und `report.html`
- Mit `--include smoke` lief nur `Rauchtest`
- Im Report war der absichtlich rote Test rot, mit der Meldung `INT != QA`
- `.gitignore` enthält `.venv/` und `ergebnisse/`
```

```text tipp
`robot: command not found`? Die venv ist im neuen Terminal nicht aktiv. `source .venv/bin/activate` (Windows: `.venv\Scripts\activate`).
```

```text tipp
Der Browser öffnet `log.html` nicht per Doppelklick? Zieh die Datei in ein Browserfenster.
```

```markdown merksatz
`robot -d ergebnisse tests/`: Tests aus dem Ordner, Ergebnisse in den Ordner daneben. Gelesen wird im Log, die Übersicht steht im Report.
```
