---
titel: Setup und Teardown – vorbereiten und aufräumen
dauer_min: 30
version: 3
fuehrt_ein: [rf-setup]
ziele:
  - Vorbereitung und Aufräumen mit Suite- und Test-Setup und -Teardown trennen
  - Vorhersagen, in welcher Reihenfolge Setups, Tests und Teardowns laufen
  - Tests so bauen, dass sie auch nach einem Fehler aufräumen
---

## Vorbereiten und aufräumen {id=vorbereiten-und-aufraeumen typ=info}

Viele Tests brauchen dieselbe Vorbereitung: Browser starten, anmelden, Testdaten anlegen. Hinterher soll aufgeräumt werden, auch wenn der Test rot war. Dafür gibt es vier Einstellungen:

```robot
*** Settings ***
Suite Setup       Log To Console    Testumgebung prüfen
Suite Teardown    Log To Console    Testumgebung freigeben
Test Setup        Log To Console    anmelden
Test Teardown     Räume Auf

*** Test Cases ***
Bestellung anlegen
    Log To Console    Bestellung angelegt

Bestellung ohne Anmeldung
    [Setup]    NONE
    Log To Console    ohne Anmeldung

*** Keywords ***
Räume Auf
    Run Keyword If Test Failed    Log To Console    rot: ${TEST NAME}
    Log To Console    abmelden
```

- **Suite Setup** läuft einmal vor allen Tests der Suite, **Suite Teardown** einmal danach.
- **Test Setup** und **Test Teardown** laufen vor und nach *jedem* Test.
- Ein Test kann mit `[Setup]` und `[Teardown]` eigene festlegen. Sie ersetzen die aus den Einstellungen; `NONE` schaltet sie für diesen Test ab.
- Für mehrere Schritte schreibst du ein Keyword wie `Räume Auf`.

Ein Teardown läuft *immer*, auch wenn der Test rot war. Scheitert darin ein Schritt, laufen die übrigen trotzdem weiter. Scheitert dagegen das Suite Setup, laufen die Tests gar nicht erst: Sie sind alle rot mit `Parent suite setup failed`.

```markdown hintergrund
`Run Keyword If Test Failed` gibt es nur im Test Teardown. Ein Bildschirmfoto bei jedem roten Test ist im Log viel wert; bei grünen Tests bläht es das Log nur auf. In einer Web-Suite steht dort `Take Screenshot` aus der Browser Library.

`${TEST NAME}` und `${TEST MESSAGE}` sind eingebaute Variablen: der Name des laufenden Tests und seine Fehlermeldung.

Setup und Teardown in einer `__init__.robot` wirken auf alle Suiten im Ordner darunter, etwa ein Suite Setup, das einmal für alle Tests die Testumgebung prüft.
```

## Was zeigt die Konsole? {id=was-zeigt-die-konsole typ=vorhersage sprache=robot}

```robot code
*** Settings ***
Suite Setup       Log To Console    S-Start
Suite Teardown    Log To Console    S-Ende
Test Setup        Log To Console    T-Start
Test Teardown     Log To Console    T-Ende

*** Test Cases ***
Erster
    Log To Console    erster

Zweiter
    Log To Console    zweiter
```

```text denkfehler
S-Start
T-Start
erster
zweiter
T-Ende
S-Ende
---
Test Setup und Test Teardown laufen um **jeden** Test herum, nicht einmal um alle.
```

```text denkfehler
T-Start
S-Start
erster
T-Ende
T-Start
zweiter
S-Ende
T-Ende
---
Die Suite umschließt die Tests: Ihr Setup kommt zuerst, ihr Teardown zuletzt.
```

```text tipp
Zeichne die Klammern: Die Suite umschließt beide Tests, jeder Test hat seine eigenen Klammern.
```

```text tipp
Test Setup und Test Teardown laufen um jeden Test, Suite Setup und Suite Teardown einmal ganz außen.
```

```markdown erklaerung
Die Suite rahmt alles ein, jeder Test hat seinen eigenen Rahmen aus Test Setup und Test Teardown. Im Log stehen Setup und Teardown als eigene Zeilen über und unter den Schritten jedes Tests.
```

## Aufräumen nach einem Fehler {id=aufraeumen-nach-einem-fehler typ=frage}

Was schreibt dieser Test in die Konsole, und welches Ergebnis hat er?

```robot
*** Test Cases ***
Bestellung anlegen
    [Teardown]    Räume Auf
    Log To Console    angelegt
    Fail    Preis falsch

*** Keywords ***
Räume Auf
    Log To Console    Testdaten löschen
    Log To Console    abmelden
```

```text wahl-richtig
`angelegt`, `Testdaten löschen`, `abmelden`. Der Test ist rot mit `Preis falsch`.
```

```text wahl
`angelegt`. Nach dem Fehler läuft nichts mehr.
---
Im Test selbst läuft nach dem Fehler nichts mehr, der Teardown aber schon. Dafür ist er da.
```

```text wahl
`angelegt`, `Testdaten löschen`, `abmelden`. Der Test ist grün, weil der Teardown geklappt hat.
---
Ein gelungener Teardown macht einen roten Test nicht grün. Er räumt nur auf.
```

```markdown erklaerung
Der Teardown läuft immer. Er sorgt dafür, dass ein roter Test keine Reste hinterlässt, an denen der nächste Test scheitert. Scheitert ein Schritt im Teardown, laufen die restlichen trotzdem, und der Test meldet zusätzlich `Teardown failed`.
```

## Wenn die Vorbereitung scheitert {id=wenn-die-vorbereitung-scheitert typ=frage niveau=einstieg,basis}

Das Suite Setup einer Suite mit zwanzig Tests scheitert mit `Datenbank nicht erreichbar`. Was zeigt der Report?

```text wahl-richtig
Alle zwanzig Tests rot, jeder mit `Parent suite setup failed:` und der Meldung. Keiner ist gelaufen.
```

```text wahl
Die Tests laufen trotzdem, und die, die die Datenbank nicht brauchen, werden grün.
---
Robot Framework startet keinen Test, wenn das Suite Setup gescheitert ist. Die Vorbereitung gilt als Voraussetzung für alle.
```

```text wahl
Gar nichts, die Suite wird übersprungen und taucht im Report nicht auf.
---
Die Tests erscheinen im Report, alle rot und mit dem Grund. So sieht man sofort, dass die Vorbereitung das Problem war.
```

```markdown erklaerung
Ein gescheitertes Suite Setup erspart zwanzig verwirrende Folgefehler: Statt zwanzig verschiedener Meldungen steht überall derselbe Grund. Darum gehört eine Prüfung der Testumgebung gern ins Suite Setup.
```

## Ein Setup für alle Tests {id=ein-setup-fuer-alle-tests typ=luecke sprache=robot}

**Aufgabe:** Vor jedem Test soll `anmelden` in der Konsole stehen. Ersetze die Lücke.

```robot start
*** Settings ***
___    Log To Console    anmelden

*** Test Cases ***
Startseite
    Log To Console    Startseite ok

Profil
    Log To Console    Profil ok
```

```text tipp
Vor jedem Test, nicht einmal vor der ganzen Suite.
```

```python check
pruefe(alle_gruen(), "Beide Tests sollen grün sein.")
pruefe(ausgabe.count("anmelden") == 2, f"„anmelden“ soll vor jedem Test stehen, also zweimal. Gefunden: {ausgabe.count('anmelden')}")
```

```robot loesung
*** Settings ***
Test Setup    Log To Console    anmelden

*** Test Cases ***
Startseite
    Log To Console    Startseite ok

Profil
    Log To Console    Profil ok
```

```robot falsch
*** Settings ***
Suite Setup    Log To Console    anmelden

*** Test Cases ***
Startseite
    Log To Console    Startseite ok

Profil
    Log To Console    Profil ok
```

```markdown merksatz
`Test Setup` läuft vor jedem Test, `Suite Setup` einmal vor allen.
```

## Fehler finden: Aufräumen nur bei Erfolg {id=fehler-finden-aufraeumen typ=bug sprache=robot}

Wenn `Bestellung prüfen` rot ist, bleibt die Testbestellung liegen: `abmelden` erscheint nicht in der Konsole.

**Aufgabe:** Sorge dafür, dass `Räume Auf` auch nach einem Fehler läuft. Die Schritte des Tests und das Keyword bleiben.

```robot start
*** Test Cases ***
Bestellung prüfen
    Log To Console    Bestellung angelegt
    Should Be Equal    19.99    19,99
    Räume Auf

*** Keywords ***
Räume Auf
    Log To Console    Bestellung gelöscht
    Log To Console    abmelden
```

```text tipp
Schritte nach einem Fehler laufen nicht mehr. Welche Einstellung läuft trotzdem?
```

```python check
t = test("Bestellung prüfen")
pruefe(t is not None and t["status"] == "FAIL", "Der Test soll rot bleiben: Der Preisvergleich ist ein echter Fehler.")
pruefe("abmelden" in ausgabe, "„abmelden“ soll auch nach dem Fehler in der Konsole stehen.")
pruefe("Teardown" in code, "Ruf Räume Auf als Teardown auf.")
pruefe("19,99" in code, "Ändere nicht den Vergleich: Der Fehler soll sichtbar bleiben.")
```

```robot loesung
*** Test Cases ***
Bestellung prüfen
    [Teardown]    Räume Auf
    Log To Console    Bestellung angelegt
    Should Be Equal    19.99    19,99

*** Keywords ***
Räume Auf
    Log To Console    Bestellung gelöscht
    Log To Console    abmelden
```

```robot richtig
*** Settings ***
Test Teardown    Räume Auf

*** Test Cases ***
Bestellung prüfen
    Log To Console    Bestellung angelegt
    Should Be Equal    19.99    19,99

*** Keywords ***
Räume Auf
    Log To Console    Bestellung gelöscht
    Log To Console    abmelden
```

```robot falsch
*** Test Cases ***
Bestellung prüfen
    Log To Console    Bestellung angelegt
    Should Be Equal    19.99    19.99
    Räume Auf

*** Keywords ***
Räume Auf
    Log To Console    Bestellung gelöscht
    Log To Console    abmelden
```

```markdown merksatz
Aufräumen gehört in den Teardown, nicht ans Ende des Tests. Nur der Teardown läuft auch nach einem Fehler.
```

## Anmelden vor jedem Test {id=anmelden-vor-jedem-test typ=schreiben sprache=robot}

Beide Tests brauchen eine angemeldete Kundin. Das Keyword dafür gibt es schon, nur ruft es niemand auf. Darum sind beide rot.

**Aufgabe:** Ergänze in `*** Settings ***` zwei Zeilen. Die Tests bleiben, wie sie sind.

- Vor jedem Test läuft `Melde Kunden An` mit `anna`.
- Nach jedem Test schließt `Close Page` die Seite.

```robot start-einstieg
*** Settings ***
Library    Uebungsbrowser    timeout=2s
Test Setup       ___    anna
Test Teardown    ___

*** Test Cases ***
Gruß erscheint
    Get Text     id=gruss    ==    Hallo anna

Punkte werden angezeigt
    Get Text     id=punkte    ==    120 Punkte

*** Keywords ***
Melde Kunden An
    [Arguments]    ${name}    ${passwort}=geheim
    New Page     konto.html
    Fill Text    id=benutzer    ${name}
    Fill Text    id=passwort    ${passwort}
    Click        id=anmelden
```

```robot start
*** Settings ***
Library    Uebungsbrowser    timeout=2s
# Test Setup
Test Teardown    Close Page

*** Test Cases ***
Gruß erscheint
    Get Text     id=gruss    ==    Hallo anna

Punkte werden angezeigt
    Get Text     id=punkte    ==    120 Punkte

*** Keywords ***
Melde Kunden An
    [Arguments]    ${name}    ${passwort}=geheim
    New Page     konto.html
    Fill Text    id=benutzer    ${name}
    Fill Text    id=passwort    ${passwort}
    Click        id=anmelden
```

```robot start-sicher
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Gruß erscheint
    Get Text     id=gruss    ==    Hallo anna

Punkte werden angezeigt
    Get Text     id=punkte    ==    120 Punkte

*** Keywords ***
Melde Kunden An
    [Arguments]    ${name}    ${passwort}=geheim
    New Page     konto.html
    Fill Text    id=benutzer    ${name}
    Fill Text    id=passwort    ${passwort}
    Click        id=anmelden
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
Hinter `Test Setup` steht ein Keyword mit seinen Argumenten, genau wie ein Schritt im Test.
```

```text tipp
`Test Setup    Melde Kunden An    anna` und darunter `Test Teardown    Close Page`.
```

```python check
pruefe(len(tests) == 2, f"Lass die zwei Tests, wie sie sind. Gefunden: {namen()}")
pruefe(alle_gruen(), f"Noch rot: {rote()}")
einstellungen = code.split("*** Test Cases ***")[0]
pruefe("Test Setup" in einstellungen and "Melde Kunden An" in einstellungen, "Ruf Melde Kunden An mit Test Setup in *** Settings *** auf, nicht in den Tests.")
pruefe("Test Teardown" in einstellungen and "Close Page" in einstellungen, "Es fehlt noch Test Teardown mit Close Page.")
in_tests = code.split("*** Test Cases ***")[1].split("*** Keywords ***")[0]
pruefe("Melde Kunden An" not in in_tests, "In den Tests steht die Anmeldung nicht mehr, sie läuft über das Test Setup.")
pruefe(len(rote_auf("konto.html", {"Hallo {benutzer}": "Fehler", "120 Punkte": "0 Punkte"})) == 2, "Lass die Prüfungen in den Tests stehen.")
```

```robot loesung
*** Settings ***
Library    Uebungsbrowser    timeout=2s
Test Setup       Melde Kunden An    anna
Test Teardown    Close Page

*** Test Cases ***
Gruß erscheint
    Get Text     id=gruss    ==    Hallo anna

Punkte werden angezeigt
    Get Text     id=punkte    ==    120 Punkte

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
Test Teardown    Close Page
Test Setup       Melde Kunden An    name=anna    passwort=geheim

*** Test Cases ***
Gruß erscheint
    Get Text     id=gruss    ==    Hallo anna

Punkte werden angezeigt
    Get Text     id=punkte    ==    120 Punkte

*** Keywords ***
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
Suite Setup      Melde Kunden An    anna
Test Teardown    Close Page

*** Test Cases ***
Gruß erscheint
    Get Text     id=gruss    ==    Hallo anna

Punkte werden angezeigt
    Get Text     id=punkte    ==    120 Punkte

*** Keywords ***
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

*** Test Cases ***
Gruß erscheint
    Melde Kunden An    anna
    Get Text     id=gruss    ==    Hallo anna

Punkte werden angezeigt
    Melde Kunden An    anna
    Get Text     id=punkte    ==    120 Punkte

*** Keywords ***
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
Test Setup       Melde Kunden An    anna

*** Test Cases ***
Gruß erscheint
    Get Text     id=gruss    ==    Hallo anna

Punkte werden angezeigt
    Get Text     id=punkte    ==    120 Punkte

*** Keywords ***
Melde Kunden An
    [Arguments]    ${name}    ${passwort}=geheim
    New Page     konto.html
    Fill Text    id=benutzer    ${name}
    Fill Text    id=passwort    ${passwort}
    Click        id=anmelden
```

```markdown merksatz
Was jeder Test vorher braucht, steht einmal im `Test Setup`. Die Tests darunter prüfen nur noch.
```

## Herausforderung: ein Bildschirmfoto nur bei Rot {id=herausforderung-bildschirmfoto typ=schreiben sprache=robot niveau=sicher}

Statt eines echten Bildschirmfotos schreibt das Keyword `Foto Machen` nur eine Zeile in die Konsole.

**Aufgabe:** Ergänze einen `Test Teardown`, der `Foto Machen` nur für rote Tests aufruft und danach bei allen Tests `abmelden` schreibt. Schreib dafür ein Keyword `Nach Dem Test`.

```robot start
*** Settings ***
# Test Teardown

*** Test Cases ***
Startseite
    Should Be Equal    Start    Start

Preis
    Should Be Equal    19.99    19,99

*** Keywords ***
Foto Machen
    Log To Console    Foto von ${TEST NAME}
```

```text tipp
`Run Keyword If Test Failed    Foto Machen` ruft das Keyword nur nach einem roten Test auf.
```

```python check
pruefe(test("Preis")["status"] == "FAIL" and test("Startseite")["status"] == "PASS", "Startseite bleibt grün, Preis bleibt rot.")
pruefe("Foto von Preis" in ausgabe, "Nach dem roten Test „Preis“ soll das Foto kommen.")
pruefe("Foto von Startseite" not in ausgabe, "Nach dem grünen Test „Startseite“ soll kein Foto kommen.")
pruefe(ausgabe.count("abmelden") == 2, "„abmelden“ soll nach jedem Test erscheinen.")
pruefe(steht_im_code("Nach Dem Test") and steht_im_code("Run Keyword If Test Failed"), "Schreib das Keyword Nach Dem Test mit Run Keyword If Test Failed.")
```

```robot loesung
*** Settings ***
Test Teardown    Nach Dem Test

*** Test Cases ***
Startseite
    Should Be Equal    Start    Start

Preis
    Should Be Equal    19.99    19,99

*** Keywords ***
Foto Machen
    Log To Console    Foto von ${TEST NAME}

Nach Dem Test
    Run Keyword If Test Failed    Foto Machen
    Log To Console    abmelden
```

```robot richtig
*** Settings ***
Test Teardown    Nach Dem Test

*** Test Cases ***
Startseite
    Should Be Equal    Start    Start

Preis
    Should Be Equal    19.99    19,99

*** Keywords ***
Foto Machen
    Log To Console    Foto von ${TEST NAME}

Nach Dem Test
    Log To Console    abmelden
    Run Keyword If Test Failed    Foto Machen
```

```robot falsch
*** Settings ***
Test Teardown    Nach Dem Test

*** Test Cases ***
Startseite
    Should Be Equal    Start    Start

Preis
    Should Be Equal    19.99    19,99

*** Keywords ***
Foto Machen
    Log To Console    Foto von ${TEST NAME}

Nach Dem Test
    Foto Machen
    Log To Console    abmelden
```

```markdown merksatz
`Run Keyword If Test Failed` steht im Test Teardown und sammelt Beweise nur dann, wenn sie gebraucht werden.
```

## Wiederholung {typ=karten}

```robot karte
*** Settings ***
Test Setup    Log To Console    vor
*** Test Cases ***
A
    Log To Console    a
B
    Log To Console    b
```

```robot karte
*** Test Cases ***
T
    [Teardown]    Log To Console    weg
    Log To Console    los
```

## Einstufung: Teardown statt letzter Schritt {id=einstufung-teardown typ=bug sprache=robot zweck=einstufung}

**Aufgabe:** Auch wenn der Vergleich scheitert, soll `Sitzung geschlossen` in der Konsole stehen. Der Test bleibt rot.

```robot start
*** Test Cases ***
Titel prüfen
    Log To Console    Sitzung offen
    Should Be Equal    Start    Startseite
    Log To Console    Sitzung geschlossen
```

```python check
t = test("Titel prüfen")
pruefe(t is not None and t["status"] == "FAIL", "Der Test soll rot bleiben.")
pruefe("Sitzung geschlossen" in ausgabe and "Teardown" in code, "Schließe die Sitzung im Teardown.")
```

```robot loesung
*** Test Cases ***
Titel prüfen
    [Teardown]    Log To Console    Sitzung geschlossen
    Log To Console    Sitzung offen
    Should Be Equal    Start    Startseite
```

```robot falsch
*** Test Cases ***
Titel prüfen
    Log To Console    Sitzung offen
    Log To Console    Sitzung geschlossen
    Should Be Equal    Start    Startseite
```
