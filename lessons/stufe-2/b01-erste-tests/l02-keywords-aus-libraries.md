---
id: s2-b01-l02
titel: Keywords aus Libraries – fertige Testschritte nutzen
stufe: 2
block: 1
block_titel: Erste Tests
nummer: 2
dauer_min: 30
version: 2
fuehrt_ein: [rf-libraries]
braucht: [print, strings, kommentare, variablen, zahlen, rechnen, bool, type, typumwandlung, objekte, methoden, f-strings, listen, index, len, in, listen-aendern, slicing, dict, get, tupel, sets, verschachtelt, vergleiche, bool-logik, if, einrueckung, for, range, while, schleifen-steuerung, zaehlmuster, assert, comprehensions, funktionen, return, parameter, scope, module, eigene-module, exceptions, raise, dateien, with, dateien-schreiben, json, klassen, self, zustand, klassen-design, debugging, venv, pip, rf-testfall]
ziele:
  - Libraries einbinden und ihre Keywords nutzen
  - Argumente mit Position und mit Namen übergeben und Rückgabewerte speichern
  - Erklären, warum Get Length eine Zahl liefert und Should Be Equal As Integers sie vergleicht
---

## Woher Keywords kommen {id=woher-keywords-kommen typ=info}

Jedes Keyword stammt aus einer **Library**. Drei Sorten gibt es:

| Sorte | Beispiele | Einbinden |
| --- | --- | --- |
| BuiltIn | `Log`, `Should Be Equal`, `Set Variable`, `Get Length` | nie nötig, ist immer da |
| Standard-Libraries, kommen mit Robot Framework | `Collections`, `String`, `DateTime`, `OperatingSystem` | `Library    Collections` |
| externe Libraries | `Browser`, `RequestsLibrary` | erst installieren (Stufe 3), dann `Library    Browser` |

```robot
*** Settings ***
Library    Collections

*** Test Cases ***
Umgebungen prüfen
    ${umgebungen}=    Create List    dev    test    prod
    ${anzahl}=    Get Length    ${umgebungen}
    Should Be Equal As Integers    ${anzahl}    3
    List Should Contain Value    ${umgebungen}    test
    Log    Fertig    level=WARN
```

- `Library    Collections` steht unter `*** Settings ***` und bindet die Library ein.
- **Rückgabewerte** speicherst du links mit `${name}=`, wie bei `Set Variable`.
- **Argumente** gibst du der Reihe nach oder mit Namen: `level=WARN` setzt das Argument `level` von `Log`. Mit Namen sind Aufrufe lesbarer, und optionale Argumente kann man überspringen.
- Welche Argumente ein Keyword hat, steht in seiner **Dokumentation**: auf der Website von Robot Framework unter „Keyword Documentation“.

```markdown hintergrund
Robot Framework sucht Keywords ohne Rücksicht auf Groß- und Kleinschreibung, Leerzeichen und Unterstriche: `get_from_list` findet `Get From List`. Gibt es denselben Namen in zwei Libraries, schreibst du den Namen der Library davor: `Collections.Get From List`.

Libraries sind Python-Code. `Get From List` ist eine Funktion `get_from_list` in der Library `Collections`. Genau so schreibst du in Block 5 deine eigenen Keywords.

Im Browser laufen BuiltIn, Collections, String, DateTime, XML und OperatingSystem. `Process`, `Telnet`, `Dialogs` und `Screenshot` brauchen einen echten Rechner.
```

## Was zeigt die Konsole? {id=was-zeigt-die-konsole typ=vorhersage sprache=robot}

`Split String` aus der Library `String` zerlegt einen Text an einem Trennzeichen in eine Liste.

```robot code
*** Settings ***
Library    String

*** Test Cases ***
Umgebungen zerlegen
    ${text}=    Convert To Upper Case    qa
    Log To Console    ${text}
    ${teile}=    Split String    dev,test,prod    ,
    ${anzahl}=    Get Length    ${teile}
    Log To Console    ${anzahl}
```

```text denkfehler
qa
3
---
`Convert To Upper Case` gibt den Text in Großbuchstaben zurück, und `${text}` speichert genau diesen Rückgabewert.
```

```text denkfehler
QA
13
---
`Get Length` zählt hier die Einträge der Liste, nicht die Zeichen des ursprünglichen Texts.
```

```markdown erklaerung
`Convert To Upper Case    qa` liefert `QA`. `Split String` macht aus `dev,test,prod` die Liste `['dev', 'test', 'prod']`, und `Get Length` zählt drei Einträge. Wie in Python: `"qa".upper()` und `len("dev,test,prod".split(","))`.
```

## Keyword nicht gefunden {id=keyword-nicht-gefunden typ=frage}

Dieser Test scheitert mit `No keyword with name 'Get From Dictionary' found.` Woran liegt es?

```robot
*** Test Cases ***
Konfiguration lesen
    ${konfig}=    Create Dictionary    timeout=30
    ${timeout}=    Get From Dictionary    ${konfig}    timeout
```

```text wahl-richtig
`Get From Dictionary` gehört zu `Collections`, und die Library ist nicht eingebunden.
```

```text wahl
`Create Dictionary` ist gescheitert, darum fehlt das Dictionary.
---
`Create Dictionary` kommt aus BuiltIn und hat geklappt. Die Meldung nennt ausdrücklich das zweite Keyword.
```

```text wahl
`Collections` muss erst installiert werden.
---
`Collections` ist eine Standard-Library und kommt mit Robot Framework. Einbinden reicht.
```

```text wahl
Der Schlüssel `timeout` fehlt im Dictionary.
---
Dann hieße die Meldung anders, etwa `Dictionary does not contain key 'timeout'.` So weit kommt es hier nicht.
```

```markdown erklaerung
Nur BuiltIn ist immer da. Für alle anderen Libraries braucht die Datei `Library    Collections` unter `*** Settings ***`. Die Keyword-Dokumentation zeigt, aus welcher Library ein Keyword stammt.
```

## Eine eigene Fehlermeldung {id=eine-eigene-fehlermeldung typ=frage niveau=einstieg,basis}

`Should Be Equal` hat nach den beiden Werten ein optionales Argument `msg` für eine eigene Meldung. Welche Meldung erscheint hier?

```robot
*** Test Cases ***
Status prüfen
    ${status}=    Set Variable    500
    Should Be Equal    ${status}    200    msg=Unerwarteter HTTP-Status
```

```text wahl-richtig
`Unerwarteter HTTP-Status: 500 != 200`
```

```text wahl
`500 != 200`
---
Mit `msg` setzt du eine eigene Meldung. Die Werte hängt `Should Be Equal` von selbst dahinter.
```

```text wahl
Keine, der Test ist grün, weil `msg` nur ins Log geht.
---
`500` und `200` sind verschieden, also scheitert der Test. `msg` ändert nur, was dabei gemeldet wird.
```

```markdown erklaerung
Eigene Meldungen machen rote Tests verständlich: Im Report steht sofort, worum es ging. Den Namen `msg=` musst du nicht schreiben, das dritte Argument ist `msg`. Mit Namen ist der Aufruf aber klarer.
```

## Die Library einbinden {id=library-einbinden typ=luecke sprache=robot}

Der Test nutzt `Create List` aus BuiltIn und `List Should Contain Value` aus einer Standard-Library.

**Aufgabe:** Ersetze die Lücke durch den Namen der Library.

```robot start
*** Settings ***
Library    ___

*** Test Cases ***
Testumgebung vorhanden
    ${umgebungen}=    Create List    dev    test    prod
    List Should Contain Value    ${umgebungen}    test
```

```text tipp
Keywords für Listen und Dictionaries stehen in der Library `Collections`.
```

```python check
t = test("Testumgebung vorhanden")
pruefe(t is not None, "Der Test soll weiter „Testumgebung vorhanden“ heißen.")
pruefe(benutzt(t, "List Should Contain Value"), f"Robot Framework findet List Should Contain Value noch nicht: {t['message']}")
pruefe(t["status"] == "PASS", f"Der Test ist noch rot: {t['message']}")
```

```robot loesung
*** Settings ***
Library    Collections

*** Test Cases ***
Testumgebung vorhanden
    ${umgebungen}=    Create List    dev    test    prod
    List Should Contain Value    ${umgebungen}    test
```

```robot falsch
*** Settings ***
Library    String

*** Test Cases ***
Testumgebung vorhanden
    ${umgebungen}=    Create List    dev    test    prod
    List Should Contain Value    ${umgebungen}    test
```

```markdown merksatz
Nur BuiltIn ist immer da. Jede andere Library bindest du unter `*** Settings ***` mit `Library    Name` ein.
```

## Fehler finden: Zahl oder Text? {id=fehler-finden-zahl-oder-text typ=bug sprache=robot}

Dieser Test ist rot mit `3 (integer) != 3 (string)`. Dabei sieht doch beides nach drei aus.

**Aufgabe:** Mach den Test grün. Die Liste und die erwartete Anzahl bleiben.

```robot start
*** Settings ***
Library    Collections

*** Test Cases ***
Drei Umgebungen
    ${umgebungen}=    Create List    dev    test    prod
    ${anzahl}=    Get Length    ${umgebungen}
    Should Be Equal    ${anzahl}    3
```

```text tipp
`Get Length` liefert eine Zahl, wie `len()` in Python. Die `3` im Test ist Text, denn in einer `.robot`-Datei ist jedes Argument zuerst Text.
```

```text tipp
`Should Be Equal As Integers` wandelt beide Werte in ganze Zahlen um, bevor es vergleicht.
```

```python check
t = test("Drei Umgebungen")
pruefe(t is not None, "Der Test soll weiter „Drei Umgebungen“ heißen.")
pruefe(benutzt(t, "Get Length"), "Zähle die Einträge weiter mit Get Length.")
pruefe(t["status"] == "PASS", f"Der Test ist noch rot: {t['message']}")
pruefe("3" in code.split("Get Length")[1], "Die erwartete Anzahl bleibt 3.")
```

```robot loesung
*** Settings ***
Library    Collections

*** Test Cases ***
Drei Umgebungen
    ${umgebungen}=    Create List    dev    test    prod
    ${anzahl}=    Get Length    ${umgebungen}
    Should Be Equal As Integers    ${anzahl}    3
```

```robot richtig
*** Settings ***
Library    Collections

*** Test Cases ***
Drei Umgebungen
    ${umgebungen}=    Create List    dev    test    prod
    Length Should Be    ${umgebungen}    3
    ${anzahl}=    Get Length    ${umgebungen}
    Should Be Equal    ${anzahl}    ${3}
```

```robot falsch
*** Settings ***
Library    Collections

*** Test Cases ***
Drei Umgebungen
    ${umgebungen}=    Create List    dev    test    prod
    ${anzahl}=    Get Length    ${umgebungen}
    Should Be Equal As Integers    ${anzahl}    4
```

```markdown merksatz
Argumente in einer `.robot`-Datei sind Text. Zahlen vergleichst du mit `Should Be Equal As Integers`, sonst meldet Robot `3 (integer) != 3 (string)`.
```

## Umgebungsliste prüfen {id=umgebungsliste-pruefen typ=schreiben sprache=robot}

**Aufgabe:** Schreib den Test `Umgebungsliste stimmt`. Er legt mit `Create List` die Liste `dev`, `test`, `prod` an, zählt mit `Get Length`, prüft mit `Should Be Equal As Integers`, dass es 3 sind, und prüft mit `List Should Contain Value`, dass `prod` dabei ist.

```robot start-einstieg
*** Settings ***
Library    ___

*** Test Cases ***
Umgebungsliste stimmt
    ${umgebungen}=    Create List    dev    test    prod
    ${anzahl}=    Get Length    ${umgebungen}
    Should Be Equal As Integers    ${anzahl}    ___
    List Should Contain Value    ${umgebungen}    ___
```

```robot start
*** Settings ***
Library    Collections

*** Test Cases ***
Umgebungsliste stimmt
    # Create List, Get Length, Should Be Equal As Integers, List Should Contain Value
```

```robot start-sicher
*** Test Cases ***
# Test „Umgebungsliste stimmt“
```

```text tipp
`${umgebungen}=    Create List    dev    test    prod` legt die Liste an.
```

```text tipp
`${anzahl}=    Get Length    ${umgebungen}` zählt, `Should Be Equal As Integers    ${anzahl}    3` prüft.
```

```text tipp
`List Should Contain Value` gehört zu `Collections`. Die Library bindest du unter `*** Settings ***` ein.
```

```python check
t = test("Umgebungsliste stimmt")
pruefe(t is not None, "Der Test soll „Umgebungsliste stimmt“ heißen.")
for kw in ["Create List", "Get Length", "Should Be Equal As Integers", "List Should Contain Value"]:
    pruefe(benutzt(t, kw), f"Im Test fehlt noch {kw}.")
pruefe(t["status"] == "PASS", f"Dein Test ist rot: {t['message']}")
pruefe("prod" in code.split("List Should Contain Value")[1].splitlines()[0], "Prüfe mit List Should Contain Value, dass prod dabei ist.")
```

```robot loesung
*** Settings ***
Library    Collections

*** Test Cases ***
Umgebungsliste stimmt
    ${umgebungen}=    Create List    dev    test    prod
    ${anzahl}=    Get Length    ${umgebungen}
    Should Be Equal As Integers    ${anzahl}    3
    List Should Contain Value    ${umgebungen}    prod
```

```robot richtig
*** Settings ***
Library    Collections

*** Test Cases ***
Umgebungsliste stimmt
    ${umgebungen}=    Create List    dev    test    prod
    List Should Contain Value    ${umgebungen}    prod
    ${anzahl}=    Get Length    ${umgebungen}
    Should Be Equal As Integers    ${anzahl}    3    msg=Es sollen drei Umgebungen sein
```

```robot falsch
*** Test Cases ***
Umgebungsliste stimmt
    ${umgebungen}=    Create List    dev    test    prod
    ${anzahl}=    Get Length    ${umgebungen}
    Should Be Equal As Integers    ${anzahl}    3
    List Should Contain Value    ${umgebungen}    prod
```

```robot falsch
*** Settings ***
Library    Collections

*** Test Cases ***
Umgebungsliste stimmt
    ${umgebungen}=    Create List    dev    test    prod
    ${anzahl}=    Get Length    ${umgebungen}
    Should Be Equal    ${anzahl}    3
    List Should Contain Value    ${umgebungen}    prod
```

```robot falsch
*** Settings ***
Library    Collections

*** Test Cases ***
Umgebungsliste stimmt
    ${umgebungen}=    Create List    dev    test    prod
    ${anzahl}=    Get Length    ${umgebungen}
    Should Be Equal As Integers    ${anzahl}    3
```

```markdown merksatz
Rückgabewerte speicherst du links mit `${name}=`. Keywords aus Standard-Libraries brauchen `Library    Name` unter `*** Settings ***`.
```

## Herausforderung: Text zerlegen und prüfen {id=herausforderung-text-zerlegen typ=schreiben sprache=robot niveau=sicher}

Die Konfiguration liefert die Umgebungen als Text: `dev,test,prod`.

**Aufgabe:** Schreib den Test `Umgebungen aus Text`. Er zerlegt den Text mit `Split String` aus der Library `String` am Komma, prüft mit `Length Should Be`, dass es 3 Einträge sind, und mit `Should Be Equal`, dass der erste Eintrag `dev` ist. Den ersten Eintrag holt `Get From List    ${teile}    0` aus `Collections`.

```robot start
*** Test Cases ***
# Test „Umgebungen aus Text“
```

```text tipp
Zwei Libraries, zwei Zeilen unter `*** Settings ***`: `Library    String` und `Library    Collections`.
```

```text tipp
`${teile}=    Split String    dev,test,prod    ,` zerlegt am Komma.
```

```python check
t = test("Umgebungen aus Text")
pruefe(t is not None, "Der Test soll „Umgebungen aus Text“ heißen.")
for kw in ["Split String", "Length Should Be", "Get From List", "Should Be Equal"]:
    pruefe(benutzt(t, kw), f"Im Test fehlt noch {kw}.")
pruefe(t["status"] == "PASS", f"Dein Test ist rot: {t['message']}")
```

```robot loesung
*** Settings ***
Library    String
Library    Collections

*** Test Cases ***
Umgebungen aus Text
    ${teile}=    Split String    dev,test,prod    ,
    Length Should Be    ${teile}    3
    ${erste}=    Get From List    ${teile}    0
    Should Be Equal    ${erste}    dev
```

```robot richtig
*** Settings ***
Library    Collections
Library    String

*** Test Cases ***
Umgebungen aus Text
    ${teile}=    Split String    dev,test,prod    separator=,
    ${erste}=    Get From List    ${teile}    0
    Should Be Equal    ${erste}    dev
    Length Should Be    ${teile}    3
```

```robot falsch
*** Settings ***
Library    String
Library    Collections

*** Test Cases ***
Umgebungen aus Text
    ${teile}=    Split String    dev,test,prod    ,
    Length Should Be    ${teile}    3
    ${erste}=    Get From List    ${teile}    1
    Should Be Equal    ${erste}    dev
```

```robot falsch
*** Settings ***
Library    Collections

*** Test Cases ***
Umgebungen aus Text
    ${teile}=    Split String    dev,test,prod    ,
    Length Should Be    ${teile}    3
    ${erste}=    Get From List    ${teile}    0
    Should Be Equal    ${erste}    dev
```

```markdown merksatz
Mehrere Libraries stehen untereinander unter `*** Settings ***`. Listen zählen ab 0, wie in Python.
```

## Wiederholung {typ=karten}

```robot karte
*** Settings ***
Library    String

*** Test Cases ***
Groß
    ${name}=    Convert To Upper Case    stage
    Log To Console    ${name}
```

```robot karte
*** Test Cases ***
Länge
    ${liste}=    Create List    a    b    c    d
    ${n}=    Get Length    ${liste}
    Log To Console    ${n}
```

## Einstufung: Library ergänzen {id=einstufung-library-ergaenzen typ=bug sprache=robot zweck=einstufung}

**Aufgabe:** Der Test scheitert mit `No keyword with name 'Get From Dictionary' found.` Mach ihn grün.

```robot start
*** Test Cases ***
Timeout lesen
    ${konfig}=    Create Dictionary    timeout=30
    ${timeout}=    Get From Dictionary    ${konfig}    timeout
    Should Be Equal As Integers    ${timeout}    30
```

```python check
t = test("Timeout lesen")
pruefe(t is not None, "Der Test soll weiter „Timeout lesen“ heißen.")
pruefe(benutzt(t, "Get From Dictionary"), "Lies den Wert weiter mit Get From Dictionary.")
pruefe(t["status"] == "PASS", f"Der Test ist noch rot: {t['message']}")
```

```robot loesung
*** Settings ***
Library    Collections

*** Test Cases ***
Timeout lesen
    ${konfig}=    Create Dictionary    timeout=30
    ${timeout}=    Get From Dictionary    ${konfig}    timeout
    Should Be Equal As Integers    ${timeout}    30
```

```robot falsch
*** Settings ***
Library    String

*** Test Cases ***
Timeout lesen
    ${konfig}=    Create Dictionary    timeout=30
    ${timeout}=    Get From Dictionary    ${konfig}    timeout
    Should Be Equal As Integers    ${timeout}    30
```
