---
titel: Listen ändern und ausschneiden
dauer_min: 25
version: 1
fuehrt_ein: [listen-aendern, slicing]
ziele:
  - Einträge anhängen, entfernen, ersetzen und eine Liste sortieren
  - Mit [a:b] einen Ausschnitt einer Liste holen
  - Erkennen, wann zwei Namen dieselbe Liste meinen
---

## Listen lassen sich ändern {id=listen-lassen-sich-aendern typ=info niveau=einstieg}

Texte bleiben, wie sie sind: `.upper()` liefert einen neuen Text. Listen dagegen kannst du direkt ändern:

```python
umgebungen = ["DEV", "INT"]
umgebungen.append("PROD")     # hinten anhängen
umgebungen.remove("DEV")      # Eintrag entfernen
umgebungen[0] = "QA"          # Eintrag ersetzen
print(umgebungen)             # ['QA', 'PROD']
```

Diese Methoden schreiben in die Liste selbst. Du musst das Ergebnis keiner Variablen zuweisen.

## Methoden und Ausschnitte {id=methoden-und-ausschnitte typ=info}

| Befehl | Wirkung |
| --- | --- |
| `liste.append(x)` | `x` hinten anhängen |
| `liste.insert(0, x)` | `x` an Index 0 einfügen |
| `liste.remove(x)` | das erste `x` entfernen |
| `liste[1] = x` | den Eintrag an Index 1 ersetzen |
| `liste.sort()` | die Liste selbst sortieren |
| `sorted(liste)` | eine neue, sortierte Liste liefern; die alte bleibt |

Einen **Ausschnitt** holst du mit `[start:ende]`. Der Eintrag an `ende` gehört nicht mehr dazu:

```python
tests = ["login", "suche", "kasse", "logout"]
print(tests[1:3])   # ['suche', 'kasse']
print(tests[:2])    # ['login', 'suche'], die ersten zwei
print(tests[-2:])   # ['kasse', 'logout'], die letzten zwei
```

Ein Ausschnitt ist eine neue Liste. Die alte bleibt unverändert.

```markdown hintergrund
`neu = alt` legt keine Kopie an. Beide Namen zeigen danach auf dieselbe Liste, und ein `append` über `neu` ändert auch `alt`.

Das passiert schnell mit Testdaten, die mehrere Tests teilen. Eine echte Kopie bekommst du mit `alt.copy()` oder `alt[:]`, für Listen aus Texten und Zahlen. Wie es bei Listen in Listen aussieht, zeigt der Block „Module“.
```

## Ein Name, zwei Listen? {id=ein-name-zwei-listen typ=vorhersage}

Was gibt der Code aus?

```python code
alt = ["login", "suche"]
neu = alt
neu.append("kasse")
print(len(alt))
print(alt[-1])
```

```text denkfehler
2
suche
---
`neu = alt` kopiert nichts. Beide Namen zeigen auf dieselbe Liste, darum steht `kasse` auch in `alt`.
```

```text tipp
Frag dich bei `neu = alt`: Entsteht hier eine zweite Liste oder nur ein zweiter Name?
```

```text tipp
`=` kopiert keine Liste. `alt` und `neu` zeigen auf dieselbe Liste, `append` ändert also beide.
```

```markdown erklaerung
Es gibt nur eine Liste mit zwei Namen. Nach dem `append` hat sie 3 Einträge, der letzte ist `kasse`. Mit `neu = alt.copy()` bliebe `alt` bei 2.
```

## Ausschnitte lesen {id=ausschnitte-lesen typ=vorhersage niveau=einstieg}

Was gibt der Code aus? Schreib die Listen so, wie `print()` sie zeigt.

```python code
tests = ["login", "suche", "kasse", "logout"]
print(tests[1:3])
print(tests[:2])
print(tests[-2:])
```

```text denkfehler
['suche', 'kasse', 'logout']
['login', 'suche']
['kasse', 'logout']
---
Der Eintrag an der Endposition gehört nicht mehr dazu: `[1:3]` liefert die Indizes 1 und 2.
```

```text denkfehler
['login', 'suche', 'kasse']
['login', 'suche']
['kasse', 'logout']
---
Auch bei Ausschnitten zählt Python ab 0: `[1:3]` beginnt beim zweiten Eintrag.
```

```text tipp
Schreib die Indizes 0 bis 3 über die Liste und markiere für jeden Ausschnitt Anfang und Ende.
```

```text tipp
Der Anfang gehört dazu, das Ende nicht. Fehlt eine Zahl, geht der Ausschnitt bis zum Rand. `print()` zeigt Listen mit eckigen Klammern und einfachen Anführungszeichen.
```

```markdown erklaerung
`[1:3]` holt Index 1 und 2. Fehlt der Start, beginnt der Ausschnitt vorne, fehlt das Ende, geht er bis zum Schluss. `[-2:]` sind also die letzten zwei.
```

## Fehler finden: sortiert ist leer {id=fehler-finden-sortiert typ=bug}

Der Code soll die Tests sortieren und den alphabetisch ersten ausgeben:

```ausgabe
Erster: kasse
Anzahl: 3
```

**Aufgabe:** Führe den Code aus, lies die Meldung und repariere ihn.

```python start
tests = ["suche", "login", "kasse"]
sortiert = tests.sort()
print("Erster:", sortiert[0])
print("Anzahl:", len(tests))
```

```text tipp
`.sort()` sortiert die Liste selbst und gibt nichts zurück, also `None`. In `sortiert` steht darum nichts Brauchbares.
```

```text tipp
Ruf `tests.sort()` in einer eigenen Zeile auf und nimm danach `tests[0]`.
```

```python check
zeilen = alle_zeilen_von(ausgabe)
pruefe("Erster: kasse" in zeilen, "Die Zeile Erster: kasse fehlt noch. Ist die Liste sortiert, bevor du den ersten Eintrag holst?")
pruefe("Anzahl: 3" in zeilen, "Die Zeile Anzahl: 3 fehlt noch.")
fall = nochmal(tests=["b", "c", "a", "d"])
pruefe("Erster: a" in alle_zeilen_von(fall.ausgabe), "Mit anderen Tests stimmt der erste Eintrag nicht. Sortiere die Liste, statt den Wert fest hinzuschreiben.")
```

```python loesung
tests = ["suche", "login", "kasse"]
tests.sort()
print("Erster:", tests[0])
print("Anzahl:", len(tests))
```

```python falsch
tests = ["suche", "login", "kasse"]
print("Erster:", tests[0])
print("Anzahl:", len(tests))
```

```python falsch
tests = ["suche", "login", "kasse"]
print("Erster:", "kasse")
print("Anzahl:", len(tests))
```

```python richtig
tests = ["suche", "login", "kasse"]
sortiert = tests.copy()
sortiert.sort()
print("Erster:", sortiert[0])
print("Anzahl:", len(tests))
```

```markdown merksatz
`.sort()`, `.append()` und `.remove()` ändern die Liste selbst und liefern `None`. Nie `x = liste.sort()` schreiben, sondern erst ändern, dann mit der Liste weiterarbeiten. Oder `x = sorted(liste)`: Das liefert eine neue, sortierte Liste.
```

## TEST raus, QA rein {id=test-raus-qa-rein typ=aendern}

Die Umgebung TEST wird abgeschaltet, QA kommt neu dazu.

**Aufgabe:** Lass die erste Zeile, wie sie ist. Entferne darunter `"TEST"` mit `.remove()` und häng `"QA"` mit `.append()` hinten an. Ausgabe danach: `['DEV', 'INT', 'PROD', 'QA']`

```python start
umgebungen = ["DEV", "TEST", "INT", "PROD"]
# TEST entfernen, QA anhängen
print(umgebungen)
```

```text tipp
Beide Methoden schreibst du jeweils in eine eigene Zeile: `umgebungen.remove(...)` und `umgebungen.append(...)`.
```

```text tipp
Die Zeile mit `print` muss nach den beiden Änderungen stehen, sonst zeigt sie den alten Stand.
```

```python check
pruefe(umgebungen == ["DEV", "INT", "PROD", "QA"], "Die Liste soll DEV, INT, PROD, QA lauten: TEST weg, QA am Ende.")
pruefe("['DEV', 'INT', 'PROD', 'QA']" in ausgabe, "Die Ausgabe soll die geänderte Liste zeigen. Steht print nach den Änderungen?")
fall = nochmal(umgebungen=["TEST", "X"])
pruefe(fall.umgebungen == ["X", "QA"], "Ändere die Liste mit .remove() und .append(), statt die erste Zeile neu zu schreiben.")
```

```python loesung
umgebungen = ["DEV", "TEST", "INT", "PROD"]
umgebungen.remove("TEST")
umgebungen.append("QA")
print(umgebungen)
```

```python falsch
umgebungen = ["DEV", "TEST", "INT", "PROD"]
umgebungen[1] = "QA"
print(umgebungen)
```

```python falsch
umgebungen = ["DEV", "INT", "PROD", "QA"]
print(umgebungen)
```

```python falsch
umgebungen = ["DEV", "TEST", "INT", "PROD"]
print(umgebungen)
umgebungen.remove("TEST")
umgebungen.append("QA")
```

```python richtig
umgebungen = ["DEV", "TEST", "INT", "PROD"]
umgebungen.remove("TEST")
umgebungen.insert(len(umgebungen), "QA")
print(umgebungen)
```

```markdown merksatz
`.remove(x)` entfernt den ersten Eintrag mit diesem Wert, `.append(x)` hängt hinten an. `liste[1] = x` ersetzt dagegen einen Eintrag an seiner Stelle.
```

## Testläufe protokollieren {id=testlaeufe-protokollieren typ=schreiben}

Die Liste `laeufe` sammelt die Ergebnisse der letzten Testläufe. Gerade ist ein neuer Lauf mit `PASS` fertig geworden.

**Aufgabe:** Häng `"PASS"` an die Liste an und gib danach aus:

```ausgabe
Läufe: 6
Letzte drei: ['PASS', 'FAIL', 'PASS']
```

```python start-einstieg
laeufe = ["PASS", "PASS", "FAIL", "PASS", "FAIL"]
laeufe.append(___)
print("Läufe:", len(laeufe))
print("Letzte drei:", laeufe[___])
```

```python start
laeufe = ["PASS", "PASS", "FAIL", "PASS", "FAIL"]
# Neuen Lauf PASS anhängen, dann Anzahl und die letzten drei ausgeben
```

```python start-sicher
# Dein Code. Die bisherigen Läufe in laeufe: "PASS", "PASS", "FAIL", "PASS", "FAIL"
```

```text tipp
Erst `laeufe.append("PASS")`, dann ausgeben. Die letzten drei holst du mit einem Ausschnitt, der bei -3 beginnt.
```

```text tipp
`laeufe[-3:]` sind die letzten drei Einträge. `print("Letzte drei:", laeufe[-3:])` zeigt die Liste direkt an.
```

```python check
zeilen = alle_zeilen_von(ausgabe)
pruefe(laeufe == ["PASS", "PASS", "FAIL", "PASS", "FAIL", "PASS"], "Häng PASS mit append() an die Liste laeufe an. Danach hat sie 6 Einträge, der letzte ist PASS.")
pruefe("Läufe: 6" in zeilen, "Die Zeile Läufe: 6 fehlt noch. Ist PASS angehängt, bevor du zählst?")
pruefe("Letzte drei: ['PASS', 'FAIL', 'PASS']" in zeilen, "Die Zeile Letzte drei: ['PASS', 'FAIL', 'PASS'] fehlt noch.")
fall = nochmal(laeufe=["FAIL"])
neu = alle_zeilen_von(fall.ausgabe)
pruefe("Läufe: 2" in neu and "Letzte drei: ['FAIL', 'PASS']" in neu, "Mit einer kürzeren Liste stimmt die Ausgabe nicht. Nimm len() und den Ausschnitt [-3:] statt fester Werte.")
fall = nochmal(laeufe=["FAIL", "FAIL", "FAIL", "FAIL"])
pruefe("Letzte drei: ['FAIL', 'FAIL', 'PASS']" in alle_zeilen_von(fall.ausgabe), "Der neue Lauf PASS soll in der Liste landen. Häng ihn mit append() an.")
```

```python loesung
laeufe = ["PASS", "PASS", "FAIL", "PASS", "FAIL"]
laeufe.append("PASS")
print("Läufe:", len(laeufe))
print("Letzte drei:", laeufe[-3:])
```

```python falsch
laeufe = ["PASS", "PASS", "FAIL", "PASS", "FAIL"]
laeufe.append("PASS")
print("Läufe:", len(laeufe))
print("Letzte drei:", laeufe[-3:-1])
```

```python falsch
laeufe = ["PASS", "PASS", "FAIL", "PASS", "FAIL"]
laeufe.append("PASS")
print("Läufe:", len(laeufe))
print("Letzte drei:", laeufe[3:6])
```

```python falsch
laeufe = ["PASS", "PASS", "FAIL", "PASS", "FAIL"]
print("Läufe:", len(laeufe) + 1)
print("Letzte drei:", laeufe[-2:] + ["PASS"])
```

```python richtig
laeufe = ["PASS", "PASS", "FAIL", "PASS", "FAIL"]
laeufe.insert(len(laeufe), "PASS")
letzte = laeufe[-3:]
print(f"Läufe: {len(laeufe)}")
print(f"Letzte drei: {letzte}")
```

```markdown merksatz
`[-3:]` holt die letzten drei Einträge, egal wie lang die Liste ist. Ist sie kürzer, liefert der Ausschnitt einfach weniger, ohne Fehler.
```

## Herausforderung: Testsuite aufteilen {id=herausforderung-suite-aufteilen typ=schreiben niveau=sicher}

Zwei Agenten sollen die Tests parallel ausführen. Der erste bekommt die vordere Hälfte, der zweite den Rest.

**Aufgabe:** Gib genau aus:

```ausgabe
Agent 1: ['login', 'suche']
Agent 2: ['filter', 'kasse', 'logout']
```

```python start
tests = ["login", "suche", "filter", "kasse", "logout"]
# Dein Code
```

```text tipp
Die Mitte berechnest du mit `len(tests) // 2`. Bei 5 Tests ist das 2.
```

```text tipp
`tests[:mitte]` und `tests[mitte:]` teilen die Liste lückenlos: Der Eintrag an `mitte` landet im zweiten Teil.
```

```python check
zeilen = alle_zeilen_von(ausgabe)
pruefe("Agent 1: ['login', 'suche']" in zeilen, "Die Zeile Agent 1: ['login', 'suche'] fehlt noch.")
pruefe("Agent 2: ['filter', 'kasse', 'logout']" in zeilen, "Die Zeile Agent 2: ['filter', 'kasse', 'logout'] fehlt noch.")
fall = nochmal(tests=["a", "b", "c", "d", "e", "f"])
neu = alle_zeilen_von(fall.ausgabe)
pruefe("Agent 1: ['a', 'b', 'c']" in neu and "Agent 2: ['d', 'e', 'f']" in neu, "Mit 6 Tests soll jeder Agent 3 bekommen. Berechne die Mitte mit len() und //, statt 2 fest hinzuschreiben.")
```

```python loesung
tests = ["login", "suche", "filter", "kasse", "logout"]
mitte = len(tests) // 2
print("Agent 1:", tests[:mitte])
print("Agent 2:", tests[mitte:])
```

```python falsch
tests = ["login", "suche", "filter", "kasse", "logout"]
print("Agent 1:", tests[:2])
print("Agent 2:", tests[2:])
```

```python falsch
tests = ["login", "suche", "filter", "kasse", "logout"]
mitte = len(tests) // 2
print("Agent 1:", tests[:mitte])
print("Agent 2:", tests[mitte + 1:])
```

```python richtig
tests = ["login", "suche", "filter", "kasse", "logout"]
mitte = len(tests) // 2
erster = tests[0:mitte]
zweiter = tests[mitte:len(tests)]
print(f"Agent 1: {erster}")
print(f"Agent 2: {zweiter}")
```

```markdown merksatz
`liste[:mitte]` und `liste[mitte:]` teilen eine Liste ohne Lücke und ohne Doppelung, weil das Ende eines Ausschnitts nicht mehr dazugehört.
```

## Wofür in Robot Framework? {id=wofuer-in-robot-framework typ=robot}

Zum Ändern von Listen bringt Robot Framework die Bibliothek `Collections` mit. Ausschnitte schreibst du wie in Python direkt hinter die Variable:

```robot
*** Settings ***
Library    Collections

*** Variables ***
@{UMGEBUNGEN}    DEV    INT

*** Test Cases ***
Umgebung ergänzen
    Append To List    ${UMGEBUNGEN}    PROD
    Length Should Be    ${UMGEBUNGEN}    3
    Log To Console    ${UMGEBUNGEN}[1:]
```

`Append To List` ist `.append()`. Vorsicht bei `Remove Values From List`: Es entfernt alle Einträge mit diesem Wert, `.remove()` nur den ersten.

## Wiederholung {typ=karten}

```python karte
x = [3, 1, 2]
x.sort()
print(x)
```

```python karte
x = ["a", "b", "c", "d"]
print(x[1:3], x[-1:])
```

```python karte
a = [1]
b = a
b.append(2)
print(a)
```

## Einstufung: Dieselbe Liste {id=einstufung-dieselbe-liste typ=vorhersage zweck=einstufung}

Was gibt der Code aus?

```python code
basis = ["DEV", "INT"]
alle = basis
alle.append("PROD")
print(len(basis))
print(basis[-2:])
```

```text denkfehler
2
['DEV', 'INT']
---
`alle = basis` kopiert nichts. Beide Namen zeigen auf dieselbe Liste, `PROD` steht also auch in `basis`.
```

```text denkfehler
3
['DEV', 'INT']
---
`[-2:]` sind die letzten zwei Einträge, nach dem `append` also `INT` und `PROD`.
```

## Einstufung: Ändern und ausschneiden {id=einstufung-aendern-ausschneiden typ=schreiben zweck=einstufung}

**Aufgabe:** Entferne `"FAIL"` aus der Liste und gib danach die ersten zwei Einträge aus: `['PASS', 'SKIP']`

```python start
ergebnisse = ["PASS", "FAIL", "SKIP", "PASS"]
# FAIL entfernen, dann die ersten zwei ausgeben
```

```python check
pruefe("['PASS', 'SKIP']" in ausgabe, "Die Ausgabe ['PASS', 'SKIP'] fehlt noch.")
fall = nochmal(ergebnisse=["FAIL", "A", "B", "C"])
pruefe("['A', 'B']" in fall.ausgabe and fall.ergebnisse == ["A", "B", "C"], "Entferne FAIL mit .remove() und hol die ersten zwei mit [:2].")
```

```python loesung
ergebnisse = ["PASS", "FAIL", "SKIP", "PASS"]
ergebnisse.remove("FAIL")
print(ergebnisse[:2])
```

```python falsch
ergebnisse = ["PASS", "FAIL", "SKIP", "PASS"]
ergebnisse.remove("FAIL")
print(ergebnisse[1:3])
```

```python falsch
ergebnisse = ["PASS", "FAIL", "SKIP", "PASS"]
print(["PASS", "SKIP"])
```

```python richtig
ergebnisse = ["PASS", "FAIL", "SKIP", "PASS"]
ergebnisse.remove("FAIL")
erste = ergebnisse[0:2]
print(erste)
```
