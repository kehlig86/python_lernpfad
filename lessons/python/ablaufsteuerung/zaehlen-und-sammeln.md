---
titel: Zählen und Sammeln – Logzeilen auswerten
dauer_min: 30
version: 1
fuehrt_ein: [zaehlmuster, assert]
ziele:
  - Mit einem Dictionary zählen, wie oft etwas vorkommt
  - Passende Elemente in einer neuen Liste sammeln
  - Mit assert prüfen, ob ein Ergebnis stimmt
---

## Wie oft kam das vor? {id=wie-oft-kam-das-vor typ=info niveau=einstieg}

Nach einem Nachtlauf stehen Hunderte Zeilen im Log. Die erste Frage ist fast immer: Wie viele Fehler waren es, und wo? Dafür gibt es drei Muster, die du immer wieder brauchst: **zählen**, **sammeln** und **prüfen**.

Alle drei bauen auf der `for`-Schleife auf: Vor der Schleife legst du einen leeren Behälter an, in der Schleife füllst du ihn, danach wertest du ihn aus.

## Zählen, sammeln, prüfen {id=zaehlen-sammeln-pruefen typ=info}

**Pro Schlüssel zählen:** `.get(level, 0)` liefert den bisherigen Stand oder 0, plus 1 ist der neue Stand. `.split()` ohne Angabe trennt an Leerzeichen, `[0]` ist das erste Wort.

```python
log = ["INFO Start", "ERROR Timeout", "ERROR Timeout"]
zaehler = {}
for zeile in log:
    level = zeile.split()[0]      # erstes Wort: INFO oder ERROR
    zaehler[level] = zaehler.get(level, 0) + 1
print(zaehler)   # {'INFO': 1, 'ERROR': 2}
```

**Sammeln:** eine leere Liste vor der Schleife, `.append()` für jedes passende Element.

```python
fehler = []
for zeile in log:
    if zeile.startswith("ERROR"):
        fehler.append(zeile)
```

**Prüfen:** `assert` prüft eine Bedingung. Stimmt sie, passiert nichts. Stimmt sie nicht, bricht das Programm mit einem `AssertionError` und deiner Meldung ab:

```python
assert len(fehler) == 2, "zwei Fehler erwartet"
```

```markdown hintergrund
Warum `.get(level, 0)` statt `zaehler[level] + 1`? Beim ersten Auftreten gibt es den Schlüssel noch nicht, `zaehler[level]` würde mit einem `KeyError` abbrechen. Für Fortgeschrittene gibt es `collections.Counter`, der genau das erledigt; dafür brauchst du `import`, das kommt im Block „Funktionen und Module“.

`assert` ist für Prüfungen gedacht, nicht für die Logik eines Programms: Python kann alle `assert`-Zeilen beim Start abschalten. In Tests ist es aber genau das Richtige, und Werkzeuge wie pytest bauen darauf auf.
```

## Was gibt der Code aus? {id=was-gibt-der-code-aus typ=vorhersage}

Verfolge das Dictionary Zeile für Zeile.

```python code
log = ["INFO a", "ERROR b", "INFO c", "WARN d", "ERROR e"]
zaehler = {}
for zeile in log:
    level = zeile.split()[0]
    zaehler[level] = zaehler.get(level, 0) + 1
print(zaehler)
```

```text denkfehler
{'ERROR': 2, 'INFO': 2, 'WARN': 1}
---
Ein Dictionary behält die Reihenfolge, in der die Schlüssel dazukommen. `INFO` kam zuerst.
```

```text denkfehler
{'INFO': 1, 'ERROR': 1, 'WARN': 1}
---
Kommt ein Level ein zweites Mal, liefert `.get()` den bisherigen Stand, und plus 1 zählt weiter.
```

```text tipp
Schreib für jede Log-Zeile auf, welches Level `split()[0]` liefert und wie das Dictionary danach aussieht.
```

```text tipp
`.get(level, 0)` liefert beim ersten Mal 0, danach den bisherigen Stand. Die Schlüssel stehen in der Reihenfolge, in der sie dazukamen.
```

```markdown erklaerung
`INFO` und `ERROR` kommen je zweimal vor, `WARN` einmal. Die Reihenfolge ist die des ersten Auftretens.
```

## assert sagt nur etwas, wenn es knallt {id=assert-sagt-nur-etwas typ=vorhersage niveau=einstieg}

Was gibt der Code aus?

```python code
fehler = ["ERROR b", "ERROR e"]
assert len(fehler) == 2, "zwei Fehler erwartet"
print("Prüfung 1 bestanden")
assert "ERROR b" in fehler
print("Prüfung 2 bestanden")
```

```text denkfehler
True
Prüfung 1 bestanden
True
Prüfung 2 bestanden
---
`assert` gibt nichts aus. Stimmt die Bedingung, geht es einfach weiter.
```

```text denkfehler
zwei Fehler erwartet
Prüfung 1 bestanden
Prüfung 2 bestanden
---
Die Meldung erscheint nur, wenn die Prüfung **fehlschlägt**. Hier stimmt sie.
```

```text tipp
Prüf beide `assert`-Bedingungen: Stimmen sie?
```

```text tipp
Ein `assert`, das stimmt, gibt nichts aus. Die Meldung nach dem Komma erscheint nur, wenn die Prüfung fehlschlägt.
```

```markdown erklaerung
Beide Bedingungen stimmen, also laufen beide `assert`-Zeilen still durch. Zu sehen sind nur die `print()`-Zeilen.
```

## Fehler finden: KeyError beim Zählen {id=fehler-finden-keyerror typ=bug}

Das Skript soll zählen, wie oft jedes Level vorkommt, bricht aber in der ersten Runde ab.

**Aufgabe:** Führe den Code aus und lies die Meldung. Repariere die Zeile, die zählt.

```python start
log = ["INFO Start", "ERROR Timeout", "ERROR Timeout", "INFO Ende"]
zaehler = {}
for zeile in log:
    level = zeile.split()[0]
    zaehler[level] = zaehler[level] + 1
print(zaehler)
```

```text tipp
Beim ersten `INFO` ist das Dictionary noch leer. Was liefert dann `zaehler["INFO"]`?
```

```text tipp
`zaehler.get(level, 0)` liefert 0, wenn es den Schlüssel noch nicht gibt.
```

```python check
pruefe(zaehler == {"INFO": 2, "ERROR": 2}, f"Erwartet ist {{'INFO': 2, 'ERROR': 2}}, nicht {zaehler}.")
fall = nochmal(log=["WARN a", "WARN b", "ERROR c"])
pruefe(fall.zaehler == {"WARN": 2, "ERROR": 1}, "Mit anderen Logzeilen zählt der Code nicht richtig.")
```

```python loesung
log = ["INFO Start", "ERROR Timeout", "ERROR Timeout", "INFO Ende"]
zaehler = {}
for zeile in log:
    level = zeile.split()[0]
    zaehler[level] = zaehler.get(level, 0) + 1
print(zaehler)
```

```python falsch
log = ["INFO Start", "ERROR Timeout", "ERROR Timeout", "INFO Ende"]
zaehler = {}
for zeile in log:
    level = zeile.split()[0]
    zaehler[level] = 1
print(zaehler)
```

```python falsch
log = ["INFO Start", "ERROR Timeout", "ERROR Timeout", "INFO Ende"]
zaehler = {}
for zeile in log:
    level = zeile.split()[0]
    zaehler[level] = zaehler.get(level) + 1
print(zaehler)
```

```python richtig
log = ["INFO Start", "ERROR Timeout", "ERROR Timeout", "INFO Ende"]
zaehler = {}
for zeile in log:
    level = zeile.split()[0]
    if level in zaehler:
        zaehler[level] += 1
    else:
        zaehler[level] = 1
print(zaehler)
```

```markdown merksatz
Zählen pro Schlüssel: `d[k] = d.get(k, 0) + 1`. Das `0` ist der Startwert für alles, was zum ersten Mal kommt.
```

## Nur die Fehler sammeln {id=nur-die-fehler-sammeln typ=aendern}

Das Skript sammelt bisher alle Zeilen. Für das Ticket brauchst du nur die Fehler.

**Aufgabe:** Ändere die Schleife so, dass nur Zeilen in `gesammelt` landen, die mit `ERROR` **beginnen**. Die Ausgabe ist dann `2 Zeilen gesammelt`.

```python start
log = ["INFO Start", "ERROR Timeout bei /login", "WARN langsam", "ERROR Timeout bei /suche"]
gesammelt = []
for zeile in log:
    gesammelt.append(zeile)
print(len(gesammelt), "Zeilen gesammelt")
```

```text tipp
Vor das `.append()` kommt ein `if`. Das `.append()` rückt dann eine Stufe weiter ein.
```

```text tipp
„Beginnt mit“ prüfst du mit `zeile.startswith("ERROR")`. Ein `"ERROR" in zeile` würde auch Zeilen treffen, in denen das Wort mitten im Text steht.
```

```python check
pruefe(gesammelt == ["ERROR Timeout bei /login", "ERROR Timeout bei /suche"], f"In gesammelt sollen nur die beiden ERROR-Zeilen stehen, nicht {gesammelt}.")
pruefe("2 Zeilen gesammelt" in ausgabe, "Die Ausgabe soll 2 Zeilen gesammelt lauten.")
fall = nochmal(log=["INFO Seite ERROR-Hilfe geladen", "ERROR 500", "ERROR 404"])
pruefe(fall.gesammelt == ["ERROR 500", "ERROR 404"], "Eine Zeile, in der ERROR nur mitten im Text steht, gehört nicht dazu. Prüf den Anfang der Zeile.")
```

```python loesung
log = ["INFO Start", "ERROR Timeout bei /login", "WARN langsam", "ERROR Timeout bei /suche"]
gesammelt = []
for zeile in log:
    if zeile.startswith("ERROR"):
        gesammelt.append(zeile)
print(len(gesammelt), "Zeilen gesammelt")
```

```python falsch
log = ["INFO Start", "ERROR Timeout bei /login", "WARN langsam", "ERROR Timeout bei /suche"]
gesammelt = []
for zeile in log:
    if "ERROR" in zeile:
        gesammelt.append(zeile)
print(len(gesammelt), "Zeilen gesammelt")
```

```python falsch
log = ["INFO Start", "ERROR Timeout bei /login", "WARN langsam", "ERROR Timeout bei /suche"]
gesammelt = []
for zeile in log:
    if zeile.startswith("ERROR"):
        print(zeile)
    gesammelt.append(zeile)
print(len(gesammelt), "Zeilen gesammelt")
```

```python richtig
log = ["INFO Start", "ERROR Timeout bei /login", "WARN langsam", "ERROR Timeout bei /suche"]
gesammelt = []
for zeile in log:
    if zeile.split()[0] == "ERROR":
        gesammelt.append(zeile)
print(len(gesammelt), "Zeilen gesammelt")
```

```markdown merksatz
Sammeln heißt: leere Liste davor, `if` drin, `.append()` im `if`. Was nicht passt, wird einfach nicht angehängt.
```

## Höchstens zwei rote Tests {id=hoechstens-zwei-rote-tests typ=schreiben}

Im Nachtlauf dürfen höchstens zwei Tests fehlschlagen, sonst gilt der Lauf als kaputt.

**Aufgabe:** Sammle die Namen der Tests mit `FAIL` in einer Liste `rot` und gib sie mit `print("Rot:", rot)` aus.

- Prüf danach mit `assert`, dass höchstens zwei Tests rot sind, mit der Meldung `zu viele rote Tests`.
- Die Daten stehen in `ergebnisse = {"Login": "PASS", "Suche": "FAIL", "Export": "PASS", "Logout": "PASS"}`.

```python start-einstieg
ergebnisse = {"Login": "PASS", "Suche": "FAIL", "Export": "PASS", "Logout": "PASS"}
rot = []
for name, status in ergebnisse.items():
    if status == ___:
        rot.append(___)
print("Rot:", rot)
assert len(rot) <= ___, "zu viele rote Tests"
```

```python start
ergebnisse = {"Login": "PASS", "Suche": "FAIL", "Export": "PASS", "Logout": "PASS"}
# rote Tests sammeln, ausgeben, dann prüfen: höchstens zwei
```

```python start-sicher
# Dein Code
```

```text tipp
Erst sammeln, dann prüfen: Das `assert` steht nach der Schleife, sonst prüft es eine halb volle Liste.
```

```text tipp
„Höchstens zwei“ heißt `<= 2`. Die Meldung kommt hinter ein Komma: `assert bedingung, "zu viele rote Tests"`.
```

```text tipp
Bei `.items()` bekommst du Name und Status. In die Liste kommt der Name.
```

```python check
pruefe(rot == ["Suche"], f"In rot soll ['Suche'] stehen, nicht {rot}.")
pruefe("Rot: ['Suche']" in ausgabe, "Gib die Liste mit print(\"Rot:\", rot) aus.")
zwei = nochmal(ergebnisse={"A": "FAIL", "B": "FAIL", "C": "PASS"})
pruefe(zwei.rot == ["A", "B"], "Bei zwei roten Tests sollen beide in rot stehen.")
try:
    nochmal(ergebnisse={"A": "FAIL", "B": "FAIL", "C": "FAIL"})
    meldung = None
except AssertionError as fehler:
    meldung = str(fehler)
pruefe(meldung is not None, "Bei drei roten Tests soll dein assert fehlschlagen. Prüfst du len(rot) <= 2 nach der Schleife?")
pruefe(meldung == "zu viele rote Tests", f"Die Meldung des assert soll zu viele rote Tests lauten, nicht {meldung!r}.")
```

```python loesung
ergebnisse = {"Login": "PASS", "Suche": "FAIL", "Export": "PASS", "Logout": "PASS"}
rot = []
for name, status in ergebnisse.items():
    if status == "FAIL":
        rot.append(name)
print("Rot:", rot)
assert len(rot) <= 2, "zu viele rote Tests"
```

```python falsch
ergebnisse = {"Login": "PASS", "Suche": "FAIL", "Export": "PASS", "Logout": "PASS"}
rot = []
for name, status in ergebnisse.items():
    if status == "FAIL":
        rot.append(name)
print("Rot:", rot)
assert len(rot) < 2, "zu viele rote Tests"
```

```python falsch
ergebnisse = {"Login": "PASS", "Suche": "FAIL", "Export": "PASS", "Logout": "PASS"}
rot = []
for name, status in ergebnisse.items():
    if status == "FAIL":
        rot.append(name)
print("Rot:", rot)
```

```python falsch
ergebnisse = {"Login": "PASS", "Suche": "FAIL", "Export": "PASS", "Logout": "PASS"}
rot = []
assert len(rot) <= 2, "zu viele rote Tests"
for name, status in ergebnisse.items():
    if status == "FAIL":
        rot.append(name)
print("Rot:", rot)
```

```python richtig
ergebnisse = {"Login": "PASS", "Suche": "FAIL", "Export": "PASS", "Logout": "PASS"}
rot = []
for name in ergebnisse:
    if ergebnisse[name] == "FAIL":
        rot.append(name)
print("Rot:", rot)
assert not len(rot) > 2, "zu viele rote Tests"
```

```markdown merksatz
Erst das Ergebnis bauen, dann mit `assert` prüfen. Die Meldung hinter dem Komma sagt bei Rot sofort, was nicht stimmt.
```

## Herausforderung: Fehler pro Dienst {id=herausforderung-fehler-pro-dienst typ=schreiben niveau=sicher}

Jede Logzeile hat die Form `LEVEL dienst text`. Du willst wissen, welcher Dienst wie oft Fehler hatte.

**Aufgabe:** Zähle nur die `ERROR`-Zeilen pro Dienst und gib je Dienst eine Zeile wie `login: 2` aus, in der Reihenfolge des ersten Auftretens.

- Danach folgt `Mehrfach: ['login', 'suche']` mit allen Diensten, die mindestens zwei Fehler hatten.
- Prüf am Ende mit `assert`, dass die Summe aller Zähler der Zahl der `ERROR`-Zeilen entspricht.

```python start
log = ["ERROR login Timeout", "INFO suche ok", "ERROR suche 500", "ERROR login Timeout",
       "WARN export langsam", "ERROR suche 500", "ERROR export 404"]
# Dein Code
```

```text tipp
`zeile.split()` liefert die Wörter: `[0]` ist das Level, `[1]` der Dienst. Zählen nur, wenn das Level `ERROR` ist.
```

```text tipp
Für die Summe zählst du die ERROR-Zeilen zusätzlich in einer einfachen Zahl mit. Die Zähler addierst du in einer zweiten Schleife über `.values()` oder `.items()`.
```

```python check
pruefe(zeilen_von(ausgabe) == ["login: 2", "suche: 2", "export: 1", "Mehrfach: ['login', 'suche']"], f"Die Ausgabe passt noch nicht: {zeilen_von(ausgabe)}")
fall = zeilen_von(nochmal(log=["INFO a ok", "ERROR b x", "ERROR c y", "ERROR c z", "ERROR c w"]).ausgabe)
pruefe(fall == ["b: 1", "c: 3", "Mehrfach: ['c']"], f"Mit anderen Logzeilen passt es nicht: {fall}")
pruefe(zeilen_von(nochmal(log=["INFO a ok"]).ausgabe) == ["Mehrfach: []"], "Ohne Fehler soll nur Mehrfach: [] erscheinen.")
pruefe("assert" in code, "Prüf die Summe am Ende mit assert.")
```

```python loesung
log = ["ERROR login Timeout", "INFO suche ok", "ERROR suche 500", "ERROR login Timeout",
       "WARN export langsam", "ERROR suche 500", "ERROR export 404"]
zaehler = {}
fehlerzeilen = 0
for zeile in log:
    teile = zeile.split()
    if teile[0] == "ERROR":
        zaehler[teile[1]] = zaehler.get(teile[1], 0) + 1
        fehlerzeilen = fehlerzeilen + 1
mehrfach = []
summe = 0
for dienst, anzahl in zaehler.items():
    print(f"{dienst}: {anzahl}")
    summe = summe + anzahl
    if anzahl >= 2:
        mehrfach.append(dienst)
print("Mehrfach:", mehrfach)
assert summe == fehlerzeilen, "Zähler und Fehlerzeilen passen nicht zusammen"
```

```python falsch
log = ["ERROR login Timeout", "INFO suche ok", "ERROR suche 500", "ERROR login Timeout",
       "WARN export langsam", "ERROR suche 500", "ERROR export 404"]
zaehler = {}
for zeile in log:
    teile = zeile.split()
    zaehler[teile[1]] = zaehler.get(teile[1], 0) + 1
mehrfach = []
for dienst, anzahl in zaehler.items():
    print(f"{dienst}: {anzahl}")
    if anzahl >= 2:
        mehrfach.append(dienst)
print("Mehrfach:", mehrfach)
assert len(zaehler) > 0
```

```python falsch
log = ["ERROR login Timeout", "INFO suche ok", "ERROR suche 500", "ERROR login Timeout",
       "WARN export langsam", "ERROR suche 500", "ERROR export 404"]
zaehler = {}
for zeile in log:
    teile = zeile.split()
    if teile[0] == "ERROR":
        zaehler[teile[1]] = zaehler.get(teile[1], 0) + 1
mehrfach = []
for dienst, anzahl in zaehler.items():
    print(f"{dienst}: {anzahl}")
    if anzahl > 2:
        mehrfach.append(dienst)
print("Mehrfach:", mehrfach)
assert len(zaehler) > 0
```

```python falsch
log = ["ERROR login Timeout", "INFO suche ok", "ERROR suche 500", "ERROR login Timeout",
       "WARN export langsam", "ERROR suche 500", "ERROR export 404"]
zaehler = {}
for zeile in log:
    teile = zeile.split()
    if teile[0] == "ERROR":
        zaehler[teile[1]] = zaehler.get(teile[1], 0) + 1
mehrfach = []
for dienst, anzahl in zaehler.items():
    print(f"{dienst}: {anzahl}")
    if anzahl >= 2:
        mehrfach.append(dienst)
print("Mehrfach:", mehrfach)
```

```python richtig
log = ["ERROR login Timeout", "INFO suche ok", "ERROR suche 500", "ERROR login Timeout",
       "WARN export langsam", "ERROR suche 500", "ERROR export 404"]
zaehler = {}
for zeile in log:
    level, dienst, text = zeile.split(" ", 2)
    if level == "ERROR":
        zaehler[dienst] = zaehler.get(dienst, 0) + 1
mehrfach = []
for dienst in zaehler:
    print(dienst + ":", zaehler[dienst])
    if zaehler[dienst] >= 2:
        mehrfach.append(dienst)
print("Mehrfach:", mehrfach)
fehler = 0
for zeile in log:
    if zeile.startswith("ERROR"):
        fehler += 1
gezaehlt = 0
for dienst in zaehler:
    gezaehlt += zaehler[dienst]
assert gezaehlt == fehler
```

```markdown merksatz
Zählen und Sammeln lassen sich kombinieren: erst pro Schlüssel zählen, dann über die Zähler gehen und sammeln, was auffällt. Ein `assert` am Ende sichert ab, dass nichts verloren ging.
```

## Wofür in Robot Framework? {id=wofuer-in-robot-framework typ=robot}

Jeder Robot-Test endet mit Prüfungen. Sie sind das `assert` von Robot Framework: Stimmt die Bedingung, passiert nichts, sonst wird der Test rot und die Meldung steht im Log.

```robot
*** Test Cases ***
Log auswerten
    ${fehler}=    Create List    ERROR login    ERROR suche
    Length Should Be    ${fehler}    2
    Should Contain    ${fehler}    ERROR login
    Should Be True    len($fehler) <= 2    msg=zu viele rote Tests
```

`Should Be True` rechnet die Bedingung mit Python aus; `$fehler` ohne Klammern meint dort die Liste selbst. Hinter `msg=` steht die Meldung wie beim `assert` hinter dem Komma.

## Wiederholung {typ=karten}

```python karte
d = {}
for x in ["a", "b", "a"]:
    d[x] = d.get(x, 0) + 1
print(d)
```

```python karte
gerade = []
for n in range(5):
    if n % 2 == 0:
        gerade.append(n)
print(gerade)
```

```python karte
werte = [3, 4]
assert len(werte) == 2, "zwei Werte erwartet"
print("ok")
```

## Einstufung: Zählen und prüfen {id=einstufung-zaehlen-und-pruefen typ=vorhersage zweck=einstufung}

Was gibt der Code aus?

```python code
status = ["PASS", "FAIL", "PASS", "PASS"]
anzahl = {}
for s in status:
    anzahl[s] = anzahl.get(s, 0) + 1
assert anzahl["PASS"] == 3, "drei PASS erwartet"
print(anzahl)
```

```text denkfehler
drei PASS erwartet
{'PASS': 3, 'FAIL': 1}
---
Die Prüfung stimmt, also gibt `assert` nichts aus.
```

```text denkfehler
{'FAIL': 1, 'PASS': 3}
---
Die Schlüssel stehen in der Reihenfolge, in der sie dazukamen: `PASS` zuerst.
```

## Einstufung: Prüfung schlägt fehl {id=einstufung-pruefung-schlaegt-fehl typ=bug zweck=einstufung}

**Aufgabe:** Das `assert` schlägt fehl, obwohl im Log zwei Fehler stehen. Der Fehler steckt beim Zählen. Repariere ihn.

```python start
log = ["ERROR a", "INFO b", "ERROR c"]
fehler = 0
for zeile in log:
    if zeile.startswith("ERROR"):
        fehler = 1
assert fehler == 2, "zwei Fehler erwartet"
print("Fehler:", fehler)
```

```python check
pruefe(fehler == 2, "fehler soll 2 sein.")
pruefe(nochmal(log=["INFO x", "ERROR y", "INFO z", "ERROR w"]).fehler == 2, "Mit anderen Zeilen zählt der Code nicht richtig.")
```

```python loesung
log = ["ERROR a", "INFO b", "ERROR c"]
fehler = 0
for zeile in log:
    if zeile.startswith("ERROR"):
        fehler = fehler + 1
assert fehler == 2, "zwei Fehler erwartet"
print("Fehler:", fehler)
```

```python falsch
log = ["ERROR a", "INFO b", "ERROR c"]
fehler = 0
for zeile in log:
    if zeile.startswith("ERROR"):
        fehler = 1
print("Fehler:", fehler)
```

```python falsch
log = ["ERROR a", "INFO b", "ERROR c"]
fehler = 0
for zeile in log:
    if zeile.startswith("ERROR"):
        print(zeile)
    fehler = fehler + 1
assert fehler == 2, "zwei Fehler erwartet"
print("Fehler:", fehler)
```
