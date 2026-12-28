---
id: s2-b03-l01
titel: Eigene Keywords
stufe: 2
block: 3
block_titel: Eigene Keywords und Struktur
nummer: 1
dauer_min: 30
version: 2
fuehrt_ein: [rf-keywords]
braucht: [print, strings, kommentare, variablen, zahlen, rechnen, bool, type, typumwandlung, objekte, methoden, f-strings, listen, index, len, in, listen-aendern, slicing, dict, get, tupel, sets, verschachtelt, vergleiche, bool-logik, if, einrueckung, for, range, while, schleifen-steuerung, zaehlmuster, assert, comprehensions, funktionen, return, parameter, scope, module, eigene-module, rf-testfall, rf-libraries, rf-ausfuehren, rf-log, rf-variablen, rf-listen-dicts, rf-gueltigkeit, rf-umgebungen]
ziele:
  - Schritte im Abschnitt *** Keywords *** unter einem fachlichen Namen zusammenfassen
  - Eigene Keywords in mehreren Tests nutzen und im Log wiederfinden
  - Erklären, warum ein Test aus fachlichen Keywords leichter zu lesen ist
---

## Keywords selbst bauen {id=keywords-selbst-bauen typ=info}

Eigene Keywords stehen im Abschnitt `*** Keywords ***`. Sie fassen Schritte unter einem fachlichen Namen zusammen:

```robot
*** Test Cases ***
Startseite nach dem Login
    Melde Admin An
    Startseite Sollte Erreichbar Sein

*** Keywords ***
Melde Admin An
    [Documentation]    Meldet den Testbenutzer admin an.
    ${benutzer}=    Set Variable    admin
    Log To Console    Angemeldet als ${benutzer}

Startseite Sollte Erreichbar Sein
    ${titel}=    Set Variable    Stage Client - Startseite
    Should Contain    ${titel}    Startseite
```

- Ein Keyword ist aufgebaut wie ein Test: der Name ganz links, darunter eingerückt die Schritte.
- `[Documentation]` erklärt in einem Satz, was das Keyword tut. Der Satz erscheint im Log und im Editor.
- Aufgerufen wird ein eigenes Keyword wie jedes andere: mit seinem Namen. Eigene Keywords dürfen andere Keywords aufrufen, auch eigene.
- Die Reihenfolge der Abschnitte ist egal. Üblich: `*** Settings ***`, `*** Variables ***`, `*** Test Cases ***`, `*** Keywords ***`.

Der eigentliche Gewinn ist die Sprache: Ein Test aus fachlichen Keywords wie `Melde Admin An` versteht auch jemand, der den Code dahinter nie gesehen hat. Die technischen Details stecken in den Keywords, und ändert sich ein Detail, änderst du es an einer Stelle.

```markdown hintergrund
Faustregel für gute Keywords: Der Name sagt, **was** passiert, nicht **wie**. `Melde Admin An` statt `Setze Variable Und Logge Benutzer`. Prüf-Keywords heißen oft `… Sollte … Sein`.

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

Wie zeigt das Log den Schritt `Melde Admin An` aus dem Beispiel oben?

```text wahl-richtig
Als einen Schritt, darunter eingerückt seine eigenen Schritte mit ihren Meldungen.
```

```text wahl
Gar nicht, das Log zeigt nur Keywords aus Libraries.
---
Eigene Keywords stehen im Log genauso wie andere. Klappst du sie auf, siehst du ihre Schritte.
```

```text wahl
Als zwei einzelne Schritte ohne den Namen `Melde Admin An`.
---
Der Name bleibt sichtbar. So erkennst du im Log die fachlichen Schritte wieder.
```

```markdown erklaerung
Im Log bleibt die Struktur erhalten: `Melde Admin An` ist ein Schritt, darunter `Set Variable` und `Log To Console`. Bei einem Fehler zeigt das Log genau den inneren Schritt, der rot ist.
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
pruefe(len(tests) == 1, f"Es soll genau einen Test geben, gefunden: {[t['name'] for t in tests]}")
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

## Ein Prüf-Keyword für zwei Tests {id=ein-pruef-keyword-fuer-zwei-tests typ=schreiben sprache=robot}

**Aufgabe:** Schreib das Keyword `Umgebung Sollte QA Sein`: Es speichert `QA` in `${umgebung}`, prüft mit `Should Be Equal`, dass es `QA` ist, und schreibt `Umgebung geprüft` in die Konsole. Rufe es in beiden Tests auf.

```robot start-einstieg
*** Test Cases ***
Anmeldung
    Umgebung Sollte QA Sein

Suche
    Umgebung Sollte QA Sein

*** Keywords ***
Umgebung Sollte QA Sein
    ${umgebung}=    Set Variable    ___
    Should Be Equal    ${umgebung}    QA
    Log To Console    ___
```

```robot start
*** Test Cases ***
Anmeldung
    Umgebung Sollte QA Sein

Suche
    Umgebung Sollte QA Sein

*** Keywords ***
# Keyword „Umgebung Sollte QA Sein“
```

```robot start-sicher
*** Test Cases ***
Anmeldung
    # das Keyword aufrufen
```

```text tipp
Das Keyword ist aufgebaut wie ein Test: Name ganz links, Schritte eingerückt darunter.
```

```text tipp
Beide Tests rufen es mit seinem Namen auf: `Umgebung Sollte QA Sein`.
```

```python check
pruefe(test("Anmeldung") is not None and test("Suche") is not None, f"Es braucht die Tests Anmeldung und Suche. Gefunden: {[t['name'] for t in tests]}")
for t in tests:
    pruefe(benutzt(t, "Umgebung Sollte QA Sein"), f"„{t['name']}“ soll das Keyword Umgebung Sollte QA Sein aufrufen.")
    pruefe(t["status"] == "PASS", f"„{t['name']}“ ist rot: {t['message']}")
pruefe(ausgabe.count("Umgebung geprüft") == 2, "Jeder Test soll „Umgebung geprüft“ in die Konsole schreiben, über das Keyword.")
pruefe("*** Keywords ***" in code, "Das Keyword steht unter *** Keywords ***.")
pruefe(not ungeprueft(), f"Diese Tests prüfen nichts mehr: {ungeprueft()}. Lass die Prüfungen stehen (Should …, Get … mit ==, Wait For …).")
```

```robot loesung
*** Test Cases ***
Anmeldung
    Umgebung Sollte QA Sein

Suche
    Umgebung Sollte QA Sein

*** Keywords ***
Umgebung Sollte QA Sein
    ${umgebung}=    Set Variable    QA
    Should Be Equal    ${umgebung}    QA
    Log To Console    Umgebung geprüft
```

```robot richtig
*** Keywords ***
Umgebung Sollte QA Sein
    [Documentation]    Prüft, dass die Tests gegen QA laufen.
    VAR    ${umgebung}    QA
    Should Be Equal    ${umgebung}    QA
    Log To Console    Umgebung geprüft

*** Test Cases ***
Anmeldung
    Umgebung Sollte QA Sein

Suche
    Umgebung Sollte QA Sein
```

```robot falsch
*** Test Cases ***
Anmeldung
    ${umgebung}=    Set Variable    QA
    Should Be Equal    ${umgebung}    QA
    Log To Console    Umgebung geprüft

Suche
    ${umgebung}=    Set Variable    QA
    Should Be Equal    ${umgebung}    QA
    Log To Console    Umgebung geprüft
```

```robot falsch
*** Test Cases ***
Anmeldung
    Umgebung Sollte QA Sein

Suche
    Log To Console    Umgebung geprüft

*** Keywords ***
Umgebung Sollte QA Sein
    ${umgebung}=    Set Variable    QA
    Should Be Equal    ${umgebung}    QA
    Log To Console    Umgebung geprüft
```

```markdown merksatz
Was mehrere Tests gleich tun, gehört in ein Keyword. Ändert sich etwas, änderst du es an einer Stelle.
```

## Herausforderung: Keywords bauen aufeinander auf {id=herausforderung-keywords-aufeinander typ=schreiben sprache=robot niveau=sicher}

**Aufgabe:** Schreib zwei Keywords. `Öffne Stage Client` schreibt `Stage Client offen` in die Konsole. `Melde Admin An` ruft zuerst `Öffne Stage Client` auf und schreibt dann `Admin angemeldet`. Beide haben eine `[Documentation]`. Der Test `Login` ruft nur `Melde Admin An` auf.

```robot start
*** Test Cases ***
Login
    Melde Admin An
```

```text tipp
Ein eigenes Keyword ruft ein anderes eigenes Keyword auf wie jedes Keyword: mit seinem Namen als Schritt.
```

```python check
t = test("Login")
pruefe(t is not None and t["status"] == "PASS", f"Der Test ist rot: {t['message'] if t else ''}")
pruefe(benutzt(t, "Melde Admin An") and benutzt(t, "Öffne Stage Client"), "Melde Admin An soll Öffne Stage Client aufrufen.")
pruefe(ausgabe.find("Stage Client offen") < ausgabe.find("Admin angemeldet") and "Stage Client offen" in ausgabe, "Erst „Stage Client offen“, dann „Admin angemeldet“.")
pruefe(code.count("[Documentation]") >= 2, "Beide Keywords bekommen eine [Documentation].")
pruefe(code.split("*** Test Cases ***")[1].split("***")[0].count("Öffne Stage Client") == 0, "Der Test ruft nur Melde Admin An auf.")
```

```robot loesung
*** Test Cases ***
Login
    Melde Admin An

*** Keywords ***
Öffne Stage Client
    [Documentation]    Öffnet die Startseite des Stage Client.
    Log To Console    Stage Client offen

Melde Admin An
    [Documentation]    Öffnet den Stage Client und meldet admin an.
    Öffne Stage Client
    Log To Console    Admin angemeldet
```

```robot richtig
*** Keywords ***
Melde Admin An
    [Documentation]    Meldet admin an.
    Öffne Stage Client
    Log To Console    Admin angemeldet

Öffne Stage Client
    [Documentation]    Öffnet den Client.
    Log To Console    Stage Client offen

*** Test Cases ***
Login
    Melde Admin An
```

```robot falsch
*** Test Cases ***
Login
    Melde Admin An

*** Keywords ***
Öffne Stage Client
    Log To Console    Stage Client offen

Melde Admin An
    Öffne Stage Client
    Log To Console    Admin angemeldet
```

```robot falsch
*** Test Cases ***
Login
    Melde Admin An

*** Keywords ***
Öffne Stage Client
    [Documentation]    Öffnet die Startseite des Stage Client.
    Log To Console    Stage Client offen

Melde Admin An
    [Documentation]    Meldet admin an.
    Log To Console    Admin angemeldet
    Öffne Stage Client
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
