---
id: s2-b05-l03
titel: Library als Klasse
stufe: 2
block: 5
block_titel: Eigene Python-Libraries
nummer: 3
dauer_min: 30
version: 1
fuehrt_ein: [rf-library-klasse]
braucht: [print, strings, kommentare, variablen, zahlen, rechnen, bool, type, typumwandlung, objekte, methoden, f-strings, listen, index, len, in, listen-aendern, slicing, dict, get, tupel, sets, verschachtelt, vergleiche, bool-logik, if, einrueckung, for, range, while, schleifen-steuerung, zaehlmuster, assert, comprehensions, funktionen, return, parameter, scope, module, eigene-module, exceptions, raise, dateien, with, dateien-schreiben, json, klassen, self, zustand, klassen-design, debugging, venv, pip, rf-installation, rf-testfall, rf-ausfuehren, rf-projekt, rf-log, rf-libraries, rf-variablen, rf-keywords, rf-resources, rf-kontrollfluss, rf-browser, rf-devtools, rf-selektoren, rf-warten, rf-setup, rf-tags, rf-daten, rf-umgebungen, rf-python-library, rf-library-meldungen]
ziele:
  - Eine Library als Klasse schreiben, die Zustand zwischen Keywords behält
  - Beim Import Argumente an __init__ übergeben
  - Mit ROBOT_LIBRARY_SCOPE festlegen, wie lange ein Objekt der Library lebt
---

## Libraries mit Zustand {id=libraries-mit-zustand typ=info}

Manche Keywords müssen sich etwas merken: angelegte Testdaten, eine Sitzung, eine Adresse. Dafür schreibst du die Library als **Klasse**. Jede Methode ohne Unterstrich vorne wird ein Keyword, und die Attribute von `self` bleiben zwischen den Aufrufen erhalten:

```python
# libraries/Testdaten.py
class Testdaten:

    def __init__(self, praefix="test"):
        self.praefix = praefix
        self.zaehler = 0
        self.kunden = []

    def lege_kunde_an(self, name):
        self.zaehler += 1
        kunden_id = f"{self.praefix}-{self.zaehler}"
        self.kunden.append(f"{kunden_id}: {name}")
        return kunden_id

    def raeume_auf(self):
        anzahl = len(self.kunden)
        self.kunden.clear()
        return anzahl
```

```robot
*** Settings ***
Library          ../../libraries/Testdaten.py    praefix=pilot
Test Teardown    Raeume Auf

*** Test Cases ***
Kunden anlegen
    ${id}=    Lege Kunde An    Anna
    Should Be Equal    ${id}    pilot-1
```

- Robot Framework nimmt die Klasse, wenn sie **genauso heißt wie die Datei**: `Testdaten.py` mit `class Testdaten`. Heißen sie verschieden, behandelt es die Datei wie in Lektion 1 als Sammlung von Funktionen.
- Die Werte hinter dem Pfad gehen an `__init__`, hier `praefix=pilot`.
- Ohne weitere Angabe baut Robot Framework für **jeden Test ein neues Objekt**. Setup, Test und Teardown teilen sich dieses Objekt.

Wie lange ein Objekt lebt, legt das Klassenattribut `ROBOT_LIBRARY_SCOPE` fest:

| Wert | Ein neues Objekt … |
|---|---|
| `"TEST"` (Vorgabe) | für jeden Test |
| `"SUITE"` | für jede Suite, alle Tests darin teilen es |
| `"GLOBAL"` | einmal für den ganzen Lauf |

```markdown hintergrund
Mit dem Decorator `@keyword` aus `robot.api.deco` gibst du einem Keyword einen eigenen Namen, sogar mit eingebetteten Argumenten: `@keyword("Kunde ${name} anlegen")` macht daraus den Aufruf `Kunde Anna anlegen`. Für die meisten Libraries reicht der Name der Methode.

Scope `SUITE` oder `GLOBAL` bedeutet: Ein Test kann Spuren für den nächsten hinterlassen. Nimm sie nur, wenn das Anlegen teuer ist, etwa eine Anmeldung, und räum dann im `Suite Teardown` auf.
```

## Wie viele Objekte? {id=wie-viele-objekte typ=frage}

Die Library oben hat kein `ROBOT_LIBRARY_SCOPE`. Eine Suite hat zwei Tests, beide rufen einmal `Lege Kunde An` auf und geben die ID aus. Was erscheint?

```text wahl-richtig
`pilot-1` und noch einmal `pilot-1`
```

```text wahl
`pilot-1` und `pilot-2`
---
Das wäre so mit `ROBOT_LIBRARY_SCOPE = "SUITE"`. Ohne Angabe bekommt jeder Test ein neues Objekt mit einem neuen Zähler.
```

```text wahl
`pilot-1`, danach scheitert der zweite Test, weil die ID schon vergeben ist.
---
Die Library merkt sich nichts über das Ende eines Tests hinaus. Jeder Test fängt mit einem frischen Objekt an.
```

```markdown erklaerung
Die Vorgabe `TEST` macht Tests unabhängig voneinander: Was ein Test in der Library hinterlässt, sieht der nächste nicht. Mit `SUITE` zählt der Zähler über alle Tests der Suite weiter.
```

## Klasse oder Funktionen? {id=klasse-oder-funktionen typ=frage}

Die Klasse `Testdaten` liegt in der Datei `libraries/testdaten.py`, eingebunden mit `Library    ../../libraries/testdaten.py    praefix=pilot`. Was passiert?

```text wahl-richtig
Robot Framework meldet `Library 'testdaten' expected 0 arguments, got 1.`, und `Lege Kunde An` gibt es nicht.
```

```text wahl
Alles läuft, Groß- und Kleinschreibung zählen bei Libraries nicht.
---
Bei Keyword-Namen zählen sie nicht. Ob Datei und Klasse gleich heißen, prüft Robot Framework aber genau.
```

```text wahl
Robot Framework nimmt die einzige Klasse in der Datei, egal wie sie heißt.
---
Nur eine Klasse mit dem Namen der Datei wird zur Library. Sonst sieht Robot Framework nur Funktionen auf oberster Ebene, und hier gibt es keine.
```

```markdown erklaerung
`testdaten.py` und `Testdaten` passen nicht zusammen. Robot Framework liest die Datei also als Sammlung von Funktionen. Davon gibt es keine, Argumente nimmt so eine Library nicht an, und die Methoden der Klasse bleiben unsichtbar. Abhilfe: Datei in `Testdaten.py` umbenennen.
```

## Eine Library-Klasse schreiben {id=eine-library-klasse-schreiben typ=schreiben}

Tests legen Kunden an und sollen sie hinterher wieder entfernen. Eine Library merkt sich, was angelegt wurde.

**Aufgabe:** Schreib die Klasse `Testdaten`:

- `__init__(self, praefix="test")`
- `lege_kunde_an(self, name)` vergibt die ID `<praefix>-<nummer>`, merkt sich `"<id>: <name>"` und gibt die ID zurück. Die Nummer beginnt bei jedem Objekt mit 1 und zählt auch nach dem Aufräumen weiter.
- `angelegte_kunden(self)` gibt eine Liste der gemerkten Einträge zurück.
- `raeume_auf(self)` vergisst alle Einträge und gibt zurück, wie viele es waren.

Zwei Objekte dürfen sich nichts teilen. Die Ausgabe:

```text
pilot-1
pilot-2
['pilot-1: Anna', 'pilot-2: Ben']
2 aufgeräumt
[]
test-1
```

```python start
# Dein Code: class Testdaten

daten = Testdaten("pilot")
print(daten.lege_kunde_an("Anna"))
print(daten.lege_kunde_an("Ben"))
print(daten.angelegte_kunden())
print(f"{daten.raeume_auf()} aufgeräumt")
print(daten.angelegte_kunden())
andere = Testdaten()
print(andere.lege_kunde_an("Cem"))
```

```text tipp
Leg alles, was ein Objekt sich merkt, in `__init__` an: `self.zaehler = 0` und `self.kunden = []`. Eine Liste direkt in der Klasse, außerhalb von `__init__`, teilen sich alle Objekte.
```

```text tipp
`raeume_auf` leert nur die Liste. Den Zähler setzt es nicht zurück, damit eine ID nie doppelt vergeben wird.
```

```python check
zeilen = [z.strip() for z in ausgabe.splitlines() if z.strip()]
pruefe(zeilen == ["pilot-1", "pilot-2", "['pilot-1: Anna', 'pilot-2: Ben']", "2 aufgeräumt", "[]", "test-1"], f"Die Ausgabe passt noch nicht: {zeilen}")
a = Testdaten("a")
b = Testdaten("b")
a.lege_kunde_an("X")
pruefe(b.angelegte_kunden() == [], "Ein zweites Objekt sieht die Kunden des ersten. Leg die Liste in __init__ an.")
c = Testdaten("c")
c.lege_kunde_an("X")
c.lege_kunde_an("Y")
c.raeume_auf()
pruefe(c.lege_kunde_an("Z") == "c-3", "Nach dem Aufräumen soll die Nummer weiterzählen, sonst gibt es eine ID doppelt.")
liste = c.angelegte_kunden()
liste.append("fremd")
pruefe(c.angelegte_kunden() == ["c-3: Z"], "angelegte_kunden soll eine Kopie liefern, damit niemand von außen die Liste der Library ändert.")
```

```python loesung
class Testdaten:

    def __init__(self, praefix="test"):
        self.praefix = praefix
        self.zaehler = 0
        self.kunden = []

    def lege_kunde_an(self, name):
        self.zaehler += 1
        kunden_id = f"{self.praefix}-{self.zaehler}"
        self.kunden.append(f"{kunden_id}: {name}")
        return kunden_id

    def angelegte_kunden(self):
        return list(self.kunden)

    def raeume_auf(self):
        anzahl = len(self.kunden)
        self.kunden.clear()
        return anzahl

daten = Testdaten("pilot")
print(daten.lege_kunde_an("Anna"))
print(daten.lege_kunde_an("Ben"))
print(daten.angelegte_kunden())
print(f"{daten.raeume_auf()} aufgeräumt")
print(daten.angelegte_kunden())
andere = Testdaten()
print(andere.lege_kunde_an("Cem"))
```

```python falsch
class Testdaten:
    kunden = []

    def __init__(self, praefix="test"):
        self.praefix = praefix
        self.zaehler = 0

    def lege_kunde_an(self, name):
        self.zaehler += 1
        kunden_id = f"{self.praefix}-{self.zaehler}"
        self.kunden.append(f"{kunden_id}: {name}")
        return kunden_id

    def angelegte_kunden(self):
        return list(self.kunden)

    def raeume_auf(self):
        anzahl = len(self.kunden)
        self.kunden.clear()
        return anzahl

daten = Testdaten("pilot")
print(daten.lege_kunde_an("Anna"))
print(daten.lege_kunde_an("Ben"))
print(daten.angelegte_kunden())
print(f"{daten.raeume_auf()} aufgeräumt")
print(daten.angelegte_kunden())
andere = Testdaten()
print(andere.lege_kunde_an("Cem"))
```

```python falsch
class Testdaten:

    def __init__(self, praefix="test"):
        self.praefix = praefix
        self.kunden = []

    def lege_kunde_an(self, name):
        kunden_id = f"{self.praefix}-{len(self.kunden) + 1}"
        self.kunden.append(f"{kunden_id}: {name}")
        return kunden_id

    def angelegte_kunden(self):
        return list(self.kunden)

    def raeume_auf(self):
        anzahl = len(self.kunden)
        self.kunden = []
        return anzahl

daten = Testdaten("pilot")
print(daten.lege_kunde_an("Anna"))
print(daten.lege_kunde_an("Ben"))
print(daten.angelegte_kunden())
print(f"{daten.raeume_auf()} aufgeräumt")
print(daten.angelegte_kunden())
andere = Testdaten()
print(andere.lege_kunde_an("Cem"))
```

```python richtig
class Testdaten:
    ROBOT_LIBRARY_SCOPE = "TEST"

    def __init__(self, praefix="test"):
        self._praefix = praefix
        self._naechste_nummer = 1
        self._kunden = []

    def lege_kunde_an(self, name):
        kunden_id = f"{self._praefix}-{self._naechste_nummer}"
        self._naechste_nummer += 1
        self._kunden.append(f"{kunden_id}: {name}")
        return kunden_id

    def angelegte_kunden(self):
        return self._kunden.copy()

    def raeume_auf(self):
        anzahl = len(self._kunden)
        self._kunden = []
        return anzahl

daten = Testdaten("pilot")
print(daten.lege_kunde_an("Anna"))
print(daten.lege_kunde_an("Ben"))
print(daten.angelegte_kunden())
print(f"{daten.raeume_auf()} aufgeräumt")
print(daten.angelegte_kunden())
andere = Testdaten()
print(andere.lege_kunde_an("Cem"))
```

```markdown merksatz
Eine Klasse mit dem Namen der Datei wird zur Library mit Zustand. Alles, was ein Objekt sich merkt, gehört in `__init__`, und `ROBOT_LIBRARY_SCOPE` bestimmt, wie lange das Objekt lebt.
```

## Klassen-Library auf deinem Rechner {id=klassen-library-auf-deinem-rechner typ=lokal}

Bau die Klasse in dein Projekt ein und probier die Scopes aus:

1. Leg `libraries/Testdaten.py` mit deiner Klasse an, ohne den Code am Ende.
2. Leg `tests/05__libraries/testdaten.robot` an: Import mit `praefix=pilot`, zwei Tests, die je einen Kunden anlegen und die ID mit `Log To Console` ausgeben.
3. Starte die Suite. Ergänz dann in der Klasse `ROBOT_LIBRARY_SCOPE = "SUITE"` und starte erneut.
4. Nimm den Scope wieder heraus und hänge `Test Teardown    Raeume Auf` an. Prüf im Log, dass der Teardown läuft.
5. Benenn die Datei zum Test in `testdaten.py` um, starte und lies die Meldung. Dann zurück.

```markdown selbstcheck
- Ohne Scope geben beide Tests `pilot-1` aus, mit `SUITE` erst `pilot-1`, dann `pilot-2`
- Der Teardown steht im Log bei jedem Test
- Mit kleingeschriebenem Dateinamen meldet Robot Framework `expected 0 arguments, got 1`
- Am Ende heißt die Datei wieder `Testdaten.py`, und alles ist grün
```

```text tipp
`expected 0 arguments` beim Import und danach `No keyword with name … found.` heißt fast immer: Datei und Klasse heißen verschieden.
```

```text tipp
Die Ausgabe von `Log To Console` erscheint in der Konsole direkt hinter dem Testnamen. Für das Log nimm zusätzlich `Log    ${id}`.
```

```markdown merksatz
Zustand gehört in ein Objekt, und das Objekt lebt so kurz wie möglich: Die Vorgabe `TEST` hält Tests unabhängig.
```
