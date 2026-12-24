---
id: s2-b01-l03
titel: Tests starten
stufe: 2
block: 1
block_titel: Erste Tests
nummer: 3
dauer_min: 30
version: 2
fuehrt_ein: [rf-ausfuehren]
braucht: [print, strings, kommentare, variablen, zahlen, rechnen, bool, type, typumwandlung, objekte, methoden, f-strings, listen, index, len, in, listen-aendern, slicing, dict, get, tupel, sets, verschachtelt, vergleiche, bool-logik, if, einrueckung, for, range, while, schleifen-steuerung, zaehlmuster, assert, comprehensions, funktionen, return, parameter, scope, module, eigene-module, exceptions, raise, dateien, with, dateien-schreiben, json, klassen, self, zustand, klassen-design, debugging, venv, pip, rf-testfall, rf-libraries]
ziele:
  - Tests mit dem Befehl robot starten und einzelne Tests mit --test auswählen
  - Mit --dryrun Tippfehler finden, ohne die Tests wirklich auszuführen
  - Die Zusammenfassung der Konsole lesen
---

## Der Befehl robot {id=der-befehl-robot typ=info}

Robot Framework startet man mit einem Befehl. In der App steht er unter dem Editor, auf deinem Rechner tippst du ihn später im Terminal (Stufe 3):

```text
robot tests.robot
```

Zwischen `robot` und der Datei stehen **Optionen**. Die wichtigsten zum Start:

| Befehl | Wirkung |
| --- | --- |
| `robot tests.robot` | alle Tests der Datei |
| `robot --test Anmelden tests.robot` | nur den Test `Anmelden` |
| `robot --test "Login*" tests.robot` | alle Tests, deren Name mit `Login` beginnt |
| `robot --dryrun tests.robot` | nur prüfen, ob alles lesbar ist und jedes Keyword existiert |

- `--test` (kurz `-t`) vergleicht Namen ohne Groß- und Kleinschreibung und ohne Leerzeichen. `*` steht für beliebige Zeichen. Namen mit Leerzeichen stehen in Anführungszeichen: `--test "Login Admin"`.
- Am Ende meldet die Konsole, wie viele Tests liefen: `3 tests, 2 passed, 1 failed`.
- Der **Rückgabewert** von `robot` ist die Zahl der roten Tests, `0` heißt alles grün. Daran erkennt später die Pipeline, ob sie rot wird.

```markdown hintergrund
`--dryrun` führt kein Keyword aus. Ein `Sleep    10 min` dauert dann keine zehn Minuten, und trotzdem fallen falsch geschriebene Keywords und fehlende Argumente auf. Praktisch vor einem langen Lauf.

Mit `--test` kannst du die Option mehrfach angeben: `robot --test Anmelden --test Abmelden tests.robot` startet beide.
```

## Welche Tests laufen? {id=welche-tests-laufen typ=frage}

Die Datei enthält vier Tests: `Login Admin`, `login gast`, `Logout` und `Suche`. Welche startet dieser Befehl?

```text
robot --test "Log*" tests.robot
```

```text wahl-richtig
`Login Admin`, `login gast` und `Logout`
```

```text wahl
`Login Admin` und `Logout`
---
`--test` unterscheidet nicht zwischen Groß- und Kleinschreibung. `login gast` passt genauso zu `Log*`.
```

```text wahl
Nur `Login Admin` und `login gast`
---
`*` steht für beliebige Zeichen, auch für `out`. Darum passt auch `Logout`.
```

```text wahl
Keinen, weil kein Test genau `Log*` heißt.
---
Das `*` ist ein Platzhalter. Ohne `*` müsste der Name genau passen.
```

```markdown erklaerung
Robot Framework vergleicht Testnamen ohne Groß- und Kleinschreibung und ohne Leerzeichen, und `*` steht für beliebige Zeichen. Alle Tests, die mit `log` beginnen, laufen: `Login Admin`, `login gast` und `Logout`.
```

## Was meldet die Zusammenfassung? {id=was-meldet-die-zusammenfassung typ=frage niveau=einstieg,basis}

Eine Datei hat drei Tests. Der zweite scheitert an `Should Be Equal    1    2`. Was steht am Ende der Konsole?

```text wahl-richtig
`3 tests, 2 passed, 1 failed`
```

```text wahl
`1 test, 0 passed, 1 failed`
---
Ein roter Test hält die anderen nicht auf. Alle drei laufen, nur einer scheitert.
```

```text wahl
`2 tests, 1 passed, 1 failed`
---
Der dritte Test läuft trotz des Fehlers im zweiten. Gezählt werden alle drei.
```

```markdown erklaerung
Jeder Test läuft für sich. Die Zusammenfassung zählt alle Tests: drei gelaufen, zwei grün, einer rot. Der Rückgabewert von `robot` ist hier `1`, die Zahl der roten Tests.
```

## Nur einen Test starten {id=nur-einen-test-starten typ=aendern sprache=robot}

In der Datei sind drei Tests. `Suche` ist gerade rot, weil die Suche noch nicht fertig ist. Du willst jetzt nur `Abmelden` laufen lassen.

**Aufgabe:** Ändere den **Befehl** unter dem Editor so, dass nur der Test `Abmelden` läuft. Den Code musst du nicht ändern.

```robot start
*** Test Cases ***
Anmelden
    Should Be Equal    admin    admin

Suche
    Should Be Equal    3 Treffer    5 Treffer

Abmelden
    Log To Console    abgemeldet
```

```text befehl
robot tests.robot
```

```text befehl-loesung
robot --test Abmelden tests.robot
```

```text tipp
Zwischen `robot` und `tests.robot` steht die Option `--test` mit dem Namen des Tests.
```

```python check
pruefe("Suche" in code and "Anmelden" in code, "Lass die anderen Tests stehen und wähle nur im Befehl aus.")
pruefe([t["name"] for t in tests] == ["Abmelden"], f"Es sollen nur Abmelden laufen. Gelaufen sind: {[t['name'] for t in tests]}. Wähle den Test im Befehl mit --test aus.")
pruefe(tests[0]["status"] == "PASS", f"Abmelden ist rot: {tests[0]['message']}")
```

```robot loesung
*** Test Cases ***
Anmelden
    Should Be Equal    admin    admin

Suche
    Should Be Equal    3 Treffer    5 Treffer

Abmelden
    Log To Console    abgemeldet
```

```robot falsch
*** Test Cases ***
Anmelden
    Should Be Equal    admin    admin

Abmelden
    Log To Console    abgemeldet
```

```markdown merksatz
Mit `robot --test Name tests.robot` läuft nur ein Test. Den Code musst du dafür nicht anfassen.
```

## Fehler finden: kein passender Test {id=fehler-finden-kein-passender-test typ=bug sprache=robot}

Der Befehl soll den Login-Test starten, aber Robot Framework meldet, dass kein Test passt.

**Aufgabe:** Finde heraus, warum, und korrigiere den **Befehl** so, dass genau dieser Test läuft. Der Testname bleibt.

```robot start
*** Test Cases ***
Anmelden als Admin
    ${benutzer}=    Set Variable    admin
    Should Be Equal    ${benutzer}    admin

Suche
    Should Be Equal    3 Treffer    5 Treffer
```

```text befehl
robot --test Login tests.robot
```

```text befehl-loesung
robot --test "Anmelden als Admin" tests.robot
```

```text tipp
`--test` sucht nach dem Namen des Tests. Wie heißt der Test wirklich?
```

```text tipp
Ein Name mit Leerzeichen steht in Anführungszeichen. Oder du nimmst `*`: `--test "Anmelden*"`.
```

```python check
pruefe([t["name"] for t in tests] == ["Anmelden als Admin"], f"Es soll genau „Anmelden als Admin“ laufen. Gelaufen sind: {[t['name'] for t in tests]}.")
pruefe(tests[0]["status"] == "PASS", f"Der Test ist rot: {tests[0]['message']}")
pruefe(test("Anmelden als Admin") is not None, "Der Testname bleibt „Anmelden als Admin“.")
```

```robot loesung
*** Test Cases ***
Anmelden als Admin
    ${benutzer}=    Set Variable    admin
    Should Be Equal    ${benutzer}    admin

Suche
    Should Be Equal    3 Treffer    5 Treffer
```

```robot falsch
*** Test Cases ***
Login
    ${benutzer}=    Set Variable    admin
    Should Be Equal    ${benutzer}    admin

Suche
    Should Be Equal    3 Treffer    5 Treffer
```

```markdown merksatz
Meldet Robot Framework, dass kein Test zur Auswahl passt, stimmt der Name in `--test` nicht. Namen mit Leerzeichen gehören in Anführungszeichen.
```

## Ein Test für die Auswahl {id=ein-test-fuer-die-auswahl typ=schreiben sprache=robot}

Der Befehl unter dem Editor startet nur Tests, deren Name mit `Login` beginnt. Der Test `Suche` bleibt dadurch außen vor.

**Aufgabe:** Schreib den Test `Login Gast`. Er speichert `gast` in `${benutzer}` und prüft mit `Should Be Equal`, dass `${benutzer}` den Wert `gast` hat. Lass den Befehl, wie er ist.

```robot start-einstieg
*** Test Cases ***
Suche
    Should Be Equal    3 Treffer    5 Treffer

Login Gast
    ${benutzer}=    Set Variable    ___
    Should Be Equal    ${benutzer}    ___
```

```robot start
*** Test Cases ***
Suche
    Should Be Equal    3 Treffer    5 Treffer

Login Gast
    # Set Variable und Should Be Equal
```

```robot start-sicher
*** Test Cases ***
Suche
    Should Be Equal    3 Treffer    5 Treffer
```

```text befehl
robot --test "Login*" tests.robot
```

```text tipp
Der Name `Login Gast` steht ganz links, darunter die eingerückten Schritte.
```

```text tipp
`${benutzer}=    Set Variable    gast` und `Should Be Equal    ${benutzer}    gast`.
```

```python check
pruefe(test("Login Gast") is not None, f"Es läuft kein Test „Login Gast“. Gelaufen sind: {[t['name'] for t in tests]}.")
pruefe(all(t["name"].lower().startswith("login") for t in tests), "Lass den Befehl, wie er ist: Es sollen nur Login-Tests laufen.")
t = test("Login Gast")
pruefe(benutzt(t, "Should Be Equal"), "Prüfe den Benutzer mit Should Be Equal.")
pruefe(t["status"] == "PASS", f"Dein Test ist rot: {t['message']}")
```

```robot loesung
*** Test Cases ***
Suche
    Should Be Equal    3 Treffer    5 Treffer

Login Gast
    ${benutzer}=    Set Variable    gast
    Should Be Equal    ${benutzer}    gast
```

```robot richtig
*** Test Cases ***
Login Gast
    ${benutzer}=    Set Variable    gast
    Should Be Equal    ${benutzer}    gast

Suche
    Should Be Equal    3 Treffer    5 Treffer
```

```robot falsch
*** Test Cases ***
Suche
    Should Be Equal    3 Treffer    5 Treffer

Gast Login
    ${benutzer}=    Set Variable    gast
    Should Be Equal    ${benutzer}    gast
```

```robot falsch
*** Test Cases ***
Suche
    Should Be Equal    3 Treffer    5 Treffer

Login Gast
    ${benutzer}=    Set Variable    gast
    Should Be Equal    ${benutzer}    Gast
```

```markdown merksatz
Wer Tests mit `--test` auswählt, braucht sprechende Namen. Ein gemeinsamer Anfang wie `Login` macht eine ganze Gruppe auswählbar.
```

## Herausforderung: Tippfehler ohne Warten finden {id=herausforderung-dryrun typ=schreiben sprache=robot niveau=sicher}

Der Test wartet erst zehn Minuten und prüft dann. Ein Tippfehler im letzten Schritt fiele erst nach zehn Minuten auf. Der Befehl startet deshalb mit `--dryrun`: Robot Framework prüft nur, ob jedes Keyword existiert, und führt nichts aus.

**Aufgabe:** Schreib den Test `Export prüfen` mit drei Schritten: `Sleep    10 min`, dann `${datei}=    Set Variable    bericht.csv`, dann `Should End With    ${datei}    .csv`. Der Trockenlauf muss grün sein. Lass `--dryrun` im Befehl.

```robot start
*** Test Cases ***
# Test „Export prüfen“
```

```text befehl
robot --dryrun tests.robot
```

```text tipp
Im Trockenlauf meldet Robot Framework jedes unbekannte Keyword, etwa `Should End Wiht`. Vergleiche die Schreibweise genau.
```

```python check
pruefe("--dryrun" in optionen, "Lass --dryrun im Befehl, sonst wartet der Test wirklich zehn Minuten.")
t = test("Export prüfen")
pruefe(t is not None, f"Es gibt keinen Test „Export prüfen“. Gefunden: {[x['name'] for x in tests]}")
for kw in ["Sleep", "Set Variable", "Should End With"]:
    pruefe(benutzt(t, kw), f"Im Test fehlt noch {kw}.")
pruefe(t["status"] == "PASS", f"Der Trockenlauf ist rot: {t['message']}")
```

```robot loesung
*** Test Cases ***
Export prüfen
    Sleep    10 min
    ${datei}=    Set Variable    bericht.csv
    Should End With    ${datei}    .csv
```

```robot richtig
*** Test Cases ***
Export prüfen
    Sleep    10 minutes
    ${datei}    Set Variable    bericht.csv
    Should End With    ${datei}    .csv
```

```robot falsch
*** Test Cases ***
Export prüfen
    Sleep    10 min
    ${datei}=    Set Variable    bericht.csv
    Should End Wiht    ${datei}    .csv
```

```robot falsch
*** Test Cases ***
Export prüfen
    ${datei}=    Set Variable    bericht.csv
    Should End With    ${datei}    .csv
```

```markdown merksatz
`robot --dryrun tests.robot` findet unbekannte Keywords und falsche Argumente, ohne etwas auszuführen. Vor einem langen Lauf spart das Zeit.
```

## Wiederholung {typ=karten}

```robot karte
*** Test Cases ***
Erster
    Log To Console    1
Zweiter
    Log To Console    2
```

```robot karte
*** Test Cases ***
Zwei Ausgaben
    Log To Console    vorher
    Log To Console    nachher
```

## Einstufung: nur einen Test starten {id=einstufung-nur-einen-test typ=aendern sprache=robot zweck=einstufung}

**Aufgabe:** Ändere den Befehl so, dass nur der Test `Export` läuft.

```robot start
*** Test Cases ***
Import
    Should Be Equal    10 Zeilen    12 Zeilen

Export
    Should End With    bericht.csv    .csv
```

```text befehl
robot tests.robot
```

```text befehl-loesung
robot --test Export tests.robot
```

```python check
pruefe("Import" in code, "Lass den Test Import stehen und wähle nur im Befehl aus.")
pruefe([t["name"] for t in tests] == ["Export"], f"Es sollen nur Export laufen. Gelaufen sind: {[t['name'] for t in tests]}.")
pruefe(tests[0]["status"] == "PASS", f"Export ist rot: {tests[0]['message']}")
```

```robot loesung
*** Test Cases ***
Import
    Should Be Equal    10 Zeilen    12 Zeilen

Export
    Should End With    bericht.csv    .csv
```

```robot falsch
*** Test Cases ***
Export
    Should End With    bericht.csv    .csv
```
