---
id: s2-b05-l04
titel: "Mini-Projekt: Eine Library für den Warenkorb"
art: projekt
stufe: 2
block: 5
block_titel: Eigene Python-Libraries
nummer: 4
dauer_min: 40
version: 1
fuehrt_ein: []
braucht: [print, strings, kommentare, variablen, zahlen, rechnen, bool, type, typumwandlung, objekte, methoden, f-strings, listen, index, len, in, listen-aendern, slicing, dict, get, tupel, sets, verschachtelt, vergleiche, bool-logik, if, einrueckung, for, range, while, schleifen-steuerung, zaehlmuster, assert, comprehensions, funktionen, return, parameter, scope, module, eigene-module, exceptions, raise, dateien, with, dateien-schreiben, json, klassen, self, zustand, klassen-design, debugging, venv, pip, rf-testfall, rf-libraries, rf-ausfuehren, rf-log, rf-variablen, rf-listen-dicts, rf-gueltigkeit, rf-umgebungen, rf-keywords, rf-argumente, rf-resources, rf-projekt, rf-kontrollfluss, rf-setup, rf-tags, rf-daten, rf-python-library, rf-library-meldungen, rf-library-klasse]
ziele:
  - Eine Library als Klasse mit Logging und Prüf-Keyword lesen und ihre Meldungen vorhersagen
  - Einen Fehler bei der Umwandlung von Argumenten finden
  - Tests auf ein Prüf-Keyword umstellen und die Library um Keywords erweitern
---

## Die Warenkorb-Library {id=die-warenkorb-library typ=info niveau=einstieg}

Für die Shop-Tests gibt es jetzt eine eigene Library. Alles aus diesem Block steckt drin: eine Klasse mit dem Namen der Datei, ein Wert beim Einbinden (`kunde=anna`), Typ-Hinweise, `logging.info` fürs Log und ein Prüf-Keyword, das mit `AssertionError` meldet, was nicht stimmt.

```python
import logging


class Warenkorb:
    """Ein Warenkorb pro Test, Preise in ganzen Euro."""

    def __init__(self, kunde="gast"):
        self.kunde = kunde
        self.artikel = {}

    def lege_artikel_an(self, name, preis: int):
        logging.info(f"{self.kunde} legt {name} für {preis} Euro in den Korb")
        self.artikel[name] = preis

    def summe(self):
        return sum(self.artikel.values())

    def anzahl_artikel(self):
        return len(self.artikel)

    def artikel_sollte_im_korb_sein(self, name):
        if name not in self.artikel:
            raise AssertionError(f"{name} fehlt im Warenkorb von {self.kunde}")

    def summe_sollte_sein(self, erwartet: int):
        if self.summe() != erwartet:
            raise AssertionError(f"Summe ist {self.summe()} Euro, erwartet {erwartet} Euro")
```

```robot
*** Settings ***
Library    Warenkorb.py    kunde=anna

*** Test Cases ***
Leerer Korb
    Summe Sollte Sein    0

Zwei Artikel
    Lege Artikel An    Buch     12
    Lege Artikel An    Stift    3
    Summe Sollte Sein    15

Falsche Summe wird gemeldet
    Lege Artikel An    Buch    12
    Run Keyword And Expect Error    Summe ist 12 Euro, erwartet 10 Euro
    ...    Summe Sollte Sein    10
```

Lies zuerst die Library, dann die Tests. Frag dich bei jedem Aufruf: Welche Methode läuft, welcher Wert kommt an, und was steht danach im Log?

## Was steht im Report? {id=was-steht-im-report typ=frage}

Ein Test ruft `Lege Artikel An    Buch    12` und dann `Summe Sollte Sein    20` auf. Was steht im Report?

```text wahl-richtig
`Summe ist 12 Euro, erwartet 20 Euro`
```

```text wahl
`AssertionError: Summe ist 12 Euro, erwartet 20 Euro`
---
Bei `AssertionError` lässt Robot Framework den Namen der Exception weg.
```

```text wahl
`anna legt Buch für 12 Euro in den Korb`
---
Das ist die INFO-Zeile im Log. Im Report steht nur die Meldung, an der der Test scheitert.
```

```markdown erklaerung
`Summe Sollte Sein` wirft `AssertionError` mit der fachlichen Meldung. Die INFO-Zeilen aus `logging.info` stehen im Log beim jeweiligen Schritt.
```

## Wie viele Artikel kennt der zweite Test? {id=wie-viele-artikel typ=frage niveau=einstieg,basis}

Der erste Test legt ein Buch in den Korb. Wie viele Artikel liegen am Anfang des zweiten Tests darin?

```text wahl-richtig
Keiner. Ohne `ROBOT_LIBRARY_SCOPE` bekommt jeder Test einen neuen Warenkorb.
```

```text wahl
Das Buch aus dem ersten Test.
---
So wäre es mit `ROBOT_LIBRARY_SCOPE = "SUITE"`. Die Vorgabe ist ein neues Objekt pro Test.
```

```text wahl
Das hängt davon ab, ob der erste Test grün war.
---
Das Ergebnis eines Tests ändert nichts daran, wann Robot Framework ein neues Objekt baut.
```

```markdown erklaerung
Scope `TEST` ist hier genau richtig: Jeder Test startet mit einem leeren Korb, ohne dass jemand aufräumen muss.
```

## Fehler in der Summe {id=fehler-in-der-summe typ=bug sprache=robot datei=Warenkorb.py}

Nach einer Änderung scheitert `Zwei Artikel` mit `TypeError: unsupported operand type(s) for +: 'int' and 'str'`.

**Aufgabe:** Finde den Fehler in `Warenkorb.py`.

```robot start
import logging


class Warenkorb:
    """Ein Warenkorb pro Test, Preise in ganzen Euro."""

    def __init__(self, kunde="gast"):
        self.kunde = kunde
        self.artikel = {}

    def lege_artikel_an(self, name, preis):
        logging.info(f"{self.kunde} legt {name} für {preis} Euro in den Korb")
        self.artikel[name] = preis

    def summe(self):
        return sum(self.artikel.values())

    def anzahl_artikel(self):
        return len(self.artikel)

    def artikel_sollte_im_korb_sein(self, name):
        if name not in self.artikel:
            raise AssertionError(f"{name} fehlt im Warenkorb von {self.kunde}")

    def summe_sollte_sein(self, erwartet: int):
        if self.summe() != erwartet:
            raise AssertionError(f"Summe ist {self.summe()} Euro, erwartet {erwartet} Euro")
```

```robot beilage tests.robot
*** Settings ***
Library    Warenkorb.py    kunde=anna

*** Test Cases ***
Leerer Korb
    Summe Sollte Sein    0

Zwei Artikel
    Lege Artikel An    Buch     12
    Lege Artikel An    Stift    3
    Summe Sollte Sein    15

Falsche Summe wird gemeldet
    Lege Artikel An    Buch    12
    Run Keyword And Expect Error    Summe ist 12 Euro, erwartet 10 Euro
    ...    Summe Sollte Sein    10
```

```text tipp
Aus Robot-Code kommt jedes Argument als Text an. Was wandelt `12` in eine Zahl um?
```

```python check
rot = [(t["name"], t["message"]) for t in tests if t["status"] != "PASS"]
pruefe(len(tests) == 3 and not rot, f"Noch rot: {rot}")
pruefe("int(" not in code.split("def summe")[1].split("def summe_sollte_sein")[0] or "preis: int" in code, "Wandle beim Anlegen um, nicht erst beim Rechnen.")
```

```robot loesung
import logging


class Warenkorb:
    """Ein Warenkorb pro Test, Preise in ganzen Euro."""

    def __init__(self, kunde="gast"):
        self.kunde = kunde
        self.artikel = {}

    def lege_artikel_an(self, name, preis: int):
        logging.info(f"{self.kunde} legt {name} für {preis} Euro in den Korb")
        self.artikel[name] = preis

    def summe(self):
        return sum(self.artikel.values())

    def anzahl_artikel(self):
        return len(self.artikel)

    def artikel_sollte_im_korb_sein(self, name):
        if name not in self.artikel:
            raise AssertionError(f"{name} fehlt im Warenkorb von {self.kunde}")

    def summe_sollte_sein(self, erwartet: int):
        if self.summe() != erwartet:
            raise AssertionError(f"Summe ist {self.summe()} Euro, erwartet {erwartet} Euro")
```

```robot richtig
import logging


class Warenkorb:
    """Ein Warenkorb pro Test, Preise in ganzen Euro."""

    def __init__(self, kunde="gast"):
        self.kunde = kunde
        self.artikel = {}

    def lege_artikel_an(self, name, preis):
        logging.info(f"{self.kunde} legt {name} für {preis} Euro in den Korb")
        self.artikel[name] = int(preis)

    def summe(self):
        return sum(self.artikel.values())

    def anzahl_artikel(self):
        return len(self.artikel)

    def artikel_sollte_im_korb_sein(self, name):
        if name not in self.artikel:
            raise AssertionError(f"{name} fehlt im Warenkorb von {self.kunde}")

    def summe_sollte_sein(self, erwartet: int):
        if self.summe() != erwartet:
            raise AssertionError(f"Summe ist {self.summe()} Euro, erwartet {erwartet} Euro")
```

```robot falsch
import logging


class Warenkorb:
    """Ein Warenkorb pro Test, Preise in ganzen Euro."""

    def __init__(self, kunde="gast"):
        self.kunde = kunde
        self.artikel = {}

    def lege_artikel_an(self, name, preis):
        logging.info(f"{self.kunde} legt {name} für {preis} Euro in den Korb")
        self.artikel[name] = preis

    def summe(self):
        return sum(self.artikel.values())

    def anzahl_artikel(self):
        return len(self.artikel)

    def artikel_sollte_im_korb_sein(self, name):
        if name not in self.artikel:
            raise AssertionError(f"{name} fehlt im Warenkorb von {self.kunde}")

    def summe_sollte_sein(self, erwartet):
        if self.summe() != erwartet:
            raise AssertionError(f"Summe ist {self.summe()} Euro, erwartet {erwartet} Euro")
```

```markdown merksatz
Rechnet eine Library mit Argumenten aus Robot-Code, braucht sie Typ-Hinweise wie `preis: int`. Sonst sind es Texte.
```

## Tests auf das Prüf-Keyword umstellen {id=tests-umstellen typ=aendern sprache=robot}

Ältere Tests holen die Summe und vergleichen selbst.

**Aufgabe:** Ersetze in `Leerer Korb` und `Zwei Artikel` das Holen und Vergleichen durch `Summe Sollte Sein`.

```robot start
*** Settings ***
Library    Warenkorb.py    kunde=anna

*** Test Cases ***
Leerer Korb
    ${summe}=    Summe
    Should Be Equal As Integers    ${summe}    0

Zwei Artikel
    Lege Artikel An    Buch     12
    Lege Artikel An    Stift    3
    ${summe}=    Summe
    Should Be Equal As Integers    ${summe}    15

Falsche Summe wird gemeldet
    Lege Artikel An    Buch    12
    Run Keyword And Expect Error    Summe ist 12 Euro, erwartet 10 Euro
    ...    Summe Sollte Sein    10
```

```robot beilage Warenkorb.py
import logging


class Warenkorb:
    """Ein Warenkorb pro Test, Preise in ganzen Euro."""

    def __init__(self, kunde="gast"):
        self.kunde = kunde
        self.artikel = {}

    def lege_artikel_an(self, name, preis: int):
        logging.info(f"{self.kunde} legt {name} für {preis} Euro in den Korb")
        self.artikel[name] = preis

    def summe(self):
        return sum(self.artikel.values())

    def anzahl_artikel(self):
        return len(self.artikel)

    def artikel_sollte_im_korb_sein(self, name):
        if name not in self.artikel:
            raise AssertionError(f"{name} fehlt im Warenkorb von {self.kunde}")

    def summe_sollte_sein(self, erwartet: int):
        if self.summe() != erwartet:
            raise AssertionError(f"Summe ist {self.summe()} Euro, erwartet {erwartet} Euro")
```

```text tipp
`Summe Sollte Sein    15` ersetzt die zwei Zeilen mit `${summe}=    Summe` und `Should Be Equal As Integers`.
```

```python check
rot = [(t["name"], t["message"]) for t in tests if t["status"] != "PASS"]
pruefe(len(tests) == 3 and not rot, f"Noch rot: {rot}")
pruefe(not steht_im_code("Should Be Equal As Integers"), "Vergleiche mit Summe Sollte Sein statt Should Be Equal As Integers.")
pruefe(code.count("Summe Sollte Sein") >= 3, "Leerer Korb und Zwei Artikel rufen Summe Sollte Sein auf.")
```

```robot loesung
*** Settings ***
Library    Warenkorb.py    kunde=anna

*** Test Cases ***
Leerer Korb
    Summe Sollte Sein    0

Zwei Artikel
    Lege Artikel An    Buch     12
    Lege Artikel An    Stift    3
    Summe Sollte Sein    15

Falsche Summe wird gemeldet
    Lege Artikel An    Buch    12
    Run Keyword And Expect Error    Summe ist 12 Euro, erwartet 10 Euro
    ...    Summe Sollte Sein    10
```

```robot falsch
*** Settings ***
Library    Warenkorb.py    kunde=anna

*** Test Cases ***
Leerer Korb
    ${summe}=    Summe
    Should Be Equal As Integers    ${summe}    0

Zwei Artikel
    Lege Artikel An    Buch     12
    Lege Artikel An    Stift    3
    Summe Sollte Sein    15

Falsche Summe wird gemeldet
    Lege Artikel An    Buch    12
    Run Keyword And Expect Error    Summe ist 12 Euro, erwartet 10 Euro
    ...    Summe Sollte Sein    10
```

```markdown merksatz
Ein Prüf-Keyword aus der Library liefert die bessere Meldung als ein eigener Vergleich im Test.
```

## Rabatt für den Korb {id=rabatt-fuer-den-korb typ=schreiben sprache=robot datei=Warenkorb.py}

**Aufgabe:** Ergänze in `Warenkorb.py` das Keyword `rabatt_anwenden(prozent)`. Es senkt jeden Preis um so viel Prozent, auf ganze Euro abgerundet: `preis * (100 - prozent) // 100`.

```robot start-einstieg
import logging


class Warenkorb:
    """Ein Warenkorb pro Test, Preise in ganzen Euro."""

    def __init__(self, kunde="gast"):
        self.kunde = kunde
        self.artikel = {}

    def lege_artikel_an(self, name, preis: int):
        logging.info(f"{self.kunde} legt {name} für {preis} Euro in den Korb")
        self.artikel[name] = preis

    def summe(self):
        return sum(self.artikel.values())

    def anzahl_artikel(self):
        return len(self.artikel)

    def artikel_sollte_im_korb_sein(self, name):
        if name not in self.artikel:
            raise AssertionError(f"{name} fehlt im Warenkorb von {self.kunde}")

    def summe_sollte_sein(self, erwartet: int):
        if self.summe() != erwartet:
            raise AssertionError(f"Summe ist {self.summe()} Euro, erwartet {erwartet} Euro")

    def rabatt_anwenden(self, prozent: ___):
        for name, preis in self.artikel.items():
            self.artikel[name] = preis * (100 - ___) // 100
        logging.info(f"{prozent} Prozent Rabatt für {self.kunde}")
```

```robot start
import logging


class Warenkorb:
    """Ein Warenkorb pro Test, Preise in ganzen Euro."""

    def __init__(self, kunde="gast"):
        self.kunde = kunde
        self.artikel = {}

    def lege_artikel_an(self, name, preis: int):
        logging.info(f"{self.kunde} legt {name} für {preis} Euro in den Korb")
        self.artikel[name] = preis

    def summe(self):
        return sum(self.artikel.values())

    def anzahl_artikel(self):
        return len(self.artikel)

    def artikel_sollte_im_korb_sein(self, name):
        if name not in self.artikel:
            raise AssertionError(f"{name} fehlt im Warenkorb von {self.kunde}")

    def summe_sollte_sein(self, erwartet: int):
        if self.summe() != erwartet:
            raise AssertionError(f"Summe ist {self.summe()} Euro, erwartet {erwartet} Euro")

    def rabatt_anwenden(self, prozent: int):
        # jeden Preis um prozent senken, ganze Euro abrunden
        ...
```

```robot start-sicher
import logging


class Warenkorb:
    """Ein Warenkorb pro Test, Preise in ganzen Euro."""

    def __init__(self, kunde="gast"):
        self.kunde = kunde
        self.artikel = {}

    def lege_artikel_an(self, name, preis: int):
        logging.info(f"{self.kunde} legt {name} für {preis} Euro in den Korb")
        self.artikel[name] = preis

    def summe(self):
        return sum(self.artikel.values())

    def anzahl_artikel(self):
        return len(self.artikel)

    def artikel_sollte_im_korb_sein(self, name):
        if name not in self.artikel:
            raise AssertionError(f"{name} fehlt im Warenkorb von {self.kunde}")

    def summe_sollte_sein(self, erwartet: int):
        if self.summe() != erwartet:
            raise AssertionError(f"Summe ist {self.summe()} Euro, erwartet {erwartet} Euro")
```

```robot beilage tests.robot
*** Settings ***
Library    Warenkorb.py    kunde=anna

*** Test Cases ***
Leerer Korb
    Summe Sollte Sein    0

Zwei Artikel
    Lege Artikel An    Buch     12
    Lege Artikel An    Stift    3
    Summe Sollte Sein    15

Falsche Summe wird gemeldet
    Lege Artikel An    Buch    12
    Run Keyword And Expect Error    Summe ist 12 Euro, erwartet 10 Euro
    ...    Summe Sollte Sein    10

Zehn Prozent Rabatt
    Lege Artikel An    Buch     20
    Lege Artikel An    Lampe    50
    Rabatt Anwenden    10
    Summe Sollte Sein    63

Rabatt abgerundet
    Lege Artikel An    Stift    3
    Rabatt Anwenden    10
    Summe Sollte Sein    2
```

```text tipp
Ohne `prozent: int` ist `100 - prozent` ein Fehler, weil `prozent` als Text ankommt.
```

```text tipp
`for name, preis in self.artikel.items():` geht alle Artikel durch; `self.artikel[name] = …` setzt den neuen Preis.
```

```python check
rot = [(t["name"], t["message"]) for t in tests if t["status"] != "PASS"]
pruefe(len(tests) == 5 and not rot, f"Noch rot: {rot}")
```

```robot loesung
import logging


class Warenkorb:
    """Ein Warenkorb pro Test, Preise in ganzen Euro."""

    def __init__(self, kunde="gast"):
        self.kunde = kunde
        self.artikel = {}

    def lege_artikel_an(self, name, preis: int):
        logging.info(f"{self.kunde} legt {name} für {preis} Euro in den Korb")
        self.artikel[name] = preis

    def summe(self):
        return sum(self.artikel.values())

    def anzahl_artikel(self):
        return len(self.artikel)

    def artikel_sollte_im_korb_sein(self, name):
        if name not in self.artikel:
            raise AssertionError(f"{name} fehlt im Warenkorb von {self.kunde}")

    def summe_sollte_sein(self, erwartet: int):
        if self.summe() != erwartet:
            raise AssertionError(f"Summe ist {self.summe()} Euro, erwartet {erwartet} Euro")

    def rabatt_anwenden(self, prozent: int):
        for name, preis in self.artikel.items():
            self.artikel[name] = preis * (100 - prozent) // 100
        logging.info(f"{prozent} Prozent Rabatt für {self.kunde}")
```

```robot richtig
import logging


class Warenkorb:
    """Ein Warenkorb pro Test, Preise in ganzen Euro."""

    def __init__(self, kunde="gast"):
        self.kunde = kunde
        self.artikel = {}

    def lege_artikel_an(self, name, preis: int):
        logging.info(f"{self.kunde} legt {name} für {preis} Euro in den Korb")
        self.artikel[name] = preis

    def summe(self):
        return sum(self.artikel.values())

    def anzahl_artikel(self):
        return len(self.artikel)

    def artikel_sollte_im_korb_sein(self, name):
        if name not in self.artikel:
            raise AssertionError(f"{name} fehlt im Warenkorb von {self.kunde}")

    def summe_sollte_sein(self, erwartet: int):
        if self.summe() != erwartet:
            raise AssertionError(f"Summe ist {self.summe()} Euro, erwartet {erwartet} Euro")

    def rabatt_anwenden(self, prozent: int) -> None:
        self.artikel = {name: preis * (100 - prozent) // 100 for name, preis in self.artikel.items()}
```

```robot falsch
import logging


class Warenkorb:
    """Ein Warenkorb pro Test, Preise in ganzen Euro."""

    def __init__(self, kunde="gast"):
        self.kunde = kunde
        self.artikel = {}

    def lege_artikel_an(self, name, preis: int):
        logging.info(f"{self.kunde} legt {name} für {preis} Euro in den Korb")
        self.artikel[name] = preis

    def summe(self):
        return sum(self.artikel.values())

    def anzahl_artikel(self):
        return len(self.artikel)

    def artikel_sollte_im_korb_sein(self, name):
        if name not in self.artikel:
            raise AssertionError(f"{name} fehlt im Warenkorb von {self.kunde}")

    def summe_sollte_sein(self, erwartet: int):
        if self.summe() != erwartet:
            raise AssertionError(f"Summe ist {self.summe()} Euro, erwartet {erwartet} Euro")

    def rabatt_anwenden(self, prozent: int):
        for name, preis in self.artikel.items():
            self.artikel[name] = round(preis * (100 - prozent) / 100)
        logging.info(f"{prozent} Prozent Rabatt für {self.kunde}")
```

```robot falsch
import logging


class Warenkorb:
    """Ein Warenkorb pro Test, Preise in ganzen Euro."""

    def __init__(self, kunde="gast"):
        self.kunde = kunde
        self.artikel = {}

    def lege_artikel_an(self, name, preis: int):
        logging.info(f"{self.kunde} legt {name} für {preis} Euro in den Korb")
        self.artikel[name] = preis

    def summe(self):
        return sum(self.artikel.values())

    def anzahl_artikel(self):
        return len(self.artikel)

    def artikel_sollte_im_korb_sein(self, name):
        if name not in self.artikel:
            raise AssertionError(f"{name} fehlt im Warenkorb von {self.kunde}")

    def summe_sollte_sein(self, erwartet: int):
        if self.summe() != erwartet:
            raise AssertionError(f"Summe ist {self.summe()} Euro, erwartet {erwartet} Euro")

    def rabatt_anwenden(self, prozent):
        for name, preis in self.artikel.items():
            preis * (100 - int(prozent)) // 100
        logging.info(f"{prozent} Prozent Rabatt für {self.kunde}")
```

```markdown merksatz
Eine Library wächst Keyword für Keyword. Jedes neue Keyword bekommt Typ-Hinweise und einen Test, der es prüft.
```

## Herausforderung: Artikel entfernen {id=herausforderung-artikel-entfernen typ=schreiben sprache=robot datei=Warenkorb.py niveau=sicher}

**Aufgabe:** Ergänze das Keyword `entferne_artikel(name)`. Liegt der Artikel nicht im Korb, wirft es `AssertionError` mit `<name> ist nicht im Warenkorb`. Sonst entfernt es ihn und schreibt `<kunde> entfernt <name>` ins Log.

```robot start
import logging


class Warenkorb:
    """Ein Warenkorb pro Test, Preise in ganzen Euro."""

    def __init__(self, kunde="gast"):
        self.kunde = kunde
        self.artikel = {}

    def lege_artikel_an(self, name, preis: int):
        logging.info(f"{self.kunde} legt {name} für {preis} Euro in den Korb")
        self.artikel[name] = preis

    def summe(self):
        return sum(self.artikel.values())

    def anzahl_artikel(self):
        return len(self.artikel)

    def artikel_sollte_im_korb_sein(self, name):
        if name not in self.artikel:
            raise AssertionError(f"{name} fehlt im Warenkorb von {self.kunde}")

    def summe_sollte_sein(self, erwartet: int):
        if self.summe() != erwartet:
            raise AssertionError(f"Summe ist {self.summe()} Euro, erwartet {erwartet} Euro")
```

```robot beilage tests.robot
*** Settings ***
Library    Warenkorb.py    kunde=anna

*** Test Cases ***
Leerer Korb
    Summe Sollte Sein    0

Zwei Artikel
    Lege Artikel An    Buch     12
    Lege Artikel An    Stift    3
    Summe Sollte Sein    15

Falsche Summe wird gemeldet
    Lege Artikel An    Buch    12
    Run Keyword And Expect Error    Summe ist 12 Euro, erwartet 10 Euro
    ...    Summe Sollte Sein    10

Artikel entfernen
    Lege Artikel An    Buch     12
    Lege Artikel An    Stift    3
    Entferne Artikel    Stift
    Summe Sollte Sein    12

Unbekannter Artikel
    Run Keyword And Expect Error    Lampe ist nicht im Warenkorb
    ...    Entferne Artikel    Lampe
```

```text tipp
`del self.artikel[name]` entfernt einen Eintrag aus dem Dictionary.
```

```python check
rot = [(t["name"], t["message"]) for t in tests if t["status"] != "PASS"]
pruefe(len(tests) == 5 and not rot, f"Noch rot: {rot}")
info = [m["text"] for m in meldungen(test("Artikel entfernen")) if m["stufe"] == "INFO"]
pruefe("anna entfernt Stift" in info, f"Im Log fehlt „anna entfernt Stift“. Gefunden: {info}")
```

```robot loesung
import logging


class Warenkorb:
    """Ein Warenkorb pro Test, Preise in ganzen Euro."""

    def __init__(self, kunde="gast"):
        self.kunde = kunde
        self.artikel = {}

    def lege_artikel_an(self, name, preis: int):
        logging.info(f"{self.kunde} legt {name} für {preis} Euro in den Korb")
        self.artikel[name] = preis

    def summe(self):
        return sum(self.artikel.values())

    def anzahl_artikel(self):
        return len(self.artikel)

    def artikel_sollte_im_korb_sein(self, name):
        if name not in self.artikel:
            raise AssertionError(f"{name} fehlt im Warenkorb von {self.kunde}")

    def summe_sollte_sein(self, erwartet: int):
        if self.summe() != erwartet:
            raise AssertionError(f"Summe ist {self.summe()} Euro, erwartet {erwartet} Euro")

    def entferne_artikel(self, name):
        if name not in self.artikel:
            raise AssertionError(f"{name} ist nicht im Warenkorb")
        del self.artikel[name]
        logging.info(f"{self.kunde} entfernt {name}")
```

```robot richtig
import logging


class Warenkorb:
    """Ein Warenkorb pro Test, Preise in ganzen Euro."""

    def __init__(self, kunde="gast"):
        self.kunde = kunde
        self.artikel = {}

    def lege_artikel_an(self, name, preis: int):
        logging.info(f"{self.kunde} legt {name} für {preis} Euro in den Korb")
        self.artikel[name] = preis

    def summe(self):
        return sum(self.artikel.values())

    def anzahl_artikel(self):
        return len(self.artikel)

    def artikel_sollte_im_korb_sein(self, name):
        if name not in self.artikel:
            raise AssertionError(f"{name} fehlt im Warenkorb von {self.kunde}")

    def summe_sollte_sein(self, erwartet: int):
        if self.summe() != erwartet:
            raise AssertionError(f"Summe ist {self.summe()} Euro, erwartet {erwartet} Euro")

    def entferne_artikel(self, name):
        try:
            del self.artikel[name]
        except KeyError:
            raise AssertionError(f"{name} ist nicht im Warenkorb") from None
        logging.info("%s entfernt %s", self.kunde, name)
```

```robot falsch
import logging


class Warenkorb:
    """Ein Warenkorb pro Test, Preise in ganzen Euro."""

    def __init__(self, kunde="gast"):
        self.kunde = kunde
        self.artikel = {}

    def lege_artikel_an(self, name, preis: int):
        logging.info(f"{self.kunde} legt {name} für {preis} Euro in den Korb")
        self.artikel[name] = preis

    def summe(self):
        return sum(self.artikel.values())

    def anzahl_artikel(self):
        return len(self.artikel)

    def artikel_sollte_im_korb_sein(self, name):
        if name not in self.artikel:
            raise AssertionError(f"{name} fehlt im Warenkorb von {self.kunde}")

    def summe_sollte_sein(self, erwartet: int):
        if self.summe() != erwartet:
            raise AssertionError(f"Summe ist {self.summe()} Euro, erwartet {erwartet} Euro")

    def entferne_artikel(self, name):
        if name not in self.artikel:
            raise KeyError(f"{name} ist nicht im Warenkorb")
        del self.artikel[name]
        logging.info(f"{self.kunde} entfernt {name}")
```

```robot falsch
import logging


class Warenkorb:
    """Ein Warenkorb pro Test, Preise in ganzen Euro."""

    def __init__(self, kunde="gast"):
        self.kunde = kunde
        self.artikel = {}

    def lege_artikel_an(self, name, preis: int):
        logging.info(f"{self.kunde} legt {name} für {preis} Euro in den Korb")
        self.artikel[name] = preis

    def summe(self):
        return sum(self.artikel.values())

    def anzahl_artikel(self):
        return len(self.artikel)

    def artikel_sollte_im_korb_sein(self, name):
        if name not in self.artikel:
            raise AssertionError(f"{name} fehlt im Warenkorb von {self.kunde}")

    def summe_sollte_sein(self, erwartet: int):
        if self.summe() != erwartet:
            raise AssertionError(f"Summe ist {self.summe()} Euro, erwartet {erwartet} Euro")

    def entferne_artikel(self, name):
        if name not in self.artikel:
            raise AssertionError(f"{name} ist nicht im Warenkorb")
        del self.artikel[name]

```

```markdown merksatz
Ein gutes Keyword meldet fachlich, was schiefging, und erzählt im Log, was es getan hat.
```

## Wiederholung {typ=karten}

```robot karte
*** Test Cases ***
T
    ${m}=    Run Keyword And Expect Error    *    Should Be Equal As Integers    12    15
    Log To Console    ${m}
```

```robot karte
*** Test Cases ***
T
    VAR    &{korb}    Buch=12    Stift=3
    ${n}=    Get Length    ${korb}
    Log To Console    ${n} Artikel
```
