---
titel: Resource-Dateien – Keywords für mehrere Testdateien
dauer_min: 35
version: 3
fuehrt_ein: [rf-resources]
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

```text tipp
Öffne die Beilage `keywords.resource`: Was macht `Melde Benutzer An`, und welchen Wert hat `${STARTSEITE}`?
```

```text tipp
Mit `Resource` sind Keywords und Variablen der Datei in der Testdatei bekannt. Das Keyword schreibt zuerst.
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

## Eine Resource-Datei schreiben {id=eine-resource-datei-schreiben typ=schreiben sprache=robot datei=konto.resource}

Die Tests zum Konto stehen fertig in `tests.robot`. Ihre Keywords sollen in `konto.resource` liegen, damit auch andere Testdateien sie nutzen können. Diese Datei steht im Editor.

**Aufgabe:** Ergänze `konto.resource`:

- Das Keyword `Melde Kunden An` ist schon da.
- Schreib das Keyword `Punkte Sollten Sein`: Es bekommt `${erwartet}` und prüft damit den Text in `id=punkte`.

```robot start-einstieg
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Keywords ***
Melde Kunden An
    [Arguments]    ${name}    ${passwort}=geheim
    New Page     konto.html
    Fill Text    id=benutzer    ${name}
    Fill Text    id=passwort    ${passwort}
    Click        id=anmelden

Punkte Sollten Sein
    [Arguments]    ___
    Get Text     id=punkte    ==    ___
```

```robot start
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Keywords ***
Melde Kunden An
    [Arguments]    ${name}    ${passwort}=geheim
    New Page     konto.html
    Fill Text    id=benutzer    ${name}
    Fill Text    id=passwort    ${passwort}
    Click        id=anmelden

# Keyword „Punkte Sollten Sein“
```

```robot start-sicher
*** Settings ***
Library    Uebungsbrowser    timeout=2s

# Keywords „Melde Kunden An“ und „Punkte Sollten Sein“
```

```robot beilage tests.robot
*** Settings ***
Resource         konto.resource
Test Teardown    Close Page

*** Test Cases ***
Anna sieht ihren Gruß
    Melde Kunden An    anna
    Get Text     id=gruss    ==    Hallo anna

Ben sieht seine Punkte
    Melde Kunden An    ben
    Punkte Sollten Sein    120 Punkte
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
Öffne `tests.robot` daneben: Dort siehst du, wie das Keyword aufgerufen wird und welchen Wert es bekommt.
```

```text tipp
Zwei Zeilen reichen: `[Arguments]    ${erwartet}` und `Get Text     id=punkte    ==    ${erwartet}`.
```

```python check
pruefe("*** Test Cases ***" not in code, "In eine Resource-Datei gehören keine Tests.")
pruefe(len(tests) == 2 and alle_gruen(), f"Noch rot: {rote()}")
pruefe("Ben sieht seine Punkte" in rote_auf("konto.html", {"120 Punkte": "0 Punkte"}), "Zeigt die Seite andere Punkte, bleibt der Test grün. Vergleiche id=punkte mit ==    ${erwartet}.")
```

```robot loesung
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Keywords ***
Melde Kunden An
    [Arguments]    ${name}    ${passwort}=geheim
    New Page     konto.html
    Fill Text    id=benutzer    ${name}
    Fill Text    id=passwort    ${passwort}
    Click        id=anmelden

Punkte Sollten Sein
    [Arguments]    ${erwartet}
    Get Text     id=punkte    ==    ${erwartet}
```

```robot richtig
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Keywords ***
Punkte Sollten Sein
    [Documentation]    Prüft den Punktestand.
    [Arguments]    ${erwartet}
    ${text}=    Get Text    id=punkte
    Should Be Equal    ${text}    ${erwartet}

Melde Kunden An
    [Arguments]    ${name}    ${passwort}=geheim
    New Page     konto.html
    Fill Text    id=benutzer    ${name}
    Fill Text    id=passwort    ${passwort}
    Click        id=anmelden
```

```robot falsch
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Keywords ***
Melde Kunden An
    [Arguments]    ${name}    ${passwort}=geheim
    New Page     konto.html
    Fill Text    id=benutzer    ${name}
    Fill Text    id=passwort    ${passwort}
    Click        id=anmelden

Punkte Sollten Sein
    [Arguments]    ${erwartet}
    Get Text     id=punkte
```

```robot falsch
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Keywords ***
Melde Kunden An
    [Arguments]    ${name}    ${passwort}=geheim
    New Page     konto.html
    Fill Text    id=benutzer    ${name}
    Fill Text    id=passwort    ${passwort}
    Click        id=anmelden

Punkte Sollten Sein
    Get Text     id=punkte    ==    120 Punkte
```

```markdown merksatz
In die Resource-Datei gehört, was mehrere Testdateien brauchen: Libraries, Variablen und Keywords. Die Tests bleiben in den Testdateien.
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
