---
id: s2-b04-l04
titel: Datengetriebene Tests – ein Ablauf, viele Datensätze
stufe: 2
block: 4
block_titel: Ablauf und Organisation
nummer: 4
dauer_min: 30
version: 2
fuehrt_ein: [rf-daten]
braucht: [print, strings, kommentare, variablen, zahlen, rechnen, bool, type, typumwandlung, objekte, methoden, f-strings, listen, index, len, in, listen-aendern, slicing, dict, get, tupel, sets, verschachtelt, vergleiche, bool-logik, if, einrueckung, for, range, while, schleifen-steuerung, zaehlmuster, assert, comprehensions, funktionen, return, parameter, scope, module, eigene-module, rf-testfall, rf-libraries, rf-ausfuehren, rf-log, rf-variablen, rf-listen-dicts, rf-gueltigkeit, rf-umgebungen, rf-keywords, rf-argumente, rf-resources, rf-projekt, rf-kontrollfluss, rf-setup, rf-tags]
ziele:
  - Mit Test Template aus jeder Datenzeile einen eigenen Test machen
  - Mit [Template] mehrere Datenzeilen in einem Test prüfen
  - Leere Werte mit ${EMPTY} angeben
---

## Eine Tabelle statt vieler Tests {id=eine-tabelle-statt-vieler-tests typ=info}

Oft prüfst du dasselbe mit verschiedenen Daten: leerer Benutzer, leeres Passwort, falsches Passwort. Statt drei fast gleiche Tests zu schreiben, legst du ein **Template** fest. Jede Zeile ruft dann dieses Keyword mit ihren Werten auf:

```robot
*** Settings ***
Test Template    Anmeldung Sollte Melden

*** Test Cases ***    BENUTZER    PASSWORT    MELDUNG
Leerer Benutzer       ${EMPTY}    geheim      Benutzer fehlt
Leeres Passwort       anna        ${EMPTY}    Passwort fehlt
Falsches Passwort     anna        falsch      Anmeldung fehlgeschlagen

*** Keywords ***
Anmeldung Sollte Melden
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

- Mit `Test Template` unter `*** Settings ***` ist **jede Zeile ein eigener Test**. Der Report zeigt hier drei Tests, jeder mit Namen, eigenen Tags und eigenem Ergebnis.
- Die Spaltennamen hinter `*** Test Cases ***` sind nur Beschriftung für Menschen.
- `${EMPTY}` steht für einen leeren Text. Viele Leerzeichen sind nur ein breiter Trenner: Ohne `${EMPTY}` fehlt ein Wert, und Robot Framework meldet `expected 3 arguments, got 2`.

Alternativ hat **ein** Test mehrere Datenzeilen: `[Template]    Keyword` im Test, darunter die Zeilen. Dann laufen alle Zeilen, auch wenn eine scheitert, und der Test meldet am Ende alle Fehler zusammen.

```markdown hintergrund
`Melde An` ist hier ein Platzhalter, damit das Beispiel ohne Anwendung läuft. Im echten Test steckt darin die Anmeldung über den Browser.

In einer Bedingung wie `IF    $benutzer == ''` steht die Variable mit `$` ohne Klammern. Dann vergleicht Robot Framework den Wert selbst, auch wenn er leer ist oder Anführungszeichen enthält.

Für große Tabellen in CSV- oder Excel-Dateien gibt es die externe Library DataDriver. Für ein paar Dutzend Fälle reicht die Tabelle in der `.robot`-Datei: Sie steht im Repository gleich neben dem Test.
```

## Was zeigt die Konsole? {id=was-zeigt-die-konsole typ=vorhersage sprache=robot}

```robot code
*** Settings ***
Test Template    Begrüße

*** Test Cases ***    NAME     ROLLE
Admin                 anna     admin
Gast                  ben      gast

*** Keywords ***
Begrüße
    [Arguments]    ${name}    ${rolle}
    Log To Console    ${name} ist ${rolle}
```

```text denkfehler
Admin
Gast
---
Die erste Spalte ist der Name des Tests. Das Template bekommt nur die Werte dahinter.
```

```text denkfehler
anna ist admin
---
Mit `Test Template` läuft das Keyword für jede Zeile, hier zweimal.
```

```markdown erklaerung
Jede Zeile ist ein Test. Robot Framework ruft `Begrüße` mit den Werten der Zeile auf: `anna` und `admin`, dann `ben` und `gast`.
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

## Wie viele Tests im Report? {id=wie-viele-tests-im-report typ=frage niveau=einstieg,basis}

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

## Das Template festlegen {id=das-template-festlegen typ=luecke sprache=robot}

**Aufgabe:** Jede Zeile soll `Länge Sollte Sein` aufrufen. Ersetze die Lücke.

```robot start
*** Settings ***
___    Länge Sollte Sein

*** Test Cases ***    TEXT     LÄNGE
Kurz                  abc      3
Lang                  abcdef   6

*** Keywords ***
Länge Sollte Sein
    [Arguments]    ${text}    ${laenge}
    Length Should Be    ${text}    ${laenge}
    Log To Console    ${text} hat ${laenge}
```

```text tipp
Die Einstellung gilt für alle Tests der Datei und steht unter `*** Settings ***`.
```

```python check
pruefe(len(tests) == 2 and all(t["status"] == "PASS" for t in tests), f"Beide Zeilen sollen als grüne Tests laufen: {[(t['name'], t['message']) for t in tests]}")
pruefe("abc hat 3" in ausgabe and "abcdef hat 6" in ausgabe, "Das Keyword soll für jede Zeile laufen.")
```

```robot loesung
*** Settings ***
Test Template    Länge Sollte Sein

*** Test Cases ***    TEXT     LÄNGE
Kurz                  abc      3
Lang                  abcdef   6

*** Keywords ***
Länge Sollte Sein
    [Arguments]    ${text}    ${laenge}
    Length Should Be    ${text}    ${laenge}
    Log To Console    ${text} hat ${laenge}
```

```robot falsch
*** Settings ***
Test Setup    Länge Sollte Sein

*** Test Cases ***    TEXT     LÄNGE
Kurz                  abc      3
Lang                  abcdef   6

*** Keywords ***
Länge Sollte Sein
    [Arguments]    ${text}    ${laenge}
    Length Should Be    ${text}    ${laenge}
    Log To Console    ${text} hat ${laenge}
```

```markdown merksatz
`Test Template    Keyword` macht aus jeder Zeile unter `*** Test Cases ***` einen Test, der das Keyword mit den Werten der Zeile aufruft.
```

## Fehler finden: der leere Wert {id=fehler-finden-leerer-wert typ=bug sprache=robot}

Der Fall `Leeres Passwort` meldet `expected 3 arguments, got 2`.

**Aufgabe:** Mach alle Tests grün. Die Tabelle behält drei Spalten.

```robot start
*** Settings ***
Test Template    Anmeldung Sollte Melden

*** Test Cases ***    BENUTZER    PASSWORT    MELDUNG
Leerer Benutzer       ${EMPTY}    geheim      Benutzer fehlt
Leeres Passwort       anna                    Passwort fehlt
Richtig               anna        geheim      Willkommen anna

*** Keywords ***
Anmeldung Sollte Melden
    [Arguments]    ${benutzer}    ${passwort}    ${meldung}
    ${ergebnis}=    Melde An    ${benutzer}    ${passwort}
    Should Be Equal    ${ergebnis}    ${meldung}

Melde An
    [Arguments]    ${benutzer}    ${passwort}
    IF    $benutzer == ''    RETURN    Benutzer fehlt
    IF    $passwort == ''    RETURN    Passwort fehlt
    RETURN    Willkommen ${benutzer}
```

```text tipp
Die vielen Leerzeichen sind nur ein breiter Trenner. Wie schreibt man einen leeren Wert?
```

```python check
pruefe(len(tests) == 3 and all(t["status"] == "PASS" for t in tests), f"Alle drei Fälle sollen grün sein: {[(t['name'], t['message']) for t in tests if t['status'] != 'PASS']}")
pruefe("Passwort fehlt" in code and "IF    $passwort == ''" in code, "Die erwartete Meldung und das Keyword bleiben.")
pruefe(not ungeprueft(), f"Diese Tests prüfen nichts mehr: {ungeprueft()}. Lass die Prüfungen stehen (Should …, Get … mit ==, Wait For …).")
```

```robot loesung
*** Settings ***
Test Template    Anmeldung Sollte Melden

*** Test Cases ***    BENUTZER    PASSWORT    MELDUNG
Leerer Benutzer       ${EMPTY}    geheim      Benutzer fehlt
Leeres Passwort       anna        ${EMPTY}    Passwort fehlt
Richtig               anna        geheim      Willkommen anna

*** Keywords ***
Anmeldung Sollte Melden
    [Arguments]    ${benutzer}    ${passwort}    ${meldung}
    ${ergebnis}=    Melde An    ${benutzer}    ${passwort}
    Should Be Equal    ${ergebnis}    ${meldung}

Melde An
    [Arguments]    ${benutzer}    ${passwort}
    IF    $benutzer == ''    RETURN    Benutzer fehlt
    IF    $passwort == ''    RETURN    Passwort fehlt
    RETURN    Willkommen ${benutzer}
```

```robot falsch
*** Settings ***
Test Template    Anmeldung Sollte Melden

*** Test Cases ***    BENUTZER    PASSWORT    MELDUNG
Leerer Benutzer       ${EMPTY}    geheim      Benutzer fehlt
Leeres Passwort       anna        leer        Passwort fehlt
Richtig               anna        geheim      Willkommen anna

*** Keywords ***
Anmeldung Sollte Melden
    [Arguments]    ${benutzer}    ${passwort}    ${meldung}
    ${ergebnis}=    Melde An    ${benutzer}    ${passwort}
    Should Be Equal    ${ergebnis}    ${meldung}

Melde An
    [Arguments]    ${benutzer}    ${passwort}
    IF    $benutzer == ''    RETURN    Benutzer fehlt
    IF    $passwort == ''    RETURN    Passwort fehlt
    RETURN    Willkommen ${benutzer}
```

```markdown merksatz
Leere Werte in einer Tabelle schreibst du als `${EMPTY}`. Ohne ihn verschwindet die Spalte, und die Argumente rutschen nach links.
```

## Eine Tabelle für Status-Codes {id=tabelle-fuer-status-codes typ=schreiben sprache=robot}

Das Keyword `Bewertung Sollte Sein` gibt es schon.

**Aufgabe:** Mach mit `Test Template` eine Tabelle mit drei Tests: `Erfolg` mit `200` und `ok`, `Nicht gefunden` mit `404` und `Aufruf`, `Server-Fehler` mit `503` und `Server`.

```robot start-einstieg
*** Settings ***
Test Template    Bewertung Sollte Sein

*** Test Cases ***    CODE    BEWERTUNG
Erfolg                200     ok
Nicht gefunden        ___     Aufruf
Server-Fehler         503     ___

*** Keywords ***
Bewertung Sollte Sein
    [Arguments]    ${code}    ${erwartet}
    IF    ${code} < 300
        VAR    ${bewertung}    ok
    ELSE IF    ${code} < 500
        VAR    ${bewertung}    Aufruf
    ELSE
        VAR    ${bewertung}    Server
    END
    Should Be Equal    ${bewertung}    ${erwartet}
    Log To Console    ${code} ${bewertung}
```

```robot start
*** Settings ***
Test Template    Bewertung Sollte Sein

*** Test Cases ***    CODE    BEWERTUNG
# drei Zeilen

*** Keywords ***
Bewertung Sollte Sein
    [Arguments]    ${code}    ${erwartet}
    IF    ${code} < 300
        VAR    ${bewertung}    ok
    ELSE IF    ${code} < 500
        VAR    ${bewertung}    Aufruf
    ELSE
        VAR    ${bewertung}    Server
    END
    Should Be Equal    ${bewertung}    ${erwartet}
    Log To Console    ${code} ${bewertung}
```

```robot start-sicher
*** Keywords ***
Bewertung Sollte Sein
    [Arguments]    ${code}    ${erwartet}
    IF    ${code} < 300
        VAR    ${bewertung}    ok
    ELSE IF    ${code} < 500
        VAR    ${bewertung}    Aufruf
    ELSE
        VAR    ${bewertung}    Server
    END
    Should Be Equal    ${bewertung}    ${erwartet}
    Log To Console    ${code} ${bewertung}
```

```text tipp
Jede Zeile: Name des Tests, dann Code und Bewertung, getrennt durch mindestens zwei Leerzeichen.
```

```text tipp
`Test Template    Bewertung Sollte Sein` steht unter `*** Settings ***`, die Zeilen unter `*** Test Cases ***`.
```

```python check
namen = sorted(t["name"] for t in tests)
pruefe(namen == ["Erfolg", "Nicht gefunden", "Server-Fehler"], f"Es sollen genau die Tests Erfolg, Nicht gefunden und Server-Fehler laufen. Gefunden: {namen}")
pruefe(all(t["status"] == "PASS" for t in tests), f"Rote Fälle: {[(t['name'], t['message']) for t in tests if t['status'] != 'PASS']}")
for z in ["200 ok", "404 Aufruf", "503 Server"]:
    pruefe(z in ausgabe, f"In der Konsole fehlt „{z}“.")
pruefe("Test Template" in code, "Nutze Test Template.")
pruefe(not ungeprueft(), f"Diese Tests prüfen nichts mehr: {ungeprueft()}. Lass die Prüfungen stehen (Should …, Get … mit ==, Wait For …).")
```

```robot loesung
*** Settings ***
Test Template    Bewertung Sollte Sein

*** Test Cases ***    CODE    BEWERTUNG
Erfolg                200     ok
Nicht gefunden        404     Aufruf
Server-Fehler         503     Server

*** Keywords ***
Bewertung Sollte Sein
    [Arguments]    ${code}    ${erwartet}
    IF    ${code} < 300
        VAR    ${bewertung}    ok
    ELSE IF    ${code} < 500
        VAR    ${bewertung}    Aufruf
    ELSE
        VAR    ${bewertung}    Server
    END
    Should Be Equal    ${bewertung}    ${erwartet}
    Log To Console    ${code} ${bewertung}
```

```robot richtig
*** Settings ***
Test Template    Bewertung Sollte Sein

*** Test Cases ***
Server-Fehler    503    Server
Erfolg    200    ok
Nicht gefunden    404    Aufruf

*** Keywords ***
Bewertung Sollte Sein
    [Arguments]    ${code}    ${erwartet}
    IF    ${code} < 300
        VAR    ${bewertung}    ok
    ELSE IF    ${code} < 500
        VAR    ${bewertung}    Aufruf
    ELSE
        VAR    ${bewertung}    Server
    END
    Should Be Equal    ${bewertung}    ${erwartet}
    Log To Console    ${code} ${bewertung}
```

```robot falsch
*** Test Cases ***
Codes
    [Template]    Bewertung Sollte Sein
    200    ok
    404    Aufruf
    503    Server

*** Keywords ***
Bewertung Sollte Sein
    [Arguments]    ${code}    ${erwartet}
    IF    ${code} < 300
        VAR    ${bewertung}    ok
    ELSE IF    ${code} < 500
        VAR    ${bewertung}    Aufruf
    ELSE
        VAR    ${bewertung}    Server
    END
    Should Be Equal    ${bewertung}    ${erwartet}
    Log To Console    ${code} ${bewertung}
```

```robot falsch
*** Settings ***
Test Template    Bewertung Sollte Sein

*** Test Cases ***    CODE    BEWERTUNG
Erfolg                200     ok
Nicht gefunden        404 Aufruf
Server-Fehler         503     Server

*** Keywords ***
Bewertung Sollte Sein
    [Arguments]    ${code}    ${erwartet}
    IF    ${code} < 300
        VAR    ${bewertung}    ok
    ELSE IF    ${code} < 500
        VAR    ${bewertung}    Aufruf
    ELSE
        VAR    ${bewertung}    Server
    END
    Should Be Equal    ${bewertung}    ${erwartet}
    Log To Console    ${code} ${bewertung}
```

```markdown merksatz
Eine Zeile pro Fall, ein Keyword für alle. Neue Fälle kosten eine Zeile statt eines ganzen Tests.
```

## Herausforderung: alle Zeilen in einem Test {id=herausforderung-alle-zeilen typ=schreiben sprache=robot niveau=sicher}

**Aufgabe:** Schreib den Test `Umgebungen erreichbar` mit `[Template]    Umgebung Sollte Bekannt Sein`. Er prüft die Zeilen `DEV`, `QA` und `PROD`.

```robot start
*** Variables ***
@{UMGEBUNGEN}    DEV    QA    PROD

*** Test Cases ***
# Test „Umgebungen erreichbar“ mit [Template]

*** Keywords ***
Umgebung Sollte Bekannt Sein
    [Arguments]    ${umgebung}
    Should Contain    ${UMGEBUNGEN}    ${umgebung}
    Log To Console    ${umgebung} bekannt
```

```text tipp
`[Template]` steht als erste Zeile im Test, darunter je Zeile ein Wert.
```

```python check
t = test("Umgebungen erreichbar")
pruefe(t is not None, f"Es gibt keinen Test „Umgebungen erreichbar“. Gefunden: {[x['name'] for x in tests]}")
pruefe(len(tests) == 1, "Alle Zeilen gehören in einen einzigen Test.")
pruefe(t["status"] == "PASS", f"Der Test ist rot: {t['message']}")
pruefe(all(f"{u} bekannt" in ausgabe for u in ["DEV", "QA", "PROD"]), "Prüfe DEV, QA und PROD.")
pruefe("[Template]" in code, "Nutze [Template] im Test.")
pruefe(not ungeprueft(), f"Diese Tests prüfen nichts mehr: {ungeprueft()}. Lass die Prüfungen stehen (Should …, Get … mit ==, Wait For …).")
```

```robot loesung
*** Variables ***
@{UMGEBUNGEN}    DEV    QA    PROD

*** Test Cases ***
Umgebungen erreichbar
    [Template]    Umgebung Sollte Bekannt Sein
    DEV
    QA
    PROD

*** Keywords ***
Umgebung Sollte Bekannt Sein
    [Arguments]    ${umgebung}
    Should Contain    ${UMGEBUNGEN}    ${umgebung}
    Log To Console    ${umgebung} bekannt
```

```robot richtig
*** Variables ***
@{UMGEBUNGEN}    DEV    QA    PROD

*** Test Cases ***
Umgebungen erreichbar
    [Template]    Umgebung Sollte Bekannt Sein
    PROD
    QA
    DEV

*** Keywords ***
Umgebung Sollte Bekannt Sein
    [Arguments]    ${umgebung}
    Should Contain    ${UMGEBUNGEN}    ${umgebung}
    Log To Console    ${umgebung} bekannt
```

```robot falsch
*** Variables ***
@{UMGEBUNGEN}    DEV    QA    PROD

*** Test Cases ***
Umgebungen erreichbar
    [Template]    Umgebung Sollte Bekannt Sein
    DEV    QA    PROD

*** Keywords ***
Umgebung Sollte Bekannt Sein
    [Arguments]    ${umgebung}
    Should Contain    ${UMGEBUNGEN}    ${umgebung}
    Log To Console    ${umgebung} bekannt
```

```markdown merksatz
`[Template]` im Test: alle Zeilen in einem Test, jede läuft, auch nach einem Fehler. `Test Template`: jede Zeile ein eigener Test.
```

## Wiederholung {typ=karten}

```robot karte
*** Settings ***
Test Template    Log To Console

*** Test Cases ***
A    eins
B    zwei
```

```robot karte
*** Test Cases ***
T
    [Template]    Log To Console
    x
    y
```

## Einstufung: Template mit leerem Wert {id=einstufung-template-leer typ=bug sprache=robot zweck=einstufung}

**Aufgabe:** Mach beide Tests grün. Der Fall `Ohne Name` prüft wirklich einen leeren Namen.

```robot start
*** Settings ***
Test Template    Gruß Sollte Sein

*** Test Cases ***    NAME     GRUSS
Mit Name              anna     Hallo anna
Ohne Name                      Hallo

*** Keywords ***
Gruß Sollte Sein
    [Arguments]    ${name}    ${gruss}
    ${text}=    Evaluate    ("Hallo " + $name).strip()
    Should Be Equal    ${text}    ${gruss}
```

```python check
pruefe(len(tests) == 2 and all(t["status"] == "PASS" for t in tests), f"Beide Fälle sollen grün sein: {[(t['name'], t['message']) for t in tests if t['status'] != 'PASS']}")
pruefe("${EMPTY}" in code, "Gib den leeren Namen als ${EMPTY} an.")
pruefe(not ungeprueft(), f"Diese Tests prüfen nichts mehr: {ungeprueft()}. Lass die Prüfungen stehen (Should …, Get … mit ==, Wait For …).")
```

```robot loesung
*** Settings ***
Test Template    Gruß Sollte Sein

*** Test Cases ***    NAME        GRUSS
Mit Name              anna        Hallo anna
Ohne Name             ${EMPTY}    Hallo

*** Keywords ***
Gruß Sollte Sein
    [Arguments]    ${name}    ${gruss}
    ${text}=    Evaluate    ("Hallo " + $name).strip()
    Should Be Equal    ${text}    ${gruss}
```

```robot falsch
*** Settings ***
Test Template    Gruß Sollte Sein

*** Test Cases ***    NAME     GRUSS
Mit Name              anna     Hallo anna
Ohne Name             x        Hallo x

*** Keywords ***
Gruß Sollte Sein
    [Arguments]    ${name}    ${gruss}
    ${text}=    Evaluate    ("Hallo " + $name).strip()
    Should Be Equal    ${text}    ${gruss}
```
