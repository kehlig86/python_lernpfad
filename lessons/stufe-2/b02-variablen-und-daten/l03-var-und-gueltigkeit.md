---
id: s2-b02-l03
titel: VAR und Gültigkeit – wo eine Variable gilt
stufe: 2
block: 2
block_titel: Variablen und Daten
nummer: 3
dauer_min: 30
version: 1
fuehrt_ein: [rf-gueltigkeit]
braucht: [print, strings, kommentare, variablen, zahlen, rechnen, bool, type, typumwandlung, objekte, methoden, f-strings, listen, index, len, in, listen-aendern, slicing, dict, get, tupel, sets, verschachtelt, vergleiche, bool-logik, if, einrueckung, for, range, while, schleifen-steuerung, zaehlmuster, assert, comprehensions, funktionen, return, parameter, scope, module, eigene-module, exceptions, raise, dateien, with, dateien-schreiben, json, klassen, self, zustand, klassen-design, debugging, venv, pip, rf-testfall, rf-libraries, rf-ausfuehren, rf-log, rf-variablen, rf-listen-dicts]
ziele:
  - Variablen im Test mit VAR anlegen, auch Listen und Dictionaries
  - Erklären, warum eine Variable aus einem Test im nächsten fehlt
  - Mit scope=SUITE einen Wert an spätere Tests weitergeben
---

## VAR und wo eine Variable gilt {id=var-und-gueltigkeit typ=info}

Seit Robot Framework 7 legst du Variablen im Test mit `VAR` an:

```robot
*** Test Cases ***
Anmelden
    VAR    ${benutzer}    admin
    VAR    @{rollen}      tester    admin
    VAR    &{zugang}      benutzer=qa-bot    rolle=tester
    VAR    ${SITZUNG}     abc-123    scope=SUITE

Profil öffnen
    Should Be Equal    ${SITZUNG}    abc-123
```

- `VAR    ${name}    Wert` ist dasselbe wie `${name}=    Set Variable    Wert`, nur kürzer und deutlicher.
- Das Zeichen zählt wie im Abschnitt `*** Variables ***`: `@{…}` macht eine Liste, `&{…}` ein Dictionary. `VAR    ${x}    a    b` verbindet die Werte zu **einem** Text `a b`.
- **Gültigkeit**: Eine Variable aus einem Test gilt nur in diesem Test. Der nächste Test kennt sie nicht und meldet `Variable '${benutzer}' not found.`
- Mit `scope=SUITE` gilt sie für alle folgenden Tests der Datei, mit `scope=GLOBAL` überall. Variablen mit großer Gültigkeit schreibt man groß.

```markdown hintergrund
`VAR` gibt es seit Robot Framework 7. Davor schrieb man `Set Test Variable`, `Set Suite Variable` und `Set Global Variable`; die Keywords gibt es weiterhin, und in älteren Tests triffst du sie oft: `Set Suite Variable    ${SITZUNG}    abc-123` entspricht `VAR    ${SITZUNG}    abc-123    scope=SUITE`.

Tests, die voneinander abhängen, sind heikel: Läuft „Profil öffnen“ allein (`robot --test "Profil öffnen" tests.robot`), fehlt die Sitzung. Für Vorbereitungen gibt es Setups, mehr dazu in Block 4.
```

## Was zeigt die Konsole? {id=was-zeigt-die-konsole typ=vorhersage sprache=robot}

```robot code
*** Test Cases ***
Erster
    VAR    ${lokal}    nur hier
    VAR    ${GETEILT}    für alle    scope=SUITE
    Log To Console    ${lokal}

Zweiter
    Log To Console    ${GETEILT}
```

```text denkfehler
nur hier
nur hier
---
Der zweite Test gibt `${GETEILT}` aus, nicht `${lokal}`.
```

```text denkfehler
nur hier
---
`${GETEILT}` gilt mit `scope=SUITE` auch im zweiten Test.
```

```markdown erklaerung
Der erste Test schreibt `nur hier`. `${GETEILT}` hat `scope=SUITE` und ist im zweiten Test noch da: `für alle`. `${lokal}` dagegen gibt es dort nicht mehr.
```

## Warum ist der zweite Test rot? {id=warum-ist-der-zweite-test-rot typ=frage}

```robot
*** Test Cases ***
Anmelden
    VAR    ${token}    abc123

Daten laden
    Should Not Be Empty    ${token}
```

```text wahl-richtig
`${token}` gilt nur im Test `Anmelden`. `Daten laden` meldet `Variable '${token}' not found.`
```

```text wahl
`Should Not Be Empty` kennt keine Variablen.
---
Jedes Keyword bekommt Variablen als Argument. Hier fehlt die Variable selbst.
```

```text wahl
`abc123` ist leer.
---
`abc123` hat sechs Zeichen. Der Test scheitert, bevor überhaupt geprüft wird.
```

```markdown erklaerung
Ohne `scope` gilt eine Variable nur im Test, in dem sie entsteht. Soll der nächste Test sie sehen, braucht `VAR` den Zusatz `scope=SUITE`.
```

## VAR oder Set Variable? {id=var-oder-set-variable typ=frage niveau=einstieg,basis}

Welche Zeile macht dasselbe wie `${umgebung}=    Set Variable    QA`?

```text wahl-richtig
`VAR    ${umgebung}    QA`
```

```text wahl
`Set Variable    QA`
---
Ohne `${umgebung}=` davor speichert niemand den Rückgabewert. Das Keyword läuft, aber es entsteht keine Variable.
```

```text wahl
`VAR    umgebung    QA`
---
Auch bei `VAR` steht der Name in `${…}`. Das Zeichen davor legt die Art fest.
```

```markdown erklaerung
`VAR    ${umgebung}    QA` legt die Variable an, ohne ein Keyword aufzurufen. Beide Zeilen gelten nur im aktuellen Test. Ein `=` am Namen ist bei `VAR` erlaubt (`VAR    ${umgebung}=    QA`), aber nicht nötig.
```

```robot probe
*** Test Cases ***
Probe
    {wahl}
    Should Be Equal    ${umgebung}    QA
```

## Die Sitzung weitergeben {id=die-sitzung-weitergeben typ=luecke sprache=robot}

Der erste Test legt eine Sitzung an, der zweite braucht sie.

**Aufgabe:** Ersetze die Lücke so, dass beide Tests grün sind.

```robot start
*** Test Cases ***
Anmelden
    VAR    ${SITZUNG}    abc-123    scope=___

Profil öffnen
    Should Be Equal    ${SITZUNG}    abc-123
```

```text tipp
Damit eine Variable in den folgenden Tests der Datei gilt, braucht sie die Gültigkeit der ganzen Suite.
```

```python check
pruefe(len(tests) == 2 and all(t["status"] == "PASS" for t in tests), f"Beide Tests sollen grün sein: {[(t['name'], t['status'], t['message']) for t in tests]}")
```

```robot loesung
*** Test Cases ***
Anmelden
    VAR    ${SITZUNG}    abc-123    scope=SUITE

Profil öffnen
    Should Be Equal    ${SITZUNG}    abc-123
```

```robot richtig
*** Test Cases ***
Anmelden
    VAR    ${SITZUNG}    abc-123    scope=GLOBAL

Profil öffnen
    Should Be Equal    ${SITZUNG}    abc-123
```

```robot falsch
*** Test Cases ***
Anmelden
    VAR    ${SITZUNG}    abc-123    scope=TEST

Profil öffnen
    Should Be Equal    ${SITZUNG}    abc-123
```

```markdown merksatz
`scope=SUITE` gibt eine Variable an alle folgenden Tests der Datei weiter. Ohne `scope` gilt sie nur im eigenen Test.
```

## Fehler finden: ein Text statt einer Liste {id=fehler-finden-text-statt-liste typ=bug sprache=robot}

Der Test scheitert mit `Length of 'chromium firefox' should be 2 but is 16.`

**Aufgabe:** Mach den Test grün. Die Prüfung bleibt.

```robot start
*** Test Cases ***
Zwei Browser
    VAR    ${browser}    chromium    firefox
    Length Should Be    ${browser}    2
```

```text tipp
16 ist die Zahl der Zeichen in `chromium firefox`. `VAR` hat aus beiden Werten einen Text gemacht.
```

```text tipp
Eine Liste legt `VAR` mit `@{…}` an.
```

```python check
t = test("Zwei Browser")
pruefe(t is not None, "Der Test soll weiter „Zwei Browser“ heißen.")
pruefe(benutzt(t, "Length Should Be"), "Die Prüfung mit Length Should Be bleibt.")
pruefe(t["status"] == "PASS", f"Der Test ist noch rot: {t['message']}")
```

```robot loesung
*** Test Cases ***
Zwei Browser
    VAR    @{browser}    chromium    firefox
    Length Should Be    ${browser}    2
```

```robot richtig
*** Test Cases ***
Zwei Browser
    ${browser}=    Create List    chromium    firefox
    Length Should Be    ${browser}    2
```

```robot falsch
*** Test Cases ***
Zwei Browser
    VAR    ${browser}    chromium,firefox
    Length Should Be    ${browser}    2
```

```markdown merksatz
`VAR    @{liste}    a    b` macht eine Liste. Mit `${…}` und mehreren Werten wird daraus ein einziger Text.
```

## Sitzung über zwei Tests {id=sitzung-ueber-zwei-tests typ=schreiben sprache=robot}

**Aufgabe:** Schreib zwei Tests. `Anmelden` legt mit `VAR` die Variable `${SITZUNG}` mit dem Wert `abc-123` für die ganze Suite an. `Profil öffnen` prüft mit `Should Start With`, dass `${SITZUNG}` mit `abc` beginnt, und mit `Should Be Equal`, dass sie `abc-123` ist.

```robot start-einstieg
*** Test Cases ***
Anmelden
    VAR    ${SITZUNG}    ___    scope=SUITE

Profil öffnen
    Should Start With    ${SITZUNG}    ___
    Should Be Equal    ${SITZUNG}    abc-123
```

```robot start
*** Test Cases ***
Anmelden
    # VAR mit scope=SUITE

Profil öffnen
    # Should Start With und Should Be Equal
```

```robot start-sicher
*** Test Cases ***
# Tests „Anmelden“ und „Profil öffnen“
```

```text tipp
`VAR    ${SITZUNG}    abc-123    scope=SUITE` steht im Test `Anmelden`.
```

```text tipp
Die Reihenfolge zählt: `Anmelden` muss vor `Profil öffnen` stehen.
```

```python check
a = test("Anmelden")
p = test("Profil öffnen")
pruefe(a is not None and p is not None, f"Es braucht die Tests „Anmelden“ und „Profil öffnen“. Gefunden: {[t['name'] for t in tests]}")
pruefe(benutzt(p, "Should Start With") and benutzt(p, "Should Be Equal"), "„Profil öffnen“ prüft mit Should Start With und Should Be Equal.")
pruefe(a["status"] == "PASS" and p["status"] == "PASS", f"Beide Tests sollen grün sein: {p['message']}")
pruefe("VAR" in code.split("Profil öffnen")[0], "Lege die Sitzung im Test Anmelden mit VAR an.")
```

```robot loesung
*** Test Cases ***
Anmelden
    VAR    ${SITZUNG}    abc-123    scope=SUITE

Profil öffnen
    Should Start With    ${SITZUNG}    abc
    Should Be Equal    ${SITZUNG}    abc-123
```

```robot richtig
*** Test Cases ***
Anmelden
    VAR    ${SITZUNG}    abc-123    scope=GLOBAL
    Log    Sitzung angelegt

Profil öffnen
    Should Be Equal    ${SITZUNG}    abc-123
    Should Start With    ${SITZUNG}    abc
```

```robot falsch
*** Test Cases ***
Anmelden
    VAR    ${SITZUNG}    abc-123

Profil öffnen
    Should Start With    ${SITZUNG}    abc
    Should Be Equal    ${SITZUNG}    abc-123
```

```robot falsch
*** Test Cases ***
Profil öffnen
    Should Start With    ${SITZUNG}    abc
    Should Be Equal    ${SITZUNG}    abc-123

Anmelden
    VAR    ${SITZUNG}    abc-123    scope=SUITE
```

```markdown merksatz
Eine Variable mit `scope=SUITE` gibt es erst, wenn der Test gelaufen ist, der sie anlegt. Reihenfolge und Gültigkeit gehören zusammen.
```

## Herausforderung: Zähler über drei Tests {id=herausforderung-zaehler typ=schreiben sprache=robot niveau=sicher}

**Aufgabe:** Schreib drei Tests. `Start` legt `${ZAEHLER}` mit der Zahl 0 für die Suite an. `Erhöhen` rechnet mit `Evaluate` den Zähler plus 1 und legt `${ZAEHLER}` mit dem neuen Wert wieder für die Suite an. `Prüfen` prüft mit `Should Be Equal As Integers`, dass der Zähler 1 ist.

```robot start
*** Test Cases ***
# Tests „Start“, „Erhöhen“, „Prüfen“
```

```text tipp
`${neu}=    Evaluate    ${ZAEHLER} + 1` rechnet, `VAR    ${ZAEHLER}    ${neu}    scope=SUITE` speichert.
```

```python check
namen = [t["name"] for t in tests]
pruefe(namen == ["Start", "Erhöhen", "Prüfen"], f"Es braucht die Tests Start, Erhöhen und Prüfen in dieser Reihenfolge. Gefunden: {namen}")
pruefe(benutzt(test("Erhöhen"), "Evaluate"), "„Erhöhen“ rechnet mit Evaluate.")
pruefe(benutzt(test("Prüfen"), "Should Be Equal As Integers"), "„Prüfen“ prüft mit Should Be Equal As Integers.")
pruefe(all(t["status"] == "PASS" for t in tests), f"Alle drei Tests sollen grün sein: {[(t['name'], t['message']) for t in tests if t['status'] != 'PASS']}")
pruefe(code.count("scope=SUITE") >= 2, "Start und Erhöhen legen den Zähler beide mit scope=SUITE an.")
```

```robot loesung
*** Test Cases ***
Start
    VAR    ${ZAEHLER}    ${0}    scope=SUITE

Erhöhen
    ${neu}=    Evaluate    ${ZAEHLER} + 1
    VAR    ${ZAEHLER}    ${neu}    scope=SUITE

Prüfen
    Should Be Equal As Integers    ${ZAEHLER}    1
```

```robot richtig
*** Test Cases ***
Start
    VAR    ${ZAEHLER}    0    scope=SUITE

Erhöhen
    ${neu}    Evaluate    int(${ZAEHLER}) + 1
    VAR    ${ZAEHLER}    ${neu}    scope=SUITE

Prüfen
    Should Be Equal As Integers    ${ZAEHLER}    1
```

```robot falsch
*** Test Cases ***
Start
    VAR    ${ZAEHLER}    ${0}    scope=SUITE

Erhöhen
    ${neu}=    Evaluate    ${ZAEHLER} + 1
    VAR    ${ZAEHLER}    ${neu}

Prüfen
    Should Be Equal As Integers    ${ZAEHLER}    1
```

```markdown merksatz
Wer eine Suite-Variable ändern will, legt sie mit `VAR … scope=SUITE` neu an. Ohne `scope` entsteht eine zweite, lokale Variable gleichen Namens.
```

## Wiederholung {typ=karten}

```robot karte
*** Test Cases ***
Eins
    VAR    ${A}    erster    scope=SUITE
Zwei
    Log To Console    ${A}
```

```robot karte
*** Test Cases ***
Liste
    VAR    @{teile}    x    y    z
    Log To Console    ${teile}[1]
```

## Einstufung: Gültigkeit {id=einstufung-gueltigkeit typ=bug sprache=robot zweck=einstufung}

**Aufgabe:** Der zweite Test scheitert mit `Variable '${KUNDE}' not found.` Mach beide Tests grün, ohne einen Test zu löschen.

```robot start
*** Test Cases ***
Kunde anlegen
    VAR    ${KUNDE}    K-1001

Kunde prüfen
    Should Start With    ${KUNDE}    K-
```

```python check
pruefe(len(tests) == 2, "Beide Tests bleiben.")
pruefe(all(t["status"] == "PASS" for t in tests), f"Beide Tests sollen grün sein: {[t['message'] for t in tests]}")
```

```robot loesung
*** Test Cases ***
Kunde anlegen
    VAR    ${KUNDE}    K-1001    scope=SUITE

Kunde prüfen
    Should Start With    ${KUNDE}    K-
```

```robot falsch
*** Test Cases ***
Kunde anlegen
    VAR    ${KUNDE}    K-1001    scope=TEST

Kunde prüfen
    Should Start With    ${KUNDE}    K-
```
