---
id: s2-b03-l02
titel: Argumente und RETURN – Werte hinein, Werte heraus
stufe: 2
block: 3
block_titel: Eigene Keywords und Struktur
nummer: 2
dauer_min: 35
version: 1
fuehrt_ein: [rf-argumente]
braucht: [print, strings, kommentare, variablen, zahlen, rechnen, bool, type, typumwandlung, objekte, methoden, f-strings, listen, index, len, in, listen-aendern, slicing, dict, get, tupel, sets, verschachtelt, vergleiche, bool-logik, if, einrueckung, for, range, while, schleifen-steuerung, zaehlmuster, assert, comprehensions, funktionen, return, parameter, scope, module, eigene-module, rf-testfall, rf-libraries, rf-ausfuehren, rf-log, rf-variablen, rf-listen-dicts, rf-gueltigkeit, rf-umgebungen, rf-keywords]
ziele:
  - Eigenen Keywords mit [Arguments] Werte übergeben, auch mit Standardwert und Namen
  - Mit RETURN einen Wert zurückgeben und im Test speichern
  - Die Meldung „expected 1 argument, got 2“ deuten und beheben
---

## Werte hinein, Werte heraus {id=werte-hinein-werte-heraus typ=info}

Ein Keyword wird nützlicher, wenn es Werte bekommt und zurückgibt, wie eine Funktion in Python:

```robot
*** Test Cases ***
Anmeldung begrüßt mit Namen
    ${gruss}=    Melde Benutzer An    anna
    Should Be Equal    ${gruss}    Willkommen anna
    ${url}=    Baue Adresse    qa    pfad=/login
    Should Be Equal    ${url}    https://qa.example.test/login

*** Keywords ***
Melde Benutzer An
    [Arguments]    ${name}    ${rolle}=tester
    Log    ${name} meldet sich als ${rolle} an
    RETURN    Willkommen ${name}

Baue Adresse
    [Arguments]    ${umgebung}    ${pfad}=/
    RETURN    https://${umgebung}.example.test${pfad}
```

- `[Arguments]` steht direkt unter dem Namen und legt die Argumente fest. Im Keyword sind sie Variablen.
- `${rolle}=tester` hat einen **Standardwert**: Fehlt das Argument, gilt `tester`. Wie `def melde_an(name, rolle="tester")` in Python.
- Beim Aufruf gibst du Argumente der Reihe nach oder **mit Namen**: `pfad=/login`.
- `RETURN` gibt einen Wert zurück und beendet das Keyword. Im Test speicherst du ihn mit `${gruss}=`. Ohne `RETURN` liefert ein Keyword `None`.

```markdown hintergrund
Argumente lassen sich auch in den Namen einbetten: Ein Keyword `Benutzer ${name} Meldet Sich An` ruft man als `Benutzer anna Meldet Sich An` auf. Das liest sich flüssig, wird bei vielen Varianten aber unübersichtlich.

Stimmt die Zahl der Argumente nicht, meldet Robot Framework `Keyword 'Melde Benutzer An' expected 1 to 2 arguments, got 3.` Vor Robot Framework 5 schrieb man `[Return]` statt `RETURN`; in älteren Suiten triffst du das noch.
```

## Was zeigt die Konsole? {id=was-zeigt-die-konsole typ=vorhersage sprache=robot}

```robot code
*** Test Cases ***
Begrüßung
    ${a}=    Begrüße    anna
    ${b}=    Begrüße    ben    Moin
    Log To Console    ${a}
    Log To Console    ${b}

*** Keywords ***
Begrüße
    [Arguments]    ${name}    ${gruss}=Hallo
    RETURN    ${gruss} ${name}
```

```text denkfehler
Hallo anna
Hallo ben
---
Beim zweiten Aufruf ist `Moin` das zweite Argument und ersetzt den Standardwert `Hallo`.
```

```text denkfehler
anna Hallo
ben Moin
---
`RETURN` setzt die Werte in der Reihenfolge `${gruss} ${name}` zusammen.
```

```markdown erklaerung
Der erste Aufruf nutzt den Standardwert: `Hallo anna`. Beim zweiten Aufruf ersetzt `Moin` den Standardwert: `Moin ben`. Wie in Python mit `def begruesse(name, gruss="Hallo")`.
```

## Ein Argument zu viel {id=ein-argument-zu-viel typ=frage}

Was meldet Robot Framework hier?

```robot
*** Test Cases ***
Anmelden
    Melde An    admin    geheim

*** Keywords ***
Melde An
    [Arguments]    ${benutzer}
    Log    ${benutzer}
```

```text wahl-richtig
`Keyword 'Melde An' expected 1 argument, got 2.`
```

```text wahl
Nichts, `geheim` wird einfach ignoriert.
---
Robot Framework prüft die Zahl der Argumente genau. Ein Argument zu viel lässt den Schritt scheitern.
```

```text wahl
`No keyword with name 'Melde An' found.`
---
Das Keyword gibt es. Nur die Zahl der Argumente passt nicht zu `[Arguments]`.
```

```markdown erklaerung
`[Arguments]` legt fest, wie viele Werte ein Keyword annimmt. Für ein optionales Passwort bräuchte es ein zweites Argument mit Standardwert: `${passwort}=geheim`.
```

## Mit Namen übergeben {id=mit-namen-uebergeben typ=frage niveau=einstieg,basis}

Das Keyword hat `[Arguments]    ${umgebung}    ${pfad}=/`. Was liefert `Baue Adresse    qa    pfad=/suche`?

```text wahl-richtig
`https://qa.example.test/suche`
```

```text wahl
`https://qa.example.test/`
---
`pfad=/suche` übergibt das Argument `pfad` mit Namen und ersetzt den Standardwert.
```

```text wahl
`https://pfad=/suche.example.test/`
---
`pfad=` vor dem Wert passt zum Namen eines Arguments. Robot Framework übergibt deshalb `/suche` an `${pfad}`.
```

```markdown erklaerung
Mit Namen übergebene Argumente landen im passenden Parameter, egal an welcher Stelle sie stehen. Das macht Aufrufe mit mehreren optionalen Argumenten lesbar.
```

## Den Rückgabewert ergänzen {id=rueckgabewert-ergaenzen typ=luecke sprache=robot}

**Aufgabe:** Das Keyword soll die Adresse zurückgeben. Ersetze die Lücke.

```robot start
*** Test Cases ***
Adresse für QA
    ${url}=    Baue Adresse    qa
    Should Be Equal    ${url}    https://qa.example.test

*** Keywords ***
Baue Adresse
    [Arguments]    ${umgebung}
    ___    https://${umgebung}.example.test
```

```text tipp
Ein Keyword gibt einen Wert mit einem Wort in Großbuchstaben zurück, wie `return` in Python.
```

```python check
t = test("Adresse für QA")
pruefe(t is not None and t["status"] == "PASS", f"Der Test ist noch rot: {t['message'] if t else ''}")
```

```robot loesung
*** Test Cases ***
Adresse für QA
    ${url}=    Baue Adresse    qa
    Should Be Equal    ${url}    https://qa.example.test

*** Keywords ***
Baue Adresse
    [Arguments]    ${umgebung}
    RETURN    https://${umgebung}.example.test
```

```robot falsch
*** Test Cases ***
Adresse für QA
    ${url}=    Baue Adresse    qa
    Should Be Equal    ${url}    https://qa.example.test

*** Keywords ***
Baue Adresse
    [Arguments]    ${umgebung}
    Log    https://${umgebung}.example.test
```

```markdown merksatz
`RETURN` gibt einen Wert zurück. Ohne `RETURN` bekommt `${url}=` den Wert `None`.
```

## Fehler finden: optionales Argument {id=fehler-finden-optionales-argument typ=bug sprache=robot}

Der zweite Aufruf scheitert mit `Keyword 'Melde An' expected 1 argument, got 2.` Er soll die Rolle `admin` übergeben, der erste Aufruf soll ohne Rolle weiter `tester` nutzen.

**Aufgabe:** Ändere das Keyword so, dass beide Aufrufe klappen. Die Tests bleiben.

```robot start
*** Test Cases ***
Tester
    ${t}=    Melde An    anna
    Should Be Equal    ${t}    anna als tester

Admin
    ${a}=    Melde An    ben    admin
    Should Be Equal    ${a}    ben als admin

*** Keywords ***
Melde An
    [Arguments]    ${name}
    RETURN    ${name} als tester
```

```text tipp
Das Keyword braucht ein zweites Argument mit Standardwert.
```

```text tipp
`[Arguments]    ${name}    ${rolle}=tester` und `RETURN    ${name} als ${rolle}`.
```

```python check
pruefe(len(tests) == 2 and all(t["status"] == "PASS" for t in tests), f"Beide Tests sollen grün sein: {[(t['name'], t['message']) for t in tests if t['status'] != 'PASS']}")
pruefe("anna    \n" not in code and "Melde An    anna\n" in code and "Melde An    ben    admin" in code, "Lass die Tests, wie sie sind, und ändere nur das Keyword.")
pruefe(not ungeprueft(), f"Diese Tests prüfen nichts mehr: {ungeprueft()}. Lass die Prüfungen stehen (Should …, Get … mit ==, Wait For …).")
```

```robot loesung
*** Test Cases ***
Tester
    ${t}=    Melde An    anna
    Should Be Equal    ${t}    anna als tester

Admin
    ${a}=    Melde An    ben    admin
    Should Be Equal    ${a}    ben als admin

*** Keywords ***
Melde An
    [Arguments]    ${name}    ${rolle}=tester
    RETURN    ${name} als ${rolle}
```

```robot falsch
*** Test Cases ***
Tester
    ${t}=    Melde An    anna
    Should Be Equal    ${t}    anna als tester

Admin
    ${a}=    Melde An    ben    admin
    Should Be Equal    ${a}    ben als admin

*** Keywords ***
Melde An
    [Arguments]    ${name}    ${rolle}
    RETURN    ${name} als ${rolle}
```

```markdown merksatz
Optionale Argumente bekommen in `[Arguments]` einen Standardwert: `${rolle}=tester`. Sie stehen hinter den Pflicht-Argumenten.
```

## Ein Keyword mit Rückgabe {id=ein-keyword-mit-rueckgabe typ=schreiben sprache=robot}

**Aufgabe:** Schreib das Keyword `Testnutzer Für`: Es bekommt eine `${nummer}` und optional eine `${domain}` mit dem Standardwert `example.com` und gibt `testuser<nummer>@<domain>` zurück. Die beiden Tests nutzen es schon.

```robot start-einstieg
*** Test Cases ***
Standard-Domain
    ${mail}=    Testnutzer Für    1
    Should Be Equal    ${mail}    testuser1@example.com

Andere Domain
    ${mail}=    Testnutzer Für    2    domain=int.example.com
    Should Be Equal    ${mail}    testuser2@int.example.com

*** Keywords ***
Testnutzer Für
    [Arguments]    ${nummer}    ${domain}=___
    RETURN    testuser${nummer}@___
```

```robot start
*** Test Cases ***
Standard-Domain
    ${mail}=    Testnutzer Für    1
    Should Be Equal    ${mail}    testuser1@example.com

Andere Domain
    ${mail}=    Testnutzer Für    2    domain=int.example.com
    Should Be Equal    ${mail}    testuser2@int.example.com

*** Keywords ***
Testnutzer Für
    # [Arguments] mit Standardwert, RETURN
```

```robot start-sicher
*** Test Cases ***
Standard-Domain
    ${mail}=    Testnutzer Für    1
    Should Be Equal    ${mail}    testuser1@example.com
```

```text tipp
`[Arguments]    ${nummer}    ${domain}=example.com` legt beide Argumente fest.
```

```text tipp
`RETURN    testuser${nummer}@${domain}` setzt die Adresse zusammen.
```

```python check
pruefe(test("Standard-Domain") is not None, "Der Test Standard-Domain bleibt.")
for t in tests:
    pruefe(t["status"] == "PASS", f"„{t['name']}“ ist rot: {t['message']}")
pruefe("[Arguments]" in code and "RETURN" in code, "Das Keyword braucht [Arguments] und RETURN.")
pruefe("${domain}=example.com" in code.replace(" ", ""), "domain bekommt den Standardwert example.com.")
pruefe(not ungeprueft(), f"Diese Tests prüfen nichts mehr: {ungeprueft()}. Lass die Prüfungen stehen (Should …, Get … mit ==, Wait For …).")
```

```robot loesung
*** Test Cases ***
Standard-Domain
    ${mail}=    Testnutzer Für    1
    Should Be Equal    ${mail}    testuser1@example.com

Andere Domain
    ${mail}=    Testnutzer Für    2    domain=int.example.com
    Should Be Equal    ${mail}    testuser2@int.example.com

*** Keywords ***
Testnutzer Für
    [Arguments]    ${nummer}    ${domain}=example.com
    RETURN    testuser${nummer}@${domain}
```

```robot richtig
*** Test Cases ***
Standard-Domain
    ${mail}=    Testnutzer Für    1
    Should Be Equal    ${mail}    testuser1@example.com

Andere Domain
    ${mail}=    Testnutzer Für    2    domain=int.example.com
    Should Be Equal    ${mail}    testuser2@int.example.com

*** Keywords ***
Testnutzer Für
    [Documentation]    Baut die Adresse eines Testnutzers.
    [Arguments]    ${nummer}    ${domain}=example.com
    VAR    ${mail}    testuser${nummer}@${domain}
    RETURN    ${mail}
```

```robot falsch
*** Test Cases ***
Standard-Domain
    ${mail}=    Testnutzer Für    1
    Should Be Equal    ${mail}    testuser1@example.com

Andere Domain
    ${mail}=    Testnutzer Für    2    domain=int.example.com
    Should Be Equal    ${mail}    testuser2@int.example.com

*** Keywords ***
Testnutzer Für
    [Arguments]    ${nummer}    ${domain}=example.com
    RETURN    testuser${nummer}@example.com
```

```robot falsch
*** Test Cases ***
Standard-Domain
    ${mail}=    Testnutzer Für    1
    Should Be Equal    ${mail}    testuser1@example.com

Andere Domain
    ${mail}=    Testnutzer Für    2    domain=int.example.com
    Should Be Equal    ${mail}    testuser2@int.example.com

*** Keywords ***
Testnutzer Für
    [Arguments]    ${nummer}    ${domain}
    RETURN    testuser${nummer}@${domain}
```

```markdown merksatz
`[Arguments]` mit Standardwert und `RETURN`: So wird ein Keyword zur Funktion, die Tests mit passenden Werten versorgt.
```

## Herausforderung: eingebettete Argumente {id=herausforderung-eingebettete-argumente typ=schreiben sprache=robot niveau=sicher}

**Aufgabe:** Schreib das Keyword `Benutzer ${name} Hat Rolle ${rolle}`. Es schreibt `<name>: <rolle>` in die Konsole und gibt die Rolle in Großbuchstaben zurück (`Convert To Upper Case` aus `String`). Der Test ruft es als `Benutzer anna Hat Rolle tester` auf und prüft, dass `TESTER` zurückkommt.

```robot start
*** Test Cases ***
Rolle als Satz
    ${r}=    Benutzer anna Hat Rolle tester
    Should Be Equal    ${r}    TESTER
```

```text tipp
Bei eingebetteten Argumenten gibt es kein `[Arguments]`. Die Variablen stehen im Namen des Keywords.
```

```python check
t = test("Rolle als Satz")
pruefe(t is not None and t["status"] == "PASS", f"Der Test ist rot: {t['message'] if t else ''}")
pruefe("anna: tester" in ausgabe, "In der Konsole soll „anna: tester“ stehen.")
pruefe("Benutzer ${name} Hat Rolle ${rolle}" in code, "Das Keyword heißt Benutzer ${name} Hat Rolle ${rolle}.")
pruefe(not ungeprueft(), f"Diese Tests prüfen nichts mehr: {ungeprueft()}. Lass die Prüfungen stehen (Should …, Get … mit ==, Wait For …).")
```

```robot loesung
*** Settings ***
Library    String

*** Test Cases ***
Rolle als Satz
    ${r}=    Benutzer anna Hat Rolle tester
    Should Be Equal    ${r}    TESTER

*** Keywords ***
Benutzer ${name} Hat Rolle ${rolle}
    Log To Console    ${name}: ${rolle}
    ${gross}=    Convert To Upper Case    ${rolle}
    RETURN    ${gross}
```

```robot richtig
*** Settings ***
Library    String

*** Keywords ***
Benutzer ${name} Hat Rolle ${rolle}
    Log To Console    ${name}: ${rolle}
    ${gross}    Convert To Upper Case    ${rolle}
    RETURN    ${gross}

*** Test Cases ***
Rolle als Satz
    ${r}=    Benutzer anna Hat Rolle tester
    Should Be Equal    ${r}    TESTER
```

```robot falsch
*** Settings ***
Library    String

*** Test Cases ***
Rolle als Satz
    ${r}=    Benutzer anna Hat Rolle tester
    Should Be Equal    ${r}    TESTER

*** Keywords ***
Benutzer ${name} Hat Rolle ${rolle}
    Log To Console    ${name}: ${rolle}
    ${gross}=    Convert To Upper Case    ${rolle}
```

```markdown merksatz
Eingebettete Argumente stehen im Namen: `Benutzer ${name} Hat Rolle ${rolle}`. Der Aufruf liest sich wie ein Satz.
```

## Wiederholung {typ=karten}

```robot karte
*** Test Cases ***
T
    ${x}=    Verdopple    4
    Log To Console    ${x}

*** Keywords ***
Verdopple
    [Arguments]    ${zahl}
    ${neu}=    Evaluate    ${zahl} * 2
    RETURN    ${neu}
```

```robot karte
*** Test Cases ***
T
    ${g}=    Grüße
    Log To Console    ${g}

*** Keywords ***
Grüße
    [Arguments]    ${wer}=Team
    RETURN    Hallo ${wer}
```

## Einstufung: Rückgabe {id=einstufung-rueckgabe typ=luecke sprache=robot zweck=einstufung}

**Aufgabe:** Das Keyword soll die Summe zurückgeben. Ersetze die Lücke.

```robot start
*** Test Cases ***
Summe
    ${s}=    Addiere    2    3
    Should Be Equal As Integers    ${s}    5

*** Keywords ***
Addiere
    [Arguments]    ${a}    ${b}
    ${summe}=    Evaluate    ${a} + ${b}
    ___    ${summe}
```

```python check
t = test("Summe")
pruefe(t is not None and t["status"] == "PASS", f"Der Test ist noch rot: {t['message'] if t else ''}")
```

```robot loesung
*** Test Cases ***
Summe
    ${s}=    Addiere    2    3
    Should Be Equal As Integers    ${s}    5

*** Keywords ***
Addiere
    [Arguments]    ${a}    ${b}
    ${summe}=    Evaluate    ${a} + ${b}
    RETURN    ${summe}
```

```robot falsch
*** Test Cases ***
Summe
    ${s}=    Addiere    2    3
    Should Be Equal As Integers    ${s}    5

*** Keywords ***
Addiere
    [Arguments]    ${a}    ${b}
    ${summe}=    Evaluate    ${a} + ${b}
    Log    ${summe}
```
