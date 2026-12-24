---
id: s2-b05-l02
titel: Meldungen und Fehler aus Libraries
stufe: 2
block: 5
block_titel: Eigene Python-Libraries
nummer: 2
dauer_min: 30
version: 1
fuehrt_ein: [rf-library-meldungen]
braucht: [print, strings, kommentare, variablen, zahlen, rechnen, bool, type, typumwandlung, objekte, methoden, f-strings, listen, index, len, in, listen-aendern, slicing, dict, get, tupel, sets, verschachtelt, vergleiche, bool-logik, if, einrueckung, for, range, while, schleifen-steuerung, zaehlmuster, assert, comprehensions, funktionen, return, parameter, scope, module, eigene-module, exceptions, raise, dateien, with, dateien-schreiben, json, klassen, self, zustand, klassen-design, debugging, venv, pip, rf-installation, rf-testfall, rf-ausfuehren, rf-projekt, rf-log, rf-libraries, rf-variablen, rf-keywords, rf-resources, rf-kontrollfluss, rf-browser, rf-devtools, rf-selektoren, rf-warten, rf-setup, rf-tags, rf-daten, rf-umgebungen, rf-python-library]
ziele:
  - Ein Keyword mit einer Meldung scheitern lassen, die im Report sofort verständlich ist
  - Mit logging Infos und Warnungen ins Robot-Log schreiben
  - Vorhersagen, in welcher Reihenfolge und auf welcher Stufe Meldungen im Log erscheinen
---

## Gute Fehlermeldungen {id=gute-fehlermeldungen typ=info}

Im Report steht bei einem roten Test genau eine Zeile: die Meldung der Exception. Wie sie aussieht, hängt von der Art der Exception ab:

```python
def mit_assertion():
    raise AssertionError("Feld 'id' fehlt")   # Report: Feld 'id' fehlt

def mit_valueerror():
    raise ValueError("kaputt")                # Report: ValueError: kaputt

def ohne_pruefung(antwort):
    return antwort["id"]                      # Report: KeyError: 'id'
```

- Bei `AssertionError`, `RuntimeError` und `Exception` zeigt Robot Framework nur die Meldung, bei allen anderen den Namen der Exception davor.
- Für Prüfungen nimmst du `AssertionError` und schreibst hinein, was erwartet war und was gefunden wurde.
- `KeyError: 'id'` sagt im Report wenig. Wer eine Prüfung schreibt, sollte solche Fehler selbst abfangen und klar melden.

Meldungen, die nicht scheitern, schreibst du mit dem Modul `logging`. Robot Framework fängt sie auf und schreibt sie ins Log:

```python
import logging

def lade_bestellung(nummer):
    logging.info(f"Lade Bestellung {nummer}")
    logging.warning("Antwort ohne Lieferdatum")
```

- `logging.info` erscheint im Log als INFO, `logging.warning` als WARN. Warnungen stehen zusätzlich in der Konsole und oben im Log.
- `logging.debug` erscheint nur mit `robot --loglevel DEBUG …`. Mit dieser Stufe zeigt das Log bei einem Fehler auch den Traceback.
- Auch `print` landet im Log, als INFO. Robot Framework sammelt die Ausgabe aber und schreibt sie erst, wenn das Keyword fertig ist.

```markdown hintergrund
Robot Framework bringt mit `from robot.api import logger` eine eigene Schnittstelle mit. `logger.console("…")` schreibt sofort in die Konsole, was bei langen Wartezeiten hilft. Eine Library, die nur `logging` nutzt, läuft dafür auch ohne Robot Framework, etwa in pytest-Tests (Lektion 4).

Ebenfalls in `robot.api` stecken besondere Exceptions: `SkipExecution` markiert den Test als übersprungen, `ContinuableFailure` lässt den Test weiterlaufen und meldet den Fehler am Ende, `FatalError` stoppt den ganzen Lauf.
```

## Was steht im Report? {id=was-steht-im-report typ=frage}

Ein Keyword aus einer Library ruft `return antwort["id"]` auf, aber die Antwort hat kein Feld `id`. Was steht im Report beim roten Test?

```text wahl-richtig
`KeyError: 'id'`
```

```text wahl
`Feld 'id' fehlt`
---
Diese Meldung entsteht nur, wenn die Library selbst prüft und `AssertionError("Feld 'id' fehlt")` wirft.
```

```text wahl
Der komplette Traceback mit Dateiname und Zeilennummer.
---
Der Traceback steht nur im Log, und auch dort erst mit `--loglevel DEBUG`. Der Report zeigt eine Zeile.
```

```markdown erklaerung
Bei einer `KeyError` zeigt Robot Framework den Namen der Exception und den fehlenden Schlüssel. Wer den Test nicht kennt, kann damit wenig anfangen. Eine eigene Prüfung mit `AssertionError` und klarer Meldung spart später Zeit bei der Fehlersuche.
```

## Welche Reihenfolge im Log? {id=welche-reihenfolge-im-log typ=frage}

Ein Keyword ruft nacheinander `print("A")` und `logging.info("B")` auf. In welcher Reihenfolge stehen die Meldungen im Log?

```text wahl-richtig
Erst `B`, dann `A`.
```

```text wahl
Erst `A`, dann `B`, so wie im Code.
---
In einem normalen Python-Skript wäre das so. Robot Framework sammelt aber die Ausgabe von `print` und schreibt sie erst, wenn das Keyword fertig ist.
```

```text wahl
Nur `B`, denn `print` landet in der Konsole und nicht im Log.
---
Auch `print` landet im Log, als INFO. Nur der Zeitpunkt ist ein anderer.
```

```markdown erklaerung
`logging` schreibt sofort, `print` erst am Ende des Keywords. Bei kurzen Keywords ist das egal. Bei langen Abläufen ist `logging` besser, weil die Zeitstempel im Log dann zu den Schritten passen.
```

## Eine Prüfung mit klarer Meldung {id=eine-pruefung-mit-klarer-meldung typ=schreiben}

Eine API-Antwort soll alle Pflichtfelder haben. Fehlen mehrere, soll die Meldung alle nennen, nicht nur das erste.

**Aufgabe:** Schreib `antwort_sollte_felder_haben(antwort, pflichtfelder)`:

1. Schreib mit `logging.info` eine Zeile `Gefunden: <felder>` mit den vorhandenen Pflichtfeldern, in der Reihenfolge von `pflichtfelder`.
2. Für jedes Feld der Antwort, das kein Pflichtfeld ist, schreib mit `logging.warning` die Zeile `Unerwartetes Feld: <feld>`.
3. Fehlen Pflichtfelder, wirf einen `AssertionError` mit `Es fehlen Felder: <felder>`.

Die Ausgabe:

```text
INFO Gefunden: id, status, summe
PASS
INFO Gefunden: id, status, summe
WARNING Unerwartetes Feld: rabatt
PASS
INFO Gefunden: id
FAIL Es fehlen Felder: status, summe
```

```python start
import logging
logging.basicConfig(level=logging.INFO, format="%(levelname)s %(message)s")

PFLICHT = ["id", "status", "summe"]
ANTWORTEN = [
    {"id": 7, "status": "offen", "summe": 19.9},
    {"id": 8, "status": "offen", "summe": 5.0, "rabatt": 0.5},
    {"id": 9},
]

# Dein Code: antwort_sollte_felder_haben(antwort, pflichtfelder)

for antwort in ANTWORTEN:
    try:
        antwort_sollte_felder_haben(antwort, PFLICHT)
        print("PASS")
    except AssertionError as fehler:
        print("FAIL", fehler)
```

```text tipp
Sammle zwei Listen: `gefunden` und `fehlend`. Eine Schleife über `pflichtfelder` mit `if feld in antwort:` füllt beide.
```

```text tipp
Die Warnungen brauchen eine zweite Schleife über `antwort`. Erst danach kommt `if fehlend:` mit `raise AssertionError(...)`, sonst fehlen die Warnungen bei einer unvollständigen Antwort.
```

```python check
import logging

class Sammler(logging.Handler):
    def __init__(self):
        super().__init__()
        self.eintraege = []

    def emit(self, eintrag):
        self.eintraege.append((eintrag.levelname, eintrag.getMessage()))

zeilen = [z.strip() for z in ausgabe.splitlines() if z.strip()]
pruefe(zeilen == ["INFO Gefunden: id, status, summe", "PASS", "INFO Gefunden: id, status, summe", "WARNING Unerwartetes Feld: rabatt", "PASS", "INFO Gefunden: id", "FAIL Es fehlen Felder: status, summe"], f"Die Ausgabe passt noch nicht: {zeilen}")
sammler = Sammler()
wurzel = logging.getLogger()
wurzel.setLevel(logging.INFO)
wurzel.addHandler(sammler)
meldung = ""
try:
    antwort_sollte_felder_haben({"status": "x", "extra": 1, "noch_eins": 2}, ["id", "status", "summe"])
except AssertionError as fehler:
    meldung = str(fehler)
wurzel.removeHandler(sammler)
pruefe(meldung == "Es fehlen Felder: id, summe", f"Bei fehlenden Feldern soll ein AssertionError alle nennen. Gemeldet wurde: {meldung!r}")
pruefe(("WARNING", "Unerwartetes Feld: extra") in sammler.eintraege and ("WARNING", "Unerwartetes Feld: noch_eins") in sammler.eintraege, "Schreib die Warnungen mit logging.warning, damit Robot Framework sie als WARN ins Log übernimmt. Auch bei fehlenden Feldern.")
pruefe(("INFO", "Gefunden: status") in sammler.eintraege, "Schreib die gefundenen Felder mit logging.info.")
```

```python loesung
import logging
logging.basicConfig(level=logging.INFO, format="%(levelname)s %(message)s")

PFLICHT = ["id", "status", "summe"]
ANTWORTEN = [
    {"id": 7, "status": "offen", "summe": 19.9},
    {"id": 8, "status": "offen", "summe": 5.0, "rabatt": 0.5},
    {"id": 9},
]

def antwort_sollte_felder_haben(antwort, pflichtfelder):
    gefunden = []
    fehlend = []
    for feld in pflichtfelder:
        if feld in antwort:
            gefunden.append(feld)
        else:
            fehlend.append(feld)
    logging.info(f"Gefunden: {', '.join(gefunden)}")
    for feld in antwort:
        if feld not in pflichtfelder:
            logging.warning(f"Unerwartetes Feld: {feld}")
    if fehlend:
        raise AssertionError(f"Es fehlen Felder: {', '.join(fehlend)}")

for antwort in ANTWORTEN:
    try:
        antwort_sollte_felder_haben(antwort, PFLICHT)
        print("PASS")
    except AssertionError as fehler:
        print("FAIL", fehler)
```

```python falsch
import logging
logging.basicConfig(level=logging.INFO, format="%(levelname)s %(message)s")

PFLICHT = ["id", "status", "summe"]
ANTWORTEN = [
    {"id": 7, "status": "offen", "summe": 19.9},
    {"id": 8, "status": "offen", "summe": 5.0, "rabatt": 0.5},
    {"id": 9},
]

def antwort_sollte_felder_haben(antwort, pflichtfelder):
    gefunden = []
    for feld in pflichtfelder:
        if feld not in antwort:
            raise AssertionError(f"Es fehlen Felder: {feld}")
        gefunden.append(feld)
    logging.info(f"Gefunden: {', '.join(gefunden)}")
    for feld in antwort:
        if feld not in pflichtfelder:
            logging.warning(f"Unerwartetes Feld: {feld}")

for antwort in ANTWORTEN:
    try:
        antwort_sollte_felder_haben(antwort, PFLICHT)
        print("PASS")
    except AssertionError as fehler:
        print("FAIL", fehler)
```

```python falsch
import logging
logging.basicConfig(level=logging.INFO, format="%(levelname)s %(message)s")

PFLICHT = ["id", "status", "summe"]
ANTWORTEN = [
    {"id": 7, "status": "offen", "summe": 19.9},
    {"id": 8, "status": "offen", "summe": 5.0, "rabatt": 0.5},
    {"id": 9},
]

def antwort_sollte_felder_haben(antwort, pflichtfelder):
    gefunden = []
    fehlend = []
    for feld in pflichtfelder:
        if feld in antwort:
            gefunden.append(feld)
        else:
            fehlend.append(feld)
    print(f"INFO Gefunden: {', '.join(gefunden)}")
    for feld in antwort:
        if feld not in pflichtfelder:
            print(f"WARNING Unerwartetes Feld: {feld}")
    if fehlend:
        raise AssertionError(f"Es fehlen Felder: {', '.join(fehlend)}")

for antwort in ANTWORTEN:
    try:
        antwort_sollte_felder_haben(antwort, PFLICHT)
        print("PASS")
    except AssertionError as fehler:
        print("FAIL", fehler)
```

```python richtig
import logging
logging.basicConfig(level=logging.INFO, format="%(levelname)s %(message)s")

PFLICHT = ["id", "status", "summe"]
ANTWORTEN = [
    {"id": 7, "status": "offen", "summe": 19.9},
    {"id": 8, "status": "offen", "summe": 5.0, "rabatt": 0.5},
    {"id": 9},
]

def antwort_sollte_felder_haben(antwort, pflichtfelder):
    gefunden = [feld for feld in pflichtfelder if feld in antwort]
    fehlend = [feld for feld in pflichtfelder if feld not in antwort]
    unerwartet = [feld for feld in antwort if feld not in pflichtfelder]
    logging.info("Gefunden: " + ", ".join(gefunden))
    for feld in unerwartet:
        logging.warning("Unerwartetes Feld: " + feld)
    if fehlend:
        raise AssertionError("Es fehlen Felder: " + ", ".join(fehlend))

for antwort in ANTWORTEN:
    try:
        antwort_sollte_felder_haben(antwort, PFLICHT)
        print("PASS")
    except AssertionError as fehler:
        print("FAIL", fehler)
```

```markdown merksatz
Prüfungen scheitern mit `AssertionError` und einer Meldung, die alles Wichtige nennt. Infos und Warnungen schreibt eine Library mit `logging`, Robot Framework übernimmt sie ins Log.
```

## Meldungen auf deinem Rechner {id=meldungen-auf-deinem-rechner typ=lokal}

Bau die Prüfung in deine Library ein:

1. Leg `libraries/api_pruefungen.py` mit `import logging` und deiner Funktion an. `logging.basicConfig` lässt du weg, Robot Framework richtet `logging` selbst ein.
2. Schreib in `tests/05__libraries/api.robot` drei Tests für die drei Antworten aus der Aufgabe:

```robot
*** Settings ***
Library    ../../libraries/api_pruefungen.py

*** Variables ***
@{PFLICHT}    id    status    summe

*** Test Cases ***
Antwort mit Rabatt
    &{antwort}=    Create Dictionary    id=8    status=offen    summe=5.0    rabatt=0.5
    Antwort Sollte Felder Haben    ${antwort}    ${PFLICHT}
```

3. Starte die Suite und such im Log die INFO-Zeile, die Warnung und die Meldung des roten Tests.
4. Starte noch einmal mit `--loglevel DEBUG` und sieh dir beim roten Test den Traceback an.

```markdown selbstcheck
- Die Warnung zu `rabatt` steht in der Konsole und im Log
- Der rote Test meldet im Report `Es fehlen Felder: status, summe`
- Ohne `--loglevel DEBUG` gibt es keinen Traceback im Log, mit schon
- Die Library importiert nichts aus `robot`
```

```text tipp
Erscheinen deine INFO-Zeilen nicht, prüf die Log-Stufe im Aufruf. Ohne Angabe zeigt das Log INFO und höher, mit `--loglevel WARN` nur noch Warnungen und Fehler.
```

```text tipp
`${PFLICHT}` übergibt die Liste als ein Argument. `@{PFLICHT}` würde sie in drei einzelne Argumente zerlegen, und dann meldet Robot Framework zu viele Argumente.
```

```markdown merksatz
Ein guter roter Test erklärt sich im Report selbst. Das Log liefert die Details.
```
