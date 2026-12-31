---
titel: Aufbau eines Tests
dauer_min: 30
version: 3
fuehrt_ein: [rf-testfall]
ziele:
  - Den Aufbau einer .robot-Datei mit Abschnitt, Testfällen und Keywords lesen
  - Trennzeichen richtig setzen und erklären, warum ein einzelnes Leerzeichen nicht trennt
  - Einen eigenen Test schreiben, ausführen und an der Konsole ablesen, was passiert ist
---

## Aufbau einer .robot-Datei {id=aufbau-einer-robot-datei typ=info}

Den ersten Test hast du gestartet. Jetzt schaust du dir an, woraus so eine Datei besteht. Sie endet auf `.robot` und ist in Abschnitte geteilt, die mit drei Sternen beginnen:

```robot
*** Settings ***
Library    Uebungsbrowser

*** Test Cases ***
Titel stimmt
    New Page     login.html
    Get Title    ==    Shop - Login
```

- `*** Settings ***` sagt, welche Libraries der Test benutzt. Eine **Library** ist eine Sammlung fertiger Befehle.
- `*** Test Cases ***` leitet die Tests ein. Der Name jedes Tests steht ganz links.
- Darunter, eingerückt, die Schritte. Jeder Schritt ist ein **Keyword**, gefolgt von seinen **Argumenten**: Bei `New Page     login.html` ist `New Page` das Keyword und `login.html` das Argument.
- Zwischen Keyword und Argumenten stehen *mindestens zwei Leerzeichen*. Üblich sind vier, damit man es sieht.

Der Editor färbt ein: Abschnitte wie `*** Test Cases ***` gelb, Variablen wie `${text}` blau, Kommentare grau.

```markdown hintergrund
Keyword-Namen sind unabhängig von Groß- und Kleinschreibung und Leerzeichen: `Should Be Equal`, `should be equal` und `ShouldBeEqual` meinen dasselbe. Üblich ist die Schreibweise mit großen Anfangsbuchstaben.

Ein einzelnes Leerzeichen gehört zum Text. Darum ist `Hallo Welt` **ein** Argument. Robot Framework trennt nur bei zwei oder mehr Leerzeichen oder einem Tabulator.

Es gibt noch drei weitere Abschnitte: `*** Variables ***`, `*** Keywords ***` und `*** Comments ***`. Sie kommen später dran.
```

## Werte speichern und vergleichen {id=werte-speichern-und-vergleichen typ=info}

Manche Keywords sind immer da, ganz ohne Library-Zeile und ohne Webseite. Drei davon brauchst du ständig:

```robot
*** Test Cases ***
Begrüßung stimmt
    ${text}=    Set Variable    Hallo Welt
    Should Be Equal    ${text}    Hallo Welt
    Log To Console    Alles gut
```

- `Set Variable` speichert einen Wert unter einem Namen. Variablen stehen in `${…}`. Ist eine im Editor nicht blau, stimmt meist eine Klammer nicht.
- `Should Be Equal` vergleicht zwei Werte.
- `Log To Console` schreibt etwas in die Konsole.

Ein Test ist grün (`PASS`), wenn alle Schritte durchlaufen. Scheitert ein Schritt, ist er rot (`FAIL`), und die folgenden Schritte dieses Tests laufen nicht mehr.

```markdown hintergrund
Diese Keywords kommen aus der Library BuiltIn, die Robot Framework von selbst lädt.

Das `=` hinter `${text}` ist freiwillig, auch `${text}    Set Variable    …` speichert den Wert. Mit `=` ist sofort klar, dass hier etwas gespeichert wird.
```

## Was zeigt die Konsole? {id=was-zeigt-die-konsole typ=vorhersage sprache=robot}

Die Datei hat zwei Tests. Was schreiben sie mit `Log To Console` in die Konsole? Eine Zeile pro `Log To Console`.

```robot code
*** Test Cases ***
Erster Test
    Log To Console    A
    Log    B

Zweiter Test
    Log To Console    C
```

```text denkfehler
A
B
C
---
`Log` schreibt nur ins Log, nicht in die Konsole. In die Konsole kommt nur, was `Log To Console` ausgibt.
```

```text denkfehler
C
A
---
Robot Framework führt die Tests in der Reihenfolge aus, in der sie in der Datei stehen.
```

```text tipp
Zähl nur die Zeilen mit `Log To Console`. Die Tests laufen von oben nach unten.
```

```text tipp
`Log` schreibt ins Log, nicht in die Konsole.
```

```markdown erklaerung
Die Tests laufen von oben nach unten. `Log To Console    A` schreibt `A`, `Log    B` landet nur im Log, dann schreibt der zweite Test `C`. `Log` ist trotzdem nützlich: Im Log siehst du später jeden Schritt mit seinen Meldungen.
```

## Ein Leerzeichen zu wenig {id=ein-leerzeichen-zu-wenig typ=frage}

Was meldet Robot Framework bei diesem Test?

```robot
*** Test Cases ***
Login-Seite
    Should Be Equal ${titel} Anmeldung
```

```text wahl-richtig
`No keyword with name 'Should Be Equal ${titel} Anmeldung' found.` und die Frage, ob zu wenig Leerzeichen gesetzt sind.
```

```text wahl
`${titel}` und `Anmeldung` sind nicht gleich.
---
So weit kommt es nicht: Mit nur einem Leerzeichen gibt es gar keine Argumente, alles ist ein einziger Keyword-Name.
```

```text wahl
Der Test ist grün, weil `Should Be Equal` nichts zu vergleichen bekommt.
---
Ein Keyword, das Robot Framework nicht findet, lässt den Test immer scheitern.
```

```text wahl
`Variable '${titel}' not found.`
---
Die Variable würde erst als Argument ausgewertet. Hier ist sie Teil des Keyword-Namens, und den sucht Robot Framework zuerst.
```

```markdown erklaerung
Robot Framework trennt erst bei zwei Leerzeichen. Die ganze Zeile wird zu einem Keyword-Namen, und so ein Keyword gibt es nicht. Robot Framework ahnt das sogar und fragt, ob du `BuiltIn.Should Be Equal` gemeint und zu wenig Leerzeichen gesetzt hast. Nennt eine Meldung einen Namen mit Argumenten darin, fehlen fast immer Leerzeichen.
```

## Was läuft noch nach einem Fehler? {id=was-laeuft-noch typ=frage niveau=einstieg,basis}

Die Datei hat zwei Tests. Welche Buchstaben erscheinen in der Konsole?

```robot
*** Test Cases ***
Erster Test
    Log To Console    A
    Should Be Equal    1    2
    Log To Console    B

Zweiter Test
    Log To Console    C
```

```text wahl-richtig
`A` und `C`
```

```text wahl
Nur `A`
---
Ein fehlgeschlagener Test stoppt nur sich selbst. Der zweite Test läuft trotzdem.
```

```text wahl
`A`, `B` und `C`
---
Nach dem gescheiterten Schritt läuft im selben Test nichts mehr. `B` erscheint nie.
```

```markdown erklaerung
`Should Be Equal    1    2` scheitert, der erste Test bricht dort ab und ist `FAIL`. Der zweite Test startet unabhängig davon und ist `PASS`. Die Konsole meldet `2 tests, 1 passed, 1 failed`.
```

## Den erwarteten Wert ergänzen {id=erwarteten-wert-ergaenzen typ=luecke sprache=robot}

Der Test speichert den Titel der Startseite und prüft ihn. Es fehlt nur der erwartete Wert.

**Aufgabe:** Ersetze die Lücke so, dass der Test grün wird. Führe ihn aus und lies die Konsole.

```robot start
*** Test Cases ***
Titel stimmt
    ${titel}=    Set Variable    Anmeldung
    Should Be Equal    ${titel}    ___
```

```text tipp
`Should Be Equal` vergleicht zwei Werte. Der erste ist `${titel}`, also `Anmeldung`.
```

```python check
t = test("Titel stimmt")
pruefe(t is not None, "Der Test soll weiter „Titel stimmt“ heißen und ganz links stehen.")
pruefe('"' not in code, "Lass die Anführungszeichen weg: In Robot Framework gehören sie zum Text dazu.")
pruefe(benutzt(t, "Should Be Equal"), "Prüfe den Titel mit Should Be Equal.")
pruefe(t["status"] == "PASS", f"Der Test ist noch rot: {t['message']}")
```

```robot loesung
*** Test Cases ***
Titel stimmt
    ${titel}=    Set Variable    Anmeldung
    Should Be Equal    ${titel}    Anmeldung
```

```robot falsch
*** Test Cases ***
Titel stimmt
    ${titel}=    Set Variable    Anmeldung
    Should Be Equal    ${titel}    anmeldung
```

```robot falsch
*** Test Cases ***
Titel stimmt
    ${titel}=    Set Variable    Anmeldung
    Should Be Equal    ${titel}    "Anmeldung"
```

```markdown merksatz
`Should Be Equal` vergleicht genau, auch Groß- und Kleinschreibung. Ist der Test rot, nennt die Meldung beide Werte, zum Beispiel `Anmeldung != anmeldung`.
```

## Fehler finden: ein Leerzeichen {id=fehler-finden-ein-leerzeichen typ=bug sprache=robot}

Dieser Test ist rot. Die Meldung beginnt mit `No keyword with name`.

**Aufgabe:** Finde den Fehler und mach den Test grün.

```robot start
*** Test Cases ***
Benutzer stimmt
    ${benutzer}=    Set Variable    admin
    Should Be Equal ${benutzer} admin
```

```text tipp
Lies die Meldung genau: Robot Framework sucht ein Keyword, dessen Name die Argumente enthält.
```

```text tipp
Zwischen `Should Be Equal`, `${benutzer}` und `admin` gehören je mindestens zwei Leerzeichen.
```

```python check
t = test("Benutzer stimmt")
pruefe(t is not None, "Der Test soll weiter „Benutzer stimmt“ heißen.")
pruefe(benutzt(t, "Should Be Equal"), "Robot Framework soll das Keyword Should Be Equal finden. Stehen zwischen Keyword und Argumenten mindestens zwei Leerzeichen?")
pruefe(t["status"] == "PASS", f"Der Test ist noch rot: {t['message']}")
```

```robot loesung
*** Test Cases ***
Benutzer stimmt
    ${benutzer}=    Set Variable    admin
    Should Be Equal    ${benutzer}    admin
```

```robot falsch
*** Test Cases ***
Benutzer stimmt
    ${benutzer}=    Set Variable    admin
    Should Be Equal    ${benutzer} admin
```

```robot richtig
*** Test Cases ***
Benutzer stimmt
    ${benutzer}=  Set Variable  admin
    Should Be Equal  ${benutzer}  admin
```

```markdown merksatz
Robot Framework trennt erst bei zwei Leerzeichen. Steht in der Meldung ein Keyword-Name mit Argumenten darin, fehlen Leerzeichen.
```

## Dein erster Test im Browser {id=erster-test-im-browser typ=schreiben sprache=robot}

**Aufgabe:** Schreib den Test `Umgebung stimmt`.

- Speichere mit `Set Variable` den Text `INT` in `${umgebung}` und prüfe mit `Should Be Equal`, dass `${umgebung}` den Wert `INT` hat.
- Führe ihn aus und lies die Konsole.

```robot start-einstieg
*** Test Cases ***
Umgebung stimmt
    ${umgebung}=    Set Variable    ___
    Should Be Equal    ${umgebung}    ___
```

```robot start
*** Test Cases ***
Umgebung stimmt
    # Erst Set Variable, dann Should Be Equal
```

```robot start-sicher
*** Test Cases ***
# Test „Umgebung stimmt“: INT speichern und prüfen
```

```text tipp
Die erste Zeile speichert: `${umgebung}=    Set Variable    INT`. Zwischen den Teilen stehen vier Leerzeichen.
```

```text tipp
Die zweite Zeile prüft: `Should Be Equal    ${umgebung}    INT`. Beide Zeilen sind eingerückt, sonst hält Robot sie für neue Tests.
```

```python check
pruefe(test("Umgebung stimmt") is not None, "Der Test soll „Umgebung stimmt“ heißen und ganz links stehen.")
t = test("Umgebung stimmt")
pruefe('"' not in code, "Lass die Anführungszeichen weg: In Robot Framework steht Text ohne. Mit ihnen wäre der Wert \"INT\" statt INT.")
pruefe(benutzt(t, "Set Variable"), "Speichere den Text mit Set Variable in ${umgebung}.")
pruefe(benutzt(t, "Should Be Equal"), "Prüfe den Wert mit Should Be Equal. Stehen zwischen Keyword und Argumenten mindestens zwei Leerzeichen?")
pruefe(t["status"] == "PASS", f"Dein Test ist rot: {t['message']}")
```

```robot loesung
*** Test Cases ***
Umgebung stimmt
    ${umgebung}=    Set Variable    INT
    Should Be Equal    ${umgebung}    INT
```

```robot richtig
*** Test Cases ***
Umgebung stimmt
    ${umgebung}    Set Variable    INT
    Should Be Equal    ${umgebung}    INT
    Log To Console    Umgebung ist ${umgebung}
```

```robot falsch
*** Test Cases ***
Umgebung stimmt
    ${umgebung}=    Set Variable    INT
    Should Be Equal ${umgebung} INT
```

```robot falsch
*** Test Cases ***
Umgebung stimmt
    ${umgebung}=    Set Variable    INT
    Log To Console    ${umgebung}
```

```robot falsch
*** Test Cases ***
Umgebung stimmt
    ${umgebung}=    Set Variable    INT
    Should Be Equal    ${umgebung}    QA
```

```robot falsch
*** Test Cases ***
Umgebung stimmt
    ${umgebung}=    Set Variable    "INT"
    Should Be Equal    ${umgebung}    "INT"
```

```markdown merksatz
Zwischen Keyword und Argumenten stehen mindestens zwei Leerzeichen. Grün ist ein Test, wenn jeder Schritt durchgelaufen ist.
```

## Herausforderung: zwei Tests in einer Datei {id=herausforderung-zwei-tests typ=schreiben sprache=robot niveau=sicher}

In einer Datei stehen meist mehrere Tests. Jeder läuft für sich.

**Aufgabe:** Schreib zwei Tests:

- `Titel enthält Anmeldung`: speichert `Anmeldung - Stage Client` und prüft mit `Should Contain`, dass `Anmeldung` darin vorkommt.
- `Benutzer ist gesetzt`: speichert `admin` und prüft mit `Should Not Be Empty`, dass der Wert nicht leer ist.

```robot start
*** Test Cases ***
# Zwei Tests: Titel enthält Anmeldung, Benutzer ist gesetzt
```

```text tipp
`Should Contain    ${titel}    Anmeldung` prüft, ob der zweite Wert im ersten vorkommt.
```

```text tipp
Zwischen den Tests darf eine Leerzeile stehen. Der Name des zweiten Tests steht wieder ganz links.
```

```python check
titel = test("Titel enthält Anmeldung")
benutzer = test("Benutzer ist gesetzt")
pruefe(titel is not None and benutzer is not None, f"Es braucht zwei Tests mit diesen Namen. Gefunden: {namen()}")
pruefe(benutzt(titel, "Should Contain"), "Prüfe den Titel mit Should Contain.")
pruefe(benutzt(benutzer, "Should Not Be Empty"), "Prüfe den Benutzer mit Should Not Be Empty.")
pruefe(titel["status"] == "PASS", f"„Titel enthält Anmeldung“ ist rot: {titel['message']}")
pruefe(benutzer["status"] == "PASS", f"„Benutzer ist gesetzt“ ist rot: {benutzer['message']}")
```

```robot loesung
*** Test Cases ***
Titel enthält Anmeldung
    ${titel}=    Set Variable    Anmeldung - Stage Client
    Should Contain    ${titel}    Anmeldung

Benutzer ist gesetzt
    ${benutzer}=    Set Variable    admin
    Should Not Be Empty    ${benutzer}
```

```robot richtig
*** Test Cases ***
Benutzer ist gesetzt
    ${benutzer}=    Set Variable    admin
    Should Not Be Empty    ${benutzer}
Titel enthält Anmeldung
    ${titel}=    Set Variable    Anmeldung - Stage Client
    Should Contain    ${titel}    Anmeldung
```

```robot falsch
*** Test Cases ***
Titel enthält Anmeldung
    ${titel}=    Set Variable    Anmeldung - Stage Client
    Should Contain    ${titel}    Anmeldung
    ${benutzer}=    Set Variable    admin
    Should Not Be Empty    ${benutzer}
```

```robot falsch
*** Test Cases ***
Titel enthält Anmeldung
    ${titel}=    Set Variable    Anmeldung - Stage Client
    Should Contain    ${titel}    Login

Benutzer ist gesetzt
    ${benutzer}=    Set Variable    admin
    Should Not Be Empty    ${benutzer}
```

```markdown merksatz
Jeder Test beginnt mit seinem Namen ganz links. Was eingerückt darunter steht, gehört zu ihm, bis der nächste Name kommt.
```

## Was davon ist Python? {id=was-davon-ist-python typ=info}

Fast alles hier hat ein Gegenstück, das du schon kennst:

| Robot Framework | Python |
| --- | --- |
| `${text}=    Set Variable    Hallo` | `text = "Hallo"` |
| `Log To Console    ${text}` | `print(text)` |
| `Should Be Equal    ${a}    ${b}` | prüft `a == b` und bricht ab, wenn es nicht stimmt |
| ein Keyword mit Argumenten | eine Funktion mit Klammern, etwa `int("5")` |

Das ist kein Zufall: Hinter jedem Keyword steckt Python-Code. Zwei Unterschiede fallen auf. Text steht in Robot Framework ohne Anführungszeichen, und statt Klammern und Kommas trennen Leerzeichen.

Als Nächstes geht es darum mit Python weiter: Testdaten wie Benutzer und Adressen stehen in Listen und Dictionaries, in beiden Sprachen.

## Wiederholung {typ=karten}

```robot karte
*** Test Cases ***
Reihenfolge
    Log To Console    eins
    Log    zwei
    Log To Console    drei
```

```robot karte
*** Test Cases ***
Gespeichert
    ${name}=    Set Variable    Stage Client
    Log To Console    Teste ${name}
```

## Einstufung: Test reparieren {id=einstufung-test-reparieren typ=bug sprache=robot zweck=einstufung}

**Aufgabe:** Der Test ist rot. Mach ihn grün, ohne den erwarteten Wert zu ändern.

```robot start
*** Test Cases ***
Version stimmt
    ${version}=    Set Variable    7.5
    Should Be Equal ${version} 7.5
```

```python check
t = test("Version stimmt")
pruefe(t is not None, "Der Test soll weiter „Version stimmt“ heißen.")
pruefe(benutzt(t, "Should Be Equal"), "Robot Framework soll das Keyword Should Be Equal finden.")
pruefe(t["status"] == "PASS", f"Der Test ist noch rot: {t['message']}")
```

```robot loesung
*** Test Cases ***
Version stimmt
    ${version}=    Set Variable    7.5
    Should Be Equal    ${version}    7.5
```

```robot falsch
*** Test Cases ***
Version stimmt
    ${version}=    Set Variable    7.5
    Should Be Equal    ${version} 7.5
```

## Einstufung: Konsole vorhersagen {id=einstufung-konsole-vorhersagen typ=vorhersage sprache=robot zweck=einstufung}

Was steht in der Konsole?

```robot code
*** Test Cases ***
Anmelden
    Log To Console    Start
    Log    nur im Log
    Log To Console    Ende
```

```text denkfehler
Start
nur im Log
Ende
---
`Log` schreibt nur ins Log, nicht in die Konsole.
```

```markdown erklaerung
Nur `Log To Console` schreibt in die Konsole: `Start` und `Ende`.
```
