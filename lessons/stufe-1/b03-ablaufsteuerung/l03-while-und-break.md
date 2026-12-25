---
id: s1-b03-l03
titel: while und break – wiederholen, solange etwas gilt
stufe: 1
block: 3
block_titel: Ablaufsteuerung
nummer: 3
dauer_min: 25
version: 1
fuehrt_ein: [while, schleifen-steuerung]
braucht: [print, strings, kommentare, variablen, zahlen, rechnen, bool, type, typumwandlung, objekte, methoden, f-strings, listen, index, len, in, listen-aendern, slicing, dict, get, tupel, sets, verschachtelt, vergleiche, bool-logik, if, einrueckung, for, range]
ziele:
  - Mit while wiederholen, solange eine Bedingung gilt
  - Eine Schleife mit break beenden und mit continue einen Durchlauf überspringen
  - Endlosschleifen erkennen und vermeiden
---

## Wiederholen, bis es passt {id=wiederholen-bis-es-passt typ=info niveau=einstieg}

`for` geht eine feste Menge durch. Manchmal weißt du vorher aber nicht, wie oft: Du wartest, bis ein Server antwortet. Dafür gibt es `while`: Die Schleife läuft, **solange** die Bedingung `True` ist.

```python
versuch = 1
while versuch <= 3:
    print("Versuch", versuch)
    versuch = versuch + 1
print("fertig")
```

In der Schleife muss sich etwas ändern, das die Bedingung irgendwann `False` macht. Sonst läuft sie endlos. Die Lern-App bricht eine solche **Endlosschleife** nach 5 Sekunden mit `TIMEOUT` ab.

## break und continue {id=break-und-continue typ=info}

`break` beendet eine Schleife sofort, Python macht hinter der Schleife weiter. Das passt, wenn du gefunden hast, was du suchst:

```python
antworten = [503, 503, 200, 503]
for code in antworten:
    if code == 200:
        print("Server bereit")
        break
    print("noch nicht bereit:", code)
```

`continue` überspringt nur den Rest des aktuellen Durchlaufs und macht mit dem nächsten weiter, etwa bei leeren Zeilen:

```python
for zeile in ["INFO Start", "", "ERROR Timeout"]:
    if zeile == "":
        continue
    print(zeile)
```

Faustregel: `for`, wenn du weißt, was du durchgehst. `while`, wenn du auf eine Bedingung wartest.

```markdown hintergrund
Häufig siehst du `while True:` mit einem `break` darin: Die Schleife läuft „für immer“, bis der Code sie gezielt verlässt. Das ist in Ordnung, solange es einen sicheren Weg hinaus gibt, etwa eine Höchstzahl an Versuchen.

`break` und `continue` wirken immer nur auf die innerste Schleife, in der sie stehen.
```

## Was gibt der Code aus? {id=was-gibt-der-code-aus typ=vorhersage}

Verfolge `versuche` und `status` Durchlauf für Durchlauf.

```python code
versuche = 0
status = "rot"
while status == "rot":
    versuche = versuche + 1
    if versuche == 3:
        status = "grün"
print(versuche, status)
```

```text denkfehler
2 grün
---
Im dritten Durchlauf wird `versuche` zuerst 3, dann `status` grün. Erst danach prüft `while` die Bedingung neu und hört auf.
```

```text denkfehler
3 rot
---
`status` wird im dritten Durchlauf auf `grün` gesetzt. Genau deshalb endet die Schleife.
```

```markdown erklaerung
Die Bedingung wird vor jedem Durchlauf geprüft. Nach dem dritten Durchlauf ist `status` grün, die Schleife endet, `print` zeigt `3 grün`.
```

## continue gegen break {id=continue-gegen-break typ=vorhersage niveau=einstieg}

Was gibt der Code aus?

```python code
for nummer in range(1, 6):
    if nummer == 2:
        continue
    if nummer == 4:
        break
    print(nummer)
```

```text denkfehler
1
3
5
---
Bei 4 beendet `break` die ganze Schleife. Die 5 kommt nicht mehr dran.
```

```text denkfehler
1
---
`continue` beendet die Schleife nicht, es überspringt nur die 2. Weiter geht es mit 3.
```

```markdown erklaerung
Die 2 wird übersprungen, bei der 4 endet die Schleife. Übrig bleiben 1 und 3.
```

## Fehler finden: Prüfung endet zu früh {id=fehler-finden-zu-frueh typ=bug}

Das Skript soll die Antworten durchgehen, bis der Server `200` meldet, und dann den Versuch nennen. Es gibt aber gar nichts aus.

**Aufgabe:** Führe den Code aus und überlege, wann `break` läuft. Repariere den Fehler.

```python start
codes = [503, 503, 200, 503]
versuch = 0
for code in codes:
    versuch = versuch + 1
    if code == 200:
        print("Server bereit beim Versuch", versuch)
    break
```

```text tipp
`break` steht auf derselben Höhe wie das `if`, nicht darin. Wann läuft es also?
```

```text tipp
Rück `break` unter das `print()` ein. Dann endet die Schleife nur, wenn 200 gekommen ist.
```

```python check
zeilen = [z.strip() for z in ausgabe.splitlines() if z.strip()]
pruefe(zeilen == ["Server bereit beim Versuch 3"], f"Es soll genau Server bereit beim Versuch 3 erscheinen, nicht {zeilen}.")
fall = [z.strip() for z in nochmal(codes=[200, 200, 503]).ausgabe.splitlines() if z.strip()]
pruefe(fall == ["Server bereit beim Versuch 1"], "Bei mehreren 200 soll die Meldung nur einmal erscheinen. Bleibt break im if?")
```

```python loesung
codes = [503, 503, 200, 503]
versuch = 0
for code in codes:
    versuch = versuch + 1
    if code == 200:
        print("Server bereit beim Versuch", versuch)
        break
```

```python falsch
codes = [503, 503, 200, 503]
versuch = 0
for code in codes:
    versuch = versuch + 1
    if code == 200:
        print("Server bereit beim Versuch", versuch)
```

```python falsch
codes = [503, 503, 200, 503]
versuch = 0
for code in codes:
    if code == 200:
        print("Server bereit beim Versuch", versuch)
        break
    versuch = versuch + 1
```

```markdown merksatz
`break` gehört in das `if`, das den Fund erkennt. Steht es eine Ebene höher, endet die Schleife schon im ersten Durchlauf.
```

## Wartezeit verdoppeln {id=wartezeit-verdoppeln typ=aendern}

Wer einen überlasteten Server immer schneller fragt, macht es schlimmer. Besser ist es, die Wartezeit jedes Mal zu **verdoppeln**.

**Aufgabe:** Ändere die Schleife so, dass die Wartezeit sich bei jedem Durchlauf verdoppelt: 1, 2, 4, 8, 16 Sekunden. Die Grenze von 16 bleibt.

```python start
wartezeit = 1
while wartezeit <= 16:
    print("warte", wartezeit, "s")
    wartezeit = wartezeit + 1
```

```text tipp
Nur die letzte Zeile der Schleife ändert sich. Statt plus 1 rechnest du mal 2.
```

```text tipp
`wartezeit = wartezeit * 2`: Rechts der alte Wert mal 2, links wird er überschrieben.
```

```python check
zeilen = [z.strip() for z in ausgabe.splitlines() if z.strip()]
soll = [f"warte {s} s" for s in [1, 2, 4, 8, 16]]
pruefe(zeilen == soll, f"Erwartet sind 1, 2, 4, 8 und 16 Sekunden, nicht {zeilen}.")
fall = [z.strip() for z in nochmal(wartezeit=3).ausgabe.splitlines() if z.strip()]
pruefe(fall == ["warte 3 s", "warte 6 s", "warte 12 s"], "Mit einer anderen Startzeit passt es nicht. Rechnest du mit wartezeit?")
```

```python loesung
wartezeit = 1
while wartezeit <= 16:
    print("warte", wartezeit, "s")
    wartezeit = wartezeit * 2
```

```python falsch
wartezeit = 1
while wartezeit <= 16:
    print("warte", wartezeit, "s")
    wartezeit = wartezeit + 2
```

```python falsch
wartezeit = 1
while wartezeit < 16:
    print("warte", wartezeit, "s")
    wartezeit = wartezeit * 2
```

```python richtig
wartezeit = 1
while wartezeit <= 16:
    print("warte", wartezeit, "s")
    wartezeit *= 2
```

```markdown merksatz
Ein `while` braucht eine Zeile, die der Bedingung näherkommt. Fehlt sie oder rechnet sie falsch, läuft die Schleife endlos oder zu oft.
```

## Warten auf den Server {id=warten-auf-den-server typ=schreiben}

Die Liste `antworten` enthält die Antwort des Servers pro Versuch. Irgendwo kommt sicher eine `200`.

**Aufgabe:** Gib für jede Antwort vor der ersten `200` die Zeile `warte, Antwort 503` aus (mit dem jeweiligen Code). Danach folgt `Server bereit beim Versuch 3`, mit der richtigen Nummer. Die Daten: `antworten = [503, 503, 200, 503]`.

```python start-einstieg
antworten = [503, 503, 200, 503]
versuch = 0
while antworten[versuch] != ___:
    print("warte, Antwort", antworten[versuch])
    versuch = ___
print("Server bereit beim Versuch", versuch + 1)
```

```python start
antworten = [503, 503, 200, 503]
versuch = 0
# solange die Antwort nicht 200 ist: warten und weiterzählen
```

```python start-sicher
# Dein Code
```

```text tipp
`antworten[versuch]` ist die Antwort beim aktuellen Versuch. Die Schleife läuft, solange sie nicht 200 ist.
```

```text tipp
In der Schleife zählst du `versuch` um eins hoch, sonst steht sie immer auf derselben Antwort und läuft endlos.
```

```text tipp
Python zählt ab 0, Menschen ab 1: Darum steht in der letzten Zeile `versuch + 1`.
```

```python check
def zeilen_von(text):
    return [z.strip() for z in text.splitlines() if z.strip()]
pruefe(zeilen_von(ausgabe) == ["warte, Antwort 503", "warte, Antwort 503", "Server bereit beim Versuch 3"], f"Die Ausgabe passt noch nicht: {zeilen_von(ausgabe)}")
pruefe(zeilen_von(nochmal(antworten=[200, 503]).ausgabe) == ["Server bereit beim Versuch 1"], "Kommt die 200 sofort, soll nur Server bereit beim Versuch 1 erscheinen.")
pruefe(zeilen_von(nochmal(antworten=[500, 404, 200]).ausgabe) == ["warte, Antwort 500", "warte, Antwort 404", "Server bereit beim Versuch 3"], "Mit anderen Fehlercodes passt es nicht. Prüfst du auf 200 statt auf 503?")
```

```python loesung
antworten = [503, 503, 200, 503]
versuch = 0
while antworten[versuch] != 200:
    print("warte, Antwort", antworten[versuch])
    versuch = versuch + 1
print("Server bereit beim Versuch", versuch + 1)
```

```python falsch
antworten = [503, 503, 200, 503]
versuch = 0
while antworten[versuch] == 503:
    print("warte, Antwort", antworten[versuch])
    versuch = versuch + 1
print("Server bereit beim Versuch", versuch + 1)
```

```python falsch
antworten = [503, 503, 200, 503]
versuch = 0
while antworten[versuch] != 200:
    print("warte, Antwort", antworten[versuch])
    versuch = versuch + 1
print("Server bereit beim Versuch", versuch)
```

```python falsch
antworten = [503, 503, 200, 503]
for code in antworten:
    print("warte, Antwort", code)
print("Server bereit beim Versuch", 3)
```

```python richtig
antworten = [503, 503, 200, 503]
versuch = 0
for code in antworten:
    versuch = versuch + 1
    if code == 200:
        print("Server bereit beim Versuch", versuch)
        break
    print("warte, Antwort", code)
```

```markdown merksatz
`while` wartet auf ein Ereignis. In jedem Durchlauf muss sich etwas bewegen, hier der Zähler, der zur nächsten Antwort weitergeht.
```

## Herausforderung: Log bis zum Absturz {id=herausforderung-log-bis-absturz typ=schreiben niveau=sicher}

Ein Log soll bis zur ersten `FATAL`-Zeile ausgewertet werden. Leere Zeilen und Kommentare mit `#` am Anfang zählen nicht als Meldung, wohl aber für die Zeilennummer (ab 1).

**Aufgabe:** Kommt eine `FATAL`-Zeile, gib zuerst `Abbruch in Zeile <Nr>: <Zeile>` aus und danach `<n> Fehler davor`, gezählt werden die `ERROR`-Zeilen vor dem Abbruch. Ohne `FATAL` gib `Kein Abbruch, <n> Fehler` aus.

```python start
log = ["INFO Start", "", "ERROR Timeout", "# Retry", "ERROR Timeout", "FATAL Datenbank weg", "ERROR danach"]
# Dein Code
```

```text tipp
Zähl die Zeilennummer am Anfang jedes Durchlaufs hoch, noch vor dem `continue`. Sonst fehlen die übersprungenen Zeilen.
```

```text tipp
Ob es einen Abbruch gab, merkst du dir in einer Variable wie `abbruch = False`. Nach der Schleife entscheidest du damit, welche Zeile erscheint.
```

```python check
def zeilen_von(text):
    return [z.strip() for z in text.splitlines() if z.strip()]
pruefe(zeilen_von(ausgabe) == ["Abbruch in Zeile 6: FATAL Datenbank weg", "2 Fehler davor"], f"Die Ausgabe passt noch nicht: {zeilen_von(ausgabe)}")
fall = zeilen_von(nochmal(log=["ERROR a", "", "INFO b", "ERROR c"]).ausgabe)
pruefe(fall == ["Kein Abbruch, 2 Fehler"], f"Ohne FATAL soll Kein Abbruch, 2 Fehler erscheinen, nicht {fall}.")
fall = zeilen_von(nochmal(log=["# FATAL nur Kommentar", "", "FATAL echt", "ERROR später"]).ausgabe)
pruefe(fall == ["Abbruch in Zeile 3: FATAL echt", "0 Fehler davor"], f"Kommentare zählen nicht als Meldung, wohl aber für die Zeilennummer: {fall}")
```

```python loesung
log = ["INFO Start", "", "ERROR Timeout", "# Retry", "ERROR Timeout", "FATAL Datenbank weg", "ERROR danach"]
fehler = 0
nummer = 0
abbruch = False
for zeile in log:
    nummer = nummer + 1
    if zeile == "" or zeile.startswith("#"):
        continue
    if zeile.startswith("FATAL"):
        print(f"Abbruch in Zeile {nummer}: {zeile}")
        abbruch = True
        break
    if zeile.startswith("ERROR"):
        fehler = fehler + 1
if abbruch:
    print(f"{fehler} Fehler davor")
else:
    print(f"Kein Abbruch, {fehler} Fehler")
```

```python falsch
log = ["INFO Start", "", "ERROR Timeout", "# Retry", "ERROR Timeout", "FATAL Datenbank weg", "ERROR danach"]
fehler = 0
nummer = 0
abbruch = False
for zeile in log:
    if zeile == "" or zeile.startswith("#"):
        continue
    nummer = nummer + 1
    if zeile.startswith("FATAL"):
        print(f"Abbruch in Zeile {nummer}: {zeile}")
        abbruch = True
        break
    if zeile.startswith("ERROR"):
        fehler = fehler + 1
if abbruch:
    print(f"{fehler} Fehler davor")
else:
    print(f"Kein Abbruch, {fehler} Fehler")
```

```python falsch
log = ["INFO Start", "", "ERROR Timeout", "# Retry", "ERROR Timeout", "FATAL Datenbank weg", "ERROR danach"]
fehler = 0
nummer = 0
abbruch = False
for zeile in log:
    nummer = nummer + 1
    if zeile == "":
        continue
    if "FATAL" in zeile:
        print(f"Abbruch in Zeile {nummer}: {zeile}")
        abbruch = True
        break
    if zeile.startswith("ERROR"):
        fehler = fehler + 1
if abbruch:
    print(f"{fehler} Fehler davor")
else:
    print(f"Kein Abbruch, {fehler} Fehler")
```

```python falsch
log = ["INFO Start", "", "ERROR Timeout", "# Retry", "ERROR Timeout", "FATAL Datenbank weg", "ERROR danach"]
fehler = 0
nummer = 0
for zeile in log:
    nummer = nummer + 1
    if zeile == "" or zeile.startswith("#"):
        continue
    if zeile.startswith("FATAL"):
        print(f"Abbruch in Zeile {nummer}: {zeile}")
    if zeile.startswith("ERROR"):
        fehler = fehler + 1
print(f"{fehler} Fehler davor")
```

```python richtig
log = ["INFO Start", "", "ERROR Timeout", "# Retry", "ERROR Timeout", "FATAL Datenbank weg", "ERROR danach"]
fehler = 0
nummer = 0
fatal = ""
while nummer < len(log):
    zeile = log[nummer]
    nummer += 1
    if zeile == "" or zeile[0] == "#":
        continue
    if zeile.startswith("FATAL"):
        fatal = zeile
        break
    if zeile.startswith("ERROR"):
        fehler += 1
if fatal:
    print(f"Abbruch in Zeile {nummer}: {fatal}")
    print(f"{fehler} Fehler davor")
else:
    print(f"Kein Abbruch, {fehler} Fehler")
```

```markdown merksatz
`continue` überspringt, was nicht zählt, `break` hört auf, wenn es nichts mehr zu tun gibt. Was danach passieren soll, merkst du dir in einer Variable.
```

## Wofür in Robot Framework? {id=wofuer-in-robot-framework typ=robot}

Robot Framework kennt `WHILE`, `BREAK` und `CONTINUE`. Für das Warten auf einen Zustand gibt es aber ein fertiges Keyword, das du meist besser nimmst:

```robot
*** Test Cases ***
Warten auf das Dashboard
    Wait Until Keyword Succeeds    30s    2s    Dashboard Sollte Sichtbar Sein
    ${versuch}=    Set Variable    ${0}
    WHILE    ${versuch} < 3    limit=10
        ${versuch}=    Evaluate    ${versuch} + 1
    END
```

`Wait Until Keyword Succeeds` probiert ein Keyword alle 2 Sekunden erneut, höchstens 30 Sekunden lang. Das ist die `while`-Schleife mit Versuchszähler, fertig verpackt. `limit=10` schützt eine eigene `WHILE`-Schleife davor, endlos zu laufen. `${0}` ist in Robot die Zahl 0, nicht der Text „0“.

## Wiederholung {typ=karten}

```python karte
n = 1
while n < 20:
    n = n * 3
print(n)
```

```python karte
for x in [1, 2, 3, 4]:
    if x == 3:
        break
    print(x)
```

```python karte
for x in ["a", "", "b"]:
    if x == "":
        continue
    print(x.upper())
```

## Einstufung: while mit Zähler {id=einstufung-while-mit-zaehler typ=vorhersage zweck=einstufung}

Was gibt der Code aus?

```python code
wert = 100
schritte = 0
while wert > 10:
    wert = wert // 2
    schritte = schritte + 1
print(schritte, wert)
```

```text denkfehler
3 12
---
Nach drei Schritten ist `wert` 12, also noch größer als 10. Es folgt ein vierter Schritt.
```

```text denkfehler
4 12
---
Im vierten Schritt wird `wert` halbiert: 12 // 2 ist 6.
```

## Einstufung: Suche beenden {id=einstufung-suche-beenden typ=luecke zweck=einstufung}

**Aufgabe:** Die Schleife soll beim ersten Test mit `FAIL` die Meldung `Erster Fehler: Suche` ausgeben und dann aufhören. Ersetze die Lücke.

```python start
tests = [("Login", "PASS"), ("Suche", "FAIL"), ("Export", "FAIL")]
for name, status in tests:
    if status == "FAIL":
        print("Erster Fehler:", name)
        ___
```

```python check
zeilen = [z.strip() for z in ausgabe.splitlines() if z.strip()]
pruefe(zeilen == ["Erster Fehler: Suche"], "Es soll nur Erster Fehler: Suche erscheinen.")
```

```python loesung
tests = [("Login", "PASS"), ("Suche", "FAIL"), ("Export", "FAIL")]
for name, status in tests:
    if status == "FAIL":
        print("Erster Fehler:", name)
        break
```

```python falsch
tests = [("Login", "PASS"), ("Suche", "FAIL"), ("Export", "FAIL")]
for name, status in tests:
    if status == "FAIL":
        print("Erster Fehler:", name)
        continue
```

```python falsch
tests = [("Login", "PASS"), ("Suche", "FAIL"), ("Export", "FAIL")]
for name, status in tests:
    if status == "FAIL":
        print("Erster Fehler:", name)
        pass
```
