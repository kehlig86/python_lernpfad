---
id: s1-b04-l04
titel: Module importieren
stufe: 1
block: 4
block_titel: Funktionen und Module
nummer: 4
dauer_min: 25
version: 1
fuehrt_ein: [module]
braucht: [print, strings, kommentare, variablen, zahlen, rechnen, bool, type, typumwandlung, objekte, methoden, f-strings, listen, index, len, in, listen-aendern, slicing, dict, get, tupel, sets, verschachtelt, vergleiche, bool-logik, if, einrueckung, for, range, while, schleifen-steuerung, zaehlmuster, assert, comprehensions, funktionen, return, parameter, scope]
ziele:
  - Module der Standardbibliothek mit import einbinden
  - Mit from ... import einzelne Namen holen
  - Counter, statistics und datetime für typische Testaufgaben nutzen
---

## Python bringt viel mit {id=python-bringt-viel-mit typ=info niveau=einstieg}

Vieles musst du nicht selbst schreiben: Python bringt eine große Sammlung fertiger Funktionen mit, die **Standardbibliothek**. Sie ist in **Module** aufgeteilt. Ein Modul holst du mit `import` in dein Skript.

```python
import math
print(math.ceil(7 / 2))    # 4: aufrunden
```

Nach `import math` erreichst du alles aus dem Modul über den Modulnamen und einen Punkt: `math.ceil`, `math.floor`, `math.sqrt`.

## import, from und as {id=import-from-as typ=info}

Drei Schreibweisen, je nachdem, wie oft du etwas brauchst:

```python
import statistics                      # ganzes Modul
print(statistics.median([850, 400, 1200]))

from collections import Counter        # nur Counter
print(Counter(["ERROR", "INFO", "ERROR"]))

from datetime import date, timedelta   # mehrere Namen
print(date(2027, 1, 11) + timedelta(days=7))
```

| Modul | Wofür im Testalltag |
| --- | --- |
| `collections` | `Counter` zählt, wie oft etwas vorkommt |
| `statistics` | `mean` (Mittelwert), `median` für Antwortzeiten |
| `datetime` | Datum und Uhrzeit rechnen, etwa Ablaufdaten |
| `math` | auf- und abrunden |

Imports stehen ganz oben im Skript. So sieht man auf einen Blick, was es braucht.

```markdown hintergrund
Ein Modul ist eine Python-Datei. `import statistics` sucht eine Datei `statistics.py` in der Standardbibliothek oder in installierten Paketen, führt sie einmal aus und stellt ihre Namen bereit. Mit `import statistics as st` gibst du ihr einen kürzeren Namen.

`from modul import *` holt alles auf einmal. Das ist bequem, aber dann weiß niemand mehr, woher ein Name stammt. Im Team ist es tabu.
```

## Was gibt der Code aus? {id=was-gibt-der-code-aus typ=vorhersage}

`Counter` zählt für dich. Was liefert er?

```python code
from collections import Counter
level = ["ERROR", "INFO", "ERROR", "WARN", "ERROR"]
zaehler = Counter(level)
print(zaehler["ERROR"])
print(zaehler.most_common(1))
print(zaehler["DEBUG"])
```

```text denkfehler
3
[('ERROR', 3)]
KeyError
---
Ein `Counter` liefert für unbekannte Schlüssel 0, statt abzubrechen. Das macht ihn so bequem.
```

```text denkfehler
3
ERROR
0
---
`most_common(1)` liefert eine Liste mit dem häufigsten Paar aus Wert und Anzahl, nicht nur den Wert.
```

```markdown erklaerung
`ERROR` kommt dreimal vor. `most_common(1)` liefert die Liste mit dem häufigsten Paar. Nach `DEBUG` gefragt, antwortet der Counter mit 0.
```

## Mit Datumswerten rechnen {id=mit-datumswerten-rechnen typ=vorhersage niveau=einstieg}

Was gibt der Code aus?

```python code
from datetime import date, timedelta
start = date(2027, 1, 29)
print(start + timedelta(days=3))
print((date(2027, 3, 1) - start).days)
```

```text denkfehler
2027-01-32
31
---
`datetime` kennt den Kalender: Drei Tage nach dem 29. Januar ist der 1. Februar.
```

```text denkfehler
2027-02-01
32
---
Vom 29. Januar bis 1. Februar sind es 3 Tage, dann 28 Tage Februar (2027 ist kein Schaltjahr): zusammen 31.
```

```markdown erklaerung
`timedelta` ist eine Zeitspanne. Datum plus Spanne ergibt ein Datum, Datum minus Datum ergibt eine Spanne, deren `.days` die Tage sind.
```

## Fehler finden: Modul fehlt {id=fehler-finden-modul-fehlt typ=bug}

Das Skript soll Mittelwert und Median der Antwortzeiten zeigen. Beim Median bricht es ab.

**Aufgabe:** Führe den Code aus und lies die Meldung. Repariere den Import oder den Aufruf, sodass `Median: 920.0` erscheint.

```python start
from statistics import mean
zeiten = [850, 1200, 400, 2400, 990, 460]
print("Mittel:", mean(zeiten))
print("Median:", statistics.median(zeiten))
```

```text tipp
`from statistics import mean` holt nur `mean`. Den Namen `statistics` selbst kennt das Skript damit nicht.
```

```text tipp
Hol `median` dazu: `from statistics import mean, median`, und ruf es als `median(zeiten)` auf.
```

```python check
zeilen = [z.strip() for z in ausgabe.splitlines()]
pruefe(zeilen == ["Mittel: 1050", "Median: 920.0"], f"Erwartet sind Mittel: 1050 und Median: 920.0, nicht {zeilen}.")
fall = nochmal(zeiten=[100, 200, 600])
pruefe([z.strip() for z in fall.ausgabe.splitlines()] == ["Mittel: 300", "Median: 200"], "Mit anderen Zeiten stimmt die Ausgabe nicht: Rechne mit mean und median, statt die Werte einzutragen.")
```

```python loesung
from statistics import mean, median
zeiten = [850, 1200, 400, 2400, 990, 460]
print("Mittel:", mean(zeiten))
print("Median:", median(zeiten))
```

```python falsch
from statistics import mean
zeiten = [850, 1200, 400, 2400, 990, 460]
print("Mittel:", mean(zeiten))
```

```python falsch
from statistics import mean
zeiten = [850, 1200, 400, 2400, 990, 460]
print("Mittel:", mean(zeiten))
print("Median:", sorted(zeiten)[3])
```

```python richtig
import statistics
zeiten = [850, 1200, 400, 2400, 990, 460]
print("Mittel:", statistics.mean(zeiten))
print("Median:", statistics.median(zeiten))
```

```markdown merksatz
`import modul` macht den Modulnamen bekannt, `from modul import name` nur den einzelnen Namen. Die Meldung `name '...' is not defined` heißt oft: Import fehlt oder passt nicht zum Aufruf.
```

## Ablaufdatum anpassen {id=ablaufdatum-anpassen typ=aendern}

Testkonten laufen bisher nach 30 Tagen ab. Die neue Sicherheitsvorgabe sagt: nach zwei Wochen.

**Aufgabe:** Ändere die Berechnung so, dass ein Konto 14 Tage nach seiner Erstellung abläuft.

```python start
from datetime import date, timedelta
erstellt = date(2027, 1, 11)
ablauf = erstellt + timedelta(days=30)
print("Konto läuft ab am", ablauf)
```

```text tipp
Nur die Zeitspanne ändert sich, die Zeile mit `timedelta`.
```

```text tipp
`timedelta(days=14)` oder gleichwertig `timedelta(weeks=2)`.
```

```python check
pruefe(ablauf == date(2027, 1, 25), f"ablauf soll der 25. Januar 2027 sein, nicht {ablauf}.")
pruefe(nochmal(erstellt=date(2027, 2, 20)).ablauf == date(2027, 3, 6), "Bei einem anderen Erstelldatum stimmt der Ablauf nicht. Rechnest du mit erstellt?")
pruefe("Konto läuft ab am 2027-01-25" in ausgabe, "Die Ausgabe soll Konto läuft ab am 2027-01-25 lauten.")
```

```python loesung
from datetime import date, timedelta
erstellt = date(2027, 1, 11)
ablauf = erstellt + timedelta(days=14)
print("Konto läuft ab am", ablauf)
```

```python falsch
from datetime import date, timedelta
erstellt = date(2027, 1, 11)
ablauf = erstellt + timedelta(days=2)
print("Konto läuft ab am", ablauf)
```

```python falsch
from datetime import date, timedelta
erstellt = date(2027, 1, 11)
ablauf = date(2027, 1, 25)
print("Konto läuft ab am", ablauf)
```

```python richtig
from datetime import date, timedelta
erstellt = date(2027, 1, 11)
ablauf = erstellt + timedelta(weeks=2)
print("Konto läuft ab am", ablauf)
```

```markdown merksatz
Mit Datumswerten rechnest du nie von Hand, sondern mit `timedelta`. Dann stimmen Monatsenden und Schaltjahre von selbst.
```

## Fehler zählen mit Counter {id=fehler-zaehlen-mit-counter typ=schreiben}

Die Zählschleife aus dem Block „Ablaufsteuerung“ erledigt `Counter` in einer Zeile.

**Aufgabe:** Zähle mit `Counter`, wie oft jedes Level vorkommt, und gib die **zwei häufigsten** aus, jeweils als `ERROR: 3`. Die Daten: `level = ["ERROR", "INFO", "ERROR", "WARN", "INFO", "ERROR"]`.

```python start-einstieg
from collections import ___
level = ["ERROR", "INFO", "ERROR", "WARN", "INFO", "ERROR"]
zaehler = Counter(level)
for name, anzahl in zaehler.most_common(___):
    print(f"{name}: {anzahl}")
```

```python start
level = ["ERROR", "INFO", "ERROR", "WARN", "INFO", "ERROR"]
# mit Counter zählen, die zwei häufigsten ausgeben
```

```python start-sicher
# Dein Code
```

```text tipp
Der Import steht ganz oben: `from collections import Counter`.
```

```text tipp
`zaehler.most_common(2)` liefert die zwei häufigsten Paare aus Wert und Anzahl. Pack sie in der Schleife aus.
```

```text tipp
Jede Zeile hat die Form `ERROR: 3`, also Name, Doppelpunkt, Leerzeichen, Anzahl.
```

```python check
zeilen = [z.strip() for z in ausgabe.splitlines() if z.strip()]
pruefe(zeilen == ["ERROR: 3", "INFO: 2"], f"Erwartet sind ERROR: 3 und INFO: 2, nicht {zeilen}.")
fall = [z.strip() for z in nochmal(level=["WARN", "WARN", "DEBUG", "INFO", "WARN", "INFO"]).ausgabe.splitlines() if z.strip()]
pruefe(fall == ["WARN: 3", "INFO: 2"], f"Mit anderen Daten passt es nicht: {fall}")
```

```python loesung
from collections import Counter
level = ["ERROR", "INFO", "ERROR", "WARN", "INFO", "ERROR"]
zaehler = Counter(level)
for name, anzahl in zaehler.most_common(2):
    print(f"{name}: {anzahl}")
```

```python falsch
from collections import Counter
level = ["ERROR", "INFO", "ERROR", "WARN", "INFO", "ERROR"]
zaehler = Counter(level)
for name, anzahl in zaehler.most_common(1):
    print(f"{name}: {anzahl}")
```

```python falsch
from collections import Counter
level = ["ERROR", "INFO", "ERROR", "WARN", "INFO", "ERROR"]
zaehler = Counter(level)
for name, anzahl in zaehler.items():
    print(f"{name}: {anzahl}")
```

```python falsch
level = ["ERROR", "INFO", "ERROR", "WARN", "INFO", "ERROR"]
print("ERROR: 3")
print("INFO: 2")
```

```python richtig
import collections
level = ["ERROR", "INFO", "ERROR", "WARN", "INFO", "ERROR"]
for name, anzahl in collections.Counter(level).most_common(2):
    print(name + ":", anzahl)
```

```markdown merksatz
Bevor du etwas selbst baust, lohnt ein Blick in die Standardbibliothek. `Counter` und `most_common()` ersetzen eine ganze Zählschleife.
```

## Herausforderung: Lauffenster berechnen {id=herausforderung-lauffenster typ=schreiben niveau=sicher}

Der Nachtlauf startet um 22:00 Uhr, die Tests laufen nacheinander.

**Aufgabe:** Gib für jeden Test aus, wann er endet, und zum Schluss Endzeit und Gesamtdauer:

```text
Test 1 endet 22:05:00
Test 2 endet 22:26:00
Test 3 endet 22:26:45
Test 4 endet 23:06:45
Fertig um 23:06:45, Dauer 1:06:45
```

Eine Uhrzeit formatierst du mit `zeitpunkt.strftime("%H:%M:%S")`. Eine Zeitspanne zeigt `str()` schon in der Form `1:06:45`.

```python start
from datetime import datetime, timedelta
start = datetime(2027, 1, 11, 22, 0, 0)
dauern = [300, 1260, 45, 2400]
# Dein Code
```

```text tipp
Führ eine laufende Uhrzeit mit: Sie beginnt bei `start`, jeder Test addiert `timedelta(seconds=dauer)`. `enumerate()` kennst du noch nicht, also zählst du die Testnummer selbst mit.
```

```text tipp
Die Gesamtdauer ist Endzeit minus Start, eine `timedelta`. Mit `str(spanne)` oder direkt im f-String wird daraus `1:06:45`.
```

```python check
def zeilen_von(text):
    return [z.strip() for z in text.splitlines() if z.strip()]
pruefe(zeilen_von(ausgabe) == ["Test 1 endet 22:05:00", "Test 2 endet 22:26:00", "Test 3 endet 22:26:45", "Test 4 endet 23:06:45", "Fertig um 23:06:45, Dauer 1:06:45"], f"Die Ausgabe passt noch nicht: {zeilen_von(ausgabe)}")
fall = zeilen_von(nochmal(start=datetime(2027, 1, 11, 23, 30, 0), dauern=[1800, 1800]).ausgabe)
pruefe(fall == ["Test 1 endet 00:00:00", "Test 2 endet 00:30:00", "Fertig um 00:30:00, Dauer 1:00:00"], f"Über Mitternacht passt es nicht: {fall}")
```

```python loesung
from datetime import datetime, timedelta
start = datetime(2027, 1, 11, 22, 0, 0)
dauern = [300, 1260, 45, 2400]
jetzt = start
nummer = 0
for dauer in dauern:
    nummer = nummer + 1
    jetzt = jetzt + timedelta(seconds=dauer)
    print(f"Test {nummer} endet {jetzt.strftime('%H:%M:%S')}")
print(f"Fertig um {jetzt.strftime('%H:%M:%S')}, Dauer {jetzt - start}")
```

```python falsch
from datetime import datetime, timedelta
start = datetime(2027, 1, 11, 22, 0, 0)
dauern = [300, 1260, 45, 2400]
nummer = 0
for dauer in dauern:
    nummer = nummer + 1
    ende = start + timedelta(seconds=dauer)
    print(f"Test {nummer} endet {ende.strftime('%H:%M:%S')}")
print(f"Fertig um {ende.strftime('%H:%M:%S')}, Dauer {ende - start}")
```

```python falsch
from datetime import datetime, timedelta
start = datetime(2027, 1, 11, 22, 0, 0)
dauern = [300, 1260, 45, 2400]
jetzt = start
nummer = 0
for dauer in dauern:
    nummer = nummer + 1
    jetzt = jetzt + timedelta(minutes=dauer)
    print(f"Test {nummer} endet {jetzt.strftime('%H:%M:%S')}")
print(f"Fertig um {jetzt.strftime('%H:%M:%S')}, Dauer {jetzt - start}")
```

```python falsch
from datetime import datetime, timedelta
start = datetime(2027, 1, 11, 22, 0, 0)
dauern = [300, 1260, 45, 2400]
jetzt = start
nummer = 0
for dauer in dauern:
    nummer = nummer + 1
    jetzt = jetzt + timedelta(seconds=dauer)
    print(f"Test {nummer} endet {jetzt.strftime('%H:%M:%S')}")
print(f"Fertig um {jetzt.strftime('%H:%M:%S')}, Dauer {sum(dauern)}")
```

```python richtig
from datetime import datetime, timedelta
start = datetime(2027, 1, 11, 22, 0, 0)
dauern = [300, 1260, 45, 2400]
gesamt = timedelta()
for i in range(len(dauern)):
    gesamt += timedelta(seconds=dauern[i])
    print("Test", i + 1, "endet", (start + gesamt).strftime("%H:%M:%S"))
ende = start + gesamt
print(f"Fertig um {ende:%H:%M:%S}, Dauer {gesamt}")
```

```markdown merksatz
Zeitpunkte sind `datetime`, Zeitspannen `timedelta`. Wer immer die laufende Zeit fortschreibt, kommt auch über Mitternacht richtig.
```

## Wofür in Robot Framework? {id=wofuer-in-robot-framework typ=robot}

In Robot Framework heißen Module **Libraries**. Du bindest sie im Abschnitt `*** Settings ***` ein, wie `import` ganz oben im Skript:

```robot
*** Settings ***
Library    Collections
Library    DateTime
Library    Browser

*** Test Cases ***
Datum rechnen
    ${ablauf}=    Add Time To Date    2027-01-11    14 days    result_format=%Y-%m-%d
    Should Be Equal    ${ablauf}    2027-01-25
```

`Collections` und `DateTime` gehören zu Robot Framework, wie die Standardbibliothek zu Python. `Browser` ist ein zusätzliches Paket, das du installierst. Dahinter steckt jeweils ein Python-Modul: Jede Library ist Python-Code, und ihre Funktionen sind die Keywords.

## Wiederholung {typ=karten}

```python karte
import math
print(math.floor(7 / 2), math.ceil(7 / 2))
```

```python karte
from statistics import mean
print(mean([2, 4, 6]))
```

```python karte
from collections import Counter
print(Counter("abca")["a"])
```

## Einstufung: Module lesen {id=einstufung-module-lesen typ=vorhersage zweck=einstufung}

Was gibt der Code aus?

```python code
from collections import Counter
import math
codes = [200, 500, 200, 404, 200]
haeufig = Counter(codes).most_common(1)[0]
print(haeufig[0], haeufig[1])
print(math.ceil(len(codes) / 2))
```

```text denkfehler
200 3
2
---
`math.ceil` rundet **auf**: 5 / 2 ist 2.5, aufgerundet 3.
```

```text denkfehler
(200, 3)
3
---
`haeufig` ist das Paar `(200, 3)`. `haeufig[0]` und `haeufig[1]` sind seine Teile, `print` zeigt sie mit Leerzeichen.
```

## Einstufung: Import ergänzen {id=einstufung-import-ergaenzen typ=luecke zweck=einstufung}

**Aufgabe:** Das Skript nutzt `median`. Ergänze den Import, sodass `Median: 30` erscheint.

```python start
from statistics import ___
dauern = [10, 30, 90]
print("Median:", median(dauern))
```

```python check
pruefe("Median: 30" in ausgabe, "Es soll Median: 30 erscheinen.")
```

```python loesung
from statistics import median
dauern = [10, 30, 90]
print("Median:", median(dauern))
```

```python falsch
from statistics import mean
dauern = [10, 30, 90]
print("Median:", median(dauern))
```

```python falsch
from statistics import mean as median
dauern = [10, 30, 90]
print("Median:", median(dauern))
```
