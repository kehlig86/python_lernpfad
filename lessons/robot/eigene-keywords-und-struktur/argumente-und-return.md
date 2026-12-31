---
titel: Argumente und RETURN – Werte hinein, Werte heraus
dauer_min: 35
version: 2
fuehrt_ein: [rf-argumente]
ziele:
  - Eigenen Keywords mit [Arguments] Werte übergeben, auch mit Standardwert und Namen
  - Mit RETURN einen Wert zurückgeben und im Test speichern
  - Die Meldung „expected 1 argument, got 2“ deuten und beheben
---

## Werte hinein, Werte heraus {id=werte-hinein-werte-heraus typ=info}

`Melde Anna An` kann nur anna. Mit **Argumenten** meldet ein Keyword jeden an, wie eine Funktion mit Parametern in Python. Und mit `RETURN` gibt es einen Wert zurück:

```robot
*** Test Cases ***
Ben sieht seine Punkte
    Melde Kunden An    ben
    ${punkte}=    Punktestand
    Should Be Equal    ${punkte}    120 Punkte

*** Keywords ***
Melde Kunden An
    [Arguments]    ${name}    ${passwort}=geheim
    New Page     konto.html
    Fill Text    id=benutzer    ${name}
    Fill Text    id=passwort    ${passwort}
    Click        id=anmelden

Punktestand
    ${text}=    Get Text    id=punkte
    RETURN    ${text}
```

| Python | Robot Framework |
| --- | --- |
| `def melde_an(name, passwort="geheim"):` | `[Arguments]    ${name}    ${passwort}=geheim` |
| `melde_an("ben")` | `Melde Kunden An    ben` |
| `return text` | `RETURN    ${text}` |

- `[Arguments]` steht direkt unter dem Namen und legt die Argumente fest. Im Keyword sind sie Variablen.
- `${passwort}=geheim` hat einen **Standardwert**: Fehlt das Argument beim Aufruf, gilt `geheim`.
- Beim Aufruf gibst du Argumente der Reihe nach oder **mit Namen**: `passwort=falsch`.
- `RETURN` gibt einen Wert zurück und beendet das Keyword. Im Test speicherst du ihn mit `${punkte}=`. Ohne `RETURN` liefert ein Keyword `None`.

```markdown hintergrund
Argumente lassen sich auch in den Namen einbetten: Ein Keyword `Benutzer ${name} Meldet Sich An` ruft man als `Benutzer anna Meldet Sich An` auf. Das liest sich flüssig, wird bei vielen Varianten aber unübersichtlich.

Stimmt die Zahl der Argumente nicht, meldet Robot Framework `Keyword 'Melde Kunden An' expected 1 to 2 arguments, got 3.` Vor Robot Framework 5 schrieb man `[Return]` statt `RETURN`; in älteren Suiten triffst du das noch.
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

```text tipp
Ordne bei jedem Aufruf die Werte den Argumenten `${name}` und `${gruss}` zu.
```

```text tipp
Fehlt das zweite Argument, gilt der Standardwert `Hallo`. `RETURN` liefert den zusammengesetzten Text zurück.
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
pruefe(len(tests) == 2 and alle_gruen(), f"Beide Tests sollen grün sein: {rote()}")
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

## Ein Keyword für alle Kunden {id=ein-keyword-fuer-alle-kunden typ=schreiben sprache=robot}

Die drei Tests sind fertig. Es fehlt nur das Keyword, das sie alle benutzen.

**Aufgabe:** Schreib das Keyword `Melde Kunden An`:

- Es bekommt `${name}` und `${passwort}`. Das Passwort hat den Standardwert `geheim`.
- Es öffnet `konto.html`, füllt beide Felder und klickt auf `id=anmelden`.

```robot start-einstieg
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Anna meldet sich an
    Melde Kunden An    anna
    Get Text     id=gruss    ==    Hallo anna

Ben meldet sich an
    Melde Kunden An    ben
    Get Text     id=gruss    ==    Hallo ben

Falsches Passwort wird abgelehnt
    Melde Kunden An    anna    passwort=falsch
    Get Text     id=fehler    ==    Passwort ist falsch

*** Keywords ***
Melde Kunden An
    [Arguments]    ${name}    ${passwort}=___
    New Page     konto.html
    Fill Text    id=benutzer    ___
    Fill Text    id=passwort    ___
    Click        id=anmelden
```

```robot start
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Anna meldet sich an
    Melde Kunden An    anna
    Get Text     id=gruss    ==    Hallo anna

Ben meldet sich an
    Melde Kunden An    ben
    Get Text     id=gruss    ==    Hallo ben

Falsches Passwort wird abgelehnt
    Melde Kunden An    anna    passwort=falsch
    Get Text     id=fehler    ==    Passwort ist falsch

*** Keywords ***
Melde Kunden An
    # [Arguments] mit Standardwert, dann die vier Schritte der Anmeldung
```

```robot start-sicher
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Anna meldet sich an
    Melde Kunden An    anna
    Get Text     id=gruss    ==    Hallo anna

Ben meldet sich an
    Melde Kunden An    ben
    Get Text     id=gruss    ==    Hallo ben

Falsches Passwort wird abgelehnt
    Melde Kunden An    anna    passwort=falsch
    Get Text     id=fehler    ==    Passwort ist falsch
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
`[Arguments]    ${name}    ${passwort}=geheim` steht direkt unter dem Namen. Darunter kommen die vier Zeilen, die du aus `Melde Anna An` kennst.
```

```text tipp
Statt der festen Werte stehen die Argumente da: `Fill Text    id=benutzer    ${name}`.
```

```python check
pruefe(len(tests) == 3, f"Lass die drei Tests, wie sie sind. Gefunden: {namen()}")
pruefe(alle_gruen(), f"Noch rot: {rote()}")
pruefe("[Arguments]" in code, "Das Keyword bekommt seine Werte über [Arguments].")
pruefe("${passwort}=geheim" in code.replace(" ", ""), "Das Passwort bekommt den Standardwert geheim.")
pruefe("Melde Kunden An    anna    passwort=falsch" in code and "Melde Kunden An    ben" in code, "Lass die Aufrufe in den Tests, wie sie sind, und schreib nur das Keyword.")
pruefe(len(rote_auf("konto.html", {"Hallo {benutzer}": "Hallo", "Passwort ist falsch": "Fehler"})) == 3, "Die Prüfungen in den Tests bleiben stehen.")
```

```robot loesung
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Anna meldet sich an
    Melde Kunden An    anna
    Get Text     id=gruss    ==    Hallo anna

Ben meldet sich an
    Melde Kunden An    ben
    Get Text     id=gruss    ==    Hallo ben

Falsches Passwort wird abgelehnt
    Melde Kunden An    anna    passwort=falsch
    Get Text     id=fehler    ==    Passwort ist falsch

*** Keywords ***
Melde Kunden An
    [Arguments]    ${name}    ${passwort}=geheim
    New Page     konto.html
    Fill Text    id=benutzer    ${name}
    Fill Text    id=passwort    ${passwort}
    Click        id=anmelden
```

```robot richtig
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Anna meldet sich an
    Melde Kunden An    anna
    Get Text     id=gruss    ==    Hallo anna

Ben meldet sich an
    Melde Kunden An    ben
    Get Text     id=gruss    ==    Hallo ben

Falsches Passwort wird abgelehnt
    Melde Kunden An    anna    passwort=falsch
    Get Text     id=fehler    ==    Passwort ist falsch

*** Keywords ***
Melde Kunden An
    [Documentation]    Meldet einen Kunden an.
    [Arguments]    ${name}    ${passwort}=geheim
    New Page     konto.html
    Fill Text    id=passwort    ${passwort}
    Fill Text    id=benutzer    ${name}
    Click        id=anmelden
```

```robot falsch
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Anna meldet sich an
    Melde Kunden An    anna
    Get Text     id=gruss    ==    Hallo anna

Ben meldet sich an
    Melde Kunden An    ben
    Get Text     id=gruss    ==    Hallo ben

Falsches Passwort wird abgelehnt
    Melde Kunden An    anna    passwort=falsch
    Get Text     id=fehler    ==    Passwort ist falsch

*** Keywords ***
Melde Kunden An
    [Arguments]    ${name}    ${passwort}
    New Page     konto.html
    Fill Text    id=benutzer    ${name}
    Fill Text    id=passwort    ${passwort}
    Click        id=anmelden
```

```robot falsch
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Anna meldet sich an
    Melde Kunden An    anna
    Get Text     id=gruss    ==    Hallo anna

Ben meldet sich an
    Melde Kunden An    ben
    Get Text     id=gruss    ==    Hallo ben

Falsches Passwort wird abgelehnt
    Melde Kunden An    anna    passwort=falsch
    Get Text     id=fehler    ==    Passwort ist falsch

*** Keywords ***
Melde Kunden An
    [Arguments]    ${name}    ${passwort}=geheim
    New Page     konto.html
    Fill Text    id=benutzer    anna
    Fill Text    id=passwort    ${passwort}
    Click        id=anmelden
```

```robot falsch
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Anna meldet sich an
    Melde Kunden An    anna
    Get Text     id=gruss    ==    Hallo anna

Ben meldet sich an
    Melde Kunden An    ben
    Get Text     id=gruss    ==    Hallo ben

Falsches Passwort wird abgelehnt
    Melde Kunden An    anna    passwort=falsch
    Get Text     id=fehler    ==    Passwort ist falsch

*** Keywords ***
Melde Kunden An
    [Arguments]    ${name}    ${passwort}=geheim
    New Page     konto.html
    Fill Text    id=benutzer    ${name}
    Fill Text    id=passwort    geheim
    Click        id=anmelden
```

```markdown merksatz
Ein Keyword mit `[Arguments]` arbeitet für viele Fälle. Was fast immer gleich ist, bekommt einen Standardwert.
```

## Herausforderung: eingebettete Argumente {id=herausforderung-eingebettete-argumente typ=schreiben sprache=robot niveau=sicher}

**Aufgabe:** Schreib das Keyword `Benutzer ${name} Hat Rolle ${rolle}`.

- Es schreibt `<name>: <rolle>` in die Konsole und gibt die Rolle in Großbuchstaben zurück (`Convert To Upper Case` aus `String`).
- Der Test ruft es als `Benutzer anna Hat Rolle tester` auf und prüft, dass `TESTER` zurückkommt.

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
