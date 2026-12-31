---
titel: Datentypen – alles ist ein Objekt
dauer_min: 25
version: 1
fuehrt_ein: [bool, type, typumwandlung, objekte]
ziele:
  - Mit type() herausfinden, welchen Typ ein Wert hat
  - Text und Zahlen mit int(), float() und str() umwandeln
  - Erklären, warum "8443" und 8443 nicht dasselbe sind
---

## Jeder Wert hat einen Typ {id=jeder-wert-hat-einen-typ typ=info niveau=einstieg}

`8443` und `"8443"` sehen fast gleich aus, sind für Python aber verschiedene Dinge:

- `8443` ist eine ganze Zahl, Typ `int`
- `2.5` ist eine Kommazahl, Typ `float`
- `"8443"` ist Text, Typ `str` (String)
- `True` und `False` sind Wahrheitswerte, Typ `bool`

Mit `type()` fragst du Python, welcher Typ ein Wert hat:

```python
print(type(8443))     # <class 'int'>
print(type("8443"))   # <class 'str'>
```

Der Typ entscheidet, was geht: Mit Zahlen kann man rechnen, mit Text nicht.

## Typen umwandeln {id=typen-umwandeln typ=info}

Mit `int()`, `float()` und `str()` machst du aus einem Wert einen anderen Typ:

```python
port = int("8443")      # Text wird Zahl: 8443
print(port + 1)         # 8444
text = str(8443)        # Zahl wird Text: "8443"
print(text + "1")       # 84431, Text wird angehängt
print(float("2.5") * 2) # 5.0
```

`+` macht bei Zahlen eine Rechnung und hängt bei Text zusammen. Text und Zahl mischen geht nicht: `"8443" + 1` bricht mit einem `TypeError` ab.

`bool()` macht aus einem Wert `True` oder `False`: Leerer Text und `0` ergeben `False`, Text mit Inhalt und andere Zahlen `True`.

```markdown hintergrund
In Python ist **alles ein Objekt**: jede Zahl, jeder Text, sogar `True`. Ein Objekt weiß, zu welcher Klasse es gehört. Darum zeigt `type()` etwas wie `<class 'int'>`.

Die Klasse legt fest, was ein Objekt kann. Zahlen können rechnen, ein Text kann zum Beispiel eine Fassung von sich in Großbuchstaben liefern. Diese Fähigkeiten heißen Methoden, sie kommen in der Lektion „Strings – Text bearbeiten“.
```

## Was gibt der Code aus? {id=was-gibt-der-code-aus typ=vorhersage}

`port` kommt als Text an, so wie aus einer Konfigurationsdatei. Was gibt der Code aus?

```python code
port = "8443"
print(port + "1")
print(int(port) + 1)
print(type(port))
```

```text denkfehler
8444
8444
<class 'str'>
---
`port` ist Text. `+` hängt Texte aneinander: `"8443" + "1"` ergibt `84431`.
```

```text denkfehler
84431
8444
<class 'int'>
---
`int(port)` wandelt nur für diese eine Rechnung um. `port` selbst bleibt ein String.
```

```text tipp
`port` steht in Anführungszeichen. Frag dich bei jeder Zeile: Rechnet Python hier mit Text oder mit einer Zahl?
```

```text tipp
`+` hängt Texte aneinander, rechnet aber Zahlen zusammen. `int(port)` wandelt nur für diese Zeile um, `port` bleibt Text.
```

```markdown erklaerung
Zeile 2 hängt Text an Text: `84431`. Zeile 3 wandelt erst in eine Zahl um und rechnet: `8444`. `port` selbst hat sich dabei nicht geändert, es ist weiterhin `str`.
```

## Umwandeln und rechnen {id=umwandeln-und-rechnen typ=vorhersage niveau=einstieg}

Was gibt der Code aus?

```python code
print(int("42") + 8)
print(str(42) + "8")
print(int(7.9))
```

```text denkfehler
50
50
7
---
`str(42)` macht Text daraus, und `+` hängt Text an: `428`.
```

```text denkfehler
50
428
8
---
`int()` schneidet die Nachkommastellen ab, es rundet nicht: `int(7.9)` ist `7`.
```

```text tipp
Schau bei jeder Zeile zuerst, was die Umwandlung liefert, und erst dann, was `+` damit macht.
```

```text tipp
`str(42)` ist Text, Text plus Text wird aneinandergehängt. `int()` rundet nicht, es schneidet die Nachkommastellen ab.
```

```markdown erklaerung
`int("42") + 8` rechnet: `50`. `str(42) + "8"` hängt an: `428`. `int(7.9)` schneidet ab: `7`.
```

## Fehler finden: Text plus Zahl {id=fehler-finden-text-plus-zahl typ=bug}

Der Code bricht mit einem `TypeError` ab.

**Aufgabe:** Repariere ihn, sodass `Port: 8443` erscheint.

```python start
port = 8443
print("Port: " + port)
```

```text tipp
`"Port: "` ist Text, `port` ist eine Zahl. `+` kann beides nicht verbinden.
```

```text tipp
Mach aus der Zahl Text: `str(port)`. Oder trenne die Teile in `print()` mit Komma: Dann setzt `print()` selbst ein Leerzeichen dazwischen, das im Text muss weg.
```

```python check
pruefe("Port:  8443" not in ausgabe.splitlines(), "Fast: Da stehen zwei Leerzeichen. Beim Komma setzt print() selbst eines, lösch das Leerzeichen hinter dem Doppelpunkt im Text.")
pruefe("Port: 8443" in ausgabe.splitlines(), "Die Zeile Port: 8443 fehlt noch.")
fall = nochmal(port=9000)
pruefe("Port: 9000" in fall.ausgabe.splitlines(), "Gib den Wert der Variable aus, nicht eine feste Zahl.")
```

```python loesung
port = 8443
print("Port: " + str(port))
```

```python falsch
port = 8443
print("Port: " + "port")
```

```python falsch
port = 8443
print("Port: 8443")
```

```python falsch
port = 8443
print("Port: " + int(port))
```

```python falsch
port = 8443
print("Port: ", port)
```

```python richtig
port = 8443
print("Port:", port)
```

```markdown merksatz
Text und Zahl lassen sich nicht mit `+` verbinden. Mach die Zahl mit `str()` zu Text, oder trenne die Teile in `print()` mit Komma.
```

## Wartezeit aus der Konfiguration {id=wartezeit-aus-konfiguration typ=aendern}

`timeout` kommt als Text aus einer Konfigurationsdatei. Der Code gibt `3030` aus statt `60`.

**Aufgabe:** Wandle `timeout` beim Rechnen um, sodass `Doppelte Wartezeit: 60` erscheint. Die erste Zeile bleibt, wie sie ist: So kommt der Wert nun mal an.

```python start
timeout = "30"
print("Doppelte Wartezeit:", timeout * 2)
```

```text tipp
`"30" * 2` wiederholt den Text: `3030`. Für eine Rechnung brauchst du eine Zahl.
```

```text tipp
`int(timeout) * 2`
```

```python check
pruefe("Doppelte Wartezeit: 60.0" not in ausgabe.splitlines(), "Fast: float() macht eine Kommazahl daraus, darum steht da 60.0. Für ganze Sekunden nimm int().")
pruefe("Doppelte Wartezeit: 60" in ausgabe.splitlines(), "Die Zeile Doppelte Wartezeit: 60 fehlt noch.")
fall = nochmal(timeout="45")
pruefe("Doppelte Wartezeit: 90" in fall.ausgabe.splitlines(), "timeout kommt als Text an, daran lässt sich nichts ändern. Wandle ihn beim Rechnen um.")
```

```python loesung
timeout = "30"
print("Doppelte Wartezeit:", int(timeout) * 2)
```

```python falsch
timeout = 30
print("Doppelte Wartezeit:", timeout * 2)
```

```python falsch
timeout = "30"
print("Doppelte Wartezeit:", 60)
```

```python falsch
timeout = "30"
print("Doppelte Wartezeit:", str(timeout) * 2)
```

```python falsch
timeout = "30"
print("Doppelte Wartezeit:", float(timeout) * 2)
```

```python richtig
timeout = "30"
timeout = int(timeout)
print("Doppelte Wartezeit:", timeout * 2)
```

```markdown merksatz
Werte von außen, aus Dateien, Eingaben oder Robot-Variablen, sind oft Text. Vor dem Rechnen mit `int()` oder `float()` umwandeln.
```

## Werte aus der Konfiguration umwandeln {id=werte-umwandeln typ=schreiben}

`port` und `timeout` kommen als Text an.

**Aufgabe:** Wandle `port` in eine ganze Zahl und `timeout` in eine Kommazahl um. Gib dann aus:

```ausgabe
Nächster Port: 8444
Timeout doppelt: 5.0
```

```python start-einstieg
port = "8443"
timeout = "2.5"
port_zahl = ___(port)
timeout_zahl = ___(timeout)
print("Nächster Port:", port_zahl + 1)
print("Timeout doppelt:", timeout_zahl * ___)
```

```python start
port = "8443"
timeout = "2.5"
port_zahl = int(port)
# timeout umwandeln, dann beide Zeilen ausgeben
```

```python start-sicher
port = "8443"
timeout = "2.5"
```

```text tipp
Ganze Zahl: `int()`. Kommazahl: `float()`.
```

```text tipp
`timeout_zahl = float(timeout)`, danach `timeout_zahl * 2`.
```

```python check
zeilen = alle_zeilen_von(ausgabe)
pruefe("Nächster Port: 8444" in zeilen, "Die Zeile Nächster Port: 8444 fehlt noch. Wandle port mit int() um und rechne + 1.")
pruefe("Timeout doppelt: 5.0" in zeilen, "Die Zeile Timeout doppelt: 5.0 fehlt noch. Wandle timeout mit float() um.")
fall = nochmal(port="9000", timeout="1.5")
neu = fall.ausgabe.splitlines()
pruefe("Nächster Port: 9001" in neu and "Timeout doppelt: 3.0" in neu, "Mit anderen Werten stimmt es nicht. Rechne mit den umgewandelten Variablen statt mit festen Zahlen.")
```

```python loesung
port = "8443"
timeout = "2.5"
port_zahl = int(port)
timeout_zahl = float(timeout)
print("Nächster Port:", port_zahl + 1)
print("Timeout doppelt:", timeout_zahl * 2)
```

```python falsch
port = "8443"
timeout = "2.5"
print("Nächster Port:", 8444)
print("Timeout doppelt:", 5.0)
```

```python falsch
port = "8443"
timeout = "2.5"
port_zahl = int(port)
timeout_zahl = int(float(timeout))
print("Nächster Port:", port_zahl + 1)
print("Timeout doppelt:", timeout_zahl * 2)
```

```python richtig
port = "8443"
timeout = "2.5"
port = int(port)
timeout = float(timeout)
print("Nächster Port:", port + 1)
print("Timeout doppelt:", timeout * 2)
```

```markdown merksatz
`int()` für ganze Zahlen, `float()` für Kommazahlen. Erst umwandeln, dann rechnen.
```

## Herausforderung: Antwortzeit aus Text {id=herausforderung-antwortzeit typ=schreiben niveau=sicher}

Die Antwortzeit eines Servers kommt als Text in Millisekunden, mit Nachkommastellen.

**Aufgabe:** Gib die Antwortzeit in ganzen Sekunden und restlichen Millisekunden aus, ohne Nachkommastellen:

```ausgabe
Antwortzeit: 1 s 234 ms
```

```python start
antwort = "1234.567"
# Dein Code
```

```text tipp
`int("1234.567")` geht nicht: `int()` versteht keinen Punkt im Text. Erst `float()`, dann `int()`.
```

```text tipp
`int()` schneidet ab: `int(1234.567)` ist `1234`. Danach `// 1000` und `% 1000`.
```

```python check
pruefe("Antwortzeit: 1 s 234 ms" in ausgabe.splitlines(), "Die Zeile Antwortzeit: 1 s 234 ms fehlt noch oder ist anders geschrieben.")
fall = nochmal(antwort="98.9")
pruefe("Antwortzeit: 0 s 98 ms" in fall.ausgabe.splitlines(), "Mit antwort = \"98.9\" soll Antwortzeit: 0 s 98 ms erscheinen. Schneide ab, statt zu runden, und rechne mit der Variable.")
```

```python loesung
antwort = "1234.567"
ms = int(float(antwort))
print("Antwortzeit:", ms // 1000, "s", ms % 1000, "ms")
```

```python falsch
antwort = "1234.567"
ms = int(antwort)
print("Antwortzeit:", ms // 1000, "s", ms % 1000, "ms")
```

```python falsch
antwort = "1234.567"
ms = round(float(antwort))
print("Antwortzeit:", ms // 1000, "s", ms % 1000, "ms")
```

```python falsch
antwort = "1234.567"
print("Antwortzeit: 1 s 234 ms")
```

```python richtig
antwort = "1234.567"
antwort = int(float(antwort))
sekunden = antwort // 1000
print("Antwortzeit:", sekunden, "s", antwort % 1000, "ms")
```

```markdown merksatz
Text mit Nachkommastellen erst mit `float()` umwandeln, dann mit `int()` abschneiden. `int()` rundet nicht.
```

## Wofür in Robot Framework? {id=wofuer-in-robot-framework typ=robot}

In Robot Framework ist ein Wert erst einmal Text. `${PORT}` mit dem Wert `8443` ist ein String. Eine Zahl schreibst du als `${8443}`.

```robot
*** Variables ***
${PORT}          8443
${PORT_ZAHL}     ${8443}

*** Test Cases ***
Port prüfen
    Should Be Equal As Integers    ${PORT}    ${PORT_ZAHL}
    ${port}=    Convert To Integer    ${PORT}
    Should Be Equal    ${port}    ${PORT_ZAHL}
    ${naechster}=    Evaluate    ${port} + 1
    Log To Console    Nächster Port: ${naechster}
```

`Should Be Equal    ${PORT}    ${PORT_ZAHL}` liefe rot: Text gegen Zahl, genau wie in Python. Die Meldung lautet `8443 (string) != 8443 (integer)`. `Should Be Equal As Integers` wandelt vorher beide um. `Convert To Integer` ist das `int()` von Robot Framework, danach ist auch `Should Be Equal` grün.

Achtung: `Should Be Equal    ${PORT}    8443` ist grün, denn eine Zahl direkt im Test ist auch Text. Steht in einer Meldung derselbe Wert mit zwei verschiedenen Typen in Klammern, ist der Typ schuld.

## Wiederholung {typ=karten}

```python karte
print("5" + "5", 5 + 5)
```

```python karte
print(int("12") * 2, str(12) * 2)
```

```python karte
print(bool(0), bool("x"))
```

## Einstufung: Text mal Zahl {id=einstufung-text-mal-zahl typ=vorhersage zweck=einstufung}

Was gibt der Code aus?

```python code
a = "7"
b = 3
print(a * b, int(a) * b)
```

```text denkfehler
21 21
---
`a` ist Text. Text mal Zahl wiederholt den Text: `777`.
```

```text denkfehler
777 777
---
`int(a)` macht aus `"7"` die Zahl 7, also `7 * 3 = 21`.
```

## Einstufung: Zahl in Text einbauen {id=einstufung-zahl-in-text typ=bug zweck=einstufung}

**Aufgabe:** Der Code bricht ab. Repariere ihn, sodass `Anzahl Tests: 12` erscheint.

```python start
tests = 12
print("Anzahl Tests: " + tests)
```

```python check
pruefe("Anzahl Tests:  12" not in ausgabe.splitlines(), "Fast: Da stehen zwei Leerzeichen. Beim Komma setzt print() selbst eines, lösch das Leerzeichen hinter dem Doppelpunkt im Text.")
pruefe("Anzahl Tests: 12" in ausgabe.splitlines(), "Die Zeile Anzahl Tests: 12 fehlt noch.")
fall = nochmal(tests=5)
pruefe("Anzahl Tests: 5" in fall.ausgabe.splitlines(), "Gib den Wert der Variable aus, nicht eine feste Zahl.")
```

```python loesung
tests = 12
print("Anzahl Tests: " + str(tests))
```

```python richtig
tests = 12
print("Anzahl Tests:", tests)
```

```python falsch
tests = 12
print("Anzahl Tests: ", tests)
```

```python falsch
tests = 12
print("Anzahl Tests: 12")
```

```python falsch
tests = 12
print("Anzahl Tests: " + "tests")
```
