---
id: s2-b05-l01
titel: Die erste eigene Library
stufe: 2
block: 5
block_titel: Eigene Python-Libraries
nummer: 1
dauer_min: 30
version: 1
fuehrt_ein: [rf-python-library]
braucht: [print, strings, kommentare, variablen, zahlen, rechnen, bool, type, typumwandlung, objekte, methoden, f-strings, listen, index, len, in, listen-aendern, slicing, dict, get, tupel, sets, verschachtelt, vergleiche, bool-logik, if, einrueckung, for, range, while, schleifen-steuerung, zaehlmuster, assert, comprehensions, funktionen, return, parameter, scope, module, eigene-module, exceptions, raise, dateien, with, dateien-schreiben, json, klassen, self, zustand, klassen-design, debugging, venv, pip, rf-installation, rf-testfall, rf-ausfuehren, rf-projekt, rf-log, rf-libraries, rf-variablen, rf-keywords, rf-resources, rf-kontrollfluss, rf-browser, rf-devtools, rf-selektoren, rf-warten, rf-setup, rf-tags, rf-daten, rf-umgebungen]
ziele:
  - Eine Python-Datei als Library einbinden und ihre Funktionen als Keywords aufrufen
  - Vorhersagen, welche Funktionen zu Keywords werden und wie sie heißen
  - Mit Typ-Hinweisen dafür sorgen, dass Argumente richtig umgewandelt ankommen
---

## Eine Python-Datei als Library {id=eine-python-datei-als-library typ=info}

Manches ist in Robot-Code mühsam: Text zerlegen, rechnen, Daten prüfen. Das schreibst du in Python, und Robot Framework ruft es als Keyword auf. Eine einfache **Library** ist eine Python-Datei mit Funktionen:

```python
# libraries/bestellung.py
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
Library    ../../libraries/bestellung.py

*** Test Cases ***
Nummer gefunden
    ${nummer}=    Bestellnummer Aus Text    Danke! Ihre Bestellung B-2026-00042 ist eingegangen.
    Should Be Equal    ${nummer}    B-2026-00042
```

- Der Pfad hinter `Library` gilt wie bei Resource-Dateien relativ zur Datei, die ihn einbindet.
- Jede Funktion ohne Unterstrich vorne wird ein Keyword. Aus `bestellnummer_aus_text` wird `Bestellnummer Aus Text`. Groß- und Kleinschreibung sowie Unterstriche und Leerzeichen zählen beim Aufruf nicht.
- `_ist_bestellnummer` bleibt privat: `Ist Bestellnummer` meldet `No keyword with name 'Ist Bestellnummer' found.`
- Was die Funktion mit `return` zurückgibt, landet in `${nummer}`. Eine Exception lässt den Test scheitern, hier mit `ValueError: Keine Bestellnummer in: …`.

Aus Robot-Code kommt jedes Argument als Text an. Ein **Typ-Hinweis** wie `status: int` sorgt dafür, dass Robot Framework vorher umwandelt. Klappt das nicht, scheitert der Aufruf, bevor deine Funktion läuft.

```markdown hintergrund
Auch Funktionen, die du mit `from … import …` in die Datei holst, werden zu Keywords. Nach `from os.path import join` gibt es plötzlich ein Keyword `Join`. Schreib darum lieber `import os` und dann `os.path.join(...)`.

Der Docstring einer Funktion wird zur Dokumentation des Keywords. `python -m robot.libdoc libraries/bestellung.py bestellung.html` baut daraus eine HTML-Seite, wie es sie für die mitgelieferten Libraries gibt. RobotCode zeigt dieselben Texte beim Überfahren mit der Maus.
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
Nichts, der Test ist grün, weil `'abc'` nicht `200` ist und die Funktion das Problem nicht erkennt.
---
Ohne Typ-Hinweis käme `'abc'` als Text an, und dann würde die Funktion `Status ist abc, erwartet war 200` melden. Grün wäre der Test in keinem Fall.
```

```markdown erklaerung
Der Typ-Hinweis ist mehr als Doku: Robot Framework liest ihn und wandelt `'200'` in die Zahl `200` um. Ohne Hinweis wäre `status` immer Text, und `'200' != 200` wäre sogar bei einem richtigen Status wahr.
```

## Welche Keywords entstehen? {id=welche-keywords-entstehen typ=frage}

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

## Eine Library schreiben {id=eine-library-schreiben typ=schreiben}

Nach einer Bestellung zeigt die Anwendung eine Bestätigung. Der Test braucht die Bestellnummer daraus.

**Aufgabe:** Schreib `bestellnummer_aus_text(text)`. Eine Bestellnummer hat drei Teile mit `-` dazwischen: `B`, eine Jahreszahl und eine laufende Nummer, beide nur aus Ziffern, etwa `B-2026-00042`. Satzzeichen `.`, `,` und `!` am Wortende gehören nicht dazu. Findet die Funktion keine Nummer, wirft sie `ValueError` mit dem Text `Keine Bestellnummer in: <text>`. Die Prüfung eines einzelnen Worts kommt in eine Hilfsfunktion, die **kein** Keyword werden soll. Die Ausgabe:

```text
B-2026-00042
B-2025-00007
Keine Bestellnummer in: Danke für Ihren Besuch.
```

```python start
TEXTE = [
    "Danke! Ihre Bestellung B-2026-00042 ist eingegangen.",
    "Bestellung B-2025-00007, Lieferung morgen",
    "Danke für Ihren Besuch.",
]

# Dein Code: bestellnummer_aus_text(text) und eine Hilfsfunktion

for text in TEXTE:
    try:
        print(bestellnummer_aus_text(text))
    except ValueError as fehler:
        print(fehler)
```

```text tipp
`wort.strip(".,!")` entfernt diese Zeichen an beiden Enden. `teil.isdigit()` ist wahr, wenn ein Text nur aus Ziffern besteht.
```

```text tipp
Damit die Hilfsfunktion kein Keyword wird, beginnt ihr Name mit einem Unterstrich, etwa `_ist_bestellnummer(wort)`.
```

```python check
import ast
zeilen = [z.strip() for z in ausgabe.splitlines() if z.strip()]
pruefe(zeilen == ["B-2026-00042", "B-2025-00007", "Keine Bestellnummer in: Danke für Ihren Besuch."], f"Die Ausgabe passt noch nicht: {zeilen}")
pruefe(bestellnummer_aus_text("Siehe B-12 und B-2026-00001.") == "B-2026-00001", "B-12 hat nur zwei Teile und ist keine Bestellnummer.")
pruefe(bestellnummer_aus_text("Nummer B-ABCD-00001 oder B-2026-7!") == "B-2026-7", "Jahr und laufende Nummer bestehen nur aus Ziffern.")
funktionen = [k.name for k in ast.parse(code).body if isinstance(k, ast.FunctionDef)]
oeffentlich = [n for n in funktionen if not n.startswith("_")]
pruefe(oeffentlich == ["bestellnummer_aus_text"], f"Als Keywords würden entstehen: {oeffentlich}. Nur bestellnummer_aus_text soll eins werden.")
pruefe(len(funktionen) >= 2, "Leg die Prüfung eines Worts in eine eigene Hilfsfunktion.")
```

```python loesung
TEXTE = [
    "Danke! Ihre Bestellung B-2026-00042 ist eingegangen.",
    "Bestellung B-2025-00007, Lieferung morgen",
    "Danke für Ihren Besuch.",
]

def _ist_bestellnummer(wort):
    teile = wort.split("-")
    return len(teile) == 3 and teile[0] == "B" and teile[1].isdigit() and teile[2].isdigit()

def bestellnummer_aus_text(text):
    for wort in text.split():
        wort = wort.strip(".,!")
        if _ist_bestellnummer(wort):
            return wort
    raise ValueError(f"Keine Bestellnummer in: {text}")

for text in TEXTE:
    try:
        print(bestellnummer_aus_text(text))
    except ValueError as fehler:
        print(fehler)
```

```python falsch
TEXTE = [
    "Danke! Ihre Bestellung B-2026-00042 ist eingegangen.",
    "Bestellung B-2025-00007, Lieferung morgen",
    "Danke für Ihren Besuch.",
]

def _ist_bestellnummer(wort):
    return wort.startswith("B-")

def bestellnummer_aus_text(text):
    for wort in text.split():
        wort = wort.strip(".,!")
        if _ist_bestellnummer(wort):
            return wort
    raise ValueError(f"Keine Bestellnummer in: {text}")

for text in TEXTE:
    try:
        print(bestellnummer_aus_text(text))
    except ValueError as fehler:
        print(fehler)
```

```python falsch
TEXTE = [
    "Danke! Ihre Bestellung B-2026-00042 ist eingegangen.",
    "Bestellung B-2025-00007, Lieferung morgen",
    "Danke für Ihren Besuch.",
]

def ist_bestellnummer(wort):
    teile = wort.split("-")
    return len(teile) == 3 and teile[0] == "B" and teile[1].isdigit() and teile[2].isdigit()

def bestellnummer_aus_text(text):
    for wort in text.split():
        wort = wort.strip(".,!")
        if ist_bestellnummer(wort):
            return wort
    raise ValueError(f"Keine Bestellnummer in: {text}")

for text in TEXTE:
    try:
        print(bestellnummer_aus_text(text))
    except ValueError as fehler:
        print(fehler)
```

```python richtig
TEXTE = [
    "Danke! Ihre Bestellung B-2026-00042 ist eingegangen.",
    "Bestellung B-2025-00007, Lieferung morgen",
    "Danke für Ihren Besuch.",
]

def _ist_bestellnummer(wort):
    teile = wort.split("-")
    if len(teile) != 3:
        return False
    praefix, jahr, nummer = teile
    return praefix == "B" and jahr.isdigit() and nummer.isdigit()

def bestellnummer_aus_text(text: str) -> str:
    """Sucht eine Bestellnummer wie B-2026-00042 im Text."""
    for wort in text.split():
        kandidat = wort.strip(".,!")
        if _ist_bestellnummer(kandidat):
            return kandidat
    raise ValueError(f"Keine Bestellnummer in: {text}")

for text in TEXTE:
    try:
        print(bestellnummer_aus_text(text))
    except ValueError as fehler:
        print(fehler)
```

```markdown merksatz
Eine Python-Datei ist eine Library, jede Funktion ohne Unterstrich ein Keyword. Typ-Hinweise sorgen dafür, dass Argumente aus Robot-Code richtig umgewandelt ankommen.
```

## Library auf deinem Rechner {id=library-auf-deinem-rechner typ=lokal}

Bau deine erste Library in `robot-lernen`:

1. Leg `libraries/bestellung.py` mit deiner Lösung an. Die Liste `TEXTE` und die Schleife am Ende lässt du weg.
2. Leg `tests/05__libraries/bestellung.robot` an und binde die Library mit `Library    ../../libraries/bestellung.py` ein.
3. Schreib zwei Tests: einen, der die Nummer aus einem Text holt und mit `Should Be Equal` prüft, und einen mit einem Text ohne Nummer.
4. Starte die Suite und sieh dir im Log an, wie die Meldung des zweiten Tests aussieht.
5. Erzeug die Dokumentation:

```text
python -m robot.libdoc libraries/bestellung.py ergebnisse/bestellung.html
```

```markdown selbstcheck
- Der erste Test ist grün, der zweite rot mit `ValueError: Keine Bestellnummer in: …`
- `Ist Bestellnummer` ist als Keyword nicht aufrufbar
- `ergebnisse/bestellung.html` zeigt genau ein Keyword mit deinem Docstring
- RobotCode schlägt beim Tippen `Bestellnummer Aus Text` vor
```

```text tipp
`Library '../../libraries/bestellung.py' does not exist.` heißt: Der Pfad stimmt von der Testdatei aus nicht. Zähl die Ordner bis zum Projektordner.
```

```text tipp
Robot Framework liest die Library bei jedem Lauf neu. Markiert der Editor ein neues Keyword trotzdem als unbekannt, hilft in VS Code der Befehl „Developer: Reload Window“.
```

```markdown merksatz
Python für die Logik, Robot für den Ablauf: Eine kleine Library macht Tests kürzer und lesbarer.
```
