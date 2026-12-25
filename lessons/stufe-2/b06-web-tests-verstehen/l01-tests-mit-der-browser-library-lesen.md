---
id: s2-b06-l01
titel: Tests mit der Browser Library lesen
stufe: 2
block: 6
block_titel: Web-Tests verstehen
nummer: 1
dauer_min: 35
version: 1
fuehrt_ein: [rf-browser]
braucht: [print, strings, kommentare, variablen, zahlen, rechnen, bool, type, typumwandlung, objekte, methoden, f-strings, listen, index, len, in, listen-aendern, slicing, dict, get, tupel, sets, verschachtelt, vergleiche, bool-logik, if, einrueckung, for, range, while, schleifen-steuerung, zaehlmuster, assert, comprehensions, funktionen, return, parameter, scope, module, eigene-module, exceptions, raise, dateien, with, dateien-schreiben, json, klassen, self, zustand, klassen-design, debugging, venv, pip, rf-testfall, rf-libraries, rf-ausfuehren, rf-log, rf-variablen, rf-listen-dicts, rf-gueltigkeit, rf-umgebungen, rf-keywords, rf-argumente, rf-resources, rf-projekt, rf-kontrollfluss, rf-setup, rf-tags, rf-daten, rf-python-library, rf-library-meldungen, rf-library-klasse]
ziele:
  - Einen Web-Test mit der Browser Library lesen und sagen, was er im Browser tut
  - Mit Get Text, Get Title und Get Element Count Werte lesen und mit Operatoren prüfen
  - Einen kurzen Web-Test für eine Übungsseite schreiben
---

## Ein Web-Test {id=ein-web-test typ=info}

Für Tests im Browser nutzt das Team die **Browser Library**. Sie steuert einen echten Browser über Playwright: Seite öffnen, Felder füllen, klicken, Texte prüfen. Ein Test liest sich fast wie eine Anleitung:

```robot
*** Settings ***
Library    Browser

*** Test Cases ***
Anmelden
    New Browser    chromium
    New Page    https://shop.example.test/login
    Get Title    ==    Shop - Anmeldung
    Fill Text    id=benutzer    anna
    Fill Text    id=passwort    geheim
    Click    id=anmeldung >> "Anmelden"
    Get Text    id=gruss    ==    Willkommen im Shop
    Close Browser
```

| Keyword | Was es tut |
| --- | --- |
| `New Browser    chromium` | startet einen Browser |
| `New Page    <adresse>` | öffnet eine Seite |
| `Fill Text    <selektor>    <text>` | schreibt Text in ein Feld |
| `Click    <selektor>` | klickt auf ein Element |
| `Get Text    <selektor>    ==    <erwartet>` | liest den Text und prüft ihn |
| `Get Title    ==    <erwartet>` | liest den Titel der Seite |
| `Get Element Count    <selektor>    ==    <anzahl>` | zählt passende Elemente |
| `Close Browser` | schließt den Browser |

Der **Selektor** sagt, welches Element gemeint ist: `id=benutzer` ist das Element mit der id `benutzer`, `"Anmelden"` in Anführungszeichen das mit genau diesem Text, `id=anmeldung >> "Anmelden"` der Text „Anmelden“ innerhalb des Formulars. Wie man gute Selektoren findet, kommt in den nächsten Lektionen.

Die `Get …`-Keywords lesen einen Wert. Ohne Operator geben sie ihn zurück (`${summe}=    Get Text    id=summe`). Mit einem Operator prüfen sie gleich: `==` gleich, `!=` ungleich, `contains` enthält, `^=` beginnt mit, `$=` endet mit.

**In der App** gibt es keinen Browser, den Robot Framework steuern könnte. Hier steht darum `Library    Uebungsbrowser`: eine kleine Nachbildung mit denselben Keywords, die Übungsseiten aus `.html`-Dateien neben dem Test lädt. `New Page` nimmt den Dateinamen am Ende der Adresse. Auf deinem Rechner (Stufe 3) tauschst du nur die Zeile mit der Library.

```markdown hintergrund
Der Übungsbrowser kann nur einen Teil der Browser Library: die Keywords dieser Lektion, `Wait For Elements State`, `Get Attribute`, `Set Browser Timeout` und `Take Screenshot` (nur ein Eintrag im Log). Selektoren mit `css=`, `id=` und Text, kein XPath. Die echte Library hat über hundert Keywords, etwa für Dateien, Tabs und Netzwerk.

`New Browser` startet einen Browser, `New Context` eine eigene Sitzung darin (eigene Cookies), `New Page` einen Tab. Für die meisten Tests reicht `New Page`: Fehlt der Rest, legt die Browser Library ihn selbst an.
```

## Was zeigt die Konsole? {id=was-zeigt-die-konsole typ=vorhersage sprache=robot}

Der Test liest drei Werte aus der Übungsseite `warenkorb.html`. Was schreibt er in die Konsole?

```robot code
*** Settings ***
Library    Uebungsbrowser

*** Test Cases ***
Werte lesen
    New Page    warenkorb.html
    ${titel}=    Get Title
    Log To Console    ${titel}
    ${summe}=    Get Text    id=summe
    Log To Console    ${summe}
    ${n}=    Get Element Count    css=.artikel
    Log To Console    ${n} Artikel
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

```text denkfehler
Warenkorb
55 EUR
3 Artikel
---
`Get Title` liest den Titel aus `<title>` im Kopf der Seite, nicht die Überschrift `<h1>`.
```

```text denkfehler
Shop - Warenkorb
55
3 Artikel
---
`Get Text` liefert den ganzen Text des Elements, mit „EUR“.
```

```markdown erklaerung
Ohne Operator geben die `Get …`-Keywords den Wert zurück. Der Titel steht in `<title>`, der Text von `id=summe` ist `55 EUR`, und `css=.artikel` passt auf drei Einträge der Liste.
```

## Was bedeutet die Meldung? {id=was-bedeutet-die-meldung typ=frage}

Ein Test scheitert bei `Get Text    id=summe    ==    55` mit `Text '55 EUR' (str) should be '55' (str)`. Was heißt das?

```text wahl-richtig
Das Element wurde gefunden, sein Text ist aber `55 EUR` und nicht genau `55`.
```

```text wahl
Das Element `id=summe` gibt es nicht.
---
Dann hätte der Test gar keinen Text gelesen. Die Meldung zeigt den gelesenen Text `55 EUR`.
```

```text wahl
Die Summe ist falsch berechnet.
---
`55` steckt ja drin. `==` vergleicht aber den ganzen Text. Passend wäre `==    55 EUR` oder `contains    55`.
```

```markdown erklaerung
Die Meldung nennt erst den gelesenen Wert, dann den erwarteten. `==` vergleicht genau. Willst du nur einen Teil prüfen, nimm `contains`.
```

## Was zählt Get Element Count? {id=was-zaehlt-get-element-count typ=frage niveau=einstieg,basis}

Was prüft `Get Element Count    css=.artikel    ==    3`?

```text wahl-richtig
Dass genau drei Elemente auf den Selektor `css=.artikel` passen.
```

```text wahl
Dass das dritte Element mit der Klasse `artikel` da ist.
---
`Get Element Count` zählt alle Treffer. Mit `==    3` müssen es genau drei sein.
```

```text wahl
Dass der Text des Elements `.artikel` die Zahl 3 ist.
---
Den Text liest `Get Text`. `Get Element Count` zählt Elemente.
```

```markdown erklaerung
Zählen eignet sich für Listen: drei Artikel im Korb, keine Fehlermeldung (`==    0`). Bei `Get Element Count` dürfen viele Elemente passen; bei `Click` und `Get Text` muss es genau eins sein.
```

## Das fehlende Keyword {id=das-fehlende-keyword typ=luecke sprache=robot}

**Aufgabe:** Ersetze die Lücke durch das Keyword, das Text in ein Feld schreibt.

```robot start
*** Settings ***
Library    Uebungsbrowser

*** Test Cases ***
Anmelden
    New Page    anmeldung.html
    Fill Text    id=benutzer    anna
    ___    id=passwort    geheim
    Click    id=anmeldung >> "Anmelden"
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
<p id="gruss" class="meldung" data-erscheint-nach="css=[data-testid=&quot;login-absenden&quot;]">Willkommen im Shop</p>
</body></html>
```

```text tipp
Dasselbe Keyword steht eine Zeile darüber.
```

```python check
rot = [(t["name"], t["message"]) for t in tests if t["status"] != "PASS"]
pruefe(len(tests) == 1 and not rot, f"Noch rot: {rot}")
```

```robot loesung
*** Settings ***
Library    Uebungsbrowser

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
Library    Uebungsbrowser

*** Test Cases ***
Anmelden
    New Page    anmeldung.html
    Fill Text    id=benutzer    anna
    Click    id=passwort    geheim
    Click    id=anmeldung >> "Anmelden"
    Get Text    id=gruss    ==    Willkommen im Shop
```

```markdown merksatz
`Fill Text    <selektor>    <text>` füllt ein Feld, `Click    <selektor>` klickt. Beide warten, bis das Element bereit ist.
```

## Fehler finden: zu genau verglichen {id=fehler-finden-zu-genau typ=bug sprache=robot}

Der Test meldet `Text '55 EUR' (str) should be '55' (str)`.

**Aufgabe:** Mach den Test grün. Er soll weiter die ganze Summe prüfen.

```robot start
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Summe prüfen
    New Page    warenkorb.html
    Get Element Count    css=.artikel    ==    3
    Get Text    id=summe    ==    55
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
Die Meldung zeigt den gelesenen Text. Vergleiche ihn mit dem erwarteten.
```

```python check
rot = [(t["name"], t["message"]) for t in tests if t["status"] != "PASS"]
pruefe(len(tests) == 1 and not rot, f"Noch rot: {rot}")
pruefe("Get Text    id=summe    ==" in code and "contains" not in code, "Prüfe weiter den ganzen Text von id=summe mit ==.")
```

```robot loesung
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Summe prüfen
    New Page    warenkorb.html
    Get Element Count    css=.artikel    ==    3
    Get Text    id=summe    ==    55 EUR
```

```robot falsch
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Summe prüfen
    New Page    warenkorb.html
    Get Element Count    css=.artikel    ==    3
    Get Text    id=summe    contains    55
```

```robot falsch
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Summe prüfen
    New Page    warenkorb.html
    Get Element Count    css=.artikel    ==    3
    Get Text    id=summe
```

```markdown merksatz
`==` vergleicht den ganzen Text. Die Meldung zeigt, was wirklich auf der Seite steht.
```

## Der erste Web-Test {id=der-erste-web-test typ=schreiben sprache=robot}

**Aufgabe:** Schreib den Test `Anmelden als anna` für `anmeldung.html`: Titel prüfen (`Shop - Anmeldung`), `anna` in `id=benutzer` und `geheim` in `id=passwort` eintragen, im Formular auf „Anmelden“ klicken, dann prüfen, dass `id=gruss` den Text `Willkommen im Shop` hat.

```robot start-einstieg
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Anmelden als anna
    New Page    anmeldung.html
    Get Title    ==    Shop - Anmeldung
    Fill Text    id=benutzer    anna
    ___    id=passwort    geheim
    Click    id=anmeldung >> "Anmelden"
    Get Text    id=gruss    ___    Willkommen im Shop
```

```robot start
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Anmelden als anna
    New Page    anmeldung.html
    # Titel prüfen, Benutzer und Passwort eintragen, Anmelden klicken, Gruß prüfen
```

```robot start-sicher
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
<p id="gruss" class="meldung" data-erscheint-nach="css=[data-testid=&quot;login-absenden&quot;]">Willkommen im Shop</p>
</body></html>
```

```text tipp
Der Knopf: `Click    id=anmeldung >> "Anmelden"`. Ohne `id=anmeldung >>` passt „Anmelden“ auch auf die Überschrift.
```

```text tipp
Die Prüfung am Ende: `Get Text    id=gruss    ==    Willkommen im Shop`.
```

```python check
t = test("Anmelden als anna")
pruefe(t is not None, f"Der Test soll „Anmelden als anna“ heißen. Gefunden: {[x['name'] for x in tests]}")
pruefe(t["status"] == "PASS", f"Der Test ist rot: {t['message']}")
for kw in ["Get Title", "Fill Text", "Click", "Get Text"]:
    pruefe(benutzt(t, kw), f"Im Test fehlt {kw}.")
pruefe("anna" in code and "geheim" in code, "Trag anna und geheim ein.")
pruefe("Willkommen im Shop" in code, "Prüf am Ende den Gruß mit Get Text.")
```

```robot loesung
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Anmelden als anna
    New Page    anmeldung.html
    Get Title    ==    Shop - Anmeldung
    Fill Text    id=benutzer    anna
    Fill Text    id=passwort    geheim
    Click    id=anmeldung >> "Anmelden"
    Get Text    id=gruss    ==    Willkommen im Shop
```

```robot richtig
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Anmelden als anna
    New Page    anmeldung.html
    Get Title    ^=    Shop
    Fill Text    id=benutzer    anna
    Fill Text    id=passwort    geheim
    Click    id=anmeldung >> text="Anmelden"
    Get Text    id=gruss    ==    Willkommen im Shop
```

```robot falsch
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Anmelden als anna
    New Page    anmeldung.html
    Get Title    ==    Shop - Anmeldung
    Fill Text    id=benutzer    anna
    Fill Text    id=passwort    geheim
    Click    id=anmeldung >> "Anmelden"
```

```robot falsch
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Anmelden als anna
    New Page    anmeldung.html
    Get Title    ==    Shop - Anmeldung
    Fill Text    id=benutzer    anna
    Fill Text    id=passwort    geheim
    Click    "Anmelden"
    Get Text    id=gruss    ==    Willkommen im Shop
```

```markdown merksatz
Ein Web-Test: Seite öffnen, handeln (Fill Text, Click), dann prüfen (Get Text mit Operator). Ohne Prüfung am Ende testet er nichts.
```

## Herausforderung: den Warenkorb prüfen {id=herausforderung-warenkorb typ=schreiben sprache=robot niveau=sicher}

**Aufgabe:** Schreib den Test `Warenkorb prüfen` für `warenkorb.html`: Es sind genau drei Artikel (`css=.artikel`), die Summe `id=summe` ist genau `55 EUR`, und die Überschrift `css=h1` enthält `Warenkorb`.

```robot start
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
`Get Element Count` zählt, `Get Text … contains …` prüft einen Teil des Texts.
```

```python check
t = test("Warenkorb prüfen")
pruefe(t is not None and t["status"] == "PASS", f"Der Test fehlt oder ist rot: {t['message'] if t else [x['name'] for x in tests]}")
pruefe(benutzt(t, "Get Element Count"), "Zähl die Artikel mit Get Element Count.")
pruefe("contains" in code and "55 EUR" in code, "Prüf die Summe genau und die Überschrift mit contains.")
```

```robot loesung
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Warenkorb prüfen
    New Page    warenkorb.html
    Get Element Count    css=.artikel    ==    3
    Get Text    id=summe    ==    55 EUR
    Get Text    css=h1    contains    Warenkorb
```

```robot richtig
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Warenkorb prüfen
    New Page    warenkorb.html
    Get Element Count    css=.artikel    ==    3
    Get Text    id=summe    ==    55 EUR
    Get Text    css=h1    contains    Warenkorb
    Get Title    contains    Warenkorb
```

```robot falsch
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Warenkorb prüfen
    New Page    warenkorb.html
    Get Element Count    css=.artikel    ==    2
    Get Text    id=summe    ==    55 EUR
    Get Text    css=h1    contains    Warenkorb
```

```markdown merksatz
`Get Element Count` für Listen, `Get Text` mit `==` für genaue Werte, mit `contains` für Teile.
```

## Wiederholung {typ=karten}

```robot karte
*** Test Cases ***
T
    VAR    ${text}    55 EUR
    Should Start With    ${text}    55
    Log To Console    ${text} ok
```

```robot karte
*** Test Cases ***
T
    VAR    @{artikel}    Buch    Stift    Lampe
    ${n}=    Get Length    ${artikel}
    Log To Console    ${n} Artikel
```

## Einstufung: der Gruß {id=einstufung-gruss typ=bug sprache=robot zweck=einstufung}

**Aufgabe:** Der Test meldet `Text 'Willkommen im Shop' (str) should be 'Willkommen' (str)`. Mach ihn grün, ohne die Prüfung wegzulassen.

```robot start
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Gruß nach der Anmeldung
    New Page    anmeldung.html
    Fill Text    id=benutzer    anna
    Click    id=anmeldung >> "Anmelden"
    Get Text    id=gruss    ==    Willkommen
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

```python check
rot = [(t["name"], t["message"]) for t in tests if t["status"] != "PASS"]
pruefe(len(tests) == 1 and not rot, f"Noch rot: {rot}")
pruefe("Get Text    id=gruss" in code, "Die Prüfung des Grußes bleibt.")
```

```robot loesung
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Gruß nach der Anmeldung
    New Page    anmeldung.html
    Fill Text    id=benutzer    anna
    Click    id=anmeldung >> "Anmelden"
    Get Text    id=gruss    ==    Willkommen im Shop
```

```robot falsch
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Gruß nach der Anmeldung
    New Page    anmeldung.html
    Fill Text    id=benutzer    anna
    Click    id=anmeldung >> "Anmelden"
```

