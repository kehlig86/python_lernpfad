---
id: s3-b01-l05
titel: Libraries mit pytest testen
stufe: 3
block: 1
block_titel: Auf dem eigenen Rechner
nummer: 5
dauer_min: 30
version: 1
fuehrt_ein: [rf-pytest]
braucht: [print, strings, kommentare, variablen, zahlen, rechnen, bool, type, typumwandlung, objekte, methoden, f-strings, listen, index, len, in, listen-aendern, slicing, dict, get, tupel, sets, verschachtelt, vergleiche, bool-logik, if, einrueckung, for, range, while, schleifen-steuerung, zaehlmuster, assert, comprehensions, funktionen, return, parameter, scope, module, eigene-module, exceptions, raise, dateien, with, dateien-schreiben, json, klassen, self, zustand, klassen-design, debugging, venv, pip, rf-testfall, rf-libraries, rf-ausfuehren, rf-log, rf-variablen, rf-listen-dicts, rf-gueltigkeit, rf-umgebungen, rf-keywords, rf-argumente, rf-resources, rf-projekt, rf-kontrollfluss, rf-setup, rf-tags, rf-daten, rf-python-library, rf-library-meldungen, rf-library-klasse, rf-browser, rf-devtools, rf-selektoren, rf-warten, rf-installation, rf-vscode, rf-lokaler-lauf, rf-browser-einrichten]
ziele:
  - Für eine eigene Library Tests mit pytest schreiben und starten
  - Tests so wählen, dass sie typische Fehler der Library wirklich finden
  - pytest-Tests vor den Robot-Tests in die Pipeline hängen
---

## Tests für die Library {id=tests-fuer-die-library typ=info}

Eine Library ist Code, und Code hat Fehler. Findest du sie erst im Robot-Test, suchst du lange: Liegt es an der Anwendung, am Browser oder an der Library? Mit **pytest** prüfst du die Library allein, ohne Browser, in Sekunden.

```text
robot-lernen/
├── libraries/bestellung.py
├── unittests/test_bestellung.py
└── pyproject.toml
```

```python
# unittests/test_bestellung.py
import pytest
from bestellung import bestellnummer_aus_text


def test_findet_nummer():
    assert bestellnummer_aus_text("Bestellung B-2026-00042 ist da") == "B-2026-00042"


def test_ohne_nummer_scheitert():
    with pytest.raises(ValueError, match="Keine Bestellnummer"):
        bestellnummer_aus_text("Danke.")
```

```text
# pyproject.toml
[tool.pytest.ini_options]
pythonpath = ["libraries"]
```

- pytest sammelt alle Dateien `test_*.py` und darin alle Funktionen `test_…` und führt sie aus.
- Ein Test prüft mit einem einfachen `assert`. Scheitert er, zeigt pytest beide Werte: `AssertionError: assert 'B-2026-00042' == 'B-2026-00043'`.
- `pytest.raises(ValueError, match="…")` erwartet eine Exception mit diesem Text. Ohne Exception scheitert der Test.
- `pythonpath = ["libraries"]` sorgt dafür, dass `from bestellung import …` die Library findet.

Gestartet wird mit `pip install pytest` und dann `pytest unittests/`. Am Ende steht etwa `2 passed in 0.02s`.

```markdown hintergrund
Eine Klassen-Library testest du, indem du im Test ein Objekt baust: `daten = Testdaten("x")`. Jeder Test bekommt so sein eigenes Objekt, wie bei Scope `TEST`.

Viele ähnliche Fälle fasst `@pytest.mark.parametrize` zusammen, das Gegenstück zum Test Template aus „Ablauf und Organisation“. Meldungen aus `logging` prüft die Fixture `caplog`.

Weil die Library nichts aus `robot` importiert („Eigene Python-Libraries“), braucht pytest für diese Tests kein Robot Framework.
```

## Was fehlt? {id=was-fehlt typ=frage}

Ohne `pyproject.toml` meldet `pytest unittests/` beim Sammeln `ModuleNotFoundError: No module named 'bestellung'`. Warum?

```text wahl-richtig
Python sucht `bestellung` nicht im Ordner `libraries/`. Das ändert `pythonpath = ["libraries"]` in der Konfiguration.
```

```text wahl
pytest kann nur Dateien testen, die selbst mit `test_` beginnen.
---
Mit `test_` beginnen müssen nur die Testdateien. Die Library darf heißen, wie sie will.
```

```text wahl
Die Library muss zuerst mit `pip install` installiert werden.
---
Für eine Library im eigenen Projekt ist das nicht nötig. Es reicht, Python den Ordner zu nennen.
```

```markdown erklaerung
`import` sucht nur in den Ordnern auf dem Suchpfad von Python. `libraries/` gehört nicht dazu, bis du es pytest in `pyproject.toml` sagst. Robot Framework braucht das nicht, weil der Pfad hinter `Library` die Datei direkt angibt.
```

## Welcher Fehler bleibt unentdeckt? {id=welcher-fehler-bleibt-unentdeckt typ=frage}

Für `bestellnummer_aus_text` gibt es genau die zwei Tests aus der Erklärung, beide grün. Welcher Fehler in der Library würde trotzdem durchrutschen?

```text wahl-richtig
Satzzeichen am Wortende werden nicht entfernt, aus `B-2026-00042.` wird nicht `B-2026-00042`.
```

```text wahl
Die Funktion findet in einem normalen Text keine Nummer.
---
Das fängt `test_findet_nummer` ab.
```

```text wahl
Die Funktion gibt bei einem Text ohne Nummer `None` zurück, statt zu scheitern.
---
Das fängt `test_ohne_nummer_scheitert` ab: Ohne `ValueError` scheitert `pytest.raises`.
```

```markdown erklaerung
Ein Test findet nur Fehler, nach denen er sucht. Gute Tests decken jede Regel einzeln ab: normale Nummer, Satzzeichen, keine Nummer, falsches Format. Eine nützliche Frage beim Schreiben: Welchen Fehler würde dieser Test finden?
```

## Tests, die Fehler finden {id=tests-die-fehler-finden typ=schreiben}

Im Browser gibt es kein pytest. Die Funktion `starte_tests` unten macht im Kleinen dasselbe: Sie ruft alle Funktionen `test_…` auf.

**Aufgabe:** Schreib mindestens vier Tests für `bestellnummer_aus_text`, je einen für diese Regeln:

1. In einem normalen Text wird die Nummer gefunden.
2. Satzzeichen am Wortende gehören nicht zur Nummer.
3. Ohne Nummer gibt es einen `ValueError`.
4. `B-12` hat nur zwei Teile und ist keine Nummer.

Alle Tests müssen grün sein. Die Prüfung baut danach absichtlich Fehler in die Library ein, und deine Tests müssen jeden davon finden. Am Ende steht etwa `4 Tests, 4 bestanden`.

```python start
# Die Library aus „Eigene Python-Libraries“, nicht ändern
def _ist_bestellnummer(wort):
    teile = wort.split("-")
    return len(teile) == 3 and teile[0] == "B" and teile[1].isdigit() and teile[2].isdigit()

def bestellnummer_aus_text(text):
    for wort in text.split():
        wort = wort.strip(".,!")
        if _ist_bestellnummer(wort):
            return wort
    raise ValueError(f"Keine Bestellnummer in: {text}")

# Deine Tests

# macht im Kleinen, was pytest macht
def starte_tests():
    namen = [name for name in globals() if name.startswith("test_")]
    bestanden = 0
    for name in namen:
        try:
            globals()[name]()
            bestanden += 1
            print(f"PASS {name}")
        except AssertionError as fehler:
            print(f"FAIL {name}: {fehler}")
    print(f"{len(namen)} Tests, {bestanden} bestanden")

starte_tests()
```

```text tipp
Ohne pytest prüfst du die Exception so: Aufruf in `try`, bei `except ValueError:` ein `return`, und nach dem `try` ein `assert False, "ValueError erwartet"`.
```

```text tipp
Für Regel 4 brauchst du einen Text, in dem `B-12` **vor** einer gültigen Nummer steht. Dann muss die Funktion die gültige liefern.
```

```python check
zeilen = [z.strip() for z in ausgabe.splitlines() if z.strip()]
pruefe(zeilen and zeilen[-1].endswith("bestanden"), "Lass starte_tests() am Ende stehen.")
namen = [name for name in list(globals()) if name.startswith("test_") and callable(globals()[name])]
pruefe(len(namen) >= 4, f"Schreib mindestens vier Tests, gefunden: {len(namen)}.")

def _original(text):
    for wort in text.split():
        wort = wort.strip(".,!")
        if _ist_bestellnummer(wort):
            return wort
    raise ValueError(f"Keine Bestellnummer in: {text}")

def _ohne_satzzeichen(text):
    for wort in text.split():
        if _ist_bestellnummer(wort):
            return wort
    raise ValueError(f"Keine Bestellnummer in: {text}")

def _ohne_fehler(text):
    for wort in text.split():
        wort = wort.strip(".,!")
        if _ist_bestellnummer(wort):
            return wort
    return None

def _zu_grosszuegig(text):
    for wort in text.split():
        wort = wort.strip(".,!")
        if wort.startswith("B-"):
            return wort
    raise ValueError(f"Keine Bestellnummer in: {text}")

def _alle_gruen(funktion):
    globals()["bestellnummer_aus_text"] = funktion
    for name in namen:
        try:
            globals()[name]()
        except Exception as fehler:
            return name, fehler
    return None

ergebnis = _alle_gruen(_original)
if ergebnis is not None:
    name, fehler = ergebnis
    art = type(fehler).__name__
    text = f"{art}: {fehler}" if str(fehler) else art
    pruefe(False, f"Mit der richtigen Library scheitert {name} ({text}). Prüf, ob dein erwarteter Wert stimmt.")
for mutant, regel in [(_ohne_satzzeichen, "Satzzeichen werden nicht entfernt"), (_ohne_fehler, "ohne Nummer kommt None statt ValueError"), (_zu_grosszuegig, "jedes Wort mit B- gilt als Nummer")]:
    pruefe(_alle_gruen(mutant) is not None, f"Ein Fehler bleibt unentdeckt: {regel}. Schreib einen Test, der ihn findet.")
globals()["bestellnummer_aus_text"] = _original
```

```python loesung
# Die Library aus „Eigene Python-Libraries“, nicht ändern
def _ist_bestellnummer(wort):
    teile = wort.split("-")
    return len(teile) == 3 and teile[0] == "B" and teile[1].isdigit() and teile[2].isdigit()

def bestellnummer_aus_text(text):
    for wort in text.split():
        wort = wort.strip(".,!")
        if _ist_bestellnummer(wort):
            return wort
    raise ValueError(f"Keine Bestellnummer in: {text}")

# Deine Tests
def test_findet_nummer():
    assert bestellnummer_aus_text("Bestellung B-2026-00042 ist da") == "B-2026-00042"

def test_entfernt_satzzeichen():
    assert bestellnummer_aus_text("Ihre Bestellung: B-2026-00042.") == "B-2026-00042"

def test_ohne_nummer_scheitert():
    try:
        bestellnummer_aus_text("Danke für Ihren Besuch.")
    except ValueError:
        return
    assert False, "ValueError erwartet"

def test_zwei_teile_sind_keine_nummer():
    assert bestellnummer_aus_text("Siehe B-12 und B-2026-00001") == "B-2026-00001"

# macht im Kleinen, was pytest macht
def starte_tests():
    namen = [name for name in globals() if name.startswith("test_")]
    bestanden = 0
    for name in namen:
        try:
            globals()[name]()
            bestanden += 1
            print(f"PASS {name}")
        except AssertionError as fehler:
            print(f"FAIL {name}: {fehler}")
    print(f"{len(namen)} Tests, {bestanden} bestanden")

starte_tests()
```

```python falsch
# Die Library aus „Eigene Python-Libraries“, nicht ändern
def _ist_bestellnummer(wort):
    teile = wort.split("-")
    return len(teile) == 3 and teile[0] == "B" and teile[1].isdigit() and teile[2].isdigit()

def bestellnummer_aus_text(text):
    for wort in text.split():
        wort = wort.strip(".,!")
        if _ist_bestellnummer(wort):
            return wort
    raise ValueError(f"Keine Bestellnummer in: {text}")

# Deine Tests
def test_eins():
    assert bestellnummer_aus_text("B-2026-00001") == "B-2026-00001"

def test_zwei():
    assert bestellnummer_aus_text("Nummer B-2026-00002") == "B-2026-00002"

def test_drei():
    assert bestellnummer_aus_text("B-2026-00003 ist da") == "B-2026-00003"

def test_vier():
    assert bestellnummer_aus_text("Ihre B-2026-00004 kommt") == "B-2026-00004"

# macht im Kleinen, was pytest macht
def starte_tests():
    namen = [name for name in globals() if name.startswith("test_")]
    bestanden = 0
    for name in namen:
        try:
            globals()[name]()
            bestanden += 1
            print(f"PASS {name}")
        except AssertionError as fehler:
            print(f"FAIL {name}: {fehler}")
    print(f"{len(namen)} Tests, {bestanden} bestanden")

starte_tests()
```

```python falsch
# Die Library aus „Eigene Python-Libraries“, nicht ändern
def _ist_bestellnummer(wort):
    teile = wort.split("-")
    return len(teile) == 3 and teile[0] == "B" and teile[1].isdigit() and teile[2].isdigit()

def bestellnummer_aus_text(text):
    for wort in text.split():
        wort = wort.strip(".,!")
        if _ist_bestellnummer(wort):
            return wort
    raise ValueError(f"Keine Bestellnummer in: {text}")

# Deine Tests
def test_findet_nummer():
    assert bestellnummer_aus_text("Bestellung B-2026-00042 ist da") == "B-2026-00042"

def test_entfernt_satzzeichen():
    assert bestellnummer_aus_text("Ihre Bestellung: B-2026-00042.") == "B-2026-00042."

def test_ohne_nummer_scheitert():
    try:
        bestellnummer_aus_text("Danke für Ihren Besuch.")
    except ValueError:
        return
    assert False, "ValueError erwartet"

def test_zwei_teile_sind_keine_nummer():
    assert bestellnummer_aus_text("Siehe B-12 und B-2026-00001") == "B-2026-00001"

# macht im Kleinen, was pytest macht
def starte_tests():
    namen = [name for name in globals() if name.startswith("test_")]
    bestanden = 0
    for name in namen:
        try:
            globals()[name]()
            bestanden += 1
            print(f"PASS {name}")
        except AssertionError as fehler:
            print(f"FAIL {name}: {fehler}")
    print(f"{len(namen)} Tests, {bestanden} bestanden")

starte_tests()
```

```python richtig
# Die Library aus „Eigene Python-Libraries“, nicht ändern
def _ist_bestellnummer(wort):
    teile = wort.split("-")
    return len(teile) == 3 and teile[0] == "B" and teile[1].isdigit() and teile[2].isdigit()

def bestellnummer_aus_text(text):
    for wort in text.split():
        wort = wort.strip(".,!")
        if _ist_bestellnummer(wort):
            return wort
    raise ValueError(f"Keine Bestellnummer in: {text}")

# Deine Tests
def test_normaler_text():
    ergebnis = bestellnummer_aus_text("Danke! Ihre Bestellung B-2026-00042 ist eingegangen")
    assert ergebnis == "B-2026-00042", ergebnis

def test_satzzeichen():
    for zeichen in [".", ",", "!"]:
        ergebnis = bestellnummer_aus_text("Nummer B-2026-00042" + zeichen)
        assert ergebnis == "B-2026-00042", f"Mit {zeichen} kam {ergebnis}"

def test_ohne_nummer():
    gescheitert = False
    try:
        bestellnummer_aus_text("Kein Treffer hier")
    except ValueError:
        gescheitert = True
    assert gescheitert, "ValueError erwartet"

def test_kurze_nummer_zaehlt_nicht():
    assert bestellnummer_aus_text("B-12, dann B-2026-00001") == "B-2026-00001"

# macht im Kleinen, was pytest macht
def starte_tests():
    namen = [name for name in globals() if name.startswith("test_")]
    bestanden = 0
    for name in namen:
        try:
            globals()[name]()
            bestanden += 1
            print(f"PASS {name}")
        except AssertionError as fehler:
            print(f"FAIL {name}: {fehler}")
    print(f"{len(namen)} Tests, {bestanden} bestanden")

starte_tests()
```

```markdown merksatz
pytest prüft eine Library in Sekunden und ohne Browser. Ein guter Test findet einen bestimmten Fehler: Schreib für jede Regel der Library einen eigenen.
```

## pytest auf deinem Rechner {id=pytest-auf-deinem-rechner typ=lokal}

Teste deine Libraries aus diesem Block:

1. Installiere pytest in deiner virtuellen Umgebung und trag es in `requirements.txt` ein:

```text
pip install pytest
```

2. Leg `pyproject.toml` mit `pythonpath = ["libraries"]` an, wie in der Erklärung.
3. Leg `unittests/test_bestellung.py` mit deinen vier Tests an. Die Ausnahme prüfst du jetzt mit `pytest.raises`.
4. Schreib `unittests/test_testdaten.py` mit zwei Tests für die Klasse `Testdaten` aus „Eigene Python-Libraries“.
5. Starte die Tests. Bau dann absichtlich einen Fehler in `bestellung.py` ein, starte erneut und mach ihn wieder rückgängig.

```text
pytest unittests/
```

```markdown selbstcheck
- `pytest unittests/` meldet alle Tests als `passed`
- Mit dem absichtlichen Fehler scheitert mindestens ein Test und zeigt beide Werte
- `robot tests/` läuft danach weiterhin wie vorher
- `pytest` steht in `requirements.txt`
```

```text tipp
`ModuleNotFoundError: No module named 'bestellung'` heißt: Die Einstellung `pythonpath` fehlt, oder `pyproject.toml` liegt nicht im Projektordner, aus dem du `pytest` startest.
```

```text tipp
In der Pipeline gehört `pytest unittests/` vor `robot tests/`. Ist die Library kaputt, scheitert der Lauf dann nach Sekunden statt nach den langsamen Browser-Tests.
```

```markdown merksatz
Erst die Library testen, dann die Anwendung: Fehler in den eigenen Werkzeugen fallen so früh auf, wo sie billig zu finden sind.
```
