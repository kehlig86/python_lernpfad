---
titel: VAR und Gültigkeit – wo eine Variable gilt
dauer_min: 30
version: 2
fuehrt_ein: [rf-gueltigkeit]
ziele:
  - Variablen im Test mit VAR anlegen, auch Listen und Dictionaries
  - Erklären, warum eine Variable aus einem Test im nächsten fehlt
  - Einen Wert von einer Seite lesen und auf der nächsten damit vergleichen
---

## VAR und wo eine Variable gilt {id=var-und-gueltigkeit typ=info}

Seit Robot Framework 7 legst du Variablen im Test mit `VAR` an:

```robot
*** Test Cases ***
Anmelden
    VAR    ${benutzer}    admin
    VAR    @{rollen}      tester    admin
    VAR    &{zugang}      benutzer=qa-bot    rolle=tester
    VAR    ${SITZUNG}     abc-123    scope=SUITE

Profil öffnen
    Should Be Equal    ${SITZUNG}    abc-123
```

Es gibt also mehrere Wege zu einer Variablen. Diese Empfehlung reicht für den Alltag:

| Du brauchst | Nimm |
| --- | --- |
| einen Wert für alle Tests der Datei | `*** Variables ***` |
| das Ergebnis eines Keywords | `${summe}=    Get Text    id=summe` |
| einen festen Wert nur in diesem Test | `VAR    ${name}    Wert` |

- In älteren Tests triffst du statt `VAR` oft `${name}=    Set Variable    Wert`. Das ist dasselbe.
- Das Zeichen zählt wie im Abschnitt `*** Variables ***`: `@{…}` macht eine Liste, `&{…}` ein Dictionary. `VAR    ${x}    a    b` verbindet die Werte zu **einem** Text `a b`.
- **Gültigkeit**: Eine Variable aus einem Test gilt nur in diesem Test. Der nächste Test kennt sie nicht und meldet `Variable '${benutzer}' not found.`
- Mit `scope=SUITE` gilt sie für alle folgenden Tests der Datei. Lesen können solltest du das. Selbst schreibst du Tests besser so, dass jeder für sich allein läuft.

```markdown hintergrund
`VAR` gibt es seit Robot Framework 7. Davor schrieb man `Set Test Variable`, `Set Suite Variable` und `Set Global Variable`; die Keywords gibt es weiterhin, und in älteren Tests triffst du sie oft: `Set Suite Variable    ${SITZUNG}    abc-123` entspricht `VAR    ${SITZUNG}    abc-123    scope=SUITE`.

Warum besser jeder für sich? Läuft „Profil öffnen“ allein (`robot --test "Profil öffnen" tests.robot`), fehlt die Sitzung. Für Vorbereitungen gibt es Setups, mehr dazu im Block „Eigene Keywords“.
```

## Was zeigt die Konsole? {id=was-zeigt-die-konsole typ=vorhersage sprache=robot}

```robot code
*** Test Cases ***
Erster
    VAR    ${lokal}    nur hier
    VAR    ${GETEILT}    für alle    scope=SUITE
    Log To Console    ${lokal}

Zweiter
    Log To Console    ${GETEILT}
```

```text denkfehler
nur hier
nur hier
---
Der zweite Test gibt `${GETEILT}` aus, nicht `${lokal}`.
```

```text denkfehler
nur hier
---
`${GETEILT}` gilt mit `scope=SUITE` auch im zweiten Test.
```

```text tipp
Jeder Test hat genau eine `Log To Console`-Zeile. Welche Variable gibt sie jeweils aus?
```

```text tipp
`scope=SUITE` macht eine Variable auch in den folgenden Tests bekannt.
```

```markdown erklaerung
Der erste Test schreibt `nur hier`. `${GETEILT}` hat `scope=SUITE` und ist im zweiten Test noch da: `für alle`. `${lokal}` dagegen gibt es dort nicht mehr.
```

## Warum ist der zweite Test rot? {id=warum-ist-der-zweite-test-rot typ=frage}

```robot
*** Test Cases ***
Anmelden
    VAR    ${token}    abc123

Daten laden
    Should Not Be Empty    ${token}
```

```text wahl-richtig
`${token}` gilt nur im Test `Anmelden`. `Daten laden` meldet `Variable '${token}' not found.`
```

```text wahl
`Should Not Be Empty` kennt keine Variablen.
---
Jedes Keyword bekommt Variablen als Argument. Hier fehlt die Variable selbst.
```

```text wahl
`abc123` ist leer.
---
`abc123` hat sechs Zeichen. Der Test scheitert, bevor überhaupt geprüft wird.
```

```markdown erklaerung
Ohne `scope` gilt eine Variable nur im Test, in dem sie entsteht. Am saubersten ist es, wenn `Daten laden` seinen eigenen Wert mitbringt. Mit `scope=SUITE` wäre der Test auch grün, aber nur, solange `Anmelden` vorher läuft.
```

## VAR oder Set Variable? {id=var-oder-set-variable typ=frage niveau=einstieg,basis}

Welche Zeile macht dasselbe wie `${umgebung}=    Set Variable    QA`?

```text wahl-richtig
`VAR    ${umgebung}    QA`
```

```text wahl
`Set Variable    QA`
---
Ohne `${umgebung}=` davor speichert niemand den Rückgabewert. Das Keyword läuft, aber es entsteht keine Variable.
```

```text wahl
`VAR    umgebung    QA`
---
Auch bei `VAR` steht der Name in `${…}`. Das Zeichen davor legt die Art fest.
```

```markdown erklaerung
`VAR    ${umgebung}    QA` legt die Variable an, ohne ein Keyword aufzurufen. Beide Zeilen gelten nur im aktuellen Test. Ein `=` am Namen ist bei `VAR` erlaubt (`VAR    ${umgebung}=    QA`), aber nicht nötig.
```

```robot probe
*** Test Cases ***
Probe
    {wahl}
    Should Be Equal    ${umgebung}    QA
```

## Der Betrag bleibt gleich {id=der-betrag-bleibt-gleich typ=luecke sprache=robot}

Was im Warenkorb steht, muss auch auf der Zahlungsseite stehen. Der Test merkt sich dafür die Summe von der ersten Seite.

**Aufgabe:** Vergleiche den Betrag auf der zweiten Seite mit der gemerkten Summe. Ersetze die Lücke, ohne eine Zahl einzutragen.

```robot start
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Betrag bleibt gleich
    New Page    warenkorb.html
    ${summe}=    Get Text    id=summe
    New Page    zahlung.html
    Get Text    id=betrag    ==    ___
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
Die dritte Zeile speichert die Summe. Unter welchem Namen?
```

```text tipp
`${summe}` enthält `55 EUR`. Setz sie an die Stelle der Lücke.
```

```python check
pruefe(len(tests) == 1 and alle_gruen(), f"Der Test ist noch rot: {tests[0]['message']}")
pruefe(rote_auf("zahlung.html", {">55 EUR<": ">65 EUR<"}), "Steht auf der Zahlungsseite ein anderer Betrag, wäre dein Test trotzdem grün.")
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
    Get Text    id=betrag    contains    EUR
```

```markdown merksatz
`${wert}=    Get Text    …` merkt sich, was auf der Seite steht. So vergleichst du zwei Stellen miteinander, ohne den Betrag zu kennen.
```

## Fehler finden: ein Text statt einer Liste {id=fehler-finden-text-statt-liste typ=bug sprache=robot}

Der Test scheitert mit `Length of 'chromium firefox' should be 2 but is 16.`

**Aufgabe:** Mach den Test grün. Die Prüfung bleibt.

```robot start
*** Test Cases ***
Zwei Browser
    VAR    ${browser}    chromium    firefox
    Length Should Be    ${browser}    2
```

```text tipp
16 ist die Zahl der Zeichen in `chromium firefox`. `VAR` hat aus beiden Werten einen Text gemacht.
```

```text tipp
Eine Liste legt `VAR` mit `@{…}` an.
```

```python check
t = test("Zwei Browser")
pruefe(t is not None, "Der Test soll weiter „Zwei Browser“ heißen.")
pruefe(benutzt(t, "Length Should Be"), "Die Prüfung mit Length Should Be bleibt.")
pruefe(t["status"] == "PASS", f"Der Test ist noch rot: {t['message']}")
```

```robot loesung
*** Test Cases ***
Zwei Browser
    VAR    @{browser}    chromium    firefox
    Length Should Be    ${browser}    2
```

```robot richtig
*** Test Cases ***
Zwei Browser
    ${browser}=    Create List    chromium    firefox
    Length Should Be    ${browser}    2
```

```robot falsch
*** Test Cases ***
Zwei Browser
    VAR    ${browser}    chromium,firefox
    Length Should Be    ${browser}    2
```

```markdown merksatz
`VAR    @{liste}    a    b` macht eine Liste. Mit `${…}` und mehreren Werten wird daraus ein einziger Text.
```

## Jeder Test bringt seine Daten mit {id=jeder-test-bringt-seine-daten-mit typ=schreiben sprache=robot}

Der erste Test legt Benutzer und Passwort mit `VAR` an. Der zweite soll ein falsches Passwort probieren. Von den Variablen des ersten weiß er nichts.

**Aufgabe:** Schreib den Test `Falsches Passwort wird abgelehnt`:

- Er legt mit `VAR` seine eigenen `${benutzer}` und `${passwort}` an, das Passwort ist `falsch`.
- Er meldet sich damit an und prüft, dass in `id=fehler` der Text `Passwort ist falsch` steht.

```robot start-einstieg
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Anmelden zeigt den Gruß
    VAR    ${benutzer}    anna
    VAR    ${passwort}    geheim
    New Page     login.html
    Fill Text    id=benutzer    ${benutzer}
    Fill Text    id=passwort    ${passwort}
    Click        id=anmelden
    Get Text     id=gruss    ==    Hallo ${benutzer}

Falsches Passwort wird abgelehnt
    VAR    ${benutzer}    anna
    VAR    ${passwort}    ___
    New Page     login.html
    Fill Text    id=benutzer    ${benutzer}
    Fill Text    id=passwort    ___
    Click        id=anmelden
    Get Text     id=___    ==    Passwort ist falsch
```

```robot start
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Anmelden zeigt den Gruß
    VAR    ${benutzer}    anna
    VAR    ${passwort}    geheim
    New Page     login.html
    Fill Text    id=benutzer    ${benutzer}
    Fill Text    id=passwort    ${passwort}
    Click        id=anmelden
    Get Text     id=gruss    ==    Hallo ${benutzer}

Falsches Passwort wird abgelehnt
    # Eigene Variablen, dann anmelden und die Fehlermeldung prüfen
```

```robot start-sicher
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Falsches Passwort wird abgelehnt
    # Eigene Variablen, dann anmelden und die Fehlermeldung prüfen
```

```robot beilage login.html
<html><head><title>Shop - Login</title></head><body>
<h1>Willkommen zurück</h1>
<form>
  <label for="benutzer">Benutzer</label>
  <input id="benutzer">
  <label for="passwort">Passwort</label>
  <input id="passwort" type="password">
  <button id="anmelden" type="submit">Anmelden</button>
</form>
<p id="gruss" data-erscheint-nach="id=anmelden" data-nur-wenn="benutzer=anna; passwort=geheim">Hallo anna</p>
<p id="fehler" data-erscheint-nach="id=anmelden" data-nur-wenn="passwort!=geheim">Passwort ist falsch</p>
</body></html>
```

```text tipp
Die Zeilen sind fast dieselben wie im ersten Test. Zwei Dinge sind anders: der Wert von `${passwort}` und die Prüfung am Ende.
```

```text tipp
`VAR    ${passwort}    falsch` legt das Passwort an. Die Meldung steht in `id=fehler`: `Get Text     id=fehler    ==    Passwort ist falsch`.
```

```python check
t = test("Falsches Passwort wird abgelehnt")
pruefe(t is not None, f"Es fehlt der Test Falsches Passwort wird abgelehnt. Gefunden: {namen()}")
pruefe(alle_gruen(), f"Noch rot: {rote()}")
pruefe("scope=" not in code, "Ohne scope: Jeder Test legt seine eigenen Variablen an, dann läuft er auch allein.")
zweiter = code.split("Falsches Passwort wird abgelehnt")[1]
pruefe("VAR" in zweiter and "${passwort}" in zweiter, "Leg im zweiten Test ${benutzer} und ${passwort} mit VAR an und setz sie in Fill Text ein.")
pruefe("Falsches Passwort wird abgelehnt" in rote_auf("login.html", {">Passwort ist falsch<": "><"}), "Zeigt die Seite keine Fehlermeldung, wäre dein Test trotzdem grün. Prüf den Text in id=fehler.")
```

```robot loesung
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Anmelden zeigt den Gruß
    VAR    ${benutzer}    anna
    VAR    ${passwort}    geheim
    New Page     login.html
    Fill Text    id=benutzer    ${benutzer}
    Fill Text    id=passwort    ${passwort}
    Click        id=anmelden
    Get Text     id=gruss    ==    Hallo ${benutzer}

Falsches Passwort wird abgelehnt
    VAR    ${benutzer}    anna
    VAR    ${passwort}    falsch
    New Page     login.html
    Fill Text    id=benutzer    ${benutzer}
    Fill Text    id=passwort    ${passwort}
    Click        id=anmelden
    Get Text     id=fehler    ==    Passwort ist falsch
```

```robot richtig
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Anmelden zeigt den Gruß
    VAR    ${benutzer}    anna
    VAR    ${passwort}    geheim
    New Page     login.html
    Fill Text    id=benutzer    ${benutzer}
    Fill Text    id=passwort    ${passwort}
    Click        id=anmelden
    Get Text     id=gruss    ==    Hallo ${benutzer}

Falsches Passwort wird abgelehnt
    VAR    ${passwort}    falsch
    VAR    ${benutzer}    anna
    New Page     login.html
    Fill Text    id=benutzer    ${benutzer}
    Fill Text    id=passwort    ${passwort}
    Click        id=anmelden
    Get Text     id=fehler    ==    Passwort ist falsch
```

```robot falsch
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Anmelden zeigt den Gruß
    VAR    ${benutzer}    anna
    VAR    ${passwort}    geheim
    New Page     login.html
    Fill Text    id=benutzer    ${benutzer}
    Fill Text    id=passwort    ${passwort}
    Click        id=anmelden
    Get Text     id=gruss    ==    Hallo ${benutzer}

Falsches Passwort wird abgelehnt
    New Page     login.html
    Fill Text    id=benutzer    ${benutzer}
    Fill Text    id=passwort    ${passwort}
    Click        id=anmelden
    Get Text     id=fehler    ==    Passwort ist falsch
```

```robot falsch
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Anmelden zeigt den Gruß
    VAR    ${benutzer}    anna
    VAR    ${passwort}    geheim
    New Page     login.html
    Fill Text    id=benutzer    ${benutzer}
    Fill Text    id=passwort    ${passwort}
    Click        id=anmelden
    Get Text     id=gruss    ==    Hallo ${benutzer}

Falsches Passwort wird abgelehnt
    VAR    ${benutzer}    anna
    VAR    ${passwort}    falsch
    New Page     login.html
    Fill Text    id=benutzer    ${benutzer}
    Fill Text    id=passwort    ${passwort}
    Click        id=anmelden
```

```robot falsch
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Anmelden zeigt den Gruß
    VAR    ${benutzer}    anna
    VAR    ${passwort}    geheim
    New Page     login.html
    Fill Text    id=benutzer    ${benutzer}
    Fill Text    id=passwort    ${passwort}
    Click        id=anmelden
    Get Text     id=gruss    ==    Hallo ${benutzer}

Falsches Passwort wird abgelehnt
    VAR    ${benutzer}    anna
    VAR    ${passwort}    geheim
    New Page     login.html
    Fill Text    id=benutzer    ${benutzer}
    Fill Text    id=passwort    ${passwort}
    Click        id=anmelden
    Get Text     id=gruss    ==    Hallo anna
```

```markdown merksatz
Ein guter Test hängt von keinem anderen ab. Er bringt seine Daten mit und läuft auch allein.
```

## Herausforderung: Betrag vergleichen und melden {id=herausforderung-betrag-vergleichen typ=schreiben sprache=robot niveau=sicher}

**Aufgabe:** Schreib den Test `Betrag bleibt gleich` ohne Vorlage:

- Er liest die Summe im Warenkorb (`warenkorb.html`, `id=summe`) in eine Variable.
- Er vergleicht sie mit dem Betrag auf der Zahlungsseite (`zahlung.html`, `id=betrag`).
- Er setzt mit `Set Test Message` die Meldung `Geprüft mit 55 EUR`. Der Betrag kommt aus der Variablen.

```robot start
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
# Test „Betrag bleibt gleich“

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
Die Variable gilt im ganzen Test, auch nach dem Wechsel auf die andere Seite und in der Meldung am Ende.
```

```python check
t = test("Betrag bleibt gleich")
pruefe(t is not None, f"Der Test soll „Betrag bleibt gleich“ heißen. Gefunden: {namen()}")
pruefe(t["status"] == "PASS", f"Dein Test ist rot: {t['message']}")
pruefe(t["message"] == "Geprüft mit 55 EUR", f"Die Meldung des Tests soll „Geprüft mit 55 EUR“ sein, sie ist „{t['message']}“.")
pruefe(rote_auf("zahlung.html", {">55 EUR<": ">65 EUR<"}), "Steht auf der Zahlungsseite ein anderer Betrag, wäre dein Test trotzdem grün.")
pruefe("55" not in code, "Im Test steht noch eine feste Zahl. Nimm überall die Variable.")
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
    Set Test Message    Geprüft mit ${summe}
```

```robot richtig
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Betrag bleibt gleich
    New Page    warenkorb.html
    ${summe}=    Get Text    id=summe
    New Page    zahlung.html
    ${betrag}=    Get Text    id=betrag
    Should Be Equal    ${betrag}    ${summe}
    Set Test Message    Geprüft mit ${betrag}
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
    Set Test Message    Geprüft mit 55 EUR
```

```robot falsch
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Betrag bleibt gleich
    New Page    warenkorb.html
    ${summe}=    Get Text    id=summe
    New Page    zahlung.html
    Set Test Message    Geprüft mit ${summe}
```

```markdown merksatz
Eine Meldung mit dem gelesenen Wert hilft später im Report: Du siehst, womit der Test gerechnet hat.
```

## Wiederholung {typ=karten}

```robot karte
*** Test Cases ***
Eins
    VAR    ${A}    erster    scope=SUITE
Zwei
    Log To Console    ${A}
```

```robot karte
*** Test Cases ***
Liste
    VAR    @{teile}    x    y    z
    Log To Console    ${teile}[1]
```

## Einstufung: Gültigkeit {id=einstufung-gueltigkeit typ=bug sprache=robot zweck=einstufung}

**Aufgabe:** Der zweite Test scheitert mit `Variable '${KUNDE}' not found.` Mach beide Tests grün, ohne einen Test zu löschen.

```robot start
*** Test Cases ***
Kunde anlegen
    VAR    ${KUNDE}    K-1001

Kunde prüfen
    Should Start With    ${KUNDE}    K-
```

```python check
pruefe(len(tests) == 2, "Beide Tests bleiben.")
auswahl = []
for t in tests:
    auswahl.append(t['message'])
pruefe(alle_gruen(), f"Beide Tests sollen grün sein: {auswahl}")
```

```robot loesung
*** Test Cases ***
Kunde anlegen
    VAR    ${KUNDE}    K-1001    scope=SUITE

Kunde prüfen
    Should Start With    ${KUNDE}    K-
```

```robot falsch
*** Test Cases ***
Kunde anlegen
    VAR    ${KUNDE}    K-1001    scope=TEST

Kunde prüfen
    Should Start With    ${KUNDE}    K-
```
