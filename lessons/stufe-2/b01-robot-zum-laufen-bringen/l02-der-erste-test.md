---
id: s2-b01-l02
titel: Der erste Test
stufe: 2
block: 1
block_titel: Robot zum Laufen bringen
nummer: 2
dauer_min: 30
version: 1
fuehrt_ein: [rf-testfall]
braucht: [print, strings, kommentare, variablen, zahlen, rechnen, bool, type, typumwandlung, objekte, methoden, f-strings, listen, index, len, in, listen-aendern, slicing, dict, get, tupel, sets, verschachtelt, vergleiche, bool-logik, if, einrueckung, for, range, while, schleifen-steuerung, zaehlmuster, assert, comprehensions, funktionen, return, parameter, scope, module, eigene-module, exceptions, raise, dateien, with, dateien-schreiben, json, klassen, self, zustand, klassen-design, debugging, venv, pip, rf-installation]
ziele:
  - Den Aufbau einer .robot-Datei mit Abschnitten, Testfällen und Keywords lesen
  - Trennzeichen richtig setzen und erklären, warum ein einzelnes Leerzeichen nicht trennt
  - Einen eigenen Test schreiben, ausführen und an der Konsole ablesen, was passiert ist
---

## Aufbau einer .robot-Datei {id=aufbau-einer-robot-datei typ=info}

Eine Testdatei endet auf `.robot` und besteht aus Abschnitten, die mit drei Sternen beginnen:

```robot
*** Test Cases ***
Begrüßung stimmt
    ${text}=    Set Variable    Hallo Welt
    Should Be Equal    ${text}    Hallo Welt
    Log    Alles gut
```

- `*** Test Cases ***` leitet die Testfälle ein. Daneben gibt es `*** Settings ***`, `*** Variables ***`, `*** Keywords ***` und `*** Comments ***`.
- Der **Name des Tests** steht ganz links: `Begrüßung stimmt`.
- Darunter, eingerückt, die **Schritte**. Jeder Schritt ist ein **Keyword**, gefolgt von seinen Argumenten.
- Zwischen Keyword und Argumenten stehen **mindestens zwei Leerzeichen**. Üblich sind vier, damit man es sieht.

`Set Variable`, `Should Be Equal` und `Log` kommen aus der Library **BuiltIn**, die immer da ist. Ein Test ist grün (`PASS`), wenn alle Schritte durchlaufen. Scheitert ein Schritt, ist er rot (`FAIL`), und die folgenden Schritte laufen nicht mehr.

```markdown hintergrund
Keyword-Namen sind unabhängig von Groß- und Kleinschreibung und Leerzeichen: `Should Be Equal`, `should be equal` und `ShouldBeEqual` meinen dasselbe. Üblich ist die Schreibweise mit großen Anfangsbuchstaben.

Ein einzelnes Leerzeichen gehört zum Text. Darum ist `Hallo Welt` **ein** Argument. Robot Framework trennt nur bei zwei oder mehr Leerzeichen oder einem Tabulator.

Seit Robot Framework 7 darf man `${text}=` auch ohne `=` schreiben. Mit `=` ist sofort klar, dass hier etwas gespeichert wird.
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

## Was läuft noch nach einem Fehler? {id=was-laeuft-noch typ=frage}

Die Datei hat zwei Tests. Welche `Log`-Zeilen landen im Log?

```robot
*** Test Cases ***
Erster Test
    Log    A
    Should Be Equal    1    2
    Log    B

Zweiter Test
    Log    C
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
Nach dem gescheiterten Schritt läuft im selben Test nichts mehr. `B` wird nie geloggt.
```

```markdown erklaerung
`Should Be Equal    1    2` scheitert, der erste Test bricht dort ab und ist `FAIL`. Der zweite Test startet unabhängig davon und ist `PASS`. Die Konsole meldet `2 tests, 1 passed, 1 failed`.
```

## Zeilen wie Robot zerlegen {id=zeilen-wie-robot-zerlegen typ=schreiben}

Um die Trennregel zu verstehen, baust du sie in Python nach.

**Aufgabe:** Schreib `zerlege(zeile)`. Sie zerlegt eine Zeile aus einem Test an zwei oder mehr Leerzeichen und gibt die Teile als Liste zurück, ohne Leerzeichen am Rand und ohne leere Teile. Ein einzelnes Leerzeichen trennt nicht. Prüfe damit `ZEILEN` und gib für jede Zeile die Liste aus:

```text
['Should Be Equal', '${text}', 'Hallo Welt']
['Log', 'Alles gut']
['Should Be Equal ${titel} Anmeldung']
```

```python start
ZEILEN = [
    "    Should Be Equal    ${text}    Hallo Welt",
    "    Log  Alles gut",
    "    Should Be Equal ${titel} Anmeldung",
]
# Dein Code
```

```text tipp
`zeile.split("  ")` trennt an genau zwei Leerzeichen. Bei vier Leerzeichen entstehen dabei leere Teile, die du herausfilterst.
```

```text tipp
Eine Comprehension erledigt beides: `[teil.strip() for teil in zeile.split("  ") if teil.strip()]`.
```

```python check
zeilen = [z.strip() for z in ausgabe.splitlines() if z.strip()]
pruefe(zeilen == ["['Should Be Equal', '${text}', 'Hallo Welt']", "['Log', 'Alles gut']", "['Should Be Equal ${titel} Anmeldung']"], f"Die Ausgabe passt noch nicht: {zeilen}")
pruefe(zerlege("Set Variable     a b") == ["Set Variable", "a b"], "Auch fünf Leerzeichen sind ein Trennzeichen.")
pruefe(zerlege("   ") == [], "Eine leere Zeile ergibt eine leere Liste.")
```

```python loesung
ZEILEN = [
    "    Should Be Equal    ${text}    Hallo Welt",
    "    Log  Alles gut",
    "    Should Be Equal ${titel} Anmeldung",
]

def zerlege(zeile):
    return [teil.strip() for teil in zeile.split("  ") if teil.strip()]

for zeile in ZEILEN:
    print(zerlege(zeile))
```

```python falsch
ZEILEN = [
    "    Should Be Equal    ${text}    Hallo Welt",
    "    Log  Alles gut",
    "    Should Be Equal ${titel} Anmeldung",
]

def zerlege(zeile):
    return zeile.split()

for zeile in ZEILEN:
    print(zerlege(zeile))
```

```python falsch
ZEILEN = [
    "    Should Be Equal    ${text}    Hallo Welt",
    "    Log  Alles gut",
    "    Should Be Equal ${titel} Anmeldung",
]

def zerlege(zeile):
    return zeile.strip().split("    ")

for zeile in ZEILEN:
    print(zerlege(zeile))
```

```python richtig
ZEILEN = [
    "    Should Be Equal    ${text}    Hallo Welt",
    "    Log  Alles gut",
    "    Should Be Equal ${titel} Anmeldung",
]

def zerlege(zeile):
    teile = []
    for teil in zeile.split("  "):
        teil = teil.strip()
        if teil != "":
            teile.append(teil)
    return teile

for zeile in ZEILEN:
    print(zerlege(zeile))
```

```markdown merksatz
Robot Framework trennt bei zwei oder mehr Leerzeichen. Ein einzelnes Leerzeichen gehört zum Namen oder zum Argument.
```

## Dein erster Test im Browser {id=erster-test-im-browser typ=schreiben sprache=robot}

Hier läuft echtes Robot Framework, direkt im Browser. Installieren musst du dafür nichts.

**Aufgabe:** Ergänze den Test `Umgebung stimmt`. Speichere mit `Set Variable` den Text `INT` in `${umgebung}` und prüfe mit `Should Be Equal`, dass `${umgebung}` den Wert `INT` hat. Führe ihn aus und lies die Konsole.

```robot start
*** Test Cases ***
Umgebung stimmt
    # Erst Set Variable, dann Should Be Equal
```

```text tipp
Die erste Zeile speichert: `${umgebung}=    Set Variable    INT`. Zwischen den Teilen stehen vier Leerzeichen.
```

```text tipp
Die zweite Zeile prüft: `Should Be Equal    ${umgebung}    INT`. Beide Zeilen sind eingerückt, sonst hält Robot sie für neue Tests.
```

```python check
pruefe(test("Umgebung stimmt") is not None, "Der Test soll weiter „Umgebung stimmt“ heißen und ganz links stehen.")
t = test("Umgebung stimmt")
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
    Log    Umgebung ist ${umgebung}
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
    Log    ${umgebung}
```

```robot falsch
*** Test Cases ***
Umgebung stimmt
    ${umgebung}=    Set Variable    INT
    Should Be Equal    ${umgebung}    QA
```

```markdown merksatz
Zwischen Keyword und Argumenten stehen mindestens zwei Leerzeichen. Grün ist ein Test, wenn jeder Schritt durchgelaufen ist.
```

## Dein erster Test auf deinem Rechner {id=erster-test-auf-deinem-rechner typ=lokal}

Leg im Ordner `robot-lernen` die Datei `erster_test.robot` an, mit zwei Tests. Der zweite scheitert absichtlich:

```robot
*** Test Cases ***
Begrüßung stimmt
    ${text}=    Set Variable    Hallo Welt
    Should Be Equal    ${text}    Hallo Welt

Absichtlich rot
    Should Be Equal    ${1}    ${2}
```

Starte ihn mit aktiver venv:

```text
robot erster_test.robot
```

Lies die Konsole: Name der Suite, jeder Test mit `PASS` oder `FAIL`, beim roten Test die Meldung, am Ende die Zusammenfassung. Ändere danach den zweiten Test so, dass er grün wird, und starte erneut.

```markdown selbstcheck
- Die Konsole zeigt `2 tests, 1 passed, 1 failed` und beim roten Test die Meldung `1 != 2`
- Nach der Änderung zeigt sie `2 tests, 2 passed, 0 failed`
- Im Ordner liegen `log.html`, `report.html` und `output.xml`
```

```text tipp
`robot` wird nicht gefunden? Dann ist die venv in diesem Terminal nicht aktiv (Lektion 1).
```

```text tipp
Die Meldung `Non-existing setting` oder `No keyword with name` deutet fast immer auf fehlende Leerzeichen oder eine falsche Einrückung hin. Die Schritte brauchen am Zeilenanfang mindestens zwei Leerzeichen.
```

```markdown merksatz
Die Konsole ist die erste Rückmeldung: Pro Test PASS oder FAIL, beim Fehler die Meldung, am Ende die Zusammenfassung.
```
