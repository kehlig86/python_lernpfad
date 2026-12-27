---
id: s2-b03-l03
titel: Resource-Dateien – Keywords für mehrere Testdateien
stufe: 2
block: 3
block_titel: Eigene Keywords und Struktur
nummer: 3
dauer_min: 35
version: 2
fuehrt_ein: [rf-resources]
braucht: [print, strings, kommentare, variablen, zahlen, rechnen, bool, type, typumwandlung, objekte, methoden, f-strings, listen, index, len, in, listen-aendern, slicing, dict, get, tupel, sets, verschachtelt, vergleiche, bool-logik, if, einrueckung, for, range, while, schleifen-steuerung, zaehlmuster, assert, comprehensions, funktionen, return, parameter, scope, module, eigene-module, rf-testfall, rf-libraries, rf-ausfuehren, rf-log, rf-variablen, rf-listen-dicts, rf-gueltigkeit, rf-umgebungen, rf-keywords, rf-argumente]
ziele:
  - Keywords und Variablen in eine Resource-Datei auslagern und mit Resource einbinden
  - Erklären, was in eine Resource-Datei gehört und was nicht
  - Eine Resource-Datei für mehrere Tests schreiben
---

## Keywords für alle Testdateien {id=keywords-fuer-alle-testdateien typ=info}

Sobald mehrere Testdateien dieselben Keywords brauchen, gehören sie in eine **Resource-Datei**. Sie endet auf `.resource` und sieht aus wie eine Testdatei ohne Tests:

```robot
*** Settings ***
Library    String

*** Variables ***
${STARTSEITE}    /home

*** Keywords ***
Melde Benutzer An
    [Arguments]    ${name}
    Log To Console    ${name} angemeldet
```

In der Testdatei bindest du sie unter `*** Settings ***` ein:

```robot
*** Settings ***
Resource    keywords.resource

*** Test Cases ***
Anmeldung
    Melde Benutzer An    anna
    Log To Console    weiter nach ${STARTSEITE}
```

- Erlaubt sind `*** Settings ***`, `*** Variables ***` und `*** Keywords ***`. Ein Abschnitt `*** Test Cases ***` macht die Datei ungültig.
- Was die Resource-Datei einbindet, etwa `Library    String`, steht auch der Testdatei zur Verfügung.
- Gibt es ein Keyword in der Testdatei und in der Resource-Datei, gewinnt das der Testdatei.

In der App liegt die Resource-Datei unter dem Editor neben `tests.robot`, oder sie steht selbst im Editor.

```markdown hintergrund
Resource-Dateien dürfen selbst wieder Resource-Dateien einbinden. So entsteht zum Beispiel `common.resource` mit allem Gemeinsamen und `login.resource` mit den Login-Keywords.

Früher endeten Resource-Dateien oft auf `.robot` oder `.txt`. `.resource` ist heute üblich und macht klar, dass darin keine Tests stehen.
```

## Was zeigt die Konsole? {id=was-zeigt-die-konsole typ=vorhersage sprache=robot}

Neben `tests.robot` liegt `keywords.resource`.

```robot code
*** Settings ***
Resource    keywords.resource

*** Test Cases ***
Anmeldung
    Melde Benutzer An    anna
    Log To Console    weiter nach ${STARTSEITE}
```

```robot beilage keywords.resource
*** Variables ***
${STARTSEITE}    /home

*** Keywords ***
Melde Benutzer An
    [Arguments]    ${name}
    Log To Console    ${name} angemeldet
```

```text denkfehler
anna angemeldet
weiter nach ${STARTSEITE}
---
`${STARTSEITE}` kommt aus der Resource-Datei. Mit `Resource` sind ihre Variablen in der Testdatei bekannt.
```

```text denkfehler
weiter nach /home
---
Das Keyword `Melde Benutzer An` aus der Resource-Datei schreibt zuerst `anna angemeldet`.
```

```markdown erklaerung
`Resource    keywords.resource` holt Keywords und Variablen in die Testdatei. Der Test meldet `anna angemeldet` und schreibt dann `weiter nach /home`.
```

## Was gehört nicht hinein? {id=was-gehoert-nicht-hinein typ=frage}

Welcher Abschnitt macht eine Resource-Datei ungültig?

```text wahl-richtig
`*** Test Cases ***`
```

```text wahl
`*** Variables ***`
---
Variablen in einer Resource-Datei sind üblich. Wer sie einbindet, kennt sie.
```

```text wahl
`*** Settings ***`
---
Eine Resource-Datei darf Libraries und andere Resource-Dateien einbinden. Dafür braucht sie `*** Settings ***`.
```

```markdown erklaerung
Eine Resource-Datei liefert Bausteine, keine Tests. Mit `*** Test Cases ***` meldet Robot Framework `Resource file with 'Test Cases' section is invalid.` und lädt keins ihrer Keywords.
```

## Wer gewinnt? {id=wer-gewinnt typ=frage niveau=einstieg,basis}

`Melde An` steht in `keywords.resource` und noch einmal in der Testdatei selbst. Welches läuft?

```text wahl-richtig
Das aus der Testdatei.
```

```text wahl
Das aus der Resource-Datei, weil sie zuerst eingebunden wird.
---
Keywords der eigenen Datei haben Vorrang vor eingebundenen.
```

```text wahl
Keins, Robot Framework meldet einen Konflikt.
---
Einen Konflikt gibt es nur zwischen zwei eingebundenen Quellen. Die eigene Datei gewinnt immer.
```

```markdown erklaerung
Robot Framework sucht zuerst in der eigenen Datei, dann in eingebundenen Resource-Dateien und Libraries. So kann eine Testdatei ein Keyword gezielt ersetzen.
```

## Die Resource-Datei einbinden {id=resource-einbinden typ=luecke sprache=robot}

**Aufgabe:** Binde `keywords.resource` ein. Ersetze die Lücke.

```robot start
*** Settings ***
Resource    ___

*** Test Cases ***
Anmeldung
    Melde Benutzer An    anna
```

```robot beilage keywords.resource
*** Keywords ***
Melde Benutzer An
    [Arguments]    ${name}
    Log To Console    ${name} angemeldet
```

```text tipp
Hinter `Resource` steht der Dateiname, genau wie unter dem Editor.
```

```python check
t = test("Anmeldung")
pruefe(t is not None and t["status"] == "PASS", f"Der Test ist noch rot: {t['message'] if t else ''}")
```

```robot loesung
*** Settings ***
Resource    keywords.resource

*** Test Cases ***
Anmeldung
    Melde Benutzer An    anna
```

```robot falsch
*** Settings ***
Resource    keywords.robot

*** Test Cases ***
Anmeldung
    Melde Benutzer An    anna
```

```markdown merksatz
`Resource    datei.resource` unter `*** Settings ***` holt Keywords und Variablen einer anderen Datei herein.
```

## Fehler finden: Tests in der Resource-Datei {id=fehler-finden-tests-in-resource typ=bug sprache=robot datei=keywords.resource}

Diesmal steht die **Resource-Datei** im Editor. Der Test daneben meldet `No keyword with name 'Melde Benutzer An' found.`, und unter den Fehlern steht `Resource file with 'Test Cases' section is invalid.`

**Aufgabe:** Korrigiere `keywords.resource`.

```robot start
*** Test Cases ***
Melde Benutzer An
    [Arguments]    ${name}
    Log To Console    ${name} angemeldet
```

```robot beilage tests.robot
*** Settings ***
Resource    keywords.resource

*** Test Cases ***
Anmeldung
    Melde Benutzer An    anna
```

```text tipp
In einer Resource-Datei stehen Keywords unter dem Abschnitt für Keywords.
```

```python check
t = test("Anmeldung")
pruefe(t is not None and t["status"] == "PASS", f"Der Test ist noch rot: {t['message'] if t else ''}")
pruefe("anna angemeldet" in ausgabe, "Das Keyword soll „anna angemeldet“ schreiben.")
```

```robot loesung
*** Keywords ***
Melde Benutzer An
    [Arguments]    ${name}
    Log To Console    ${name} angemeldet
```

```robot falsch
*** Keywords ***
Melde Benutzer An
    Log To Console    anna angemeldet
```

```markdown merksatz
Eine Resource-Datei hat `*** Keywords ***`, nie `*** Test Cases ***`. Sonst lädt Robot Framework keins ihrer Keywords.
```

## Eine Resource-Datei schreiben {id=eine-resource-datei-schreiben typ=schreiben sprache=robot datei=keywords.resource}

Die Testdatei daneben nutzt die Variable `${BASIS_URL}` und das Keyword `Adresse Für`.

**Aufgabe:** Schreib `keywords.resource`: Die Variable `${BASIS_URL}` hat den Wert `https://qa.example.test`. Das Keyword `Adresse Für` bekommt einen `${pfad}` und gibt `${BASIS_URL}${pfad}` zurück.

```robot start-einstieg
*** Variables ***
${BASIS_URL}    ___

*** Keywords ***
Adresse Für
    [Arguments]    ${pfad}
    RETURN    ___
```

```robot start
*** Variables ***
${BASIS_URL}    https://qa.example.test

# *** Keywords *** mit „Adresse Für“
```

```robot start-sicher
# Variable BASIS_URL und Keyword „Adresse Für“
```

```robot beilage tests.robot
*** Settings ***
Resource    keywords.resource

*** Test Cases ***
Login-Adresse
    ${url}=    Adresse Für    /login
    Should Be Equal    ${url}    https://qa.example.test/login

Basis
    Should Start With    ${BASIS_URL}    https://
```

```text tipp
Die Datei hat zwei Abschnitte: `*** Variables ***` und `*** Keywords ***`.
```

```text tipp
`RETURN    ${BASIS_URL}${pfad}` hängt den Pfad direkt an.
```

```python check
pruefe(len(tests) == 2 and all(t["status"] == "PASS" for t in tests), f"Beide Tests sollen grün sein: {[(t['name'], t['message']) for t in tests if t['status'] != 'PASS']}")
pruefe("*** Test Cases ***" not in code, "In eine Resource-Datei gehören keine Tests.")
```

```robot loesung
*** Variables ***
${BASIS_URL}    https://qa.example.test

*** Keywords ***
Adresse Für
    [Arguments]    ${pfad}
    RETURN    ${BASIS_URL}${pfad}
```

```robot richtig
*** Keywords ***
Adresse Für
    [Documentation]    Hängt einen Pfad an die Basisadresse.
    [Arguments]    ${pfad}
    VAR    ${url}    ${BASIS_URL}${pfad}
    RETURN    ${url}

*** Variables ***
${BASIS_URL}    https://qa.example.test
```

```robot falsch
*** Variables ***
${BASIS_URL}    https://qa.example.test

*** Keywords ***
Adresse Für
    [Arguments]    ${pfad}
    RETURN    https://qa.example.test
```

```robot falsch
*** Keywords ***
Adresse Für
    [Arguments]    ${pfad}
    RETURN    https://qa.example.test${pfad}
```

```markdown merksatz
In die Resource-Datei gehört, was mehrere Testdateien brauchen: Variablen und Keywords. Die Tests bleiben in den Testdateien.
```

## Herausforderung: zwei Resource-Dateien {id=herausforderung-zwei-resource-dateien typ=schreiben sprache=robot niveau=sicher}

Neben `tests.robot` liegen `login.resource` und `daten.resource`.

**Aufgabe:** Schreib den Test `Admin meldet sich an`: Er bindet beide Dateien ein, meldet mit `Melde An` den Benutzer `${ADMIN}` an und prüft mit `Should Be Equal`, dass die Rückgabe `Willkommen admin` ist.

```robot start
*** Test Cases ***
# Test „Admin meldet sich an“
```

```robot beilage login.resource
*** Keywords ***
Melde An
    [Arguments]    ${name}
    RETURN    Willkommen ${name}
```

```robot beilage daten.resource
*** Variables ***
${ADMIN}    admin
```

```text tipp
Zwei Zeilen `Resource` unter `*** Settings ***`, eine pro Datei.
```

```python check
t = test("Admin meldet sich an")
pruefe(t is not None, "Der Test soll „Admin meldet sich an“ heißen.")
pruefe(t["status"] == "PASS", f"Dein Test ist rot: {t['message']}")
pruefe("${ADMIN}" in code, "Melde den Benutzer ${ADMIN} aus daten.resource an.")
pruefe(benutzt(t, "Melde An"), "Nutze Melde An aus login.resource.")
pruefe(not ungeprueft(), f"Diese Tests prüfen nichts mehr: {ungeprueft()}. Lass die Prüfungen stehen (Should …, Get … mit ==, Wait For …).")
```

```robot loesung
*** Settings ***
Resource    login.resource
Resource    daten.resource

*** Test Cases ***
Admin meldet sich an
    ${gruss}=    Melde An    ${ADMIN}
    Should Be Equal    ${gruss}    Willkommen admin
```

```robot richtig
*** Settings ***
Resource    daten.resource
Resource    login.resource

*** Test Cases ***
Admin meldet sich an
    ${gruss}    Melde An    ${ADMIN}
    Should Be Equal    ${gruss}    Willkommen ${ADMIN}
```

```robot falsch
*** Settings ***
Resource    login.resource

*** Test Cases ***
Admin meldet sich an
    ${gruss}=    Melde An    ${ADMIN}
    Should Be Equal    ${gruss}    Willkommen admin
```

```markdown merksatz
Jede Resource-Datei bekommt ihre eigene `Resource`-Zeile. Danach stehen Keywords und Variablen aus allen zusammen zur Verfügung.
```

## Wiederholung {typ=karten}

```robot karte
*** Variables ***
${ZIEL}    /home

*** Test Cases ***
T
    Log To Console    weiter nach ${ZIEL}
```

```robot karte
*** Test Cases ***
T
    Melde An

*** Keywords ***
Melde An
    Log To Console    eigene Datei gewinnt
```

## Einstufung: Resource einbinden {id=einstufung-resource-einbinden typ=luecke sprache=robot zweck=einstufung}

**Aufgabe:** Das Keyword liegt in `login.resource`. Ersetze die Lücke.

```robot start
*** Settings ***
___    login.resource

*** Test Cases ***
Login
    Melde An    anna
```

```robot beilage login.resource
*** Keywords ***
Melde An
    [Arguments]    ${name}
    Log    ${name}
```

```python check
t = test("Login")
pruefe(t is not None and t["status"] == "PASS", f"Der Test ist noch rot: {t['message'] if t else ''}")
```

```robot loesung
*** Settings ***
Resource    login.resource

*** Test Cases ***
Login
    Melde An    anna
```

```robot falsch
*** Settings ***
Library    login.resource

*** Test Cases ***
Login
    Melde An    anna
```
