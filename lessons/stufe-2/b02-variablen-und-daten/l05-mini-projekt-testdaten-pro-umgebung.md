---
id: s2-b02-l05
titel: "Mini-Projekt: Testdaten pro Umgebung"
art: projekt
stufe: 2
block: 2
block_titel: Variablen und Daten
nummer: 5
dauer_min: 40
version: 1
fuehrt_ein: []
braucht: [print, strings, kommentare, variablen, zahlen, rechnen, bool, type, typumwandlung, objekte, methoden, f-strings, listen, index, len, in, listen-aendern, slicing, dict, get, tupel, sets, verschachtelt, vergleiche, bool-logik, if, einrueckung, for, range, while, schleifen-steuerung, zaehlmuster, assert, comprehensions, funktionen, return, parameter, scope, module, eigene-module, exceptions, raise, dateien, with, dateien-schreiben, json, klassen, self, zustand, klassen-design, debugging, venv, pip, rf-testfall, rf-libraries, rf-ausfuehren, rf-log, rf-variablen, rf-listen-dicts, rf-gueltigkeit, rf-umgebungen]
ziele:
  - Eine Suite mit Variablendatei lesen und ihre Ausgabe vorhersagen
  - Einen Fehler in der Variablendatei finden, ohne die Tests zu ändern
  - Die Suite um einen Test und eine Umgebung erweitern
---

## Die Suite und ihre Daten {id=die-suite-und-ihre-daten typ=info niveau=einstieg}

Ein Kollege hat die Smoke-Suite auf mehrere Umgebungen umgestellt. Die Tests stehen in `tests.robot`, die Werte pro Umgebung in `umgebung.py`. Die Suite nutzt alles aus diesem Block: Variablen aus der Variablendatei, eine Liste im Abschnitt `*** Variables ***`, ein Dictionary für den Testbenutzer und `VAR` im Test.

Lies beide Dateien. Frag dich bei jeder Variablen: Woher kommt sie, und welchen Wert hat sie für `qa`?

## Was zeigt die Konsole? {id=was-zeigt-die-konsole typ=vorhersage sprache=robot}

Alle Tests sind grün. Was schreibt die Suite in die Konsole?

```robot code
*** Settings ***
Library      Collections
Variables    umgebung.py    qa

*** Variables ***
@{BEKANNT}    dev    qa

*** Test Cases ***
Adresse passt zur Umgebung
    Should Start With    ${BASIS_URL}    https://
    Should Contain    ${BASIS_URL}    ${UMGEBUNG}
    Log To Console    ${UMGEBUNG}: ${BASIS_URL}

Login-Seite
    VAR    ${login}    ${BASIS_URL}/login
    Should End With    ${login}    /login
    Log To Console    ${login}

Zeitlimit ist gesetzt
    Should End With    ${TIMEOUT}    s
    Log To Console    Zeitlimit ${TIMEOUT}

Testbenutzer vorhanden
    Dictionary Should Contain Key    ${BENUTZER}    name
    Should Be Equal    ${BENUTZER}[rolle]    tester
    Log To Console    Benutzer ${BENUTZER}[name]
```

```python beilage umgebung.py
GEMEINSAM = {"TIMEOUT": "10s", "BENUTZER": {"name": "qa-bot", "rolle": "tester"}}
UMGEBUNGEN = {
    "dev": {"UMGEBUNG": "dev", "BASIS_URL": "https://dev.example.test"},
    "qa": {"UMGEBUNG": "qa", "BASIS_URL": "https://qa.example.test", "TIMEOUT": "20s"},
}

def get_variables(umgebung="dev"):
    werte = dict(GEMEINSAM)
    werte.update(UMGEBUNGEN[umgebung])
    return werte
```

```text denkfehler
qa: https://qa.example.test
https://qa.example.test/login
Zeitlimit 10s
Benutzer qa-bot
---
Für `qa` überschreibt die Variablendatei den gemeinsamen `TIMEOUT` mit `20s`.
```

```text denkfehler
qa: https://qa.example.test
Zeitlimit 20s
Benutzer qa-bot
---
Auch `Login-Seite` schreibt eine Zeile: die Adresse mit `/login`.
```

```markdown erklaerung
`get_variables("qa")` liefert `UMGEBUNG` = `qa`, die QA-Adresse, `TIMEOUT` = `20s` und den Benutzer aus `GEMEINSAM`. Die vier Tests schreiben der Reihe nach: Umgebung und Adresse, die Login-Adresse, das Zeitlimit und den Namen des Benutzers.
```

## Woher kommt der Benutzer? {id=woher-kommt-der-benutzer typ=frage niveau=einstieg,basis}

Für `qa` steht in `UMGEBUNGEN` kein `BENUTZER`. Was meldet `Testbenutzer vorhanden`?

```text wahl-richtig
Grün: Der Benutzer kommt aus `GEMEINSAM`, `get_variables` übernimmt ihn für jede Umgebung.
```

```text wahl
Rot mit `Variable '${BENUTZER}' not found.`
---
`werte = dict(GEMEINSAM)` startet mit allen gemeinsamen Werten. `update` ergänzt nur, es löscht nichts.
```

```text wahl
Rot, weil `${BENUTZER}[rolle]` ein Dictionary braucht.
---
`BENUTZER` ist ein Dictionary: `{"name": "qa-bot", "rolle": "tester"}`. Darum klappt `[rolle]`.
```

```markdown erklaerung
Was alle Umgebungen teilen, steht einmal in `GEMEINSAM`. Jede Umgebung ergänzt oder überschreibt nur ihre Abweichungen.
```

## Die falsche Adresse {id=die-falsche-adresse typ=bug sprache=robot datei=umgebung.py}

Nach einer Änderung ist `Adresse passt zur Umgebung` rot: `'https://dev.example.test' does not contain 'qa'`. Die Tests stimmen, der Fehler liegt in den Daten.

**Aufgabe:** Korrigiere `umgebung.py`, sodass alle Tests grün sind.

```python start
GEMEINSAM = {"TIMEOUT": "10s", "BENUTZER": {"name": "qa-bot", "rolle": "tester"}}
UMGEBUNGEN = {
    "dev": {"UMGEBUNG": "dev", "BASIS_URL": "https://dev.example.test"},
    "qa": {"UMGEBUNG": "qa", "BASIS_URL": "https://dev.example.test", "TIMEOUT": "20s"},
}

def get_variables(umgebung="dev"):
    werte = dict(GEMEINSAM)
    werte.update(UMGEBUNGEN[umgebung])
    return werte
```

```robot beilage tests.robot
*** Settings ***
Library      Collections
Variables    umgebung.py    qa

*** Variables ***
@{BEKANNT}    dev    qa

*** Test Cases ***
Adresse passt zur Umgebung
    Should Start With    ${BASIS_URL}    https://
    Should Contain    ${BASIS_URL}    ${UMGEBUNG}
    Log To Console    ${UMGEBUNG}: ${BASIS_URL}

Login-Seite
    VAR    ${login}    ${BASIS_URL}/login
    Should End With    ${login}    /login
    Log To Console    ${login}

Zeitlimit ist gesetzt
    Should End With    ${TIMEOUT}    s
    Log To Console    Zeitlimit ${TIMEOUT}

Testbenutzer vorhanden
    Dictionary Should Contain Key    ${BENUTZER}    name
    Should Be Equal    ${BENUTZER}[rolle]    tester
    Log To Console    Benutzer ${BENUTZER}[name]
```

```text tipp
Welche Adresse steht in `UMGEBUNGEN` beim Schlüssel `qa`?
```

```python check
pruefe(len(tests) == 4, "Die Suite hat vier Tests.")
for t in tests:
    pruefe(t["status"] == "PASS", f"„{t['name']}“ ist noch rot: {t['message']}")
pruefe("qa: https://qa.example.test" in ausgabe, "Für qa sollen Umgebung qa und die QA-Adresse gelten.")
```

```python loesung
GEMEINSAM = {"TIMEOUT": "10s", "BENUTZER": {"name": "qa-bot", "rolle": "tester"}}
UMGEBUNGEN = {
    "dev": {"UMGEBUNG": "dev", "BASIS_URL": "https://dev.example.test"},
    "qa": {"UMGEBUNG": "qa", "BASIS_URL": "https://qa.example.test", "TIMEOUT": "20s"},
}

def get_variables(umgebung="dev"):
    werte = dict(GEMEINSAM)
    werte.update(UMGEBUNGEN[umgebung])
    return werte
```

```python falsch
GEMEINSAM = {"TIMEOUT": "10s", "BENUTZER": {"name": "qa-bot", "rolle": "tester"}}
UMGEBUNGEN = {
    "dev": {"UMGEBUNG": "dev", "BASIS_URL": "https://dev.example.test"},
    "qa": {"UMGEBUNG": "dev", "BASIS_URL": "https://dev.example.test", "TIMEOUT": "20s"},
}

def get_variables(umgebung="dev"):
    werte = dict(GEMEINSAM)
    werte.update(UMGEBUNGEN[umgebung])
    return werte
```

```markdown merksatz
Ist ein Test rot, obwohl er stimmt, liegt der Fehler oft in den Daten. Die Meldung zeigt den Wert, den der Test bekommen hat.
```

## Den Testbenutzer genauer prüfen {id=testbenutzer-genauer-pruefen typ=aendern sprache=robot}

Testbenutzer heißen im Team immer `qa-…`.

**Aufgabe:** Ergänze in `Testbenutzer vorhanden` eine Prüfung mit `Should Start With`, dass `${BENUTZER}[name]` mit `qa-` beginnt.

```robot start
*** Settings ***
Library      Collections
Variables    umgebung.py    qa

*** Variables ***
@{BEKANNT}    dev    qa

*** Test Cases ***
Adresse passt zur Umgebung
    Should Start With    ${BASIS_URL}    https://
    Should Contain    ${BASIS_URL}    ${UMGEBUNG}
    Log To Console    ${UMGEBUNG}: ${BASIS_URL}

Login-Seite
    VAR    ${login}    ${BASIS_URL}/login
    Should End With    ${login}    /login
    Log To Console    ${login}

Zeitlimit ist gesetzt
    Should End With    ${TIMEOUT}    s
    Log To Console    Zeitlimit ${TIMEOUT}

Testbenutzer vorhanden
    Dictionary Should Contain Key    ${BENUTZER}    name
    Should Be Equal    ${BENUTZER}[rolle]    tester
    Log To Console    Benutzer ${BENUTZER}[name]
```

```python beilage umgebung.py
GEMEINSAM = {"TIMEOUT": "10s", "BENUTZER": {"name": "qa-bot", "rolle": "tester"}}
UMGEBUNGEN = {
    "dev": {"UMGEBUNG": "dev", "BASIS_URL": "https://dev.example.test"},
    "qa": {"UMGEBUNG": "qa", "BASIS_URL": "https://qa.example.test", "TIMEOUT": "20s"},
}

def get_variables(umgebung="dev"):
    werte = dict(GEMEINSAM)
    werte.update(UMGEBUNGEN[umgebung])
    return werte
```

```text tipp
`Should Start With    ${BENUTZER}[name]    qa-` gehört in den Test `Testbenutzer vorhanden`.
```

```python check
t = test("Testbenutzer vorhanden")
pruefe(benutzt(t, "Should Start With"), "Prüfe im Test „Testbenutzer vorhanden“ mit Should Start With.")
pruefe(all(x["status"] == "PASS" for x in tests), f"Alle Tests sollen grün sein: {[x['message'] for x in tests if x['status'] != 'PASS']}")
pruefe("qa-" in code.split("Testbenutzer vorhanden")[1], "Prüfe, dass der Name mit qa- beginnt.")
```

```robot loesung
*** Settings ***
Library      Collections
Variables    umgebung.py    qa

*** Variables ***
@{BEKANNT}    dev    qa

*** Test Cases ***
Adresse passt zur Umgebung
    Should Start With    ${BASIS_URL}    https://
    Should Contain    ${BASIS_URL}    ${UMGEBUNG}
    Log To Console    ${UMGEBUNG}: ${BASIS_URL}

Login-Seite
    VAR    ${login}    ${BASIS_URL}/login
    Should End With    ${login}    /login
    Log To Console    ${login}

Zeitlimit ist gesetzt
    Should End With    ${TIMEOUT}    s
    Log To Console    Zeitlimit ${TIMEOUT}

Testbenutzer vorhanden
    Dictionary Should Contain Key    ${BENUTZER}    name
    Should Be Equal    ${BENUTZER}[rolle]    tester
    Should Start With    ${BENUTZER}[name]    qa-
    Log To Console    Benutzer ${BENUTZER}[name]
```

```robot falsch
*** Settings ***
Library      Collections
Variables    umgebung.py    qa

*** Variables ***
@{BEKANNT}    dev    qa

*** Test Cases ***
Adresse passt zur Umgebung
    Should Start With    ${BASIS_URL}    https://
    Should Contain    ${BASIS_URL}    ${UMGEBUNG}
    Log To Console    ${UMGEBUNG}: ${BASIS_URL}

Login-Seite
    VAR    ${login}    ${BASIS_URL}/login
    Should End With    ${login}    /login
    Log To Console    ${login}

Zeitlimit ist gesetzt
    Should End With    ${TIMEOUT}    s
    Log To Console    Zeitlimit ${TIMEOUT}

Testbenutzer vorhanden
    Dictionary Should Contain Key    ${BENUTZER}    name
    Should Be Equal    ${BENUTZER}[rolle]    tester
    Should Start With    ${BENUTZER}[name]    admin-
    Log To Console    Benutzer ${BENUTZER}[name]
```

```markdown merksatz
Neue Prüfungen gehören in den Test, zu dem sie inhaltlich passen. So bleibt jeder Test bei einer Frage.
```

## Ein Test für die Umgebung {id=ein-test-fuer-die-umgebung typ=schreiben sprache=robot}

**Aufgabe:** Ergänze die Suite um den Test `Umgebung ist bekannt`. Er prüft mit `List Should Contain Value`, dass `${UMGEBUNG}` in der Liste `${BEKANNT}` steht, und setzt die Meldung `Umgebung qa` (mit `${UMGEBUNG}`).

```robot start-einstieg
*** Settings ***
Library      Collections
Variables    umgebung.py    qa

*** Variables ***
@{BEKANNT}    dev    qa

*** Test Cases ***
Adresse passt zur Umgebung
    Should Start With    ${BASIS_URL}    https://
    Should Contain    ${BASIS_URL}    ${UMGEBUNG}
    Log To Console    ${UMGEBUNG}: ${BASIS_URL}

Login-Seite
    VAR    ${login}    ${BASIS_URL}/login
    Should End With    ${login}    /login
    Log To Console    ${login}

Zeitlimit ist gesetzt
    Should End With    ${TIMEOUT}    s
    Log To Console    Zeitlimit ${TIMEOUT}

Testbenutzer vorhanden
    Dictionary Should Contain Key    ${BENUTZER}    name
    Should Be Equal    ${BENUTZER}[rolle]    tester
    Log To Console    Benutzer ${BENUTZER}[name]

Umgebung ist bekannt
    List Should Contain Value    ${BEKANNT}    ___
    Set Test Message    Umgebung ___
```

```robot start
*** Settings ***
Library      Collections
Variables    umgebung.py    qa

*** Variables ***
@{BEKANNT}    dev    qa

*** Test Cases ***
Adresse passt zur Umgebung
    Should Start With    ${BASIS_URL}    https://
    Should Contain    ${BASIS_URL}    ${UMGEBUNG}
    Log To Console    ${UMGEBUNG}: ${BASIS_URL}

Login-Seite
    VAR    ${login}    ${BASIS_URL}/login
    Should End With    ${login}    /login
    Log To Console    ${login}

Zeitlimit ist gesetzt
    Should End With    ${TIMEOUT}    s
    Log To Console    Zeitlimit ${TIMEOUT}

Testbenutzer vorhanden
    Dictionary Should Contain Key    ${BENUTZER}    name
    Should Be Equal    ${BENUTZER}[rolle]    tester
    Log To Console    Benutzer ${BENUTZER}[name]

Umgebung ist bekannt
    # List Should Contain Value und Set Test Message
```

```robot start-sicher
*** Settings ***
Library      Collections
Variables    umgebung.py    qa

*** Variables ***
@{BEKANNT}    dev    qa

*** Test Cases ***
Adresse passt zur Umgebung
    Should Start With    ${BASIS_URL}    https://
    Should Contain    ${BASIS_URL}    ${UMGEBUNG}
    Log To Console    ${UMGEBUNG}: ${BASIS_URL}

Login-Seite
    VAR    ${login}    ${BASIS_URL}/login
    Should End With    ${login}    /login
    Log To Console    ${login}

Zeitlimit ist gesetzt
    Should End With    ${TIMEOUT}    s
    Log To Console    Zeitlimit ${TIMEOUT}
```

```python beilage umgebung.py
GEMEINSAM = {"TIMEOUT": "10s", "BENUTZER": {"name": "qa-bot", "rolle": "tester"}}
UMGEBUNGEN = {
    "dev": {"UMGEBUNG": "dev", "BASIS_URL": "https://dev.example.test"},
    "qa": {"UMGEBUNG": "qa", "BASIS_URL": "https://qa.example.test", "TIMEOUT": "20s"},
}

def get_variables(umgebung="dev"):
    werte = dict(GEMEINSAM)
    werte.update(UMGEBUNGEN[umgebung])
    return werte
```

```text tipp
Die Liste übergibst du als ein Argument: `${BEKANNT}`, nicht `@{BEKANNT}`.
```

```text tipp
`Set Test Message    Umgebung ${UMGEBUNG}` setzt die Meldung mit dem Wert aus der Variablendatei.
```

```python check
t = test("Umgebung ist bekannt")
pruefe(t is not None, f"Es gibt noch keinen Test „Umgebung ist bekannt“. Gefunden: {[x['name'] for x in tests]}")
pruefe(benutzt(t, "List Should Contain Value"), "Prüfe mit List Should Contain Value.")
pruefe(t["status"] == "PASS", f"Dein Test ist rot: {t['message']}")
pruefe(t["message"] == "Umgebung qa", f"Die Meldung soll „Umgebung qa“ sein, sie ist „{t['message']}“.")
meldung = [z for z in code.split("Umgebung ist bekannt")[1].splitlines() if "Set Test Message" in z]
pruefe(meldung and "${UMGEBUNG}" in meldung[0], "Setze die Meldung mit ${UMGEBUNG}, nicht mit dem festen Text qa.")
```

```robot loesung
*** Settings ***
Library      Collections
Variables    umgebung.py    qa

*** Variables ***
@{BEKANNT}    dev    qa

*** Test Cases ***
Adresse passt zur Umgebung
    Should Start With    ${BASIS_URL}    https://
    Should Contain    ${BASIS_URL}    ${UMGEBUNG}
    Log To Console    ${UMGEBUNG}: ${BASIS_URL}

Login-Seite
    VAR    ${login}    ${BASIS_URL}/login
    Should End With    ${login}    /login
    Log To Console    ${login}

Zeitlimit ist gesetzt
    Should End With    ${TIMEOUT}    s
    Log To Console    Zeitlimit ${TIMEOUT}

Testbenutzer vorhanden
    Dictionary Should Contain Key    ${BENUTZER}    name
    Should Be Equal    ${BENUTZER}[rolle]    tester
    Log To Console    Benutzer ${BENUTZER}[name]

Umgebung ist bekannt
    List Should Contain Value    ${BEKANNT}    ${UMGEBUNG}
    Set Test Message    Umgebung ${UMGEBUNG}
```

```robot richtig
*** Settings ***
Library      Collections
Variables    umgebung.py    qa

*** Variables ***
@{BEKANNT}    dev    qa

*** Test Cases ***
Adresse passt zur Umgebung
    Should Start With    ${BASIS_URL}    https://
    Should Contain    ${BASIS_URL}    ${UMGEBUNG}
    Log To Console    ${UMGEBUNG}: ${BASIS_URL}

Login-Seite
    VAR    ${login}    ${BASIS_URL}/login
    Should End With    ${login}    /login
    Log To Console    ${login}

Zeitlimit ist gesetzt
    Should End With    ${TIMEOUT}    s
    Log To Console    Zeitlimit ${TIMEOUT}

Testbenutzer vorhanden
    Dictionary Should Contain Key    ${BENUTZER}    name
    Should Be Equal    ${BENUTZER}[rolle]    tester
    Log To Console    Benutzer ${BENUTZER}[name]

Umgebung ist bekannt
    Should Contain    ${BEKANNT}    ${UMGEBUNG}
    List Should Contain Value    ${BEKANNT}    ${UMGEBUNG}
    Set Test Message    Umgebung ${UMGEBUNG}
```

```robot falsch
*** Settings ***
Library      Collections
Variables    umgebung.py    qa

*** Variables ***
@{BEKANNT}    dev    qa

*** Test Cases ***
Adresse passt zur Umgebung
    Should Start With    ${BASIS_URL}    https://
    Should Contain    ${BASIS_URL}    ${UMGEBUNG}
    Log To Console    ${UMGEBUNG}: ${BASIS_URL}

Login-Seite
    VAR    ${login}    ${BASIS_URL}/login
    Should End With    ${login}    /login
    Log To Console    ${login}

Zeitlimit ist gesetzt
    Should End With    ${TIMEOUT}    s
    Log To Console    Zeitlimit ${TIMEOUT}

Testbenutzer vorhanden
    Dictionary Should Contain Key    ${BENUTZER}    name
    Should Be Equal    ${BENUTZER}[rolle]    tester
    Log To Console    Benutzer ${BENUTZER}[name]

Umgebung ist bekannt
    List Should Contain Value    ${BEKANNT}    ${UMGEBUNG}
    Set Test Message    Umgebung qa
```

```robot falsch
*** Settings ***
Library      Collections
Variables    umgebung.py    qa

*** Variables ***
@{BEKANNT}    dev    qa

*** Test Cases ***
Adresse passt zur Umgebung
    Should Start With    ${BASIS_URL}    https://
    Should Contain    ${BASIS_URL}    ${UMGEBUNG}
    Log To Console    ${UMGEBUNG}: ${BASIS_URL}

Login-Seite
    VAR    ${login}    ${BASIS_URL}/login
    Should End With    ${login}    /login
    Log To Console    ${login}

Zeitlimit ist gesetzt
    Should End With    ${TIMEOUT}    s
    Log To Console    Zeitlimit ${TIMEOUT}

Testbenutzer vorhanden
    Dictionary Should Contain Key    ${BENUTZER}    name
    Should Be Equal    ${BENUTZER}[rolle]    tester
    Log To Console    Benutzer ${BENUTZER}[name]

Umgebung ist bekannt
    List Should Contain Value    ${BEKANNT}    prod
    Set Test Message    Umgebung ${UMGEBUNG}
```

```markdown merksatz
Tests lesen Werte aus Variablen statt sie fest zu schreiben. Läuft die Suite gegen eine andere Umgebung, stimmen sie trotzdem.
```

## Herausforderung: eine neue Umgebung {id=herausforderung-neue-umgebung typ=schreiben sprache=robot datei=umgebung.py niveau=sicher}

Das Team bekommt eine Stage-Umgebung. Der Befehl startet die Tests schon mit `stage`.

**Aufgabe:** Ergänze `umgebung.py` um die Umgebung `stage` mit `UMGEBUNG` = `stage`, `BASIS_URL` = `https://stage.example.test` und `TIMEOUT` = `30s`. Der Benutzer kommt weiter aus `GEMEINSAM`.

```python start
GEMEINSAM = {"TIMEOUT": "10s", "BENUTZER": {"name": "qa-bot", "rolle": "tester"}}
UMGEBUNGEN = {
    "dev": {"UMGEBUNG": "dev", "BASIS_URL": "https://dev.example.test"},
    "qa": {"UMGEBUNG": "qa", "BASIS_URL": "https://qa.example.test", "TIMEOUT": "20s"},
}

def get_variables(umgebung="dev"):
    werte = dict(GEMEINSAM)
    werte.update(UMGEBUNGEN[umgebung])
    return werte
```

```robot beilage tests.robot
*** Test Cases ***
Gegen Stage
    Should Be Equal    ${UMGEBUNG}    stage
    Should Be Equal    ${BASIS_URL}    https://stage.example.test
    Should Be Equal    ${TIMEOUT}    30s
    Should Be Equal    ${BENUTZER}[rolle]    tester
```

```text befehl
robot --variablefile umgebung.py:stage tests.robot
```

```text tipp
Ein neuer Eintrag in `UMGEBUNGEN` mit dem Schlüssel `"stage"` reicht. `get_variables` bleibt, wie sie ist.
```

```python check
t = test("Gegen Stage")
pruefe(t is not None and t["status"] == "PASS", f"Der Test ist noch rot: {t['message'] if t else ''}")
ns = {}
exec(code, ns)
pruefe(ns["get_variables"]("qa")["BASIS_URL"] == "https://qa.example.test", "qa soll bleiben, wie es war.")
```

```python loesung
GEMEINSAM = {"TIMEOUT": "10s", "BENUTZER": {"name": "qa-bot", "rolle": "tester"}}
UMGEBUNGEN = {
    "dev": {"UMGEBUNG": "dev", "BASIS_URL": "https://dev.example.test"},
    "qa": {"UMGEBUNG": "qa", "BASIS_URL": "https://qa.example.test", "TIMEOUT": "20s"},
    "stage": {"UMGEBUNG": "stage", "BASIS_URL": "https://stage.example.test", "TIMEOUT": "30s"},
}

def get_variables(umgebung="dev"):
    werte = dict(GEMEINSAM)
    werte.update(UMGEBUNGEN[umgebung])
    return werte
```

```python richtig
GEMEINSAM = {"TIMEOUT": "10s", "BENUTZER": {"name": "qa-bot", "rolle": "tester"}}
UMGEBUNGEN = {
    "dev": {"UMGEBUNG": "dev", "BASIS_URL": "https://dev.example.test"},
    "qa": {"UMGEBUNG": "qa", "BASIS_URL": "https://qa.example.test", "TIMEOUT": "20s"},
}

def get_variables(umgebung="dev"):
    werte = dict(GEMEINSAM)
    werte.update(UMGEBUNGEN[umgebung])
    return werte

UMGEBUNGEN["stage"] = {"UMGEBUNG": "stage", "BASIS_URL": "https://stage.example.test", "TIMEOUT": "30s"}
```

```python falsch
GEMEINSAM = {"TIMEOUT": "10s", "BENUTZER": {"name": "qa-bot", "rolle": "tester"}}
UMGEBUNGEN = {
    "dev": {"UMGEBUNG": "dev", "BASIS_URL": "https://dev.example.test"},
    "qa": {"UMGEBUNG": "qa", "BASIS_URL": "https://qa.example.test", "TIMEOUT": "20s"},
    "stage": {"UMGEBUNG": "stage", "BASIS_URL": "https://stage.example.test", "TIMEOUT": 30},
}

def get_variables(umgebung="dev"):
    werte = dict(GEMEINSAM)
    werte.update(UMGEBUNGEN[umgebung])
    return werte
```

```markdown merksatz
Eine neue Umgebung ist ein neuer Eintrag in der Variablendatei. Die Tests bleiben unverändert.
```

## Wiederholung {typ=karten}

```robot karte
*** Variables ***
@{BEKANNT}    dev    qa

*** Test Cases ***
Liste
    Log To Console    ${BEKANNT}[-1]
```

```robot karte
*** Variables ***
&{BENUTZER}    name=qa-bot    rolle=tester

*** Test Cases ***
Benutzer
    Log To Console    ${BENUTZER}[name] ist ${BENUTZER}[rolle]
```
