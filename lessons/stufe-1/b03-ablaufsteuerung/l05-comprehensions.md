---
id: s1-b03-l05
titel: Comprehensions – Listen in einer Zeile bauen
stufe: 1
block: 3
block_titel: Ablaufsteuerung
nummer: 5
dauer_min: 25
version: 1
fuehrt_ein: [comprehensions]
braucht: [print, strings, kommentare, variablen, zahlen, rechnen, bool, type, typumwandlung, objekte, methoden, f-strings, listen, index, len, in, listen-aendern, slicing, dict, get, tupel, sets, verschachtelt, vergleiche, bool-logik, if, einrueckung, for, range, while, schleifen-steuerung, zaehlmuster, assert]
ziele:
  - Eine neue Liste mit einer List Comprehension in einer Zeile bauen
  - Beim Bauen mit if filtern, auch für Dictionaries
  - Erkennen, wann eine normale Schleife lesbarer ist
---

## Die Sammelschleife in einer Zeile {id=sammelschleife-in-einer-zeile typ=info niveau=einstieg}

Aus der letzten Lektion kennst du das Sammeln: leere Liste, Schleife, `.append()`. Weil das so oft vorkommt, hat Python dafür eine Kurzform, die **List Comprehension**.

```python
# lang
gross = []
for name in ["dev", "int"]:
    gross.append(name.upper())

# kurz, gleiches Ergebnis: ['DEV', 'INT']
gross = [name.upper() for name in ["dev", "int"]]
```

Lies sie von der Mitte aus: „für jeden `name` in der Liste“, dann vorne: „nimm `name.upper()`“.

## Aufbau einer Comprehension {id=aufbau typ=info}

Eine Comprehension steht in eckigen Klammern und hat bis zu drei Teile:

```python
zeiten = [850, 1200, 400, 2400]
langsam = [z for z in zeiten if z > 1000]   # [1200, 2400]
```

| Teil | Bedeutung |
| --- | --- |
| `z` vorne | was in die neue Liste kommt |
| `for z in zeiten` | woher die Werte kommen |
| `if z > 1000` | optional: nur Werte, für die das stimmt |

Mit geschweiften Klammern entsteht ein Dictionary oder ein Set: `{name: port for name, port in ports.items()}`. Die Originalliste bleibt unverändert, die Comprehension baut immer etwas Neues.

```markdown hintergrund
Comprehensions sind gut für **einfaches** Umformen und Filtern. Wird es verschachtelt oder braucht es mehrere Schritte, ist eine normale Schleife lesbarer. Faustregel: Passt sie nicht gut in eine Zeile, schreib eine Schleife.

Ohne Klammern, direkt in einem Funktionsaufruf, heißt die Form Generator-Ausdruck: `sum(z for z in zeiten if z > 1000)` rechnet die Summe, ohne erst eine Liste anzulegen.
```

## Was gibt der Code aus? {id=was-gibt-der-code-aus typ=vorhersage}

Zwei Comprehensions hintereinander. Was steht am Ende in den Listen?

```python code
zeiten = [850, 1200, 400, 2400]
langsam = [z for z in zeiten if z > 1000]
sekunden = [z / 1000 for z in langsam]
print(langsam)
print(sekunden)
```

```text denkfehler
[1200, 2400]
[1, 2]
---
`/` liefert immer eine Kommazahl: `1200 / 1000` ist `1.2`.
```

```text denkfehler
[True, True]
[1.2, 2.4]
---
Vorne steht `z`, also kommt der Wert selbst in die Liste. Das `if` entscheidet nur, **ob** er dazukommt.
```

```markdown erklaerung
Die erste Comprehension behält nur Zeiten über 1000. Die zweite rechnet jede davon in Sekunden um, `/` liefert Kommazahlen.
```

## Dictionary filtern {id=dictionary-filtern typ=vorhersage niveau=einstieg}

Was gibt der Code aus?

```python code
ports = {"DEV": 8080, "INT": 8443, "QA": 9443}
https = {name: port for name, port in ports.items() if port != 8080}
print(https)
print(len(https))
```

```text denkfehler
{'DEV': 8080}
1
---
Das `if` behält, wofür die Bedingung stimmt: alle Ports **ungleich** 8080.
```

```text denkfehler
['INT', 'QA']
2
---
Geschweifte Klammern mit `name: port` bauen ein Dictionary, keine Liste.
```

```markdown erklaerung
Übrig bleiben INT und QA mit ihren Ports. Das neue Dictionary hat zwei Einträge.
```

## Fehler finden: if am falschen Platz {id=fehler-finden-if-falscher-platz typ=bug}

Aus dem Log sollen nur die Fehlerzeilen kommen, in Großbuchstaben. Der Code startet aber nicht.

**Aufgabe:** Führe den Code aus. Das `if` zum Filtern steht an der falschen Stelle. Repariere die Comprehension, sodass `['ERROR TIMEOUT', 'ERROR 500']` erscheint.

```python start
log = ["error Timeout", "info Start", "error 500"]
fehler = [zeile.upper() if zeile.startswith("error") for zeile in log]
print(fehler)
```

```text tipp
Ein `if`, das filtert, steht **am Ende** der Comprehension, hinter dem `for`.
```

```text tipp
Richtig ist `[zeile.upper() for zeile in log if zeile.startswith("error")]`.
```

```python check
pruefe(fehler == ["ERROR TIMEOUT", "ERROR 500"], f"In fehler soll ['ERROR TIMEOUT', 'ERROR 500'] stehen, nicht {fehler}.")
pruefe(nochmal(log=["info a", "error b"]).fehler == ["ERROR B"], "Mit anderen Logzeilen passt es nicht.")
```

```python loesung
log = ["error Timeout", "info Start", "error 500"]
fehler = [zeile.upper() for zeile in log if zeile.startswith("error")]
print(fehler)
```

```python falsch
log = ["error Timeout", "info Start", "error 500"]
fehler = [zeile.upper() for zeile in log]
print(fehler)
```

```python falsch
log = ["error Timeout", "info Start", "error 500"]
fehler = [zeile for zeile in log if zeile.startswith("error")]
print(fehler)
```

```markdown merksatz
Filter-`if` gehört ans Ende: `[was for x in quelle if bedingung]`.
```

## Dateinamen für Tests {id=dateinamen-fuer-tests typ=aendern}

Aus Testnamen sollen Dateinamen werden, wie Robot Framework sie mag: klein, ohne Leerzeichen, mit der Endung `.robot`.

**Aufgabe:** Ändere die Comprehension so, dass `['login_prüfen.robot', 'suche_leer.robot', 'export_als_csv.robot']` erscheint.

```python start
namen = ["Login prüfen", "Suche leer", "Export als CSV"]
dateinamen = [name for name in namen]
print(dateinamen)
```

```text tipp
Es ändert sich nur der vordere Teil, also das, was in die neue Liste kommt.
```

```text tipp
Hintereinander: `name.lower()`, dann `.replace(" ", "_")`, dann `+ ".robot"`.
```

```python check
pruefe(dateinamen == ["login_prüfen.robot", "suche_leer.robot", "export_als_csv.robot"], f"Ergebnis bisher: {dateinamen}")
pruefe(nochmal(namen=["A B"]).dateinamen == ["a_b.robot"], "Mit anderen Namen passt es nicht.")
```

```python loesung
namen = ["Login prüfen", "Suche leer", "Export als CSV"]
dateinamen = [name.lower().replace(" ", "_") + ".robot" for name in namen]
print(dateinamen)
```

```python falsch
namen = ["Login prüfen", "Suche leer", "Export als CSV"]
dateinamen = [name.replace(" ", "_") + ".robot" for name in namen]
print(dateinamen)
```

```python falsch
namen = ["Login prüfen", "Suche leer", "Export als CSV"]
dateinamen = [name.lower().replace(" ", "_") for name in namen]
print(dateinamen)
```

```python richtig
namen = ["Login prüfen", "Suche leer", "Export als CSV"]
dateinamen = [f"{name.lower().replace(' ', '_')}.robot" for name in namen]
print(dateinamen)
```

```markdown merksatz
Vorne in der Comprehension darf jeder Ausdruck stehen, auch mehrere Methoden hintereinander.
```

## Ports der aktiven Umgebungen {id=ports-der-aktiven-umgebungen typ=schreiben}

Jede Umgebung ist ein Tupel aus Name, Port und ob sie gerade aktiv ist.

**Aufgabe:** Bau mit **einer** Comprehension die Liste `ports` mit den Ports der aktiven Umgebungen und gib sie aus: `Aktive Ports: [8080, 9443]`. Die Daten: `umgebungen = [("DEV", 8080, True), ("INT", 8443, False), ("QA", 9443, True)]`.

```python start-einstieg
umgebungen = [("DEV", 8080, True), ("INT", 8443, False), ("QA", 9443, True)]
ports = [___ for name, port, aktiv in umgebungen if ___]
print("Aktive Ports:", ports)
```

```python start
umgebungen = [("DEV", 8080, True), ("INT", 8443, False), ("QA", 9443, True)]
# ports der aktiven Umgebungen, in einer Zeile
```

```python start-sicher
# Dein Code
```

```text tipp
Die Tupel kannst du im `for` auspacken: `for name, port, aktiv in umgebungen`.
```

```text tipp
Vorne steht, was in die Liste soll: der Port. Hinten filtert `if aktiv`.
```

```text tipp
`aktiv` ist schon `True` oder `False`. Ein `== True` ist nicht nötig.
```

```python check
pruefe(ports == [8080, 9443], f"In ports soll [8080, 9443] stehen, nicht {ports}.")
pruefe("Aktive Ports: [8080, 9443]" in ausgabe, "Gib die Liste aus: Aktive Ports: [8080, 9443].")
pruefe(nochmal(umgebungen=[("A", 1, False), ("B", 2, True)]).ports == [2], "Mit anderen Daten passt es nicht. Filterst du nach aktiv?")
pruefe(aufrufe("append") == 0, "Schaffst du es mit einer Comprehension statt mit append?")
```

```python loesung
umgebungen = [("DEV", 8080, True), ("INT", 8443, False), ("QA", 9443, True)]
ports = [port for name, port, aktiv in umgebungen if aktiv]
print("Aktive Ports:", ports)
```

```python falsch
umgebungen = [("DEV", 8080, True), ("INT", 8443, False), ("QA", 9443, True)]
ports = [port for name, port, aktiv in umgebungen]
print("Aktive Ports:", ports)
```

```python falsch
umgebungen = [("DEV", 8080, True), ("INT", 8443, False), ("QA", 9443, True)]
ports = [port for name, port, aktiv in umgebungen if not aktiv]
print("Aktive Ports:", ports)
```

```python falsch
umgebungen = [("DEV", 8080, True), ("INT", 8443, False), ("QA", 9443, True)]
ports = [name for name, port, aktiv in umgebungen if aktiv]
print("Aktive Ports:", ports)
```

```python richtig
umgebungen = [("DEV", 8080, True), ("INT", 8443, False), ("QA", 9443, True)]
ports = [u[1] for u in umgebungen if u[2]]
print("Aktive Ports:", ports)
```

```markdown merksatz
Auspacken geht auch in der Comprehension: `for name, port, aktiv in ...`. Vorne steht, was du willst, hinten, was zählt.
```

## Herausforderung: Ergebnisse in drei Zeilen {id=herausforderung-ergebnisse typ=schreiben niveau=sicher}

Jeder Eintrag hat die Form `name:status:dauer`.

**Aufgabe:** Gib genau diese drei Zeilen aus, alles mit Comprehensions berechnet:

```text
Grün: {'login': 12, 'export': 8, 'logout': 5}
Gesamtdauer grün: 25 s
Status: ['FAIL', 'PASS']
```

Die erste Zeile ist ein Dictionary von Name auf Dauer (als Zahl) nur für `PASS`. Die letzte ist die sortierte Liste der Status ohne Doppelte.

```python start
eintraege = ["login:PASS:12", "suche:FAIL:30", "export:PASS:8", "logout:PASS:5"]
# Dein Code
```

```text tipp
Zerlege zuerst alle Einträge: `teile = [e.split(":") for e in eintraege]`. Danach kannst du `for name, status, dauer in teile` schreiben.
```

```text tipp
Ohne Doppelte heißt: ein Set, also geschweifte Klammern ohne Doppelpunkt. `sorted()` macht daraus eine sortierte Liste.
```

```python check
def zeilen_von(text):
    return [z.strip() for z in text.splitlines() if z.strip()]
pruefe(zeilen_von(ausgabe) == ["Grün: {'login': 12, 'export': 8, 'logout': 5}", "Gesamtdauer grün: 25 s", "Status: ['FAIL', 'PASS']"], f"Die Ausgabe passt noch nicht: {zeilen_von(ausgabe)}")
fall = zeilen_von(nochmal(eintraege=["a:PASS:1", "b:PASS:2", "c:SKIP:3"]).ausgabe)
pruefe(fall == ["Grün: {'a': 1, 'b': 2}", "Gesamtdauer grün: 3 s", "Status: ['PASS', 'SKIP']"], f"Mit anderen Einträgen passt es nicht: {fall}")
```

```python loesung
eintraege = ["login:PASS:12", "suche:FAIL:30", "export:PASS:8", "logout:PASS:5"]
teile = [e.split(":") for e in eintraege]
gruen = {name: int(dauer) for name, status, dauer in teile if status == "PASS"}
print("Grün:", gruen)
print("Gesamtdauer grün:", sum(gruen.values()), "s")
print("Status:", sorted({status for name, status, dauer in teile}))
```

```python falsch
eintraege = ["login:PASS:12", "suche:FAIL:30", "export:PASS:8", "logout:PASS:5"]
teile = [e.split(":") for e in eintraege]
gruen = {name: dauer for name, status, dauer in teile if status == "PASS"}
print("Grün:", gruen)
print("Gesamtdauer grün:", 25, "s")
print("Status:", sorted({status for name, status, dauer in teile}))
```

```python falsch
eintraege = ["login:PASS:12", "suche:FAIL:30", "export:PASS:8", "logout:PASS:5"]
teile = [e.split(":") for e in eintraege]
gruen = {name: int(dauer) for name, status, dauer in teile}
print("Grün:", gruen)
print("Gesamtdauer grün:", sum(gruen.values()), "s")
print("Status:", sorted({status for name, status, dauer in teile}))
```

```python falsch
eintraege = ["login:PASS:12", "suche:FAIL:30", "export:PASS:8", "logout:PASS:5"]
teile = [e.split(":") for e in eintraege]
gruen = {name: int(dauer) for name, status, dauer in teile if status == "PASS"}
print("Grün:", gruen)
print("Gesamtdauer grün:", sum(gruen.values()), "s")
print("Status:", sorted([status for name, status, dauer in teile]))
```

```python richtig
eintraege = ["login:PASS:12", "suche:FAIL:30", "export:PASS:8", "logout:PASS:5"]
gruen = {e.split(":")[0]: int(e.split(":")[2]) for e in eintraege if e.split(":")[1] == "PASS"}
status = sorted(set(e.split(":")[1] for e in eintraege))
print("Grün:", gruen)
print(f"Gesamtdauer grün: {sum(gruen.values())} s")
print("Status:", status)
```

```markdown merksatz
Erst zerlegen, dann umformen: Eine Zwischenliste wie `teile` macht die folgenden Comprehensions kurz und lesbar.
```

## Wofür in Robot Framework? {id=wofuer-in-robot-framework typ=robot}

Robot Framework selbst kennt keine Comprehensions. Mit dem Keyword `Evaluate` kannst du aber einen Python-Ausdruck rechnen lassen, auch eine Comprehension:

```robot
*** Test Cases ***
Langsame Antworten finden
    ${zeiten}=    Create List    ${850}    ${1200}    ${400}
    ${langsam}=    Evaluate    [z for z in $zeiten if z > 1000]
    Length Should Be    ${langsam}    1
```

Lange Python-Ausdrücke in Tests sind aber schwer zu lesen. Gehört so etwas zu mehreren Tests, schreibst du es besser als eigenes Keyword in Python. Das lernst du im Block „Eigene Python-Libraries“.

## Wiederholung {typ=karten}

```python karte
print([n * 2 for n in range(4)])
```

```python karte
namen = ["anna", "ben", "carla"]
print([n for n in namen if len(n) > 3])
```

```python karte
d = {"a": 1, "b": 2}
print({k: v * 10 for k, v in d.items()})
```

## Einstufung: Comprehension lesen {id=einstufung-comprehension-lesen typ=vorhersage zweck=einstufung}

Was gibt der Code aus?

```python code
codes = [200, 404, 500, 201]
fehler = [c for c in codes if c >= 400]
print(fehler, len(fehler))
```

```text denkfehler
[404, 500, 201] 3
---
`201` ist kleiner als 400 und fällt heraus.
```

```text denkfehler
[False, True, True, False] 4
---
Vorne steht `c`, also kommen die Codes selbst in die Liste, nur die passenden.
```

## Einstufung: Lange Namen groß {id=einstufung-lange-namen typ=luecke zweck=einstufung}

**Aufgabe:** Die Comprehension soll nur Namen mit mehr als drei Buchstaben aufnehmen, in Großbuchstaben: `['ANNA', 'CARLA']`. Ersetze die Lücke.

```python start
namen = ["anna", "ben", "carla"]
lang = [n.upper() for n in namen if len(n) > ___]
print(lang)
```

```python check
pruefe(lang == ["ANNA", "CARLA"], "In lang soll ['ANNA', 'CARLA'] stehen.")
```

```python loesung
namen = ["anna", "ben", "carla"]
lang = [n.upper() for n in namen if len(n) > 3]
print(lang)
```

```python falsch
namen = ["anna", "ben", "carla"]
lang = [n.upper() for n in namen if len(n) > 4]
print(lang)
```

```python falsch
namen = ["anna", "ben", "carla"]
lang = [n.upper() for n in namen if len(n) > 2]
print(lang)
```
