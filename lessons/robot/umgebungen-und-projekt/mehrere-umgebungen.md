---
titel: Mehrere Umgebungen
dauer_min: 35
version: 3
fuehrt_ein: [rf-umgebungen]
ziele:
  - Werte pro Umgebung in einer Variablendatei in Python ablegen
  - Die Umgebung unter *** Settings *** oder mit --variablefile auswählen
  - Erklären, welcher Wert gewinnt, wenn er an mehreren Stellen steht
---

## Eine Datei für alle Umgebungen {id=eine-datei-fuer-alle-umgebungen typ=info}

Dieselben Tests sollen gegen DEV und QA laufen. Was sich unterscheidet, sind Adressen, Zeitlimits und Zugangsdaten. Das gehört nicht in die Tests, sondern in eine **Variablendatei**. Eine Python-Datei mit einer Funktion `get_variables` reicht, und Python kennst du aus den Python-Blöcken:

```python
# umgebung.py
GEMEINSAM = {"BROWSER": "chromium", "TIMEOUT": "10s"}
UMGEBUNGEN = {
    "dev": {"BASIS_URL": "https://dev.example.test"},
    "qa": {"BASIS_URL": "https://qa.example.test", "TIMEOUT": "20s"},
}

def get_variables(umgebung="dev"):
    werte = GEMEINSAM.copy()
    werte.update(UMGEBUNGEN[umgebung])
    return werte
```

`GEMEINSAM.copy()` ist eine Kopie der gemeinsamen Werte. `.update(…)` trägt die Werte der Umgebung dazu ein und überschreibt, was schon da ist.

Robot Framework ruft `get_variables` auf, und jeder Schlüssel des Dictionarys wird eine Variable: `${BASIS_URL}`, `${TIMEOUT}`, `${BROWSER}`. Die Umgebung wählst du an einer von zwei Stellen:

- in der Testdatei: `Variables    umgebung.py    qa` unter `*** Settings ***`
- beim Start: `robot --variablefile umgebung.py:qa tests.robot`, hinter dem Doppelpunkt das Argument für `get_variables`

Einzelne Werte überschreibst du zusätzlich mit `--variable TIMEOUT:30s`. In der App liegt die Variablendatei unter dem Editor neben `tests.robot`.

```markdown hintergrund
Ohne `get_variables` wird jede Variable der Python-Datei in Großbuchstaben eine Robot-Variable: `BASIS_URL = "https://qa.example.test"` ergibt `${BASIS_URL}`. Eine Variablendatei darf auch JSON sein: `--variablefile qa.json`.

Passwörter gehören in keine Datei im Repository. Sie kommen aus Umgebungsvariablen, die die Pipeline als geheime Variable setzt: `%{TESTPASS}` liest die Umgebungsvariable `TESTPASS`. Seit Robot Framework 7.4 gibt es dafür den Typ `Secret`: `${PASSWORT: Secret}    %{TESTPASS}`. `Log` schreibt dann nur `<secret>` ins Log. Das übst du auf deinem Rechner in der Etappe „Lokal und im Team“.
```

## Was zeigt die Konsole? {id=was-zeigt-die-konsole typ=vorhersage sprache=robot}

Neben `tests.robot` liegt die Variablendatei `umgebung.py`.

```robot code
*** Settings ***
Variables    umgebung.py    qa

*** Test Cases ***
Umgebung zeigen
    Log To Console    ${BASIS_URL}
    Log To Console    ${TIMEOUT} ${BROWSER}
```

```python beilage umgebung.py
GEMEINSAM = {"BROWSER": "chromium", "TIMEOUT": "10s"}
UMGEBUNGEN = {
    "dev": {"BASIS_URL": "https://dev.example.test"},
    "qa": {"BASIS_URL": "https://qa.example.test", "TIMEOUT": "20s"},
}

def get_variables(umgebung="dev"):
    werte = GEMEINSAM.copy()
    werte.update(UMGEBUNGEN[umgebung])
    return werte
```

```text denkfehler
https://qa.example.test
10s chromium
---
Für `qa` überschreibt `update` den gemeinsamen `TIMEOUT` mit `20s`.
```

```text denkfehler
https://dev.example.test
10s chromium
---
Das Argument `qa` hinter dem Dateinamen landet in `umgebung`. Der Standardwert `dev` gilt nur ohne Argument.
```

```text tipp
Öffne die Beilage `umgebung.py`. Das Argument `qa` hinter dem Dateinamen wählt die Umgebung.
```

```text tipp
Was für `qa` eigens festgelegt ist, überschreibt den gemeinsamen Wert.
```

```markdown erklaerung
`get_variables("qa")` startet mit den gemeinsamen Werten und überschreibt sie mit denen von `qa`: `BASIS_URL` ist `https://qa.example.test`, `TIMEOUT` ist `20s`, `BROWSER` bleibt `chromium`.
```

## Welcher Wert gewinnt? {id=welcher-wert-gewinnt typ=frage}

Die Variablendatei aus Schritt 1:

```python
# umgebung.py
GEMEINSAM = {"BROWSER": "chromium", "TIMEOUT": "10s"}
UMGEBUNGEN = {
    "dev": {"BASIS_URL": "https://dev.example.test"},
    "qa": {
        "BASIS_URL": "https://qa.example.test",
        "TIMEOUT": "20s",
    },
}

def get_variables(umgebung="dev"):
    werte = GEMEINSAM.copy()
    werte.update(UMGEBUNGEN[umgebung])
    return werte
```

Damit startet jemand:

```text
robot --variablefile umgebung.py:qa --variable TIMEOUT:30s tests.robot
```

Welchen Wert hat `${TIMEOUT}`?

```text wahl-richtig
`30s`
```

```text wahl
`20s`
---
Das wäre der Wert aus der Datei für `qa`. `--variable` überschreibt ihn.
```

```text wahl
`10s`
---
`10s` ist der gemeinsame Wert, den schon `qa` mit `20s` überschreibt. Und darüber steht noch `--variable`.
```

```markdown erklaerung
Eine einzelne Variable von der Kommandozeile gewinnt gegen die Variablendatei, und die gewinnt gegen den Abschnitt `*** Variables ***`. So setzt du für einen Lauf schnell einen anderen Wert, ohne eine Datei zu ändern.
```

## Wo steht das Argument? {id=wo-steht-das-argument typ=frage niveau=einstieg,basis}

Welche Zeile wählt in der Testdatei die Umgebung `qa`?

```text wahl-richtig
`Variables    umgebung.py    qa`
```

```text wahl
`Variables    umgebung.py:qa`
---
Den Doppelpunkt schreibt man nur auf der Kommandozeile bei `--variablefile`. In der Datei ist das Argument ein eigener Wert, getrennt durch Leerzeichen.
```

```text wahl
`Resource    umgebung.py    qa`
---
`Resource` bindet Keyword-Dateien ein. Variablendateien bindet `Variables` ein.
```

```markdown erklaerung
Unter `*** Settings ***` stehen Datei und Argument nebeneinander, getrennt durch mindestens zwei Leerzeichen.
```

```robot probe
*** Settings ***
{wahl}

*** Test Cases ***
Probe
    Should Be Equal    ${BASIS_URL}    https://qa.example.test
```

```python beilage umgebung.py
UMGEBUNGEN = {"dev": {"BASIS_URL": "https://dev.example.test"}, "qa": {"BASIS_URL": "https://qa.example.test"}}

def get_variables(umgebung="dev"):
    return dict(UMGEBUNGEN[umgebung])
```

## Die Umgebung wählen {id=die-umgebung-waehlen typ=luecke sprache=robot}

**Aufgabe:** Der Test soll gegen QA laufen. Ersetze die Lücke so, dass die Variablendatei die Werte für `qa` liefert.

```robot start
*** Settings ***
Variables    umgebung.py    ___

*** Test Cases ***
Gegen QA
    Should Be Equal    ${BASIS_URL}    https://qa.example.test
```

```python beilage umgebung.py
UMGEBUNGEN = {
    "dev": {"BASIS_URL": "https://dev.example.test"},
    "qa": {"BASIS_URL": "https://qa.example.test"},
}

def get_variables(umgebung="dev"):
    return UMGEBUNGEN[umgebung]
```

```text tipp
Das Argument hinter dem Dateinamen landet in `get_variables(umgebung)`. Die Schlüssel in `UMGEBUNGEN` sind `dev` und `qa`.
```

```python check
t = test("Gegen QA")
pruefe(t is not None and t["status"] == "PASS", f"Der Test ist noch rot: {t['message'] if t else ''}")
```

```robot loesung
*** Settings ***
Variables    umgebung.py    qa

*** Test Cases ***
Gegen QA
    Should Be Equal    ${BASIS_URL}    https://qa.example.test
```

```robot falsch
*** Settings ***
Variables    umgebung.py    QA

*** Test Cases ***
Gegen QA
    Should Be Equal    ${BASIS_URL}    https://qa.example.test
```

```markdown merksatz
Das Argument hinter der Variablendatei geht an `get_variables`. Es muss genau einem Schlüssel entsprechen, auch in Groß- und Kleinschreibung.
```

## Umgebung beim Start wechseln {id=umgebung-beim-start-wechseln typ=aendern sprache=robot}

Der Test erwartet QA. Der Befehl lädt die Variablendatei aber für DEV.

**Aufgabe:** Ändere den **Befehl**, sodass die Werte für `qa` geladen werden. Die Testdatei bleibt.

```robot start
*** Test Cases ***
Gegen QA
    Should Be Equal    ${BASIS_URL}    https://qa.example.test
    Log To Console    Teste ${BASIS_URL}
```

```python beilage umgebung.py
UMGEBUNGEN = {
    "dev": {"BASIS_URL": "https://dev.example.test"},
    "qa": {"BASIS_URL": "https://qa.example.test"},
}

def get_variables(umgebung="dev"):
    return UMGEBUNGEN[umgebung]
```

```text befehl
robot --variablefile umgebung.py:dev tests.robot
```

```text befehl-loesung
robot --variablefile umgebung.py:qa tests.robot
```

```text tipp
Hinter dem Doppelpunkt steht das Argument für `get_variables`.
```

```python check
pruefe("Variables" not in code, "Lass die Testdatei, wie sie ist, und wähle die Umgebung im Befehl.")
pruefe("umgebung.py:qa" in befehl, "Wähle im Befehl die Umgebung qa: --variablefile umgebung.py:qa")
t = test("Gegen QA")
pruefe(t["status"] == "PASS", f"Der Test ist noch rot: {t['message']}")
pruefe(not ungeprueft(), f"Diese Tests prüfen nichts mehr: {ungeprueft()}. Lass die Prüfungen stehen (Should …, Get … mit ==, Wait For …).")
```

```robot loesung
*** Test Cases ***
Gegen QA
    Should Be Equal    ${BASIS_URL}    https://qa.example.test
    Log To Console    Teste ${BASIS_URL}
```

```robot falsch
*** Settings ***
Variables    umgebung.py    qa

*** Test Cases ***
Gegen QA
    Should Be Equal    ${BASIS_URL}    https://qa.example.test
    Log To Console    Teste ${BASIS_URL}
```

```markdown merksatz
`robot --variablefile umgebung.py:qa tests.robot` wählt die Umgebung beim Start. Dieselbe Testdatei läuft so gegen jede Umgebung.
```

## Fehler finden: die Umgebung fehlt {id=fehler-finden-umgebung-fehlt typ=bug sprache=robot datei=umgebung.py}

Diesmal steht die **Variablendatei** im Editor, die Testdatei liegt daneben. Der Lauf meldet `Variable '${BASIS_URL}' not found.` und darunter, dass `umgebung.py` mit `KeyError: 'qa'` scheitert.

**Aufgabe:** Korrigiere `umgebung.py`, sodass der Test gegen QA grün wird.

```python start
UMGEBUNGEN = {
    "dev": {"BASIS_URL": "https://dev.example.test"},
    "QA": {"BASIS_URL": "https://qa.example.test"},
}

def get_variables(umgebung="dev"):
    return UMGEBUNGEN[umgebung]
```

```robot beilage tests.robot
*** Settings ***
Variables    umgebung.py    qa

*** Test Cases ***
Gegen QA
    Should Be Equal    ${BASIS_URL}    https://qa.example.test
```

```text tipp
`KeyError: 'qa'` heißt: Im Dictionary gibt es den Schlüssel `qa` nicht. Vergleiche Groß- und Kleinschreibung.
```

```python check
t = test("Gegen QA")
pruefe(t is not None and t["status"] == "PASS", f"Der Test ist noch rot: {t['message'] if t else ''}")
pruefe("get_variables" in code, "Die Funktion get_variables bleibt.")
```

```python loesung
UMGEBUNGEN = {
    "dev": {"BASIS_URL": "https://dev.example.test"},
    "qa": {"BASIS_URL": "https://qa.example.test"},
}

def get_variables(umgebung="dev"):
    return UMGEBUNGEN[umgebung]
```

```python richtig
UMGEBUNGEN = {
    "dev": {"BASIS_URL": "https://dev.example.test"},
    "QA": {"BASIS_URL": "https://qa.example.test"},
    "qa": {"BASIS_URL": "https://qa.example.test"},
}

def get_variables(umgebung="dev"):
    return UMGEBUNGEN[umgebung]
```

```python falsch
UMGEBUNGEN = {
    "dev": {"BASIS_URL": "https://dev.example.test"},
    "qa": {"BASIS_URL": "https://dev.example.test"},
}

def get_variables(umgebung="dev"):
    return UMGEBUNGEN[umgebung]
```

```markdown merksatz
Eine Variablendatei ist normales Python. Scheitert sie, steht die Python-Meldung unter den Fehlern des Laufs, etwa `KeyError: 'qa'`.
```

## Eine Variablendatei schreiben {id=eine-variablendatei-schreiben typ=schreiben sprache=robot datei=umgebung.py}

Auf DEV heißt der Testkunde `anna`, auf QA `ben`. Die Testdatei daneben lädt `umgebung.py` für `qa` und meldet den passenden Kunden an.

**Aufgabe:** Schreib `umgebung.py` mit der Funktion `get_variables(umgebung="dev")`. Sie liefert:

- für `dev`: `KUNDE` = `anna` und `TIMEOUT` = `2s`
- für `qa`: `KUNDE` = `ben` und `TIMEOUT` = `3s`

```python start-einstieg
UMGEBUNGEN = {
    "dev": {"KUNDE": "anna", "TIMEOUT": "2s"},
    "qa": {"KUNDE": ___, "TIMEOUT": "3s"},
}

def get_variables(umgebung="dev"):
    return UMGEBUNGEN[___]
```

```python start
UMGEBUNGEN = {
    "dev": {"KUNDE": "anna", "TIMEOUT": "2s"},
}

# def get_variables(umgebung="dev"):
```

```python start-sicher
# Variablendatei: get_variables(umgebung="dev")
```

```robot beilage tests.robot
*** Settings ***
Library      Uebungsbrowser
Variables    umgebung.py    qa

*** Test Cases ***
Testkunde meldet sich an
    Set Browser Timeout    ${TIMEOUT}
    New Page     konto.html
    Fill Text    id=benutzer    ${KUNDE}
    Fill Text    id=passwort    geheim
    Click        id=anmelden
    Get Text     id=gruss    ==    Hallo ben
```

```robot beilage konto.html
<html><head><title>Shop - Konto</title></head><body>
<h1>Dein Konto</h1>
<form>
  <label for="benutzer">Benutzer</label>
  <input id="benutzer">
  <label for="passwort">Passwort</label>
  <input id="passwort" type="password">
  <button id="anmelden" type="submit">Anmelden</button>
</form>
<p id="gruss" data-erscheint-nach="id=anmelden" data-nur-wenn="benutzer=*; passwort=geheim">Hallo {benutzer}</p>
<p id="punkte" data-erscheint-nach="id=anmelden" data-nur-wenn="benutzer=*; passwort=geheim">120 Punkte</p>
<p id="fehler" data-erscheint-nach="id=anmelden" data-nur-wenn="passwort!=geheim">Passwort ist falsch</p>
</body></html>
```

```text tipp
Ein Dictionary pro Umgebung, alle in einem Dictionary `UMGEBUNGEN`. `get_variables` gibt den passenden Eintrag zurück.
```

```text tipp
Hier schreibst du Python: Texte stehen in Anführungszeichen, `"ben"` und `"3s"`. In der Robot-Datei stehen sie ohne.
```

```python check
t = test("Testkunde meldet sich an")
pruefe(t is not None and t["status"] == "PASS", f"Der Test ist noch rot: {t['message'] if t else ''}")
ns = {}
exec(code, ns)
pruefe("get_variables" in ns, "Es fehlt die Funktion get_variables.")
dev = ns["get_variables"]()
pruefe(dev == {"KUNDE": "anna", "TIMEOUT": "2s"}, f"Ohne Argument soll get_variables die Werte für dev liefern, sie liefert {dev}.")
```

```python loesung
UMGEBUNGEN = {
    "dev": {"KUNDE": "anna", "TIMEOUT": "2s"},
    "qa": {"KUNDE": "ben", "TIMEOUT": "3s"},
}

def get_variables(umgebung="dev"):
    return UMGEBUNGEN[umgebung]
```

```python richtig
def get_variables(umgebung="dev"):
    if umgebung == "qa":
        return {"KUNDE": "ben", "TIMEOUT": "3s"}
    return {"KUNDE": "anna", "TIMEOUT": "2s"}
```

```python falsch
UMGEBUNGEN = {
    "dev": {"KUNDE": "anna", "TIMEOUT": "2s"},
    "qa": {"KUNDE": "ben", "TIMEOUT": "3s"},
}

def get_variables(umgebung="qa"):
    return UMGEBUNGEN[umgebung]
```

```python falsch
UMGEBUNGEN = {
    "dev": {"KUNDE": "anna", "TIMEOUT": "2s"},
    "qa": {"KUNDE": "anna", "TIMEOUT": "3s"},
}

def get_variables(umgebung="dev"):
    return UMGEBUNGEN[umgebung]
```

```markdown merksatz
`get_variables` gibt ein Dictionary zurück, jeder Schlüssel wird eine Robot-Variable. Das Argument hinter der Datei wählt die Umgebung.
```

## Herausforderung: gemeinsame Werte {id=herausforderung-gemeinsame-werte typ=schreiben sprache=robot datei=umgebung.py niveau=sicher}

Der Browser ist überall `chromium`, das Zeitlimit meist `10s`. Nur QA braucht `20s`. Doppelt pflegen will das niemand.

**Aufgabe:** Schreib `umgebung.py` mit `GEMEINSAM` (`BROWSER` = `chromium`, `TIMEOUT` = `10s`) und `get_variables(umgebung="dev")`, die die gemeinsamen Werte mit denen der Umgebung ergänzt und überschreibt.

- `dev` hat `BASIS_URL` = `https://dev.example.test`, `qa` hat `BASIS_URL` = `https://qa.example.test` und `TIMEOUT` = `20s`.

```python start
# GEMEINSAM, UMGEBUNGEN und get_variables(umgebung="dev")
```

```robot beilage tests.robot
*** Settings ***
Variables    umgebung.py    qa

*** Test Cases ***
Gegen QA
    Should Be Equal    ${BASIS_URL}    https://qa.example.test
    Should Be Equal    ${TIMEOUT}    20s
    Should Be Equal    ${BROWSER}    chromium
```

```text tipp
`werte = GEMEINSAM.copy()` kopiert, `werte.update(...)` ergänzt und überschreibt.
```

```python check
t = test("Gegen QA")
pruefe(t is not None and t["status"] == "PASS", f"Der Test ist noch rot: {t['message'] if t else ''}")
ns = {}
exec(code, ns)
pruefe("GEMEINSAM" in ns, "Lege die gemeinsamen Werte in GEMEINSAM ab.")
dev = ns["get_variables"]()
pruefe(dev.get("TIMEOUT") == "10s" and dev.get("BROWSER") == "chromium", f"Für dev sollen die gemeinsamen Werte gelten, get_variables() liefert {dev}.")
pruefe(ns["GEMEINSAM"] == {"BROWSER": "chromium", "TIMEOUT": "10s"}, f"GEMEINSAM soll unverändert bleiben, ist aber {ns['GEMEINSAM']}. Kopiere es mit dict(...), bevor du ergänzt.")
```

```python loesung
GEMEINSAM = {"BROWSER": "chromium", "TIMEOUT": "10s"}
UMGEBUNGEN = {
    "dev": {"BASIS_URL": "https://dev.example.test"},
    "qa": {"BASIS_URL": "https://qa.example.test", "TIMEOUT": "20s"},
}

def get_variables(umgebung="dev"):
    werte = GEMEINSAM.copy()
    werte.update(UMGEBUNGEN[umgebung])
    return werte
```

```python richtig
GEMEINSAM = {"BROWSER": "chromium", "TIMEOUT": "10s"}
UMGEBUNGEN = {
    "dev": {"BASIS_URL": "https://dev.example.test"},
    "qa": {"BASIS_URL": "https://qa.example.test", "TIMEOUT": "20s"},
}

def get_variables(umgebung="dev"):
    return {**GEMEINSAM, **UMGEBUNGEN[umgebung]}
```

```python falsch
GEMEINSAM = {"BROWSER": "chromium", "TIMEOUT": "10s"}
UMGEBUNGEN = {
    "dev": {"BASIS_URL": "https://dev.example.test"},
    "qa": {"BASIS_URL": "https://qa.example.test", "TIMEOUT": "20s"},
}

def get_variables(umgebung="dev"):
    werte = GEMEINSAM
    werte.update(UMGEBUNGEN[umgebung])
    return werte
```

```markdown merksatz
Gemeinsame Werte stehen einmal, jede Umgebung trägt nur, was abweicht. `dict(...)` kopiert, damit das Original unverändert bleibt.
```

## Wiederholung {typ=karten}

```robot karte
*** Variables ***
${TIMEOUT}    10s

*** Test Cases ***
Zeitlimit
    Log To Console    Warte ${TIMEOUT}
```

```robot karte
*** Variables ***
&{QA}    url=https://qa.example.test    timeout=20s

*** Test Cases ***
Umgebung
    Log To Console    ${QA}[timeout]
```

## Einstufung: Umgebung laden {id=einstufung-umgebung-laden typ=luecke sprache=robot zweck=einstufung}

**Aufgabe:** Der Test soll die Werte für `qa` aus `umgebung.py` laden. Ersetze die Lücke.

```robot start
*** Settings ***
___    umgebung.py    qa

*** Test Cases ***
Gegen QA
    Should Be Equal    ${BASIS_URL}    https://qa.example.test
```

```python beilage umgebung.py
def get_variables(umgebung="dev"):
    return {"BASIS_URL": f"https://{umgebung}.example.test"}
```

```python check
t = test("Gegen QA")
pruefe(t is not None and t["status"] == "PASS", f"Der Test ist noch rot: {t['message'] if t else ''}")
```

```robot loesung
*** Settings ***
Variables    umgebung.py    qa

*** Test Cases ***
Gegen QA
    Should Be Equal    ${BASIS_URL}    https://qa.example.test
```

```robot falsch
*** Settings ***
Resource    umgebung.py    qa

*** Test Cases ***
Gegen QA
    Should Be Equal    ${BASIS_URL}    https://qa.example.test
```
