---
titel: Variablen und Zahlen
dauer_min: 25
version: 1
fuehrt_ein: [variablen, zahlen, rechnen]
ziele:
  - Werte unter einem Namen ablegen und wiederverwenden
  - Mit Zahlen rechnen, auch ganzzahlig teilen und den Rest bestimmen
  - Den Wert einer Variable ändern und die Folgen vorhersagen
---

## Ein Name für einen Wert {id=ein-name-fuer-einen-wert typ=info niveau=einstieg}

Eine **Variable** ist ein Name für einen Wert. Mit `=` legst du den Wert unter dem Namen ab, eine solche Zeile heißt **Zuweisung**:

```python
timeout = 30
print(timeout)
```

Auf dem Bildschirm erscheint `30`. Ohne Anführungszeichen ist `timeout` ein Name, kein Text. `print()` zeigt deshalb den Wert, der darunter liegt.

Wofür das gut ist: Du schreibst einen Wert einmal hin und benutzt ihn an vielen Stellen. Ändert er sich, änderst du ihn an einer Stelle. In Robot Framework funktioniert das genauso, dort heißt die Variable `${TIMEOUT}`.

## Rechnen mit Zahlen {id=rechnen-mit-zahlen typ=info}

Zahlen schreibst du ohne Anführungszeichen. Python rechnet mit `+`, `-`, `*` und `/`:

```python
tests = 12
dauer = 45
gesamt = tests * dauer      # 540
print("Gesamt:", gesamt, "Sekunden")
```

Zwei Rechenarten brauchst du oft beim Umrechnen: `//` teilt ganzzahlig und schneidet den Rest ab, `%` liefert genau diesen Rest. `130 // 60` ist `2`, `130 % 60` ist `10`, also 2 Minuten und 10 Sekunden.

`/` liefert immer eine Kommazahl: `10 / 2` ergibt `5.0`. Python schreibt sie mit Punkt.

```markdown hintergrund
`=` heißt nicht „ist gleich“, sondern „lege ab“. Darum heißt eine Zeile mit `=` **Zuweisung**: Sie weist einem Namen einen Wert zu. Python rechnet zuerst die rechte Seite aus und legt das Ergebnis unter dem Namen links ab. Darum funktioniert `versuche = versuche + 1`: Rechts steht der alte Wert plus 1, links wird er überschrieben.

Ein Name zeigt immer auf den Wert, den er zuletzt bekommen hat. Was vorher damit ausgerechnet wurde, ändert sich dadurch nicht mehr.
```

## Was gibt der Code aus? {id=was-gibt-der-code-aus typ=vorhersage}

Lies den Code Zeile für Zeile und tippe die Ausgabe ein. Achte darauf, wann welcher Wert gilt.

```python code
timeout = 30
wiederholungen = 3
gesamt = timeout * wiederholungen
print("Maximal", gesamt, "Sekunden")
timeout = 10
print(gesamt)
```

```text denkfehler
Maximal 90 Sekunden
30
---
`gesamt` wurde einmal ausgerechnet, als `timeout` noch 30 war. Dass `timeout` danach 10 wird, ändert `gesamt` nicht.
```

```text denkfehler
Maximal gesamt Sekunden
90
---
`gesamt` steht ohne Anführungszeichen. Es ist ein Name, `print()` zeigt seinen Wert.
```

```text tipp
Schreib dir neben jede Zeile, welchen Wert `timeout`, `wiederholungen` und `gesamt` gerade haben.
```

```text tipp
`gesamt` wird in Zeile 3 einmal ausgerechnet. Ändert sich `timeout` danach, rechnet Python `gesamt` nicht neu.
```

```markdown erklaerung
Python arbeitet von oben nach unten. `gesamt` bekommt in Zeile 3 den Wert 90 und behält ihn. Die Zeile `timeout = 10` legt nur unter `timeout` einen neuen Wert ab, `gesamt` bleibt 90.
```

## Teilen mit / und // {id=teilen-mit-schraegstrich typ=vorhersage niveau=einstieg}

Drei Arten zu teilen. Was gibt der Code aus?

```python code
dauer = 7
print(dauer / 2)
print(dauer // 2)
print(dauer % 2)
```

```text denkfehler
3
3
1
---
`/` liefert immer eine Kommazahl: `7 / 2` ist `3.5`.
```

```text denkfehler
3.5
3.5
1
---
`//` teilt ganzzahlig und schneidet den Rest ab: `7 // 2` ist `3`.
```

```text tipp
Jede Zeile rechnet mit `dauer = 7`. Drei Zeichen, drei verschiedene Rechnungen.
```

```text tipp
`/` teilt mit Kommastelle, `//` teilt ganzzahlig, `%` liefert den Rest der Division: 7 geteilt durch 2 ist 3, Rest 1.
```

```markdown erklaerung
`7 / 2` ist `3.5`, `7 // 2` ist `3` (der ganze Teil), `7 % 2` ist `1` (der Rest).
```

## Fehler finden: Name falsch geschrieben {id=fehler-finden-name typ=bug}

Der Code bricht ab. Python meldet einen `NameError`: Einen Namen kennt es nicht.

**Aufgabe:** Führe den Code aus, lies die Meldung und repariere den Fehler. Ausgegeben werden soll `Verbinde mit Port 8443`.

```python start
port = 8443
print("Verbinde mit Port", Port)
```

```text tipp
Vergleich die beiden Zeilen Buchstabe für Buchstabe. Python unterscheidet Groß- und Kleinschreibung.
```

```text tipp
Die Variable heißt `port`, klein geschrieben.
```

```python check
pruefe("Verbinde mit Port 8443" in ausgabe.splitlines(), "Die Zeile Verbinde mit Port 8443 fehlt noch.")
fall = nochmal(port=9000)
pruefe("Verbinde mit Port 9000" in fall.ausgabe.splitlines(), "Gib den Wert der Variable aus, nicht eine feste Zahl.")
```

```python loesung
port = 8443
print("Verbinde mit Port", port)
```

```python falsch
port = 8443
print("Verbinde mit Port", "Port")
```

```python falsch
port = 8443
print("Verbinde mit Port 8443")
```

```markdown merksatz
Groß- und Kleinschreibung zählt: `port` und `Port` sind zwei verschiedene Namen. `NameError` heißt: Diesen Namen kennt Python nicht, oft ist es ein Tippfehler.
```

## Mehr Versuche {id=mehr-versuche typ=aendern}

Der Test soll 5 statt 3 Versuche machen. Die Wartezeit rechnet das Skript selbst aus.

**Aufgabe:** Ändere nur eine Zahl, sodass `Versuche: 5` und `Wartezeit gesamt: 25 Sekunden` erscheinen.

```python start
versuche = 3
wartezeit = 5
print("Versuche:", versuche)
print("Wartezeit gesamt:", versuche * wartezeit, "Sekunden")
```

```text tipp
Welche Variable hält die Anzahl der Versuche? Ändere ihren Wert in der ersten Zeile.
```

```python check
zeilen = ausgabe.splitlines()
pruefe(versuche == 5, "versuche soll 5 sein. Ändere den Wert dort, wo die Variable angelegt wird.")
pruefe(zeilen == ["Versuche: 5", "Wartezeit gesamt: 25 Sekunden"], "Die Ausgabe soll Versuche: 5 und Wartezeit gesamt: 25 Sekunden sein.")
fall = nochmal(wartezeit=2)
pruefe("Wartezeit gesamt: 10 Sekunden" in fall.ausgabe.splitlines(), "Lass die Wartezeit ausrechnen, statt 25 fest hinzuschreiben.")
```

```python loesung
versuche = 5
wartezeit = 5
print("Versuche:", versuche)
print("Wartezeit gesamt:", versuche * wartezeit, "Sekunden")
```

```python falsch
versuche = 3
wartezeit = 5
print("Versuche:", 5)
print("Wartezeit gesamt:", 25, "Sekunden")
```

```python falsch
versuche = 5
wartezeit = 5
print("Versuche:", versuche)
print("Wartezeit gesamt:", 25, "Sekunden")
```

```markdown merksatz
Ändere einen Wert dort, wo die Variable angelegt wird. Alles, was damit rechnet, passt sich an. Genau dafür gibt es Variablen.
```

## Laufzeit eines Testlaufs {id=laufzeit-testlauf typ=schreiben}

Ein Testlauf hat 14 Tests, jeder dauert 45 Sekunden.

**Aufgabe:** Lege die Werte in den Variablen `tests` und `dauer` ab, rechne und gib aus:

```ausgabe
Gesamt: 630 Sekunden
Das sind 10 Minuten und 30 Sekunden
```

```python start-einstieg
tests = 14
dauer = 45
gesamt = tests * dauer
minuten = gesamt // ___
sekunden = gesamt % ___
print("Gesamt:", gesamt, "Sekunden")
print("Das sind", minuten, "Minuten und", ___, "Sekunden")
```

```python start
tests = 14
dauer = 45
# gesamt, minuten und sekunden ausrechnen und ausgeben
```

```python start-sicher
# Dein Code
```

```text tipp
Erst die Gesamtdauer: `gesamt = tests * dauer`.
```

```text tipp
Eine Minute hat 60 Sekunden: `gesamt // 60` sind die ganzen Minuten, `gesamt % 60` der Rest.
```

```python check
zeilen = alle_zeilen_von(ausgabe)
pruefe("Gesamt: 630 Sekunden" in zeilen, "Die Zeile Gesamt: 630 Sekunden fehlt noch oder ist anders geschrieben.")
pruefe("Das sind 10 Minuten und 30 Sekunden" in zeilen, "Die Zeile Das sind 10 Minuten und 30 Sekunden fehlt noch. Tipp: // 60 und % 60.")
fall = nochmal(tests=3)
pruefe("Das sind 2 Minuten und 15 Sekunden" in alle_zeilen_von(fall.ausgabe), "Mit 3 Tests stimmt die Rechnung nicht. Rechne mit den Variablen statt mit festen Zahlen.")
fall = nochmal(tests=7, dauer=30)
pruefe("Das sind 3 Minuten und 30 Sekunden" in alle_zeilen_von(fall.ausgabe), "Mit 7 Tests zu je 30 Sekunden stimmt die Rechnung nicht: 210 Sekunden sind 3 Minuten und 30 Sekunden. Rechne mit tests und dauer, und nicht runden, sondern // 60 und % 60.")
```

```python loesung
tests = 14
dauer = 45
gesamt = tests * dauer
minuten = gesamt // 60
sekunden = gesamt % 60
print("Gesamt:", gesamt, "Sekunden")
print("Das sind", minuten, "Minuten und", sekunden, "Sekunden")
```

```python falsch
tests = 14
dauer = 45
print("Gesamt: 630 Sekunden")
print("Das sind 10 Minuten und 30 Sekunden")
```

```python falsch
tests = 14
dauer = 45
gesamt = tests * dauer
print("Gesamt:", gesamt, "Sekunden")
print("Das sind", gesamt / 60, "Minuten und", gesamt % 60, "Sekunden")
```

```python falsch
tests = 14
dauer = 45
gesamt = tests * dauer
print("Gesamt:", gesamt, "Sekunden")
print("Das sind", round(gesamt / 60), "Minuten und", gesamt % 60, "Sekunden")
```

```python falsch
tests = 14
dauer = 45
gesamt = tests * 45
print("Gesamt:", gesamt, "Sekunden")
print("Das sind", gesamt // 60, "Minuten und", gesamt % 60, "Sekunden")
```

```python richtig
tests = 14
dauer = 45
gesamt = tests * dauer
print("Gesamt:", gesamt, "Sekunden")
print("Das sind", gesamt // 60, "Minuten und", gesamt % 60, "Sekunden")
```

```markdown merksatz
`// 60` ergibt die ganzen Minuten, `% 60` die restlichen Sekunden. Wer mit Variablen rechnet statt mit festen Zahlen, bekommt auch mit anderen Werten das richtige Ergebnis.
```

## Herausforderung: Erfolgsquote {id=herausforderung-erfolgsquote typ=schreiben niveau=sicher}

Von 40 Tests sind 37 bestanden.

**Aufgabe:** Lege `gesamt = 40` und `bestanden = 37` an und gib aus:

```ausgabe
Bestanden: 37 von 40
Fehlgeschlagen: 3
Quote: 92.5 Prozent
```

```python start
# Dein Code
```

```text tipp
Fehlgeschlagen ist der Rest: `gesamt - bestanden`.
```

```text tipp
Die Quote in Prozent: `bestanden / gesamt * 100`.
```

```python check
zeilen = alle_zeilen_von(ausgabe)
for soll in ["Bestanden: 37 von 40", "Fehlgeschlagen: 3", "Quote: 92.5 Prozent"]:
    pruefe(soll in zeilen, f"Die Zeile {soll} fehlt noch oder ist anders geschrieben.")
fall = nochmal(gesamt=50, bestanden=30)
pruefe("Fehlgeschlagen: 20" in fall.ausgabe.splitlines(), "Mit 30 von 50 stimmt Fehlgeschlagen nicht. Rechne mit gesamt und bestanden.")
pruefe("Quote: 60.0 Prozent" in fall.ausgabe.splitlines(), "Mit 30 von 50 stimmt die Quote nicht. Rechne mit gesamt und bestanden.")
```

```python loesung
gesamt = 40
bestanden = 37
print("Bestanden:", bestanden, "von", gesamt)
print("Fehlgeschlagen:", gesamt - bestanden)
print("Quote:", bestanden / gesamt * 100, "Prozent")
```

```python falsch
gesamt = 40
bestanden = 37
print("Bestanden:", bestanden, "von", gesamt)
print("Fehlgeschlagen:", gesamt - bestanden)
print("Quote:", bestanden // gesamt * 100, "Prozent")
```

```python falsch
gesamt = 40
bestanden = 37
print("Bestanden:", bestanden, "von", gesamt)
print("Fehlgeschlagen:", 3)
print("Quote:", 92.5, "Prozent")
```

```python falsch
gesamt = 40
bestanden = 37
print("Bestanden:", bestanden, "von", gesamt)
print("Fehlgeschlagen:", 40 - bestanden)
print("Quote:", bestanden / 40 * 100, "Prozent")
```

```python richtig
gesamt = 40
bestanden = 37
fehlgeschlagen = gesamt - bestanden
quote = 100 * bestanden / gesamt
print("Bestanden:", bestanden, "von", gesamt)
print("Fehlgeschlagen:", fehlgeschlagen)
print("Quote:", quote, "Prozent")
```

```markdown merksatz
`/` liefert eine Kommazahl, `//` schneidet ab. Für eine Quote brauchst du `/`, sonst wird aus 37 von 40 einfach 0.
```

## Wofür in Robot Framework? {id=wofuer-in-robot-framework typ=robot}

In Robot Framework stehen Variablen als `${NAME}`. Feste Werte legst du im Abschnitt `* Variables *` ab. Gerechnet wird mit dem Keyword `Evaluate`: Was dahinter steht, rechnet Python aus. Ein Stück Code, das einen Wert ergibt, wie `30 * 3`, heißt Ausdruck.

```robot
*** Variables ***
${TIMEOUT}       30
${VERSUCHE}      3

*** Test Cases ***
Wartezeit berechnen
    ${gesamt}=    Evaluate    ${TIMEOUT} * ${VERSUCHE}
    Log To Console    Maximal ${gesamt} Sekunden
```

Robot setzt die Werte in den Ausdruck ein, Python rechnet `30 * 3` aus. Ändert sich `${TIMEOUT}`, passt sich die Wartezeit an, genau wie in Python.

## Wiederholung {typ=karten}

```python karte
a = 5
b = a * 2
a = 1
print(a, b)
```

```python karte
print(9 // 4, 9 % 4)
```

```python karte
versuche = 2
versuche = versuche + 1
print(versuche)
```

## Einstufung: Werte verfolgen {id=einstufung-werte-verfolgen typ=vorhersage zweck=einstufung}

Was gibt der Code aus?

```python code
x = 10
y = x / 4
x = x + 1
print(x, y)
```

```text denkfehler
11 2
---
`/` liefert eine Kommazahl: `10 / 4` ist `2.5`.
```

```text denkfehler
10 2.5
---
`x = x + 1` erhöht `x` auf 11.
```

## Einstufung: Sekunden umrechnen {id=einstufung-sekunden-umrechnen typ=schreiben zweck=einstufung}

**Aufgabe:** Rechne die Sekunden in Minuten und Sekunden um. Ausgegeben werden soll `3 Minuten 20 Sekunden`.

```python start
sekunden = 200
# Ausgabe: 3 Minuten 20 Sekunden
```

```python check
pruefe("3 Minuten 20 Sekunden" in ausgabe.splitlines(), "Die Zeile 3 Minuten 20 Sekunden fehlt noch.")
fall = nochmal(sekunden=125)
pruefe("2 Minuten 5 Sekunden" in fall.ausgabe.splitlines(), "Rechne mit der Variable sekunden statt mit festen Zahlen.")
```

```python loesung
sekunden = 200
print(sekunden // 60, "Minuten", sekunden % 60, "Sekunden")
```

```python falsch
sekunden = 200
print("3 Minuten 20 Sekunden")
```

```python falsch
sekunden = 200
print(sekunden / 60, "Minuten", sekunden % 60, "Sekunden")
```

```python richtig
sekunden = 200
minuten = sekunden // 60
sekunden = sekunden % 60
print(minuten, "Minuten", sekunden, "Sekunden")
```
