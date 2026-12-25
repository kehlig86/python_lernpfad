---
id: s3-b02-l05
titel: "Abschlussprojekt: Review und Übergabe"
stufe: 3
block: 2
block_titel: Abschlussprojekt
nummer: 5
dauer_min: 40
version: 1
art: projekt
fuehrt_ein: []
braucht: [print, strings, kommentare, variablen, zahlen, rechnen, bool, type, typumwandlung, objekte, methoden, f-strings, listen, index, len, in, listen-aendern, slicing, dict, get, tupel, sets, verschachtelt, vergleiche, bool-logik, if, einrueckung, for, range, while, schleifen-steuerung, zaehlmuster, assert, comprehensions, funktionen, return, parameter, scope, module, eigene-module, exceptions, raise, dateien, with, dateien-schreiben, json, klassen, self, zustand, klassen-design, debugging, venv, pip, rf-testfall, rf-libraries, rf-ausfuehren, rf-log, rf-variablen, rf-listen-dicts, rf-gueltigkeit, rf-umgebungen, rf-keywords, rf-argumente, rf-resources, rf-projekt, rf-kontrollfluss, rf-setup, rf-tags, rf-daten, rf-python-library, rf-library-meldungen, rf-library-klasse, rf-browser, rf-devtools, rf-selektoren, rf-warten, rf-installation, rf-vscode, rf-lokaler-lauf, rf-browser-einrichten, rf-pytest]
ziele:
  - Den eigenen Test mit einer Checkliste und Werkzeugen prüfen
  - Ein Review so vorbereiten, dass andere schnell gutes Feedback geben können
  - Den Test so übergeben, dass das Team ihn starten und pflegen kann
---

## Fertig heißt: andere kommen damit klar {id=fertig-heisst-andere-kommen-damit-klar typ=info}

Dein Test ist grün und läuft in der Pipeline. Fertig ist er, wenn jemand anderes ihn lesen, starten und reparieren kann. Dafür gehst du vor dem Review diese Liste durch:

- **Lesbar**: Test und Keywords heißen fachlich, wie im Testfall. Jedes Keyword hat eine `[Documentation]`.
- **Herkunft**: Die `Documentation` der Suite nennt die Quelle, etwa den Zephyr-Schlüssel.
- **Stabil**: Kein `Sleep`, keine Selektoren mit Positionen oder absolutem Pfad, eigene Testdaten mit Teardown.
- **Sicher**: Kein Passwort im Repository, im Log nur `<secret>`.
- **Auffindbar**: Tags für Fachgebiet und Art, etwa `anmeldung` und `smoke`.
- **Getestet**: Eigene Library-Logik hat pytest-Tests.

Einen Teil davon prüfen Werkzeuge. **Robocop** ist ein Linter für Robot Framework:

```text
pip install robotframework-robocop
robocop check tests/ resources/
robocop format tests/ resources/
```

`robocop check` meldet zum Beispiel fehlende Dokumentation als `DOC02 Missing documentation in 'Abmelden' test case`. `robocop format` vereinheitlicht die Schreibweise, etwa die Abstände, und schreibt die Dateien dabei direkt um. Speichere deinen Stand also vorher in Git.

Teamregeln, die kein Werkzeug kennt, prüft ein eigenes kleines Skript. Das schreibst du gleich.

```markdown hintergrund
Ein gutes Review braucht Kontext. Schreib in den Merge Request, welchen Testfall der Test abdeckt, wie man ihn lokal startet und was du bewusst weggelassen hast. Dann kann sich die Person, die prüft, auf das Wesentliche konzentrieren.

Welche Regeln Robocop anwendet, lässt sich einstellen. Viele Teams legen das in `pyproject.toml` fest, damit alle mit denselben Regeln arbeiten.
```

## Was muss vor dem Merge weg? {id=was-muss-vor-dem-merge-weg typ=frage}

Im Review kommen drei Anmerkungen. Welche muss vor dem Merge auf jeden Fall behoben sein?

```text wahl-richtig
In `variablen/umgebungen.py` steht das Passwort des Testbenutzers.
```

```text wahl
Das Keyword `Melde An` hat noch keine `[Documentation]`.
---
Das sollte nachgeholt werden, schadet aber niemandem. Ein Passwort im Repository dagegen kann man nach dem Merge nicht mehr zurückholen.
```

```text wahl
Die Abstände in der Resource-Datei sind uneinheitlich.
---
Das erledigt `robocop format` in Sekunden, auch nach dem Merge.
```

```markdown erklaerung
Was einmal im Repository war, bleibt in seiner Geschichte. Ein Passwort, das dort gelandet ist, muss geändert werden, auch wenn die Zeile gelöscht wird. Stil und Doku lassen sich jederzeit verbessern.
```

## Eigene Review-Regeln {id=eigene-review-regeln typ=schreiben}

Robocop kennt eure Teamregeln nicht. Ein kleines Skript prüft drei davon.

**Aufgabe:** Schreib `pruefe_suite(text)`. Die Funktion gibt eine Liste von Funden zurück, sortiert nach Zeilennummer, jeder im Format `Zeile <nummer>: <meldung>`. Die Zeilen zählen ab 1.

1. Eine Zeile, deren erstes Wort `Sleep` ist: `Sleep statt Warten auf einen Zustand`
2. Eine Zeile mit `xpath=/html`: `Absoluter XPath`
3. Ein Test im Abschnitt `*** Test Cases ***` ohne Zeile `[Documentation]`: `Test ohne [Documentation]: <name>`, mit der Zeile des Testnamens

Wörter sind durch vier Leerzeichen getrennt, wie überall im Kurs. Die Ausgabe:

```text
Zeile 9: Sleep statt Warten auf einen Zustand
Zeile 12: Test ohne [Documentation]: Abmelden
Zeile 14: Absoluter XPath
```

```python start
SUITE = """*** Settings ***
Resource    ../../resources/anmeldung.resource

*** Test Cases ***
Anmelden und Startseite prüfen
    [Documentation]    Zephyr: PRJ-T123
    Öffne Anmeldeseite
    Melde An    anna    ${PASSWORT}
    Sleep    2s
    Startseite Sollte Begrüßen    anna

Abmelden
    Öffne Anmeldeseite
    Click    xpath=/html/body/div[2]/button
"""

# Dein Code: pruefe_suite(text)

for fund in pruefe_suite(SUITE):
    print(fund)
```

```text tipp
Sammle die Funde als Paare `(nummer, meldung)` und sortier sie am Ende mit `sorted`. `enumerate(text.splitlines(), 1)` liefert die Zeilennummern ab 1.
```

```text tipp
Für Regel 3 merkst du dir den aktuellen Test: Name, Zeile und ob `[Documentation]` vorkam. Beginnt ein neuer Test, ein neuer Abschnitt oder ist der Text zu Ende, prüfst du den alten.
```

```python check
zeilen = [z.strip() for z in ausgabe.splitlines() if z.strip()]
pruefe(zeilen == ["Zeile 9: Sleep statt Warten auf einen Zustand", "Zeile 12: Test ohne [Documentation]: Abmelden", "Zeile 14: Absoluter XPath"], f"Die Ausgabe passt noch nicht: {zeilen}")
probe = """*** Test Cases ***
Mit Doku
    [Documentation]    ok
    Sleepy Keyword
Ohne Doku
    Log    x

*** Keywords ***
Hilfs Keyword
    Sleep    1s
"""
ergebnis = pruefe_suite(probe)
pruefe(ergebnis == ["Zeile 5: Test ohne [Documentation]: Ohne Doku", "Zeile 10: Sleep statt Warten auf einen Zustand"], f"Ergebnis für eine Probe mit Abschnitt Keywords: {ergebnis}")
pruefe(pruefe_suite("*** Keywords ***\nOhne Doku\n    Log    x\n") == [], "Regel 3 gilt nur für Tests, nicht für Keywords.")
```

```python loesung
SUITE = """*** Settings ***
Resource    ../../resources/anmeldung.resource

*** Test Cases ***
Anmelden und Startseite prüfen
    [Documentation]    Zephyr: PRJ-T123
    Öffne Anmeldeseite
    Melde An    anna    ${PASSWORT}
    Sleep    2s
    Startseite Sollte Begrüßen    anna

Abmelden
    Öffne Anmeldeseite
    Click    xpath=/html/body/div[2]/button
"""

def pruefe_suite(text):
    funde = []
    in_tests = False
    test = None
    for nummer, zeile in enumerate(text.splitlines(), 1):
        if zeile.startswith("***") or (in_tests and zeile.strip() and not zeile.startswith(" ")):
            if test is not None and not test["doku"]:
                funde.append((test["zeile"], "Test ohne [Documentation]: " + test["name"]))
            test = None
        if zeile.startswith("***"):
            in_tests = "Test Cases" in zeile
            continue
        if in_tests and zeile.strip() and not zeile.startswith(" "):
            test = {"name": zeile.strip(), "zeile": nummer, "doku": False}
        teile = zeile.strip().split("    ")
        if teile[0] == "Sleep":
            funde.append((nummer, "Sleep statt Warten auf einen Zustand"))
        if "xpath=/html" in zeile:
            funde.append((nummer, "Absoluter XPath"))
        if test is not None and teile[0] == "[Documentation]":
            test["doku"] = True
    if test is not None and not test["doku"]:
        funde.append((test["zeile"], "Test ohne [Documentation]: " + test["name"]))
    return [f"Zeile {nummer}: {meldung}" for nummer, meldung in sorted(funde)]

for fund in pruefe_suite(SUITE):
    print(fund)
```

```python falsch
SUITE = """*** Settings ***
Resource    ../../resources/anmeldung.resource

*** Test Cases ***
Anmelden und Startseite prüfen
    [Documentation]    Zephyr: PRJ-T123
    Öffne Anmeldeseite
    Melde An    anna    ${PASSWORT}
    Sleep    2s
    Startseite Sollte Begrüßen    anna

Abmelden
    Öffne Anmeldeseite
    Click    xpath=/html/body/div[2]/button
"""

def pruefe_suite(text):
    funde = []
    in_tests = False
    test = None
    for nummer, zeile in enumerate(text.splitlines(), 1):
        if zeile.startswith("***") or (in_tests and zeile.strip() and not zeile.startswith(" ")):
            if test is not None and not test["doku"]:
                funde.append((test["zeile"], "Test ohne [Documentation]: " + test["name"]))
            test = None
        if zeile.startswith("***"):
            in_tests = "Test Cases" in zeile
            continue
        if in_tests and zeile.strip() and not zeile.startswith(" "):
            test = {"name": zeile.strip(), "zeile": nummer, "doku": False}
        teile = zeile.strip().split("    ")
        if teile[0] == "Sleep":
            funde.append((nummer, "Sleep statt Warten auf einen Zustand"))
        if "xpath=/html" in zeile:
            funde.append((nummer, "Absoluter XPath"))
        if test is not None and teile[0] == "[Documentation]":
            test["doku"] = True
    return [f"Zeile {nummer}: {meldung}" for nummer, meldung in sorted(funde)]

for fund in pruefe_suite(SUITE):
    print(fund)
```

```python falsch
SUITE = """*** Settings ***
Resource    ../../resources/anmeldung.resource

*** Test Cases ***
Anmelden und Startseite prüfen
    [Documentation]    Zephyr: PRJ-T123
    Öffne Anmeldeseite
    Melde An    anna    ${PASSWORT}
    Sleep    2s
    Startseite Sollte Begrüßen    anna

Abmelden
    Öffne Anmeldeseite
    Click    xpath=/html/body/div[2]/button
"""

def pruefe_suite(text):
    funde = []
    in_tests = False
    test = None
    for nummer, zeile in enumerate(text.splitlines(), 1):
        if zeile.startswith("***") or (in_tests and zeile.strip() and not zeile.startswith(" ")):
            if test is not None and not test["doku"]:
                funde.append(f"Zeile {test['zeile']}: Test ohne [Documentation]: {test['name']}")
            test = None
        if zeile.startswith("***"):
            in_tests = "Test Cases" in zeile
            continue
        if in_tests and zeile.strip() and not zeile.startswith(" "):
            test = {"name": zeile.strip(), "zeile": nummer, "doku": False}
        teile = zeile.strip().split("    ")
        if teile[0] == "Sleep":
            funde.append(f"Zeile {nummer}: Sleep statt Warten auf einen Zustand")
        if "xpath=/html" in zeile:
            funde.append(f"Zeile {nummer}: Absoluter XPath")
        if test is not None and teile[0] == "[Documentation]":
            test["doku"] = True
    if test is not None and not test["doku"]:
        funde.append(f"Zeile {test['zeile']}: Test ohne [Documentation]: {test['name']}")
    return funde

for fund in pruefe_suite(SUITE):
    print(fund)
```

```python richtig
SUITE = """*** Settings ***
Resource    ../../resources/anmeldung.resource

*** Test Cases ***
Anmelden und Startseite prüfen
    [Documentation]    Zephyr: PRJ-T123
    Öffne Anmeldeseite
    Melde An    anna    ${PASSWORT}
    Sleep    2s
    Startseite Sollte Begrüßen    anna

Abmelden
    Öffne Anmeldeseite
    Click    xpath=/html/body/div[2]/button
"""

def tests_ohne_doku(zeilen):
    funde = []
    abschnitt = ""
    tests = []
    for nummer, zeile in enumerate(zeilen, 1):
        if zeile.startswith("***"):
            abschnitt = zeile
        elif "Test Cases" in abschnitt and zeile.strip():
            if zeile.startswith(" "):
                tests[-1]["inhalt"].append(zeile.strip())
            else:
                tests.append({"name": zeile.strip(), "zeile": nummer, "inhalt": []})
    for test in tests:
        hat_doku = False
        for eintrag in test["inhalt"]:
            if eintrag.startswith("[Documentation]"):
                hat_doku = True
        if not hat_doku:
            funde.append((test["zeile"], "Test ohne [Documentation]: " + test["name"]))
    return funde

def pruefe_suite(text):
    zeilen = text.splitlines()
    funde = tests_ohne_doku(zeilen)
    for nummer, zeile in enumerate(zeilen, 1):
        erstes_wort = zeile.strip().split("    ")[0]
        if erstes_wort == "Sleep":
            funde.append((nummer, "Sleep statt Warten auf einen Zustand"))
        if "xpath=/html" in zeile:
            funde.append((nummer, "Absoluter XPath"))
    funde.sort()
    return ["Zeile " + str(nummer) + ": " + meldung for nummer, meldung in funde]

for fund in pruefe_suite(SUITE):
    print(fund)
```

```markdown merksatz
Fertig ist ein Test, wenn das Team ihn lesen, starten und reparieren kann. Robocop prüft den Stil, eigene Skripte prüfen eure Regeln, und ein Review fängt den Rest.
```

## Selbst prüfen und Review {id=selbst-pruefen-und-review typ=lokal}

Bereite das Review vor:

1. Geh die Liste aus der Erklärung Punkt für Punkt durch.
2. Lass Robocop und dein Skript aus der Aufgabe laufen und behebe, was dir sinnvoll erscheint:

```text
robocop check tests/ resources/
```

3. Bitte jemanden aus dem Team um ein Review, so wie ihr es im Team macht. Schreib dazu, welcher Testfall abgedeckt ist und wie man den Test startet.
4. Arbeite die Anmerkungen ein.

```markdown selbstcheck
- Jeder Punkt der Liste ist erfüllt oder bewusst begründet
- Dein Skript meldet keine Funde mehr
- Jemand aus dem Team hat den Test gelesen und Anmerkungen gegeben
- Die Anmerkungen sind eingearbeitet und die Pipeline ist grün
```

```text tipp
Robocop meldet viel, was Geschmack ist. Fang mit den Meldungen an, die auf echte Probleme zeigen, und sprich im Team ab, welche Regeln ihr abschaltet.
```

```text tipp
Ein Review ist kein Prüfungsgespräch. Wer fragt, warum etwas so gelöst ist, hilft dem Test und oft auch dir.
```

```markdown merksatz
Ein zweiter Blick findet, was man im eigenen Code nicht mehr sieht.
```

## Übergabe an das Team {id=uebergabe-an-das-team typ=lokal}

Mach den Test zu einem Teil der Suite:

1. Ergänz in der `README.md` des Projekts einen Abschnitt: was der Test prüft, woher der Testfall stammt, welche Variablen er braucht und wie man ihn startet.
2. Merge den Test nach den Regeln deines Teams.
3. Zeig den Test im Team: einen grünen Lauf, das Log und wie man einen roten Lauf liest.
4. Überleg, welchen Testfall du als Nächstes automatisierst. Die Strecke dafür steht jetzt.

```markdown selbstcheck
- Die README erklärt, wie man deinen Test lokal und in der Pipeline startet
- Der Test ist gemergt und läuft in der Pipeline des Teams
- Mindestens eine weitere Person weiß, wie man den Test liest und repariert
- Du hast einen nächsten Testfall ausgewählt
```

```text tipp
Ein kurzer Abschnitt in der README reicht: drei Befehle zum Starten und ein Satz zu jeder Variable. Wer mehr wissen will, liest den Test selbst.
```

```text tipp
Bleibt dein Test später rot, weil sich die Anwendung geändert hat, ist das ein gutes Zeichen: Er hat seine Arbeit getan. Repariert wird dann der Test oder die Anwendung, je nachdem, was falsch ist.
```

```markdown merksatz
Du kannst jetzt Python lesen und schreiben, Robot-Tests bauen, eigene Libraries entwickeln und Tests in die Pipeline bringen. Der nächste Test geht schneller.
```
