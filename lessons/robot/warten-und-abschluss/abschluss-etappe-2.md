---
titel: "Abschluss: Dein eigener Web-Test"
dauer_min: 45
version: 1
art: abschluss
ziele:
  - Eine Funktion mit Schleife und Bedingung schreiben
  - Fehler in Variablen, Keywords und beim Warten finden und beheben
  - Wissen, welche Datei im Projekt du ändern musst
  - Einen eigenen Web-Test ohne Vorlage schreiben
---

## Fünf kleine Aufgaben, dann dein Test {id=fuenf-kleine-aufgaben typ=info}

Das ist der letzte Schritt im Pflichtteil. Zuerst kommen fünf kurze Aufgaben, eine aus jedem Block. Danach schreibst du zwei Web-Tests selbst, ohne Lücken.

Tipps gibt es wie immer, sie kosten nichts. Nur mit der Musterlösung zählt eine Aufgabe als nicht gelöst. Du musst nicht alles am Stück machen, dein Stand bleibt gespeichert.

## Wie viele Tests sind rot? {id=wie-viele-tests-sind-rot typ=schreiben block=if-for-und-funktionen}

**Aufgabe:** Schreib die Funktion `anzahl_rot(liste)`. Sie gibt zurück, wie oft `"FAIL"` in der Liste steht. Die Ausgabe lautet dann `Rot: 2`.

```python start-einstieg
ergebnisse = ["PASS", "FAIL", "PASS", "FAIL", "PASS"]

def anzahl_rot(liste):
    anzahl = 0
    for status in ___:
        if status == ___:
            anzahl = anzahl + 1
    return ___

print("Rot:", anzahl_rot(ergebnisse))
```

```python start
ergebnisse = ["PASS", "FAIL", "PASS", "FAIL", "PASS"]

# Deine Funktion anzahl_rot(liste)

print("Rot:", anzahl_rot(ergebnisse))
```

```text tipp
Vor der Schleife steht der Zähler auf 0. In der Schleife fragst du bei jedem Eintrag: Ist er `"FAIL"`? Dann eins dazu.
```

```text tipp
`return anzahl` steht hinter der Schleife, auf der Höhe von `for`. Sonst endet die Funktion schon nach dem ersten Eintrag.
```

```python check
pruefe(anzahl_rot(ergebnisse) == 2, f"anzahl_rot(ergebnisse) liefert {anzahl_rot(ergebnisse)!r}, erwartet ist 2.")
pruefe(anzahl_rot(["FAIL", "FAIL", "FAIL"]) == 3, "Für drei rote Tests soll anzahl_rot 3 liefern. Steht return hinter der Schleife?")
pruefe(anzahl_rot(["PASS"]) == 0 and anzahl_rot([]) == 0, "Ohne rote Tests soll anzahl_rot 0 liefern.")
pruefe("Rot: 2" in alle_zeilen_von(ausgabe), "Die Zeile Rot: 2 fehlt noch.")
```

```python loesung
ergebnisse = ["PASS", "FAIL", "PASS", "FAIL", "PASS"]

def anzahl_rot(liste):
    anzahl = 0
    for status in liste:
        if status == "FAIL":
            anzahl = anzahl + 1
    return anzahl

print("Rot:", anzahl_rot(ergebnisse))
```

```python richtig
ergebnisse = ["PASS", "FAIL", "PASS", "FAIL", "PASS"]

def anzahl_rot(liste):
    return liste.count("FAIL")

print("Rot:", anzahl_rot(ergebnisse))
```

```python falsch
ergebnisse = ["PASS", "FAIL", "PASS", "FAIL", "PASS"]

def anzahl_rot(liste):
    anzahl = 0
    for status in liste:
        if status == "FAIL":
            anzahl = anzahl + 1
            return anzahl

print("Rot:", anzahl_rot(ergebnisse))
```

```python falsch
ergebnisse = ["PASS", "FAIL", "PASS", "FAIL", "PASS"]

def anzahl_rot(liste):
    return 2

print("Rot:", anzahl_rot(ergebnisse))
```

```markdown merksatz
Eine Funktion bekommt Werte, rechnet und gibt ein Ergebnis zurück. Ein Keyword macht dasselbe, nur in anderer Schreibweise.
```

## Der Betrag an der Kasse {id=der-betrag-an-der-kasse typ=bug sprache=robot block=variablen-und-daten}

Der Betrag auf der Zahlungsseite soll derselbe sein wie im Warenkorb. Beide Seiten stimmen, der Test ist trotzdem rot.

**Aufgabe:** Lies die Meldung und repariere den Test. Eine feste Zahl gehört nicht hinein.

```robot start
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Betrag bleibt gleich
    New Page    warenkorb.html
    ${summe}=    Get Text    id=summe
    New Page    zahlung.html
    Get Text    id=betrag    ==    {summe}
```

```robot beilage warenkorb.html
<html><head><title>Shop - Warenkorb</title></head><body>
<h1>Warenkorb</h1>
<ul id="artikel">
  <li class="artikel" data-testid="artikel">Buch <span class="preis">12 EUR</span></li>
  <li class="artikel" data-testid="artikel">Stift <span class="preis">3 EUR</span></li>
  <li class="artikel" data-testid="artikel">Lampe <span class="preis">40 EUR</span></li>
</ul>
<p>Summe: <strong id="summe" data-testid="summe">55 EUR</strong></p>
<button class="btn" data-testid="gutschein">Gutschein einlösen</button>
<button class="btn btn-primary" data-testid="kasse">Zur Kasse</button>
</body></html>
```

```robot beilage zahlung.html
<html><head><title>Shop - Zahlung</title></head><body>
<h1>Zahlung</h1>
<p>Zu zahlen: <strong id="betrag">55 EUR</strong></p>
<button id="bezahlen">Jetzt bezahlen</button>
</body></html>
```

```text tipp
In der Meldung steht `should be '{summe}'`. Robot Framework hat keinen Wert eingesetzt, sondern den Text genommen.
```

```text tipp
Vergleiche mit der dritten Zeile: Wie sieht der Name der Variablen dort aus?
```

```python check
pruefe(len(tests) == 1 and alle_gruen(), f"Der Test ist noch rot: {tests[0]['message']}")
pruefe(rote_auf("warenkorb.html", {">55 EUR<": ">70 EUR<"}), "Der Test vergleicht mit einer festen Zahl. Nimm ${summe}, dann passt er zu jedem Warenkorb.")
```

```robot loesung
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Betrag bleibt gleich
    New Page    warenkorb.html
    ${summe}=    Get Text    id=summe
    New Page    zahlung.html
    Get Text    id=betrag    ==    ${summe}
```

```robot falsch
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Betrag bleibt gleich
    New Page    warenkorb.html
    ${summe}=    Get Text    id=summe
    New Page    zahlung.html
    Get Text    id=betrag    ==    55 EUR
```

```robot falsch
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Betrag bleibt gleich
    New Page    warenkorb.html
    ${summe}=    Get Text    id=summe
    New Page    zahlung.html
    Get Text    id=betrag
```

```markdown merksatz
Nur `${…}` wird durch einen Wert ersetzt. Fehlt das `$`, vergleicht der Test mit den Zeichen selbst.
```

## Das verwechselte Argument {id=das-verwechselte-argument typ=bug sprache=robot datei=konto.resource block=eigene-keywords-und-struktur}

Im Editor steht `konto.resource`. Der Test daneben ruft `Melde Kunden An    ben    geheim` auf und wartet vergeblich auf den Gruß. Von Hand klappt die Anmeldung mit `ben` und `geheim`.

**Aufgabe:** Finde den Fehler im Keyword und repariere es. Der Test bleibt, wie er ist.

```robot start
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Keywords ***
Melde Kunden An
    [Arguments]    ${passwort}    ${name}
    New Page     konto.html
    Fill Text    id=benutzer    ${name}
    Fill Text    id=passwort    ${passwort}
    Click        id=anmelden
```

```robot beilage tests.robot
*** Settings ***
Resource    konto.resource

*** Test Cases ***
Ben sieht seinen Gruß
    Melde Kunden An    ben    geheim
    Get Text     id=gruss    ==    Hallo ben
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
Beim Aufruf landen die Werte der Reihe nach in den Argumenten: `ben` im ersten, `geheim` im zweiten. Welche Namen haben die beiden im Keyword?
```

```text tipp
Schau dir die Reihenfolge hinter `[Arguments]` an.
```

```python check
pruefe(len(tests) == 1 and alle_gruen(), f"Der Test ist noch rot: {tests[0]['message']}")
pruefe("[Arguments]" in code, "Das Keyword bekommt seine Werte weiter über [Arguments].")
pruefe("    ben\n" not in code, "Im Keyword soll kein fester Name stehen, sonst kann es nur einen Kunden anmelden.")
```

```robot loesung
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Keywords ***
Melde Kunden An
    [Arguments]    ${name}    ${passwort}
    New Page     konto.html
    Fill Text    id=benutzer    ${name}
    Fill Text    id=passwort    ${passwort}
    Click        id=anmelden
```

```robot richtig
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Keywords ***
Melde Kunden An
    [Arguments]    ${erstes}    ${zweites}
    New Page     konto.html
    Fill Text    id=benutzer    ${erstes}
    Fill Text    id=passwort    ${zweites}
    Click        id=anmelden
```

```robot falsch
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Keywords ***
Melde Kunden An
    [Arguments]    ${passwort}    ${name}
    New Page     konto.html
    Fill Text    id=benutzer    ben
    Fill Text    id=passwort    geheim
    Click        id=anmelden
```

```robot falsch
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Keywords ***
Melde Kunden An
    [Arguments]    ${name}
    New Page     konto.html
    Fill Text    id=benutzer    ${name}
    Fill Text    id=passwort    ${passwort}
    Click        id=anmelden
```

```markdown merksatz
Argumente kommen der Reihe nach an. Mit Namen (`name=ben`) ist die Reihenfolge egal.
```

## Ein neuer Testkunde {id=ein-neuer-testkunde typ=frage block=umgebungen-und-projekt}

Ab morgen heißt der Testkunde auf QA nicht mehr `ben`, sondern `cem`. Auf DEV bleibt es `anna`. So sieht das Projekt aus:

```ausgabe
projekt/
  tests/konto.robot              meldet ${KUNDE} an und prüft den Gruß
  resources/konto.resource       Keyword „Melde Kunden An“
  variablen/umgebung.py          KUNDE je Umgebung
```

Was änderst du?

```text wahl-richtig
Eine Stelle in `variablen/umgebung.py`: den Wert von `KUNDE` bei `qa`.
```

```text wahl
Alle Tests in `tests/konto.robot`, in denen der Kunde vorkommt.
---
Dort steht `${KUNDE}`, kein fester Name. Die Tests bleiben, wie sie sind.
```

```text wahl
Das Keyword `Melde Kunden An` in `resources/konto.resource`.
---
Das Keyword bekommt den Namen als Argument. Es weiß nichts von einem bestimmten Kunden.
```

```markdown erklaerung
Was sich je Umgebung unterscheidet, steht in der Variablendatei. Darum reicht eine Änderung, und die Tests laufen auf DEV weiter mit `anna`.
```

## Ohne feste Pause {id=ohne-feste-pause typ=bug sprache=robot block=warten-und-abschluss}

Der Test ist rot, obwohl die Seite nach kurzer Zeit zwei Bestellungen zeigt.

**Aufgabe:** Repariere ihn ohne `Sleep`. Er soll weiter prüfen, dass es zwei Bestellungen sind.

```robot start
*** Settings ***
Library    Uebungsbrowser    timeout=3s

*** Test Cases ***
Bestellungen laden
    New Page    bestellungen.html
    Click    id=laden
    Sleep    100ms
    Get Element Count    css=.bestellung    ==    2
```

```robot beilage bestellungen.html
<html><head><title>Shop - Bestellungen</title></head><body>
<h1>Meine Bestellungen</h1>
<button id="laden" class="btn" data-testid="bestellungen-laden">Bestellungen laden</button>
<p class="ladeanzeige" data-testid="ladeanzeige" data-erscheint-nach="id=laden" data-verschwindet-nach="id=laden" data-verzoegerung-weg="1500">Lädt ...</p>
<ul id="liste">
  <li class="bestellung" data-erscheint-nach="id=laden" data-verzoegerung="1500">Bestellung 7: versendet</li>
  <li class="bestellung" data-erscheint-nach="id=laden" data-verzoegerung="1500">Bestellung 8: offen</li>
</ul>
<p id="status" data-testid="status" data-text-nach="id=laden" data-neuer-text="2 Bestellungen geladen" data-verzoegerung="1500">Noch nichts geladen</p>
</body></html>
```

```text tipp
Die Pause ist zu kurz. Eine längere wäre auch nur geraten. Worauf kannst du stattdessen warten?
```

```text tipp
`Wait For Elements State    text=Bestellung 8    visible` wartet genau so lange wie nötig. Die Zeile kommt an die Stelle von `Sleep`.
```

```python check
pruefe(len(tests) == 1 and alle_gruen(), f"Der Test ist noch rot: {tests[0]['message']}")
pruefe(not fest_gewartet(), "Ohne Sleep: Warte auf einen Zustand der Seite.")
pruefe(benutzt(tests[0], "Get Element Count"), "Lass die Prüfung mit Get Element Count stehen.")
```

```robot loesung
*** Settings ***
Library    Uebungsbrowser    timeout=3s

*** Test Cases ***
Bestellungen laden
    New Page    bestellungen.html
    Click    id=laden
    Wait For Elements State    text=Bestellung 8    visible
    Get Element Count    css=.bestellung    ==    2
```

```robot richtig
*** Settings ***
Library    Uebungsbrowser    timeout=3s

*** Test Cases ***
Bestellungen laden
    New Page    bestellungen.html
    Click    id=laden
    Wait For Elements State    css=.ladeanzeige    detached
    Get Element Count    css=.bestellung    ==    2
```

```robot richtig
*** Settings ***
Library    Uebungsbrowser    timeout=3s

*** Test Cases ***
Bestellungen laden
    New Page    bestellungen.html
    Click    id=laden
    Wait For Elements State    text=Bestellung 7    visible
    Get Element Count    css=.bestellung    ==    2
```

```robot falsch
*** Settings ***
Library    Uebungsbrowser    timeout=3s

*** Test Cases ***
Bestellungen laden
    New Page    bestellungen.html
    Click    id=laden
    Sleep    3s
    Get Element Count    css=.bestellung    ==    2
```

```robot falsch
*** Settings ***
Library    Uebungsbrowser    timeout=3s

*** Test Cases ***
Bestellungen laden
    New Page    bestellungen.html
    Click    id=laden
    Wait For Elements State    text=Bestellung 8    visible
```

```markdown merksatz
Warte auf das, was du brauchst, nicht auf die Uhr.
```

## Dein Test: Gutschein senkt die Summe {id=dein-test-gutschein typ=schreiben sprache=robot block=web-grundlagen}

Jetzt bist du dran. Im Warenkorb liegen Artikel für 52 EUR. Mit dem Gutschein `SOMMER` kosten sie noch 42 EUR. Probier es zuerst auf der Seite von Hand aus.

**Aufgabe:** Schreib unter jeden Kommentar eine Zeile. Die Namen der Felder und Knöpfe findest du im HTML der Seite.

```robot start
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Gutschein senkt die Summe
    # 1. Die Seite gutschein.html öffnen
    # 2. Prüfen: Die Summe ist vorher 52 EUR
    # 3. Den Code SOMMER eintragen
    # 4. Auf „Einlösen“ klicken
    # 5. Prüfen: Die Summe ist jetzt 42 EUR
```

```robot beilage gutschein.html
<html><head><title>Shop - Warenkorb</title></head><body>
<h1>Warenkorb</h1>
<ul>
  <li class="artikel">Buch <span class="preis">12 EUR</span></li>
  <li class="artikel">Lampe <span class="preis">40 EUR</span></li>
</ul>
<p>
  <label for="code">Gutschein</label>
  <input id="code">
  <button id="einloesen">Einlösen</button>
</p>
<p>Summe: <strong id="summe" data-text-nach="id=einloesen" data-neuer-text="42 EUR" data-nur-wenn="code=SOMMER">52 EUR</strong></p>
<p id="hinweis" data-erscheint-nach="id=einloesen" data-nur-wenn="code=SOMMER">Gutschein eingelöst</p>
<p id="fehler" data-erscheint-nach="id=einloesen" data-nur-wenn="code!=SOMMER">Diesen Code gibt es nicht</p>
</body></html>
```

```text tipp
Schreib eine Zeile und führ den Test aus, dann die nächste. So siehst du sofort, welche Zeile noch nicht stimmt.
```

```text tipp
Diese Keywords brauchst du: `New Page`, `Get Text`, `Fill Text`, `Click`, noch einmal `Get Text`. Die Selektoren sind `id=summe`, `id=code` und `id=einloesen`.
```

```text tipp
Eine Prüfung sieht so aus: `Get Text     id=summe    ==    52 EUR`. Ein Feld füllst du so: `Fill Text    id=code    SOMMER`. Zwischen den Teilen stehen vier Leerzeichen.
```

```python check
t = test("Gutschein senkt die Summe")
pruefe(t is not None, f"Der Test soll „Gutschein senkt die Summe“ heißen. Gefunden: {namen()}")
pruefe(t["status"] == "PASS", f"Dein Test ist rot: {t['message']}")
pruefe(rote_auf("gutschein.html", {'data-neuer-text="42 EUR"': 'data-neuer-text="52 EUR"'}), "Zieht die Seite den Gutschein nicht ab, wäre dein Test trotzdem grün. Prüf am Ende, dass die Summe 42 EUR ist.")
pruefe(rote_auf("gutschein.html", {">52 EUR<": ">42 EUR<"}), "Steht die Summe schon vorher auf 42 EUR, wäre dein Test trotzdem grün. Prüf vor dem Einlösen, dass sie 52 EUR ist.")
```

```robot loesung
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Gutschein senkt die Summe
    New Page     gutschein.html
    Get Text     id=summe    ==    52 EUR
    Fill Text    id=code    SOMMER
    Click        id=einloesen
    Get Text     id=summe    ==    42 EUR
```

```robot richtig
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Gutschein senkt die Summe
    New Page     gutschein.html
    Get Text     id=summe    ==    52 EUR
    Fill Text    id=code    SOMMER
    Click        "Einlösen"
    Get Text     id=hinweis    ==    Gutschein eingelöst
    Get Text     id=summe    ==    42 EUR
```

```robot richtig
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Gutschein senkt die Summe
    New Page     gutschein.html
    ${vorher}=    Get Text    id=summe
    Should Be Equal    ${vorher}    52 EUR
    Fill Text    id=code    SOMMER
    Click        id=einloesen
    Get Text     id=summe    ==    42 EUR
```

```robot falsch
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Gutschein senkt die Summe
    New Page     gutschein.html
    Fill Text    id=code    SOMMER
    Click        id=einloesen
    Get Text     id=summe    ==    42 EUR
```

```robot falsch
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Gutschein senkt die Summe
    New Page     gutschein.html
    Get Text     id=summe    ==    52 EUR
    Fill Text    id=code    SOMMER
    Click        id=einloesen
```

```robot falsch
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Gutschein senkt die Summe
    New Page     gutschein.html
    Get Text     id=summe    ==    52 EUR
    Click        id=einloesen
    Get Text     id=summe    ==    42 EUR
```

```robot falsch
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Gutschein senkt die Summe
    New Page     gutschein.html
    Get Text     id=summe    ==    52 EUR
    Fill Text    id=code    SOMMER
    Click        id=einloesen
    Get Text     id=hinweis    ==    Gutschein eingelöst
```

```markdown merksatz
Vorher prüfen, handeln, nachher prüfen: So beweist ein Test, dass die Änderung wirklich passiert ist.
```

## Dein zweiter Test: ein ungültiger Code {id=dein-test-ungueltiger-code typ=schreiben sprache=robot block=web-grundlagen}

Ein Gutschein, den es nicht gibt, darf nichts verändern. Probier es auf der Seite mit dem Code `WINTER` aus.

**Aufgabe:** Schreib den Test `Ungültiger Code ändert nichts`:

- Er trägt `WINTER` ein und löst den Code ein.
- Er prüft, dass in `id=fehler` der Text `Diesen Code gibt es nicht` steht.
- Er prüft, dass die Summe noch `52 EUR` ist.

```robot start
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Gutschein senkt die Summe
    New Page     gutschein.html
    Get Text     id=summe    ==    52 EUR
    Fill Text    id=code    SOMMER
    Click        id=einloesen
    Get Text     id=summe    ==    42 EUR

Ungültiger Code ändert nichts
    # Seite öffnen, Code eintragen, einlösen, Meldung und Summe prüfen
```

```robot beilage gutschein.html
<html><head><title>Shop - Warenkorb</title></head><body>
<h1>Warenkorb</h1>
<ul>
  <li class="artikel">Buch <span class="preis">12 EUR</span></li>
  <li class="artikel">Lampe <span class="preis">40 EUR</span></li>
</ul>
<p>
  <label for="code">Gutschein</label>
  <input id="code">
  <button id="einloesen">Einlösen</button>
</p>
<p>Summe: <strong id="summe" data-text-nach="id=einloesen" data-neuer-text="42 EUR" data-nur-wenn="code=SOMMER">52 EUR</strong></p>
<p id="hinweis" data-erscheint-nach="id=einloesen" data-nur-wenn="code=SOMMER">Gutschein eingelöst</p>
<p id="fehler" data-erscheint-nach="id=einloesen" data-nur-wenn="code!=SOMMER">Diesen Code gibt es nicht</p>
</body></html>
```

```text tipp
Dein erster Test ist die beste Vorlage. Die Schritte sind fast dieselben, nur der Code und die Prüfungen sind anders.
```

```text tipp
Die Meldung prüfst du wie die Summe: `Get Text`, dann `id=fehler`, `==` und der ganze Text.
```

```python check
t = test("Ungültiger Code ändert nichts")
pruefe(t is not None, f"Es fehlt der Test „Ungültiger Code ändert nichts“. Gefunden: {namen()}")
pruefe(alle_gruen(), f"Noch rot: {rote()}")
pruefe("Ungültiger Code ändert nichts" in rote_auf("gutschein.html", {'data-nur-wenn="code=SOMMER">52 EUR': 'data-nur-wenn="code=*">52 EUR'}), "Senkt die Seite die Summe bei jedem Code, wäre dein Test trotzdem grün. Prüf nach dem Einlösen, dass die Summe noch 52 EUR ist.")
pruefe("Ungültiger Code ändert nichts" in rote_auf("gutschein.html", {">Diesen Code gibt es nicht<": "><"}), "Zeigt die Seite keine Meldung, wäre dein Test trotzdem grün. Prüf den Text in id=fehler.")
```

```robot loesung
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Gutschein senkt die Summe
    New Page     gutschein.html
    Get Text     id=summe    ==    52 EUR
    Fill Text    id=code    SOMMER
    Click        id=einloesen
    Get Text     id=summe    ==    42 EUR

Ungültiger Code ändert nichts
    New Page     gutschein.html
    Fill Text    id=code    WINTER
    Click        id=einloesen
    Get Text     id=fehler    ==    Diesen Code gibt es nicht
    Get Text     id=summe    ==    52 EUR
```

```robot richtig
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Gutschein senkt die Summe
    New Page     gutschein.html
    Get Text     id=summe    ==    52 EUR
    Fill Text    id=code    SOMMER
    Click        id=einloesen
    Get Text     id=summe    ==    42 EUR

Ungültiger Code ändert nichts
    New Page     gutschein.html
    Get Text     id=summe    ==    52 EUR
    Fill Text    id=code    WINTER
    Click        id=einloesen
    Get Text     id=summe    ==    52 EUR
    Get Text     id=fehler    ==    Diesen Code gibt es nicht
```

```robot falsch
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Gutschein senkt die Summe
    New Page     gutschein.html
    Get Text     id=summe    ==    52 EUR
    Fill Text    id=code    SOMMER
    Click        id=einloesen
    Get Text     id=summe    ==    42 EUR

Ungültiger Code ändert nichts
    New Page     gutschein.html
    Fill Text    id=code    WINTER
    Click        id=einloesen
    Get Text     id=fehler    ==    Diesen Code gibt es nicht
```

```robot falsch
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Gutschein senkt die Summe
    New Page     gutschein.html
    Get Text     id=summe    ==    52 EUR
    Fill Text    id=code    SOMMER
    Click        id=einloesen
    Get Text     id=summe    ==    42 EUR

Ungültiger Code ändert nichts
    New Page     gutschein.html
    Fill Text    id=code    WINTER
    Click        id=einloesen
    Get Text     id=summe    ==    52 EUR
```

```robot falsch
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Gutschein senkt die Summe
    New Page     gutschein.html
    Get Text     id=summe    ==    52 EUR
    Fill Text    id=code    SOMMER
    Click        id=einloesen
    Get Text     id=summe    ==    42 EUR

Ungültiger Code ändert nichts
    New Page     gutschein.html
    Get Text     id=summe    ==    52 EUR
    Fill Text    id=code    WINTER
    Click        id=einloesen
    Get Text     id=fehler    ==    Diesen Code gibt es nicht
```

```markdown merksatz
Zwei Tests für einen Gutschein: einer, der klappt, und einer, der abgelehnt wird. Genau so entsteht eine Testsuite.
```
