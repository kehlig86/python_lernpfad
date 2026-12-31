---
titel: DevTools – Elemente einer Seite untersuchen
dauer_min: 35
version: 3
fuehrt_ein: [rf-devtools]
ziele:
  - Im HTML einer Seite Elemente und ihre Attribute finden
  - Einen Selektor ausprobieren, bevor er in den Test kommt
  - Erkennen, wann ein Selektor mehrere Elemente trifft, und warum das ein Problem ist
---

## Die Seite von innen {id=die-seite-von-innen typ=info}

Ein **Selektor** sagt der Browser Library, welches Element gemeint ist. Um einen guten zu finden, schaust du dir die Seite von innen an, mit den **Entwicklerwerkzeugen** (DevTools) des Browsers:

Am wichtigsten: `F12` öffnet die DevTools, Rechtsklick und „Untersuchen“ zeigt ein Element im HTML.

<details class="spickzettel">
<summary>Spickzettel: DevTools bedienen</summary>

| Was | Wie |
| --- | --- |
| DevTools öffnen | `F12`, unter macOS `Cmd+Option+I` |
| Element anklicken und im HTML zeigen | Rechtsklick auf das Element, „Untersuchen“ |
| Selektor ausprobieren | im Reiter „Elements“ mit `Strg+F` suchen, unten steht „1 of 1“ |
| alle Treffer als Liste | im Reiter „Console“: `$$('button')` |

</details>

Ein Anmeldeformular sieht im Reiter „Elements“ etwa so aus:

```html
<h1>Anmelden</h1>
<form id="anmeldung">
  <label for="benutzer">Benutzer</label>
  <input id="benutzer" name="benutzer" data-testid="benutzername">
  <label for="passwort">Passwort</label>
  <input id="passwort" name="passwort" type="password" data-testid="passwort">
  <button type="submit" class="btn btn-primary" data-testid="login-absenden">Anmelden</button>
  <button type="button" class="btn">Passwort vergessen</button>
</form>
```

Achte auf die Attribute: `id`, `name`, `data-testid`, `type`, `class`. Sie sind das Material für Selektoren:

| Selektor | trifft |
| --- | --- |
| `id=passwort` | das Element mit `id="passwort"` |
| `css=[data-testid="passwort"]` | das Element mit diesem Attribut und Wert |
| `css=button` | alle `<button>` |
| `css=.btn` | alle Elemente mit der Klasse `btn` |
| `"Anmelden"` | das Element mit genau diesem Text |

Für einen Test brauchst du *genau einen* Treffer: Die Browser Library arbeitet im **strikten Modus** und lässt `Click`, `Fill Text` und `Get Text` scheitern, wenn der Selektor mehrere Elemente findet.

In der App übernehmen die Schritte „Selektor finden“ die Rolle der DevTools: Oben steht die Übungsseite, darunter ihr HTML. Was du in die Zeile „Selektor“ tippst, leuchtet blau auf, wie die Suche mit `Strg+F`. Das gesuchte Element ist gestrichelt umrandet.

```markdown hintergrund
Die DevTools bieten „Copy selector“, und Playwright hat einen Rekorder, der beim Klicken Selektoren erzeugt. Das Team nutzt beides nicht: Heraus kommen Pfade wie `#root > div:nth-child(3) > form > button:nth-child(5)`, die beim nächsten Umbau der Seite brechen. Wer selbst sucht, lernt die Seite kennen und wählt stabile Merkmale.

`data-testid` ist ein Attribut, das Entwicklerinnen eigens für Tests setzen. Es ändert sich nicht, wenn sich Text oder Aussehen ändern. Fehlt es an wichtigen Stellen, lohnt sich die Bitte ans Entwicklungsteam.

**Selbst im Browser ausprobieren:** Die Übungsseiten gibt es auch als echte Seiten, etwa [anmeldung.html](uebung/anmeldung.html) und [warenkorb.html](uebung/warenkorb.html). Öffne eine davon in einem neuen Tab, drück `F12` (macOS: `Cmd+Option+I`) und such im Reiter „Elements“ mit `Strg+F` nach einem Selektor. Mit Firmenrechner und Stage Client geht es genauso.
```

## Wie viele Treffer? {id=wie-viele-treffer typ=frage}

Im Anmeldeformular aus Schritt 1 (hier noch einmal: als Seite und als HTML) sucht jemand im Reiter „Elements“ nach dem CSS-Selektor `button`. Unten steht „1 of 2“. Was passiert mit `Click    css=button` im Test?

```robot beilage anmeldeformular.html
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
</body></html>
```

```text wahl-richtig
Der Schritt scheitert, weil der Selektor im strikten Modus zwei Elemente findet.
```

```text wahl
Die Browser Library klickt auf den ersten Knopf.
---
Im strikten Modus nimmt sie nicht einfach den ersten Treffer. Sie meldet, dass der Selektor mehrdeutig ist.
```

```text wahl
Die Browser Library klickt auf beide Knöpfe nacheinander.
---
`Click` klickt immer genau ein Element. Bei mehreren Treffern bricht es ab.
```

```markdown erklaerung
Mehrdeutige Selektoren sind eine häufige Quelle für zufällig grüne oder rote Tests. Der strikte Modus macht sie sofort sichtbar: `strict mode violation … resolved to 2 elements`. Eindeutig ist hier etwa `css=[data-testid="login-absenden"]`.
```

## Welches Merkmal taugt? {id=welches-merkmal-taugt typ=frage niveau=einstieg,basis}

Welches Merkmal des Knopfs „Anmelden“ eignet sich am besten für einen Selektor?

```robot beilage anmeldeformular.html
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
</body></html>
```

```text wahl-richtig
`data-testid="login-absenden"`
```

```text wahl
`class="btn btn-primary"`
---
Klassen dienen dem Aussehen. Sie ändern sich bei jedem neuen Design, und viele Knöpfe teilen sie.
```

```text wahl
Der Text „Anmelden“
---
Der Text kommt hier zweimal vor (Überschrift und Knopf) und ändert sich bei einer Übersetzung.
```

```text wahl
Die Position: der dritte Eintrag im Formular
---
Kommt ein Feld dazu, verschiebt sich alles, und der Test klickt auf etwas anderes.
```

```markdown erklaerung
`data-testid` ist für Tests gemacht: eindeutig, unabhängig von Text und Design. Danach kommen `id` und `name`. Klassen, Positionen und lange Pfade brechen am leichtesten.
```

## Das Passwortfeld {id=das-passwortfeld typ=selektor}

**Aufgabe:** Finde einen Selektor, der genau das Passwortfeld trifft. Schau im HTML unter der Seite nach seinen Attributen.

```html seite
<h1>Anmelden</h1>
<form id="anmeldung">
  <label for="benutzer">Benutzer</label>
  <input id="benutzer" name="benutzer" data-testid="benutzername">
  <label for="passwort">Passwort</label>
  <input id="passwort" name="passwort" type="password" data-testid="passwort" data-ziel>
  <button type="submit" class="btn btn-primary" data-testid="login-absenden">Anmelden</button>
  <button type="button" class="btn">Passwort vergessen</button>
</form>
```

```text tipp
Das Feld hat `data-testid="passwort"`. Ein Attribut prüfst du mit eckigen Klammern: `css=[name="wert"]`.
```

```text loesung
css=[data-testid="passwort"]
```

```text richtig
id=passwort
```

```text richtig
input[type="password"]
```

```text richtig
[name=passwort]
```

```text falsch
css=input
```

```text falsch
id=passwort-feld
```

```text falsch
"Passwort"
```

```markdown merksatz
Im HTML stehen die Merkmale eines Elements. `css=[data-testid="…"]` und `id=…` treffen meist genau eins.
```

## Der zweite Knopf {id=der-zweite-knopf typ=selektor}

**Aufgabe:** Finde einen Selektor für den Knopf „Passwort vergessen“. Er hat weder `id` noch `data-testid`.

```html seite
<h1>Anmelden</h1>
<form id="anmeldung">
  <label for="benutzer">Benutzer</label>
  <input id="benutzer" name="benutzer" data-testid="benutzername">
  <label for="passwort">Passwort</label>
  <input id="passwort" name="passwort" type="password" data-testid="passwort">
  <button type="submit" class="btn btn-primary" data-testid="login-absenden">Anmelden</button>
  <button type="button" class="btn" data-ziel>Passwort vergessen</button>
</form>
```

```text tipp
Ohne `id` bleibt der Text. In Anführungszeichen sucht die Browser Library genau diesen Text.
```

```text tipp
`css=.btn` trifft beide Knöpfe. Probier `"Passwort vergessen"`.
```

```text loesung
text="Passwort vergessen"
```

```text richtig
"Passwort vergessen"
```

```text richtig
css=button[type="button"]
```

```text richtig
id=anmeldung >> text=vergessen
```

```text falsch
css=.btn
```

```text falsch
text=Passwort
```

```text falsch
css=button
```

```markdown merksatz
Fehlen eindeutige Attribute, hilft der sichtbare Text, am besten genau in Anführungszeichen. `text=Passwort` ohne Anführungszeichen trifft jedes Element, das das Wort enthält.
```

## Alle Artikel {id=alle-artikel typ=selektor niveau=basis,sicher}

Für `Get Element Count` darf ein Selektor mehrere Elemente treffen.

**Aufgabe:** Finde einen Selektor, der genau die drei Artikel im Warenkorb trifft, nicht die Einträge der Navigation.

```html seite
<nav><ul><li><a href="#">Start</a></li><li><a href="#">Konto</a></li></ul></nav>
<h1>Warenkorb</h1>
<ul id="artikel">
  <li class="artikel" data-testid="artikel" data-ziel>Buch <span class="preis">12 EUR</span></li>
  <li class="artikel" data-testid="artikel" data-ziel>Stift <span class="preis">3 EUR</span></li>
  <li class="artikel" data-testid="artikel" data-ziel>Lampe <span class="preis">40 EUR</span></li>
</ul>
<p>Summe: <strong id="summe" data-testid="summe">55 EUR</strong></p>
```

```text tipp
Alle drei Artikel haben dieselbe Klasse und dieselbe `data-testid`.
```

```text loesung
css=.artikel
```

```text richtig
css=[data-testid="artikel"]
```

```text richtig
#artikel li
```

```text richtig
id=artikel >> css=li
```

```text falsch
css=li
```

```text falsch
css=.preis
```

```text falsch
css=ul
```

```markdown merksatz
Zum Zählen soll der Selektor alle gemeinten Elemente treffen und keins mehr. `css=li` trifft auch die Navigation.
```

## Zählen mit Selektor {id=zaehlen-mit-selektor typ=luecke sprache=robot}

**Aufgabe:** Ersetze die Lücke durch einen Selektor, der die Artikel im Warenkorb zählt.

```robot start
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Drei Artikel
    New Page    warenkorb.html
    Get Element Count    ___    ==    3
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
Im HTML von `warenkorb.html` haben alle Artikel die Klasse `artikel`.
```

```python check
rot = rote()
pruefe(len(tests) == 1 and not rot, f"Noch rot: {rot}")
```

```robot loesung
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Drei Artikel
    New Page    warenkorb.html
    Get Element Count    css=.artikel    ==    3
```

```robot richtig
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Drei Artikel
    New Page    warenkorb.html
    Get Element Count    css=[data-testid="artikel"]    ==    3
```

```robot falsch
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Drei Artikel
    New Page    warenkorb.html
    Get Element Count    css=ul    ==    3
```

```markdown merksatz
Den Selektor fürs Zählen holst du aus dem HTML: ein Merkmal, das alle gemeinten Elemente teilen.
```

## Fehler finden: zu viele Treffer {id=fehler-finden-zu-viele-treffer typ=bug sprache=robot}

Der Test meldet `strict mode violation: locator('.btn') resolved to 2 elements`.

**Aufgabe:** Mach den Test grün. Klick weiter auf den Knopf „Anmelden“, mit einem eindeutigen Selektor.

```robot start
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Anmelden
    New Page    anmeldung.html
    Fill Text    id=benutzer    anna
    Fill Text    id=passwort    geheim
    Click    css=.btn
    Get Text    id=gruss    ==    Willkommen im Shop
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
<p id="gruss" class="meldung" data-erscheint-nach="css=[data-testid=&quot;login-absenden&quot;]" data-nur-wenn="benutzer=anna; passwort=geheim">Willkommen im Shop</p>
</body></html>
```

```text tipp
Welches Merkmal hat nur der Knopf „Anmelden“? Schau in `anmeldung.html`.
```

```python check
rot = rote()
pruefe(len(tests) == 1 and not rot, f"Noch rot: {rot}")
pruefe("css=.btn\n" not in code + "\n", "css=.btn trifft zwei Knöpfe. Nimm ein eindeutiges Merkmal.")
pruefe(not ungeprueft(), f"Diese Tests prüfen nichts mehr: {ungeprueft()}. Lass die Prüfungen stehen (Should …, Get … mit ==, Wait For …).")
```

```robot loesung
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Anmelden
    New Page    anmeldung.html
    Fill Text    id=benutzer    anna
    Fill Text    id=passwort    geheim
    Click    css=[data-testid="login-absenden"]
    Get Text    id=gruss    ==    Willkommen im Shop
```

```robot richtig
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Anmelden
    New Page    anmeldung.html
    Fill Text    id=benutzer    anna
    Fill Text    id=passwort    geheim
    Click    css=.btn-primary
    Get Text    id=gruss    ==    Willkommen im Shop
```

```robot richtig
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Anmelden
    New Page    anmeldung.html
    Fill Text    id=benutzer    anna
    Fill Text    id=passwort    geheim
    Click    id=anmeldung >> "Anmelden"
    Get Text    id=gruss    ==    Willkommen im Shop
```

```robot falsch
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Anmelden
    New Page    anmeldung.html
    Fill Text    id=benutzer    anna
    Fill Text    id=passwort    geheim
    Click    css=button
    Get Text    id=gruss    ==    Willkommen im Shop
```

```markdown merksatz
Meldet die Browser Library `strict mode violation`, passt der Selektor auf mehrere Elemente. Such im HTML ein Merkmal, das nur das gemeinte Element hat.
```

## Selektoren aus dem HTML {id=selektoren-aus-dem-html typ=schreiben sprache=robot}

**Aufgabe:** Schreib den Test `Warenkorb lesen` für `warenkorb.html`. Nutze für alle Selektoren die `data-testid` aus dem HTML: drei Artikel zählen, die Summe `55 EUR` prüfen, auf „Zur Kasse“ klicken.

```robot start-einstieg
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Warenkorb lesen
    New Page    warenkorb.html
    Get Element Count    css=[data-testid="___"]    ==    3
    Get Text    css=[data-testid="summe"]    ==    55 EUR
    Click    css=[data-testid="___"]
```

```robot start
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Warenkorb lesen
    New Page    warenkorb.html
    # Artikel zählen, Summe prüfen, auf „Zur Kasse“ klicken: Selektoren mit data-testid
```

```robot start-sicher
*** Settings ***
Library    Uebungsbrowser    timeout=2s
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
Die Artikel haben `data-testid="artikel"`, die Summe `data-testid="summe"`, der Knopf `data-testid="kasse"`.
```

```text tipp
`Get Element Count    css=[data-testid="artikel"]    ==    3` zählt; `Get Text … ==    55 EUR` prüft die Summe.
```

```python check
t = test("Warenkorb lesen")
pruefe(t is not None and t["status"] == "PASS", f"Der Test fehlt oder ist rot: {t['message'] if t else namen()}")
for kw in ["Get Element Count", "Get Text", "Click"]:
    pruefe(benutzt(t, kw), f"Im Test fehlt {kw}.")
pruefe(code.count("data-testid") >= 3, "Nimm für alle drei Selektoren die data-testid.")
```

```robot loesung
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Warenkorb lesen
    New Page    warenkorb.html
    Get Element Count    css=[data-testid="artikel"]    ==    3
    Get Text    css=[data-testid="summe"]    ==    55 EUR
    Click    css=[data-testid="kasse"]
```

```robot richtig
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Warenkorb lesen
    New Page    warenkorb.html
    Get Element Count    css=[data-testid="artikel"]    ==    3
    Get Text    [data-testid=summe]    ==    55 EUR
    Click    css=[data-testid="kasse"]
```

```robot falsch
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Warenkorb lesen
    New Page    warenkorb.html
    Get Element Count    css=[data-testid="artikel"]    ==    3
    Get Text    css=[data-testid="summe"]    ==    55 EUR
    Click    css=.btn-primary
```

```robot falsch
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Warenkorb lesen
    New Page    warenkorb.html
    Get Element Count    css=[data-testid="artikel"]    ==    1
    Get Text    css=[data-testid="summe"]    ==    55 EUR
    Click    css=[data-testid="kasse"]
```

```markdown merksatz
Erst ins HTML schauen, dann den Selektor schreiben: `data-testid` ist für Tests da und trifft genau das Gemeinte.
```

## Herausforderung: Anmelden mit Test-IDs {id=herausforderung-test-ids typ=schreiben sprache=robot niveau=sicher}

**Aufgabe:** Schreib den Test `Anmelden mit Test-IDs`: Benutzer `anna` und Passwort `geheim` eintragen und auf „Anmelden“ klicken, jeweils mit `data-testid` als Selektor.

- Prüf am Ende den Gruß `Willkommen im Shop` in `id=gruss`.

```robot start
*** Settings ***
Library    Uebungsbrowser    timeout=2s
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
<p id="gruss" class="meldung" data-erscheint-nach="css=[data-testid=&quot;login-absenden&quot;]" data-nur-wenn="benutzer=anna; passwort=geheim">Willkommen im Shop</p>
</body></html>
```

```text tipp
Die drei Elemente haben `data-testid="benutzername"`, `"passwort"` und `"login-absenden"`.
```

```python check
t = test("Anmelden mit Test-IDs")
pruefe(t is not None and t["status"] == "PASS", f"Der Test fehlt oder ist rot: {t['message'] if t else namen()}")
pruefe(code.count("data-testid") >= 3, "Fülle die Felder und klicke mit data-testid als Selektor.")
pruefe(benutzt(t, "Get Text"), "Prüf am Ende den Gruß mit Get Text.")
```

```robot loesung
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Anmelden mit Test-IDs
    New Page    anmeldung.html
    Fill Text    css=[data-testid="benutzername"]    anna
    Fill Text    css=[data-testid="passwort"]    geheim
    Click    css=[data-testid="login-absenden"]
    Get Text    id=gruss    ==    Willkommen im Shop
```

```robot richtig
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Anmelden mit Test-IDs
    New Page    anmeldung.html
    Fill Text    css=[data-testid="benutzername"]    anna
    Fill Text    css=[data-testid="passwort"]    geheim
    Click    css=[data-testid="login-absenden"]
    Get Text    css=.meldung    contains    Willkommen
```

```robot falsch
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Anmelden mit Test-IDs
    New Page    anmeldung.html
    Fill Text    css=[data-testid="benutzername"]    anna
    Fill Text    css=[data-testid="passwort"]    geheim
    Click    css=[data-testid="login-absenden"]
```

```markdown merksatz
Ein Test, der nur `data-testid` nutzt, übersteht neue Texte und ein neues Design.
```

## Wiederholung {typ=karten}

```robot karte
*** Test Cases ***
T
    ${treffer}=    Create List    button.btn    button.btn-primary
    ${n}=    Get Length    ${treffer}
    Log To Console    ${n} Treffer
```

```robot karte
*** Test Cases ***
T
    ${selektor}=    Set Variable    css=[data-testid="kasse"]
    Should Start With    ${selektor}    css=
    Log To Console    ${selektor}
```

## Einstufung: der Kassenknopf {id=einstufung-kassenknopf typ=bug sprache=robot zweck=einstufung}

**Aufgabe:** Der Test meldet `strict mode violation`. Prüf den Text des Knopfs „Zur Kasse“ mit einem eindeutigen Selektor.

```robot start
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Zur Kasse
    New Page    warenkorb.html
    Get Text    css=.btn    ==    Zur Kasse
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

```python check
rot = rote()
pruefe(len(tests) == 1 and not rot, f"Noch rot: {rot}")
pruefe("Zur Kasse" in code, "Die Prüfung des Texts bleibt.")
pruefe(not ungeprueft(), f"Diese Tests prüfen nichts mehr: {ungeprueft()}. Lass die Prüfungen stehen (Should …, Get … mit ==, Wait For …).")
```

```robot loesung
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Zur Kasse
    New Page    warenkorb.html
    Get Text    css=[data-testid="kasse"]    ==    Zur Kasse
```

```robot falsch
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Zur Kasse
    New Page    warenkorb.html
    Get Text    css=button    ==    Zur Kasse
```

