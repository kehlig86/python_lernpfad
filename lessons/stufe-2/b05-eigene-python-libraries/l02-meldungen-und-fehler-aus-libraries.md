---
id: s2-b05-l02
titel: Meldungen und Fehler aus Libraries
stufe: 2
block: 5
block_titel: Eigene Python-Libraries
nummer: 2
dauer_min: 30
version: 2
fuehrt_ein: [rf-library-meldungen]
braucht: [print, strings, kommentare, variablen, zahlen, rechnen, bool, type, typumwandlung, objekte, methoden, f-strings, listen, index, len, in, listen-aendern, slicing, dict, get, tupel, sets, verschachtelt, vergleiche, bool-logik, if, einrueckung, for, range, while, schleifen-steuerung, zaehlmuster, assert, comprehensions, funktionen, return, parameter, scope, module, eigene-module, exceptions, raise, dateien, with, dateien-schreiben, json, klassen, self, zustand, klassen-design, debugging, venv, pip, rf-testfall, rf-libraries, rf-ausfuehren, rf-log, rf-variablen, rf-listen-dicts, rf-gueltigkeit, rf-umgebungen, rf-keywords, rf-argumente, rf-resources, rf-projekt, rf-kontrollfluss, rf-setup, rf-tags, rf-daten, rf-python-library]
ziele:
  - Mit AssertionError Prüfungen schreiben, deren Meldung im Report sofort verständlich ist
  - Mit logging Hinweise und Warnungen ins Log schreiben
  - Vorhersagen, welche Meldung bei welcher Exception im Report steht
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
- `logging.debug` erscheint nur mit `robot --loglevel DEBUG …`.
- Auch `print` landet im Log, als INFO.

In der App siehst du die Meldungen nach einem Lauf in der Log-Ansicht unter jedem Schritt.

```markdown hintergrund
Robot Framework bringt mit `from robot.api import logger` eine eigene Schnittstelle mit. `logger.console("…")` schreibt sofort in die Konsole. Eine Library, die nur `logging` nutzt, läuft dafür auch ohne Robot Framework, etwa in pytest-Tests (Etappe 4).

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
Python wirft `KeyError`, und Robot Framework setzt den Namen davor, weil es keine Prüf-Exception ist. Wer im Report lesen will, *was* fehlt und *wo*, prüft selbst und wirft `AssertionError` mit einer klaren Meldung.
```

## Wo erscheint die Warnung? {id=wo-erscheint-die-warnung typ=frage niveau=einstieg,basis}

Ein Keyword ruft `logging.warning("Antwort ohne Lieferdatum")` auf und läuft sonst fehlerfrei. Was passiert?

```text wahl-richtig
Der Test bleibt grün. Die Warnung steht im Log beim Schritt, oben im Log und in der Konsole.
```

```text wahl
Der Test wird rot, weil eine Warnung ein Fehler ist.
---
Nur eine Exception macht einen Test rot. Eine Warnung macht auf etwas aufmerksam, ohne den Test anzuhalten.
```

```text wahl
Nichts, `logging` geht an Robot Framework vorbei.
---
Robot Framework fängt `logging` und `print` auf und schreibt beides ins Log.
```

```markdown erklaerung
Warnungen sind für Dinge, die auffallen sollen, aber den Test nicht scheitern lassen: langsame Antworten, veraltete Testdaten. Weil sie oben im Log gesammelt stehen, übersieht man sie nicht.
```

## Die richtige Exception {id=die-richtige-exception typ=luecke sprache=robot datei=pruefungen.py}

Der Test erwartet die Meldung `Feld 'id' fehlt`, ohne Namen der Exception davor.

**Aufgabe:** Ersetze die Lücke durch die passende Exception.

```robot start
def id_sollte_da_sein(antwort):
    if "id" not in antwort:
        raise ___("Feld 'id' fehlt")
```

```robot beilage tests.robot
*** Settings ***
Library    pruefungen.py

*** Test Cases ***
Antwort ohne id
    &{antwort}=    Create Dictionary    name=Anna
    Run Keyword And Expect Error    Feld 'id' fehlt    Id Sollte Da Sein    ${antwort}

Antwort mit id
    &{antwort}=    Create Dictionary    id=7
    Id Sollte Da Sein    ${antwort}
```

```text tipp
Bei welcher Exception lässt Robot Framework den Namen im Report weg?
```

```python check
rot = [(t["name"], t["message"]) for t in tests if t["status"] != "PASS"]
pruefe(len(tests) == 2 and not rot, f"Noch rot: {rot}")
```

```robot loesung
def id_sollte_da_sein(antwort):
    if "id" not in antwort:
        raise AssertionError("Feld 'id' fehlt")
```

```robot falsch
def id_sollte_da_sein(antwort):
    if "id" not in antwort:
        raise KeyError("Feld 'id' fehlt")
```

```markdown merksatz
Prüfungen werfen `AssertionError`. Dann steht im Report nur deine Meldung, ohne Namen der Exception.
```

## Fehler finden: die nichtssagende Meldung {id=fehler-finden-nichtssagende-meldung typ=bug sprache=robot datei=antwort.py}

Fehlt in der Antwort das Lieferdatum, meldet der Test nur `KeyError: 'lieferdatum'`. Das Team möchte lesen, um welche Bestellung es geht.

**Aufgabe:** Ändere `antwort.py` so, dass der Test die Meldung `Bestellung 7 hat kein Lieferdatum` bekommt. Mit Lieferdatum liefert das Keyword es weiter zurück.

```robot start
def lieferdatum_von(antwort):
    return antwort["lieferdatum"]
```

```robot beilage tests.robot
*** Settings ***
Library    antwort.py

*** Test Cases ***
Mit Lieferdatum
    &{antwort}=    Create Dictionary    id=7    lieferdatum=2026-12-24
    ${datum}=    Lieferdatum Von    ${antwort}
    Should Be Equal    ${datum}    2026-12-24

Ohne Lieferdatum
    &{antwort}=    Create Dictionary    id=7
    Run Keyword And Expect Error    Bestellung 7 hat kein Lieferdatum
    ...    Lieferdatum Von    ${antwort}
```

```text tipp
Prüf mit `if "lieferdatum" not in antwort:`, bevor du zugreifst. Die Nummer steht in `antwort["id"]`.
```

```python check
rot = [(t["name"], t["message"]) for t in tests if t["status"] != "PASS"]
pruefe(len(tests) == 2 and not rot, f"Noch rot: {rot}")
pruefe("Bestellung 7" not in code, "Nimm die Nummer aus der Antwort, statt 7 fest hineinzuschreiben.")
```

```robot loesung
def lieferdatum_von(antwort):
    if "lieferdatum" not in antwort:
        raise AssertionError(f"Bestellung {antwort['id']} hat kein Lieferdatum")
    return antwort["lieferdatum"]
```

```robot richtig
def lieferdatum_von(antwort):
    try:
        return antwort["lieferdatum"]
    except KeyError:
        raise AssertionError(f"Bestellung {antwort.get('id')} hat kein Lieferdatum") from None
```

```robot falsch
def lieferdatum_von(antwort):
    if "lieferdatum" not in antwort:
        raise ValueError(f"Bestellung {antwort['id']} hat kein Lieferdatum")
    return antwort["lieferdatum"]
```

```robot falsch
def lieferdatum_von(antwort):
    if "lieferdatum" not in antwort:
        raise AssertionError("Bestellung 7 hat kein Lieferdatum")
    return antwort["lieferdatum"]
```

```markdown merksatz
Eine gute Meldung sagt, was fehlt und wo. Fang technische Fehler wie `KeyError` ab und melde stattdessen den fachlichen Grund.
```

## Eine Prüfung mit Log {id=pruefung-mit-log typ=schreiben sprache=robot datei=bestellung.py}

**Aufgabe:** Schreib in `bestellung.py` das Keyword `status_sollte_sein(antwort, erwartet)`. Es schreibt mit `logging.info` die Zeile `Prüfe Bestellung <id>` ins Log. Weicht `antwort["status"]` von `erwartet` ab, wirft es `AssertionError` mit `Bestellung <id> hat Status <status>, erwartet war <erwartet>`.

```robot start-einstieg
import logging


def status_sollte_sein(antwort, erwartet):
    logging.___(f"Prüfe Bestellung {antwort['id']}")
    if antwort["status"] != erwartet:
        raise ___(
            f"Bestellung {antwort['id']} hat Status {antwort['status']}, erwartet war {erwartet}"
        )
```

```robot start
import logging


def status_sollte_sein(antwort, erwartet):
    # ins Log: Prüfe Bestellung <id>
    # bei Abweichung: AssertionError
    ...
```

```robot start-sicher
# bestellung.py
```

```robot beilage tests.robot
*** Settings ***
Library    bestellung.py

*** Test Cases ***
Versendet
    &{antwort}=    Create Dictionary    id=7    status=versendet
    Status Sollte Sein    ${antwort}    versendet

Noch offen
    &{antwort}=    Create Dictionary    id=8    status=offen
    Run Keyword And Expect Error    Bestellung 8 hat Status offen, erwartet war versendet
    ...    Status Sollte Sein    ${antwort}    versendet
```

```text tipp
`import logging` steht oben in der Datei, `logging.info("…")` schreibt eine INFO-Zeile ins Log.
```

```text tipp
Ein f-String setzt Werte ein: `f"Prüfe Bestellung {antwort['id']}"`.
```

```python check
rot = [(t["name"], t["message"]) for t in tests if t["status"] != "PASS"]
pruefe(len(tests) == 2 and not rot, f"Noch rot: {rot}")
info = [m["text"] for m in meldungen(test("Versendet")) if m["stufe"] == "INFO"]
pruefe("Prüfe Bestellung 7" in info, f"Im Log fehlt die INFO-Zeile „Prüfe Bestellung 7“. Gefunden: {info}")
```

```robot loesung
import logging


def status_sollte_sein(antwort, erwartet):
    logging.info(f"Prüfe Bestellung {antwort['id']}")
    if antwort["status"] != erwartet:
        raise AssertionError(
            f"Bestellung {antwort['id']} hat Status {antwort['status']}, erwartet war {erwartet}"
        )
```

```robot richtig
import logging


def status_sollte_sein(antwort: dict, erwartet: str) -> None:
    nummer = antwort["id"]
    status = antwort["status"]
    logging.info("Prüfe Bestellung %s", nummer)
    assert status == erwartet, f"Bestellung {nummer} hat Status {status}, erwartet war {erwartet}"
```

```robot falsch
import logging


def status_sollte_sein(antwort, erwartet):
    if antwort["status"] != erwartet:
        raise AssertionError(
            f"Bestellung {antwort['id']} hat Status {antwort['status']}, erwartet war {erwartet}"
        )
```

```robot falsch
import logging


def status_sollte_sein(antwort, erwartet):
    logging.info(f"Prüfe Bestellung {antwort['id']}")
    if antwort["status"] != erwartet:
        logging.warning(
            f"Bestellung {antwort['id']} hat Status {antwort['status']}, erwartet war {erwartet}"
        )
```

```markdown merksatz
`logging.info` erzählt im Log, was das Keyword tut. Eine Abweichung ist ein `AssertionError`, keine Warnung.
```

## Herausforderung: warnen oder scheitern {id=herausforderung-warnen-oder-scheitern typ=schreiben sprache=robot datei=zeiten.py niveau=sicher}

**Aufgabe:** Schreib in `zeiten.py` das Keyword `antwortzeit_pruefen(ms)` mit einem Typ-Hinweis für ganze Zahlen. Über 1000 ms wirft es `AssertionError` mit `Antwortzeit <ms> ms, erlaubt sind 1000 ms`. Über 500 ms schreibt es eine Warnung `Antwortzeit <ms> ms ist langsam`. Sonst schreibt es nichts.

```robot start
# zeiten.py
```

```robot beilage tests.robot
*** Settings ***
Library    zeiten.py

*** Test Cases ***
Schnell
    Antwortzeit Pruefen    200

Langsam
    Antwortzeit Pruefen    700

Zu langsam
    Run Keyword And Expect Error    Antwortzeit 1500 ms, erlaubt sind 1000 ms
    ...    Antwortzeit Pruefen    1500
```

```text tipp
Prüf zuerst die größere Grenze, sonst landet 1500 im Zweig für Warnungen.
```

```python check
rot = [(t["name"], t["message"]) for t in tests if t["status"] != "PASS"]
pruefe(len(tests) == 3 and not rot, f"Noch rot: {rot}")
warn = [m["text"] for m in meldungen(test("Langsam")) if m["stufe"] == "WARN"]
pruefe("Antwortzeit 700 ms ist langsam" in warn, f"Bei 700 ms fehlt die Warnung. Gefunden: {warn}")
pruefe(not [m for m in meldungen(test("Schnell")) if m["stufe"] == "WARN"], "Bei 200 ms soll keine Warnung kommen.")
```

```robot loesung
import logging


def antwortzeit_pruefen(ms: int):
    if ms > 1000:
        raise AssertionError(f"Antwortzeit {ms} ms, erlaubt sind 1000 ms")
    if ms > 500:
        logging.warning(f"Antwortzeit {ms} ms ist langsam")
```

```robot richtig
import logging

GRENZE = 1000
LANGSAM = 500


def antwortzeit_pruefen(ms: int) -> None:
    """Scheitert über 1000 ms und warnt über 500 ms."""
    if ms > GRENZE:
        raise AssertionError(f"Antwortzeit {ms} ms, erlaubt sind {GRENZE} ms")
    elif ms > LANGSAM:
        logging.warning(f"Antwortzeit {ms} ms ist langsam")
```

```robot falsch
import logging


def antwortzeit_pruefen(ms: int):
    if ms > 500:
        logging.warning(f"Antwortzeit {ms} ms ist langsam")
    elif ms > 1000:
        raise AssertionError(f"Antwortzeit {ms} ms, erlaubt sind 1000 ms")
```

```robot falsch
def antwortzeit_pruefen(ms):
    if int(ms) > 1000:
        raise AssertionError(f"Antwortzeit {ms} ms, erlaubt sind 1000 ms")
    if int(ms) > 500:
        print(f"Antwortzeit {ms} ms ist langsam")
```

```markdown merksatz
Warnen, wenn etwas auffällt; scheitern, wenn eine Grenze verletzt ist. Die strengere Bedingung prüfst du zuerst.
```

## Wiederholung {typ=karten}

```robot karte
*** Test Cases ***
T
    ${m}=    Run Keyword And Expect Error    *    Should Be Equal    1    2
    Log To Console    ${m}
```

```robot karte
*** Test Cases ***
T
    ${m}=    Run Keyword And Expect Error    *    Fail    Feld 'id' fehlt
    Log To Console    ${m}
```

## Einstufung: Meldung ohne Namen {id=einstufung-meldung-ohne-namen typ=bug sprache=robot datei=pruefungen.py zweck=einstufung}

**Aufgabe:** Der Test erwartet die Meldung `Preis fehlt` und bekommt `ValueError: Preis fehlt`. Ändere nur `pruefungen.py`.

```robot start
def preis_sollte_da_sein(text):
    if "EUR" not in text:
        raise ValueError("Preis fehlt")
```

```robot beilage tests.robot
*** Settings ***
Library    pruefungen.py

*** Test Cases ***
Ohne Preis
    Run Keyword And Expect Error    Preis fehlt    Preis Sollte Da Sein    Summe offen

Mit Preis
    Preis Sollte Da Sein    Summe: 19,99 EUR
```

```python check
rot = [(t["name"], t["message"]) for t in tests if t["status"] != "PASS"]
pruefe(len(tests) == 2 and not rot, f"Noch rot: {rot}")
```

```robot loesung
def preis_sollte_da_sein(text):
    if "EUR" not in text:
        raise AssertionError("Preis fehlt")
```

```robot falsch
def preis_sollte_da_sein(text):
    if "EUR" not in text:
        raise TypeError("Preis fehlt")
```
