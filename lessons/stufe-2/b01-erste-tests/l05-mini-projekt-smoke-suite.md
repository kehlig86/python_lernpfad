---
id: s2-b01-l05
titel: "Mini-Projekt: Smoke-Suite lesen und reparieren"
art: projekt
stufe: 2
block: 1
block_titel: Erste Tests
nummer: 5
dauer_min: 40
version: 1
fuehrt_ein: []
braucht: [print, strings, kommentare, variablen, zahlen, rechnen, bool, type, typumwandlung, objekte, methoden, f-strings, listen, index, len, in, listen-aendern, slicing, dict, get, tupel, sets, verschachtelt, vergleiche, bool-logik, if, einrueckung, for, range, while, schleifen-steuerung, zaehlmuster, assert, comprehensions, funktionen, return, parameter, scope, module, eigene-module, exceptions, raise, dateien, with, dateien-schreiben, json, klassen, self, zustand, klassen-design, debugging, venv, pip, rf-testfall, rf-libraries, rf-ausfuehren, rf-log]
ziele:
  - Eine fremde Testsuite lesen und ihre Ausgabe vorhersagen
  - Fehler in fremden Tests finden und beheben, ohne die Erwartungen zu ändern
  - Eine bestehende Suite um einen Test erweitern
---

## Die Smoke-Suite {id=die-smoke-suite typ=info niveau=einstieg}

Ein Kollege hat eine kleine **Smoke-Suite** angelegt: Tests, die nach jedem Deployment kurz prüfen, ob das Wichtigste läuft. Du übernimmst sie. Sie nutzt alles aus diesem Block: Abschnitte, Keywords aus BuiltIn, `Collections` und `String`, Rückgabewerte, `Log To Console` und `Set Test Message`.

Lies die Suite zuerst ganz, Test für Test. Frag dich bei jedem Schritt: Welches Keyword, welche Argumente, was wird gespeichert?

## Was zeigt die Konsole? {id=was-zeigt-die-konsole typ=vorhersage sprache=robot}

So sieht die Suite heute aus. Alle Tests sind grün. Was schreibt sie mit `Log To Console`?

```robot code
*** Settings ***
Library    Collections
Library    String

*** Test Cases ***
Startseite erreichbar
    ${titel}=    Set Variable    Stage Client - Anmeldung
    Should Contain    ${titel}    Anmeldung
    Log To Console    Startseite ok

Anmeldung Admin
    ${rolle}=    Convert To Upper Case    admin
    Should Be Equal    ${rolle}    ADMIN
    Log To Console    ${rolle} ok

Umgebungen vollständig
    ${umgebungen}=    Split String    INT,QA,PROD    ,
    ${anzahl}=    Get Length    ${umgebungen}
    Should Be Equal As Integers    ${anzahl}    3
    List Should Contain Value    ${umgebungen}    QA
    Log To Console    ${anzahl} Umgebungen

Version prüfen
    ${version}=    Set Variable    7.5.1
    Should Start With    ${version}    7.
    Set Test Message    Version ${version}
```

```text denkfehler
Startseite ok
admin ok
3 Umgebungen
---
`${rolle}` speichert den Rückgabewert von `Convert To Upper Case`, also `ADMIN`.
```

```text denkfehler
Startseite ok
ADMIN ok
3 Umgebungen
Version 7.5.1
---
`Set Test Message` schreibt nicht in die Konsole. Die Meldung steht im Log und im Report beim Test.
```

```markdown erklaerung
Die Tests laufen von oben nach unten. Drei schreiben in die Konsole: `Startseite ok`, `ADMIN ok` und `3 Umgebungen`. `Version prüfen` setzt nur die Meldung des Tests, die du im Log beim Test siehst.
```

## Welcher Test meldet was? {id=welcher-test-meldet-was typ=frage niveau=einstieg,basis}

Jemand ändert in `Umgebungen vollständig` die Zeile zu `Split String    INT,QA    ,`. Was meldet die Suite?

```text wahl-richtig
`Umgebungen vollständig` ist rot mit `2 != 3`, die anderen drei bleiben grün.
```

```text wahl
Alle Tests nach `Umgebungen vollständig` sind rot.
---
Jeder Test läuft für sich. Ein roter Test stoppt nur seine eigenen Schritte.
```

```text wahl
`Umgebungen vollständig` ist rot, weil `QA` fehlt.
---
`QA` ist noch in der Liste. Vorher scheitert schon die Anzahl: `Should Be Equal As Integers` vergleicht 2 mit 3.
```

```markdown erklaerung
Die Liste hat jetzt zwei Einträge. `Should Be Equal As Integers    ${anzahl}    3` scheitert mit `2 != 3`, und `List Should Contain Value` läuft gar nicht mehr (`NOT RUN`). Die Konsole meldet `4 tests, 3 passed, 1 failed`.
```

## Zwei Fehler in der Suite {id=zwei-fehler-in-der-suite typ=bug sprache=robot}

Nach einer Änderung sind zwei Tests rot. Die Erwartungen (`Anmeldung`, `3`) stimmen, der Fehler liegt in der Schreibweise.

**Aufgabe:** Mach alle vier Tests grün, ohne die erwarteten Werte zu ändern.

```robot start
*** Settings ***
Library    Collections
Library    String

*** Test Cases ***
Startseite erreichbar
    ${titel}=    Set Variable    Stage Client - Anmeldung
    Should Contain ${titel} Anmeldung
    Log To Console    Startseite ok

Anmeldung Admin
    ${rolle}=    Convert To Upper Case    admin
    Should Be Equal    ${rolle}    ADMIN
    Log To Console    ${rolle} ok

Umgebungen vollständig
    ${umgebungen}=    Split String    INT,QA,PROD    ,
    ${anzahl}=    Get Length    ${umgebungen}
    Should Be Equal    ${anzahl}    3
    List Should Contain Value    ${umgebungen}    QA
    Log To Console    ${anzahl} Umgebungen

Version prüfen
    ${version}=    Set Variable    7.5.1
    Should Start With    ${version}    7.
    Set Test Message    Version ${version}
```

```text tipp
Lies die beiden Fehlermeldungen. Eine nennt ein Keyword mit Argumenten im Namen, die andere `3 (integer) != 3 (string)`.
```

```text tipp
Zwischen Keyword und Argumenten gehören zwei Leerzeichen. Zahlen vergleicht `Should Be Equal As Integers`.
```

```python check
pruefe(len(tests) == 4, f"Die Suite soll weiter vier Tests haben, es sind {len(tests)}.")
for t in tests:
    pruefe(t["status"] == "PASS", f"„{t['name']}“ ist noch rot: {t['message']}")
pruefe(benutzt(test("Startseite erreichbar"), "Should Contain"), "„Startseite erreichbar“ soll weiter mit Should Contain prüfen.")
pruefe("Anmeldung" in code.split("Should Contain")[1].splitlines()[0], "Der Titel soll weiter Anmeldung enthalten.")
pruefe("3" in code.split("Get Length")[1].splitlines()[1], "Die erwartete Anzahl bleibt 3.")
```

```robot loesung
*** Settings ***
Library    Collections
Library    String

*** Test Cases ***
Startseite erreichbar
    ${titel}=    Set Variable    Stage Client - Anmeldung
    Should Contain    ${titel}    Anmeldung
    Log To Console    Startseite ok

Anmeldung Admin
    ${rolle}=    Convert To Upper Case    admin
    Should Be Equal    ${rolle}    ADMIN
    Log To Console    ${rolle} ok

Umgebungen vollständig
    ${umgebungen}=    Split String    INT,QA,PROD    ,
    ${anzahl}=    Get Length    ${umgebungen}
    Should Be Equal As Integers    ${anzahl}    3
    List Should Contain Value    ${umgebungen}    QA
    Log To Console    ${anzahl} Umgebungen

Version prüfen
    ${version}=    Set Variable    7.5.1
    Should Start With    ${version}    7.
    Set Test Message    Version ${version}
```

```robot falsch
*** Settings ***
Library    Collections
Library    String

*** Test Cases ***
Startseite erreichbar
    ${titel}=    Set Variable    Stage Client - Anmeldung
    Should Contain    ${titel}    Anmeldung
    Log To Console    Startseite ok

Anmeldung Admin
    ${rolle}=    Convert To Upper Case    admin
    Should Be Equal    ${rolle}    ADMIN
    Log To Console    ${rolle} ok

Umgebungen vollständig
    ${umgebungen}=    Split String    INT,QA,PROD    ,
    ${anzahl}=    Get Length    ${umgebungen}
    Should Be Equal    ${anzahl}    3
    List Should Contain Value    ${umgebungen}    QA
    Log To Console    ${anzahl} Umgebungen

Version prüfen
    ${version}=    Set Variable    7.5.1
    Should Start With    ${version}    7.
    Set Test Message    Version ${version}
```

```markdown merksatz
Bei mehreren roten Tests liest du jede Meldung für sich. Oft sind es kleine Ursachen: ein fehlendes Leerzeichen, Text statt Zahl.
```

## Neue Version {id=neue-version typ=aendern sprache=robot}

Das Team hat Version 8.0.0 ausgeliefert. Der Test `Version prüfen` soll das prüfen.

**Aufgabe:** Ändere `Version prüfen` so, dass er `8.0.0` speichert und prüft, dass die Version mit `8.` beginnt. Die anderen Tests bleiben, wie sie sind.

```robot start
*** Settings ***
Library    Collections
Library    String

*** Test Cases ***
Startseite erreichbar
    ${titel}=    Set Variable    Stage Client - Anmeldung
    Should Contain    ${titel}    Anmeldung
    Log To Console    Startseite ok

Anmeldung Admin
    ${rolle}=    Convert To Upper Case    admin
    Should Be Equal    ${rolle}    ADMIN
    Log To Console    ${rolle} ok

Umgebungen vollständig
    ${umgebungen}=    Split String    INT,QA,PROD    ,
    ${anzahl}=    Get Length    ${umgebungen}
    Should Be Equal As Integers    ${anzahl}    3
    List Should Contain Value    ${umgebungen}    QA
    Log To Console    ${anzahl} Umgebungen

Version prüfen
    ${version}=    Set Variable    7.5.1
    Should Start With    ${version}    7.
    Set Test Message    Version ${version}
```

```text tipp
Zwei Werte ändern sich: der gespeicherte Wert und der erwartete Anfang.
```

```python check
pruefe(len(tests) == 4 and all(t["status"] == "PASS" for t in tests), f"Alle vier Tests sollen grün sein: {[(t['name'], t['status']) for t in tests]}")
t = test("Version prüfen")
pruefe(t["message"] == "Version 8.0.0", f"Die Meldung des Tests soll „Version 8.0.0“ sein, sie ist „{t['message']}“.")
pruefe("8." in code.split("Should Start With")[1].splitlines()[0], "Prüfe mit Should Start With, dass die Version mit 8. beginnt.")
```

```robot loesung
*** Settings ***
Library    Collections
Library    String

*** Test Cases ***
Startseite erreichbar
    ${titel}=    Set Variable    Stage Client - Anmeldung
    Should Contain    ${titel}    Anmeldung
    Log To Console    Startseite ok

Anmeldung Admin
    ${rolle}=    Convert To Upper Case    admin
    Should Be Equal    ${rolle}    ADMIN
    Log To Console    ${rolle} ok

Umgebungen vollständig
    ${umgebungen}=    Split String    INT,QA,PROD    ,
    ${anzahl}=    Get Length    ${umgebungen}
    Should Be Equal As Integers    ${anzahl}    3
    List Should Contain Value    ${umgebungen}    QA
    Log To Console    ${anzahl} Umgebungen

Version prüfen
    ${version}=    Set Variable    8.0.0
    Should Start With    ${version}    8.
    Set Test Message    Version ${version}
```

```robot falsch
*** Settings ***
Library    Collections
Library    String

*** Test Cases ***
Startseite erreichbar
    ${titel}=    Set Variable    Stage Client - Anmeldung
    Should Contain    ${titel}    Anmeldung
    Log To Console    Startseite ok

Anmeldung Admin
    ${rolle}=    Convert To Upper Case    admin
    Should Be Equal    ${rolle}    ADMIN
    Log To Console    ${rolle} ok

Umgebungen vollständig
    ${umgebungen}=    Split String    INT,QA,PROD    ,
    ${anzahl}=    Get Length    ${umgebungen}
    Should Be Equal As Integers    ${anzahl}    3
    List Should Contain Value    ${umgebungen}    QA
    Log To Console    ${anzahl} Umgebungen

Version prüfen
    ${version}=    Set Variable    8.0.0
    Should Start With    ${version}    7.
    Set Test Message    Version ${version}
```

```markdown merksatz
Ändert sich die Anwendung, ändern sich die Erwartungen im Test. Gespeicherter Wert und Prüfung gehören zusammen.
```

## Ein Test für die Benutzer {id=ein-test-fuer-die-benutzer typ=schreiben sprache=robot}

**Aufgabe:** Ergänze die Suite um den Test `Benutzer vollständig`. Er legt mit `Create List` die Liste `admin`, `gast` an, prüft mit `Length Should Be`, dass es 2 sind, mit `List Should Contain Value`, dass `gast` dabei ist, und setzt die Meldung `2 Benutzer`.

```robot start-einstieg
*** Settings ***
Library    Collections
Library    String

*** Test Cases ***
Startseite erreichbar
    ${titel}=    Set Variable    Stage Client - Anmeldung
    Should Contain    ${titel}    Anmeldung
    Log To Console    Startseite ok

Umgebungen vollständig
    ${umgebungen}=    Split String    INT,QA,PROD    ,
    ${anzahl}=    Get Length    ${umgebungen}
    Should Be Equal As Integers    ${anzahl}    3
    List Should Contain Value    ${umgebungen}    QA
    Log To Console    ${anzahl} Umgebungen

Benutzer vollständig
    ${benutzer}=    Create List    admin    ___
    Length Should Be    ${benutzer}    ___
    List Should Contain Value    ${benutzer}    gast
    Set Test Message    ___
```

```robot start
*** Settings ***
Library    Collections
Library    String

*** Test Cases ***
Startseite erreichbar
    ${titel}=    Set Variable    Stage Client - Anmeldung
    Should Contain    ${titel}    Anmeldung
    Log To Console    Startseite ok

Umgebungen vollständig
    ${umgebungen}=    Split String    INT,QA,PROD    ,
    ${anzahl}=    Get Length    ${umgebungen}
    Should Be Equal As Integers    ${anzahl}    3
    List Should Contain Value    ${umgebungen}    QA
    Log To Console    ${anzahl} Umgebungen

Benutzer vollständig
    # Create List, Length Should Be, List Should Contain Value, Set Test Message
```

```robot start-sicher
*** Settings ***
Library    Collections
Library    String

*** Test Cases ***
Startseite erreichbar
    ${titel}=    Set Variable    Stage Client - Anmeldung
    Should Contain    ${titel}    Anmeldung
    Log To Console    Startseite ok

Umgebungen vollständig
    ${umgebungen}=    Split String    INT,QA,PROD    ,
    ${anzahl}=    Get Length    ${umgebungen}
    Should Be Equal As Integers    ${anzahl}    3
    List Should Contain Value    ${umgebungen}    QA
```

```text tipp
Ein neuer Test beginnt mit seinem Namen ganz links, nach einer Leerzeile.
```

```text tipp
`Length Should Be    ${benutzer}    2` zählt und prüft in einem Schritt.
```

```python check
t = test("Benutzer vollständig")
pruefe(t is not None, f"Es gibt noch keinen Test „Benutzer vollständig“. Gefunden: {[x['name'] for x in tests]}")
for kw in ["Create List", "Length Should Be", "List Should Contain Value", "Set Test Message"]:
    pruefe(benutzt(t, kw), f"Im Test fehlt noch {kw}.")
pruefe(t["status"] == "PASS", f"Dein Test ist rot: {t['message']}")
pruefe(t["message"] == "2 Benutzer", f"Die Meldung soll „2 Benutzer“ sein, sie ist „{t['message']}“.")
pruefe(all(x["status"] == "PASS" for x in tests), "Die anderen Tests sollen grün bleiben.")
pruefe(test("Startseite erreichbar") is not None and test("Umgebungen vollständig") is not None, "Lass die bisherigen Tests stehen.")
```

```robot loesung
*** Settings ***
Library    Collections
Library    String

*** Test Cases ***
Startseite erreichbar
    ${titel}=    Set Variable    Stage Client - Anmeldung
    Should Contain    ${titel}    Anmeldung
    Log To Console    Startseite ok

Umgebungen vollständig
    ${umgebungen}=    Split String    INT,QA,PROD    ,
    ${anzahl}=    Get Length    ${umgebungen}
    Should Be Equal As Integers    ${anzahl}    3
    List Should Contain Value    ${umgebungen}    QA
    Log To Console    ${anzahl} Umgebungen

Benutzer vollständig
    ${benutzer}=    Create List    admin    gast
    Length Should Be    ${benutzer}    2
    List Should Contain Value    ${benutzer}    gast
    Set Test Message    2 Benutzer
```

```robot richtig
*** Settings ***
Library    Collections
Library    String

*** Test Cases ***
Startseite erreichbar
    ${titel}=    Set Variable    Stage Client - Anmeldung
    Should Contain    ${titel}    Anmeldung
    Log To Console    Startseite ok

Umgebungen vollständig
    ${umgebungen}=    Split String    INT,QA,PROD    ,
    ${anzahl}=    Get Length    ${umgebungen}
    Should Be Equal As Integers    ${anzahl}    3
    List Should Contain Value    ${umgebungen}    QA

Benutzer vollständig
    ${benutzer}=    Create List    admin    gast
    List Should Contain Value    ${benutzer}    gast
    Length Should Be    ${benutzer}    2
    ${anzahl}=    Get Length    ${benutzer}
    Set Test Message    ${anzahl} Benutzer
```

```robot falsch
*** Settings ***
Library    Collections
Library    String

*** Test Cases ***
Startseite erreichbar
    ${titel}=    Set Variable    Stage Client - Anmeldung
    Should Contain    ${titel}    Anmeldung
    Log To Console    Startseite ok

Umgebungen vollständig
    ${umgebungen}=    Split String    INT,QA,PROD    ,
    ${anzahl}=    Get Length    ${umgebungen}
    Should Be Equal As Integers    ${anzahl}    3
    List Should Contain Value    ${umgebungen}    QA
    Log To Console    ${anzahl} Umgebungen
    ${benutzer}=    Create List    admin    gast
    Length Should Be    ${benutzer}    2
    List Should Contain Value    ${benutzer}    gast
    Set Test Message    2 Benutzer
```

```robot falsch
*** Settings ***
Library    Collections
Library    String

*** Test Cases ***
Startseite erreichbar
    ${titel}=    Set Variable    Stage Client - Anmeldung
    Should Contain    ${titel}    Anmeldung
    Log To Console    Startseite ok

Umgebungen vollständig
    ${umgebungen}=    Split String    INT,QA,PROD    ,
    ${anzahl}=    Get Length    ${umgebungen}
    Should Be Equal As Integers    ${anzahl}    3
    List Should Contain Value    ${umgebungen}    QA
    Log To Console    ${anzahl} Umgebungen

Benutzer vollständig
    ${benutzer}=    Create List    admin    gast
    Length Should Be    ${benutzer}    2
    List Should Contain Value    ${benutzer}    gast
```

```markdown merksatz
Eine Suite wächst Test für Test. Jeder neue Test steht für sich und lässt die anderen unverändert.
```

## Herausforderung: Hauptversion aus dem Text {id=herausforderung-hauptversion typ=schreiben sprache=robot niveau=sicher}

**Aufgabe:** Schreib den Test `Hauptversion ist 7`. Er zerlegt `7.5.1` mit `Split String` am Punkt, holt mit `Get From List` den ersten Teil und prüft mit `Should Be Equal As Integers`, dass er 7 ist. Zum Schluss schreibt er `Hauptversion 7` in die Konsole (mit der Variablen).

```robot start
*** Settings ***
Library    Collections
Library    String

*** Test Cases ***
# Test „Hauptversion ist 7“
```

```text tipp
`${teile}=    Split String    7.5.1    .` liefert die Liste `['7', '5', '1']`.
```

```python check
t = test("Hauptversion ist 7")
pruefe(t is not None, "Der Test soll „Hauptversion ist 7“ heißen.")
for kw in ["Split String", "Get From List", "Should Be Equal As Integers", "Log To Console"]:
    pruefe(benutzt(t, kw), f"Im Test fehlt noch {kw}.")
pruefe(t["status"] == "PASS", f"Dein Test ist rot: {t['message']}")
pruefe("Hauptversion 7" in ausgabe, "In der Konsole soll „Hauptversion 7“ stehen.")
```

```robot loesung
*** Settings ***
Library    Collections
Library    String

*** Test Cases ***
Hauptversion ist 7
    ${teile}=    Split String    7.5.1    .
    ${haupt}=    Get From List    ${teile}    0
    Should Be Equal As Integers    ${haupt}    7
    Log To Console    Hauptversion ${haupt}
```

```robot richtig
*** Settings ***
Library    String
Library    Collections

*** Test Cases ***
Hauptversion ist 7
    ${teile}    Split String    7.5.1    separator=.
    ${haupt}    Get From List    ${teile}    0
    Log To Console    Hauptversion ${haupt}
    Should Be Equal As Integers    ${haupt}    7
```

```robot falsch
*** Settings ***
Library    Collections
Library    String

*** Test Cases ***
Hauptversion ist 7
    ${teile}=    Split String    7.5.1    .
    ${haupt}=    Get From List    ${teile}    1
    Should Be Equal As Integers    ${haupt}    7
    Log To Console    Hauptversion ${haupt}
```

```markdown merksatz
Keywords lassen sich verketten: Der Rückgabewert des einen ist das Argument des nächsten.
```

## Wiederholung {typ=karten}

```robot karte
*** Settings ***
Library    String

*** Test Cases ***
Zerlegen
    ${teile}=    Split String    a-b-c    -
    Log To Console    ${teile}
```

```robot karte
*** Test Cases ***
Zwei Tests
    Log To Console    erster
Noch einer
    Log To Console    zweiter
```
