---
titel: Log und Report lesen
dauer_min: 35
version: 3
fuehrt_ein: [rf-log]
ziele:
  - Im Log ablesen, welcher Schritt mit welchen Werten lief und wo ein Test scheiterte, auch in einem eigenen Keyword
  - Einen Web-Test reparieren, wenn sich auf der Seite ein Name geändert hat
  - Mit Log und Set Test Message eigene Meldungen für Log und Report schreiben
---

## Konsole, Log und Report {id=konsole-log-und-report typ=info}

Nach jedem Lauf schreibt Robot Framework drei Dateien:

| Datei | Inhalt |
| --- | --- |
| `output.xml` | alles, was passiert ist, für Maschinen |
| `log.html` | jeder Test mit jedem Schritt, seinen Argumenten und Meldungen |
| `report.html` | die Übersicht: welche Tests grün und rot sind, mit ihrer Meldung |

In der App liest du dasselbe unter der Konsole: **„Log: jeder Schritt mit Argumenten und Meldungen“** aufklappen. Dort steht pro Test sein Status und darunter jeder Schritt. Ein Schritt nach einem Fehler steht dort mit `NOT RUN`.

Eigene Meldungen schreibst du mit diesen Keywords aus BuiltIn:

```robot
*** Test Cases ***
Anmeldung protokollieren
    ${benutzer}=    Set Variable    admin
    Log    Benutzer: ${benutzer}
    Log Many    Umgebung    INT
    Log    Passwort läuft bald ab    level=WARN
    Set Test Message    Angemeldet als ${benutzer}
```

- `Log` schreibt eine Meldung ins Log, Stufe `INFO`. Mit `level=WARN` wird es eine Warnung, die zusätzlich in der Konsole erscheint.
- `Log Many` schreibt jedes Argument als eigene Meldung.
- `Set Test Message` setzt die Meldung des Tests. Sie steht im Report neben dem Testnamen.
- `${benutzer}=    Set Variable    admin` protokolliert von selbst `${benutzer} = admin`.

```markdown hintergrund
Die Stufen von unten nach oben: `TRACE`, `DEBUG`, `INFO`, `WARN`, `ERROR`. Normal zeigt das Log ab `INFO`. Mit `robot --loglevel DEBUG tests.robot` erscheinen auch `DEBUG`-Meldungen.

`log.html` und `report.html` öffnest du auf deinem Rechner im Browser (Etappe „Lokal und im Team“). In der App zeigt das Log unter der Konsole dieselben Informationen.
```

## Wo steht der Wert? {id=wo-steht-der-wert typ=frage}

Ein Test ist rot mit `Anmeldung != Startseite`. Du willst wissen, welchen Wert `${titel}` hatte, bevor verglichen wurde. Wo findest du das am schnellsten?

```robot
*** Test Cases ***
Titel prüfen
    ${titel}=    Set Variable    Anmeldung
    Should Be Equal    ${titel}    Startseite
```

```text wahl-richtig
Im Log beim Schritt `Set Variable`: Dort steht `${titel} = Anmeldung`.
```

```text wahl
In der Zusammenfassung der Konsole.
---
Die Zusammenfassung zählt nur Tests: `1 test, 0 passed, 1 failed`. Werte stehen im Log.
```

```text wahl
Nirgends, dafür müsste man vorher ein `Log` einbauen.
---
Robot Framework protokolliert jede Zuweisung von selbst. Ein eigenes `Log` braucht es dafür nicht.
```

```markdown erklaerung
Jede Zuweisung mit `${name}=` landet im Log, und jeder Schritt steht dort mit seinen Argumenten. Die Fehlermeldung `Anmeldung != Startseite` steht außerdem am Schritt `Should Be Equal`, der rot markiert ist.
```

## Was steht nach dem Fehler im Log? {id=was-steht-nach-dem-fehler typ=frage niveau=einstieg,basis}

Welchen Status zeigt das Log für den dritten Schritt?

```robot
*** Test Cases ***
Nach Fehler
    Log    eins
    Should Be Equal    1    2
    Log    zwei
```

```text wahl-richtig
`NOT RUN`
```

```text wahl
`PASS`
---
Nach dem gescheiterten Schritt führt Robot Framework im selben Test nichts mehr aus. `zwei` wird nie geloggt.
```

```text wahl
`FAIL`
---
Rot ist nur der Schritt, der scheitert: `Should Be Equal`. Der dritte Schritt läuft gar nicht erst.
```

```markdown erklaerung
Das Log zeigt alle Schritte, auch die nicht ausgeführten. `Log    eins` ist `PASS`, `Should Be Equal` ist `FAIL` mit `1 != 2`, `Log    zwei` ist `NOT RUN`. So siehst du sofort, wie weit ein Test kam.
```

## Eine Warnung schreiben {id=eine-warnung-schreiben typ=luecke sprache=robot}

Der Test soll warnen, dass er mit Testdaten läuft. Die Warnung erscheint im Log und in der Konsole.

**Aufgabe:** Ersetze die Lücke so, dass `Log` eine Warnung schreibt. Lies danach die Konsole und das Log.

```robot start
*** Test Cases ***
Mit Testdaten
    Log    Läuft mit Testdaten    level=___
    Should Be Equal    admin    admin
```

```text tipp
Die Stufen heißen `INFO`, `WARN` und `ERROR`. Eine Warnung ist `WARN`.
```

```python check
t = test("Mit Testdaten")
pruefe(t is not None, "Der Test soll weiter „Mit Testdaten“ heißen.")
pruefe(t["status"] == "PASS", f"Der Test ist rot: {t['message']}")
warnungen = []
for m in meldungen(t):
    if m["stufe"] == "WARN":
        warnungen.append(m)
pruefe(warnungen, "Im Log steht noch keine Warnung. Setze level=WARN.")
```

```robot loesung
*** Test Cases ***
Mit Testdaten
    Log    Läuft mit Testdaten    level=WARN
    Should Be Equal    admin    admin
```

```robot falsch
*** Test Cases ***
Mit Testdaten
    Log    Läuft mit Testdaten    level=INFO
    Should Be Equal    admin    admin
```

```markdown merksatz
`Log    Text    level=WARN` schreibt eine Warnung. Warnungen stehen im Log und in der Konsole, normale Meldungen nur im Log.
```

## Fehler finden: zu viele Argumente für Log {id=fehler-finden-log-many typ=bug sprache=robot niveau=basis,sicher}

Der Test soll vier Werte protokollieren und scheitert mit `Argument 'level' got value 'QA' that cannot be converted to …`.

**Aufgabe:** Finde den Fehler. Alle vier Werte sollen ins Log, jeder als eigene Meldung.

```robot start
*** Test Cases ***
Werte protokollieren
    Log    Umgebung    QA    Benutzer    admin
```

```text tipp
`Log` hat nach der Meldung das Argument `level`. Das zweite Argument `QA` landet dort.
```

```text tipp
`Log Many` schreibt jedes Argument als eigene Meldung.
```

```python check
t = test("Werte protokollieren")
pruefe(t is not None, "Der Test soll weiter „Werte protokollieren“ heißen.")
pruefe(t["status"] == "PASS", f"Der Test ist noch rot: {t['message']}")
texte = texte(t)
treffer = []
for w in ["Umgebung", "QA", "Benutzer", "admin"]:
    treffer.append(w in texte)
pruefe(all(treffer), f"Jeder der vier Werte soll eine eigene Meldung sein. Im Log stehen: {texte}")
```

```robot loesung
*** Test Cases ***
Werte protokollieren
    Log Many    Umgebung    QA    Benutzer    admin
```

```robot richtig
*** Test Cases ***
Werte protokollieren
    Log    Umgebung
    Log    QA
    Log    Benutzer
    Log    admin
```

```robot falsch
*** Test Cases ***
Werte protokollieren
    Log    Umgebung QA Benutzer admin
```

```markdown merksatz
Argumente landen der Reihe nach in den Parametern eines Keywords. Für mehrere Meldungen auf einmal gibt es `Log Many`.
```

## Der Bruch liegt eine Ebene tiefer {id=bruch-eine-ebene-tiefer typ=bug sprache=robot}

Tests im Team rufen meist eigene Keywords auf, und die rufen wieder Keywords aus Libraries auf. Ist so ein Test rot, steht die Meldung am eigenen Keyword. Die Ursache liegt in einem Schritt darin: Im Log klappst du das Keyword auf, darunter ist genau ein Schritt rot. Eigene Keywords schreibst du erst im Block „Eigene Keywords“, hier liest du eins. `[Arguments]` nimmt den Wert entgegen, den der Test übergibt, hier als `${erwartet}`.

So sieht derselbe Test im echten `log.html` aus, wenn er auf deinem Rechner läuft (Etappe „Lokal und im Team“, hier ohne Zeitangaben). Der Test und das eigene Keyword sind rot, darunter ist genau ein Schritt rot: `Should Be Equal` mit `Anmeldung != Login`. Grün davor ist `Set Variable`, das lief durch.

![Ausschnitt aus log.html ohne Zeitangaben: Test „Anmeldung prüfen“ rot, darin das Keyword „Prüfe Seitentitel“ rot, darin „Set Variable“ grün und „Should Be Equal“ rot mit der Meldung Anmeldung != Login](bilder/log-html-verschachtelt.png)

**Aufgabe:** Starte den Test und such im Log den roten Schritt im Keyword `Prüfe Seitentitel`.

- Repariere ihn so, dass das Keyword mit dem Wert vergleicht, den der Test übergibt.
- Den Test selbst musst du nicht ändern.

```robot start
*** Test Cases ***
Anmeldung prüfen
    Prüfe Seitentitel    Anmeldung

*** Keywords ***
Prüfe Seitentitel
    [Arguments]    ${erwartet}
    ${titel}=    Set Variable    Anmeldung
    Should Be Equal    ${titel}    Login
```

```text tipp
Im Log steht unter `Prüfe Seitentitel` der rote Schritt `Should Be Equal` mit den Argumenten `${titel}` und `Login`. Der Test übergibt aber `Anmeldung`.
```

```text tipp
Statt des festen Werts `Login` gehört das Argument `${erwartet}` in den Vergleich.
```

```python check
t = test("Anmeldung prüfen")
pruefe(t is not None, "Der Test soll weiter „Anmeldung prüfen“ heißen.")
pruefe(t["status"] == "PASS", f"Der Test ist noch rot: {t['message']}")
pruefe(benutzt(t, "Prüfe Seitentitel"), "Der Test ruft weiter das Keyword Prüfe Seitentitel auf.")
pruefe(not ungeprueft(), "Im Keyword soll weiter verglichen werden: Lass Should Be Equal stehen.")
treffer = []
for a in argumente(t, "Should Be Equal"):
    treffer.append("${erwartet}" in a)
pruefe(any(treffer), "Vergleiche mit dem Wert aus dem Test: Nimm ${erwartet} statt eines festen Werts.")
```

```robot loesung
*** Test Cases ***
Anmeldung prüfen
    Prüfe Seitentitel    Anmeldung

*** Keywords ***
Prüfe Seitentitel
    [Arguments]    ${erwartet}
    ${titel}=    Set Variable    Anmeldung
    Should Be Equal    ${titel}    ${erwartet}
```

```robot richtig
*** Test Cases ***
Anmeldung prüfen
    Prüfe Seitentitel    Anmeldung

*** Keywords ***
Prüfe Seitentitel
    [Arguments]    ${erwartet}
    ${titel}=    Set Variable    Anmeldung
    Should Be Equal    ${erwartet}    ${titel}
```

```robot falsch
*** Test Cases ***
Anmeldung prüfen
    Prüfe Seitentitel    Anmeldung

*** Keywords ***
Prüfe Seitentitel
    [Arguments]    ${erwartet}
    ${titel}=    Set Variable    Anmeldung
    Should Be Equal    ${titel}    Anmeldung
```

```robot falsch
*** Test Cases ***
Anmeldung prüfen
    Prüfe Seitentitel    Anmeldung

*** Keywords ***
Prüfe Seitentitel
    [Arguments]    ${erwartet}
    ${titel}=    Set Variable    Anmeldung
```

```markdown merksatz
Steht die Meldung an einem eigenen Keyword, klapp es im Log auf: Der rote Schritt darin zeigt, was wirklich verglichen wurde.
```

## Eine Meldung aus dem Browser {id=meldung-aus-dem-browser typ=frage}

Bei Web-Tests kommen die Meldungen oft von der Browser Library. Sie sind länger, das Muster bleibt: Was wurde versucht, und woran ist es gescheitert? Ein Test im Team ist rot mit dieser Meldung:

```ausgabe
TimeoutError: locator.click: Timeout 10000ms exceeded.
Call log:
  - waiting for locator('id=kasse')
```

Was ist passiert?

```text wahl-richtig
Der Klick auf `id=kasse` hat 10 Sekunden auf das Element gewartet, und es kam nicht.
```

```text wahl
Der Browser ist abgestürzt.
---
Dann käme eine andere Meldung. `waiting for locator('id=kasse')` heißt: Der Browser lief und hat nach dem Element gesucht.
```

```text wahl
Der Test braucht einfach mehr Zeit.
---
Erst prüfen, ob es `id=kasse` auf der Seite überhaupt noch gibt. Oft hat sich der Selektor geändert, dann hilft mehr Zeit nicht.
```

```markdown erklaerung
Lies solche Meldungen von oben: `locator.click` ist der Schritt, `Timeout 10000ms exceeded` der Grund, `waiting for locator('id=kasse')` das gesuchte Element. Häufige Ursachen: Der Selektor passt nicht mehr, oder das Element lädt später. Wie du das untersuchst, zeigt der Block „Web-Grundlagen“.
```

## Fehler finden: der Knopf heißt jetzt anders {id=fehler-finden-knopf-heisst-anders typ=bug sprache=robot}

Gestern war dieser Test grün. Dann hat die Entwicklung die Anmeldung überarbeitet. Die Seite funktioniert, du kannst dich unten selbst anmelden. Der Test ist trotzdem rot.

**Aufgabe:** Starte den Test und such im Log den roten Schritt. Finde im HTML der Seite, wie der Knopf jetzt heißt, und repariere den Test.

```robot start
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Anmelden zeigt den Gruß
    New Page     login.html
    Get Title    ==    Shop - Login
    Fill Text    id=benutzer    anna
    Fill Text    id=passwort    geheim
    Click        id=login
    Get Text     id=gruss    ==    Hallo anna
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
Im Log ist genau ein Schritt rot: `Click`. Darunter steht `waiting for locator('id=login')`: Dieses Element gibt es auf der Seite nicht mehr.
```

```text tipp
Klapp unter der Seite das HTML auf und such den Knopf: `<button id="…">`. Was in den Anführungszeichen steht, gehört hinter `id=`.
```

```python check
pruefe(len(tests) == 1, f"Es soll bei einem Test bleiben. Gefunden: {namen()}")
pruefe(alle_gruen(), f"Der Test ist noch rot: {tests[0]['message']}")
pruefe(rote_auf("login.html", {">Hallo anna<": ">Fehler 500<"}), "Der Test prüft den Gruß nicht mehr. Repariere den Klick und lass die Prüfung stehen.")
```

```robot loesung
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Anmelden zeigt den Gruß
    New Page     login.html
    Get Title    ==    Shop - Login
    Fill Text    id=benutzer    anna
    Fill Text    id=passwort    geheim
    Click        id=anmelden
    Get Text     id=gruss    ==    Hallo anna
```

```robot richtig
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Anmelden zeigt den Gruß
    New Page     login.html
    Get Title    ==    Shop - Login
    Fill Text    id=benutzer    anna
    Fill Text    id=passwort    geheim
    Click        "Anmelden"
    Get Text     id=gruss    ==    Hallo anna
```

```robot richtig
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Anmelden zeigt den Gruß
    New Page     login.html
    Get Title    ==    Shop - Login
    Fill Text    id=benutzer    anna
    Fill Text    id=passwort    geheim
    Click        css=button
    Get Text     id=gruss    ==    Hallo anna
```

```robot falsch
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Anmelden zeigt den Gruß
    New Page     login.html
    Get Title    ==    Shop - Login
    Fill Text    id=benutzer    anna
    Fill Text    id=passwort    geheim
```

```robot falsch
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Anmelden zeigt den Gruß
    New Page     login.html
    Get Title    ==    Shop - Login
    Fill Text    id=benutzer    anna
    Fill Text    id=passwort    geheim
    Click        id=anmelden
```

```robot falsch
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Anmelden zeigt den Gruß
    New Page     login.html
    Get Title    ==    Shop - Login
    Fill Text    id=benutzer    anna
    Fill Text    id=passwort    geheim
    Click        id=Anmelden
    Get Text     id=gruss    ==    Hallo anna
```

```markdown merksatz
Roter Schritt im Log, dann das Element auf der Seite: So findest du heraus, ob sich nur ein Name geändert hat. Das ist der häufigste Grund für rote Web-Tests.
```

## Ein Test, der sich erklärt {id=ein-test-der-sich-erklaert typ=schreiben sprache=robot}

**Aufgabe:** Schreib den Test `Umgebung protokollieren`.

1. Speichere `INT` in `${umgebung}`.
2. Schreib mit `Log` die Meldung `Umgebung: INT`, mit der Variablen.
3. Prüfe mit `Should Be Equal`, dass `${umgebung}` den Wert `INT` hat.
4. Setze mit `Set Test Message` die Meldung `Geprüft auf INT`.

```robot start-einstieg
*** Test Cases ***
Umgebung protokollieren
    ${umgebung}=    Set Variable    INT
    Log    Umgebung: ___
    Should Be Equal    ${umgebung}    INT
    Set Test Message    Geprüft auf ___
```

```robot start
*** Test Cases ***
Umgebung protokollieren
    ${umgebung}=    Set Variable    INT
    # Log, Should Be Equal, Set Test Message
```

```robot start-sicher
*** Test Cases ***
# Test „Umgebung protokollieren“
```

```text tipp
In einer Meldung setzt Robot Framework Variablen ein: `Log    Umgebung: ${umgebung}`.
```

```text tipp
`Set Test Message    Geprüft auf ${umgebung}` steht am besten am Ende, nach der Prüfung.
```

```python check
t = test("Umgebung protokollieren")
pruefe(t is not None, "Der Test soll „Umgebung protokollieren“ heißen.")
pruefe(t["status"] == "PASS", f"Dein Test ist rot: {t['message']}")
texte = texte(t)
pruefe("Umgebung: INT" in texte, f"Im Log fehlt die Meldung „Umgebung: INT“. Im Log stehen: {texte}")
pruefe(benutzt(t, "Should Be Equal"), "Prüfe die Umgebung mit Should Be Equal.")
pruefe(t["message"] == "Geprüft auf INT", f"Die Meldung des Tests soll „Geprüft auf INT“ sein, sie ist „{t['message']}“.")
treffer = []
for a in argumente(t, "Log"):
    treffer.append("${umgebung}" in " ".join(a))
pruefe(any(treffer), "Setze in die Meldung von Log die Variable ${umgebung} ein, nicht den festen Text.")
```

```robot loesung
*** Test Cases ***
Umgebung protokollieren
    ${umgebung}=    Set Variable    INT
    Log    Umgebung: ${umgebung}
    Should Be Equal    ${umgebung}    INT
    Set Test Message    Geprüft auf ${umgebung}
```

```robot richtig
*** Test Cases ***
Umgebung protokollieren
    ${umgebung}    Set Variable    INT
    Log    Umgebung: ${umgebung}    level=INFO
    Should Be Equal    ${umgebung}    INT
    Set Test Message    Geprüft auf INT
```

```robot richtig
*** Test Cases ***
Umgebung protokollieren
    ${umgebung}=    Set Variable    INT
    BuiltIn.Log    Umgebung: ${umgebung}
    should be equal    ${umgebung}    INT
    Set Test Message    Geprüft auf ${umgebung}
```

```robot richtig
*** Test Cases ***
Umgebung protokollieren
	${umgebung}=	Set Variable	INT
	log	Umgebung: ${umgebung}
	Should Be Equal	${umgebung}	INT
	Set Test Message	Geprüft auf ${umgebung}
```

```robot falsch
*** Test Cases ***
Umgebung protokollieren
    ${umgebung}=    Set Variable    INT
    Log To Console    Umgebung: ${umgebung}
    Should Be Equal    ${umgebung}    INT
    Set Test Message    Geprüft auf ${umgebung}
```

```robot falsch
*** Test Cases ***
Umgebung protokollieren
    ${umgebung}=    Set Variable    INT
    Log    Umgebung: ${umgebung}
    Should Be Equal    ${umgebung}    INT
```

```robot falsch
*** Test Cases ***
Umgebung protokollieren
    ${umgebung}=    Set Variable    INT
    Log    Umgebung: INT
    Should Be Equal    ${umgebung}    INT
    Set Test Message    Geprüft auf ${umgebung}
```

```markdown merksatz
`Log` erklärt, was ein Test tut, `Set Test Message` fasst das Ergebnis für den Report zusammen. In beiden setzt Robot Framework Variablen ein.
```

## Herausforderung: Warnung und Meldung {id=herausforderung-warnung-und-meldung typ=schreiben sprache=robot niveau=sicher}

**Aufgabe:** Schreib den Test `Altes Passwort`.

1. Speichere `85` in `${tage}`, das Alter des Passworts in Tagen.
2. Prüfe mit `Should Be True    ${tage} < 90`, dass es jünger als 90 Tage ist.
3. Schreib die Warnung `Passwort ist 85 Tage alt`, mit `${tage}`.
4. Setze die Meldung `Passwort noch gültig`.

```robot start
*** Test Cases ***
# Test „Altes Passwort“
```

```text tipp
`Should Be True` rechnet den Ausdruck wie Python: `${tage} < 90` wird zu `85 < 90`.
```

```python check
t = test("Altes Passwort")
pruefe(t is not None, "Der Test soll „Altes Passwort“ heißen.")
pruefe(t["status"] == "PASS", f"Dein Test ist rot: {t['message']}")
pruefe(benutzt(t, "Should Be True"), "Prüfe das Alter mit Should Be True.")
warnungen = texte(t, "WARN")
pruefe("Passwort ist 85 Tage alt" in warnungen, f"Es fehlt die Warnung „Passwort ist 85 Tage alt“. Warnungen: {warnungen}")
pruefe(t["message"] == "Passwort noch gültig", f"Die Meldung des Tests soll „Passwort noch gültig“ sein, sie ist „{t['message']}“.")
```

```robot loesung
*** Test Cases ***
Altes Passwort
    ${tage}=    Set Variable    85
    Should Be True    ${tage} < 90
    Log    Passwort ist ${tage} Tage alt    level=WARN
    Set Test Message    Passwort noch gültig
```

```robot richtig
*** Test Cases ***
Altes Passwort
    ${tage}=    Set Variable    85
    Log    Passwort ist ${tage} Tage alt    WARN
    Should Be True    ${tage} < 90
    Set Test Message    Passwort noch gültig
```

```robot falsch
*** Test Cases ***
Altes Passwort
    ${tage}=    Set Variable    85
    Should Be True    ${tage} < 90
    Log    Passwort ist ${tage} Tage alt
    Set Test Message    Passwort noch gültig
```

```robot falsch
*** Test Cases ***
Altes Passwort
    ${tage}=    Set Variable    85
    Should Be True    ${tage} > 90
    Log    Passwort ist ${tage} Tage alt    level=WARN
    Set Test Message    Passwort noch gültig
```

```markdown merksatz
Warnungen markieren, was ein Mensch ansehen sollte, ohne den Test rot zu machen. Rot wird ein Test nur, wenn eine Prüfung scheitert.
```

## Wiederholung {typ=karten}

```robot karte
*** Test Cases ***
Konsole und Log
    Log    nur im Log
    Log To Console    in der Konsole
```

```robot karte
*** Test Cases ***
Meldung
    ${n}=    Set Variable    3
    Log To Console    ${n} Treffer
```

## Einstufung: Warnung ergänzen {id=einstufung-warnung-ergaenzen typ=luecke sprache=robot zweck=einstufung}

**Aufgabe:** Die Meldung soll als Warnung im Log stehen. Ersetze die Lücke.

```robot start
*** Test Cases ***
Speicherplatz
    Log    Nur noch 5 Prozent frei    ___
```

```python check
t = test("Speicherplatz")
pruefe(t is not None and t["status"] == "PASS", "Der Test soll grün sein.")
auswahl = []
for m in meldungen(t):
    if m["stufe"] == "WARN":
        auswahl.append(m)
pruefe(auswahl, "Im Log steht noch keine Warnung.")
```

```robot loesung
*** Test Cases ***
Speicherplatz
    Log    Nur noch 5 Prozent frei    level=WARN
```

```robot falsch
*** Test Cases ***
Speicherplatz
    Log    Nur noch 5 Prozent frei    level=DEBUG
```
