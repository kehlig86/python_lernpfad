---
id: s2-b06-l03
titel: Stabile Selektoren – Elemente sicher finden
stufe: 2
block: 6
block_titel: Web-Tests verstehen
nummer: 3
dauer_min: 40
version: 2
fuehrt_ein: [rf-selektoren]
braucht: [print, strings, kommentare, variablen, zahlen, rechnen, bool, type, typumwandlung, objekte, methoden, f-strings, listen, index, len, in, listen-aendern, slicing, dict, get, tupel, sets, verschachtelt, vergleiche, bool-logik, if, einrueckung, for, range, while, schleifen-steuerung, zaehlmuster, assert, comprehensions, funktionen, return, parameter, scope, module, eigene-module, exceptions, raise, dateien, with, dateien-schreiben, json, klassen, self, zustand, klassen-design, debugging, venv, pip, rf-testfall, rf-libraries, rf-ausfuehren, rf-log, rf-variablen, rf-listen-dicts, rf-gueltigkeit, rf-umgebungen, rf-keywords, rf-argumente, rf-resources, rf-projekt, rf-kontrollfluss, rf-setup, rf-tags, rf-daten, rf-python-library, rf-library-meldungen, rf-library-klasse, rf-browser, rf-devtools]
ziele:
  - Selektoren mit css=, id=, Text und xpath= schreiben und mit >> eingrenzen
  - Stabile von fragilen Selektoren unterscheiden
  - Selektoren wählen, die einen Umbau der Seite überstehen
---

## Selektoren in der Browser Library {id=selektoren-in-der-browser-library typ=info}

Die Browser Library versteht mehrere Arten von Selektoren. Die Art steht vorne, getrennt durch `=`:

| Art | Beispiel | Bemerkung |
| --- | --- | --- |
| `css` | `css=[data-testid="login-absenden"]` | Standard: Ohne Präfix gilt CSS |
| `id` | `id=passwort` | kurz und stabil, wenn es ids gibt |
| Text | `"Passwort vergessen"` | in Anführungszeichen: genau dieser Text |
| Text | `text=vergessen` | ohne Anführungszeichen: enthält, ohne Groß- und Kleinschreibung |
| `xpath` | `xpath=//button[@type="button"]` | beginnt mit `//`, auch ohne Präfix |

Mit `>>` grenzt du ein: `id=anmeldung >> "Anmelden"` sucht den Text nur im Formular `anmeldung`, nicht in der Überschrift.

Die wichtigsten CSS-Bausteine: `button` (Tag), `#summe` (id), `.btn` (Klasse), `[name="passwort"]` (Attribut), `form button` (Knopf irgendwo im Formular), `form > button` (direkt darin). In XPath heißen sie `//button`, `//*[@id="summe"]`, `//input[@name="passwort"]`.

Bewährt hat sich diese Reihenfolge: **`data-testid`, `id` oder `name`, sichtbarer Text, zuletzt CSS mit Struktur.** Fragil sind Positionen (`nth-child`), lange Pfade (`/html/body/div[3]/…`) und Klassen, die nur dem Aussehen dienen.

In den Schritten „Selektor finden“ zeigt die App manchmal zwei Fassungen einer Seite: vor und nach einem Update. Ein guter Selektor trifft auf beiden.

```markdown hintergrund
`#` beginnt in Robot Framework einen Kommentar, wenn es am Anfang eines Werts steht. Der CSS-Selektor `#summe` muss darum als `css=#summe` oder `\#summe` geschrieben werden, oder du nimmst gleich `id=summe`.

Der Übungsbrowser der App kennt kein XPath; in den Schritten „Selektor finden“ und mit der echten Browser Library geht es. Texte ändern sich bei Übersetzungen und Umformulierungen: Für Tests in mehreren Sprachen sind sie keine gute Wahl.

Die Browser Library und Playwright nennen als erste Wahl `role=`: die Rolle eines Elements und sein sichtbarer Name, etwa `role=button[name="Anmelden"]`. So sieht auch ein Screenreader die Seite. Der Kurs übt `data-testid`, weil es nur für Tests da ist und sich weder mit Texten noch mit dem Layout ändert; der Übungsbrowser kennt `role=` nicht. Fehlt einer Seite `data-testid`, ist `role=` mit Name der nächste Griff.
```

## Ein verschwundener Selektor {id=ein-verschwundener-selektor typ=frage}

Was passiert bei diesem Schritt?

```robot
    Get Text    #summe    ==    55 EUR
```

```text wahl-richtig
Ab `#summe` ist alles Kommentar. `Get Text` bekommt gar keinen Selektor und scheitert, weil ein Argument fehlt.
```

```text wahl
Der Text von `id=summe` wird mit `55 EUR` verglichen.
---
So wäre es mit `css=#summe` oder `id=summe`. Am Anfang eines Werts beginnt `#` einen Kommentar.
```

```text wahl
Die Browser Library meldet, dass es kein Element `#summe` gibt.
---
Sie bekommt den Selektor gar nicht zu sehen. Robot Framework hat ihn schon als Kommentar entfernt.
```

```markdown erklaerung
Robot Framework liest `#` am Anfang eines Werts als Kommentar, egal was folgt. `css=#summe` beginnt mit `c` und bleibt erhalten.
```

## Der Knopf nach dem Update {id=der-knopf-nach-dem-update typ=selektor}

Das Design der Anmeldeseite wurde erneuert: neue Klassen, neuer Text, ein Hinweis mehr.

**Aufgabe:** Finde einen Selektor für den Knopf zum Anmelden, der auf beiden Fassungen trifft.

```html seite
<h1>Anmelden</h1>
<form id="anmeldung">
  <input id="benutzer" data-testid="benutzername">
  <input id="passwort" type="password" data-testid="passwort">
  <button type="submit" class="btn btn-primary" data-testid="login-absenden" data-ziel>Anmelden</button>
  <button type="button" class="btn">Passwort vergessen</button>
</form>
```

```html seite-neu
<header><a href="#">Shop</a></header>
<h1>Willkommen zurück</h1>
<form id="login-form" class="form form--narrow">
  <p class="hinweis">Melde dich mit deinem Konto an.</p>
  <input id="user" data-testid="benutzername">
  <input id="pw" type="password" data-testid="passwort">
  <button type="button" class="link">Passwort vergessen?</button>
  <button type="submit" class="button button--main" data-testid="login-absenden" data-ziel>Einloggen</button>
</form>
```

```text tipp
Was hat sich nicht geändert? Vergleich die Attribute des Knopfs in beiden Fassungen.
```

```text loesung
css=[data-testid="login-absenden"]
```

```text richtig
[data-testid=login-absenden]
```

```text richtig
button[type="submit"]
```

```text falsch
css=.btn-primary
```

```text falsch
"Anmelden"
```

```text falsch
css=form > button:first-of-type
```

```text falsch
id=anmeldung >> css=button
```

```markdown merksatz
Text, Klassen und Positionen ändern sich beim Umbau. `data-testid` bleibt, weil es nur für Tests da ist.
```

## Die Summe nach dem Update {id=die-summe-nach-dem-update typ=selektor niveau=basis,sicher}

**Aufgabe:** Finde einen Selektor für die Summe, der vor und nach dem Update trifft.

```html seite
<h1>Warenkorb</h1>
<ul><li>Buch 12 EUR</li><li>Stift 3 EUR</li><li>Lampe 40 EUR</li></ul>
<p>Summe: <strong id="summe" data-ziel>55 EUR</strong></p>
<p><strong>Versand kostenlos</strong></p>
```

```html seite-neu
<h1>Dein Warenkorb</h1>
<table><tr><td>Buch</td><td>12 EUR</td></tr><tr><td>Stift</td><td>3 EUR</td></tr><tr><td>Lampe</td><td>40 EUR</td></tr></table>
<div class="total"><span>Gesamt</span> <b id="summe" data-ziel>55 EUR</b></div>
<p class="hinweis">Versand kostenlos</p>
```

```text tipp
Aus `<strong>` wurde `<b>`, aus dem Absatz ein `<div>`. Was blieb?
```

```text loesung
id=summe
```

```text richtig
css=#summe
```

```text richtig
//*[@id="summe"]
```

```text falsch
css=strong
```

```text falsch
css=p > strong
```

```text falsch
css=strong:first-of-type
```

```markdown merksatz
Eine `id` übersteht meist einen Umbau. Tags und Struktur (`p > strong`) ändern sich mit dem Layout.
```

## Ein Feld per XPath {id=ein-feld-per-xpath typ=selektor}

Manche Teams schreiben Selektoren als **XPath**. Ein Attribut prüfst du dort mit `@`: `//input[@name="benutzer"]` ist ein `<input>` mit `name="benutzer"`, irgendwo auf der Seite.

**Aufgabe:** Finde das Passwortfeld mit einem XPath-Ausdruck, beginnend mit `//`.

```html seite
<h1>Anmelden</h1>
<form id="anmeldung">
  <input id="benutzer" name="benutzer">
  <input id="passwort" name="passwort" type="password" data-ziel>
  <button type="submit" class="btn btn-primary">Anmelden</button>
  <button type="button" class="btn">Passwort vergessen</button>
</form>
```

```text tipp
`//input[@type="password"]` oder `//input[@name="passwort"]`.
```

```text loesung
xpath=//input[@type="password"]
```

```text richtig
//input[@name="passwort"]
```

```text richtig
//*[@id="passwort"]
```

```text falsch
//input
```

```text falsch
//input[@name="Passwort"]
```

```text falsch
xpath=/html/body/form/input
```

```markdown merksatz
XPath: `//tag[@attribut="wert"]`. Wie bei CSS gilt: ein stabiles Attribut statt eines langen Pfads.
```

## Was übersteht den Umbau? {id=was-uebersteht-den-umbau typ=frage niveau=einstieg,basis}

Das Entwicklungsteam kündigt ein neues Design an: neue Farben und Klassen, Knöpfe in anderer Reihenfolge. Welcher Selektor trifft danach am ehesten noch den Knopf „Zur Kasse“?

```text wahl-richtig
`css=[data-testid="kasse"]`
```

```text wahl
`css=.btn-primary`
---
Klassen wie `btn-primary` gehören zum Design. Mit dem neuen Design heißen sie anders.
```

```text wahl
`css=button:nth-child(2)`
---
Die Reihenfolge ändert sich. Dann trifft `nth-child(2)` einen anderen Knopf, und der Test klickt das Falsche.
```

```markdown erklaerung
`data-testid` hängt nicht am Design. Darum bleibt es beim Umbau, solange niemand es mit Absicht entfernt.
```

## Fehler finden: der Kommentar im Selektor {id=fehler-finden-kommentar-im-selektor typ=bug sprache=robot}

Der Test meldet, dass `Get Text` ein Argument fehlt.

**Aufgabe:** Mach den Test grün. Die Prüfung der Summe bleibt.

```robot start
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Summe prüfen
    New Page    warenkorb.html
    Get Text    #summe    ==    55 EUR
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
Was macht `#` am Anfang eines Werts in Robot Framework?
```

```python check
rot = [(t["name"], t["message"]) for t in tests if t["status"] != "PASS"]
pruefe(len(tests) == 1 and not rot, f"Noch rot: {rot}")
pruefe("55 EUR" in code, "Die Prüfung der Summe bleibt.")
```

```robot loesung
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Summe prüfen
    New Page    warenkorb.html
    Get Text    id=summe    ==    55 EUR
```

```robot richtig
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Summe prüfen
    New Page    warenkorb.html
    Get Text    css=#summe    ==    55 EUR
```

```robot richtig
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Summe prüfen
    New Page    warenkorb.html
    Get Text    \#summe    ==    55 EUR
```

```robot falsch
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Summe prüfen
    New Page    warenkorb.html
    Get Text    summe    ==    55 EUR
```

```markdown merksatz
`#summe` allein ist in Robot Framework ein Kommentar. Schreib `id=summe` oder `css=#summe`.
```

## Ein Test für beide Fassungen {id=ein-test-fuer-beide-fassungen typ=schreiben sprache=robot}

Die neue Anmeldeseite `anmeldung-neu.html` kommt nächste Woche. Bis dahin soll derselbe Test auf beiden Seiten laufen.

**Aufgabe:** Schreib das Keyword `Anmelden Auf` mit dem Argument `${seite}`: Seite öffnen, `anna` und `geheim` eintragen, auf den Knopf zum Anmelden klicken, den Gruß `Willkommen im Shop` in `id=gruss` prüfen. Nimm nur Selektoren, die auf **beiden** Seiten passen.

```robot start-einstieg
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Alte Seite
    Anmelden Auf    anmeldung.html

Neue Seite
    Anmelden Auf    anmeldung-neu.html

*** Keywords ***
Anmelden Auf
    [Arguments]    ${seite}
    New Page    ${seite}
    Fill Text    css=[data-testid="benutzername"]    anna
    Fill Text    css=[data-testid="___"]    geheim
    Click    css=[data-testid="___"]
    Get Text    id=gruss    ==    Willkommen im Shop
```

```robot start
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Alte Seite
    Anmelden Auf    anmeldung.html

Neue Seite
    Anmelden Auf    anmeldung-neu.html

*** Keywords ***
Anmelden Auf
    [Arguments]    ${seite}
    New Page    ${seite}
    # Benutzer anna, Passwort geheim, Knopf klicken, Gruß prüfen: nur Selektoren, die es auf beiden Seiten gibt
```

```robot start-sicher
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Alte Seite
    Anmelden Auf    anmeldung.html

Neue Seite
    Anmelden Auf    anmeldung-neu.html

*** Keywords ***
# Anmelden Auf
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
Vergleich die beiden Seiten: ids, Texte und Klassen ändern sich, die `data-testid` bleiben.
```

```text tipp
`Fill Text    css=[data-testid="benutzername"]    anna`, genauso für `passwort`, dann `Click    css=[data-testid="login-absenden"]`.
```

```python check
rot = [(t["name"], t["message"]) for t in tests if t["status"] != "PASS"]
pruefe(len(tests) == 2 and not rot, f"Noch rot: {rot}")
pruefe(benutzt(test("Neue Seite"), "Get Text"), "Prüf am Ende den Gruß mit Get Text.")
```

```robot loesung
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Alte Seite
    Anmelden Auf    anmeldung.html

Neue Seite
    Anmelden Auf    anmeldung-neu.html

*** Keywords ***
Anmelden Auf
    [Arguments]    ${seite}
    New Page    ${seite}
    Fill Text    css=[data-testid="benutzername"]    anna
    Fill Text    css=[data-testid="passwort"]    geheim
    Click    css=[data-testid="login-absenden"]
    Get Text    id=gruss    ==    Willkommen im Shop
```

```robot richtig
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Alte Seite
    Anmelden Auf    anmeldung.html

Neue Seite
    Anmelden Auf    anmeldung-neu.html

*** Keywords ***
Anmelden Auf
    [Arguments]    ${seite}
    New Page    ${seite}
    Fill Text    [data-testid=benutzername]    anna
    Fill Text    css=[data-testid="passwort"]    geheim
    Click    css=button[type="submit"]
    Get Text    id=gruss    ==    Willkommen im Shop
```

```robot falsch
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Alte Seite
    Anmelden Auf    anmeldung.html

Neue Seite
    Anmelden Auf    anmeldung-neu.html

*** Keywords ***
Anmelden Auf
    [Arguments]    ${seite}
    New Page    ${seite}
    Fill Text    id=benutzer    anna
    Fill Text    css=[data-testid="passwort"]    geheim
    Click    css=[data-testid="login-absenden"]
    Get Text    id=gruss    ==    Willkommen im Shop
```

```robot falsch
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Alte Seite
    Anmelden Auf    anmeldung.html

Neue Seite
    Anmelden Auf    anmeldung-neu.html

*** Keywords ***
Anmelden Auf
    [Arguments]    ${seite}
    New Page    ${seite}
    Fill Text    css=[data-testid="benutzername"]    anna
    Fill Text    css=[data-testid="passwort"]    geheim
    Click    "Anmelden"
    Get Text    id=gruss    ==    Willkommen im Shop
```

```robot falsch
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Alte Seite
    Anmelden Auf    anmeldung.html

Neue Seite
    Anmelden Auf    anmeldung-neu.html

*** Keywords ***
Anmelden Auf
    [Arguments]    ${seite}
    New Page    ${seite}
    Fill Text    css=[data-testid="benutzername"]    anna
    Fill Text    css=[data-testid="passwort"]    geheim
    Click    css=[data-testid="login-absenden"]
```

```markdown merksatz
Ein Test, der den nächsten Umbau übersteht, nutzt Merkmale, die für Tests gedacht sind. Prüf ihn, wenn möglich, gegen alte und neue Fassung.
```

## Herausforderung: der neue Warenkorb {id=herausforderung-neuer-warenkorb typ=schreiben sprache=robot niveau=sicher}

Auch der Warenkorb bekommt ein neues Layout: `warenkorb-neu.html` zeigt die Artikel als Tabelle.

**Aufgabe:** Schreib das Keyword `Summe Sollte Sein` mit den Argumenten `${seite}` und `${summe}`. Es öffnet die Seite, prüft, dass es drei Artikel sind, und vergleicht die Summe. Beide Tests sollen grün werden.

```robot start
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Alter Warenkorb
    Summe Sollte Sein    warenkorb.html    55 EUR

Neuer Warenkorb
    Summe Sollte Sein    warenkorb-neu.html    55 EUR

*** Keywords ***
# Summe Sollte Sein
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
In der neuen Fassung gibt es keine Klasse `artikel` mehr, wohl aber `data-testid="artikel"`.
```

```python check
rot = [(t["name"], t["message"]) for t in tests if t["status"] != "PASS"]
pruefe(len(tests) == 2 and not rot, f"Noch rot: {rot}")
pruefe(benutzt(test("Neuer Warenkorb"), "Get Element Count"), "Zähl die Artikel mit Get Element Count.")
```

```robot loesung
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Alter Warenkorb
    Summe Sollte Sein    warenkorb.html    55 EUR

Neuer Warenkorb
    Summe Sollte Sein    warenkorb-neu.html    55 EUR

*** Keywords ***
Summe Sollte Sein
    [Arguments]    ${seite}    ${summe}
    New Page    ${seite}
    Get Element Count    css=[data-testid="artikel"]    ==    3
    Get Text    css=[data-testid="summe"]    ==    ${summe}
```

```robot richtig
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Alter Warenkorb
    Summe Sollte Sein    warenkorb.html    55 EUR

Neuer Warenkorb
    Summe Sollte Sein    warenkorb-neu.html    55 EUR

*** Keywords ***
Summe Sollte Sein
    [Arguments]    ${seite}    ${summe}
    New Page    ${seite}
    Get Element Count    css=[data-testid="artikel"]    ==    3
    Get Text    id=summe    ==    ${summe}
```

```robot falsch
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Alter Warenkorb
    Summe Sollte Sein    warenkorb.html    55 EUR

Neuer Warenkorb
    Summe Sollte Sein    warenkorb-neu.html    55 EUR

*** Keywords ***
Summe Sollte Sein
    [Arguments]    ${seite}    ${summe}
    New Page    ${seite}
    Get Element Count    css=.artikel    ==    3
    Get Text    css=[data-testid="summe"]    ==    ${summe}
```

```markdown merksatz
Ändert sich das Layout, zeigt ein Test mit stabilen Selektoren, ob sich auch der Inhalt geändert hat. Genau das soll er.
```

## Wiederholung {typ=karten}

```robot karte
*** Test Cases ***
T
    VAR    ${selektor}    css=#summe
    Log To Console    ${selektor}
```

```robot karte
*** Test Cases ***
T
    VAR    ${a}    id=summe
    VAR    ${b}    css=[data-testid="summe"]
    Log To Console    ${a} | ${b}
```

## Einstufung: die neue Anmeldeseite {id=einstufung-neue-anmeldeseite typ=bug sprache=robot zweck=einstufung}

**Aufgabe:** Auf `anmeldung-neu.html` scheitert der Test. Mach ihn mit einem stabilen Selektor grün.

```robot start
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Neue Anmeldeseite
    New Page    anmeldung-neu.html
    Fill Text    id=benutzer    anna
    Fill Text    css=[data-testid="passwort"]    geheim
    Click    css=[data-testid="login-absenden"]
    Get Text    id=gruss    ==    Willkommen im Shop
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

```python check
rot = [(t["name"], t["message"]) for t in tests if t["status"] != "PASS"]
pruefe(len(tests) == 1 and not rot, f"Noch rot: {rot}")
```

```robot loesung
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Neue Anmeldeseite
    New Page    anmeldung-neu.html
    Fill Text    css=[data-testid="benutzername"]    anna
    Fill Text    css=[data-testid="passwort"]    geheim
    Click    css=[data-testid="login-absenden"]
    Get Text    id=gruss    ==    Willkommen im Shop
```

```robot falsch
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Neue Anmeldeseite
    New Page    anmeldung-neu.html
    Fill Text    id=benutzername    anna
    Fill Text    css=[data-testid="passwort"]    geheim
    Click    css=[data-testid="login-absenden"]
    Get Text    id=gruss    ==    Willkommen im Shop
```

