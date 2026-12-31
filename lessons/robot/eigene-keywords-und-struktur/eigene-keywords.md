---
titel: Eigene Keywords
dauer_min: 35
version: 3
fuehrt_ein: [rf-keywords]
ziele:
  - Schritte im Abschnitt *** Keywords *** unter einem fachlichen Namen zusammenfassen
  - Eigene Keywords in mehreren Tests nutzen und im Log wiederfinden
  - Erklären, warum ein Test aus fachlichen Keywords leichter zu lesen ist
---

## Keywords selbst bauen {id=keywords-selbst-bauen typ=info}

Fünf Zeilen für jede Anmeldung, in jedem Test: Das wird schnell unübersichtlich. Ein **eigenes Keyword** fasst Schritte unter einem fachlichen Namen zusammen. Es steht im Abschnitt `*** Keywords ***`:

```robot
*** Test Cases ***
Gruß erscheint
    Melde Anna An
    Get Text     id=gruss    ==    Hallo anna

*** Keywords ***
Melde Anna An
    [Documentation]    Öffnet die Kontoseite und meldet die Testkundin anna an.
    New Page     konto.html
    Fill Text    id=benutzer    anna
    Fill Text    id=passwort    geheim
    Click        id=anmelden
```

Das kennst du schon: Es ist eine Funktion.

| Python | Robot Framework |
| --- | --- |
| `def melde_anna_an():` | `Melde Anna An` unter `*** Keywords ***` |
| eingerückte Zeilen darunter | eingerückte Schritte darunter |
| `melde_anna_an()` | `Melde Anna An` als Schritt im Test |

- Ein Keyword ist aufgebaut wie ein Test: der Name ganz links, darunter eingerückt die Schritte.
- `[Documentation]` erklärt in einem Satz, was das Keyword tut. Der Satz erscheint im Log und im Editor.
- Aufgerufen wird ein eigenes Keyword wie jedes andere: mit seinem Namen. Eigene Keywords dürfen andere Keywords aufrufen, auch eigene.
- Die Reihenfolge der Abschnitte ist egal. Üblich: `*** Settings ***`, `*** Variables ***`, `*** Test Cases ***`, `*** Keywords ***`.

Der eigentliche Gewinn ist die Sprache: Einen Test aus fachlichen Keywords wie `Melde Anna An` versteht auch jemand, der den Code dahinter nie gesehen hat. Die technischen Details stecken in den Keywords, und ändert sich ein Detail, änderst du es an einer Stelle.

```markdown hintergrund
Faustregel für gute Keywords: Der Name sagt, **was** passiert, nicht **wie**. `Melde Anna An` statt `Fülle Zwei Felder Und Klicke`. Prüf-Keywords heißen oft `… Sollte … Sein`.

Im Log steht ein eigenes Keyword als ein Schritt, darunter eingerückt seine eigenen Schritte. Ist es rot, siehst du dort, welcher innere Schritt gescheitert ist.
```

## Was zeigt die Konsole? {id=was-zeigt-die-konsole typ=vorhersage sprache=robot}

```robot code
*** Test Cases ***
Bestellung
    Öffne Shop
    Lege Artikel Ab
    Log To Console    fertig

*** Keywords ***
Öffne Shop
    Log To Console    Shop offen

Lege Artikel Ab
    Öffne Shop
    Log To Console    Artikel im Korb
```

```text denkfehler
Shop offen
Artikel im Korb
fertig
---
`Lege Artikel Ab` ruft selbst noch einmal `Öffne Shop` auf. Darum erscheint `Shop offen` zweimal.
```

```text denkfehler
Shop offen
Shop offen
fertig
Artikel im Korb
---
Ein Keyword läuft komplett, bevor der nächste Schritt des Tests startet. `fertig` kommt zuletzt.
```

```text tipp
Spring bei jedem Keyword-Aufruf nach unten zu `*** Keywords ***` und schreib auf, was es ausgibt.
```

```text tipp
Ein Keyword kann selbst andere Keywords aufrufen. Es läuft komplett, bevor der nächste Schritt des Tests startet.
```

```markdown erklaerung
Der Test ruft `Öffne Shop` auf (`Shop offen`), dann `Lege Artikel Ab`. Das ruft zuerst wieder `Öffne Shop` auf (`Shop offen`) und schreibt dann `Artikel im Korb`. Zum Schluss schreibt der Test `fertig`.
```

## Keyword im falschen Abschnitt {id=keyword-im-falschen-abschnitt typ=frage}

Jemand hat das Keyword unter `*** Test Cases ***` geschrieben. Was meldet die Konsole?

```robot
*** Test Cases ***
Anmeldung
    Melde An

Melde An
    Log To Console    angemeldet
```

```text wahl-richtig
`2 tests, 1 passed, 1 failed`: `Anmeldung` findet das Keyword nicht, `Melde An` läuft als eigener Test.
```

```text wahl
`1 test, 1 passed, 0 failed`
---
Unter `*** Test Cases ***` ist jeder Name ganz links ein Test. Hier sind es zwei.
```

```text wahl
`1 test, 0 passed, 1 failed`
---
`Melde An` steht unter `*** Test Cases ***` und läuft deshalb als zweiter Test mit.
```

```markdown erklaerung
Der Abschnitt entscheidet: Unter `*** Test Cases ***` ist `Melde An` ein Test, kein Keyword. `Anmeldung` meldet `No keyword with name 'Melde An' found.` Gehört es unter `*** Keywords ***`, klappt der Aufruf.
```

## Ein Keyword im Log {id=ein-keyword-im-log typ=frage niveau=einstieg,basis}

Das eigene Keyword aus dem Beispiel:

```robot
Melde Anna An
    [Documentation]    Öffnet die Kontoseite und meldet die Testkundin anna an.
    New Page     konto.html
    Fill Text    id=benutzer    anna
    Fill Text    id=passwort    geheim
    Click        id=anmelden
```

Wie zeigt das Log den Schritt `Melde Anna An`?

```text wahl-richtig
Als einen Schritt, darunter eingerückt seine eigenen Schritte mit ihren Meldungen.
```

```text wahl
Gar nicht, das Log zeigt nur Keywords aus Libraries.
---
Eigene Keywords stehen im Log genauso wie andere. Klappst du sie auf, siehst du ihre Schritte.
```

```text wahl
Als vier einzelne Schritte ohne den Namen `Melde Anna An`.
---
Der Name bleibt sichtbar. So erkennst du im Log die fachlichen Schritte wieder.
```

```markdown erklaerung
Im Log bleibt die Struktur erhalten: `Melde Anna An` ist ein Schritt, darunter stehen `New Page`, `Fill Text` und `Click`. Bei einem Fehler zeigt das Log genau den inneren Schritt, der rot ist.
```

## Den Abschnitt benennen {id=den-abschnitt-benennen typ=luecke sprache=robot}

**Aufgabe:** Ersetze die Lücke durch den richtigen Abschnittsnamen, damit der Test das Keyword findet.

```robot start
*** Test Cases ***
Startseite prüfen
    Startseite Sollte Erreichbar Sein

*** ___ ***
Startseite Sollte Erreichbar Sein
    ${titel}=    Set Variable    Stage Client - Startseite
    Should Contain    ${titel}    Startseite
```

```text tipp
Eigene Keywords stehen in einem eigenen Abschnitt. Er heißt wie das, was darin steht.
```

```python check
pruefe(len(tests) == 1, f"Es soll genau einen Test geben, gefunden: {namen()}")
t = test("Startseite prüfen")
pruefe(t["status"] == "PASS", f"Der Test ist noch rot: {t['message']}")
pruefe(benutzt(t, "Startseite Sollte Erreichbar Sein"), "Der Test soll das Keyword aufrufen.")
```

```robot loesung
*** Test Cases ***
Startseite prüfen
    Startseite Sollte Erreichbar Sein

*** Keywords ***
Startseite Sollte Erreichbar Sein
    ${titel}=    Set Variable    Stage Client - Startseite
    Should Contain    ${titel}    Startseite
```

```robot falsch
*** Test Cases ***
Startseite prüfen
    Startseite Sollte Erreichbar Sein

*** Test Cases ***
Startseite Sollte Erreichbar Sein
    ${titel}=    Set Variable    Stage Client - Startseite
    Should Contain    ${titel}    Startseite
```

```markdown merksatz
Eigene Keywords stehen unter `*** Keywords ***`. Unter `*** Test Cases ***` wäre jeder Name ein weiterer Test.
```

## Fehler finden: ein leeres Keyword {id=fehler-finden-leeres-keyword typ=bug sprache=robot}

Der Test scheitert mit `User keyword cannot be empty.`

**Aufgabe:** Mach den Test grün.

```robot start
*** Test Cases ***
Startseite
    Öffne Startseite

*** Keywords ***
Öffne Startseite
Log To Console    Startseite offen
```

```text tipp
Unter `*** Keywords ***` ist jeder Name ganz links ein neues Keyword. Wie bei Tests gehören die Schritte eingerückt darunter.
```

```python check
t = test("Startseite")
pruefe(t is not None and t["status"] == "PASS", f"Der Test ist noch rot: {t['message'] if t else ''}")
pruefe("Startseite offen" in ausgabe, "Das Keyword soll „Startseite offen“ in die Konsole schreiben.")
pruefe(benutzt(t, "Öffne Startseite"), "Der Test ruft weiter das Keyword Öffne Startseite auf.")
```

```robot loesung
*** Test Cases ***
Startseite
    Öffne Startseite

*** Keywords ***
Öffne Startseite
    Log To Console    Startseite offen
```

```robot falsch
*** Test Cases ***
Startseite
    Log To Console    Startseite offen
```

```markdown merksatz
Ein Keyword braucht eingerückte Schritte. `User keyword cannot be empty` heißt: Unter dem Namen steht nichts Eingerücktes.
```

## Vier Zeilen, die sich wiederholen {id=vier-zeilen-die-sich-wiederholen typ=schreiben sprache=robot}

Jeder Test zum Konto beginnt mit denselben vier Zeilen der Anmeldung.

**Aufgabe:** Zieh die vier Zeilen in ein Keyword `Melde Anna An` und ruf es in beiden Tests auf. Die Prüfungen bleiben in den Tests.

```robot start-einstieg
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Gruß erscheint
    Melde Anna An
    Get Text     id=gruss    ==    Hallo anna

Punkte werden angezeigt
    ___
    Get Text     id=punkte    ==    120 Punkte

*** Keywords ***
Melde Anna An
    New Page     konto.html
    Fill Text    id=benutzer    anna
    ___
    Click        id=anmelden
```

```robot start
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Gruß erscheint
    New Page     konto.html
    Fill Text    id=benutzer    anna
    Fill Text    id=passwort    geheim
    Click        id=anmelden
    Get Text     id=gruss    ==    Hallo anna

Punkte werden angezeigt
    Melde Anna An
    Get Text     id=punkte    ==    120 Punkte

*** Keywords ***
# Keyword „Melde Anna An“
```

```robot start-sicher
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Gruß erscheint
    New Page     konto.html
    Fill Text    id=benutzer    anna
    Fill Text    id=passwort    geheim
    Click        id=anmelden
    Get Text     id=gruss    ==    Hallo anna

Punkte werden angezeigt
    Melde Anna An
    Get Text     id=punkte    ==    120 Punkte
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
Das Keyword ist aufgebaut wie ein Test: Name ganz links, Schritte eingerückt darunter. Die vier Zeilen kannst du unverändert übernehmen.
```

```text tipp
Im Test bleiben zwei Zeilen übrig: `Melde Anna An` und die Prüfung mit `Get Text`.
```

```python check
pruefe(test("Gruß erscheint") is not None and test("Punkte werden angezeigt") is not None, f"Es braucht die Tests Gruß erscheint und Punkte werden angezeigt. Gefunden: {namen()}")
pruefe("*** Keywords ***" in code, "Das Keyword steht im Abschnitt *** Keywords ***.")
for t in tests:
    pruefe(benutzt(t, "Melde Anna An"), f"„{t['name']}“ soll das Keyword Melde Anna An aufrufen.")
    pruefe(t["status"] == "PASS", f"„{t['name']}“ ist rot: {t['message']}")
in_tests = code.split("*** Test Cases ***")[1].split("*** Keywords ***")[0]
pruefe("Fill Text" not in in_tests and "Click" not in in_tests, "In den Tests stehen noch Zeilen der Anmeldung. Sie gehören ins Keyword.")
rot = rote_auf("konto.html", {"Hallo {benutzer}": "Fehler 500", "120 Punkte": "0 Punkte"})
pruefe("Gruß erscheint" in rot and "Punkte werden angezeigt" in rot, "Zeigt die Seite etwas Falsches, bleibt mindestens ein Test grün. Die Prüfungen mit Get Text gehören weiter in die Tests.")
```

```robot loesung
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Gruß erscheint
    Melde Anna An
    Get Text     id=gruss    ==    Hallo anna

Punkte werden angezeigt
    Melde Anna An
    Get Text     id=punkte    ==    120 Punkte

*** Keywords ***
Melde Anna An
    New Page     konto.html
    Fill Text    id=benutzer    anna
    Fill Text    id=passwort    geheim
    Click        id=anmelden
```

```robot richtig
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Keywords ***
Melde Anna An
    [Documentation]    Meldet anna an.
    New Page     konto.html
    Fill Text    id=passwort    geheim
    Fill Text    id=benutzer    anna
    Click        id=anmelden

*** Test Cases ***
Gruß erscheint
    Melde Anna An
    Get Text     id=gruss    ==    Hallo anna

Punkte werden angezeigt
    Melde Anna An
    Get Text     id=punkte    ==    120 Punkte
```

```robot falsch
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Gruß erscheint
    New Page     konto.html
    Fill Text    id=benutzer    anna
    Fill Text    id=passwort    geheim
    Click        id=anmelden
    Get Text     id=gruss    ==    Hallo anna

Punkte werden angezeigt
    New Page     konto.html
    Fill Text    id=benutzer    anna
    Fill Text    id=passwort    geheim
    Click        id=anmelden
    Get Text     id=punkte    ==    120 Punkte
```

```robot falsch
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Gruß erscheint
    Melde Anna An
    Get Text     id=gruss    ==    Hallo anna

Punkte werden angezeigt
    New Page     konto.html
    Fill Text    id=benutzer    anna
    Fill Text    id=passwort    geheim
    Click        id=anmelden
    Get Text     id=punkte    ==    120 Punkte

*** Keywords ***
Melde Anna An
    New Page     konto.html
    Fill Text    id=benutzer    anna
    Fill Text    id=passwort    geheim
    Click        id=anmelden
```

```robot falsch
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Gruß erscheint
    Melde Anna An
    Get Text     id=gruss    ==    Hallo anna

Punkte werden angezeigt
    Melde Anna An

*** Keywords ***
Melde Anna An
    New Page     konto.html
    Fill Text    id=benutzer    anna
    Fill Text    id=passwort    geheim
    Click        id=anmelden
```

```markdown merksatz
Was mehrere Tests gleich tun, gehört in ein Keyword. Ändert sich die Anmeldung, änderst du eine Stelle statt zwanzig.
```

## Herausforderung: Keywords bauen aufeinander auf {id=herausforderung-keywords-aufeinander typ=schreiben sprache=robot niveau=sicher}

**Aufgabe:** Schreib zwei Keywords, beide mit einer `[Documentation]`.

- `Öffne Konto` öffnet `konto.html`.
- `Melde Anna An` ruft zuerst `Öffne Konto` auf und meldet dann `anna` mit `geheim` an.
- Der Test bleibt, wie er ist.

```robot start
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Gruß erscheint
    Melde Anna An
    Get Text     id=gruss    ==    Hallo anna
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
Ein eigenes Keyword ruft ein anderes eigenes Keyword auf wie jedes Keyword: mit seinem Namen als Schritt.
```

```python check
t = test("Gruß erscheint")
pruefe(t is not None and t["status"] == "PASS", f"Der Test ist rot: {t['message'] if t else ''}")
pruefe(benutzt(t, "Melde Anna An") and benutzt(t, "Öffne Konto"), "Melde Anna An soll Öffne Konto aufrufen.")
pruefe(code.count("[Documentation]") >= 2, "Beide Keywords bekommen eine [Documentation].")
pruefe(code.count("New Page") == 1, "Die Seite öffnet nur noch Öffne Konto.")
pruefe(code.split("*** Test Cases ***")[1].split("***")[0].count("Öffne Konto") == 0, "Der Test ruft nur Melde Anna An auf.")
pruefe(rote_auf("konto.html", {"Hallo {benutzer}": "Fehler 500"}), "Lass die Prüfung im Test stehen.")
```

```robot loesung
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Gruß erscheint
    Melde Anna An
    Get Text     id=gruss    ==    Hallo anna

*** Keywords ***
Öffne Konto
    [Documentation]    Öffnet die Kontoseite.
    New Page     konto.html

Melde Anna An
    [Documentation]    Öffnet die Kontoseite und meldet anna an.
    Öffne Konto
    Fill Text    id=benutzer    anna
    Fill Text    id=passwort    geheim
    Click        id=anmelden
```

```robot richtig
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Keywords ***
Melde Anna An
    [Documentation]    Öffnet die Kontoseite und meldet anna an.
    Öffne Konto
    Fill Text    id=benutzer    anna
    Fill Text    id=passwort    geheim
    Click        id=anmelden

Öffne Konto
    [Documentation]    Öffnet die Kontoseite.
    New Page     konto.html

*** Test Cases ***
Gruß erscheint
    Melde Anna An
    Get Text     id=gruss    ==    Hallo anna
```

```robot falsch
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Gruß erscheint
    Melde Anna An
    Get Text     id=gruss    ==    Hallo anna

*** Keywords ***
Öffne Konto
    New Page     konto.html

Melde Anna An
    Öffne Konto
    Fill Text    id=benutzer    anna
    Fill Text    id=passwort    geheim
    Click        id=anmelden
```

```robot falsch
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Gruß erscheint
    Melde Anna An
    Get Text     id=gruss    ==    Hallo anna

*** Keywords ***
Öffne Konto
    [Documentation]    Öffnet die Kontoseite.
    New Page     konto.html

Melde Anna An
    [Documentation]    Öffnet die Kontoseite und meldet anna an.
    New Page     konto.html
    Fill Text    id=benutzer    anna
    Fill Text    id=passwort    geheim
    Click        id=anmelden
```

```markdown merksatz
Keywords dürfen Keywords aufrufen. So entstehen Schichten: Tests in Fachsprache, darunter Keywords, ganz unten die Library-Keywords.
```

## Wiederholung {typ=karten}

```robot karte
*** Test Cases ***
T
    Sag Hallo
    Sag Hallo

*** Keywords ***
Sag Hallo
    Log To Console    hallo
```

```robot karte
*** Test Cases ***
T
    Außen

*** Keywords ***
Außen
    Log To Console    außen
    Innen

Innen
    Log To Console    innen
```

## Einstufung: Keyword einrücken {id=einstufung-keyword-einruecken typ=bug sprache=robot zweck=einstufung}

**Aufgabe:** Der Test scheitert mit `User keyword cannot be empty.` Mach ihn grün.

```robot start
*** Test Cases ***
Abmelden
    Melde Ab

*** Keywords ***
Melde Ab
Log To Console    abgemeldet
```

```python check
t = test("Abmelden")
pruefe(t is not None and t["status"] == "PASS", f"Der Test ist noch rot: {t['message'] if t else ''}")
pruefe(benutzt(t, "Melde Ab"), "Der Test ruft weiter Melde Ab auf.")
```

```robot loesung
*** Test Cases ***
Abmelden
    Melde Ab

*** Keywords ***
Melde Ab
    Log To Console    abgemeldet
```

```robot falsch
*** Test Cases ***
Abmelden
    Log To Console    abgemeldet
```
