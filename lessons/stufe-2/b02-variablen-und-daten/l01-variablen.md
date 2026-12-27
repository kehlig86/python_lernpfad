---
id: s2-b02-l01
titel: Variablen
stufe: 2
block: 2
block_titel: Variablen und Daten
nummer: 1
dauer_min: 30
version: 2
fuehrt_ein: [rf-variablen]
braucht: [print, strings, kommentare, variablen, zahlen, rechnen, bool, type, typumwandlung, objekte, methoden, f-strings, listen, index, len, in, listen-aendern, slicing, dict, get, tupel, sets, verschachtelt, vergleiche, bool-logik, if, einrueckung, for, range, while, schleifen-steuerung, zaehlmuster, assert, comprehensions, funktionen, return, parameter, scope, module, eigene-module, rf-testfall, rf-libraries, rf-ausfuehren, rf-log]
ziele:
  - Werte im Abschnitt *** Variables *** ablegen und in Tests einsetzen
  - Zahlen und Text unterscheiden: ${30} ist eine Zahl, 30 ist Text
  - Eine Variable beim Start mit --variable überschreiben
---

## Werte an einer Stelle {id=werte-an-einer-stelle typ=info}

Steht derselbe Wert in vielen Tests, gehört er in eine **Variable**. Für die ganze Datei legst du sie im Abschnitt `*** Variables ***` an:

```robot
*** Variables ***
${UMGEBUNG}    QA
${HOST}        qa.example.test
${TIMEOUT}     ${30}

*** Test Cases ***
Adresse zusammensetzen
    ${url}=    Set Variable    https://${HOST}/login
    Should Be Equal    ${url}    https://qa.example.test/login
    Should Be True    ${TIMEOUT} > 10
    Log To Console    Teste ${UMGEBUNG}
```

- `${NAME}` steht für einen einzelnen Wert. Variablen der ganzen Datei schreibt man groß, damit man sie erkennt.
- Mitten im Text setzt Robot Framework den Wert ein: `https://${HOST}/login` wird zu `https://qa.example.test/login`, wie ein f-String in Python.
- Werte sind **Text**. `${30}` ist dagegen die **Zahl** 30. Das zählt beim Vergleichen: `30 (string) != 30 (integer)`.

Von außen überschreibst du eine Variable beim Start: `robot --variable UMGEBUNG:INT tests.robot` setzt `${UMGEBUNG}` auf `INT`, egal was in der Datei steht.

```markdown hintergrund
Im Test angelegte Variablen (`${url}=`) schreibt man klein. Sie gelten nur in diesem Test; mehr dazu in der Lektion „VAR und Gültigkeit“.

`Should Be True` wertet seinen Ausdruck wie Python aus. Robot Framework setzt den Wert vorher ein: `${TIMEOUT} > 10` wird zu `30 > 10`.
```

## Was zeigt die Konsole? {id=was-zeigt-die-konsole typ=vorhersage sprache=robot}

```robot code
*** Variables ***
${UMGEBUNG}    QA
${VERSION}     7.5

*** Test Cases ***
Kennung
    Log To Console    ${UMGEBUNG}-${VERSION}
    ${kennung}=    Set Variable    Suite ${UMGEBUNG}
    Log To Console    ${kennung}
```

```text denkfehler
${UMGEBUNG}-${VERSION}
Suite ${UMGEBUNG}
---
Robot Framework setzt die Werte überall ein, wo `${…}` steht, auch mitten im Text.
```

```text denkfehler
QA 7.5
Suite QA
---
Zwischen den Variablen steht ein Bindestrich, und der bleibt stehen: `QA-7.5`.
```

```markdown erklaerung
Aus `${UMGEBUNG}-${VERSION}` wird `QA-7.5`. `${kennung}` speichert `Suite QA`. Wie bei f-Strings in Python wird jede Variable durch ihren Wert ersetzt.
```

## Zahl oder Text? {id=zahl-oder-text typ=frage}

Welcher Test ist grün?

```robot
*** Variables ***
${MAX_TREFFER}    ${3}

*** Test Cases ***
A
    Should Be Equal    ${MAX_TREFFER}    3

B
    Should Be Equal    ${MAX_TREFFER}    ${3}
```

```text wahl-richtig
Nur `B`
```

```text wahl
Beide
---
`A` vergleicht die Zahl 3 mit dem Text „3“ und meldet `3 (integer) != 3 (string)`.
```

```text wahl
Nur `A`
---
`${3}` in `B` ist ebenfalls die Zahl 3. Zahl mit Zahl ist gleich.
```

```markdown erklaerung
`${3}` ist überall die Zahl 3, `3` ohne Klammern ist Text. `B` vergleicht zwei Zahlen und ist grün, `A` scheitert. Alternativ vergleicht `Should Be Equal As Integers` Zahl und Text, weil es beides vorher umwandelt.
```

## Welcher Wert gewinnt? {id=welcher-wert-gewinnt typ=frage niveau=einstieg,basis}

In der Datei steht `${UMGEBUNG}    DEV`. Gestartet wird mit `robot --variable UMGEBUNG:QA tests.robot`. Was schreibt `Log To Console    ${UMGEBUNG}`?

```text wahl-richtig
`QA`
```

```text wahl
`DEV`
---
`--variable` überschreibt den Wert aus der Datei. Genau dafür gibt es die Option.
```

```text wahl
`DEV QA`
---
Eine Variable hat immer genau einen Wert. Der von der Kommandozeile gewinnt.
```

```markdown erklaerung
Werte von der Kommandozeile gewinnen gegen den Abschnitt `*** Variables ***`. So laufen dieselben Tests mit anderen Werten, ohne dass jemand die Datei ändert.
```

## Den Benutzer ablegen {id=den-benutzer-ablegen typ=luecke sprache=robot}

**Aufgabe:** Lege den Benutzer `admin` als Variable ab. Ersetze die Lücke.

```robot start
*** Variables ***
${BENUTZER}    ___

*** Test Cases ***
Benutzer prüfen
    Should Be Equal    ${BENUTZER}    admin
    Log To Console    Angemeldet als ${BENUTZER}
```

```text tipp
Im Abschnitt `*** Variables ***` steht nach dem Namen der Wert, wieder mit mindestens zwei Leerzeichen dazwischen.
```

```python check
t = test("Benutzer prüfen")
pruefe(t is not None, "Der Test soll weiter „Benutzer prüfen“ heißen.")
pruefe(t["status"] == "PASS", f"Der Test ist noch rot: {t['message']}")
```

```robot loesung
*** Variables ***
${BENUTZER}    admin

*** Test Cases ***
Benutzer prüfen
    Should Be Equal    ${BENUTZER}    admin
    Log To Console    Angemeldet als ${BENUTZER}
```

```robot falsch
*** Variables ***
${BENUTZER}    Admin

*** Test Cases ***
Benutzer prüfen
    Should Be Equal    ${BENUTZER}    admin
    Log To Console    Angemeldet als ${BENUTZER}
```

```markdown merksatz
Im Abschnitt `*** Variables ***` stehen Name und Wert, getrennt durch mindestens zwei Leerzeichen. In jedem Test der Datei ist der Wert dann da.
```

## Fehler finden: Variable nicht gefunden {id=fehler-finden-variable-nicht-gefunden typ=bug sprache=robot}

Der Test scheitert mit `Variable '${BENUTZR}' not found.`

**Aufgabe:** Mach den Test grün.

```robot start
*** Variables ***
${BENUTZER}    admin
${ROLLE}       Administrator

*** Test Cases ***
Rolle prüfen
    Log To Console    ${BENUTZR} ist ${ROLLE}
    Should Be Equal    ${ROLLE}    Administrator
```

```text tipp
Vergleiche den Namen in der Meldung mit dem Namen im Abschnitt `*** Variables ***`, Buchstabe für Buchstabe.
```

```python check
t = test("Rolle prüfen")
pruefe(t is not None, "Der Test soll weiter „Rolle prüfen“ heißen.")
pruefe(t["status"] == "PASS", f"Der Test ist noch rot: {t['message']}")
pruefe("admin ist Administrator" in ausgabe, "In der Konsole soll „admin ist Administrator“ stehen.")
pruefe(not ungeprueft(), f"Diese Tests prüfen nichts mehr: {ungeprueft()}. Lass die Prüfungen stehen (Should …, Get … mit ==, Wait For …).")
```

```robot loesung
*** Variables ***
${BENUTZER}    admin
${ROLLE}       Administrator

*** Test Cases ***
Rolle prüfen
    Log To Console    ${BENUTZER} ist ${ROLLE}
    Should Be Equal    ${ROLLE}    Administrator
```

```robot richtig
*** Variables ***
${BENUTZER}    admin
${ROLLE}       Administrator

*** Test Cases ***
Rolle prüfen
    Log To Console    ${benutzer} ist ${ROLLE}
    Should Be Equal    ${ROLLE}    Administrator
```

```robot falsch
*** Variables ***
${BENUTZER}    admin
${ROLLE}       Administrator

*** Test Cases ***
Rolle prüfen
    Log To Console    BENUTZER ist ${ROLLE}
    Should Be Equal    ${ROLLE}    Administrator
```

```markdown merksatz
`Variable '${…}' not found` heißt fast immer: Tippfehler im Namen. Groß- und Kleinschreibung zählt bei Variablen nicht, Buchstaben schon.
```

## Umgebung von außen setzen {id=umgebung-von-aussen-setzen typ=aendern sprache=robot}

Der Test erwartet die Umgebung `QA`. In der Datei steht `DEV`, und die Datei soll so bleiben, denn andere Tests laufen damit.

**Aufgabe:** Ändere den **Befehl** so, dass `${UMGEBUNG}` für diesen Lauf `QA` ist.

```robot start
*** Variables ***
${UMGEBUNG}    DEV

*** Test Cases ***
Läuft gegen QA
    Should Be Equal    ${UMGEBUNG}    QA
    Log To Console    Umgebung: ${UMGEBUNG}
```

```text befehl
robot tests.robot
```

```text befehl-loesung
robot --variable UMGEBUNG:QA tests.robot
```

```text tipp
`--variable NAME:Wert` steht zwischen `robot` und `tests.robot`. Den Namen schreibst du ohne `${}`.
```

```python check
pruefe("${UMGEBUNG}    DEV" in code, "Lass die Datei, wie sie ist: In *** Variables *** bleibt DEV.")
t = test("Läuft gegen QA")
pruefe(t["status"] == "PASS", f"Der Test ist noch rot: {t['message']}. Setze die Umgebung im Befehl mit --variable.")
pruefe(not ungeprueft(), f"Diese Tests prüfen nichts mehr: {ungeprueft()}. Lass die Prüfungen stehen (Should …, Get … mit ==, Wait For …).")
```

```robot loesung
*** Variables ***
${UMGEBUNG}    DEV

*** Test Cases ***
Läuft gegen QA
    Should Be Equal    ${UMGEBUNG}    QA
    Log To Console    Umgebung: ${UMGEBUNG}
```

```robot falsch
*** Variables ***
${UMGEBUNG}    QA

*** Test Cases ***
Läuft gegen QA
    Should Be Equal    ${UMGEBUNG}    QA
    Log To Console    Umgebung: ${UMGEBUNG}
```

```markdown merksatz
`robot --variable NAME:Wert tests.robot` überschreibt eine Variable für einen Lauf. Die Datei bleibt, wie sie ist.
```

## Adresse aus Variablen {id=adresse-aus-variablen typ=schreiben sprache=robot}

**Aufgabe:** Lege im Abschnitt `*** Variables ***` die Variablen `${HOST}` mit `stage.example.test` und `${PORT}` mit der **Zahl** 8443 an. Schreib dann den Test `Adresse stimmt`: Er setzt `${url}` auf `https://${HOST}:${PORT}`, prüft mit `Should Be Equal`, dass das `https://stage.example.test:8443` ergibt, und mit `Should Be True`, dass `${PORT}` größer als 1024 ist.

```robot start-einstieg
*** Variables ***
${HOST}    ___
${PORT}    ${8443}

*** Test Cases ***
Adresse stimmt
    ${url}=    Set Variable    https://${HOST}:___
    Should Be Equal    ${url}    https://stage.example.test:8443
    Should Be True    ${PORT} > 1024
```

```robot start
*** Variables ***
${HOST}    stage.example.test

*** Test Cases ***
Adresse stimmt
    # ${url} zusammensetzen, Should Be Equal, Should Be True
```

```robot start-sicher
*** Test Cases ***
# Variablen HOST und PORT, Test „Adresse stimmt“
```

```text tipp
Die Zahl schreibst du in Klammern: `${PORT}    ${8443}`.
```

```text tipp
`${url}=    Set Variable    https://${HOST}:${PORT}` setzt die Adresse zusammen.
```

```python check
t = test("Adresse stimmt")
pruefe(t is not None, "Der Test soll „Adresse stimmt“ heißen.")
pruefe("*** Variables ***" in code, "Lege HOST und PORT im Abschnitt *** Variables *** an.")
pruefe("${8443}" in code, "PORT soll die Zahl 8443 sein: ${PORT}    ${8443}.")
pruefe(benutzt(t, "Should Be Equal") and benutzt(t, "Should Be True"), "Prüfe mit Should Be Equal und Should Be True.")
pruefe(t["status"] == "PASS", f"Dein Test ist rot: {t['message']}")
pruefe("${HOST}" in code.split("*** Test Cases ***")[1], "Setze die Adresse aus ${HOST} und ${PORT} zusammen, nicht als festen Text.")
```

```robot loesung
*** Variables ***
${HOST}    stage.example.test
${PORT}    ${8443}

*** Test Cases ***
Adresse stimmt
    ${url}=    Set Variable    https://${HOST}:${PORT}
    Should Be Equal    ${url}    https://stage.example.test:8443
    Should Be True    ${PORT} > 1024
```

```robot richtig
*** Variables ***
${PORT}    ${8443}
${HOST}    stage.example.test

*** Test Cases ***
Adresse stimmt
    Should Be True    ${PORT} > 1024
    ${url}    Set Variable    https://${HOST}:${PORT}
    Should Be Equal    ${url}    https://stage.example.test:8443
```

```robot falsch
*** Variables ***
${HOST}    stage.example.test
${PORT}    8443

*** Test Cases ***
Adresse stimmt
    ${url}=    Set Variable    https://${HOST}:${PORT}
    Should Be Equal    ${url}    https://stage.example.test:8443
    Should Be True    ${PORT} > 1024
```

```robot falsch
*** Variables ***
${HOST}    stage.example.test
${PORT}    ${8443}

*** Test Cases ***
Adresse stimmt
    ${url}=    Set Variable    https://stage.example.test:8443
    Should Be Equal    ${url}    https://stage.example.test:8443
    Should Be True    ${PORT} > 1024
```

```markdown merksatz
Werte, die sich ändern können, stehen als Variable oben in der Datei. Zahlen in Klammern (`${8443}`) bleiben Zahlen.
```

## Herausforderung: nächste Version berechnen {id=herausforderung-naechste-version typ=schreiben sprache=robot niveau=sicher}

**Aufgabe:** Lege `${MAJOR}` mit der Zahl 7 und `${MINOR}` mit der Zahl 5 an. Schreib den Test `Nächste Version`: Er berechnet mit `Evaluate    ${MINOR} + 1` die nächste Unterversion, setzt daraus `${version}` als `7.6` zusammen (`${MAJOR}.${neu}`) und prüft mit `Should Be Equal`, dass es `7.6` ist.

```robot start
*** Test Cases ***
# Variablen MAJOR und MINOR, Test „Nächste Version“
```

```text tipp
`${neu}=    Evaluate    ${MINOR} + 1` rechnet wie Python und liefert die Zahl 6.
```

```python check
t = test("Nächste Version")
pruefe(t is not None, "Der Test soll „Nächste Version“ heißen.")
pruefe(benutzt(t, "Evaluate"), "Berechne die nächste Unterversion mit Evaluate.")
pruefe("${7}" in code and "${5}" in code, "MAJOR und MINOR sollen Zahlen sein: ${7} und ${5}.")
pruefe(t["status"] == "PASS", f"Dein Test ist rot: {t['message']}")
pruefe(not ungeprueft(), f"Diese Tests prüfen nichts mehr: {ungeprueft()}. Lass die Prüfungen stehen (Should …, Get … mit ==, Wait For …).")
```

```robot loesung
*** Variables ***
${MAJOR}    ${7}
${MINOR}    ${5}

*** Test Cases ***
Nächste Version
    ${neu}=    Evaluate    ${MINOR} + 1
    ${version}=    Set Variable    ${MAJOR}.${neu}
    Should Be Equal    ${version}    7.6
```

```robot richtig
*** Variables ***
${MAJOR}    ${7}
${MINOR}    ${5}

*** Test Cases ***
Nächste Version
    ${neu}    Evaluate    ${MINOR} + 1
    Should Be Equal    ${MAJOR}.${neu}    7.6
```

```robot falsch
*** Variables ***
${MAJOR}    ${7}
${MINOR}    ${5}

*** Test Cases ***
Nächste Version
    ${version}=    Set Variable    ${MAJOR}.6
    Should Be Equal    ${version}    7.6
```

```markdown merksatz
`Evaluate` rechnet einen Ausdruck wie Python. Mit Zahlen-Variablen wie `${5}` wird daraus echte Arithmetik statt Text.
```

## Wiederholung {typ=karten}

```robot karte
*** Variables ***
${NAME}    Stage

*** Test Cases ***
Einsetzen
    Log To Console    Hallo ${NAME}!
```

```robot karte
*** Variables ***
${A}    ${2}

*** Test Cases ***
Rechnen
    ${b}=    Evaluate    ${A} * 3
    Log To Console    ${b}
```

## Einstufung: Variable einsetzen {id=einstufung-variable-einsetzen typ=luecke sprache=robot zweck=einstufung}

**Aufgabe:** Die Konsole soll `Version 8.0` zeigen. Ersetze die Lücke durch die Variable.

```robot start
*** Variables ***
${VERSION}    8.0

*** Test Cases ***
Version zeigen
    Log To Console    Version ___
```

```python check
pruefe("Version 8.0" in ausgabe, "In der Konsole soll „Version 8.0“ stehen.")
pruefe("${VERSION}" in code.split("*** Test Cases ***")[1], "Setze die Variable ${VERSION} ein.")
```

```robot loesung
*** Variables ***
${VERSION}    8.0

*** Test Cases ***
Version zeigen
    Log To Console    Version ${VERSION}
```

```robot falsch
*** Variables ***
${VERSION}    8.0

*** Test Cases ***
Version zeigen
    Log To Console    Version 8.0
```
