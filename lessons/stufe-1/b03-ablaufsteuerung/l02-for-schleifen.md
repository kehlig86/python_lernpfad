---
id: s1-b03-l02
titel: for-Schleifen – für jedes Element wiederholen
stufe: 1
block: 3
block_titel: Ablaufsteuerung
nummer: 2
dauer_min: 30
version: 1
fuehrt_ein: [for, range]
braucht: [print, strings, kommentare, variablen, zahlen, rechnen, bool, type, typumwandlung, objekte, methoden, f-strings, listen, index, len, in, listen-aendern, slicing, dict, get, tupel, sets, verschachtelt, vergleiche, bool-logik, if, einrueckung]
ziele:
  - Mit for jedes Element einer Liste oder eines Dictionarys verarbeiten
  - Mit range() Zahlenfolgen erzeugen und etwas n-mal wiederholen
  - Schleife und if kombinieren, um nur passende Elemente zu verarbeiten
---

## Dreimal dasselbe {id=dreimal-dasselbe typ=info niveau=einstieg}

Drei Umgebungen, dreimal derselbe Schritt: Statt drei `print()`-Zeilen zu kopieren, schreibst du eine **Schleife**.

```python
umgebungen = ["DEV", "INT", "QA"]
for umgebung in umgebungen:
    print("Teste", umgebung)
```

```text
Teste DEV
Teste INT
Teste QA
```

Der Name hinter `for` bekommt nacheinander jedes Element der Liste. Der eingerückte Block läuft einmal pro Element. Kommt eine vierte Umgebung dazu, änderst du nur die Liste.

## for und range() {id=for-und-range typ=info}

`for` geht alles durch, was mehrere Werte enthält: Listen, Strings, Sets und Dictionaries.

```python
ergebnisse = {"Login": "PASS", "Suche": "FAIL"}
for test, status in ergebnisse.items():
    print(test, status)
```

`.items()` liefert pro Durchlauf ein Paar aus Schlüssel und Wert. Ohne `.items()` liefert die Schleife nur die Schlüssel.

Soll etwas einfach n-mal laufen, erzeugt `range()` die Zahlen dafür:

| Aufruf | Zahlen |
| --- | --- |
| `range(3)` | 0, 1, 2 |
| `range(1, 4)` | 1, 2, 3 |
| `range(0, 10, 5)` | 0, 5 |

```markdown hintergrund
Wie beim Ausschnitt `[a:b]` gehört das Ende bei `range()` nicht dazu: `range(1, 4)` hört vor der 4 auf. So hat `range(n)` genau n Zahlen.

`range()` legt die Zahlen nicht alle auf einmal an, sondern liefert sie erst, wenn die Schleife sie braucht. Darum ist auch `range(1_000_000)` sofort fertig. Mit `list(range(3))` siehst du sie als Liste.
```

## Was gibt der Code aus? {id=was-gibt-der-code-aus typ=vorhersage}

Verfolge `summe` Durchlauf für Durchlauf.

```python code
summe = 0
for dauer in [12, 30, 8]:
    summe = summe + dauer
    print("bisher:", summe)
print("gesamt:", summe)
```

```text denkfehler
bisher: 50
gesamt: 50
---
`print("bisher:", ...)` ist eingerückt und läuft in **jedem** Durchlauf, also dreimal.
```

```text denkfehler
bisher: 12
bisher: 30
bisher: 8
gesamt: 50
---
`summe` behält ihren Wert zwischen den Durchläufen: 0 + 12, dann 12 + 30, dann 42 + 8.
```

```markdown erklaerung
Die Schleife läuft dreimal, `summe` wächst auf 12, 42 und 50. Die letzte Zeile steht außerhalb der Schleife und läuft einmal danach.
```

## Zählen mit range() {id=zaehlen-mit-range typ=vorhersage niveau=einstieg}

Was gibt der Code aus?

```python code
for versuch in range(1, 4):
    print("Versuch", versuch)
print(list(range(3)))
```

```text denkfehler
Versuch 1
Versuch 2
Versuch 3
Versuch 4
[0, 1, 2]
---
Das Ende gehört bei `range()` nicht dazu: `range(1, 4)` liefert 1, 2 und 3.
```

```text denkfehler
Versuch 1
Versuch 2
Versuch 3
[1, 2, 3]
---
Ohne Startwert beginnt `range()` bei 0: `range(3)` ist 0, 1, 2.
```

```markdown erklaerung
`range(1, 4)` zählt von 1 bis vor die 4. `range(3)` beginnt bei 0 und hat drei Zahlen.
```

## Fehler finden: Gesamtdauer stimmt nicht {id=fehler-finden-gesamtdauer typ=bug}

Die Gesamtdauer aller Tests soll 75 Sekunden sein. Das Skript meldet aber nur 25.

**Aufgabe:** Führe den Code aus und verfolge `gesamt` Durchlauf für Durchlauf. Repariere den Fehler.

```python start
dauer_pro_test = [12, 30, 8, 25]
for dauer in dauer_pro_test:
    gesamt = 0
    gesamt = gesamt + dauer
print("Gesamtdauer:", gesamt, "Sekunden")
```

```text tipp
Was passiert mit `gesamt` am Anfang **jedes** Durchlaufs?
```

```text tipp
`gesamt = 0` gehört vor die Schleife, ohne Einrückung. Dann startet die Summe nur einmal bei 0.
```

```python check
pruefe("Gesamtdauer: 75 Sekunden" in ausgabe, "Es soll Gesamtdauer: 75 Sekunden erscheinen.")
pruefe("Gesamtdauer: 10 Sekunden" in nochmal(dauer_pro_test=[4, 6]).ausgabe, "Mit anderen Daten stimmt die Summe nicht. Rechnest du mit der Liste?")
pruefe(ausgabe.count("Gesamtdauer") == 1, "Gesamtdauer soll nur einmal erscheinen, nach der Schleife.")
```

```python loesung
dauer_pro_test = [12, 30, 8, 25]
gesamt = 0
for dauer in dauer_pro_test:
    gesamt = gesamt + dauer
print("Gesamtdauer:", gesamt, "Sekunden")
```

```python falsch
dauer_pro_test = [12, 30, 8, 25]
gesamt = 0
for dauer in dauer_pro_test:
    gesamt = gesamt + dauer
    print("Gesamtdauer:", gesamt, "Sekunden")
```

```python falsch
dauer_pro_test = [12, 30, 8, 25]
for dauer in dauer_pro_test:
    gesamt = 0
    gesamt = gesamt + dauer
print("Gesamtdauer:", 75, "Sekunden")
```

```python richtig
dauer_pro_test = [12, 30, 8, 25]
gesamt = 0
for dauer in dauer_pro_test:
    gesamt += dauer
print("Gesamtdauer:", gesamt, "Sekunden")
```

```markdown merksatz
Was nur einmal am Anfang passieren soll, steht vor der Schleife. Was in der Schleife steht, passiert in jedem Durchlauf.
```

## Nur die roten Tests {id=nur-die-roten-tests typ=aendern}

Das Skript gibt alle Ergebnisse aus. Im Bericht sollen aber nur die fehlgeschlagenen stehen.

**Aufgabe:** Ändere die Schleife so, dass nur Tests mit `FAIL` erscheinen, etwa `Suche FAIL`.

```python start
ergebnisse = {"Login": "PASS", "Suche": "FAIL", "Export": "PASS", "Logout": "FAIL"}
for test, status in ergebnisse.items():
    print(test, status)
```

```text tipp
Pack das `print()` in ein `if`, das den Status prüft.
```

```text tipp
`if status == "FAIL":` und darunter, eine Stufe tiefer eingerückt, das `print()`.
```

```python check
zeilen = [z.strip() for z in ausgabe.splitlines() if z.strip()]
pruefe(zeilen == ["Suche FAIL", "Logout FAIL"], f"Es sollen genau Suche FAIL und Logout FAIL erscheinen, nicht {zeilen}.")
fall = nochmal(ergebnisse={"A": "FAIL", "B": "PASS", "C": "FAIL"})
pruefe([z.strip() for z in fall.ausgabe.splitlines() if z.strip()] == ["A FAIL", "C FAIL"], "Mit anderen Ergebnissen passt die Ausgabe nicht. Prüf den Status, nicht die Namen.")
```

```python loesung
ergebnisse = {"Login": "PASS", "Suche": "FAIL", "Export": "PASS", "Logout": "FAIL"}
for test, status in ergebnisse.items():
    if status == "FAIL":
        print(test, status)
```

```python falsch
ergebnisse = {"Login": "PASS", "Suche": "FAIL", "Export": "PASS", "Logout": "FAIL"}
for test, status in ergebnisse.items():
    if status == "FAIL":
        print(test)
```

```python falsch
ergebnisse = {"Login": "PASS", "Suche": "FAIL", "Export": "PASS", "Logout": "FAIL"}
print("Suche FAIL")
print("Logout FAIL")
```

```python richtig
ergebnisse = {"Login": "PASS", "Suche": "FAIL", "Export": "PASS", "Logout": "FAIL"}
for test, status in ergebnisse.items():
    if status != "PASS":
        print(test, status)
```

```markdown merksatz
Schleife plus `if`: Die Schleife geht alles durch, das `if` entscheidet pro Element, ob etwas passiert.
```

## Testnutzer anlegen {id=testnutzer-anlegen typ=schreiben}

Für einen Lasttest brauchst du durchnummerierte Testnutzer.

**Aufgabe:** Gib für `anzahl = 3` die Namen `testuser1` bis `testuser3` aus, jeden in einer eigenen Zeile. Danach folgt die Zeile `3 Testnutzer angelegt`. Bei einer anderen Anzahl soll es genauso passen.

```python start-einstieg
anzahl = 3
for nummer in range(1, ___):
    print(f"testuser{___}")
print(anzahl, "Testnutzer angelegt")
```

```python start
anzahl = 3
# testuser1 bis testuser<anzahl>, danach die Zusammenfassung
```

```python start-sicher
# Dein Code
```

```text tipp
`range(1, ende)` hört vor `ende` auf. Damit `anzahl` selbst noch dabei ist, brauchst du `anzahl + 1` als Ende.
```

```text tipp
Im f-String setzt du die Zahl direkt hinter den Text: `f"testuser{nummer}"`.
```

```text tipp
Die Zusammenfassung steht nach der Schleife, ohne Einrückung.
```

```python check
zeilen = [z.strip() for z in ausgabe.splitlines() if z.strip()]
pruefe(zeilen[:3] == ["testuser1", "testuser2", "testuser3"], f"Die ersten Zeilen sollen testuser1 bis testuser3 sein, nicht {zeilen[:3]}.")
pruefe(zeilen[-1:] == ["3 Testnutzer angelegt"], "Am Ende soll 3 Testnutzer angelegt stehen.")
fall = [z.strip() for z in nochmal(anzahl=5).ausgabe.splitlines() if z.strip()]
pruefe(fall == [f"testuser{n}" for n in range(1, 6)] + ["5 Testnutzer angelegt"], "Bei anzahl = 5 sollen testuser1 bis testuser5 erscheinen. Nutzt du anzahl in range()?")
```

```python loesung
anzahl = 3
for nummer in range(1, anzahl + 1):
    print(f"testuser{nummer}")
print(anzahl, "Testnutzer angelegt")
```

```python falsch
anzahl = 3
for nummer in range(anzahl):
    print(f"testuser{nummer}")
print(anzahl, "Testnutzer angelegt")
```

```python falsch
anzahl = 3
for nummer in range(1, anzahl):
    print(f"testuser{nummer}")
print(anzahl, "Testnutzer angelegt")
```

```python falsch
anzahl = 3
for nummer in range(1, 4):
    print(f"testuser{nummer}")
print(anzahl, "Testnutzer angelegt")
```

```python richtig
anzahl = 3
for nummer in range(anzahl):
    print(f"testuser{nummer + 1}")
print(f"{anzahl} Testnutzer angelegt")
```

```markdown merksatz
`range(1, n + 1)` zählt von 1 bis n. Die Anzahl kommt aus der Variable, nicht als feste Zahl in den Code.
```

## Herausforderung: Antwortzeiten auswerten {id=herausforderung-antwortzeiten typ=schreiben niveau=sicher}

Ein Lasttest liefert eine Liste von Antwortzeiten in Millisekunden. Sie ist nie leer.

**Aufgabe:** Gib genau diese drei Zeilen aus, berechnet aus der Liste:

```text
2 von 6 über 1000 ms
langsamste: 2400 ms
Durchschnitt: 1050 ms
```

Der Durchschnitt ist ganzzahlig: Rest abschneiden.

```python start
zeiten = [850, 1200, 400, 2400, 990, 460]
# Dein Code
```

```text tipp
Drei Variablen vor der Schleife: ein Zähler, die bisher langsamste Zeit, die Summe. In der Schleife aktualisierst du alle drei.
```

```text tipp
Ganzzahlig teilen geht mit `//`. Genau 1000 ms ist nicht „über 1000“.
```

```python check
def zeilen_von(text):
    return [z.strip() for z in text.splitlines() if z.strip()]
pruefe(zeilen_von(ausgabe) == ["2 von 6 über 1000 ms", "langsamste: 2400 ms", "Durchschnitt: 1050 ms"], f"Die Ausgabe passt noch nicht: {zeilen_von(ausgabe)}")
fall = zeilen_von(nochmal(zeiten=[100, 3001]).ausgabe)
pruefe(fall == ["1 von 2 über 1000 ms", "langsamste: 3001 ms", "Durchschnitt: 1550 ms"], f"Mit den Zeiten [100, 3001] stimmt es noch nicht: {fall}")
fall = zeilen_von(nochmal(zeiten=[1000, 500, 700]).ausgabe)
pruefe(fall[:1] == ["0 von 3 über 1000 ms"], "Genau 1000 ms ist nicht über 1000. Nimm > statt >=.")
pruefe(fall[1:2] == ["langsamste: 1000 ms"], "Die langsamste Zeit stimmt nicht, wenn sie vorne in der Liste steht.")
```

```python loesung
zeiten = [850, 1200, 400, 2400, 990, 460]
zu_langsam = 0
langsamste = 0
summe = 0
for zeit in zeiten:
    summe = summe + zeit
    if zeit > 1000:
        zu_langsam = zu_langsam + 1
    if zeit > langsamste:
        langsamste = zeit
print(f"{zu_langsam} von {len(zeiten)} über 1000 ms")
print(f"langsamste: {langsamste} ms")
print(f"Durchschnitt: {summe // len(zeiten)} ms")
```

```python falsch
zeiten = [850, 1200, 400, 2400, 990, 460]
zu_langsam = 0
langsamste = 0
summe = 0
for zeit in zeiten:
    summe = summe + zeit
    if zeit >= 1000:
        zu_langsam = zu_langsam + 1
    if zeit > langsamste:
        langsamste = zeit
print(f"{zu_langsam} von {len(zeiten)} über 1000 ms")
print(f"langsamste: {langsamste} ms")
print(f"Durchschnitt: {summe // len(zeiten)} ms")
```

```python falsch
zeiten = [850, 1200, 400, 2400, 990, 460]
zu_langsam = 0
langsamste = 0
summe = 0
for zeit in zeiten:
    summe = summe + zeit
    if zeit > 1000:
        zu_langsam = zu_langsam + 1
    if zeit > langsamste:
        langsamste = zeit
print(f"{zu_langsam} von {len(zeiten)} über 1000 ms")
print(f"langsamste: {langsamste} ms")
print(f"Durchschnitt: {summe / len(zeiten)} ms")
```

```python falsch
zeiten = [850, 1200, 400, 2400, 990, 460]
zu_langsam = 0
summe = 0
for zeit in zeiten:
    summe = summe + zeit
    if zeit > 1000:
        zu_langsam = zu_langsam + 1
        langsamste = zeit
print(f"{zu_langsam} von {len(zeiten)} über 1000 ms")
print(f"langsamste: {langsamste} ms")
print(f"Durchschnitt: {summe // len(zeiten)} ms")
```

```python richtig
zeiten = [850, 1200, 400, 2400, 990, 460]
zu_langsam = 0
for zeit in zeiten:
    if zeit > 1000:
        zu_langsam += 1
print(f"{zu_langsam} von {len(zeiten)} über 1000 ms")
print(f"langsamste: {max(zeiten)} ms")
print(f"Durchschnitt: {sum(zeiten) // len(zeiten)} ms")
```

```markdown merksatz
Mehrere Werte in einem Durchlauf sammeln: alle Variablen vor der Schleife anlegen, in der Schleife fortschreiben, danach ausgeben.
```

## Wofür in Robot Framework? {id=wofuer-in-robot-framework typ=robot}

Robot Framework hat eine eigene `FOR`-Schleife. Wie beim `IF` beendet `END` den Block.

```robot
*** Test Cases ***
Alle Umgebungen prüfen
    FOR    ${umgebung}    IN    DEV    INT    QA
        Log To Console    Teste ${umgebung}
    END
    FOR    ${versuch}    IN RANGE    1    4
        Log To Console    Versuch ${versuch}
    END
```

`IN` geht eine Liste durch wie `for ... in`, `IN RANGE 1 4` zählt 1, 2, 3 wie `range(1, 4)`. Schleifen in Tests sind sparsam einzusetzen: Ein Test, der zehn Dinge prüft, sagt bei Rot nicht, welches davon kaputt ist. Dafür gibt es datengetriebene Tests, mehr im Block „Ablauf und Organisation“.

## Wiederholung {typ=karten}

```python karte
for x in ["a", "b"]:
    print(x)
print("Ende")
```

```python karte
for i in range(2, 5):
    print(i)
```

```python karte
n = 0
for wert in [3, 8, 1]:
    if wert > 2:
        n = n + 1
print(n)
```

## Einstufung: Schleife mit Bedingung {id=einstufung-schleife-mit-bedingung typ=vorhersage zweck=einstufung}

Was gibt der Code aus?

```python code
gesamt = 0
for nummer in range(1, 5):
    if nummer % 2 == 0:
        gesamt = gesamt + nummer
print(gesamt)
```

```text denkfehler
10
---
Nur gerade Zahlen zählen: 2 und 4. Und `range(1, 5)` endet vor der 5.
```

```text denkfehler
2
4
---
`print(gesamt)` steht nach der Schleife und läuft einmal.
```

## Einstufung: Jede Umgebung testen {id=einstufung-jede-umgebung typ=schreiben zweck=einstufung}

**Aufgabe:** Gib für jede Umgebung in der Liste eine Zeile `Teste <Name>` aus, also `Teste DEV`, `Teste INT` und `Teste QA`.

```python start
umgebungen = ["DEV", "INT", "QA"]
# Dein Code
```

```python check
zeilen = [z.strip() for z in ausgabe.splitlines() if z.strip()]
pruefe(zeilen == ["Teste DEV", "Teste INT", "Teste QA"], "Für jede Umgebung soll eine Zeile Teste <Name> erscheinen.")
fall = [z.strip() for z in nochmal(umgebungen=["PROD"]).ausgabe.splitlines() if z.strip()]
pruefe(fall == ["Teste PROD"], "Mit einer anderen Liste passt es nicht. Geh die Liste mit for durch.")
```

```python loesung
umgebungen = ["DEV", "INT", "QA"]
for umgebung in umgebungen:
    print("Teste", umgebung)
```

```python falsch
umgebungen = ["DEV", "INT", "QA"]
print("Teste", umgebungen)
```

```python falsch
umgebungen = ["DEV", "INT", "QA"]
print("Teste DEV")
print("Teste INT")
print("Teste QA")
```

```python richtig
umgebungen = ["DEV", "INT", "QA"]
for name in umgebungen:
    print(f"Teste {name}")
```
