---
titel: Listen
dauer_min: 25
version: 1
fuehrt_ein: [listen, index, len, in]
ziele:
  - Mehrere Werte in einer Liste ablegen und über den Index darauf zugreifen
  - Mit len() zählen und mit in prüfen, ob ein Wert enthalten ist
  - Einen Indexfehler verstehen und beheben
---

## Viele Werte unter einem Namen {id=viele-werte-ein-name typ=info niveau=einstieg}

Statt `umgebung_1`, `umgebung_2` und `umgebung_3` legst du alle Werte in **eine Liste**. Sie steht in eckigen Klammern, die Einträge sind durch Kommas getrennt:

```python
umgebungen = ["DEV", "INT", "PROD"]
print(umgebungen)        # ['DEV', 'INT', 'PROD']
print(len(umgebungen))   # 3
```

`len()` zählt die Einträge. In einer Liste darf alles stehen: Texte, Zahlen, auch beides gemischt.

Jeden Eintrag einzeln bearbeiten, etwa alle Umgebungen nacheinander testen, geht mit Schleifen. Die kommen im Block „if, for und Funktionen“. Hier lernst du, Listen anzulegen, einzelne Einträge zu holen und zu prüfen, was drin ist.

## Index und in {id=index-und-in typ=info}

Jeder Eintrag hat eine Nummer, den **Index**. Python zählt ab 0. Negative Zahlen zählen von hinten.

| Ausdruck | Ergebnis für `ports = [8080, 8443, 9000]` |
| --- | --- |
| `ports[0]` | `8080`, der erste Eintrag |
| `ports[2]` | `9000`, der dritte Eintrag |
| `ports[-1]` | `9000`, der letzte Eintrag |
| `len(ports)` | `3` |
| `8443 in ports` | `True` |
| `22 not in ports` | `True` |

```python
tests = ["login", "suche", "kasse"]
print(tests[0])          # login
print("kasse" in tests)  # True
```

`in` vergleicht ganze Einträge, genau mit Groß- und Kleinschreibung. Das Ergebnis ist `True` oder `False`.

```markdown hintergrund
Warum ab 0? Der Index sagt, wie weit ein Eintrag vom Anfang entfernt ist. Der erste ist 0 Schritte entfernt, der zweite 1.

Darum hat eine Liste mit 3 Einträgen die Indizes 0, 1 und 2. `ports[3]` gibt es nicht, Python bricht mit einem `IndexError` ab. `ports[-1]` holt immer den letzten Eintrag, egal wie lang die Liste ist.
```

## Was gibt der Code aus? {id=was-gibt-der-code-aus typ=vorhersage}

Was gibt der Code aus? Denk daran, wo Python zu zählen beginnt.

```python code
tests = ["login", "suche", "warenkorb", "logout"]
print(tests[1])
print(tests[-1])
print(len(tests))
print("kasse" in tests)
```

```text denkfehler
login
logout
4
False
---
Python zählt ab 0. `tests[1]` ist der zweite Eintrag, also `suche`.
```

```text denkfehler
suche
logout
3
False
---
`len()` zählt alle Einträge, hier 4. Der höchste Index ist 3, weil das Zählen bei 0 beginnt.
```

```text tipp
Schreib die Indizes über die Liste: `login` hat 0, `suche` 1 und so weiter.
```

```text tipp
`[-1]` ist der letzte Eintrag, `len()` zählt alle Einträge, `in` liefert `True` oder `False`.
```

```markdown erklaerung
`tests[1]` ist der zweite Eintrag, `tests[-1]` der letzte. `len()` zählt 4 Einträge. `kasse` steht nicht in der Liste, also `False`.
```

## in prüft ganze Einträge {id=in-prueft-ganze-eintraege typ=vorhersage niveau=einstieg}

Was gibt der Code aus?

```python code
umgebungen = ["DEV", "INT", "PROD"]
print("INT" in umgebungen)
print("int" in umgebungen)
print("PR" in umgebungen)
```

```text denkfehler
True
True
False
---
Groß- und Kleinschreibung zählt: `"int"` ist nicht dasselbe wie `"INT"`.
```

```text denkfehler
True
False
True
---
Bei einer Liste sucht `in` nach ganzen Einträgen. `"PR"` ist nur ein Teil von `"PROD"`, kein eigener Eintrag.
```

```text tipp
Vergleiche jeden gesuchten Text Zeichen für Zeichen mit den Einträgen der Liste.
```

```text tipp
`in` sucht bei Listen nur ganze Einträge, und Groß- und Kleinschreibung zählt.
```

```markdown erklaerung
Nur `"INT"` steht genau so in der Liste. Bei Texten ist das anders: `"PR" in "PROD"` ergibt `True`, weil dort nach einem Teil des Textes gesucht wird.
```

## Fehler finden: Index daneben {id=fehler-finden-index typ=bug}

Der Code soll den ersten und den letzten Port ausgeben:

```ausgabe
Erster Port: 8080
Letzter Port: 9000
```

**Aufgabe:** Führe den Code aus, lies die Meldung und repariere ihn. Der letzte Port soll auch dann stimmen, wenn die Liste länger wird.

```python start
ports = [8080, 8443, 9000]
print("Erster Port:", ports[1])
print("Letzter Port:", ports[3])
```

```text tipp
Python zählt ab 0. Eine Liste mit 3 Einträgen hat die Indizes 0, 1 und 2.
```

```text tipp
Den letzten Eintrag holst du mit `ports[-1]`, egal wie lang die Liste ist.
```

```python check
zeilen = alle_zeilen_von(ausgabe)
pruefe("Erster Port: 8080" in zeilen, "Die Zeile Erster Port: 8080 fehlt noch. Der erste Eintrag hat den Index 0.")
pruefe("Letzter Port: 9000" in zeilen, "Die Zeile Letzter Port: 9000 fehlt noch.")
fall = nochmal(ports=[7000, 7001, 7002, 7003])
pruefe("Letzter Port: 7003" in alle_zeilen_von(fall.ausgabe), "Mit einer längeren Liste soll trotzdem der letzte Port erscheinen. Nimm den Index -1, dann passt es für jede Länge.")
```

```python loesung
ports = [8080, 8443, 9000]
print("Erster Port:", ports[0])
print("Letzter Port:", ports[-1])
```

```python falsch
ports = [8080, 8443, 9000]
print("Erster Port:", ports[1])
print("Letzter Port:", ports[-1])
```

```python falsch
ports = [8080, 8443, 9000]
print("Erster Port:", ports[0])
print("Letzter Port:", ports[2])
```

```python richtig
ports = [8080, 8443, 9000]
print("Erster Port:", ports[0])
print("Letzter Port:", ports[len(ports) - 1])
```

```markdown merksatz
Der erste Eintrag hat den Index 0, der letzte den Index -1. `list index out of range` heißt: Diese Nummer gibt es in der Liste nicht.
```

## QA aufnehmen {id=qa-aufnehmen typ=aendern}

Das Team testet ab jetzt auch auf QA. QA kommt direkt nach DEV.

**Aufgabe:** Nimm `"QA"` als zweite Umgebung in die Liste auf. Die Ausgabe zeigt danach `4` und `True`, ohne dass du die `print`-Zeilen änderst.

```python start
umgebungen = ["DEV", "INT", "PROD"]
print("Anzahl Umgebungen:", len(umgebungen))
print("QA dabei:", "QA" in umgebungen)
```

```text tipp
Ein neuer Eintrag kommt mit Komma in die eckigen Klammern. Die Reihenfolge in der Liste bestimmst du selbst.
```

```text tipp
`umgebungen = ["DEV", "QA", "INT", "PROD"]`
```

```python check
pruefe(umgebungen == ["DEV", "QA", "INT", "PROD"], "Die Liste soll DEV, QA, INT, PROD lauten, QA also an zweiter Stelle.")
zeilen = alle_zeilen_von(ausgabe)
pruefe("Anzahl Umgebungen: 4" in zeilen and "QA dabei: True" in zeilen, "Die Ausgabe soll Anzahl Umgebungen: 4 und QA dabei: True zeigen.")
fall = nochmal(umgebungen=["DEV"])
pruefe("Anzahl Umgebungen: 1" in alle_zeilen_von(fall.ausgabe), "Lass len() und in die Arbeit machen, statt 4 und True fest hinzuschreiben.")
```

```python loesung
umgebungen = ["DEV", "QA", "INT", "PROD"]
print("Anzahl Umgebungen:", len(umgebungen))
print("QA dabei:", "QA" in umgebungen)
```

```python falsch
umgebungen = ["DEV", "INT", "PROD", "QA"]
print("Anzahl Umgebungen:", len(umgebungen))
print("QA dabei:", "QA" in umgebungen)
```

```python falsch
umgebungen = ["DEV", "QA", "INT", "PROD"]
print("Anzahl Umgebungen:", 4)
print("QA dabei:", True)
```

```python richtig
umgebungen = ['DEV', 'QA', 'INT', 'PROD']
print("Anzahl Umgebungen:", len(umgebungen))
print("QA dabei:", "QA" in umgebungen)
```

```markdown merksatz
Die Reihenfolge in der Liste bleibt so, wie du sie hinschreibst. `len()` und `in` passen sich an, wenn die Liste wächst.
```

## Testergebnisse auswerten {id=testergebnisse-auswerten typ=schreiben}

Ein Testlauf liefert seine Ergebnisse in der Reihenfolge, in der die Tests liefen.

**Aufgabe:** Werte die Liste `ergebnisse` aus und gib aus:

```ausgabe
Tests: 4
Erster: PASS
Letzter: SKIP
Fehlschlag dabei: True
```

```python start-einstieg
ergebnisse = ["PASS", "FAIL", "PASS", "SKIP"]
print("Tests:", len(___))
print("Erster:", ergebnisse[___])
print("Letzter:", ergebnisse[___])
print("Fehlschlag dabei:", ___ in ergebnisse)
```

```python start
ergebnisse = ["PASS", "FAIL", "PASS", "SKIP"]
# Ausgabe: Tests, erstes und letztes Ergebnis, ob FAIL dabei ist
```

```python start-sicher
# Dein Code. Leg die Ergebnisse in der Liste ergebnisse ab: "PASS", "FAIL", "PASS", "SKIP"
```

```text tipp
Vier Werkzeuge: `len()` zum Zählen, `[0]` für den ersten Eintrag, `[-1]` für den letzten, `in` zum Prüfen.
```

```text tipp
`"FAIL" in ergebnisse` ergibt `True` oder `False`. `print()` gibt das direkt aus.
```

```python check
zeilen = alle_zeilen_von(ausgabe)
for erwartet in ["Tests: 4", "Erster: PASS", "Letzter: SKIP", "Fehlschlag dabei: True"]:
    pruefe(erwartet in zeilen, f"Die Zeile {erwartet} fehlt noch.")
fall = nochmal(ergebnisse=["FAIL", "PASS"])
neu = alle_zeilen_von(fall.ausgabe)
pruefe("Tests: 2" in neu and "Erster: FAIL" in neu and "Letzter: PASS" in neu, "Mit einer anderen Liste stimmt die Auswertung nicht. Nimm len(), [0] und [-1] statt fester Werte.")
fall = nochmal(ergebnisse=["PASS", "SKIP", "PASS"])
pruefe("Fehlschlag dabei: False" in alle_zeilen_von(fall.ausgabe), "Ohne FAIL in der Liste soll Fehlschlag dabei: False erscheinen. Prüfe mit in.")
```

```python loesung
ergebnisse = ["PASS", "FAIL", "PASS", "SKIP"]
print("Tests:", len(ergebnisse))
print("Erster:", ergebnisse[0])
print("Letzter:", ergebnisse[-1])
print("Fehlschlag dabei:", "FAIL" in ergebnisse)
```

```python falsch
ergebnisse = ["PASS", "FAIL", "PASS", "SKIP"]
print("Tests:", len(ergebnisse))
print("Erster:", ergebnisse[0])
print("Letzter:", ergebnisse[3])
print("Fehlschlag dabei:", "FAIL" in ergebnisse)
```

```python falsch
ergebnisse = ["PASS", "FAIL", "PASS", "SKIP"]
print("Tests:", 4)
print("Erster:", ergebnisse[1])
print("Letzter:", ergebnisse[-1])
print("Fehlschlag dabei:", True)
```

```python richtig
ergebnisse = ["PASS", "FAIL", "PASS", "SKIP"]
anzahl = len(ergebnisse)
print(f"Tests: {anzahl}")
print(f"Erster: {ergebnisse[0]}")
print(f"Letzter: {ergebnisse[anzahl - 1]}")
print(f"Fehlschlag dabei: {'FAIL' in ergebnisse}")
```

```markdown merksatz
`len()`, `[0]`, `[-1]` und `in` funktionieren mit jeder Liste, egal wie lang. Feste Nummern wie `[3]` passen nur, solange die Liste genau so lang bleibt.
```

## Herausforderung: Port freigegeben? {id=herausforderung-port-freigegeben typ=schreiben niveau=sicher}

Die freigegebenen Ports stehen in einer Liste. Der gesuchte Port kommt aus einer Konfigurationsdatei, also als Text.

**Aufgabe:** Gib genau aus:

```ausgabe
3 Ports, von 8080 bis 9000
8443 freigegeben: True
```

```python start
ports = [8080, 8443, 9000]
gesucht = "8443"
# Dein Code
```

```text tipp
Die Liste enthält Zahlen, `gesucht` ist Text. `in` vergleicht genau: `"8443"` ist nicht `8443`.
```

```text tipp
`int(gesucht) in ports` wandelt erst um und prüft dann.
```

```python check
zeilen = alle_zeilen_von(ausgabe)
pruefe("3 Ports, von 8080 bis 9000" in zeilen, "Die Zeile 3 Ports, von 8080 bis 9000 fehlt noch.")
pruefe("8443 freigegeben: True" in zeilen, "Die Zeile 8443 freigegeben: True fehlt noch. Ist gesucht noch Text?")
fall = nochmal(ports=[22, 443], gesucht="80")
neu = alle_zeilen_von(fall.ausgabe)
pruefe("2 Ports, von 22 bis 443" in neu, "Mit anderen Ports stimmt die erste Zeile nicht. Nimm len(), [0] und [-1].")
pruefe("80 freigegeben: False" in neu, "Mit gesucht = \"80\" soll 80 freigegeben: False erscheinen.")
```

```python loesung
ports = [8080, 8443, 9000]
gesucht = "8443"
print(f"{len(ports)} Ports, von {ports[0]} bis {ports[-1]}")
print(f"{gesucht} freigegeben: {int(gesucht) in ports}")
```

```python falsch
ports = [8080, 8443, 9000]
gesucht = "8443"
print(f"{len(ports)} Ports, von {ports[0]} bis {ports[-1]}")
print(f"{gesucht} freigegeben: {gesucht in ports}")
```

```python falsch
ports = [8080, 8443, 9000]
gesucht = "8443"
print(f"3 Ports, von {ports[0]} bis {ports[2]}")
print(f"{gesucht} freigegeben: {int(gesucht) in ports}")
```

```python richtig
ports = [8080, 8443, 9000]
gesucht = "8443"
gesucht = int(gesucht)
print(len(ports), "Ports, von", ports[0], "bis", ports[-1])
print(f"{gesucht} freigegeben: {gesucht in ports}")
```

```markdown merksatz
`in` vergleicht genau, auch den Typ: Der Text `"8443"` ist nicht die Zahl `8443`. Werte aus Dateien erst umwandeln, dann prüfen.
```

## Wofür in Robot Framework? {id=wofuer-in-robot-framework typ=robot}

In Robot Framework legst du eine Liste mit `@{…}` an. Als Ganzes sprichst du sie mit `${…}` an, einen Eintrag mit `[Index]` dahinter. Auch hier beginnt das Zählen bei 0:

```robot
*** Variables ***
@{UMGEBUNGEN}    DEV    INT    PROD

*** Test Cases ***
Umgebungen prüfen
    Log To Console    ${UMGEBUNGEN}[0]
    Log To Console    ${UMGEBUNGEN}[-1]
    Length Should Be    ${UMGEBUNGEN}    3
    Should Contain    ${UMGEBUNGEN}    INT
```

`Length Should Be` ist `len()`, `Should Contain` ist `in`. Mit `FOR` jede Umgebung einzeln testen, das kommt zusammen mit den Schleifen im Block „if, for und Funktionen“.

## Wiederholung {typ=karten}

```python karte
x = ["a", "b", "c"]
print(x[1], x[-1], len(x))
```

```python karte
print("b" in ["abc"], "b" in "abc")
```

```python karte
zahlen = [10, 20, 30]
print(zahlen[0] + zahlen[2])
```

## Einstufung: Index und in {id=einstufung-index-und-in typ=vorhersage zweck=einstufung}

Was gibt der Code aus?

```python code
tests = ["login", "suche", "kasse"]
print(tests[-1], len(tests))
print("Suche" in tests)
```

```text denkfehler
kasse 3
True
---
`in` achtet auf Groß- und Kleinschreibung: `"Suche"` ist nicht `"suche"`.
```

```text denkfehler
login 3
False
---
Negative Zahlen zählen von hinten: `tests[-1]` ist der letzte Eintrag.
```

## Einstufung: Erster und letzter Port {id=einstufung-erster-letzter-port typ=schreiben zweck=einstufung}

**Aufgabe:** Gib `Erster: 8080, letzter: 9000, Anzahl: 3` aus. Nimm alle Werte aus der Liste.

```python start
ports = [8080, 8443, 9000]
# Ausgabe: Erster: 8080, letzter: 9000, Anzahl: 3
```

```python check
pruefe("Erster: 8080, letzter: 9000, Anzahl: 3" in alle_zeilen_von(ausgabe), "Die Zeile Erster: 8080, letzter: 9000, Anzahl: 3 fehlt noch.")
fall = nochmal(ports=[1, 2])
pruefe("Erster: 1, letzter: 2, Anzahl: 2" in alle_zeilen_von(fall.ausgabe), "Nimm die Werte mit [0], [-1] und len() aus der Liste.")
```

```python loesung
ports = [8080, 8443, 9000]
print(f"Erster: {ports[0]}, letzter: {ports[-1]}, Anzahl: {len(ports)}")
```

```python falsch
ports = [8080, 8443, 9000]
print(f"Erster: {ports[0]}, letzter: {ports[2]}, Anzahl: 3")
```

```python falsch
ports = [8080, 8443, 9000]
print(f"Erster: {ports[1]}, letzter: {ports[-1]}, Anzahl: {len(ports)}")
```

```python richtig
ports = [8080, 8443, 9000]
erster = ports[0]
letzter = ports[-1]
print(f"Erster: {erster}, letzter: {letzter}, Anzahl: {len(ports)}")
```
