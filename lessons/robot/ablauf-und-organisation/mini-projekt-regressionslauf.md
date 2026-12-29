---
titel: "Mini-Projekt: Regressionslauf mit Tags und Daten"
art: projekt
dauer_min: 40
version: 1
fuehrt_ein: []
ziele:
  - Eine Suite mit Setup, Teardown, Tags und Template lesen und ihre Ausgabe vorhersagen
  - Einen Fehler in einer Bedingung finden
  - Einzelne Tests in eine Tabelle umbauen und neue Fälle mit Tags ergänzen
---

## Die Bestell-Suite {id=die-bestell-suite typ=info niveau=einstieg}

Die Kollegin aus dem Shop-Team hat eine Suite für Bestellpreise geschrieben. Ab zehn Stück gibt es zehn Prozent Rabatt. Alles aus diesem Block steckt drin: ein Suite Setup, ein Test Teardown, der bei roten Tests ein Foto macht, Tags für die Auswahl und ein `Test Template` mit einer Zeile pro Fall.

Lies zuerst die Einstellungen, dann die Tabelle, dann die Keywords. Frag dich bei jedem Fall: Welche Werte bekommt das Keyword, und läuft der Rabatt-Zweig?

## Was zeigt die Konsole? {id=was-zeigt-die-konsole typ=vorhersage sprache=robot}

Alle Tests sind grün. Was schreibt die Suite in die Konsole?

```robot code
*** Settings ***
Suite Setup       Log To Console    Umgebung QA bereit
Test Teardown     Nach Dem Test
Test Tags         regression
Test Template     Bestellung Sollte Kosten

*** Test Cases ***    MENGE    PREIS    SUMME
Ein Artikel           1        10       10
Drei Artikel          3        10       30
    [Tags]    smoke
Rabatt ab zehn        10       10       90
    [Tags]    rabatt

*** Keywords ***
Bestellung Sollte Kosten
    [Arguments]    ${menge}    ${preis}    ${summe}
    ${betrag}=    Evaluate    ${menge} * ${preis}
    IF    ${menge} >= 10
        ${betrag}=    Evaluate    ${betrag} * 9 // 10
    END
    Should Be Equal As Integers    ${betrag}    ${summe}
    Log To Console    ${menge} Stück: ${betrag} Euro

Nach Dem Test
    Run Keyword If Test Failed    Log To Console    Foto von ${TEST NAME}
    Log To Console    Warenkorb geleert
```

```text denkfehler
1 Stück: 10 Euro
3 Stück: 30 Euro
10 Stück: 90 Euro
---
Suite Setup und Test Teardown schreiben auch in die Konsole: einmal am Anfang, nach jedem Test.
```

```text denkfehler
Umgebung QA bereit
1 Stück: 10 Euro
3 Stück: 30 Euro
10 Stück: 90 Euro
Warenkorb geleert
---
Der Test Teardown läuft nach **jedem** Test, nicht einmal am Ende.
```

```markdown erklaerung
Das Suite Setup schreibt einmal `Umgebung QA bereit`. Jede Zeile der Tabelle ist ein Test: Das Template schreibt den Preis, danach räumt der Teardown auf. Fotos gibt es keine, weil alle Tests grün sind.
```

## Welche Tests laufen? {id=welche-tests-laufen typ=frage niveau=einstieg,basis}

Welche Tests laufen mit `robot --include regression --exclude rabatt tests.robot`?

```text wahl-richtig
`Ein Artikel` und `Drei Artikel`
```

```text wahl
Nur `Drei Artikel`
---
Alle Tests haben über `Test Tags` den Tag `regression`, nicht nur die mit `[Tags]`.
```

```text wahl
Alle drei
---
`Rabatt ab zehn` hat den Tag `rabatt`, und `--exclude` wirft ihn raus.
```

```markdown erklaerung
`Test Tags    regression` gibt allen drei Tests den Tag. `--exclude rabatt` nimmt `Rabatt ab zehn` heraus.
```

## Fehler im Rabatt {id=fehler-im-rabatt typ=bug sprache=robot}

Nach einer Änderung ist `Rabatt ab zehn` rot: `100 != 90`, und die Konsole zeigt `Foto von Rabatt ab zehn`.

**Aufgabe:** Finde den Fehler im Keyword. Die Tabelle bleibt.

```robot start
*** Settings ***
Suite Setup       Log To Console    Umgebung QA bereit
Test Teardown     Nach Dem Test
Test Tags         regression
Test Template     Bestellung Sollte Kosten

*** Test Cases ***    MENGE    PREIS    SUMME
Ein Artikel           1        10       10
Drei Artikel          3        10       30
    [Tags]    smoke
Rabatt ab zehn        10       10       90
    [Tags]    rabatt

*** Keywords ***
Bestellung Sollte Kosten
    [Arguments]    ${menge}    ${preis}    ${summe}
    ${betrag}=    Evaluate    ${menge} * ${preis}
    IF    ${menge} > 10
        ${betrag}=    Evaluate    ${betrag} * 9 // 10
    END
    Should Be Equal As Integers    ${betrag}    ${summe}
    Log To Console    ${menge} Stück: ${betrag} Euro

Nach Dem Test
    Run Keyword If Test Failed    Log To Console    Foto von ${TEST NAME}
    Log To Console    Warenkorb geleert
```

```text tipp
Ab zehn Stück gibt es Rabatt. Zählt zehn selbst dazu?
```

```python check
pruefe(len(tests) == 3 and alle_gruen(), f"Alle drei Tests sollen grün sein: {rote()}")
pruefe("10    10    90" in code, "Die Tabelle bleibt: Rabatt ab zehn kostet 90.")
pruefe(not ungeprueft(), f"Diese Tests prüfen nichts mehr: {ungeprueft()}. Lass die Prüfungen stehen (Should …, Get … mit ==, Wait For …).")
```

```robot loesung
*** Settings ***
Suite Setup       Log To Console    Umgebung QA bereit
Test Teardown     Nach Dem Test
Test Tags         regression
Test Template     Bestellung Sollte Kosten

*** Test Cases ***    MENGE    PREIS    SUMME
Ein Artikel           1        10       10
Drei Artikel          3        10       30
    [Tags]    smoke
Rabatt ab zehn        10       10       90
    [Tags]    rabatt

*** Keywords ***
Bestellung Sollte Kosten
    [Arguments]    ${menge}    ${preis}    ${summe}
    ${betrag}=    Evaluate    ${menge} * ${preis}
    IF    ${menge} >= 10
        ${betrag}=    Evaluate    ${betrag} * 9 // 10
    END
    Should Be Equal As Integers    ${betrag}    ${summe}
    Log To Console    ${menge} Stück: ${betrag} Euro

Nach Dem Test
    Run Keyword If Test Failed    Log To Console    Foto von ${TEST NAME}
    Log To Console    Warenkorb geleert
```

```robot falsch
*** Settings ***
Suite Setup       Log To Console    Umgebung QA bereit
Test Teardown     Nach Dem Test
Test Tags         regression
Test Template     Bestellung Sollte Kosten

*** Test Cases ***    MENGE    PREIS    SUMME
Ein Artikel           1        10       10
Drei Artikel          3        10       30
    [Tags]    smoke
Rabatt ab zehn        10       10       100
    [Tags]    rabatt

*** Keywords ***
Bestellung Sollte Kosten
    [Arguments]    ${menge}    ${preis}    ${summe}
    ${betrag}=    Evaluate    ${menge} * ${preis}
    IF    ${menge} > 10
        ${betrag}=    Evaluate    ${betrag} * 9 // 10
    END
    Should Be Equal As Integers    ${betrag}    ${summe}
    Log To Console    ${menge} Stück: ${betrag} Euro

Nach Dem Test
    Run Keyword If Test Failed    Log To Console    Foto von ${TEST NAME}
    Log To Console    Warenkorb geleert
```

```markdown merksatz
Steht der Fehler-Test genau auf einer Grenze, prüf die Bedingung: `>` oder `>=`? Grenzwerte gehören in jede Datentabelle.
```

## Den Fehler melden {id=den-fehler-melden typ=frage}

Angenommen, du findest den Rabatt-Fehler nicht selbst und gibst ihn an die Entwicklung. Welche Meldung schickst du? Zur Erinnerung die fünf Teile aus „Fehler beschreiben“: Titel, Schritte, erwartet gegen tatsächlich, Umgebung und Version, Anhang.

```text wahl-richtig
Rabatt ab 10 Artikeln fehlt. Schritte: 10 Artikel zu je 10 EUR bestellen. Erwartet 90 EUR, tatsächlich 100 EUR. QA, Regressionslauf von heute. Logzeile `100 != 90` und Foto angehängt.
```

```text wahl
Regressionslauf rot, Rabatt geht nicht.
---
Der Titel ist ein Anfang, aber es fehlen Schritte, erwartet gegen tatsächlich, Umgebung und ein Beleg.
```

```text wahl
`100 != 90` in Rabatt ab zehn, bitte prüfen.
---
Die Logzeile ist ein guter Beleg. Ohne Schritte und Umgebung muss die Entwicklung aber erst nachfragen, was getestet wurde und wo.
```

```markdown erklaerung
Die erste Meldung lässt sich nachstellen, ohne dich zu fragen. Das Foto aus dem Teardown und die FAIL-Zeile sind der Anhang; die Schritte sind die Daten der Tabellenzeile, in Alltagssprache.
```

## Einzelne Tests in eine Tabelle {id=einzelne-tests-in-tabelle typ=aendern sprache=robot}

Eine ältere Fassung der Suite ruft das Keyword in jedem Test einzeln auf.

**Aufgabe:** Bau sie mit `Test Template` in eine Tabelle um. Namen und Tags der Tests bleiben.

```robot start
*** Settings ***
Suite Setup       Log To Console    Umgebung QA bereit
Test Teardown     Nach Dem Test
Test Tags         regression

*** Test Cases ***
Ein Artikel
    Bestellung Sollte Kosten    1    10    10

Drei Artikel
    [Tags]    smoke
    Bestellung Sollte Kosten    3    10    30

Rabatt ab zehn
    [Tags]    rabatt
    Bestellung Sollte Kosten    10    10    90

*** Keywords ***
Bestellung Sollte Kosten
    [Arguments]    ${menge}    ${preis}    ${summe}
    ${betrag}=    Evaluate    ${menge} * ${preis}
    IF    ${menge} >= 10
        ${betrag}=    Evaluate    ${betrag} * 9 // 10
    END
    Should Be Equal As Integers    ${betrag}    ${summe}
    Log To Console    ${menge} Stück: ${betrag} Euro

Nach Dem Test
    Run Keyword If Test Failed    Log To Console    Foto von ${TEST NAME}
    Log To Console    Warenkorb geleert
```

```text tipp
`Test Template    Bestellung Sollte Kosten` unter `*** Settings ***`, dann je Test eine Zeile: Name, Menge, Preis, Summe. `[Tags]` steht in der Zeile darunter.
```

```python check
pruefe(sorted(namen()) == ["Drei Artikel", "Ein Artikel", "Rabatt ab zehn"], f"Die drei Tests sollen bleiben: {namen()}")
pruefe(alle_gruen(), "Alle Tests sollen grün sein.")
pruefe("smoke" in test("Drei Artikel")["tags"] and "rabatt" in test("Rabatt ab zehn")["tags"], "Die Tags smoke und rabatt bleiben.")
pruefe("Test Template" in code, "Nutze Test Template.")
faelle = code.split("*** Test Cases ***")[1].split("*** Keywords ***")[0]
pruefe("Bestellung Sollte Kosten" not in faelle, "In den Tests steht kein Aufruf mehr: Das Template ruft das Keyword auf.")
pruefe(not ungeprueft(), f"Diese Tests prüfen nichts mehr: {ungeprueft()}. Lass die Prüfungen stehen (Should …, Get … mit ==, Wait For …).")
```

```robot loesung
*** Settings ***
Suite Setup       Log To Console    Umgebung QA bereit
Test Teardown     Nach Dem Test
Test Tags         regression
Test Template     Bestellung Sollte Kosten

*** Test Cases ***    MENGE    PREIS    SUMME
Ein Artikel           1        10       10
Drei Artikel          3        10       30
    [Tags]    smoke
Rabatt ab zehn        10       10       90
    [Tags]    rabatt

*** Keywords ***
Bestellung Sollte Kosten
    [Arguments]    ${menge}    ${preis}    ${summe}
    ${betrag}=    Evaluate    ${menge} * ${preis}
    IF    ${menge} >= 10
        ${betrag}=    Evaluate    ${betrag} * 9 // 10
    END
    Should Be Equal As Integers    ${betrag}    ${summe}
    Log To Console    ${menge} Stück: ${betrag} Euro

Nach Dem Test
    Run Keyword If Test Failed    Log To Console    Foto von ${TEST NAME}
    Log To Console    Warenkorb geleert
```

```robot falsch
*** Settings ***
Suite Setup       Log To Console    Umgebung QA bereit
Test Teardown     Nach Dem Test
Test Tags         regression
Test Template     Bestellung Sollte Kosten

*** Test Cases ***
Ein Artikel
    Bestellung Sollte Kosten    1    10    10

Drei Artikel
    [Tags]    smoke
    Bestellung Sollte Kosten    3    10    30

Rabatt ab zehn
    [Tags]    rabatt
    Bestellung Sollte Kosten    10    10    90

*** Keywords ***
Bestellung Sollte Kosten
    [Arguments]    ${menge}    ${preis}    ${summe}
    ${betrag}=    Evaluate    ${menge} * ${preis}
    IF    ${menge} >= 10
        ${betrag}=    Evaluate    ${betrag} * 9 // 10
    END
    Should Be Equal As Integers    ${betrag}    ${summe}
    Log To Console    ${menge} Stück: ${betrag} Euro

Nach Dem Test
    Run Keyword If Test Failed    Log To Console    Foto von ${TEST NAME}
    Log To Console    Warenkorb geleert
```

```markdown merksatz
Stehen in vielen Tests dieselben Aufrufe mit anderen Werten, wird daraus eine Tabelle mit `Test Template`.
```

## Neue Fälle mit Tags {id=neue-faelle-mit-tags typ=schreiben sprache=robot}

**Aufgabe:** Ergänze zwei Fälle: `Fünf Artikel` (5 Stück zu 10, Summe 50, Tag `smoke`) und `Rabatt ab zwanzig` (20 Stück zu 10, Summe mit Rabatt, Tag `rabatt`).

```robot start-einstieg
*** Settings ***
Suite Setup       Log To Console    Umgebung QA bereit
Test Teardown     Nach Dem Test
Test Tags         regression
Test Template     Bestellung Sollte Kosten

*** Test Cases ***    MENGE    PREIS    SUMME
Ein Artikel           1        10       10
Drei Artikel          3        10       30
    [Tags]    smoke
Rabatt ab zehn        10       10       90
    [Tags]    rabatt
Fünf Artikel          5        10       ___
    [Tags]    smoke
Rabatt ab zwanzig     20       10       180
    [Tags]    ___

*** Keywords ***
Bestellung Sollte Kosten
    [Arguments]    ${menge}    ${preis}    ${summe}
    ${betrag}=    Evaluate    ${menge} * ${preis}
    IF    ${menge} >= 10
        ${betrag}=    Evaluate    ${betrag} * 9 // 10
    END
    Should Be Equal As Integers    ${betrag}    ${summe}
    Log To Console    ${menge} Stück: ${betrag} Euro

Nach Dem Test
    Run Keyword If Test Failed    Log To Console    Foto von ${TEST NAME}
    Log To Console    Warenkorb geleert
```

```robot start
*** Settings ***
Suite Setup       Log To Console    Umgebung QA bereit
Test Teardown     Nach Dem Test
Test Tags         regression
Test Template     Bestellung Sollte Kosten

*** Test Cases ***    MENGE    PREIS    SUMME
Ein Artikel           1        10       10
Drei Artikel          3        10       30
    [Tags]    smoke
Rabatt ab zehn        10       10       90
    [Tags]    rabatt
Fünf Artikel          5        10       50
# Tag smoke für Fünf Artikel, dann Rabatt ab zwanzig mit Tag rabatt

*** Keywords ***
Bestellung Sollte Kosten
    [Arguments]    ${menge}    ${preis}    ${summe}
    ${betrag}=    Evaluate    ${menge} * ${preis}
    IF    ${menge} >= 10
        ${betrag}=    Evaluate    ${betrag} * 9 // 10
    END
    Should Be Equal As Integers    ${betrag}    ${summe}
    Log To Console    ${menge} Stück: ${betrag} Euro

Nach Dem Test
    Run Keyword If Test Failed    Log To Console    Foto von ${TEST NAME}
    Log To Console    Warenkorb geleert
```

```robot start-sicher
*** Settings ***
Suite Setup       Log To Console    Umgebung QA bereit
Test Teardown     Nach Dem Test
Test Tags         regression
Test Template     Bestellung Sollte Kosten

*** Test Cases ***    MENGE    PREIS    SUMME
Ein Artikel           1        10       10
Drei Artikel          3        10       30
    [Tags]    smoke
Rabatt ab zehn        10       10       90
    [Tags]    rabatt

*** Keywords ***
Bestellung Sollte Kosten
    [Arguments]    ${menge}    ${preis}    ${summe}
    ${betrag}=    Evaluate    ${menge} * ${preis}
    IF    ${menge} >= 10
        ${betrag}=    Evaluate    ${betrag} * 9 // 10
    END
    Should Be Equal As Integers    ${betrag}    ${summe}
    Log To Console    ${menge} Stück: ${betrag} Euro

Nach Dem Test
    Run Keyword If Test Failed    Log To Console    Foto von ${TEST NAME}
    Log To Console    Warenkorb geleert
```

```text tipp
Jeder Fall ist eine Zeile: Name, Menge, Preis, Summe. `[Tags]` steht eingerückt in der Zeile darunter.
```

```text tipp
20 Stück zu 10 sind 200 Euro, mit zehn Prozent Rabatt 180.
```

```python check
pruefe(len(tests) == 5, f"Es sollen fünf Tests laufen. Gefunden: {namen()}")
pruefe(alle_gruen(), f"Rote Fälle: {rote()}")
f, r = test("Fünf Artikel"), test("Rabatt ab zwanzig")
pruefe(f is not None and r is not None, "Die Tests sollen „Fünf Artikel“ und „Rabatt ab zwanzig“ heißen.")
pruefe("smoke" in f["tags"] and "rabatt" in r["tags"], "Fünf Artikel bekommt smoke, Rabatt ab zwanzig bekommt rabatt.")
pruefe("5 Stück: 50 Euro" in ausgabe and "20 Stück: 180 Euro" in ausgabe, "Die neuen Fälle sollen mit 5 und 20 Stück laufen.")
pruefe(not ungeprueft(), f"Diese Tests prüfen nichts mehr: {ungeprueft()}. Lass die Prüfungen stehen (Should …, Get … mit ==, Wait For …).")
```

```robot loesung
*** Settings ***
Suite Setup       Log To Console    Umgebung QA bereit
Test Teardown     Nach Dem Test
Test Tags         regression
Test Template     Bestellung Sollte Kosten

*** Test Cases ***    MENGE    PREIS    SUMME
Ein Artikel           1        10       10
Drei Artikel          3        10       30
    [Tags]    smoke
Rabatt ab zehn        10       10       90
    [Tags]    rabatt
Fünf Artikel          5        10       50
    [Tags]    smoke
Rabatt ab zwanzig     20       10       180
    [Tags]    rabatt

*** Keywords ***
Bestellung Sollte Kosten
    [Arguments]    ${menge}    ${preis}    ${summe}
    ${betrag}=    Evaluate    ${menge} * ${preis}
    IF    ${menge} >= 10
        ${betrag}=    Evaluate    ${betrag} * 9 // 10
    END
    Should Be Equal As Integers    ${betrag}    ${summe}
    Log To Console    ${menge} Stück: ${betrag} Euro

Nach Dem Test
    Run Keyword If Test Failed    Log To Console    Foto von ${TEST NAME}
    Log To Console    Warenkorb geleert
```

```robot richtig
*** Settings ***
Suite Setup       Log To Console    Umgebung QA bereit
Test Teardown     Nach Dem Test
Test Tags         regression
Test Template     Bestellung Sollte Kosten

*** Test Cases ***    MENGE    PREIS    SUMME
Ein Artikel           1        10       10
Drei Artikel          3        10       30
    [Tags]    smoke
Rabatt ab zehn        10       10       90
    [Tags]    rabatt
Rabatt ab zwanzig    20    10    180
    [Tags]    rabatt    regression
Fünf Artikel    5    10    50
    [Tags]    smoke

*** Keywords ***
Bestellung Sollte Kosten
    [Arguments]    ${menge}    ${preis}    ${summe}
    ${betrag}=    Evaluate    ${menge} * ${preis}
    IF    ${menge} >= 10
        ${betrag}=    Evaluate    ${betrag} * 9 // 10
    END
    Should Be Equal As Integers    ${betrag}    ${summe}
    Log To Console    ${menge} Stück: ${betrag} Euro

Nach Dem Test
    Run Keyword If Test Failed    Log To Console    Foto von ${TEST NAME}
    Log To Console    Warenkorb geleert
```

```robot falsch
*** Settings ***
Suite Setup       Log To Console    Umgebung QA bereit
Test Teardown     Nach Dem Test
Test Tags         regression
Test Template     Bestellung Sollte Kosten

*** Test Cases ***    MENGE    PREIS    SUMME
Ein Artikel           1        10       10
Drei Artikel          3        10       30
    [Tags]    smoke
Rabatt ab zehn        10       10       90
    [Tags]    rabatt
Fünf Artikel          5        10       50
    [Tags]    smoke
Rabatt ab zwanzig     20       10       200
    [Tags]    rabatt

*** Keywords ***
Bestellung Sollte Kosten
    [Arguments]    ${menge}    ${preis}    ${summe}
    ${betrag}=    Evaluate    ${menge} * ${preis}
    IF    ${menge} >= 10
        ${betrag}=    Evaluate    ${betrag} * 9 // 10
    END
    Should Be Equal As Integers    ${betrag}    ${summe}
    Log To Console    ${menge} Stück: ${betrag} Euro

Nach Dem Test
    Run Keyword If Test Failed    Log To Console    Foto von ${TEST NAME}
    Log To Console    Warenkorb geleert
```

```robot falsch
*** Settings ***
Suite Setup       Log To Console    Umgebung QA bereit
Test Teardown     Nach Dem Test
Test Tags         regression
Test Template     Bestellung Sollte Kosten

*** Test Cases ***    MENGE    PREIS    SUMME
Ein Artikel           1        10       10
Drei Artikel          3        10       30
    [Tags]    smoke
Rabatt ab zehn        10       10       90
    [Tags]    rabatt
Fünf Artikel          5        10       50
    [Tags]    smoke
Rabatt ab zwanzig     20       10       180

*** Keywords ***
Bestellung Sollte Kosten
    [Arguments]    ${menge}    ${preis}    ${summe}
    ${betrag}=    Evaluate    ${menge} * ${preis}
    IF    ${menge} >= 10
        ${betrag}=    Evaluate    ${betrag} * 9 // 10
    END
    Should Be Equal As Integers    ${betrag}    ${summe}
    Log To Console    ${menge} Stück: ${betrag} Euro

Nach Dem Test
    Run Keyword If Test Failed    Log To Console    Foto von ${TEST NAME}
    Log To Console    Warenkorb geleert
```

```markdown merksatz
Neue Fälle kosten eine Zeile. Mit dem passenden Tag laufen sie gleich im richtigen Lauf mit.
```

## Herausforderung: Versandkosten {id=herausforderung-versandkosten typ=schreiben sprache=robot niveau=sicher}

Unter 50 Euro kostet der Versand 5 Euro, ab 50 Euro nichts.

**Aufgabe:** Schreib das Keyword `Versand Sollte Sein` mit den Argumenten `${betrag}` und `${versand}`.

- Es berechnet die Versandkosten mit `IF` und `ELSE`, vergleicht sie mit `Should Be Equal As Integers` und schreibt `<betrag> Euro: Versand <kosten>`.
- Der Test `Versandkosten` gibt es schon.

```robot start
*** Test Cases ***
Versandkosten
    [Template]    Versand Sollte Sein
    20    5
    50    0
    80    0

*** Keywords ***
# Versand Sollte Sein
```

```text tipp
`VAR    ${kosten}    ${5}` im `IF`-Zweig, `VAR    ${kosten}    ${0}` im `ELSE`-Zweig.
```

```python check
t = test("Versandkosten")
pruefe(t is not None and t["status"] == "PASS", f"Der Test ist rot: {t['message'] if t else ''}")
for z in ["20 Euro: Versand 5", "50 Euro: Versand 0", "80 Euro: Versand 0"]:
    pruefe(z in ausgabe, f"In der Konsole fehlt „{z}“.")
pruefe("IF" in code and "ELSE" in code, "Berechne die Kosten mit IF und ELSE.")
pruefe(steht_im_code("Should Be Equal As Integers"), "Vergleiche mit Should Be Equal As Integers.")
```

```robot loesung
*** Test Cases ***
Versandkosten
    [Template]    Versand Sollte Sein
    20    5
    50    0
    80    0

*** Keywords ***
Versand Sollte Sein
    [Arguments]    ${betrag}    ${versand}
    IF    ${betrag} < 50
        VAR    ${kosten}    ${5}
    ELSE
        VAR    ${kosten}    ${0}
    END
    Should Be Equal As Integers    ${kosten}    ${versand}
    Log To Console    ${betrag} Euro: Versand ${kosten}
```

```robot richtig
*** Test Cases ***
Versandkosten
    [Template]    Versand Sollte Sein
    20    5
    50    0
    80    0

*** Keywords ***
Versand Sollte Sein
    [Arguments]    ${betrag}    ${versand}
    IF    ${betrag} >= 50
        ${kosten}=    Set Variable    0
    ELSE
        ${kosten}=    Set Variable    5
    END
    Should Be Equal As Integers    ${kosten}    ${versand}
    Log To Console    ${betrag} Euro: Versand ${kosten}
```

```robot falsch
*** Test Cases ***
Versandkosten
    [Template]    Versand Sollte Sein
    20    5
    50    0
    80    0

*** Keywords ***
Versand Sollte Sein
    [Arguments]    ${betrag}    ${versand}
    IF    ${betrag} <= 50
        VAR    ${kosten}    ${5}
    ELSE
        VAR    ${kosten}    ${0}
    END
    Should Be Equal As Integers    ${kosten}    ${versand}
    Log To Console    ${betrag} Euro: Versand ${kosten}
```

```markdown merksatz
Fachregeln mit Grenzen prüfst du mit einer Tabelle, die genau die Grenze enthält: hier 50 Euro.
```

## Wiederholung {typ=karten}

```robot karte
*** Settings ***
Test Template    Log To Console
Test Teardown    Log To Console    ---

*** Test Cases ***
A    eins
B    zwei
```

```robot karte
*** Test Cases ***
T
    FOR    ${n}    IN    9    10    11
        IF    ${n} >= 10    Log To Console    ${n} Rabatt
    END
```
