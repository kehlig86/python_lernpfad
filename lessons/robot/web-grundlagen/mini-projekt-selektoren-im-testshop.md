---
titel: "Mini-Projekt: Selektoren im Testshop"
art: projekt
dauer_min: 35
version: 1
fuehrt_ein: []
ziele:
  - Eine fremde Web-Testsuite lesen und sagen, welcher Test warum rot wird
  - Brüchige Selektoren durch stabile ersetzen, damit die Suite ein neues Layout übersteht
  - Die Suite um einen eigenen Web-Test erweitern
---

## Eine fremde Web-Suite {id=eine-fremde-web-suite typ=info niveau=einstieg}

Ein Kollege hat für den Testshop eine kleine Suite angefangen. Sie läuft gegen die Übungsseiten `anmeldung.html` und `warenkorb.html`. Jetzt übernimmst du sie. So gehst du vor:

1. **Jeden Test einmal lesen:** Welche Seite öffnet er, was tut er, was prüft er?
2. **Jeden Selektor ansehen:** Trifft er genau ein Element? Übersteht er einen Umbau der Seite?
3. **Erst dann ändern** und nach jeder Änderung laufen lassen.

## Die Suite lesen {id=die-suite-lesen typ=info}

```robot
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Titel der Anmeldung
    New Page    anmeldung.html
    Get Title    ==    Shop - Anmeldung

Anmelden als anna
    New Page    anmeldung.html
    Fill Text    css=input    anna
    Fill Text    id=passwort    geheim
    Click    css=.btn-primary
    Get Text    id=gruss    ==    Willkommen im Shop

Drei Artikel im Warenkorb
    New Page    warenkorb.html
    Get Element Count    css=li    ==    3

Summe im Warenkorb
    New Page    warenkorb.html
    Get Text    css=strong    ==    55 EUR
```

| Test | Was er prüft |
| --- | --- |
| `Titel der Anmeldung` | den Titel der Seite |
| `Anmelden als anna` | Anmelden und den Gruß danach |
| `Drei Artikel im Warenkorb` | die Zahl der Artikel |
| `Summe im Warenkorb` | die Summe |

```markdown hintergrund
Brüchig sind Selektoren, die am Aufbau der Seite hängen statt an einem Merkmal fürs Testen: `css=input` (jedes Eingabefeld), `css=li` (jeder Listeneintrag), `css=strong` (jeder fette Text). Solange die Seite gerade so aussieht, sind sie grün. Beim nächsten Umbau brechen sie, oder sie treffen plötzlich zwei Elemente.
```

## Welcher Test wird rot? {id=welcher-test-wird-rot typ=frage}

Die Suite läuft gegen `anmeldung.html` und `warenkorb.html` wie in den Lektionen dieses Blocks. Welcher Test wird rot?

```text wahl-richtig
`Anmelden als anna`: `css=input` trifft zwei Felder, im strikten Modus scheitert `Fill Text`.
```

```text wahl
`Drei Artikel im Warenkorb`: `css=li` ist zu ungenau.
---
Auf `warenkorb.html` gibt es genau drei `<li>`. Der Test ist grün, aber brüchig: Kommt eine Navigation mit Listeneinträgen dazu, zählt er falsch.
```

```text wahl
`Summe im Warenkorb`: `css=strong` findet die Summe nicht.
---
Die Summe steht in `<strong id="summe">`, dem einzigen fetten Element der Seite. Der Test ist grün, aber brüchig.
```

```markdown erklaerung
Rot wird nur `Anmelden als anna`: Auf der Anmeldeseite gibt es zwei Eingabefelder. Die anderen Selektoren treffen heute zufällig genau richtig.
```

## Fehler finden: das Benutzerfeld {id=fehler-finden-benutzerfeld typ=bug sprache=robot}

**Aufgabe:** Führe die Suite aus und lies die Meldung des roten Tests. Ersetze `css=input` durch einen Selektor, der genau das Benutzerfeld trifft. Alle vier Tests sollen grün sein.

```robot start
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Titel der Anmeldung
    New Page    anmeldung.html
    Get Title    ==    Shop - Anmeldung

Anmelden als anna
    New Page    anmeldung.html
    Fill Text    css=input    anna
    Fill Text    id=passwort    geheim
    Click    css=.btn-primary
    Get Text    id=gruss    ==    Willkommen im Shop

Drei Artikel im Warenkorb
    New Page    warenkorb.html
    Get Element Count    css=li    ==    3

Summe im Warenkorb
    New Page    warenkorb.html
    Get Text    css=strong    ==    55 EUR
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
Im HTML von `anmeldung.html` hat das Benutzerfeld `id="benutzer"` und `data-testid="benutzername"`.
```

```python check
pruefe(len(tests) == 4, f"Lass alle vier Tests stehen. Gefunden: {namen()}")
pruefe(not rote(), f"Noch rot: {rote()}")
pruefe("css=input" not in code, "css=input trifft zwei Felder. Nimm ein Merkmal, das nur das Benutzerfeld hat.")
pruefe(not ungeprueft(), f"Diese Tests prüfen nichts mehr: {ungeprueft()}. Lass die Prüfungen stehen.")
```

```robot loesung
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Titel der Anmeldung
    New Page    anmeldung.html
    Get Title    ==    Shop - Anmeldung

Anmelden als anna
    New Page    anmeldung.html
    Fill Text    css=[data-testid="benutzername"]    anna
    Fill Text    id=passwort    geheim
    Click    css=.btn-primary
    Get Text    id=gruss    ==    Willkommen im Shop

Drei Artikel im Warenkorb
    New Page    warenkorb.html
    Get Element Count    css=li    ==    3

Summe im Warenkorb
    New Page    warenkorb.html
    Get Text    css=strong    ==    55 EUR
```

```robot richtig
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Titel der Anmeldung
    New Page    anmeldung.html
    Get Title    ==    Shop - Anmeldung

Anmelden als anna
    New Page    anmeldung.html
    Fill Text    id=benutzer    anna
    Fill Text    id=passwort    geheim
    Click    css=.btn-primary
    Get Text    id=gruss    ==    Willkommen im Shop

Drei Artikel im Warenkorb
    New Page    warenkorb.html
    Get Element Count    css=li    ==    3

Summe im Warenkorb
    New Page    warenkorb.html
    Get Text    css=strong    ==    55 EUR
```

```robot falsch
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Titel der Anmeldung
    New Page    anmeldung.html
    Get Title    ==    Shop - Anmeldung

Anmelden als anna
    New Page    anmeldung.html
    Fill Text    css=input[name]    anna
    Fill Text    id=passwort    geheim
    Click    css=.btn-primary
    Get Text    id=gruss    ==    Willkommen im Shop

Drei Artikel im Warenkorb
    New Page    warenkorb.html
    Get Element Count    css=li    ==    3

Summe im Warenkorb
    New Page    warenkorb.html
    Get Text    css=strong    ==    55 EUR
```

```robot falsch
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Titel der Anmeldung
    New Page    anmeldung.html
    Get Title    ==    Shop - Anmeldung

Anmelden als anna
    New Page    anmeldung.html
    Fill Text    css=[data-testid="benutzername"]    anna
    Fill Text    id=passwort    geheim
    Click    css=.btn-primary

Drei Artikel im Warenkorb
    New Page    warenkorb.html
    Get Element Count    css=li    ==    3

Summe im Warenkorb
    New Page    warenkorb.html
    Get Text    css=strong    ==    55 EUR
```

```markdown merksatz
Erst die Meldung lesen, dann den Selektor im HTML prüfen: `strict mode violation` heißt, er trifft mehr als ein Element.
```

## Das neue Layout {id=das-neue-layout typ=aendern sprache=robot}

Der Warenkorb bekommt ein neues Layout: `warenkorb-neu.html` zeigt die Artikel als Tabelle. Die Suite läuft schon dagegen, zwei Tests sind rot.

**Aufgabe:** Ersetze `css=li` und `css=strong` durch Selektoren mit `data-testid`. Dann sind alle Tests grün, auf der alten wie auf der neuen Seite.

```robot start
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Titel der Anmeldung
    New Page    anmeldung.html
    Get Title    ==    Shop - Anmeldung

Anmelden als anna
    New Page    anmeldung.html
    Fill Text    css=[data-testid="benutzername"]    anna
    Fill Text    id=passwort    geheim
    Click    css=.btn-primary
    Get Text    id=gruss    ==    Willkommen im Shop

Drei Artikel im Warenkorb
    New Page    warenkorb-neu.html
    Get Element Count    css=li    ==    3

Summe im Warenkorb
    New Page    warenkorb-neu.html
    Get Text    css=strong    ==    55 EUR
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
Vergleich die Seiten: Die Artikel haben auf beiden `data-testid="artikel"`, die Summe `data-testid="summe"`.
```

```text tipp
`Get Element Count    css=[data-testid="artikel"]    ==    3` und `Get Text    css=[data-testid="summe"]    ==    55 EUR`.
```

```python check
pruefe(len(tests) == 4, f"Lass alle vier Tests stehen. Gefunden: {namen()}")
pruefe(not rote(), f"Noch rot: {rote()}")
pruefe("css=li" not in code and "css=strong" not in code, "Ersetze css=li und css=strong durch Selektoren mit data-testid.")
pruefe(code.count("data-testid") >= 3, "Nimm für die Artikel und die Summe Selektoren mit data-testid: Die übersteht auch das nächste Layout.")
pruefe(not ungeprueft(), f"Diese Tests prüfen nichts mehr: {ungeprueft()}. Lass die Prüfungen stehen.")
```

```robot loesung
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Titel der Anmeldung
    New Page    anmeldung.html
    Get Title    ==    Shop - Anmeldung

Anmelden als anna
    New Page    anmeldung.html
    Fill Text    css=[data-testid="benutzername"]    anna
    Fill Text    id=passwort    geheim
    Click    css=.btn-primary
    Get Text    id=gruss    ==    Willkommen im Shop

Drei Artikel im Warenkorb
    New Page    warenkorb-neu.html
    Get Element Count    css=[data-testid="artikel"]    ==    3

Summe im Warenkorb
    New Page    warenkorb-neu.html
    Get Text    css=[data-testid="summe"]    ==    55 EUR
```

```robot richtig
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Titel der Anmeldung
    New Page    anmeldung.html
    Get Title    ==    Shop - Anmeldung

Anmelden als anna
    New Page    anmeldung.html
    Fill Text    css=[data-testid="benutzername"]    anna
    Fill Text    id=passwort    geheim
    Click    css=.btn-primary
    Get Text    id=gruss    ==    Willkommen im Shop

Drei Artikel im Warenkorb
    New Page    warenkorb-neu.html
    Get Element Count    css=[data-testid=artikel]    ==    3

Summe im Warenkorb
    New Page    warenkorb-neu.html
    Get Text    [data-testid=summe]    ==    55 EUR
```

```robot falsch
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Titel der Anmeldung
    New Page    anmeldung.html
    Get Title    ==    Shop - Anmeldung

Anmelden als anna
    New Page    anmeldung.html
    Fill Text    css=[data-testid="benutzername"]    anna
    Fill Text    id=passwort    geheim
    Click    css=.btn-primary
    Get Text    id=gruss    ==    Willkommen im Shop

Drei Artikel im Warenkorb
    New Page    warenkorb-neu.html
    Get Element Count    css=tr    ==    3

Summe im Warenkorb
    New Page    warenkorb-neu.html
    Get Text    css=b    ==    55 EUR
```

```robot falsch
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Titel der Anmeldung
    New Page    anmeldung.html
    Get Title    ==    Shop - Anmeldung

Anmelden als anna
    New Page    anmeldung.html
    Fill Text    css=[data-testid="benutzername"]    anna
    Fill Text    id=passwort    geheim
    Click    css=.btn-primary
    Get Text    id=gruss    ==    Willkommen im Shop

Drei Artikel im Warenkorb
    New Page    warenkorb-neu.html
    Get Element Count    css=[data-testid="artikel"]    ==    3

Summe im Warenkorb
    New Page    warenkorb-neu.html
    Get Text    css=strong    ==    55 EUR
```

```markdown merksatz
Ein Selektor mit `data-testid` übersteht ein neues Layout. Selektoren für Tags wie `li` oder `strong` brechen beim ersten Umbau.
```

## Ein Test mehr {id=ein-test-mehr typ=schreiben sprache=robot}

**Aufgabe:** Ergänze die Suite um den Test `Zur Kasse`: Er öffnet `warenkorb.html`, prüft mit `Get Text`, dass der Knopf `data-testid="kasse"` den Text `Zur Kasse` hat, und klickt ihn an.

```robot start-einstieg
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Titel der Anmeldung
    New Page    anmeldung.html
    Get Title    ==    Shop - Anmeldung

Anmelden als anna
    New Page    anmeldung.html
    Fill Text    css=[data-testid="benutzername"]    anna
    Fill Text    id=passwort    geheim
    Click    css=.btn-primary
    Get Text    id=gruss    ==    Willkommen im Shop

Drei Artikel im Warenkorb
    New Page    warenkorb.html
    Get Element Count    css=[data-testid="artikel"]    ==    3

Summe im Warenkorb
    New Page    warenkorb.html
    Get Text    css=[data-testid="summe"]    ==    55 EUR

Zur Kasse
    New Page    warenkorb.html
    Get Text    css=[data-testid="___"]    ==    Zur Kasse
    ___    css=[data-testid="kasse"]
```

```robot start
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Titel der Anmeldung
    New Page    anmeldung.html
    Get Title    ==    Shop - Anmeldung

Anmelden als anna
    New Page    anmeldung.html
    Fill Text    css=[data-testid="benutzername"]    anna
    Fill Text    id=passwort    geheim
    Click    css=.btn-primary
    Get Text    id=gruss    ==    Willkommen im Shop

Drei Artikel im Warenkorb
    New Page    warenkorb.html
    Get Element Count    css=[data-testid="artikel"]    ==    3

Summe im Warenkorb
    New Page    warenkorb.html
    Get Text    css=[data-testid="summe"]    ==    55 EUR

Zur Kasse
    New Page    warenkorb.html
    # Text des Knopfs prüfen, dann klicken
```

```robot start-sicher
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Titel der Anmeldung
    New Page    anmeldung.html
    Get Title    ==    Shop - Anmeldung

Anmelden als anna
    New Page    anmeldung.html
    Fill Text    css=[data-testid="benutzername"]    anna
    Fill Text    id=passwort    geheim
    Click    css=.btn-primary
    Get Text    id=gruss    ==    Willkommen im Shop

Drei Artikel im Warenkorb
    New Page    warenkorb.html
    Get Element Count    css=[data-testid="artikel"]    ==    3

Summe im Warenkorb
    New Page    warenkorb.html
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
Erst prüfen, dann klicken: `Get Text    css=[data-testid="kasse"]    ==    Zur Kasse`, danach `Click    css=[data-testid="kasse"]`.
```

```python check
t = test("Zur Kasse")
pruefe(t is not None, f"Der Test soll „Zur Kasse“ heißen. Gefunden: {namen()}")
pruefe(not rote(), f"Noch rot: {rote()}")
pruefe(benutzt(t, "Get Text") and benutzt(t, "Click"), "Prüf den Text des Knopfs mit Get Text und klick ihn mit Click an.")
pruefe(len(tests) == 5, "Lass die vier Tests des Kollegen stehen und ergänze einen.")
pruefe(not ungeprueft(), f"Diese Tests prüfen nichts mehr: {ungeprueft()}. Lass die Prüfungen stehen.")
```

```robot loesung
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Titel der Anmeldung
    New Page    anmeldung.html
    Get Title    ==    Shop - Anmeldung

Anmelden als anna
    New Page    anmeldung.html
    Fill Text    css=[data-testid="benutzername"]    anna
    Fill Text    id=passwort    geheim
    Click    css=.btn-primary
    Get Text    id=gruss    ==    Willkommen im Shop

Drei Artikel im Warenkorb
    New Page    warenkorb.html
    Get Element Count    css=[data-testid="artikel"]    ==    3

Summe im Warenkorb
    New Page    warenkorb.html
    Get Text    css=[data-testid="summe"]    ==    55 EUR

Zur Kasse
    New Page    warenkorb.html
    Get Text    css=[data-testid="kasse"]    ==    Zur Kasse
    Click    css=[data-testid="kasse"]
```

```robot richtig
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Titel der Anmeldung
    New Page    anmeldung.html
    Get Title    ==    Shop - Anmeldung

Anmelden als anna
    New Page    anmeldung.html
    Fill Text    css=[data-testid="benutzername"]    anna
    Fill Text    id=passwort    geheim
    Click    css=.btn-primary
    Get Text    id=gruss    ==    Willkommen im Shop

Drei Artikel im Warenkorb
    New Page    warenkorb.html
    Get Element Count    css=[data-testid="artikel"]    ==    3

Summe im Warenkorb
    New Page    warenkorb.html
    Get Text    css=[data-testid="summe"]    ==    55 EUR

Zur Kasse
    New Page    warenkorb.html
    Get Text    css=[data-testid=kasse]    contains    Kasse
    Click    "Zur Kasse"
```

```robot falsch
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Titel der Anmeldung
    New Page    anmeldung.html
    Get Title    ==    Shop - Anmeldung

Anmelden als anna
    New Page    anmeldung.html
    Fill Text    css=[data-testid="benutzername"]    anna
    Fill Text    id=passwort    geheim
    Click    css=.btn-primary
    Get Text    id=gruss    ==    Willkommen im Shop

Drei Artikel im Warenkorb
    New Page    warenkorb.html
    Get Element Count    css=[data-testid="artikel"]    ==    3

Summe im Warenkorb
    New Page    warenkorb.html
    Get Text    css=[data-testid="summe"]    ==    55 EUR

Zur Kasse
    New Page    warenkorb.html
    Click    css=[data-testid="kasse"]
```

```robot falsch
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Titel der Anmeldung
    New Page    anmeldung.html
    Get Title    ==    Shop - Anmeldung

Anmelden als anna
    New Page    anmeldung.html
    Fill Text    css=[data-testid="benutzername"]    anna
    Fill Text    id=passwort    geheim
    Click    css=.btn-primary
    Get Text    id=gruss    ==    Willkommen im Shop

Drei Artikel im Warenkorb
    New Page    warenkorb.html
    Get Element Count    css=[data-testid="artikel"]    ==    3

Summe im Warenkorb
    New Page    warenkorb.html
    Get Text    css=[data-testid="summe"]    ==    55 EUR

Zur Kasse
    New Page    warenkorb.html
    Get Text    css=.btn    ==    Zur Kasse
    Click    css=[data-testid="kasse"]
```

```markdown merksatz
Ein guter Web-Test handelt und prüft: Erst `Get Text` mit `==`, dann `Click`. Ein Test ohne Prüfung ist immer grün.
```

## Herausforderung: die neue Anmeldeseite {id=herausforderung-neue-anmeldeseite typ=schreiben sprache=robot niveau=sicher}

Auch die Anmeldeseite bekommt ein neues Layout: `anmeldung-neu.html`.

**Aufgabe:** Schreib den Test `Neue Anmeldung`: Seite öffnen, `anna` und `geheim` eintragen, anmelden und den Gruß `Willkommen im Shop` prüfen. Nimm für Felder und Knopf nur `data-testid`.

```robot start
*** Settings ***
Library    Uebungsbrowser    timeout=2s
```

```robot beilage anmeldung-neu.html
<html><head><title>Shop - Anmeldung</title></head><body>
<header><a href="#">Shop</a></header>
<h1>Willkommen zurück</h1>
<form id="login-form" class="form form--narrow">
  <p class="hinweis">Melde dich mit deinem Konto an.</p>
  <label for="user">E-Mail oder Benutzer</label>
  <input id="user" name="user" data-testid="benutzername">
  <label for="pw">Passwort</label>
  <input id="pw" name="pw" type="password" data-testid="passwort">
  <button type="button" class="link">Passwort vergessen?</button>
  <button type="submit" class="button button--main" data-testid="login-absenden">Einloggen</button>
</form>
<p id="gruss" class="toast" data-erscheint-nach="css=[data-testid=&quot;login-absenden&quot;]">Willkommen im Shop</p>
</body></html>
```

```text tipp
Die Merkmale sind dieselben wie auf der alten Seite: `benutzername`, `passwort` und `login-absenden`.
```

```python check
t = test("Neue Anmeldung")
pruefe(t is not None, f"Der Test soll „Neue Anmeldung“ heißen. Gefunden: {namen()}")
pruefe(t["status"] == "PASS", f"Der Test ist rot: {t['message']}")
pruefe(code.count("data-testid") >= 3, "Nimm für beide Felder und den Knopf data-testid.")
pruefe(benutzt(t, "Get Text"), "Prüf am Ende den Gruß mit Get Text.")
pruefe(not ungeprueft(), f"Diese Tests prüfen nichts mehr: {ungeprueft()}.")
```

```robot loesung
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Neue Anmeldung
    New Page    anmeldung-neu.html
    Fill Text    css=[data-testid="benutzername"]    anna
    Fill Text    css=[data-testid="passwort"]    geheim
    Click    css=[data-testid="login-absenden"]
    Get Text    id=gruss    ==    Willkommen im Shop
```

```robot richtig
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Neue Anmeldung
    New Page    anmeldung-neu.html
    Fill Text    [data-testid=benutzername]    anna
    Fill Text    [data-testid=passwort]    geheim
    Click    [data-testid=login-absenden]
    Get Text    id=gruss    contains    Willkommen
```

```robot falsch
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Neue Anmeldung
    New Page    anmeldung-neu.html
    Fill Text    id=user    anna
    Fill Text    id=pw    geheim
    Click    "Einloggen"
    Get Text    id=gruss    ==    Willkommen im Shop
```

```robot falsch
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Neue Anmeldung
    New Page    anmeldung-neu.html
    Fill Text    css=[data-testid="benutzername"]    anna
    Fill Text    css=[data-testid="passwort"]    geheim
    Click    css=[data-testid="login-absenden"]
```

```markdown merksatz
Gleiche `data-testid` auf alter und neuer Seite: Der Test ändert sich nur in der Adresse.
```

## Wiederholung {typ=karten}

```robot karte
*** Test Cases ***
T
    ${selektor}=    Set Variable    css=[data-testid="artikel"]
    Should Contain    ${selektor}    data-testid
    Log To Console    stabil
```

```robot karte
*** Test Cases ***
T
    ${seiten}=    Create List    alt    neu
    ${n}=    Get Length    ${seiten}
    Log To Console    ${n} Fassungen
```
