---
id: s2-b06-l04
titel: Warten statt schlafen
stufe: 2
block: 6
block_titel: Web-Tests verstehen
nummer: 4
dauer_min: 35
version: 2
fuehrt_ein: [rf-warten]
braucht: [print, strings, kommentare, variablen, zahlen, rechnen, bool, type, typumwandlung, objekte, methoden, f-strings, listen, index, len, in, listen-aendern, slicing, dict, get, tupel, sets, verschachtelt, vergleiche, bool-logik, if, einrueckung, for, range, while, schleifen-steuerung, zaehlmuster, assert, comprehensions, funktionen, return, parameter, scope, module, eigene-module, rf-testfall, rf-libraries, rf-ausfuehren, rf-log, rf-variablen, rf-listen-dicts, rf-gueltigkeit, rf-umgebungen, rf-keywords, rf-argumente, rf-resources, rf-projekt, rf-kontrollfluss, rf-setup, rf-tags, rf-daten, rf-browser, rf-devtools, rf-selektoren]
ziele:
  - Erklären, wie die Browser Library von selbst wartet und wie lange
  - Mit Wait For Elements State auf einen Zustand warten statt auf eine feste Zeit
  - Ein Sleep im Test durch ein passendes Warten ersetzen
---

## Warum Sleep keine Lösung ist {id=warum-sleep-keine-loesung typ=info}

Moderne Seiten laden Inhalte nach. Ein Test, der zu früh prüft, wird rot, obwohl die Anwendung in Ordnung ist. Die naheliegende Abhilfe ist eine Pause:

```robot
*** Test Cases ***
Mit fester Pause
    Click    id=laden
    Sleep    5s
    Get Text    id=status    ==    2 Bestellungen geladen
```

Das ist doppelt schlecht: Meist ist die Seite nach einer Sekunde fertig, der Test wartet trotzdem fünf. Und an einem langsamen Tag reichen fünf Sekunden nicht. Hundert solcher Pausen machen eine Suite langsam **und** wackelig.

Die Browser Library wartet von selbst:

- **Aktionen** wie `Click` und `Fill Text` warten, bis das Element da, sichtbar und bedienbar ist, höchstens bis zum **Timeout**. Standard sind 10 Sekunden, einstellbar beim Einbinden (`timeout=5s`) oder mit `Set Browser Timeout`.
- **Prüfungen** mit Operator, etwa `Get Text    id=status    ==    Fertig`, wiederholen sich bis zu einer Sekunde lang, bevor sie scheitern. Einstellbar beim Einbinden: `retry_assertions_for=5s`.
- Für alles andere gibt es **`Wait For Elements State`**: Es wartet auf einen Zustand wie `visible` (sichtbar), `hidden` (versteckt), `attached` (da), `detached` (weg) oder `enabled` (bedienbar). Auch hier gilt der strikte Modus: Der Selektor muss genau ein Element treffen. `css=.bestellung` bei zwei Bestellungen scheitert, `text=Bestellung 8` geht.

```robot
*** Settings ***
Library    Browser    timeout=10s    retry_assertions_for=5s

*** Test Cases ***
Mit Warten auf den Zustand
    Click    id=laden
    Wait For Elements State    css=.ladeanzeige    detached
    Get Text    id=status    ==    2 Bestellungen geladen
```

Der Übungsbrowser der App kennt dieselben Einstellungen. Auf der Übungsseite `bestellungen.html` erscheinen die Bestellungen 1,5 Sekunden nach dem Klick, solange zeigt die Seite eine Ladeanzeige.

```markdown hintergrund
Für Prüfungen außerhalb des Browsers, etwa ob eine Datei angekommen ist, gibt es in BuiltIn `Wait Until Keyword Succeeds    30s    2s    Datei Sollte Da Sein`: Es versucht ein Keyword alle zwei Sekunden, höchstens dreißig Sekunden lang.

Auf das Verschwinden einer Ladeanzeige zu warten klappt nur, wenn sie beim Warten schon da ist. Zeigt eine Anwendung sie erst einen Moment nach dem Klick, ist `detached` sofort erfüllt, und der Test prüft zu früh. Dann wartest du besser auf das Ergebnis selbst, etwa `Wait For Elements State    text=Bestellung 8    visible`.

Ein höherer Timeout macht einen kaputten Test nur langsamer rot. Wartet ein Test regelmäßig lange, steckt meist ein Problem in der Anwendung oder in der Testumgebung dahinter, das man melden sollte.
```

## Was zeigt die Konsole? {id=was-zeigt-die-konsole typ=vorhersage sprache=robot}

Die Bestellungen erscheinen 1,5 Sekunden nach dem Klick. Was schreibt der Test in die Konsole?

```robot code
*** Settings ***
Library    Uebungsbrowser    timeout=3s

*** Test Cases ***
Zweimal zählen
    New Page    bestellungen.html
    Click    id=laden
    ${n}=    Get Element Count    css=.bestellung
    Log To Console    sofort: ${n}
    Wait For Elements State    css=.ladeanzeige    detached
    ${n}=    Get Element Count    css=.bestellung
    Log To Console    danach: ${n}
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

```text denkfehler
sofort: 2
danach: 2
---
`Get Element Count` ohne Operator zählt sofort, ohne zu warten. Gewartet wird nur bei Aktionen, bei Prüfungen mit Operator und mit Wait-Keywords.
```

```text denkfehler
sofort: 0
danach: 0
---
`Wait For Elements State` wartet, bis die Ladeanzeige weg ist. Dann sind die Bestellungen da.
```

```markdown erklaerung
Ohne Operator liest `Get Element Count` einfach den Stand: direkt nach dem Klick noch keine Bestellung. `Wait For Elements State` wartet, bis die Ladeanzeige verschwunden ist; dann zählt es zwei.
```

## Zu kurz wiederholt {id=zu-kurz-wiederholt typ=frage}

Nach dem Klick auf „Starten“ wechselt der Status nach drei Sekunden von „Läuft“ auf „Fertig“. Die Library ist ohne Einstellungen eingebunden. Was passiert?

```robot
*** Settings ***
Library    Browser

*** Test Cases ***
Status prüfen
    Click    id=starten
    Get Text    id=status    ==    Fertig
```

```text wahl-richtig
`Get Text` wiederholt seine Prüfung eine Sekunde lang und scheitert dann mit „Läuft“ statt „Fertig“.
```

```text wahl
`Get Text` wartet bis zu 10 Sekunden, der Test ist grün.
---
Die 10 Sekunden gelten für Aktionen und das Finden des Elements. Das Element `id=status` ist sofort da. Die Prüfung seines Textes wiederholt sich standardmäßig nur eine Sekunde.
```

```text wahl
`Get Text` prüft genau einmal sofort nach dem Klick.
---
Prüfungen mit Operator wiederholt die Browser Library, aber nur bis `retry_assertions_for`, standardmäßig eine Sekunde.
```

```markdown erklaerung
Die Meldung lautet `Text 'Läuft' (str) should be 'Fertig' (str)`. Zwei Zeiten, zwei Zwecke: Der Timeout (10 Sekunden) gilt fürs Finden und Bedienen von Elementen, `retry_assertions_for` (1 Sekunde) für Prüfungen. Hier hilft `retry_assertions_for=5s` beim Einbinden oder ein `Wait For Elements State` vor der Prüfung.
```

## Sleep im Review {id=sleep-im-review typ=frage niveau=einstieg,basis}

Im Merge Request einer Kollegin steht `Sleep    3s` vor jeder Prüfung. Ihr Argument: „Damit ist der Test stabil.“ Was antwortest du?

```text wahl-richtig
Feste Pausen machen den Test langsam und nur scheinbar stabil. Besser auf den Zustand warten, den der Test braucht.
```

```text wahl
Das ist in Ordnung, drei Sekunden fallen nicht ins Gewicht.
---
Bei hundert Prüfungen sind es fünf Minuten pro Lauf. Und an einem langsamen Tag reichen drei Sekunden trotzdem nicht.
```

```text wahl
Sie soll stattdessen `Sleep    10s` nehmen, dann ist es sicher.
---
Damit wird der Test noch langsamer, und sicher ist er immer noch nicht. Es bleibt eine geratene Zeit.
```

```markdown erklaerung
Gewartet wird auf einen Zustand, nicht auf eine Uhrzeit: „bis die Ladeanzeige weg ist“ statt „drei Sekunden“. Dann ist der Test so schnell wie die Anwendung und wartet nur, wenn es nötig ist.
```

## Bis die Ladeanzeige weg ist {id=bis-die-ladeanzeige-weg-ist typ=luecke sprache=robot}

**Aufgabe:** Der Test soll warten, bis die Ladeanzeige verschwunden ist. Ersetze die Lücke durch den passenden Zustand.

```robot start
*** Settings ***
Library    Uebungsbrowser    timeout=3s

*** Test Cases ***
Laden abwarten
    New Page    bestellungen.html
    Click    id=laden
    Wait For Elements State    css=.ladeanzeige    ___
    Get Text    id=status    ==    2 Bestellungen geladen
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
Die Ladeanzeige wird aus der Seite entfernt. Der Zustand dafür ist das Gegenteil von `attached`.
```

```python check
rot = [(t["name"], t["message"]) for t in tests if t["status"] != "PASS"]
pruefe(len(tests) == 1 and not rot, f"Noch rot: {rot}")
pruefe(not fest_gewartet(), "Ohne Sleep: Warte auf den Zustand der Ladeanzeige.")
pruefe(benutzt(tests[0], "Wait For Elements State"), "Warte mit Wait For Elements State, bis die Ladeanzeige weg ist.")
pruefe(benutzt(tests[0], "Get Text"), "Die Prüfung mit Get Text gehört dazu: Sie zeigt, dass wirklich geladen wurde.")
```

```robot loesung
*** Settings ***
Library    Uebungsbrowser    timeout=3s

*** Test Cases ***
Laden abwarten
    New Page    bestellungen.html
    Click    id=laden
    Wait For Elements State    css=.ladeanzeige    detached
    Get Text    id=status    ==    2 Bestellungen geladen
```

```robot richtig
*** Settings ***
Library    Uebungsbrowser    timeout=3s

*** Test Cases ***
Laden abwarten
    New Page    bestellungen.html
    Click    id=laden
    Wait For Elements State    css=.ladeanzeige    hidden
    Get Text    id=status    ==    2 Bestellungen geladen
```

```robot falsch
*** Settings ***
Library    Uebungsbrowser    timeout=3s

*** Test Cases ***
Laden abwarten
    New Page    bestellungen.html
    Click    id=laden
    Sleep    2s
    Get Text    id=status    ==    2 Bestellungen geladen
```

```robot falsch
*** Settings ***
Library    Uebungsbrowser    timeout=3s

*** Test Cases ***
Laden abwarten
    New Page    bestellungen.html
    Click    id=laden
    Wait For Elements State    css=.ladeanzeige    detached
```

```robot falsch
*** Settings ***
Library    Uebungsbrowser    timeout=3s

*** Test Cases ***
Laden abwarten
    New Page    bestellungen.html
    Click    id=laden
    Wait For Elements State    css=.ladeanzeige    visible
    Get Text    id=status    ==    2 Bestellungen geladen
```

```markdown merksatz
`Wait For Elements State    <selektor>    detached` wartet, bis ein Element weg ist, etwa eine Ladeanzeige. `visible` wartet, bis eins erscheint.
```

## Fehler finden: die zu kurze Pause {id=fehler-finden-zu-kurze-pause typ=bug sprache=robot}

Der Test meldet ``Element count for selector `css=.bestellung` is '0' (int) should be '2' (int)``: Die Bestellungen waren noch nicht da.

**Aufgabe:** Ersetze die feste Pause durch ein Warten auf den Zustand, den der Test braucht.

```robot start
*** Settings ***
Library    Uebungsbrowser    timeout=3s

*** Test Cases ***
Bestellungen anzeigen
    New Page    bestellungen.html
    Click    id=laden
    Sleep    0.2s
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
Solange die Ladeanzeige da ist, fehlen die Bestellungen: `Wait For Elements State    css=.ladeanzeige    detached`.
```

```python check
rot = [(t["name"], t["message"]) for t in tests if t["status"] != "PASS"]
pruefe(len(tests) == 1 and not rot, f"Noch rot: {rot}")
pruefe(not fest_gewartet(), "Ohne Sleep: Warte auf einen Zustand.")
pruefe(steht_im_code("Wait For Elements State"), "Warte mit Wait For Elements State, bis die Ladeanzeige weg ist.")
```

```robot loesung
*** Settings ***
Library    Uebungsbrowser    timeout=3s

*** Test Cases ***
Bestellungen anzeigen
    New Page    bestellungen.html
    Click    id=laden
    Wait For Elements State    css=.ladeanzeige    detached
    Get Element Count    css=.bestellung    ==    2
```

```robot richtig
*** Settings ***
Library    Uebungsbrowser    timeout=3s

*** Test Cases ***
Bestellungen anzeigen
    New Page    bestellungen.html
    Click    id=laden
    Wait For Elements State    text=Bestellung 8    visible
    Get Element Count    css=.bestellung    ==    2
```

```robot falsch
*** Settings ***
Library    Uebungsbrowser    timeout=3s

*** Test Cases ***
Bestellungen anzeigen
    New Page    bestellungen.html
    Click    id=laden
    Sleep    2s
    Get Element Count    css=.bestellung    ==    2
```

```robot falsch
*** Settings ***
Library    Uebungsbrowser    timeout=3s

*** Test Cases ***
Bestellungen anzeigen
    New Page    bestellungen.html
    Click    id=laden
    Wait For Elements State    css=.ladeanzeige    attached
    Get Element Count    css=.bestellung    ==    2
```

```markdown merksatz
Statt einer geratenen Pause wartet der Test auf genau das, was er braucht. Er ist dann so schnell wie die Seite.
```

## Bestellungen laden {id=bestellungen-laden typ=schreiben sprache=robot}

**Aufgabe:** Schreib den Test `Bestellungen laden` für `bestellungen.html`: auf `id=laden` klicken, warten, bis die Ladeanzeige `css=.ladeanzeige` weg ist, dann prüfen, dass `id=status` den Text `2 Bestellungen geladen` hat und es zwei Bestellungen (`css=.bestellung`) gibt. Ohne Sleep.

```robot start-einstieg
*** Settings ***
Library    Uebungsbrowser    timeout=3s

*** Test Cases ***
Bestellungen laden
    New Page    bestellungen.html
    Click    id=laden
    ___    css=.ladeanzeige    detached
    Get Text    id=status    ==    2 Bestellungen geladen
    Get Element Count    css=.bestellung    ==    ___
```

```robot start
*** Settings ***
Library    Uebungsbrowser    timeout=3s

*** Test Cases ***
Bestellungen laden
    New Page    bestellungen.html
    Click    id=laden
    # warten, bis die Ladeanzeige weg ist; dann Status und Anzahl prüfen
```

```robot start-sicher
*** Settings ***
Library    Uebungsbrowser    timeout=3s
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
`Wait For Elements State    css=.ladeanzeige    detached` wartet, bis sie weg ist.
```

```text tipp
Danach `Get Text    id=status    ==    2 Bestellungen geladen` und `Get Element Count    css=.bestellung    ==    2`.
```

```python check
t = test("Bestellungen laden")
pruefe(t is not None and t["status"] == "PASS", f"Der Test fehlt oder ist rot: {t['message'] if t else [x['name'] for x in tests]}")
pruefe(not fest_gewartet(), "Ohne Sleep: Warte auf einen Zustand.")
for kw in ["Click", "Get Text", "Get Element Count"]:
    pruefe(benutzt(t, kw), f"Im Test fehlt {kw}.")
```

```robot loesung
*** Settings ***
Library    Uebungsbrowser    timeout=3s

*** Test Cases ***
Bestellungen laden
    New Page    bestellungen.html
    Click    id=laden
    Wait For Elements State    css=.ladeanzeige    detached
    Get Text    id=status    ==    2 Bestellungen geladen
    Get Element Count    css=.bestellung    ==    2
```

```robot richtig
*** Settings ***
Library    Uebungsbrowser    timeout=3s

*** Test Cases ***
Bestellungen laden
    New Page    bestellungen.html
    Click    id=laden
    Wait For Elements State    text=Bestellung 7    visible    timeout=5s
    Get Text    id=status    ==    2 Bestellungen geladen
    Get Element Count    css=.bestellung    ==    2
```

```robot falsch
*** Settings ***
Library    Uebungsbrowser    timeout=3s

*** Test Cases ***
Bestellungen laden
    New Page    bestellungen.html
    Click    id=laden
    Sleep    2s
    Get Text    id=status    ==    2 Bestellungen geladen
    Get Element Count    css=.bestellung    ==    2
```

```robot falsch
*** Settings ***
Library    Uebungsbrowser    timeout=3s

*** Test Cases ***
Bestellungen laden
    New Page    bestellungen.html
    Click    id=laden
    Get Text    id=status    ==    2 Bestellungen geladen
    Get Element Count    css=.bestellung    ==    2
```

```markdown merksatz
Erst handeln, dann auf den Zustand warten, dann prüfen. Das Warten steht genau dort, wo die Seite Zeit braucht.
```

## Herausforderung: länger wiederholen {id=herausforderung-laenger-wiederholen typ=schreiben sprache=robot niveau=sicher}

Manche Teams verzichten auf Warte-Keywords und lassen stattdessen jede Prüfung länger wiederholen.

**Aufgabe:** Schreib den Test `Status ohne Warte-Keyword`: auf `id=laden` klicken und prüfen, dass `id=status` den Text `2 Bestellungen geladen` bekommt, ohne `Wait For Elements State` und ohne `Sleep`. Stell dafür beim Einbinden ein, dass Prüfungen mindestens drei Sekunden lang wiederholt werden.

```robot start
*** Settings ***
Library    Uebungsbrowser    timeout=3s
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
`Library    Uebungsbrowser    timeout=3s    retry_assertions_for=3s`
```

```python check
rot = [(t["name"], t["message"]) for t in tests if t["status"] != "PASS"]
pruefe(len(tests) == 1 and not rot, f"Noch rot: {rot}")
pruefe(not fest_gewartet(), "Ohne Sleep: Warte auf einen Zustand.")
pruefe(not any(benutzt(t, "Wait For Elements State") for t in tests), "Ohne Wait For Elements State: Die Prüfung soll selbst länger wiederholen.")
pruefe("retry_assertions_for" in code, "Stell retry_assertions_for beim Einbinden ein.")
pruefe(not ungeprueft(), f"Diese Tests prüfen nichts mehr: {ungeprueft()}. Lass die Prüfungen stehen (Should …, Get … mit ==, Wait For …).")
```

```robot loesung
*** Settings ***
Library    Uebungsbrowser    timeout=3s    retry_assertions_for=3s

*** Test Cases ***
Status ohne Warte-Keyword
    New Page    bestellungen.html
    Click    id=laden
    Get Text    id=status    ==    2 Bestellungen geladen
```

```robot richtig
*** Settings ***
Library    Uebungsbrowser    timeout=3s    retry_assertions_for=5s

*** Test Cases ***
Status ohne Warte-Keyword
    New Page    bestellungen.html
    Click    id=laden
    Get Text    id=status    ==    2 Bestellungen geladen
```

```robot richtig
*** Settings ***
# ohne Wait For Elements State: jede Prüfung wiederholt sich drei Sekunden
Library    Uebungsbrowser    timeout=3s    retry_assertions_for=3s

*** Test Cases ***
Status ohne Warte-Keyword
    New Page    bestellungen.html
    Click    id=laden
    Get Text    id=status    ==    2 Bestellungen geladen
```

```robot falsch
*** Settings ***
Library    Uebungsbrowser    timeout=3s

*** Test Cases ***
Status ohne Warte-Keyword
    New Page    bestellungen.html
    Click    id=laden
    Evaluate    time.sleep(2)    modules=time
    Get Text    id=status    ==    2 Bestellungen geladen
    # retry_assertions_for
```

```robot falsch
*** Settings ***
Library    Uebungsbrowser    timeout=3s

*** Test Cases ***
Status ohne Warte-Keyword
    New Page    bestellungen.html
    Click    id=laden
    Get Text    id=status    ==    2 Bestellungen geladen
```

```markdown merksatz
`retry_assertions_for` verlängert das Wiederholen aller Prüfungen. Für einzelne langsame Stellen ist `Wait For Elements State` genauer.
```

## Wiederholung {typ=karten}

```robot karte
*** Test Cases ***
T
    Wait Until Keyword Succeeds    3x    10ms    Should Be Equal    a    a
    Log To Console    geschafft
```

```robot karte
*** Test Cases ***
T
    ${s}=    Run Keyword And Return Status    Should Be Equal    Läuft    Fertig
    Log To Console    ${s}
```

## Einstufung: Pause im Test {id=einstufung-pause-im-test typ=bug sprache=robot zweck=einstufung}

**Aufgabe:** Der Test scheitert, weil die Pause zu kurz ist. Ersetze sie durch ein Warten auf einen Zustand.

```robot start
*** Settings ***
Library    Uebungsbrowser    timeout=3s

*** Test Cases ***
Status nach dem Laden
    New Page    bestellungen.html
    Click    id=laden
    Sleep    0.3s
    Get Text    id=status    ==    2 Bestellungen geladen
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

```python check
rot = [(t["name"], t["message"]) for t in tests if t["status"] != "PASS"]
pruefe(len(tests) == 1 and not rot, f"Noch rot: {rot}")
pruefe(not fest_gewartet(), "Ohne Sleep: Warte auf einen Zustand.")
pruefe(benutzt(tests[0], "Get Text"), "Die Prüfung mit Get Text gehört dazu: Sie zeigt, dass wirklich geladen wurde.")
```

```robot loesung
*** Settings ***
Library    Uebungsbrowser    timeout=3s

*** Test Cases ***
Status nach dem Laden
    New Page    bestellungen.html
    Click    id=laden
    Wait For Elements State    css=.ladeanzeige    detached
    Get Text    id=status    ==    2 Bestellungen geladen
```

```robot richtig
*** Settings ***
Library    Uebungsbrowser    timeout=3s

*** Test Cases ***
Status nach dem Laden
    New Page    bestellungen.html
    Click    id=laden
    # statt Sleep: auf den Zustand warten
    Wait For Elements State    css=.ladeanzeige    detached
    Get Text    id=status    ==    2 Bestellungen geladen
```

```robot falsch
*** Settings ***
Library    Uebungsbrowser    timeout=3s

*** Test Cases ***
Status nach dem Laden
    New Page    bestellungen.html
    Click    id=laden
    Evaluate    time.sleep(2)    modules=time
    Get Text    id=status    ==    2 Bestellungen geladen
```

```robot falsch
*** Settings ***
Library    Uebungsbrowser    timeout=3s

*** Test Cases ***
Status nach dem Laden
    New Page    bestellungen.html
    Click    id=laden
    Wait For Elements State    css=.ladeanzeige    detached
```

```robot falsch
*** Settings ***
Library    Uebungsbrowser    timeout=3s

*** Test Cases ***
Status nach dem Laden
    New Page    bestellungen.html
    Click    id=laden
    Run Keyword    Sl${EMPTY}eep    2s
    Get Text    id=status    ==    2 Bestellungen geladen
```

```robot falsch
*** Settings ***
Library    Uebungsbrowser    timeout=3s

*** Test Cases ***
Status nach dem Laden
    New Page    bestellungen.html
    Click    id=laden
    Sleep    0.5s
    Get Text    id=status    ==    2 Bestellungen geladen
```

