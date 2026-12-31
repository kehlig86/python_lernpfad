---
titel: Entscheidungen mit if
dauer_min: 30
version: 1
fuehrt_ein: [vergleiche, bool-logik, if, einrueckung]
ziele:
  - Werte mit ==, !=, <, >, <= und >= vergleichen
  - Mit if, elif und else entscheiden, welcher Code läuft, und dabei richtig einrücken
  - Bedingungen mit and, or und not verknüpfen
---

## Ein Test entscheidet {id=ein-test-entscheidet typ=info niveau=einstieg}

Jeder Test trifft Entscheidungen: Ist die Antwort da? Ist sie schnell genug? Dafür **vergleicht** Python zwei Werte. Das Ergebnis ist immer `True` oder `False`.

```python
status = 200
print(status == 200)   # True: gleich
print(status != 200)   # False: ungleich
print(status < 300)    # True: kleiner
```

Achtung: `==` vergleicht, `=` legt einen Wert ab. Ein einzelnes `=` in einem Vergleich ist ein Syntaxfehler.

## if, elif, else {id=if-elif-else typ=info}

Mit `if` läuft Code nur, wenn eine Bedingung `True` ist. `elif` prüft die nächste Bedingung, `else` fängt alles Übrige auf. Python geht von oben nach unten und nimmt **nur den ersten** Zweig, der zutrifft.

```python
antwortzeit = 850
if antwortzeit < 500:
    print("schnell")
elif antwortzeit < 1000:
    print("in Ordnung")
else:
    print("zu langsam")
```

Hinter jede Bedingung kommt ein Doppelpunkt. Was zum Zweig gehört, ist mit **4 Leerzeichen eingerückt**. Die erste Zeile ohne Einrückung gehört nicht mehr dazu.

| Vergleich | Bedeutung |
| --- | --- |
| `==` / `!=` | gleich / ungleich |
| `<` / `>` | kleiner / größer |
| `<=` / `>=` | kleiner oder gleich / größer oder gleich |

Mehrere Bedingungen verknüpfst du mit `and` (beide müssen stimmen), `or` (eine reicht) und `not` (kehrt um): `if status == 200 and antwortzeit < 1000:`

```markdown hintergrund
Andere Sprachen fassen Blöcke in `{ }` ein. Python nutzt dafür die Einrückung: Sie ist nicht Schönheit, sondern Teil der Sprache. Darum meldet Python einen `IndentationError`, wenn die Einrückung nicht passt. Der Editor rückt nach einem Doppelpunkt von selbst ein; die Tab-Taste setzt 4 Leerzeichen.

`and` wird vor `or` ausgewertet, wie Punkt vor Strich. Klammern machen die Absicht sichtbar: `if a or (b and c):`.
```

## Was gibt der Code aus? {id=was-gibt-der-code-aus typ=vorhersage}

Lies den Code von oben nach unten. Welche Zweige laufen?

```python code
fehler = 3
if fehler == 0:
    print("grün")
elif fehler < 5:
    print("gelb")
elif fehler < 10:
    print("orange")
else:
    print("rot")
print("Fehler:", fehler)
```

```text denkfehler
gelb
orange
Fehler: 3
---
`3 < 10` stimmt zwar auch, aber Python nimmt nur den **ersten** Zweig, der zutrifft. Danach springt es hinter das ganze `if`.
```

```text denkfehler
gelb
---
Die letzte Zeile ist nicht eingerückt. Sie gehört nicht zum `if` und läuft immer.
```

```text tipp
Prüf die Bedingungen von oben nach unten mit `fehler = 3`. Bei der ersten, die stimmt, hörst du auf.
```

```text tipp
Python nimmt nur den ersten zutreffenden Zweig. Die letzte Zeile ist nicht eingerückt und läuft immer.
```

```markdown erklaerung
`fehler == 0` ist `False`, `fehler < 5` ist `True`: Es läuft nur der Zweig mit `gelb`. Die letzte Zeile steht ohne Einrückung und läuft danach in jedem Fall.
```

## and, or, not {id=and-or-not typ=vorhersage niveau=einstieg}

Was gibt der Code aus? Rechne jede Bedingung Stück für Stück aus.

```python code
umgebung = "INT"
version = 3
print(umgebung == "INT" and version > 3)
print(umgebung == "INT" or version > 3)
print(not umgebung == "PROD")
```

```text denkfehler
True
True
True
---
`version > 3` ist bei `3` falsch: `>` heißt echt größer. Bei `and` müssen beide Seiten stimmen, also `False`.
```

```text denkfehler
False
True
False
---
`umgebung == "PROD"` ist `False`, `not` kehrt das um: `True`.
```

```text tipp
Rechne jeden Vergleich einzeln zu `True` oder `False` aus, bevor du `and`, `or` oder `not` anwendest.
```

```text tipp
`and` braucht beide Seiten wahr, `or` nur eine. `>` heißt echt größer: `3 > 3` ist `False`.
```

```markdown erklaerung
`and`: beide Seiten `True`, sonst `False`. `or`: eine Seite `True` reicht. `not` dreht `True` und `False` um.
```

## Fehler finden: Ticket bei jedem Lauf {id=fehler-finden-ticket typ=bug}

Ein Ticket soll nur entstehen, wenn ein Test fehlgeschlagen ist. Trotzdem erscheint `Ticket anlegen` auch bei 0 Fehlschlägen.

**Aufgabe:** Führe den Code aus und überlege, welche Zeilen zum `if` gehören. Repariere den Fehler.

```python start
fehlschlaege = 0
if fehlschlaege > 0:
    print("Test wiederholen")
print("Ticket anlegen")
print("Lauf beendet")
```

```text tipp
Zum `if` gehören nur die eingerückten Zeilen darunter. Welche Zeile sollte auch dazugehören?
```

```text tipp
Rück die Zeile `print("Ticket anlegen")` um 4 Leerzeichen ein, genau wie die Zeile darüber. `Lauf beendet` bleibt links.
```

```python check
pruefe("Ticket anlegen" not in ausgabe, "Bei 0 Fehlschlägen erscheint noch Ticket anlegen. Gehört die Zeile zum if?")
pruefe("Lauf beendet" in ausgabe, "Lauf beendet soll immer erscheinen. Lass diese Zeile ohne Einrückung.")
fall = nochmal(fehlschlaege=2)
pruefe("Ticket anlegen" in fall.ausgabe, "Bei 2 Fehlschlägen fehlt Ticket anlegen. Lösch die Zeile nicht, rück sie ein.")
pruefe("Test wiederholen" in fall.ausgabe, "Bei 2 Fehlschlägen fehlt Test wiederholen.")
```

```python loesung
fehlschlaege = 0
if fehlschlaege > 0:
    print("Test wiederholen")
    print("Ticket anlegen")
print("Lauf beendet")
```

```python falsch
fehlschlaege = 0
if fehlschlaege > 0:
    print("Test wiederholen")
print("Lauf beendet")
```

```python falsch
fehlschlaege = 0
if fehlschlaege > 0:
    print("Test wiederholen")
    print("Ticket anlegen")
    print("Lauf beendet")
```

```markdown merksatz
Zum `if` gehört, was eingerückt ist. Die erste Zeile ohne Einrückung läuft immer.
```

## Grenze anpassen {id=grenze-anpassen typ=aendern}

Bisher galt: Unter 1000 ms ist die Antwort schnell genug. Die neue Vorgabe ist großzügiger.

**Aufgabe:** Ändere die Bedingung so, dass Antwortzeiten **bis einschließlich 1500 ms** als `PASS` zählen. Alles darüber bleibt `FAIL`.

```python start
antwortzeit = 1200
if antwortzeit < 1000:
    print("PASS")
else:
    print("FAIL")
```

```text tipp
Es ändert sich nur die Zeile mit `if`: die Zahl und das Zeichen davor.
```

```text tipp
„Bis einschließlich 1500“ heißt: 1500 zählt noch dazu. Dafür gibt es `<=`.
```

```python check
pruefe("PASS" in ausgabe, "Bei 1200 ms soll PASS erscheinen.")
pruefe("PASS" in nochmal(antwortzeit=1500).ausgabe, "Bei genau 1500 ms soll noch PASS erscheinen. < schließt die Grenze aus, <= schließt sie ein.")
pruefe("FAIL" in nochmal(antwortzeit=1501).ausgabe, "Bei 1501 ms soll FAIL erscheinen.")
```

```python loesung
antwortzeit = 1200
if antwortzeit <= 1500:
    print("PASS")
else:
    print("FAIL")
```

```python falsch
antwortzeit = 1200
if antwortzeit < 1500:
    print("PASS")
else:
    print("FAIL")
```

```python falsch
antwortzeit = 1200
if antwortzeit <= 1000:
    print("PASS")
else:
    print("FAIL")
```

```python richtig
antwortzeit = 1200
if antwortzeit < 1501:
    print("PASS")
else:
    print("FAIL")
```

```markdown merksatz
`<` schließt die Grenze aus, `<=` schließt sie ein. Prüf eine Grenze immer mit genau dem Grenzwert.
```

## Status einer Testumgebung {id=status-einer-testumgebung typ=schreiben}

Der Nachtlauf meldet pro Umgebung zwei Werte: wie viele Tests fehlgeschlagen sind und wie lange der Lauf gedauert hat.

**Aufgabe:** Gib den Status aus, etwa `Status: grün`. Die Regeln, in dieser Reihenfolge:

- mindestens ein Fehler: `rot`
- sonst mehr als 600 Sekunden Laufzeit: `gelb`
- sonst: `grün`

Die Daten stehen in `fehler = 0` und `laufzeit = 420`.

```python start-einstieg
fehler = 0
laufzeit = 420
if fehler > ___:
    status = "rot"
elif laufzeit ___ 600:
    status = "gelb"
else:
    status = ___
print("Status:", status)
```

```python start
fehler = 0
laufzeit = 420
# rot bei Fehlern, gelb über 600 Sekunden, sonst grün
```

```python start-sicher
# Dein Code
```

```text tipp
Leg den Status in einer Variable ab und gib ihn am Ende einmal aus: `print("Status:", status)`.
```

```text tipp
Die Reihenfolge zählt: Rot muss zuerst geprüft werden. Sonst wird ein langer Lauf mit Fehlern nur gelb.
```

```text tipp
„Mehr als 600“ heißt `laufzeit > 600`. Genau 600 Sekunden ist noch grün.
```

```python check
pruefe("Status:" in ausgabe, "Gib den Status mit print aus, etwa Status: grün.")
for f, l, soll in [(0, 420, "grün"), (2, 420, "rot"), (0, 601, "gelb"), (0, 600, "grün"), (3, 900, "rot")]:
    fall = nochmal(fehler=f, laufzeit=l)
    pruefe(f"Status: {soll}" in fall.ausgabe, f"Bei fehler = {f} und laufzeit = {l} soll Status: {soll} erscheinen.")
```

```python loesung
fehler = 0
laufzeit = 420
if fehler > 0:
    status = "rot"
elif laufzeit > 600:
    status = "gelb"
else:
    status = "grün"
print("Status:", status)
```

```python falsch
fehler = 0
laufzeit = 420
if laufzeit > 600:
    status = "gelb"
elif fehler > 0:
    status = "rot"
else:
    status = "grün"
print("Status:", status)
```

```python falsch
fehler = 0
laufzeit = 420
if fehler > 0:
    status = "rot"
elif laufzeit >= 600:
    status = "gelb"
else:
    status = "grün"
print("Status:", status)
```

```python falsch
fehler = 0
laufzeit = 420
print("Status: grün")
```

```python richtig
fehler = 0
laufzeit = 420
status = "grün"
if laufzeit > 600:
    status = "gelb"
if fehler > 0:
    status = "rot"
print("Status:", status)
```

```markdown merksatz
Die wichtigste Bedingung zuerst: Python nimmt den ersten Zweig, der zutrifft, und überspringt den Rest.
```

## Herausforderung: Freigabe für PROD {id=herausforderung-freigabe-prod typ=schreiben niveau=sicher}

Auf DEV, INT und QA darf jederzeit ausgerollt werden. Auf PROD nur, wenn die Tests grün sind **und** eine Freigabe vorliegt.

**Aufgabe:** Gib je nach Lage genau eine dieser Zeilen aus:

- `Deploy erlaubt`
- `Deploy gesperrt: Tests rot` (PROD, Tests nicht grün)
- `Deploy gesperrt: Freigabe fehlt` (PROD, Tests grün, keine Freigabe)

```python start
umgebung = "PROD"
tests_gruen = True
freigabe = False
# Dein Code
```

```text tipp
Erlaubt ist: nicht PROD **oder** (Tests grün **und** Freigabe). Den Rest unterscheidest du mit `elif` und `else`.
```

```text tipp
Sind die Tests rot, ist das der Grund, auch wenn die Freigabe ebenfalls fehlt. Prüf `not tests_gruen` vor der Freigabe.
```

```python check
faelle = [
    ("DEV", False, False, "Deploy erlaubt"),
    ("PROD", True, True, "Deploy erlaubt"),
    ("PROD", False, True, "Deploy gesperrt: Tests rot"),
    ("PROD", False, False, "Deploy gesperrt: Tests rot"),
    ("PROD", True, False, "Deploy gesperrt: Freigabe fehlt"),
    ("QA", True, False, "Deploy erlaubt"),
]
for u, t, f, soll in faelle:
    zeilen = zeilen_von(nochmal(umgebung=u, tests_gruen=t, freigabe=f).ausgabe)
    pruefe(zeilen == [soll], f"Bei umgebung = {u!r}, tests_gruen = {t}, freigabe = {f} soll genau {soll} erscheinen, nicht {zeilen}.")
```

```python loesung
umgebung = "PROD"
tests_gruen = True
freigabe = False
if umgebung != "PROD" or (tests_gruen and freigabe):
    print("Deploy erlaubt")
elif not tests_gruen:
    print("Deploy gesperrt: Tests rot")
else:
    print("Deploy gesperrt: Freigabe fehlt")
```

```python falsch
umgebung = "PROD"
tests_gruen = True
freigabe = False
if umgebung != "PROD" or (tests_gruen and freigabe):
    print("Deploy erlaubt")
elif not freigabe:
    print("Deploy gesperrt: Freigabe fehlt")
else:
    print("Deploy gesperrt: Tests rot")
```

```python falsch
umgebung = "PROD"
tests_gruen = True
freigabe = False
if tests_gruen and freigabe:
    print("Deploy erlaubt")
elif not tests_gruen:
    print("Deploy gesperrt: Tests rot")
else:
    print("Deploy gesperrt: Freigabe fehlt")
```

```python falsch
umgebung = "PROD"
tests_gruen = True
freigabe = False
if umgebung == "PROD" and tests_gruen and freigabe:
    print("Deploy erlaubt")
if not tests_gruen:
    print("Deploy gesperrt: Tests rot")
if not freigabe:
    print("Deploy gesperrt: Freigabe fehlt")
```

```python richtig
umgebung = "PROD"
tests_gruen = True
freigabe = False
if umgebung == "PROD":
    if not tests_gruen:
        print("Deploy gesperrt: Tests rot")
    elif not freigabe:
        print("Deploy gesperrt: Freigabe fehlt")
    else:
        print("Deploy erlaubt")
else:
    print("Deploy erlaubt")
```

```markdown merksatz
`or` mit Klammern um den `and`-Teil liest sich wie die Regel: nicht PROD oder (grün und freigegeben). Gründe in der Reihenfolge prüfen, in der sie zählen.
```

## Wofür in Robot Framework? {id=wofuer-in-robot-framework typ=robot}

Robot Framework kennt `IF`, `ELSE IF` und `ELSE`. Statt Einrückung beendet `END` den Block. Die Bedingung dahinter rechnet Python aus.

```robot
*** Test Cases ***
Antwortzeit bewerten
    ${antwortzeit}=    Set Variable    850
    IF    ${antwortzeit} < 500
        Log To Console    schnell
    ELSE IF    ${antwortzeit} < 1000
        Log To Console    in Ordnung
    ELSE
        Log To Console    zu langsam
    END
    Should Be True    ${antwortzeit} < 1000
```

Häufiger als `IF` brauchst du im Test Prüfungen: `Should Be True` scheitert, wenn die Bedingung `False` ist, und der Test wird rot. `Should Be Equal` vergleicht zwei Werte wie `==`.

## Wiederholung {typ=karten}

```python karte
x = 7
if x > 5:
    print("groß")
else:
    print("klein")
print("fertig")
```

```python karte
code = 404
if code == 200:
    print("OK")
elif code < 500:
    print("Client-Fehler")
else:
    print("Server-Fehler")
```

```python karte
a = True
b = False
print(a and b, a or b, not b)
```

## Einstufung: Welcher Zweig läuft? {id=einstufung-welcher-zweig typ=vorhersage zweck=einstufung}

Was gibt der Code aus?

```python code
umgebung = "QA"
fehler = 0
if umgebung == "PROD" and fehler == 0:
    print("live")
elif umgebung == "QA" or fehler > 0:
    print("prüfen")
else:
    print("ok")
print("Ende")
```

```text denkfehler
live
Ende
---
Bei `and` müssen beide Seiten stimmen. `umgebung == "PROD"` ist falsch.
```

```text denkfehler
prüfen
---
Die letzte Zeile ist nicht eingerückt und läuft immer.
```

## Einstufung: Vergleich reparieren {id=einstufung-vergleich-reparieren typ=bug zweck=einstufung}

**Aufgabe:** Der Code startet nicht. Repariere ihn, sodass er bei Port 8443 `HTTPS` ausgibt und sonst `HTTP`.

```python start
port = 8443
if port = 8443:
    print("HTTPS")
else:
    print("HTTP")
```

```python check
pruefe("HTTPS" in ausgabe, "Bei Port 8443 soll HTTPS erscheinen.")
pruefe("HTTP" in nochmal(port=8080).ausgabe and "HTTPS" not in nochmal(port=8080).ausgabe, "Bei Port 8080 soll HTTP erscheinen.")
```

```python loesung
port = 8443
if port == 8443:
    print("HTTPS")
else:
    print("HTTP")
```

```python falsch
port = 8443
if port:
    print("HTTPS")
else:
    print("HTTP")
```

```python falsch
port = 8443
if port == "8443":
    print("HTTPS")
else:
    print("HTTP")
```
