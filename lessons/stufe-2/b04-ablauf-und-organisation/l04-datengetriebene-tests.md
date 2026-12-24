---
id: s2-b04-l04
titel: Datengetriebene Tests
stufe: 2
block: 4
block_titel: Ablauf und Organisation
nummer: 4
dauer_min: 30
version: 1
fuehrt_ein: [rf-daten]
braucht: [print, strings, kommentare, variablen, zahlen, rechnen, bool, type, typumwandlung, objekte, methoden, f-strings, listen, index, len, in, listen-aendern, slicing, dict, get, tupel, sets, verschachtelt, vergleiche, bool-logik, if, einrueckung, for, range, while, schleifen-steuerung, zaehlmuster, assert, comprehensions, funktionen, return, parameter, scope, module, eigene-module, exceptions, raise, dateien, with, dateien-schreiben, json, klassen, self, zustand, klassen-design, debugging, venv, pip, rf-testfall, rf-libraries, rf-ausfuehren, rf-log, rf-variablen, rf-listen-dicts, rf-gueltigkeit, rf-umgebungen, rf-keywords, rf-argumente, rf-resources, rf-projekt, rf-kontrollfluss, rf-setup, rf-tags]
ziele:
  - Viele Fälle mit einem Template als Tabelle schreiben
  - Den Unterschied zwischen Test Template und [Template] in einem Test erklären
  - Testdaten aus einer CSV-Datei in Robot-Zeilen umwandeln
---

## Eine Tabelle statt vieler Tests {id=eine-tabelle-statt-vieler-tests typ=info}

Oft prüfst du dasselbe mit verschiedenen Daten: leerer Benutzer, leeres Passwort, falsches Passwort. Statt drei fast gleiche Tests zu schreiben, legst du ein **Template** fest. Jede Zeile ruft dann dieses Keyword mit ihren Werten auf:

```robot
*** Settings ***
Test Template    Anmeldung Sollte Scheitern Mit

*** Test Cases ***    BENUTZER    PASSWORT    MELDUNG
Leerer Benutzer       ${EMPTY}    geheim      Benutzer fehlt
Leeres Passwort       anna        ${EMPTY}    Passwort fehlt
Falsches Passwort     anna        falsch      Anmeldung fehlgeschlagen

*** Keywords ***
Anmeldung Sollte Scheitern Mit
    [Arguments]    ${benutzer}    ${passwort}    ${meldung}
    ${ergebnis}=    Melde An    ${benutzer}    ${passwort}
    Should Be Equal    ${ergebnis}    ${meldung}

Melde An
    [Arguments]    ${benutzer}    ${passwort}
    IF    $benutzer == ''    RETURN    Benutzer fehlt
    IF    $passwort == ''    RETURN    Passwort fehlt
    IF    $passwort != 'geheim'    RETURN    Anmeldung fehlgeschlagen
    RETURN    Willkommen ${benutzer}
```

- Mit `Test Template` unter `*** Settings ***` ist **jede Zeile ein eigener Test**. Der Report zeigt hier drei Tests.
- Die Spaltennamen hinter `*** Test Cases ***` sind nur Beschriftung für Menschen.
- `${EMPTY}` steht für einen leeren Text. Viele Leerzeichen sind nur ein breiter Trenner: Ohne `${EMPTY}` fehlt ein Wert, und Robot Framework meldet `expected 3 arguments, got 2.`

Alternativ hat **ein** Test mehrere Datenzeilen: `[Template]    Keyword` im Test, darunter die Zeilen. Dann laufen alle Zeilen, auch wenn eine scheitert, und der Test meldet am Ende alle Fehler zusammen.

```markdown hintergrund
`Melde An` ist hier nur ein Platzhalter, damit das Beispiel ohne Anwendung läuft. Im echten Test steckt darin die Anmeldung über den Browser.

Für große Tabellen in CSV- oder Excel-Dateien gibt es die externe Library DataDriver. Sie erzeugt aus jeder Zeile einen Test. Für ein paar Dutzend Fälle reicht die Tabelle in der `.robot`-Datei: Sie steht im Repository gleich neben dem Test.
```

## Alle Zeilen oder Abbruch? {id=alle-zeilen-oder-abbruch typ=frage}

Was meldet dieser Test?

```robot
*** Test Cases ***
Umrechnung
    [Template]    Should Be Equal As Integers
    1    1
    2    3
    4    4
    5    6
```

```text wahl-richtig
Er ist rot mit `Several failures occurred:` und den Fehlern `2 != 3` und `5 != 6`.
```

```text wahl
Er ist rot mit `2 != 3`, danach läuft keine Zeile mehr.
---
Bei Templates macht Robot Framework nach einer gescheiterten Zeile weiter. So siehst du alle kaputten Fälle auf einmal.
```

```text wahl
Er ist grün, weil zwei von vier Zeilen stimmen.
---
Eine einzige gescheiterte Zeile macht den Test rot. Es gibt kein „überwiegend grün“.
```

```markdown erklaerung
Mit `[Template]` gelten alle Zeilen als ein Test, und Robot Framework prüft jede, auch nach einem Fehler. Am Ende sammelt es alle Meldungen. Im Log siehst du jede Zeile als eigenes Keyword, grün oder rot.
```

## Wie viele Tests im Report? {id=wie-viele-tests-im-report typ=frage}

Das Beispiel aus der Erklärung hat drei Datenzeilen und nutzt `Test Template`. Was zeigt der Report?

```text wahl-richtig
Drei Tests mit den Namen aus der ersten Spalte.
```

```text wahl
Einen Test mit drei Zeilen.
---
Das wäre so mit `[Template]` in einem einzigen Test. Mit `Test Template` unter `*** Settings ***` ist jede Zeile ein eigener Test.
```

```text wahl
Einen Test pro Spalte, also drei.
---
Die Spalten sind die Argumente. Tests entstehen aus den Zeilen.
```

```markdown erklaerung
Mit `Test Template` bekommt jeder Fall einen eigenen Namen, eigene Tags und eine eigene Zeile im Report. Darum ist das meist die bessere Wahl: Man sieht sofort, welcher Fall rot ist.
```

## Testdaten aus CSV {id=testdaten-aus-csv typ=schreiben}

Die Fachabteilung liefert Testfälle als CSV-Datei mit Semikolon. Ein Skript soll daraus Zeilen für ein `Test Template` machen.

**Aufgabe:** Schreib `als_robot(csv_text)`. Die erste Zeile enthält die Spaltennamen. Für jede weitere Zeile entsteht eine Robot-Zeile: die Werte, getrennt durch vier Leerzeichen, leere Werte als `${EMPTY}`. Die Funktion gibt die Liste der Zeilen zurück. Gib die Zeilen für `CSV` aus:

```text
Leerer Benutzer    ${EMPTY}    geheim    Benutzer fehlt
Leeres Passwort    anna    ${EMPTY}    Passwort fehlt
Falsches Passwort    anna    falsch    Anmeldung fehlgeschlagen
```

```python start
import csv
import io

CSV = """name;benutzer;passwort;meldung
Leerer Benutzer;;geheim;Benutzer fehlt
Leeres Passwort;anna;;Passwort fehlt
Falsches Passwort;anna;falsch;Anmeldung fehlgeschlagen
"""
# Dein Code
```

```text tipp
`csv.reader(io.StringIO(csv_text), delimiter=";")` liefert jede Zeile als Liste. `next(leser)` überspringt die Kopfzeile.
```

```text tipp
Geh die Werte einer Zeile durch und ersetz `""` durch `"${EMPTY}"`. Danach verbindet `"    ".join(teile)` sie zu einer Zeile.
```

```python check
zeilen = [z.strip() for z in ausgabe.splitlines() if z.strip()]
pruefe(zeilen == ["Leerer Benutzer    ${EMPTY}    geheim    Benutzer fehlt", "Leeres Passwort    anna    ${EMPTY}    Passwort fehlt", "Falsches Passwort    anna    falsch    Anmeldung fehlgeschlagen"], f"Die Ausgabe passt noch nicht: {zeilen}")
pruefe(als_robot("a;b\n") == [], "Nur eine Kopfzeile ergibt keine Testzeilen.")
pruefe(als_robot('name;text\nMit Semikolon;"x;y"\n') == ["Mit Semikolon    x;y"], "Werte in Anführungszeichen dürfen ein Semikolon enthalten, wie CSV es vorsieht.")
```

```python loesung
import csv
import io

CSV = """name;benutzer;passwort;meldung
Leerer Benutzer;;geheim;Benutzer fehlt
Leeres Passwort;anna;;Passwort fehlt
Falsches Passwort;anna;falsch;Anmeldung fehlgeschlagen
"""

def als_robot(csv_text):
    leser = csv.reader(io.StringIO(csv_text), delimiter=";")
    next(leser)
    zeilen = []
    for werte in leser:
        teile = []
        for wert in werte:
            if not wert:
                wert = "${EMPTY}"
            teile.append(wert)
        zeilen.append("    ".join(teile))
    return zeilen

for zeile in als_robot(CSV):
    print(zeile)
```

```python falsch
import csv
import io

CSV = """name;benutzer;passwort;meldung
Leerer Benutzer;;geheim;Benutzer fehlt
Leeres Passwort;anna;;Passwort fehlt
Falsches Passwort;anna;falsch;Anmeldung fehlgeschlagen
"""

def als_robot(csv_text):
    leser = csv.reader(io.StringIO(csv_text), delimiter=";")
    next(leser)
    return ["    ".join(werte) for werte in leser]

for zeile in als_robot(CSV):
    print(zeile)
```

```python falsch
import csv
import io

CSV = """name;benutzer;passwort;meldung
Leerer Benutzer;;geheim;Benutzer fehlt
Leeres Passwort;anna;;Passwort fehlt
Falsches Passwort;anna;falsch;Anmeldung fehlgeschlagen
"""

def als_robot(csv_text):
    zeilen = []
    for zeile in csv_text.splitlines()[1:]:
        teile = []
        for wert in zeile.split(";"):
            if not wert:
                wert = "${EMPTY}"
            teile.append(wert)
        zeilen.append("    ".join(teile))
    return zeilen

for zeile in als_robot(CSV):
    print(zeile)
```

```python richtig
import csv
import io

CSV = """name;benutzer;passwort;meldung
Leerer Benutzer;;geheim;Benutzer fehlt
Leeres Passwort;anna;;Passwort fehlt
Falsches Passwort;anna;falsch;Anmeldung fehlgeschlagen
"""

def als_robot(csv_text):
    zeilen = list(csv.reader(io.StringIO(csv_text), delimiter=";"))
    ergebnis = []
    for werte in zeilen[1:]:
        teile = []
        for wert in werte:
            if wert == "":
                wert = "${EMPTY}"
            teile.append(wert)
        ergebnis.append("    ".join(teile))
    return ergebnis

for zeile in als_robot(CSV):
    print(zeile)
```

```markdown merksatz
Datengetriebene Tests trennen Ablauf und Daten: ein Keyword für den Ablauf, eine Tabelle für die Fälle. Leere Werte schreibst du als `${EMPTY}`.
```

## Datengetrieben auf deinem Rechner {id=datengetrieben-auf-deinem-rechner typ=lokal}

Leg `tests/04__testdesign/anmeldung_daten.robot` mit dem Beispiel aus der Erklärung an und starte es. Dann:

1. Ergänze einen vierten Fall: Benutzer `anna`, Passwort `geheim`, erwartete Meldung `Willkommen anna`. Passt das zum Namen des Templates? Benenne das Template so um, dass es zu allen Fällen passt, etwa `Anmeldung Sollte Melden`.
2. Verdirb absichtlich die erwartete Meldung in einer Zeile und starte erneut.
3. Bau dieselben Fälle einmal als **einen** Test mit `[Template]` und vergleiche den Report.

```markdown selbstcheck
- Mit `Test Template` zeigt der Report vier Tests, einer davon rot nach Schritt 2
- Die anderen Fälle laufen trotz des roten Falls durch
- Mit `[Template]` in einem Test zeigt der Report einen einzigen roten Test mit `Several failures occurred`
- Am Ende sind alle Fälle wieder grün
```

```text tipp
Steht in einer Zeile ein Wert zu viel oder zu wenig, meldet Robot Framework etwa `Keyword 'Anmeldung Sollte Melden' expected 3 arguments, got 2.` Meist fehlt dann ein `${EMPTY}`.
```

```text tipp
Spalten untereinander auszurichten ist nicht nötig, aber lesbarer. Robot Framework braucht zwischen zwei Werten nur mindestens zwei Leerzeichen.
```

```markdown merksatz
Ein Fall pro Zeile, ein Test pro Fall: So zeigt der Report genau, welche Daten den Fehler auslösen.
```
