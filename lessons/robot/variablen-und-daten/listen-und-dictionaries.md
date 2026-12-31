---
titel: Listen und Dictionaries
dauer_min: 30
version: 2
fuehrt_ein: [rf-listen-dicts]
ziele:
  - Listen mit @{…} und Dictionaries mit &{…} anlegen
  - Einzelne Einträge mit [Index] und [Schlüssel] lesen
  - Erklären, wann ${liste} und wann @{liste} als Argument passt
---

## Mehrere Werte in einer Variablen {id=mehrere-werte typ=info}

Wie in Python gibt es Listen und Dictionaries. Im Abschnitt `*** Variables ***` legt das Zeichen vor der Klammer fest, was entsteht:

```robot
*** Variables ***
@{UMGEBUNGEN}    DEV    QA    PROD
&{ADMIN}         name=anna    rolle=admin

*** Test Cases ***
Zugriff
    Log To Console    ${UMGEBUNGEN}[1]
    Log To Console    ${ADMIN}[rolle]
    Log To Console    ${UMGEBUNGEN}[-1]
    Log Many    @{UMGEBUNGEN}
```

| Python | Robot Framework |
| --- | --- |
| `umgebungen = ["DEV", "QA", "PROD"]` | `@{UMGEBUNGEN}    DEV    QA    PROD` |
| `umgebungen[1]` | `${UMGEBUNGEN}[1]` |
| `admin = {"name": "anna", "rolle": "admin"}` | `&{ADMIN}    name=anna    rolle=admin` |
| `admin["rolle"]` | `${ADMIN}[rolle]` |

- Beim Anlegen sagt das Zeichen, was entsteht. Beim Lesen eines Eintrags steht immer `$` davor. Gezählt wird ab 0, `[-1]` ist der letzte Eintrag.
- Als Argument entscheidet das Zeichen: `${UMGEBUNGEN}` gibt die **ganze Liste als ein** Argument weiter, `@{UMGEBUNGEN}` packt sie aus, **jeder Eintrag wird ein eigenes** Argument.

Im Test baust du sie mit `Create List` und `Create Dictionary` aus BuiltIn. Für Dictionaries hat `Collections` passende Keywords, etwa `Dictionary Should Contain Key`.

```markdown hintergrund
`Log Many    @{UMGEBUNGEN}` ist dasselbe wie `Log Many    DEV    QA    PROD`. In Python entspricht das dem Stern: `print(*umgebungen)`.

Ein fehlender Schlüssel meldet `Dictionary '&{ADMIN}' has no key 'passwort'.`, ein zu großer Index `List '${UMGEBUNGEN}' has no item in index 3.`
```

## Was zeigt die Konsole? {id=was-zeigt-die-konsole typ=vorhersage sprache=robot}

```robot code
*** Variables ***
@{BROWSER}    chromium    firefox    webkit
&{ZUGANG}     benutzer=qa-bot    rolle=tester

*** Test Cases ***
Werte lesen
    Log To Console    ${BROWSER}[0]
    Log To Console    ${BROWSER}[-1]
    Log To Console    ${ZUGANG}[benutzer]
```

```text denkfehler
firefox
webkit
qa-bot
---
Listen zählen ab 0. `${BROWSER}[0]` ist der erste Eintrag, `chromium`.
```

```text denkfehler
chromium
chromium
qa-bot
---
`[-1]` zählt von hinten: der letzte Eintrag, `webkit`.
```

```text tipp
Schreib die Einträge von `@{BROWSER}` mit ihren Nummern auf, ab 0.
```

```text tipp
`[-1]` ist der letzte Eintrag. Bei `&{ZUGANG}` steht in der eckigen Klammer der Schlüssel, ausgegeben wird sein Wert.
```

```markdown erklaerung
`[0]` ist der erste Eintrag (`chromium`), `[-1]` der letzte (`webkit`), `[benutzer]` der Wert zum Schlüssel `benutzer` (`qa-bot`). Wie in Python: `browser[0]`, `browser[-1]`, `zugang["benutzer"]`.
```

## Ein Argument oder drei? {id=ein-argument-oder-drei typ=frage}

Was schreibt `Log Many` hier ins Log?

```robot
*** Variables ***
@{UMGEBUNGEN}    DEV    QA    PROD

*** Test Cases ***
Ausgeben
    Log Many    ${UMGEBUNGEN}
```

```text wahl-richtig
Eine einzige Meldung: `['DEV', 'QA', 'PROD']`
```

```text wahl
Drei Meldungen: `DEV`, `QA` und `PROD`
---
Das passiert mit `@{UMGEBUNGEN}`. `${UMGEBUNGEN}` gibt die Liste als **ein** Argument weiter.
```

```text wahl
Einen Fehler, weil eine Liste kein Argument sein kann.
---
Ein Argument darf jeder Wert sein, auch eine Liste. Sie kommt dann im Ganzen an.
```

```markdown erklaerung
Mit `${…}` kommt die Liste im Ganzen an, mit `@{…}` wird sie ausgepackt. `Log Many    @{UMGEBUNGEN}` schreibt drei Meldungen.
```

## Index oder Schlüssel? {id=index-oder-schluessel typ=frage niveau=einstieg,basis}

Welche Zeile liest die Rolle aus `&{ZUGANG}    benutzer=qa-bot    rolle=tester`?

```text wahl-richtig
`${ZUGANG}[rolle]`
```

```text wahl
`${ZUGANG}[1]`
---
Ein Dictionary hat keine Positionen, sondern Schlüssel. `[1]` sucht den Schlüssel `1` und meldet, dass es ihn nicht gibt.
```

```text wahl
`&{ZUGANG}[rolle]`
---
Beim Lesen eines Eintrags steht immer `$` davor, auch bei Listen und Dictionaries.
```

```markdown erklaerung
Einträge liest du immer mit `${NAME}[…]`: in Listen mit einer Position, in Dictionaries mit dem Schlüssel.
```

```robot probe
*** Variables ***
&{ZUGANG}    benutzer=qa-bot    rolle=tester

*** Test Cases ***
Probe
    Should Be Equal    {wahl}    tester
```

## Den zweiten Browser lesen {id=den-zweiten-browser-lesen typ=luecke sprache=robot}

**Aufgabe:** Der Test soll prüfen, dass der zweite Browser der Liste `firefox` ist. Ersetze die Lücke durch den richtigen Index.

```robot start
*** Variables ***
@{BROWSER}    chromium    firefox    webkit

*** Test Cases ***
Zweiter Browser
    Should Be Equal    ${BROWSER}[___]    firefox
```

```text tipp
Listen zählen ab 0: Der erste Eintrag hat den Index 0.
```

```python check
t = test("Zweiter Browser")
pruefe(t is not None and t["status"] == "PASS", f"Der Test ist noch rot: {t['message'] if t else ''}")
```

```robot loesung
*** Variables ***
@{BROWSER}    chromium    firefox    webkit

*** Test Cases ***
Zweiter Browser
    Should Be Equal    ${BROWSER}[1]    firefox
```

```robot falsch
*** Variables ***
@{BROWSER}    chromium    firefox    webkit

*** Test Cases ***
Zweiter Browser
    Should Be Equal    ${BROWSER}[2]    firefox
```

```markdown merksatz
`${LISTE}[1]` ist der zweite Eintrag. Wie in Python zählen Listen ab 0.
```

## Fehler finden: Zeichen vor der Klammer {id=fehler-finden-zeichen typ=bug sprache=robot}

Der Test soll drei Meldungen schreiben, eine pro Umgebung, und scheitert an der Länge.

**Aufgabe:** Mach den Test grün. Die Prüfung bleibt.

```robot start
*** Variables ***
${UMGEBUNGEN}    DEV    QA    PROD

*** Test Cases ***
Drei Umgebungen
    Length Should Be    ${UMGEBUNGEN}    3
    Log Many    @{UMGEBUNGEN}
```

```text tipp
Das Zeichen im Abschnitt `*** Variables ***` legt fest, was entsteht. `${…}` mit mehreren Werten wird ein Text.
```

```text tipp
Eine Liste legst du mit `@{…}` an.
```

```python check
t = test("Drei Umgebungen")
pruefe(t is not None, "Der Test soll weiter „Drei Umgebungen“ heißen.")
pruefe(benutzt(t, "Length Should Be"), "Die Prüfung mit Length Should Be bleibt.")
pruefe(t["status"] == "PASS", f"Der Test ist noch rot: {t['message']}")
auswahl = []
for m in meldungen(t):
    if m["text"] in ("DEV", "QA", "PROD"):
        auswahl.append(m["text"])
pruefe(auswahl == ["DEV", "QA", "PROD"], "Log Many soll drei Meldungen schreiben: DEV, QA und PROD.")
```

```robot loesung
*** Variables ***
@{UMGEBUNGEN}    DEV    QA    PROD

*** Test Cases ***
Drei Umgebungen
    Length Should Be    ${UMGEBUNGEN}    3
    Log Many    @{UMGEBUNGEN}
```

```robot falsch
*** Variables ***
@{UMGEBUNGEN}    DEV    QA    PROD

*** Test Cases ***
Drei Umgebungen
    Length Should Be    ${UMGEBUNGEN}    3
    Log Many    ${UMGEBUNGEN}
```

```markdown merksatz
Im Abschnitt `*** Variables ***` macht `@{…}` eine Liste und `&{…}` ein Dictionary. Mit `${…}` und mehreren Werten entsteht ein einziger Text.
```

## Ein Kunde, ein Dictionary {id=ein-kunde-ein-dictionary typ=schreiben sprache=robot}

Name und Passwort gehören zusammen. Als Dictionary bleiben sie es auch in den Testdaten.

**Aufgabe:** Schreib den Test `Anmelden zeigt den Gruß` mit einem Dictionary:

- `&{KUNDE}` mit `name=anna` und `passwort=geheim` unter `*** Variables ***`.
- Im Test kommen Name und Passwort aus `${KUNDE}`, auch im Gruß.

```robot start-einstieg
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Variables ***
&{KUNDE}    name=anna    passwort=___

*** Test Cases ***
Anmelden zeigt den Gruß
    New Page     login.html
    Fill Text    id=benutzer    ${KUNDE}[name]
    Fill Text    id=passwort    ${KUNDE}[___]
    Click        id=anmelden
    Get Text     id=gruss    ==    Hallo ${KUNDE}[___]
```

```robot start
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Variables ***
&{KUNDE}    name=anna    passwort=geheim

*** Test Cases ***
Anmelden zeigt den Gruß
    New Page     login.html
    # Beide Felder füllen, anmelden, Gruß prüfen
```

```robot start-sicher
*** Settings ***
Library    Uebungsbrowser    timeout=2s

# &{KUNDE} anlegen, Test „Anmelden zeigt den Gruß“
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
`${KUNDE}[name]` liest den Wert zum Schlüssel `name`. Er darf auch mitten im Text stehen: `Hallo ${KUNDE}[name]`.
```

```text tipp
Beim Anlegen steht `&` davor, beim Lesen `$`: `Fill Text    id=passwort    ${KUNDE}[passwort]`.
```

```python check
t = test("Anmelden zeigt den Gruß")
pruefe(t is not None, f"Der Test soll „Anmelden zeigt den Gruß“ heißen. Gefunden: {namen()}")
pruefe("&{KUNDE}" in code.split("*** Test Cases ***")[0], "Leg das Dictionary mit &{KUNDE} im Abschnitt *** Variables *** an.")
im_test = code.split("*** Test Cases ***")[1]
pruefe("anna" not in im_test and "geheim" not in im_test, "Im Test stehen noch feste Werte. Lies sie aus dem Dictionary: ${KUNDE}[name] und ${KUNDE}[passwort].")
pruefe(t["status"] == "PASS", f"Dein Test ist rot: {t['message']}")
pruefe(rote_auf("login.html", {">Hallo anna<": ">Fehler 500<"}), "Erscheint nach der Anmeldung ein anderer Text, wäre dein Test trotzdem grün. Prüf den Gruß in id=gruss.")
```

```robot loesung
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Variables ***
&{KUNDE}    name=anna    passwort=geheim

*** Test Cases ***
Anmelden zeigt den Gruß
    New Page     login.html
    Fill Text    id=benutzer    ${KUNDE}[name]
    Fill Text    id=passwort    ${KUNDE}[passwort]
    Click        id=anmelden
    Get Text     id=gruss    ==    Hallo ${KUNDE}[name]
```

```robot richtig
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Variables ***
&{KUNDE}    passwort=geheim    name=anna

*** Test Cases ***
Anmelden zeigt den Gruß
    New Page     login.html
    Fill Text    id=benutzer    ${KUNDE.name}
    Fill Text    id=passwort    ${KUNDE.passwort}
    Click        id=anmelden
    Get Text     id=gruss    ==    Hallo ${KUNDE.name}
```

```robot falsch
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Variables ***
@{KUNDE}    name=anna    passwort=geheim

*** Test Cases ***
Anmelden zeigt den Gruß
    New Page     login.html
    Fill Text    id=benutzer    ${KUNDE}[name]
    Fill Text    id=passwort    ${KUNDE}[passwort]
    Click        id=anmelden
    Get Text     id=gruss    ==    Hallo ${KUNDE}[name]
```

```robot falsch
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Variables ***
&{KUNDE}    name=anna    passwort=geheim

*** Test Cases ***
Anmelden zeigt den Gruß
    New Page     login.html
    Fill Text    id=benutzer    ${KUNDE}[name]
    Fill Text    id=passwort    ${KUNDE}[passwort]
    Click        id=anmelden
    Get Text     id=gruss    ==    Hallo anna
```

```robot falsch
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Variables ***
&{KUNDE}    name=anna    passwort=geheim

*** Test Cases ***
Anmelden zeigt den Gruß
    New Page     login.html
    Fill Text    id=benutzer    ${KUNDE}[name]
    Fill Text    id=passwort    ${KUNDE}[passwort]
    Click        id=anmelden
```

```markdown merksatz
`&{NAME}    schluessel=wert` legt ein Dictionary an. Gelesen wird ein Eintrag mit `${NAME}[schluessel]`.
```

## Herausforderung: Liste im Test bauen {id=herausforderung-liste-im-test typ=schreiben sprache=robot niveau=sicher}

**Aufgabe:** Schreib den Test `Rollen sammeln` ganz ohne Abschnitt `*** Variables ***`:

- Er baut mit `Create List` die Liste `tester`, `admin`, `gast`.
- Er hängt mit `Append To List` aus `Collections` den Eintrag `support` an.
- Er prüft mit `Length Should Be`, dass es 4 Einträge sind, und mit `Should Be Equal`, dass der letzte Eintrag `support` ist.

```robot start
*** Test Cases ***
# Test „Rollen sammeln“
```

```text tipp
`Append To List    ${rollen}    support` ändert die Liste selbst. Speichern musst du nichts.
```

```python check
t = test("Rollen sammeln")
pruefe(t is not None, "Der Test soll „Rollen sammeln“ heißen.")
for kw in ["Create List", "Append To List", "Length Should Be", "Should Be Equal"]:
    pruefe(benutzt(t, kw), f"Im Test fehlt noch {kw}.")
pruefe(t["status"] == "PASS", f"Dein Test ist rot: {t['message']}")
pruefe("[-1]" in code or "[3]" in code, "Lies den letzten Eintrag mit [-1] oder [3].")
```

```robot loesung
*** Settings ***
Library    Collections

*** Test Cases ***
Rollen sammeln
    ${rollen}=    Create List    tester    admin    gast
    Append To List    ${rollen}    support
    Length Should Be    ${rollen}    4
    Should Be Equal    ${rollen}[-1]    support
```

```robot richtig
*** Settings ***
Library    Collections

*** Test Cases ***
Rollen sammeln
    ${rollen}    Create List    tester    admin    gast
    Append To List    ${rollen}    support
    Should Be Equal    ${rollen}[3]    support
    Length Should Be    ${rollen}    4
```

```robot falsch
*** Settings ***
Library    Collections

*** Test Cases ***
Rollen sammeln
    ${rollen}=    Create List    tester    admin    gast    support
    Length Should Be    ${rollen}    4
    Should Be Equal    ${rollen}[-1]    support
```

```markdown merksatz
`Append To List` ändert die Liste selbst, wie `liste.append()` in Python. Danach enthält dieselbe Variable den neuen Eintrag.
```

## Wiederholung {typ=karten}

```robot karte
*** Variables ***
@{ZAHLEN}    eins    zwei    drei

*** Test Cases ***
Index
    Log To Console    ${ZAHLEN}[2]
```

```robot karte
*** Variables ***
&{FARBE}    rot=FF0000    gruen=00FF00

*** Test Cases ***
Schlüssel
    Log To Console    ${FARBE}[gruen]
```

## Einstufung: Eintrag lesen {id=einstufung-eintrag-lesen typ=luecke sprache=robot zweck=einstufung}

**Aufgabe:** Die Konsole soll `tester` zeigen. Ersetze die Lücke.

```robot start
*** Variables ***
&{ZUGANG}    benutzer=qa-bot    rolle=tester

*** Test Cases ***
Rolle zeigen
    Log To Console    ___
```

```python check
pruefe("tester" in ausgabe, "In der Konsole soll „tester“ stehen.")
pruefe("${ZUGANG}[rolle]" in code, "Lies die Rolle aus dem Dictionary: ${ZUGANG}[rolle].")
```

```robot loesung
*** Variables ***
&{ZUGANG}    benutzer=qa-bot    rolle=tester

*** Test Cases ***
Rolle zeigen
    Log To Console    ${ZUGANG}[rolle]
```

```robot falsch
*** Variables ***
&{ZUGANG}    benutzer=qa-bot    rolle=tester

*** Test Cases ***
Rolle zeigen
    Log To Console    tester
```
