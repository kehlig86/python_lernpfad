---
id: s2-b06-l05
titel: "Abschluss: Ein Web-Test für den Shop"
art: projekt
stufe: 2
block: 6
block_titel: Web-Tests verstehen
nummer: 5
dauer_min: 45
version: 1
fuehrt_ein: []
braucht: [print, strings, kommentare, variablen, zahlen, rechnen, bool, type, typumwandlung, objekte, methoden, f-strings, listen, index, len, in, listen-aendern, slicing, dict, get, tupel, sets, verschachtelt, vergleiche, bool-logik, if, einrueckung, for, range, while, schleifen-steuerung, zaehlmuster, assert, comprehensions, funktionen, return, parameter, scope, module, eigene-module, rf-testfall, rf-libraries, rf-ausfuehren, rf-log, rf-variablen, rf-listen-dicts, rf-gueltigkeit, rf-umgebungen, rf-keywords, rf-argumente, rf-resources, rf-projekt, rf-kontrollfluss, rf-setup, rf-tags, rf-daten, rf-browser, rf-devtools, rf-selektoren, rf-warten]
ziele:
  - Eine Web-Testsuite mit Resource-Datei, Setup, Teardown und Tags lesen und erklären
  - Einen fragilen Selektor in einem Keyword finden und stabil machen
  - Die Suite um Tests und Keywords erweitern, ohne Sleep und mit stabilen Selektoren
---

## Die Shop-Suite {id=die-shop-suite typ=info niveau=einstieg}

Zum Abschluss der Robot-Blöcke im Browser liegt eine Web-Testsuite vor dir, wie sie im Team aussieht. Alles aus den Robot-Blöcken steckt drin: eine Resource-Datei mit Keywords (Block „Eigene Keywords und Struktur“), Setup, Teardown und Tags (Block „Ablauf und Organisation“), stabile Selektoren und Warten statt Schlafen (Block „Web-Tests verstehen“).

```robot
*** Settings ***
Library    Uebungsbrowser    timeout=3s

*** Keywords ***
Anmelden Als
    [Arguments]    ${benutzer}    ${passwort}
    New Page    anmeldung.html
    Fill Text    css=[data-testid="benutzername"]    ${benutzer}
    Fill Text    css=[data-testid="passwort"]    ${passwort}
    Click    css=[data-testid="login-absenden"]
    Get Text    id=gruss    ==    Willkommen im Shop

Bestellungen Laden
    New Page    bestellungen.html
    Click    css=[data-testid="bestellungen-laden"]
    Wait For Elements State    css=.ladeanzeige    detached

Nach Dem Test
    Run Keyword If Test Failed    Take Screenshot
    Close Page
```

```robot
*** Settings ***
Resource          shop.resource
Suite Setup       New Browser    chromium
Suite Teardown    Close Browser
Test Teardown     Nach Dem Test
Test Tags         web

*** Test Cases ***
Anmelden
    [Tags]    smoke
    Anmelden Als    anna    geheim

Bestellungen sehen
    Anmelden Als    anna    geheim
    Bestellungen Laden
    Get Element Count    css=.bestellung    ==    2
    Get Text    id=status    ==    2 Bestellungen geladen

Warenkorb
    [Tags]    smoke
    New Page    warenkorb.html
    Get Element Count    css=[data-testid="artikel"]    ==    3
    Get Text    css=[data-testid="summe"]    ==    55 EUR
```

Lies zuerst die Einstellungen in `tests.robot`, dann die Keywords in `shop.resource`. Frag dich bei jedem Schritt: Welche Seite ist offen, welches Element ist gemeint, und worauf wartet der Test?

Auf deinem Rechner (Etappe 4) ersetzt du in `shop.resource` nur `Library    Uebungsbrowser` durch `Library    Browser` und die Dateinamen hinter `New Page` durch echte Adressen.

## Was passiert bei einem roten Test? {id=was-passiert-bei-einem-roten-test typ=frage}

`Bestellungen sehen` scheitert bei `Get Element Count`. Was passiert danach?

```text wahl-richtig
Der Teardown läuft: Bei rotem Test kommt ein Bildschirmfoto ins Log, dann wird die Seite geschlossen. `Warenkorb` läuft danach normal.
```

```text wahl
Die Suite bricht ab, `Warenkorb` läuft nicht mehr.
---
Ein roter Test hält die anderen nicht auf. Abgebrochen würde nur, wenn das Suite Setup scheitert.
```

```text wahl
Es kommt kein Bildschirmfoto, weil der Test schon vorbei ist.
---
`Run Keyword If Test Failed` steht im Test Teardown. Der läuft direkt nach dem roten Test, und genau dann kommt das Foto.
```

```markdown erklaerung
Der Test Teardown `Nach Dem Test` läuft nach jedem Test. Bei einem roten Test macht er zuerst ein Bildschirmfoto, dann schließt er die Seite. So startet der nächste Test sauber.
```

## Wozu das Warten? {id=wozu-das-warten typ=frage niveau=einstieg,basis}

Warum steht in `Bestellungen Laden` am Ende `Wait For Elements State    css=.ladeanzeige    detached`?

```text wahl-richtig
Damit die Prüfungen erst laufen, wenn die Bestellungen geladen sind. `Get Element Count` würde sonst gleich nach dem Klick 0 zählen.
```

```text wahl
Damit der Klick auf „Bestellungen laden“ funktioniert.
---
Der Klick wartet von selbst, bis der Knopf bereit ist. Das Warten danach gilt dem Ergebnis des Klicks.
```

```text wahl
Es ist überflüssig, die Browser Library wartet bei allem von selbst.
---
Prüfungen mit Operator wiederholen sich nur eine Sekunde lang. Die Bestellungen brauchen 1,5 Sekunden.
```

```markdown erklaerung
Das Keyword wartet auf den Zustand, nach dem alle Prüfungen sicher laufen: Die Ladeanzeige ist weg. Weil es im Keyword steht, hat jeder Test, der es nutzt, dieses Warten mit dabei.
```

## Bestellung 8 auf der Seite {id=bestellung-8-auf-der-seite typ=selektor}

**Aufgabe:** Finde einen Selektor, der genau den Eintrag „Bestellung 8: offen“ trifft.

```html seite
<h1>Meine Bestellungen</h1>
<ul id="liste">
  <li class="bestellung">Bestellung 7: versendet</li>
  <li class="bestellung" data-ziel>Bestellung 8: offen</li>
</ul>
<p id="status">2 Bestellungen geladen</p>
```

```text tipp
Die beiden Einträge haben dieselbe Klasse. Der Text unterscheidet sie.
```

```text loesung
text=Bestellung 8
```

```text richtig
"Bestellung 8: offen"
```

```text richtig
id=liste >> text=offen
```

```text falsch
css=.bestellung
```

```text falsch
text=Bestellung
```

```markdown merksatz
Haben Einträge einer Liste dieselben Attribute, unterscheidet sie oft nur der Text. `text=…` ohne Anführungszeichen reicht, wenn der Teil eindeutig ist.
```

## Fehler im Keyword {id=fehler-im-keyword typ=bug sprache=robot datei=shop.resource}

Nach einer Änderung an `shop.resource` scheitern alle Tests, die sich anmelden, mit `strict mode violation`.

**Aufgabe:** Finde den Fehler in `shop.resource` und mach den Selektor stabil.

```robot start
*** Settings ***
Library    Uebungsbrowser    timeout=3s

*** Keywords ***
Anmelden Als
    [Arguments]    ${benutzer}    ${passwort}
    New Page    anmeldung.html
    Fill Text    css=[data-testid="benutzername"]    ${benutzer}
    Fill Text    css=[data-testid="passwort"]    ${passwort}
    Click    "Anmelden"
    Get Text    id=gruss    ==    Willkommen im Shop

Bestellungen Laden
    New Page    bestellungen.html
    Click    css=[data-testid="bestellungen-laden"]
    Wait For Elements State    css=.ladeanzeige    detached

Nach Dem Test
    Run Keyword If Test Failed    Take Screenshot
    Close Page
```

```robot beilage tests.robot
*** Settings ***
Resource          shop.resource
Suite Setup       New Browser    chromium
Suite Teardown    Close Browser
Test Teardown     Nach Dem Test
Test Tags         web

*** Test Cases ***
Anmelden
    [Tags]    smoke
    Anmelden Als    anna    geheim

Bestellungen sehen
    Anmelden Als    anna    geheim
    Bestellungen Laden
    Get Element Count    css=.bestellung    ==    2
    Get Text    id=status    ==    2 Bestellungen geladen

Warenkorb
    [Tags]    smoke
    New Page    warenkorb.html
    Get Element Count    css=[data-testid="artikel"]    ==    3
    Get Text    css=[data-testid="summe"]    ==    55 EUR
```

```robot beilage anmeldung.html
<html><head><title>Shop - Anmeldung</title></head><body>
<h1>Anmelden</h1>
<form id="anmeldung">
  <label for="benutzer">Benutzer</label>
  <input id="benutzer" name="benutzer" data-testid="benutzername">
  <label for="passwort">Passwort</label>
  <input id="passwort" name="passwort" type="password" data-testid="passwort">
  <button type="submit" class="btn btn-primary" data-testid="login-absenden">Anmelden</button>
  <button type="button" class="btn">Passwort vergessen</button>
</form>
<p id="gruss" class="meldung" data-erscheint-nach="css=[data-testid=&quot;login-absenden&quot;]">Willkommen im Shop</p>
</body></html>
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

```text tipp
Auf `anmeldung.html` steht „Anmelden“ zweimal: in der Überschrift und auf dem Knopf.
```

```python check
rot = [(t["name"], t["message"]) for t in tests if t["status"] != "PASS"]
pruefe(len(tests) == 3 and not rot, f"Noch rot: {rot}")
pruefe('"Anmelden"' not in code, "Nimm statt des Texts ein stabiles Merkmal des Knopfs.")
```

```robot loesung
*** Settings ***
Library    Uebungsbrowser    timeout=3s

*** Keywords ***
Anmelden Als
    [Arguments]    ${benutzer}    ${passwort}
    New Page    anmeldung.html
    Fill Text    css=[data-testid="benutzername"]    ${benutzer}
    Fill Text    css=[data-testid="passwort"]    ${passwort}
    Click    css=[data-testid="login-absenden"]
    Get Text    id=gruss    ==    Willkommen im Shop

Bestellungen Laden
    New Page    bestellungen.html
    Click    css=[data-testid="bestellungen-laden"]
    Wait For Elements State    css=.ladeanzeige    detached

Nach Dem Test
    Run Keyword If Test Failed    Take Screenshot
    Close Page
```

```robot richtig
*** Settings ***
Library    Uebungsbrowser    timeout=3s

*** Keywords ***
Anmelden Als
    [Arguments]    ${benutzer}    ${passwort}
    New Page    anmeldung.html
    Fill Text    css=[data-testid="benutzername"]    ${benutzer}
    Fill Text    css=[data-testid="passwort"]    ${passwort}
    Click    id=anmeldung >> css=button[type="submit"]
    Get Text    id=gruss    ==    Willkommen im Shop

Bestellungen Laden
    New Page    bestellungen.html
    Click    css=[data-testid="bestellungen-laden"]
    Wait For Elements State    css=.ladeanzeige    detached

Nach Dem Test
    Run Keyword If Test Failed    Take Screenshot
    Close Page
```

```robot falsch
*** Settings ***
Library    Uebungsbrowser    timeout=3s

*** Keywords ***
Anmelden Als
    [Arguments]    ${benutzer}    ${passwort}
    New Page    anmeldung.html
    Fill Text    css=[data-testid="benutzername"]    ${benutzer}
    Fill Text    css=[data-testid="passwort"]    ${passwort}
    Click    css=.btn
    Get Text    id=gruss    ==    Willkommen im Shop

Bestellungen Laden
    New Page    bestellungen.html
    Click    css=[data-testid="bestellungen-laden"]
    Wait For Elements State    css=.ladeanzeige    detached

Nach Dem Test
    Run Keyword If Test Failed    Take Screenshot
    Close Page
```

```markdown merksatz
Ein Fehler in einem Keyword trifft jeden Test, der es nutzt. Ein stabiler Selektor dort schützt die ganze Suite.
```

## Doppelte Tests aufräumen {id=doppelte-tests-aufraeumen typ=aendern sprache=robot}

In `shop.resource` gibt es jetzt das Keyword `Warenkorb Prüfen    ${seite}`.

**Aufgabe:** Ersetze in beiden Tests die drei Schritte durch einen Aufruf von `Warenkorb Prüfen`.

```robot start
*** Settings ***
Resource          shop.resource
Suite Setup       New Browser    chromium
Suite Teardown    Close Browser
Test Teardown     Nach Dem Test
Test Tags         web

*** Test Cases ***
Warenkorb alt
    New Page    warenkorb.html
    Get Element Count    css=[data-testid="artikel"]    ==    3
    Get Text    css=[data-testid="summe"]    ==    55 EUR

Warenkorb neu
    New Page    warenkorb-neu.html
    Get Element Count    css=[data-testid="artikel"]    ==    3
    Get Text    css=[data-testid="summe"]    ==    55 EUR
```

```robot beilage shop.resource
*** Settings ***
Library    Uebungsbrowser    timeout=3s

*** Keywords ***
Anmelden Als
    [Arguments]    ${benutzer}    ${passwort}
    New Page    anmeldung.html
    Fill Text    css=[data-testid="benutzername"]    ${benutzer}
    Fill Text    css=[data-testid="passwort"]    ${passwort}
    Click    css=[data-testid="login-absenden"]
    Get Text    id=gruss    ==    Willkommen im Shop

Bestellungen Laden
    New Page    bestellungen.html
    Click    css=[data-testid="bestellungen-laden"]
    Wait For Elements State    css=.ladeanzeige    detached

Nach Dem Test
    Run Keyword If Test Failed    Take Screenshot
    Close Page

Warenkorb Prüfen
    [Arguments]    ${seite}
    New Page    ${seite}
    Get Element Count    css=[data-testid="artikel"]    ==    3
    Get Text    css=[data-testid="summe"]    ==    55 EUR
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
```robot beilage warenkorb-neu.html
<html><head><title>Shop - Warenkorb</title></head><body>
<h1>Dein Warenkorb</h1>
<table id="artikel">
  <tr class="zeile" data-testid="artikel"><td>Buch</td><td class="betrag">12 EUR</td></tr>
  <tr class="zeile" data-testid="artikel"><td>Stift</td><td class="betrag">3 EUR</td></tr>
  <tr class="zeile" data-testid="artikel"><td>Lampe</td><td class="betrag">40 EUR</td></tr>
</table>
<div class="total"><span>Gesamt</span> <b id="summe" data-testid="summe">55 EUR</b></div>
<button class="button" data-testid="kasse">Weiter zur Kasse</button>
</body></html>
```

```text tipp
`Warenkorb Prüfen    warenkorb.html` ersetzt `New Page` und die beiden Prüfungen.
```

```python check
rot = [(t["name"], t["message"]) for t in tests if t["status"] != "PASS"]
pruefe(len(tests) == 2 and not rot, f"Noch rot: {rot}")
faelle = code.split("*** Test Cases ***")[1]
pruefe(faelle.count("Warenkorb Prüfen") == 2, "Beide Tests rufen Warenkorb Prüfen auf.")
pruefe("Get Element Count" not in faelle, "Die doppelten Schritte sollen weg.")
```

```robot loesung
*** Settings ***
Resource          shop.resource
Suite Setup       New Browser    chromium
Suite Teardown    Close Browser
Test Teardown     Nach Dem Test
Test Tags         web

*** Test Cases ***
Warenkorb alt
    Warenkorb Prüfen    warenkorb.html

Warenkorb neu
    Warenkorb Prüfen    warenkorb-neu.html
```

```robot falsch
*** Settings ***
Resource          shop.resource
Suite Setup       New Browser    chromium
Suite Teardown    Close Browser
Test Teardown     Nach Dem Test
Test Tags         web

*** Test Cases ***
Warenkorb alt
    Warenkorb Prüfen    warenkorb.html

Warenkorb neu
    New Page    warenkorb-neu.html
    Get Element Count    css=[data-testid="artikel"]    ==    3
    Get Text    css=[data-testid="summe"]    ==    55 EUR
```

```markdown merksatz
Was in mehreren Tests gleich ist, gehört in ein Keyword. Die Tests sagen dann nur noch, was sie prüfen.
```

## Ein neuer Test {id=ein-neuer-test typ=schreiben sprache=robot}

**Aufgabe:** Ergänze den Test `Offene Bestellung` mit dem Tag `regression`: anmelden als `anna` mit `geheim`, Bestellungen laden, dann prüfen, dass der Eintrag `text=Bestellung 8` den Text `offen` enthält. Nutze die Keywords aus `shop.resource`.

```robot start-einstieg
*** Settings ***
Resource          shop.resource
Suite Setup       New Browser    chromium
Suite Teardown    Close Browser
Test Teardown     Nach Dem Test
Test Tags         web

*** Test Cases ***
Anmelden
    [Tags]    smoke
    Anmelden Als    anna    geheim

Bestellungen sehen
    Anmelden Als    anna    geheim
    Bestellungen Laden
    Get Element Count    css=.bestellung    ==    2
    Get Text    id=status    ==    2 Bestellungen geladen

Warenkorb
    [Tags]    smoke
    New Page    warenkorb.html
    Get Element Count    css=[data-testid="artikel"]    ==    3
    Get Text    css=[data-testid="summe"]    ==    55 EUR

Offene Bestellung
    [Tags]    ___
    Anmelden Als    anna    geheim
    Bestellungen Laden
    Get Text    text=Bestellung 8    ___    offen
```

```robot start
*** Settings ***
Resource          shop.resource
Suite Setup       New Browser    chromium
Suite Teardown    Close Browser
Test Teardown     Nach Dem Test
Test Tags         web

*** Test Cases ***
Anmelden
    [Tags]    smoke
    Anmelden Als    anna    geheim

Bestellungen sehen
    Anmelden Als    anna    geheim
    Bestellungen Laden
    Get Element Count    css=.bestellung    ==    2
    Get Text    id=status    ==    2 Bestellungen geladen

Warenkorb
    [Tags]    smoke
    New Page    warenkorb.html
    Get Element Count    css=[data-testid="artikel"]    ==    3
    Get Text    css=[data-testid="summe"]    ==    55 EUR

Offene Bestellung
    [Tags]    regression
    # anmelden, Bestellungen laden, prüfen: Bestellung 8 ist offen
```

```robot start-sicher
*** Settings ***
Resource          shop.resource
Suite Setup       New Browser    chromium
Suite Teardown    Close Browser
Test Teardown     Nach Dem Test
Test Tags         web

*** Test Cases ***
Anmelden
    [Tags]    smoke
    Anmelden Als    anna    geheim

Bestellungen sehen
    Anmelden Als    anna    geheim
    Bestellungen Laden
    Get Element Count    css=.bestellung    ==    2
    Get Text    id=status    ==    2 Bestellungen geladen

Warenkorb
    [Tags]    smoke
    New Page    warenkorb.html
    Get Element Count    css=[data-testid="artikel"]    ==    3
    Get Text    css=[data-testid="summe"]    ==    55 EUR
```

```robot beilage shop.resource
*** Settings ***
Library    Uebungsbrowser    timeout=3s

*** Keywords ***
Anmelden Als
    [Arguments]    ${benutzer}    ${passwort}
    New Page    anmeldung.html
    Fill Text    css=[data-testid="benutzername"]    ${benutzer}
    Fill Text    css=[data-testid="passwort"]    ${passwort}
    Click    css=[data-testid="login-absenden"]
    Get Text    id=gruss    ==    Willkommen im Shop

Bestellungen Laden
    New Page    bestellungen.html
    Click    css=[data-testid="bestellungen-laden"]
    Wait For Elements State    css=.ladeanzeige    detached

Nach Dem Test
    Run Keyword If Test Failed    Take Screenshot
    Close Page
```

```robot beilage anmeldung.html
<html><head><title>Shop - Anmeldung</title></head><body>
<h1>Anmelden</h1>
<form id="anmeldung">
  <label for="benutzer">Benutzer</label>
  <input id="benutzer" name="benutzer" data-testid="benutzername">
  <label for="passwort">Passwort</label>
  <input id="passwort" name="passwort" type="password" data-testid="passwort">
  <button type="submit" class="btn btn-primary" data-testid="login-absenden">Anmelden</button>
  <button type="button" class="btn">Passwort vergessen</button>
</form>
<p id="gruss" class="meldung" data-erscheint-nach="css=[data-testid=&quot;login-absenden&quot;]">Willkommen im Shop</p>
</body></html>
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

```text tipp
`Anmelden Als    anna    geheim` und `Bestellungen Laden` gibt es schon. Danach `Get Text    text=Bestellung 8    contains    offen`.
```

```text tipp
`[Tags]    regression` steht als erste Zeile im Test.
```

```python check
rot = [(t["name"], t["message"]) for t in tests if t["status"] != "PASS"]
pruefe(len(tests) == 4 and not rot, f"Noch rot: {rot}")
t = test("Offene Bestellung")
pruefe("regression" in t["tags"], "Gib dem Test den Tag regression.")
pruefe(benutzt(t, "Bestellungen Laden") and benutzt(t, "Get Text"), "Lade die Bestellungen und prüf den Text mit Get Text.")
pruefe(not fest_gewartet(), "Ohne Sleep: Bestellungen Laden wartet schon.")
pruefe(not ungeprueft(), f"Diese Tests prüfen nichts mehr: {ungeprueft()}. Lass die Prüfungen stehen (Should …, Get … mit ==, Wait For …).")
```

```robot loesung
*** Settings ***
Resource          shop.resource
Suite Setup       New Browser    chromium
Suite Teardown    Close Browser
Test Teardown     Nach Dem Test
Test Tags         web

*** Test Cases ***
Anmelden
    [Tags]    smoke
    Anmelden Als    anna    geheim

Bestellungen sehen
    Anmelden Als    anna    geheim
    Bestellungen Laden
    Get Element Count    css=.bestellung    ==    2
    Get Text    id=status    ==    2 Bestellungen geladen

Warenkorb
    [Tags]    smoke
    New Page    warenkorb.html
    Get Element Count    css=[data-testid="artikel"]    ==    3
    Get Text    css=[data-testid="summe"]    ==    55 EUR

Offene Bestellung
    [Tags]    regression
    Anmelden Als    anna    geheim
    Bestellungen Laden
    Get Text    text=Bestellung 8    contains    offen
```

```robot richtig
*** Settings ***
Resource          shop.resource
Suite Setup       New Browser    chromium
Suite Teardown    Close Browser
Test Teardown     Nach Dem Test
Test Tags         web

*** Test Cases ***
Anmelden
    [Tags]    smoke
    Anmelden Als    anna    geheim

Bestellungen sehen
    Anmelden Als    anna    geheim
    Bestellungen Laden
    Get Element Count    css=.bestellung    ==    2
    Get Text    id=status    ==    2 Bestellungen geladen

Warenkorb
    [Tags]    smoke
    New Page    warenkorb.html
    Get Element Count    css=[data-testid="artikel"]    ==    3
    Get Text    css=[data-testid="summe"]    ==    55 EUR

Offene Bestellung
    [Tags]    regression
    Anmelden Als    anna    geheim
    Bestellungen Laden
    Get Text    "Bestellung 8: offen"    ==    Bestellung 8: offen
```

```robot falsch
*** Settings ***
Resource          shop.resource
Suite Setup       New Browser    chromium
Suite Teardown    Close Browser
Test Teardown     Nach Dem Test
Test Tags         web

*** Test Cases ***
Anmelden
    [Tags]    smoke
    Anmelden Als    anna    geheim

Bestellungen sehen
    Anmelden Als    anna    geheim
    Bestellungen Laden
    Get Element Count    css=.bestellung    ==    2
    Get Text    id=status    ==    2 Bestellungen geladen

Warenkorb
    [Tags]    smoke
    New Page    warenkorb.html
    Get Element Count    css=[data-testid="artikel"]    ==    3
    Get Text    css=[data-testid="summe"]    ==    55 EUR

Offene Bestellung
    [Tags]    regression
    Anmelden Als    anna    geheim
    New Page    bestellungen.html
    Get Text    text=Bestellung 8    contains    offen
```

```robot falsch
*** Settings ***
Resource          shop.resource
Suite Setup       New Browser    chromium
Suite Teardown    Close Browser
Test Teardown     Nach Dem Test
Test Tags         web

*** Test Cases ***
Anmelden
    [Tags]    smoke
    Anmelden Als    anna    geheim

Bestellungen sehen
    Anmelden Als    anna    geheim
    Bestellungen Laden
    Get Element Count    css=.bestellung    ==    2
    Get Text    id=status    ==    2 Bestellungen geladen

Warenkorb
    [Tags]    smoke
    New Page    warenkorb.html
    Get Element Count    css=[data-testid="artikel"]    ==    3
    Get Text    css=[data-testid="summe"]    ==    55 EUR

Offene Bestellung
    [Tags]    regression
    Anmelden Als    anna    geheim
    Bestellungen Laden
    Get Text    text=Bestellung 8    contains    versendet
```

```markdown merksatz
Ein neuer Test besteht aus vorhandenen Keywords und einer neuen Prüfung. So bleibt die Suite kurz und einheitlich.
```

## Herausforderung: ein Keyword für beide Warenkörbe {id=herausforderung-keyword-warenkoerbe typ=schreiben sprache=robot datei=shop.resource niveau=sicher}

**Aufgabe:** Ergänze in `shop.resource` das Keyword `Warenkorb Prüfen` mit den Argumenten `${seite}`, `${anzahl}` und `${summe}`: Seite öffnen, Artikel zählen, Summe vergleichen. Es soll auf dem alten und dem neuen Warenkorb laufen.

```robot start
*** Settings ***
Library    Uebungsbrowser    timeout=3s

*** Keywords ***
Anmelden Als
    [Arguments]    ${benutzer}    ${passwort}
    New Page    anmeldung.html
    Fill Text    css=[data-testid="benutzername"]    ${benutzer}
    Fill Text    css=[data-testid="passwort"]    ${passwort}
    Click    css=[data-testid="login-absenden"]
    Get Text    id=gruss    ==    Willkommen im Shop

Bestellungen Laden
    New Page    bestellungen.html
    Click    css=[data-testid="bestellungen-laden"]
    Wait For Elements State    css=.ladeanzeige    detached

Nach Dem Test
    Run Keyword If Test Failed    Take Screenshot
    Close Page
```

```robot beilage tests.robot
*** Settings ***
Resource    shop.resource

*** Test Cases ***
Alter Korb
    Warenkorb Prüfen    warenkorb.html    3    55 EUR

Neuer Korb
    Warenkorb Prüfen    warenkorb-neu.html    3    55 EUR

Falsche Anzahl wird gemeldet
    Run Keyword And Expect Error    *should be*
    ...    Warenkorb Prüfen    warenkorb.html    2    55 EUR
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
```robot beilage warenkorb-neu.html
<html><head><title>Shop - Warenkorb</title></head><body>
<h1>Dein Warenkorb</h1>
<table id="artikel">
  <tr class="zeile" data-testid="artikel"><td>Buch</td><td class="betrag">12 EUR</td></tr>
  <tr class="zeile" data-testid="artikel"><td>Stift</td><td class="betrag">3 EUR</td></tr>
  <tr class="zeile" data-testid="artikel"><td>Lampe</td><td class="betrag">40 EUR</td></tr>
</table>
<div class="total"><span>Gesamt</span> <b id="summe" data-testid="summe">55 EUR</b></div>
<button class="button" data-testid="kasse">Weiter zur Kasse</button>
</body></html>
```

```text tipp
Auf beiden Seiten gibt es `data-testid="artikel"` und `data-testid="summe"`.
```

```python check
rot = [(t["name"], t["message"]) for t in tests if t["status"] != "PASS"]
pruefe(len(tests) == 3 and not rot, f"Noch rot: {rot}")
```

```robot loesung
*** Settings ***
Library    Uebungsbrowser    timeout=3s

*** Keywords ***
Anmelden Als
    [Arguments]    ${benutzer}    ${passwort}
    New Page    anmeldung.html
    Fill Text    css=[data-testid="benutzername"]    ${benutzer}
    Fill Text    css=[data-testid="passwort"]    ${passwort}
    Click    css=[data-testid="login-absenden"]
    Get Text    id=gruss    ==    Willkommen im Shop

Bestellungen Laden
    New Page    bestellungen.html
    Click    css=[data-testid="bestellungen-laden"]
    Wait For Elements State    css=.ladeanzeige    detached

Nach Dem Test
    Run Keyword If Test Failed    Take Screenshot
    Close Page

Warenkorb Prüfen
    [Arguments]    ${seite}    ${anzahl}    ${summe}
    New Page    ${seite}
    Get Element Count    css=[data-testid="artikel"]    ==    ${anzahl}
    Get Text    css=[data-testid="summe"]    ==    ${summe}
```

```robot richtig
*** Settings ***
Library    Uebungsbrowser    timeout=3s

*** Keywords ***
Anmelden Als
    [Arguments]    ${benutzer}    ${passwort}
    New Page    anmeldung.html
    Fill Text    css=[data-testid="benutzername"]    ${benutzer}
    Fill Text    css=[data-testid="passwort"]    ${passwort}
    Click    css=[data-testid="login-absenden"]
    Get Text    id=gruss    ==    Willkommen im Shop

Bestellungen Laden
    New Page    bestellungen.html
    Click    css=[data-testid="bestellungen-laden"]
    Wait For Elements State    css=.ladeanzeige    detached

Nach Dem Test
    Run Keyword If Test Failed    Take Screenshot
    Close Page

Warenkorb Prüfen
    [Arguments]    ${seite}    ${anzahl}    ${summe}
    New Page    ${seite}
    Get Element Count    css=[data-testid="artikel"]    ==    ${anzahl}
    Get Text    id=summe    ==    ${summe}
```

```robot falsch
*** Settings ***
Library    Uebungsbrowser    timeout=3s

*** Keywords ***
Anmelden Als
    [Arguments]    ${benutzer}    ${passwort}
    New Page    anmeldung.html
    Fill Text    css=[data-testid="benutzername"]    ${benutzer}
    Fill Text    css=[data-testid="passwort"]    ${passwort}
    Click    css=[data-testid="login-absenden"]
    Get Text    id=gruss    ==    Willkommen im Shop

Bestellungen Laden
    New Page    bestellungen.html
    Click    css=[data-testid="bestellungen-laden"]
    Wait For Elements State    css=.ladeanzeige    detached

Nach Dem Test
    Run Keyword If Test Failed    Take Screenshot
    Close Page

Warenkorb Prüfen
    [Arguments]    ${seite}    ${anzahl}    ${summe}
    New Page    ${seite}
    Get Element Count    css=.artikel    ==    ${anzahl}
    Get Text    css=[data-testid="summe"]    ==    ${summe}
```

```robot falsch
*** Settings ***
Library    Uebungsbrowser    timeout=3s

*** Keywords ***
Anmelden Als
    [Arguments]    ${benutzer}    ${passwort}
    New Page    anmeldung.html
    Fill Text    css=[data-testid="benutzername"]    ${benutzer}
    Fill Text    css=[data-testid="passwort"]    ${passwort}
    Click    css=[data-testid="login-absenden"]
    Get Text    id=gruss    ==    Willkommen im Shop

Bestellungen Laden
    New Page    bestellungen.html
    Click    css=[data-testid="bestellungen-laden"]
    Wait For Elements State    css=.ladeanzeige    detached

Nach Dem Test
    Run Keyword If Test Failed    Take Screenshot
    Close Page

Warenkorb Prüfen
    [Arguments]    ${seite}    ${anzahl}    ${summe}
    New Page    ${seite}
    Get Element Count    css=[data-testid="artikel"]    ==    3
    Get Text    css=[data-testid="summe"]    ==    ${summe}
```

```markdown merksatz
Ein Keyword mit Argumenten und stabilen Selektoren prüft viele Seiten. Das ist das Handwerkszeug für Etappe 4.
```

## Wiederholung {typ=karten}

```robot karte
*** Settings ***
Test Teardown    Log To Console    Seite zu

*** Test Cases ***
T
    Log To Console    Test läuft
```

```robot karte
*** Test Cases ***
T
    [Tags]    smoke    web
    Log To Console    ${TEST TAGS}
```
