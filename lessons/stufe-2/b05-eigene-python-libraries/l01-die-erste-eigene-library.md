---
id: s2-b05-l01
titel: Die erste eigene Library – Keywords in Python
stufe: 2
block: 5
block_titel: Eigene Python-Libraries
nummer: 1
dauer_min: 35
version: 2
fuehrt_ein: [rf-python-library]
braucht: [print, strings, kommentare, variablen, zahlen, rechnen, bool, type, typumwandlung, objekte, methoden, f-strings, listen, index, len, in, listen-aendern, slicing, dict, get, tupel, sets, verschachtelt, vergleiche, bool-logik, if, einrueckung, for, range, while, schleifen-steuerung, zaehlmuster, assert, comprehensions, funktionen, return, parameter, scope, module, eigene-module, exceptions, raise, dateien, with, dateien-schreiben, json, klassen, self, zustand, klassen-design, debugging, venv, pip, rf-testfall, rf-libraries, rf-ausfuehren, rf-log, rf-variablen, rf-listen-dicts, rf-gueltigkeit, rf-umgebungen, rf-keywords, rf-argumente, rf-resources, rf-projekt, rf-kontrollfluss, rf-setup, rf-tags, rf-daten]
ziele:
  - Eine Python-Datei als Library einbinden und ihre Funktionen als Keywords aufrufen
  - Vorhersagen, welche Funktionen zu Keywords werden und wie sie heißen
  - Mit Typ-Hinweisen dafür sorgen, dass Argumente richtig umgewandelt ankommen
---

## Eine Python-Datei als Library {id=eine-python-datei-als-library typ=info}

Manches ist in Robot-Code mühsam: Text zerlegen, rechnen, Daten prüfen. Das schreibst du in Python, und Robot Framework ruft es als Keyword auf. Eine einfache **Library** ist eine Python-Datei mit Funktionen:

```python
# bestellung.py
def _ist_bestellnummer(wort):
    teile = wort.split("-")
    return len(teile) == 3 and teile[0] == "B" and teile[1].isdigit() and teile[2].isdigit()


def bestellnummer_aus_text(text: str) -> str:
    """Sucht eine Bestellnummer wie B-2026-00042 im Text."""
    for wort in text.split():
        wort = wort.strip(".,!")
        if _ist_bestellnummer(wort):
            return wort
    raise ValueError(f"Keine Bestellnummer in: {text}")
```

```robot
*** Settings ***
Library    bestellung.py

*** Test Cases ***
Nummer gefunden
    ${nummer}=    Bestellnummer Aus Text    Danke! Ihre Bestellung B-2026-00042 ist eingegangen.
    Should Be Equal    ${nummer}    B-2026-00042

Keine Nummer
    Run Keyword And Expect Error    ValueError: Keine Bestellnummer in: Danke.
    ...    Bestellnummer Aus Text    Danke.
```

- Der Pfad hinter `Library` gilt wie bei Resource-Dateien relativ zur Datei, die ihn einbindet. In einem Projekt steht dort etwa `../libraries/bestellung.py`.
- Jede Funktion ohne Unterstrich vorne wird ein Keyword. Aus `bestellnummer_aus_text` wird `Bestellnummer Aus Text`. Groß- und Kleinschreibung sowie Unterstriche und Leerzeichen zählen beim Aufruf nicht.
- `_ist_bestellnummer` bleibt privat: `Ist Bestellnummer` meldet `No keyword with name 'Ist Bestellnummer' found.`
- Was die Funktion mit `return` zurückgibt, landet in `${nummer}`. Eine Exception lässt den Test scheitern, hier mit `ValueError: Keine Bestellnummer in: …`.
- `Run Keyword And Expect Error` prüft, dass ein Keyword mit genau dieser Meldung scheitert. `...` setzt eine lange Zeile in der nächsten fort.

Aus Robot-Code kommt jedes Argument als Text an. Ein **Typ-Hinweis** wie `status: int` sorgt dafür, dass Robot Framework vorher umwandelt. Klappt das nicht, scheitert der Aufruf, bevor deine Funktion läuft.

In den Aufgaben hat der Editor manchmal die Python-Datei offen; die `.robot`-Datei liegt dann darunter zum Lesen.

```markdown hintergrund
Auch Funktionen, die du mit `from … import …` in die Datei holst, werden zu Keywords. Nach `from os.path import join` gibt es plötzlich ein Keyword `Join`. Schreib darum lieber `import os` und dann `os.path.join(...)`.

Der Docstring einer Funktion wird zur Dokumentation des Keywords. `python -m robot.libdoc bestellung.py bestellung.html` baut daraus eine HTML-Seite, wie es sie für die mitgelieferten Libraries gibt.
```

## Was meldet der Aufruf? {id=was-meldet-der-aufruf typ=frage}

In einer Library steht:

```python
def status_sollte_ok_sein(status: int):
    if status != 200:
        raise AssertionError(f"Status ist {status}, erwartet war 200")
```

Was meldet der Test bei `Status Sollte Ok Sein    abc`?

```text wahl-richtig
`ValueError: Argument 'status' got value 'abc' that cannot be converted to integer.`
```

```text wahl
`Status ist abc, erwartet war 200`
---
So weit kommt es nicht. Wegen `status: int` wandelt Robot Framework vorher um, und das scheitert bei `abc`.
```

```text wahl
Nichts, der Test ist grün.
---
Ohne Typ-Hinweis käme `'abc'` als Text an, und dann würde die Funktion `Status ist abc, erwartet war 200` melden. Grün wäre der Test in keinem Fall.
```

```markdown erklaerung
Der Typ-Hinweis ist mehr als Doku: Robot Framework liest ihn und wandelt `'200'` in die Zahl `200` um. Ohne Hinweis wäre `status` immer Text, und `'200' != 200` wäre sogar bei einem richtigen Status wahr.
```

## Welche Keywords entstehen? {id=welche-keywords-entstehen typ=frage niveau=einstieg,basis}

Welche Keywords bietet diese Library an?

```python
from os.path import join
import json


def lade(datei):
    with open(datei) as f:
        return json.load(f)


def _pruefe(daten):
    return "id" in daten
```

```text wahl-richtig
`Lade` und `Join`
```

```text wahl
Nur `Lade`
---
`join` wurde mit `from os.path import join` in die Datei geholt. Für Robot Framework ist es damit eine Funktion der Library und ein Keyword.
```

```text wahl
`Lade`, `Join`, `Load` und `Pruefe`
---
`json` selbst ist ein Modul, kein Keyword, und `json.load` gehört zu diesem Modul. `_pruefe` ist durch den Unterstrich privat.
```

```markdown erklaerung
Keywords sind alle Funktionen der Datei ohne Unterstrich vorne, auch importierte. Wer eine Library aufgeräumt halten will, importiert ganze Module und schreibt Hilfsfunktionen mit Unterstrich.
```

## Die Library einbinden {id=die-library-einbinden typ=luecke sprache=robot}

**Aufgabe:** Bind die Datei `preise.py` ein, damit der Test ihr Keyword aufrufen kann.

```robot start
*** Settings ***
___    preise.py

*** Test Cases ***
Brutto berechnen
    ${brutto}=    Brutto Aus Netto    100
    Should Be Equal    ${brutto}    119.00
    Log To Console    ${brutto}
```

```robot beilage preise.py
def brutto_aus_netto(netto: float) -> str:
    """Rechnet 19 Prozent Umsatzsteuer dazu, mit zwei Nachkommastellen."""
    return f"{netto * 1.19:.2f}"
```

```text tipp
Eine Python-Datei bindest du mit demselben Wort ein wie `Collections` oder `String`.
```

```python check
t = test("Brutto berechnen")
pruefe(t is not None and t["status"] == "PASS", f"Der Test ist noch rot: {t['message'] if t else ''}")
pruefe("119.00" in ausgabe, "Der Test soll 119.00 in die Konsole schreiben.")
```

```robot loesung
*** Settings ***
Library    preise.py

*** Test Cases ***
Brutto berechnen
    ${brutto}=    Brutto Aus Netto    100
    Should Be Equal    ${brutto}    119.00
    Log To Console    ${brutto}
```

```robot falsch
*** Settings ***
Resource    preise.py

*** Test Cases ***
Brutto berechnen
    ${brutto}=    Brutto Aus Netto    100
    Should Be Equal    ${brutto}    119.00
    Log To Console    ${brutto}
```

```markdown merksatz
`Library    datei.py` bindet eine Python-Datei ein. `Resource` ist nur für `.resource`- und `.robot`-Dateien.
```

## Fehler finden: das unsichtbare Keyword {id=fehler-finden-unsichtbares-keyword typ=bug sprache=robot datei=texte.py}

Der Test meldet `No keyword with name 'Preis Aus Text' found.`, obwohl die Funktion in `texte.py` steht.

**Aufgabe:** Mach den Test grün. Ändere nur `texte.py`.

```robot start
def _preis_aus_text(text):
    """Holt den Preis aus einem Text wie 'Summe: 19,99 EUR'."""
    for wort in text.split():
        if "," in wort:
            return wort.replace(",", ".")
    raise ValueError(f"Kein Preis in: {text}")
```

```robot beilage tests.robot
*** Settings ***
Library    texte.py

*** Test Cases ***
Preis lesen
    ${preis}=    Preis Aus Text    Summe: 19,99 EUR
    Should Be Equal    ${preis}    19.99
```

```text tipp
Welche Funktionen werden zu Keywords, welche nicht?
```

```python check
t = test("Preis lesen")
pruefe(t is not None and t["status"] == "PASS", f"Der Test ist noch rot: {t['message'] if t else ''}")
pruefe("raise ValueError" in code, "Die Fehlermeldung für Texte ohne Preis bleibt.")
```

```robot loesung
def preis_aus_text(text):
    """Holt den Preis aus einem Text wie 'Summe: 19,99 EUR'."""
    for wort in text.split():
        if "," in wort:
            return wort.replace(",", ".")
    raise ValueError(f"Kein Preis in: {text}")
```

```robot falsch
def _preis_aus_text(text):
    """Holt den Preis aus einem Text wie 'Summe: 19,99 EUR'."""
    for wort in text.split():
        if "," in wort:
            return wort.replace(",", ".")
    raise ValueError(f"Kein Preis in: {text}")


def preis(text):
    return _preis_aus_text(text)
```

```markdown merksatz
Ein Unterstrich vorne macht eine Funktion privat: Robot Framework bietet sie nicht als Keyword an. Gut für Hilfsfunktionen, falsch für das Keyword selbst.
```

## Eine Library schreiben {id=eine-library-schreiben typ=schreiben sprache=robot datei=bestellung.py}

Nach einer Bestellung zeigt die Anwendung eine Bestätigung. Der Test braucht die Bestellnummer daraus.

**Aufgabe:** Schreib in `bestellung.py` die Funktion `bestellnummer_aus_text(text)`. Eine Bestellnummer hat drei Teile mit `-` dazwischen: `B`, eine Jahreszahl und eine laufende Nummer, beide nur aus Ziffern, etwa `B-2026-00042`. Satzzeichen `.`, `,` und `!` am Wortende gehören nicht dazu. Findet die Funktion keine Nummer, wirft sie `ValueError` mit dem Text `Keine Bestellnummer in: <text>`. Die Prüfung eines einzelnen Worts kommt in eine Hilfsfunktion, die **kein** Keyword werden soll.

```robot start-einstieg
def _ist_bestellnummer(wort):
    teile = wort.split("-")
    return len(teile) == 3 and teile[0] == "B" and teile[1].isdigit() and teile[2].isdigit()


def bestellnummer_aus_text(text):
    for wort in text.split():
        wort = wort.strip(___)
        if _ist_bestellnummer(wort):
            return wort
    raise ___(f"Keine Bestellnummer in: {text}")
```

```robot start
def _ist_bestellnummer(wort):
    # drei Teile, vorne B, dann nur Ziffern
    ...


def bestellnummer_aus_text(text):
    # jedes Wort ohne Satzzeichen prüfen, sonst ValueError
    ...
```

```robot start-sicher
# bestellung.py
```

```robot beilage tests.robot
*** Settings ***
Library    bestellung.py

*** Test Cases ***
Nummer gefunden
    ${n}=    Bestellnummer Aus Text    Danke! Ihre Bestellung B-2026-00042 ist eingegangen.
    Should Be Equal    ${n}    B-2026-00042

Satzzeichen am Ende
    ${n}=    Bestellnummer Aus Text    Ihre Nummer: B-2025-00007.
    Should Be Equal    ${n}    B-2025-00007

Keine Nummer
    Run Keyword And Expect Error    ValueError: Keine Bestellnummer in: Danke für Ihren Besuch.
    ...    Bestellnummer Aus Text    Danke für Ihren Besuch.

Ähnliche Wörter
    Run Keyword And Expect Error    ValueError: *
    ...    Bestellnummer Aus Text    A-2026-00042 B-20x6-1 B-2026
```

```text tipp
`wort.split("-")` zerlegt `B-2026-00042` in `["B", "2026", "00042"]`. `"00042".isdigit()` ist `True`.
```

```text tipp
`wort.strip(".,!")` entfernt die Satzzeichen an beiden Enden. Die Hilfsfunktion beginnt mit `_`.
```

```python check
pruefe(len(tests) == 4, f"Es sollen vier Tests laufen. Gefunden: {[t['name'] for t in tests]}")
rot = [(t["name"], t["message"]) for t in tests if t["status"] != "PASS"]
pruefe(not rot, f"Noch rot: {rot}")
pruefe("def _" in code, "Die Prüfung eines Worts gehört in eine Hilfsfunktion mit _ vorne.")
```

```robot loesung
def _ist_bestellnummer(wort):
    teile = wort.split("-")
    return len(teile) == 3 and teile[0] == "B" and teile[1].isdigit() and teile[2].isdigit()


def bestellnummer_aus_text(text):
    for wort in text.split():
        wort = wort.strip(".,!")
        if _ist_bestellnummer(wort):
            return wort
    raise ValueError(f"Keine Bestellnummer in: {text}")
```

```robot richtig
import re


def _passt(wort):
    return re.fullmatch(r"B-\d+-\d+", wort) is not None


def bestellnummer_aus_text(text: str) -> str:
    """Sucht eine Bestellnummer wie B-2026-00042."""
    for wort in text.split():
        kandidat = wort.rstrip(".,!").lstrip(".,!")
        if _passt(kandidat):
            return kandidat
    raise ValueError("Keine Bestellnummer in: " + text)
```

```robot falsch
def ist_bestellnummer(wort):
    teile = wort.split("-")
    return len(teile) == 3 and teile[0] == "B" and teile[1].isdigit() and teile[2].isdigit()


def bestellnummer_aus_text(text):
    for wort in text.split():
        wort = wort.strip(".,!")
        if ist_bestellnummer(wort):
            return wort
    raise ValueError(f"Keine Bestellnummer in: {text}")
```

```robot falsch
def _ist_bestellnummer(wort):
    return wort.startswith("B-")


def bestellnummer_aus_text(text):
    for wort in text.split():
        wort = wort.strip(".,!")
        if _ist_bestellnummer(wort):
            return wort
    raise ValueError(f"Keine Bestellnummer in: {text}")
```

```robot falsch
def _ist_bestellnummer(wort):
    teile = wort.split("-")
    return len(teile) == 3 and teile[0] == "B" and teile[1].isdigit() and teile[2].isdigit()


def bestellnummer_aus_text(text):
    for wort in text.split():
        if _ist_bestellnummer(wort):
            return wort
    raise ValueError(f"Keine Bestellnummer in: {text}")
```

```markdown merksatz
Eine Library-Funktion bekommt Text, gibt mit `return` ein Ergebnis zurück und meldet Probleme mit einer Exception. Hilfsfunktionen beginnen mit `_`.
```

## Herausforderung: Typ-Hinweise {id=herausforderung-typ-hinweise typ=schreiben sprache=robot datei=pruefungen.py niveau=sicher}

**Aufgabe:** Schreib in `pruefungen.py` das Keyword `summe_sollte_sein(betrag, erwartet)`. Beide Argumente sind ganze Zahlen; sorg mit Typ-Hinweisen dafür, dass `030` und `30` als gleich gelten. Weicht die Summe ab, wirft es `AssertionError` mit `Summe ist <betrag>, erwartet war <erwartet>`.

```robot start
# pruefungen.py
```

```robot beilage tests.robot
*** Settings ***
Library    pruefungen.py

*** Test Cases ***
Gleich
    Summe Sollte Sein    30    30

Führende Null
    Summe Sollte Sein    030    30

Abweichung
    Run Keyword And Expect Error    Summe ist 25, erwartet war 30
    ...    Summe Sollte Sein    25    30
```

```text tipp
`def summe_sollte_sein(betrag: int, erwartet: int):` lässt Robot Framework beide Werte in Zahlen umwandeln.
```

```python check
pruefe(len(tests) == 3, f"Es sollen drei Tests laufen. Gefunden: {[t['name'] for t in tests]}")
rot = [(t["name"], t["message"]) for t in tests if t["status"] != "PASS"]
pruefe(not rot, f"Noch rot: {rot}")
```

```robot loesung
def summe_sollte_sein(betrag: int, erwartet: int):
    if betrag != erwartet:
        raise AssertionError(f"Summe ist {betrag}, erwartet war {erwartet}")
```

```robot richtig
def summe_sollte_sein(betrag: int, erwartet: int) -> None:
    """Prüft eine Summe in ganzen Euro."""
    assert betrag == erwartet, f"Summe ist {betrag}, erwartet war {erwartet}"
```

```robot falsch
def summe_sollte_sein(betrag, erwartet):
    if betrag != erwartet:
        raise AssertionError(f"Summe ist {betrag}, erwartet war {erwartet}")
```

```robot falsch
def summe_sollte_sein(betrag: int, erwartet: int):
    if betrag != erwartet:
        raise ValueError(f"Summe ist {betrag}, erwartet war {erwartet}")
```

```markdown merksatz
Ohne Typ-Hinweis kommt jedes Argument als Text an. Mit `: int` wandelt Robot Framework um, bevor deine Funktion läuft.
```

## Wiederholung {typ=karten}

```robot karte
*** Settings ***
Library    String

*** Test Cases ***
T
    ${t}=    Convert To Upper Case    b-2026
    Log To Console    ${t}
```

```robot karte
*** Settings ***
Library    Collections

*** Test Cases ***
T
    ${l}=    Create List    a    b    c
    ${n}=    Get Length    ${l}
    Log To Console    ${n}
```

## Einstufung: Ergebnis fehlt {id=einstufung-ergebnis-fehlt typ=bug sprache=robot datei=preise.py zweck=einstufung}

**Aufgabe:** Der Test meldet `None != 119.00`. Mach ihn grün, ändere nur `preise.py`.

```robot start
def brutto_aus_netto(netto: float) -> str:
    f"{netto * 1.19:.2f}"
```

```robot beilage tests.robot
*** Settings ***
Library    preise.py

*** Test Cases ***
Brutto
    ${b}=    Brutto Aus Netto    100
    Should Be Equal    ${b}    119.00
```

```python check
t = test("Brutto")
pruefe(t is not None and t["status"] == "PASS", f"Der Test ist noch rot: {t['message'] if t else ''}")
```

```robot loesung
def brutto_aus_netto(netto: float) -> str:
    return f"{netto * 1.19:.2f}"
```

```robot falsch
def brutto_aus_netto(netto: float) -> str:
    print(f"{netto * 1.19:.2f}")
```
