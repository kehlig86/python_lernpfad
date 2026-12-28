---
id: s3-b01-l01
titel: Robot Framework installieren
stufe: 3
block: 1
block_titel: Auf dem eigenen Rechner
nummer: 1
dauer_min: 30
version: 1
fuehrt_ein: [rf-installation]
braucht: [print, strings, kommentare, variablen, zahlen, rechnen, bool, type, typumwandlung, objekte, methoden, f-strings, listen, index, len, in, listen-aendern, slicing, dict, get, tupel, sets, verschachtelt, vergleiche, bool-logik, if, einrueckung, for, range, while, schleifen-steuerung, zaehlmuster, assert, comprehensions, funktionen, return, parameter, scope, module, eigene-module, exceptions, raise, dateien, with, dateien-schreiben, json, klassen, self, zustand, klassen-design, debugging, venv, pip, rf-testfall, rf-libraries, rf-ausfuehren, rf-log, rf-variablen, rf-listen-dicts, rf-gueltigkeit, rf-umgebungen, rf-keywords, rf-argumente, rf-resources, rf-projekt, rf-kontrollfluss, rf-setup, rf-tags, rf-daten, rf-python-library, rf-library-meldungen, rf-library-klasse, rf-browser, rf-devtools, rf-selektoren, rf-warten]
ziele:
  - Robot Framework in einer eigenen venv installieren und die Version prüfen
  - Den Editor so einrichten, dass er Robot-Dateien versteht
  - Die installierte Version in einer requirements.txt festhalten
---

## Ab jetzt auf deinem Rechner {id=ab-jetzt-auf-deinem-rechner typ=info}

Bisher lief alles in der App: Python und Robot Framework im Browser, Web-Tests mit dem Übungsbrowser. Für die Tests des Teams braucht Robot Framework einen echten Rechner: Es startet echte Browser, liest und schreibt Dateien und legt Berichte ab. Diese Etappe wechselt darum zwischen drei Arten von Schritten:

- **Fragen** zu Robot-Code und Werkzeugen: Du liest und sagst, was passiert.
- **Python im Browser** wie bisher, wo es um Python-Teile geht.
- **Übungen auf deinem Rechner** mit einem Selbstcheck zum Abhaken. Eine Übung kannst du auch später erledigen. Abgeschlossen ist die Lektion erst, wenn alle abgehakt sind.

Du brauchst dafür:

| Was | Wofür |
| --- | --- |
| Python 3.10 oder neuer | Robot Framework ist ein Python-Paket |
| eine venv pro Projekt | damit Versionen sich nicht in die Quere kommen („Brücke zu Robot Framework“) |
| `robotframework` aus PyPI | das Werkzeug selbst |
| VS Code mit der Erweiterung **RobotCode** | Farben, Vervollständigung und Fehler direkt im Editor |

```markdown hintergrund
Robot Framework ist reines Python, ohne Java oder andere Laufzeit. Libraries wie die Browser Library bringen eigene Abhängigkeiten mit, für die Browser Library etwa Node.js. Darum kommt sie erst in Lektion 4.

VS Code und RobotCode richtest du in der nächsten Lektion ein.
```

## Befehl nicht gefunden {id=befehl-nicht-gefunden typ=frage}

Eine Kollegin hat Robot Framework installiert:

```text
> python -m venv .venv
> python -m pip install robotframework
Successfully installed robotframework-7.5.1
```

Am nächsten Morgen öffnet sie ein neues Terminal im selben Ordner:

```text
> robot --version
robot: command not found
```

Was ist die wahrscheinlichste Ursache?

```text wahl-richtig
Die venv ist im neuen Terminal nicht aktiviert.
```

```text wahl
Robot Framework braucht zusätzlich Java.
---
Robot Framework ist reines Python. Java brauchte nur die alte Variante für Jython.
```

```text wahl
Die Installation ist über Nacht verloren gegangen.
---
Pakete in einer venv bleiben im Ordner `.venv`, bis jemand ihn löscht.
```

```text wahl
Der Befehl heißt `robotframework --version`.
---
Das Paket heißt `robotframework`, der Befehl aber `robot`.
```

```markdown erklaerung
Die Aktivierung gilt nur für das Terminal, in dem sie lief. Das Paket liegt in `.venv`, der Befehl `robot` ist aber nur im Pfad, wenn die venv aktiv ist. Also erst `source .venv/bin/activate` (Windows: `.venv\Scripts\activate`), oder ganz ohne Aktivieren `.venv/bin/python -m robot --version`.
```

## Die Version auslesen {id=die-version-auslesen typ=schreiben}

`robot --version` antwortet mit einer Zeile wie dieser:

```text
Robot Framework 7.5.1 (Python 3.12.3 on linux)
```

Ein Einrichtungsskript soll prüfen, ob mindestens Robot Framework 7 und Python 3.10 laufen.

**Aufgabe:** Schreib `versionen(zeile)`. Sie gibt ein Tupel aus zwei Tupeln zurück: die Version von Robot Framework und die von Python, jeweils als Zahlen, also `((7, 5, 1), (3, 12, 3))` für die Zeile oben. Prüfe damit `ZEILE` und gib aus:

```text
Robot Framework (7, 5, 1), Python (3, 12, 3)
passt: True
```

`passt` ist wahr, wenn Robot Framework mindestens `(7, 0)` und Python mindestens `(3, 10)` ist.

```python start
ZEILE = "Robot Framework 7.5.1 (Python 3.12.3 on linux)"
# Dein Code
```

```text tipp
`zeile.split()` zerlegt an Leerzeichen: `['Robot', 'Framework', '7.5.1', '(Python', '3.12.3', 'on', 'linux)']`. Die Versionen stehen an Position 2 und 4.
```

```text tipp
Aus `"7.5.1"` wird mit `tuple(int(teil) for teil in "7.5.1".split("."))` das Tupel `(7, 5, 1)`. Tupel vergleichst du direkt: `(7, 5, 1) >= (7, 0)` ist wahr.
```

```markdown hintergrund
Für diese Zeile reichen Zahlen. Vorabversionen wie `7.5rc1` enthalten Buchstaben, dort scheitert `int()`. Ein Einrichtungsskript im Team nimmt darum besser `Version` aus dem Paket `packaging`: `Version("7.5rc1") < Version("7.5")` ist wahr.
```

```python check
zeilen = [z.strip() for z in ausgabe.splitlines() if z.strip()]
pruefe(zeilen == ["Robot Framework (7, 5, 1), Python (3, 12, 3)", "passt: True"], f"Die Ausgabe passt noch nicht: {zeilen}")
pruefe(versionen("Robot Framework 6.1 (Python 3.9.18 on win32)") == ((6, 1), (3, 9, 18)), "Auch Versionen mit zwei Teilen und andere Systeme sollen gehen.")
alt = [z.strip() for z in nochmal(ZEILE="Robot Framework 7.0 (Python 3.8.10 on darwin)").ausgabe.splitlines() if z.strip()]
pruefe(alt == ["Robot Framework (7, 0), Python (3, 8, 10)", "passt: False"], f"Mit Python 3.8 soll passt False sein: {alt}")
neu = [z.strip() for z in nochmal(ZEILE="Robot Framework 8.0 (Python 4.0.1 on linux)").ausgabe.splitlines() if z.strip()]
pruefe(neu == ["Robot Framework (8, 0), Python (4, 0, 1)", "passt: True"], f"Auch Python 4.0 ist neuer als 3.10: {neu}")
```

```python loesung
ZEILE = "Robot Framework 7.5.1 (Python 3.12.3 on linux)"

def als_tupel(text):
    return tuple(int(teil) for teil in text.split("."))

def versionen(zeile):
    teile = zeile.split()
    return als_tupel(teile[2]), als_tupel(teile[4])

rf, py = versionen(ZEILE)
print(f"Robot Framework {rf}, Python {py}")
print("passt:", rf >= (7, 0) and py >= (3, 10))
```

```python falsch
ZEILE = "Robot Framework 7.5.1 (Python 3.12.3 on linux)"

def versionen(zeile):
    teile = zeile.split()
    return teile[2], teile[4]

rf, py = versionen(ZEILE)
print(f"Robot Framework {rf}, Python {py}")
print("passt:", rf >= "7.0" and py >= "3.10")
```

```python falsch
ZEILE = "Robot Framework 7.5.1 (Python 3.12.3 on linux)"

def als_tupel(text):
    return tuple(int(teil) for teil in text.split("."))

def versionen(zeile):
    teile = zeile.split()
    return als_tupel(teile[2]), als_tupel(teile[4])

rf, py = versionen(ZEILE)
print(f"Robot Framework {rf}, Python {py}")
print("passt:", rf[0] >= 7 and py[1] >= 10)
```

```python richtig
ZEILE = "Robot Framework 7.5.1 (Python 3.12.3 on linux)"

def versionen(zeile):
    rf_text = zeile.split()[2]
    py_text = zeile.split("(Python ")[1].split()[0]
    rf = tuple([int(t) for t in rf_text.split(".")])
    py = tuple([int(t) for t in py_text.split(".")])
    return (rf, py)

rf, py = versionen(ZEILE)
print(f"Robot Framework {rf}, Python {py}")
mindestens = rf >= (7, 0) and py >= (3, 10)
print("passt:", mindestens)
```

```markdown merksatz
Versionen vergleichst du als Zahlen-Tupel. Als Text wäre Python 3.9 „neuer“ als 3.10.
```

## Installieren auf deinem Rechner {id=installieren-auf-deinem-rechner typ=lokal}

Leg dir einen Übungsordner an, den du durch die ganze Etappe 4 benutzt. Im Terminal, im Ordner `robot-lernen`. Unter Windows in der Eingabeaufforderung (`cmd`):

```text
python -m venv .venv
.venv\Scripts\activate.bat
python -m pip install --upgrade pip
python -m pip install robotframework
robot --version
```

Unter macOS und Linux:

```text
python3 -m venv .venv
source .venv/bin/activate
python -m pip install --upgrade pip
python -m pip install robotframework
robot --version
```

In PowerShell heißt die zweite Zeile `.venv\Scripts\Activate.ps1`.

Halte die Version fest, damit du sie später genauso wieder bekommst. Leg dazu eine Datei `requirements.txt` an, mit der Version, die `robot --version` gemeldet hat, etwa:

```text
robotframework==7.5.1
```

Leg zum Schluss eine leere Datei `test.robot` im Ordner an. In den nächsten Lektionen füllst du sie.

```markdown selbstcheck
- `robot --version` meldet Robot Framework 7.5.1 oder neuer
- vor der Eingabezeile steht `(.venv)`
- `requirements.txt` enthält `robotframework==` mit deiner Version
```

```text tipp
Windows findet `python` nicht? Probier den Starter `py`: `py -m venv .venv`. Fehlt Python ganz, installiere es aus dem Software-Katalog deiner Firma oder von python.org und setze beim Installieren den Haken „Add python.exe to PATH“.
```

```text tipp
PowerShell blockiert `activate` mit einer Meldung zu „Execution Policies“? Dann nutze die Eingabeaufforderung (`cmd`) mit `.venv\Scripts\activate.bat`, oder frag die IT. Das ist eine Einstellung, kein Fehler in der venv.
```

```text tipp
`pip install` hängt oder meldet SSL-Fehler? In Firmennetzen braucht pip oft einen Proxy oder ein eigenes Paketverzeichnis. Die Einstellung hat meist das Team, das die Pipelines betreut.
```

```markdown merksatz
Ein Projekt, eine venv, eine `requirements.txt`. Damit baut jede Kollegin und jede Pipeline genau deine Umgebung nach.
```

## Was gehört ins Repository? {id=was-gehoert-ins-repository typ=frage}

Dein Übungsordner sieht jetzt so aus:

```text
robot-lernen/
├── .venv/
├── requirements.txt
└── test.robot
```

Du willst ihn als Git-Repository mit dem Team teilen. Was gehört hinein?

```text wahl-richtig
`requirements.txt` und `test.robot`, aber nicht `.venv/`.
```

```text wahl
Alles, damit die anderen nichts installieren müssen.
---
Die venv enthält Pfade und Programme deines Rechners und läuft woanders oft nicht. Sie ist außerdem groß.
```

```text wahl
Nur `test.robot`, die Version ist egal.
---
Ohne `requirements.txt` installiert jeder die gerade neueste Version, und Tests laufen bei jedem anders.
```

```markdown erklaerung
Ins Repository gehört, was man zum Nachbauen braucht: Tests und `requirements.txt`. `.venv/` kommt in die `.gitignore`. Jeder legt die venv selbst an und installiert mit `python -m pip install -r requirements.txt`.
```
