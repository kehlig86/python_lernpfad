---
id: s2-b05-l03
titel: Library als Klasse
stufe: 2
block: 5
block_titel: Eigene Python-Libraries
nummer: 3
dauer_min: 35
version: 2
fuehrt_ein: [rf-library-klasse]
braucht: [print, strings, kommentare, variablen, zahlen, rechnen, bool, type, typumwandlung, objekte, methoden, f-strings, listen, index, len, in, listen-aendern, slicing, dict, get, tupel, sets, verschachtelt, vergleiche, bool-logik, if, einrueckung, for, range, while, schleifen-steuerung, zaehlmuster, assert, comprehensions, funktionen, return, parameter, scope, module, eigene-module, exceptions, raise, dateien, with, dateien-schreiben, json, klassen, self, zustand, klassen-design, debugging, venv, pip, rf-testfall, rf-libraries, rf-ausfuehren, rf-log, rf-variablen, rf-listen-dicts, rf-gueltigkeit, rf-umgebungen, rf-keywords, rf-argumente, rf-resources, rf-projekt, rf-kontrollfluss, rf-setup, rf-tags, rf-daten, rf-python-library, rf-library-meldungen]
ziele:
  - Eine Library als Klasse schreiben, deren Keywords sich etwas merken
  - Werte beim Einbinden an __init__ übergeben
  - Mit ROBOT_LIBRARY_SCOPE festlegen, wie lange ein Objekt lebt
---

## Libraries mit Zustand {id=libraries-mit-zustand typ=info}

Manche Keywords müssen sich etwas merken: angelegte Testdaten, eine Sitzung, eine Adresse. Dafür schreibst du die Library als **Klasse**. Jede Methode ohne Unterstrich vorne wird ein Keyword, und die Attribute von `self` bleiben zwischen den Aufrufen erhalten:

```python
# Testdaten.py
class Testdaten:

    def __init__(self, praefix="test"):
        self.praefix = praefix
        self.kunden = []

    def lege_kunde_an(self, name):
        self.kunden.append(name)
        return f"{self.praefix}-{len(self.kunden)}"

    def raeume_auf(self):
        self.kunden.clear()
```

```robot
*** Settings ***
Library          Testdaten.py    praefix=pilot
Test Teardown    Raeume Auf

*** Test Cases ***
Kunden anlegen
    ${id}=    Lege Kunde An    Anna
    Should Be Equal    ${id}    pilot-1
    ${id}=    Lege Kunde An    Ben
    Should Be Equal    ${id}    pilot-2
```

- Robot Framework nimmt die Klasse, wenn sie **genauso heißt wie die Datei**: `Testdaten.py` mit `class Testdaten`. Heißen sie verschieden, findet es keine Keywords und meldet `contains no keywords`.
- Die Werte hinter dem Pfad gehen an `__init__`, hier `praefix=pilot`.
- Ohne weitere Angabe baut Robot Framework für **jeden Test ein neues Objekt**. Setup, Test und Teardown eines Tests teilen sich dieses Objekt; ein Suite Setup hat ein eigenes.

Wie lange ein Objekt lebt, legt das Klassenattribut `ROBOT_LIBRARY_SCOPE` fest:

| Wert | Ein neues Objekt … |
|---|---|
| `"TEST"` (Vorgabe) | für jeden Test |
| `"SUITE"` | für jede Suite, alle Tests darin teilen es |
| `"GLOBAL"` | einmal für den ganzen Lauf |

```python
class Sitzung:
    ROBOT_LIBRARY_SCOPE = "SUITE"
```

```markdown hintergrund
Mit dem Decorator `@keyword` aus `robot.api.deco` gibst du einem Keyword einen eigenen Namen, sogar mit eingebetteten Argumenten: `@keyword("Kunde ${name} anlegen")` macht daraus den Aufruf `Kunde Anna anlegen`. Für die meisten Libraries reicht der Name der Methode.

Scope `SUITE` oder `GLOBAL` bedeutet: Ein Test kann Spuren für den nächsten hinterlassen. Nimm sie nur, wenn das Anlegen teuer ist, etwa eine Anmeldung, und räum dann im `Suite Teardown` auf.
```

## Wie viele Objekte? {id=wie-viele-objekte typ=frage}

Die Library `Testdaten` oben hat kein `ROBOT_LIBRARY_SCOPE` und keinen Teardown. Eine Suite hat zwei Tests, beide rufen einmal `Lege Kunde An` auf und schreiben die ID in die Konsole. Was erscheint?

```text wahl-richtig
`pilot-1` und noch einmal `pilot-1`
```

```text wahl
`pilot-1` und `pilot-2`
---
So wäre es mit `ROBOT_LIBRARY_SCOPE = "SUITE"`. Ohne Angabe bekommt jeder Test ein neues Objekt mit leerer Liste.
```

```text wahl
`test-1` und `test-1`
---
`praefix=pilot` hinter dem Pfad geht an `__init__`. Der Vorgabewert `test` gilt nur ohne diese Angabe.
```

```markdown erklaerung
Scope `TEST` heißt: frisches Objekt für jeden Test. Darum hinterlässt ein Test keine Spuren für den nächsten, auch ohne Teardown.
```

## Warum keine Keywords? {id=warum-keine-keywords typ=frage niveau=einstieg,basis}

`Library    warenkorb.py` meldet `Imported library 'warenkorb.py' contains no keywords.` In der Datei steht nur:

```python
class Warenkorb:
    def lege_artikel_an(self, name):
        return name
```

```text wahl-richtig
Die Klasse heißt `Warenkorb`, die Datei `warenkorb.py`. Robot Framework sucht eine Klasse mit genau dem Namen der Datei.
```

```text wahl
Methoden werden nie zu Keywords, nur Funktionen.
---
Methoden einer Klasse werden Keywords, sobald Robot Framework die Klasse als Library nimmt.
```

```text wahl
`lege_artikel_an` braucht einen Unterstrich vorne.
---
Umgekehrt: Ein Unterstrich vorne macht eine Methode privat.
```

```markdown erklaerung
Datei und Klasse müssen gleich heißen, Groß- und Kleinschreibung inklusive. Sonst sieht Robot Framework nur die Funktionen der Datei, und hier gibt es keine.
```

## Der Name der Klasse {id=der-name-der-klasse typ=luecke sprache=robot datei=Zaehler.py}

**Aufgabe:** Ersetze die Lücke, damit Robot Framework die Klasse als Library nimmt.

```robot start
class ___:

    def __init__(self):
        self.stand = 0

    def zaehle(self):
        self.stand += 1
        return self.stand
```

```robot beilage tests.robot
*** Settings ***
Library    Zaehler.py

*** Test Cases ***
Zweimal zählen
    Zaehle
    ${n}=    Zaehle
    Should Be Equal As Integers    ${n}    2
```

```text tipp
Wie heißt die Datei, die der Editor gerade zeigt?
```

```python check
t = test("Zweimal zählen")
pruefe(t is not None and t["status"] == "PASS", f"Der Test ist noch rot: {t['message'] if t else ''}")
```

```robot loesung
class Zaehler:

    def __init__(self):
        self.stand = 0

    def zaehle(self):
        self.stand += 1
        return self.stand
```

```robot falsch
class zaehler:

    def __init__(self):
        self.stand = 0

    def zaehle(self):
        self.stand += 1
        return self.stand
```

```markdown merksatz
`Zaehler.py` braucht `class Zaehler`. Dann werden die Methoden zu Keywords, und `self` merkt sich den Stand.
```

## Fehler finden: die vergessene Anmeldung {id=fehler-finden-vergessene-anmeldung typ=bug sprache=robot datei=Sitzung.py}

Das Suite Setup meldet einmal für alle Tests an. Trotzdem scheitern beide Tests mit `Angemeldet ist None, erwartet war anna`.

**Aufgabe:** Ändere `Sitzung.py` so, dass alle Tests der Suite dieselbe Sitzung nutzen. Die Tests bleiben.

```robot start
class Sitzung:

    def __init__(self):
        self.benutzer = None

    def anmelden(self, name):
        self.benutzer = name

    def angemeldet_sollte_sein(self, name):
        if self.benutzer != name:
            raise AssertionError(f"Angemeldet ist {self.benutzer}, erwartet war {name}")
```

```robot beilage tests.robot
*** Settings ***
Library        Sitzung.py
Suite Setup    Anmelden    anna

*** Test Cases ***
Profil
    Angemeldet Sollte Sein    anna

Bestellungen
    Angemeldet Sollte Sein    anna
```

```text tipp
Ohne Angabe bekommt jeder Test ein neues Objekt, das Suite Setup ein eigenes. Welches Klassenattribut ändert das?
```

```python check
rot = [(t["name"], t["message"]) for t in tests if t["status"] != "PASS"]
pruefe(len(tests) == 2 and not rot, f"Noch rot: {rot}")
pruefe("ROBOT_LIBRARY_SCOPE" in code, "Leg die Lebensdauer mit ROBOT_LIBRARY_SCOPE fest.")
```

```robot loesung
class Sitzung:
    ROBOT_LIBRARY_SCOPE = "SUITE"

    def __init__(self):
        self.benutzer = None

    def anmelden(self, name):
        self.benutzer = name

    def angemeldet_sollte_sein(self, name):
        if self.benutzer != name:
            raise AssertionError(f"Angemeldet ist {self.benutzer}, erwartet war {name}")
```

```robot richtig
class Sitzung:
    ROBOT_LIBRARY_SCOPE = "GLOBAL"

    def __init__(self):
        self.benutzer = None

    def anmelden(self, name):
        self.benutzer = name

    def angemeldet_sollte_sein(self, name):
        if self.benutzer != name:
            raise AssertionError(f"Angemeldet ist {self.benutzer}, erwartet war {name}")
```

```robot falsch
class Sitzung:
    ROBOT_LIBRARY_SCOPE = "TEST"

    def __init__(self):
        self.benutzer = None

    def anmelden(self, name):
        self.benutzer = name

    def angemeldet_sollte_sein(self, name):
        if self.benutzer != name:
            raise AssertionError(f"Angemeldet ist {self.benutzer}, erwartet war {name}")
```

```robot falsch
class Sitzung:

    def __init__(self):
        self.benutzer = "anna"

    def anmelden(self, name):
        self.benutzer = name

    def angemeldet_sollte_sein(self, name):
        if self.benutzer != name:
            raise AssertionError(f"Angemeldet ist {self.benutzer}, erwartet war {name}")
```

```markdown merksatz
Was das Suite Setup vorbereitet, sieht ein Test nur mit `ROBOT_LIBRARY_SCOPE = "SUITE"` oder `"GLOBAL"`.
```

## Testdaten mit Gedächtnis {id=testdaten-mit-gedaechtnis typ=schreiben sprache=robot datei=Testdaten.py}

**Aufgabe:** Schreib die Library `Testdaten`. `__init__` nimmt `praefix` mit Vorgabe `test` und legt eine leere Liste an. `lege_kunde_an(name)` merkt sich den Namen und gibt `<praefix>-<anzahl>` zurück. `anzahl_kunden()` gibt die Anzahl zurück. `raeume_auf()` leert die Liste.

```robot start-einstieg
class Testdaten:

    def __init__(self, praefix="test"):
        self.praefix = praefix
        self.kunden = ___

    def lege_kunde_an(self, name):
        self.kunden.append(name)
        return f"{self.praefix}-{___}"

    def anzahl_kunden(self):
        return len(self.kunden)

    def raeume_auf(self):
        self.kunden.clear()
```

```robot start
class Testdaten:

    def __init__(self, praefix="test"):
        # praefix merken, leere Liste anlegen
        ...

    def lege_kunde_an(self, name):
        # Namen merken, <praefix>-<anzahl> zurückgeben
        ...

    # anzahl_kunden und raeume_auf
```

```robot start-sicher
# Testdaten.py
```

```robot beilage tests.robot
*** Settings ***
Library          Testdaten.py    praefix=pilot
Test Teardown    Raeume Auf

*** Test Cases ***
Zwei Kunden
    ${a}=    Lege Kunde An    Anna
    ${b}=    Lege Kunde An    Ben
    Should Be Equal    ${a}    pilot-1
    Should Be Equal    ${b}    pilot-2
    ${n}=    Anzahl Kunden
    Should Be Equal As Integers    ${n}    2

Aufräumen
    Lege Kunde An    Cem
    Raeume Auf
    ${n}=    Anzahl Kunden
    Should Be Equal As Integers    ${n}    0
```

```text tipp
`self.kunden = []` in `__init__`. Die Anzahl ist `len(self.kunden)`.
```

```text tipp
`self.kunden.clear()` leert die Liste, ohne eine neue anzulegen.
```

```python check
rot = [(t["name"], t["message"]) for t in tests if t["status"] != "PASS"]
pruefe(len(tests) == 2 and not rot, f"Noch rot: {rot}")
pruefe("class Testdaten" in code, "Die Klasse heißt Testdaten wie die Datei.")
```

```robot loesung
class Testdaten:

    def __init__(self, praefix="test"):
        self.praefix = praefix
        self.kunden = []

    def lege_kunde_an(self, name):
        self.kunden.append(name)
        return f"{self.praefix}-{len(self.kunden)}"

    def anzahl_kunden(self):
        return len(self.kunden)

    def raeume_auf(self):
        self.kunden.clear()
```

```robot richtig
class Testdaten:
    """Merkt sich angelegte Kunden."""

    def __init__(self, praefix: str = "test"):
        self.praefix = praefix
        self.kunden: list[str] = []

    def lege_kunde_an(self, name: str) -> str:
        self.kunden.append(name)
        return self.praefix + "-" + str(self.anzahl_kunden())

    def anzahl_kunden(self) -> int:
        return len(self.kunden)

    def raeume_auf(self) -> None:
        self.kunden = []
```

```robot falsch
class Testdaten:

    def __init__(self, praefix="test"):
        self.praefix = "test"
        self.kunden = []

    def lege_kunde_an(self, name):
        self.kunden.append(name)
        return f"{self.praefix}-{len(self.kunden)}"

    def anzahl_kunden(self):
        return len(self.kunden)

    def raeume_auf(self):
        self.kunden.clear()
```

```robot falsch
class Testdaten:

    def __init__(self, praefix="test"):
        self.praefix = praefix
        self.kunden = []

    def lege_kunde_an(self, name):
        self.kunden.append(name)
        return f"{self.praefix}-{len(self.kunden)}"

    def anzahl_kunden(self):
        return len(self.kunden)

    def _raeume_auf(self):
        self.kunden.clear()
```

```markdown merksatz
Was ein Keyword sich merken soll, steht in `self`. `__init__` legt den Anfangszustand an und bekommt die Werte hinter dem Pfad.
```

## Herausforderung: eine Sitzung pro Umgebung {id=herausforderung-sitzung-pro-umgebung typ=schreiben sprache=robot datei=Umgebung.py niveau=sicher}

**Aufgabe:** Schreib die Library `Umgebung`. Sie lebt eine ganze Suite lang. `__init__` bekommt `name` (Vorgabe `dev`). `adresse()` gibt `https://<name>.example.test` zurück. `besuche(seite)` merkt sich die Seite. `besucht_sollte_sein(anzahl)` wirft `AssertionError` mit `Besucht: <n> Seiten, erwartet <anzahl>`, wenn die Zahl nicht stimmt; denk an den Typ-Hinweis.

```robot start
# Umgebung.py
```

```robot beilage tests.robot
*** Settings ***
Library    Umgebung.py    name=qa

*** Test Cases ***
Adresse
    ${a}=    Adresse
    Should Be Equal    ${a}    https://qa.example.test

Startseite
    Besuche    start

Profil
    Besuche    profil
    Besucht Sollte Sein    2

Falsche Zahl
    Run Keyword And Expect Error    Besucht: 2 Seiten, erwartet 3    Besucht Sollte Sein    3
```

```text tipp
`ROBOT_LIBRARY_SCOPE = "SUITE"`, sonst vergisst `Profil` die Seite aus `Startseite`.
```

```python check
rot = [(t["name"], t["message"]) for t in tests if t["status"] != "PASS"]
pruefe(len(tests) == 4 and not rot, f"Noch rot: {rot}")
```

```robot loesung
class Umgebung:
    ROBOT_LIBRARY_SCOPE = "SUITE"

    def __init__(self, name="dev"):
        self.name = name
        self.seiten = []

    def adresse(self):
        return f"https://{self.name}.example.test"

    def besuche(self, seite):
        self.seiten.append(seite)

    def besucht_sollte_sein(self, anzahl: int):
        if len(self.seiten) != anzahl:
            raise AssertionError(f"Besucht: {len(self.seiten)} Seiten, erwartet {anzahl}")
```

```robot richtig
class Umgebung:
    ROBOT_LIBRARY_SCOPE = "GLOBAL"

    def __init__(self, name: str = "dev"):
        self._name = name
        self._seiten: list[str] = []

    def adresse(self) -> str:
        return "https://" + self._name + ".example.test"

    def besuche(self, seite: str) -> None:
        self._seiten.append(seite)

    def besucht_sollte_sein(self, anzahl: int) -> None:
        n = len(self._seiten)
        assert n == anzahl, f"Besucht: {n} Seiten, erwartet {anzahl}"
```

```robot falsch
class Umgebung:

    def __init__(self, name="dev"):
        self.name = name
        self.seiten = []

    def adresse(self):
        return f"https://{self.name}.example.test"

    def besuche(self, seite):
        self.seiten.append(seite)

    def besucht_sollte_sein(self, anzahl: int):
        if len(self.seiten) != anzahl:
            raise AssertionError(f"Besucht: {len(self.seiten)} Seiten, erwartet {anzahl}")
```

```robot falsch
class Umgebung:
    ROBOT_LIBRARY_SCOPE = "SUITE"

    def __init__(self, name="dev"):
        self.name = name
        self.seiten = []

    def adresse(self):
        return f"https://{self.name}.example.test"

    def besuche(self, seite):
        self.seiten.append(seite)

    def besucht_sollte_sein(self, anzahl):
        if len(self.seiten) != anzahl:
            raise AssertionError(f"Besucht: {len(self.seiten)} Seiten, erwartet {anzahl}")
```

```markdown merksatz
Eine Library mit Scope `SUITE` ist ein gemeinsames Gedächtnis für alle Tests der Suite. Werte fürs Einbinden kommen über `__init__`.
```

## Wiederholung {typ=karten}

```robot karte
*** Test Cases ***
T
    VAR    @{kunden}    Anna    Ben
    ${n}=    Get Length    ${kunden}
    Log To Console    pilot-${n}
```

```robot karte
*** Settings ***
Library    Collections

*** Test Cases ***
T
    VAR    @{seiten}    start
    Append To List    ${seiten}    profil
    Log To Console    ${seiten}
```

## Einstufung: Datei und Klasse {id=einstufung-datei-und-klasse typ=bug sprache=robot datei=Warenkorb.py zweck=einstufung}

**Aufgabe:** Robot Framework meldet `Imported library 'Warenkorb.py' contains no keywords.` Mach den Test grün, ändere nur `Warenkorb.py`.

```robot start
class Korb:

    def __init__(self):
        self.artikel = []

    def lege_artikel_an(self, name):
        self.artikel.append(name)
        return len(self.artikel)
```

```robot beilage tests.robot
*** Settings ***
Library    Warenkorb.py

*** Test Cases ***
Zwei Artikel
    Lege Artikel An    Buch
    ${n}=    Lege Artikel An    Stift
    Should Be Equal As Integers    ${n}    2
```

```python check
t = test("Zwei Artikel")
pruefe(t is not None and t["status"] == "PASS", f"Der Test ist noch rot: {t['message'] if t else ''}")
```

```robot loesung
class Warenkorb:

    def __init__(self):
        self.artikel = []

    def lege_artikel_an(self, name):
        self.artikel.append(name)
        return len(self.artikel)
```

```robot falsch
class warenkorb:

    def __init__(self):
        self.artikel = []

    def lege_artikel_an(self, name):
        self.artikel.append(name)
        return len(self.artikel)
```
