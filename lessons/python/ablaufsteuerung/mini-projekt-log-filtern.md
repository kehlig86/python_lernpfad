---
titel: "Mini-Projekt: Log-Einträge nach Level filtern"
art: projekt
dauer_min: 30
version: 1
fuehrt_ein: []
ziele:
  - Ein fremdes Skript mit Schleifen und Bedingungen lesen und seine Ausgabe vorhersagen
  - Einen Absturz durch eine unerwartete Logzeile finden und beheben
  - Den Bericht erweitern, ohne die bisherige Ausgabe zu verändern
---

## Ein fremdes Skript übernehmen {id=fremdes-skript-uebernehmen typ=info niveau=einstieg}

Ein Kollege hat ein Skript geschrieben, das jeden Morgen das Log des Nachtlaufs auswertet. Er ist jetzt in einem anderen Projekt, und du kümmerst dich darum. So gehst du an ein Skript mit Schleifen heran:

1. **Abschnitte finden.** Die Kommentare teilen das Skript in Daten, Zerlegen, Filtern und Bericht.
2. **Eine Zeile durchspielen.** Nimm eine Logzeile und verfolge sie durch alle Abschnitte.
3. **Erst vorhersagen, dann ändern.** Sag vorher, was herauskommt, und prüfe es dann.

Alles in diesem Skript kennst du aus den bisherigen Python-Lektionen. Neu ist nur, dass alles zusammenkommt.

## Das Skript lesen {id=das-skript-lesen typ=info}

Das Skript hat vier Abschnitte: Daten, Zerlegen, Filtern und zählen, Bericht.

```python
# Nachtlauf-Log auswerten
log = [
    "08:00:01 INFO login Start",
    "08:00:04 ERROR login Timeout nach 30 s",
    "08:00:09 WARN suche langsam",
    "08:00:12 ERROR suche HTTP 500",
    "08:00:15 INFO export ok",
    "08:00:19 ERROR login Timeout nach 30 s",
    "",
    "08:00:23 DEBUG export Puffer leer",
]
anzeigen = ["ERROR", "WARN"]

# Zerlegen: jede Zeile in Zeit, Level, Dienst und Text
eintraege = []
for zeile in log:
    if zeile == "":
        continue
    zeit, level, dienst, text = zeile.split(" ", 3)
    eintraege.append((zeit, level, dienst, text))

# Filtern und zählen
gefiltert = []
for e in eintraege:
    if e[1] in anzeigen:
        gefiltert.append(e)
pro_dienst = {}
for zeit, level, dienst, text in gefiltert:
    pro_dienst[dienst] = pro_dienst.get(dienst, 0) + 1

# Bericht
print("Einträge:", len(eintraege), "davon angezeigt:", len(gefiltert))
for zeit, level, dienst, text in gefiltert:
    print(f"{zeit} [{level}] {dienst}: {text}")
for dienst, anzahl in pro_dienst.items():
    print(f"{dienst}: {anzahl}")
assert len(gefiltert) <= len(eintraege)
```

- **Daten:** Jede Logzeile hat die Form `Zeit Level Dienst Text`. `anzeigen` legt fest, welche Level in den Bericht kommen.
- **Zerlegen:** `zeile.split(" ", 3)` trennt höchstens dreimal an einem Leerzeichen. So bleibt der Text am Ende in einem Stück, auch wenn er Leerzeichen enthält. Jeder Eintrag wird ein Tupel.
- **Filtern und zählen:** Die erste Schleife behält nur Einträge, deren Level (`e[1]`) in `anzeigen` steht. Danach zählt die Schleife pro Dienst.
- **Bericht:** erst die Übersicht, dann jeder angezeigte Eintrag, dann die Zähler. Das `assert` am Ende sichert ab, dass beim Filtern nichts dazugekommen ist.

```markdown hintergrund
Warum Tupel und nicht Dictionaries? Jeder Eintrag hat immer dieselben vier Teile in derselben Reihenfolge, und er ändert sich nicht mehr. Dafür sind Tupel gemacht. Der Preis: `e[1]` sagt weniger als `e["level"]`. Darum packt die Schleife im Bericht die Tupel gleich wieder aus: `for zeit, level, dienst, text in gefiltert`.
```

## Was gibt das Skript aus? {id=was-gibt-das-skript-aus typ=vorhersage}

Spiel das Skript durch und tippe die komplette Ausgabe ein.

```python code
# Nachtlauf-Log auswerten
log = [
    "08:00:01 INFO login Start",
    "08:00:04 ERROR login Timeout nach 30 s",
    "08:00:09 WARN suche langsam",
    "08:00:12 ERROR suche HTTP 500",
    "08:00:15 INFO export ok",
    "08:00:19 ERROR login Timeout nach 30 s",
    "",
    "08:00:23 DEBUG export Puffer leer",
]
anzeigen = ["ERROR", "WARN"]

# Zerlegen: jede Zeile in Zeit, Level, Dienst und Text
eintraege = []
for zeile in log:
    if zeile == "":
        continue
    zeit, level, dienst, text = zeile.split(" ", 3)
    eintraege.append((zeit, level, dienst, text))

# Filtern und zählen
gefiltert = []
for e in eintraege:
    if e[1] in anzeigen:
        gefiltert.append(e)
pro_dienst = {}
for zeit, level, dienst, text in gefiltert:
    pro_dienst[dienst] = pro_dienst.get(dienst, 0) + 1

# Bericht
print("Einträge:", len(eintraege), "davon angezeigt:", len(gefiltert))
for zeit, level, dienst, text in gefiltert:
    print(f"{zeit} [{level}] {dienst}: {text}")
for dienst, anzahl in pro_dienst.items():
    print(f"{dienst}: {anzahl}")
assert len(gefiltert) <= len(eintraege)
```

```text denkfehler
Einträge: 8 davon angezeigt: 4
08:00:04 [ERROR] login: Timeout nach 30 s
08:00:09 [WARN] suche: langsam
08:00:12 [ERROR] suche: HTTP 500
08:00:19 [ERROR] login: Timeout nach 30 s
login: 2
suche: 2
---
Die leere Zeile wird mit `continue` übersprungen und landet nicht in `eintraege`. Es bleiben 7 Einträge.
```

```text denkfehler
Einträge: 7 davon angezeigt: 3
08:00:04 [ERROR] login: Timeout nach 30 s
08:00:12 [ERROR] suche: HTTP 500
08:00:19 [ERROR] login: Timeout nach 30 s
login: 2
suche: 1
---
`anzeigen` enthält auch `WARN`. Die Zeile `suche langsam` kommt deshalb mit in den Bericht.
```

```markdown erklaerung
Von 8 Zeilen bleiben ohne die leere 7 Einträge. Angezeigt werden die drei ERROR- und die eine WARN-Zeile, in der Reihenfolge des Logs. login hat 2 angezeigte Einträge, suche ebenfalls 2.
```

## Eine Zeile zerlegen {id=eine-zeile-zerlegen typ=vorhersage niveau=einstieg}

Was gibt dieser Ausschnitt aus?

```python code
zeile = "08:00:12 ERROR suche HTTP 500"
zeit, level, dienst, text = zeile.split(" ", 3)
print(level, dienst)
print(text)
```

```text denkfehler
ERROR suche
HTTP
---
Mit `split(" ", 3)` wird höchstens dreimal getrennt. Alles nach dem dritten Leerzeichen bleibt zusammen: `HTTP 500`.
```

```text denkfehler
ERROR suche
500
---
Der vierte Teil ist der ganze Rest der Zeile, nicht nur das letzte Wort.
```

```markdown erklaerung
Die ersten drei Leerzeichen trennen Zeit, Level und Dienst ab. Der Rest `HTTP 500` bleibt ein Stück und landet in `text`.
```

## Fehler finden: Absturz bei leerer Zeile {id=fehler-finden-leere-zeile typ=bug}

Der Kollege hat vor seinem Wechsel noch „aufgeräumt“. Seitdem bricht das Skript ab.

**Aufgabe:** Führe den Code aus und lies die Meldung. Sie nennt die Zeile mit `split`, doch der Fehler liegt eine Stufe davor: Welche Logzeile lässt sich nicht in vier Teile zerlegen? Repariere das Skript.

```python start
# Nachtlauf-Log auswerten
log = [
    "08:00:01 INFO login Start",
    "08:00:04 ERROR login Timeout nach 30 s",
    "08:00:09 WARN suche langsam",
    "08:00:12 ERROR suche HTTP 500",
    "08:00:15 INFO export ok",
    "08:00:19 ERROR login Timeout nach 30 s",
    "",
    "08:00:23 DEBUG export Puffer leer",
]
anzeigen = ["ERROR", "WARN"]

# Zerlegen: jede Zeile in Zeit, Level, Dienst und Text
eintraege = []
for zeile in log:
    zeit, level, dienst, text = zeile.split(" ", 3)
    eintraege.append((zeit, level, dienst, text))

# Filtern und zählen
gefiltert = []
for e in eintraege:
    if e[1] in anzeigen:
        gefiltert.append(e)
pro_dienst = {}
for zeit, level, dienst, text in gefiltert:
    pro_dienst[dienst] = pro_dienst.get(dienst, 0) + 1

# Bericht
print("Einträge:", len(eintraege), "davon angezeigt:", len(gefiltert))
for zeit, level, dienst, text in gefiltert:
    print(f"{zeit} [{level}] {dienst}: {text}")
for dienst, anzahl in pro_dienst.items():
    print(f"{dienst}: {anzahl}")
assert len(gefiltert) <= len(eintraege)
```

```text tipp
Links stehen vier Namen, rechts kommt bei einer Zeile nur ein Wert. Welche Zeile im Log hat keine vier Teile?
```

```text tipp
Leere Zeilen müssen vor dem Zerlegen übersprungen werden: `if zeile == "":` und darunter `continue`, beides am Anfang der Schleife.
```

```python check
zeilen = alle_zeilen_von(ausgabe)
pruefe("Einträge: 7 davon angezeigt: 4" in zeilen, "Die Übersicht soll Einträge: 7 davon angezeigt: 4 lauten.")
fall = nochmal(log=["", "08:00:01 ERROR a eins", "", "08:00:02 INFO b zwei", ""])
pruefe("Einträge: 2 davon angezeigt: 1" in alle_zeilen_von(fall.ausgabe), "Mit anderen Logzeilen, auch mehreren leeren, soll das Skript weiterlaufen. Überspringst du leere Zeilen in der Schleife?")
```

```python loesung
# Nachtlauf-Log auswerten
log = [
    "08:00:01 INFO login Start",
    "08:00:04 ERROR login Timeout nach 30 s",
    "08:00:09 WARN suche langsam",
    "08:00:12 ERROR suche HTTP 500",
    "08:00:15 INFO export ok",
    "08:00:19 ERROR login Timeout nach 30 s",
    "",
    "08:00:23 DEBUG export Puffer leer",
]
anzeigen = ["ERROR", "WARN"]

# Zerlegen: jede Zeile in Zeit, Level, Dienst und Text
eintraege = []
for zeile in log:
    if zeile == "":
        continue
    zeit, level, dienst, text = zeile.split(" ", 3)
    eintraege.append((zeit, level, dienst, text))

# Filtern und zählen
gefiltert = []
for e in eintraege:
    if e[1] in anzeigen:
        gefiltert.append(e)
pro_dienst = {}
for zeit, level, dienst, text in gefiltert:
    pro_dienst[dienst] = pro_dienst.get(dienst, 0) + 1

# Bericht
print("Einträge:", len(eintraege), "davon angezeigt:", len(gefiltert))
for zeit, level, dienst, text in gefiltert:
    print(f"{zeit} [{level}] {dienst}: {text}")
for dienst, anzahl in pro_dienst.items():
    print(f"{dienst}: {anzahl}")
assert len(gefiltert) <= len(eintraege)
```

```python falsch
# Nachtlauf-Log auswerten
log = [
    "08:00:01 INFO login Start",
    "08:00:04 ERROR login Timeout nach 30 s",
    "08:00:09 WARN suche langsam",
    "08:00:12 ERROR suche HTTP 500",
    "08:00:15 INFO export ok",
    "08:00:19 ERROR login Timeout nach 30 s",
    "08:00:23 DEBUG export Puffer leer",
]
anzeigen = ["ERROR", "WARN"]

# Zerlegen: jede Zeile in Zeit, Level, Dienst und Text
eintraege = []
for zeile in log:
    zeit, level, dienst, text = zeile.split(" ", 3)
    eintraege.append((zeit, level, dienst, text))

# Filtern und zählen
gefiltert = []
for e in eintraege:
    if e[1] in anzeigen:
        gefiltert.append(e)
pro_dienst = {}
for zeit, level, dienst, text in gefiltert:
    pro_dienst[dienst] = pro_dienst.get(dienst, 0) + 1

# Bericht
print("Einträge:", len(eintraege), "davon angezeigt:", len(gefiltert))
for zeit, level, dienst, text in gefiltert:
    print(f"{zeit} [{level}] {dienst}: {text}")
for dienst, anzahl in pro_dienst.items():
    print(f"{dienst}: {anzahl}")
assert len(gefiltert) <= len(eintraege)
```

```python falsch
# Nachtlauf-Log auswerten
log = [
    "08:00:01 INFO login Start",
    "08:00:04 ERROR login Timeout nach 30 s",
    "08:00:09 WARN suche langsam",
    "08:00:12 ERROR suche HTTP 500",
    "08:00:15 INFO export ok",
    "08:00:19 ERROR login Timeout nach 30 s",
    "",
    "08:00:23 DEBUG export Puffer leer",
]
anzeigen = ["ERROR", "WARN"]

# Zerlegen: jede Zeile in Zeit, Level, Dienst und Text
eintraege = []
for zeile in log:
    if zeile == "":
        break
    zeit, level, dienst, text = zeile.split(" ", 3)
    eintraege.append((zeit, level, dienst, text))

# Filtern und zählen
gefiltert = []
for e in eintraege:
    if e[1] in anzeigen:
        gefiltert.append(e)
pro_dienst = {}
for zeit, level, dienst, text in gefiltert:
    pro_dienst[dienst] = pro_dienst.get(dienst, 0) + 1

# Bericht
print("Einträge:", len(eintraege), "davon angezeigt:", len(gefiltert))
for zeit, level, dienst, text in gefiltert:
    print(f"{zeit} [{level}] {dienst}: {text}")
for dienst, anzahl in pro_dienst.items():
    print(f"{dienst}: {anzahl}")
assert len(gefiltert) <= len(eintraege)
```

```python richtig
# Nachtlauf-Log auswerten
log = [
    "08:00:01 INFO login Start",
    "08:00:04 ERROR login Timeout nach 30 s",
    "08:00:09 WARN suche langsam",
    "08:00:12 ERROR suche HTTP 500",
    "08:00:15 INFO export ok",
    "08:00:19 ERROR login Timeout nach 30 s",
    "",
    "08:00:23 DEBUG export Puffer leer",
]
anzeigen = ["ERROR", "WARN"]

# Zerlegen: jede Zeile in Zeit, Level, Dienst und Text
eintraege = []
for zeile in log:
    if not zeile.strip():
        continue
    zeit, level, dienst, text = zeile.split(" ", 3)
    eintraege.append((zeit, level, dienst, text))

# Filtern und zählen
gefiltert = []
for e in eintraege:
    if e[1] in anzeigen:
        gefiltert.append(e)
pro_dienst = {}
for zeit, level, dienst, text in gefiltert:
    pro_dienst[dienst] = pro_dienst.get(dienst, 0) + 1

# Bericht
print("Einträge:", len(eintraege), "davon angezeigt:", len(gefiltert))
for zeit, level, dienst, text in gefiltert:
    print(f"{zeit} [{level}] {dienst}: {text}")
for dienst, anzahl in pro_dienst.items():
    print(f"{dienst}: {anzahl}")
assert len(gefiltert) <= len(eintraege)
```

```markdown merksatz
Eine Meldung nennt die Zeile, an der Python aufgibt. Die Ursache sind oft die Daten, die dort ankommen. Unerwartete Zeilen überspringst du, bevor du sie zerlegst.
```

## Nur Fehler anzeigen {id=nur-fehler-anzeigen typ=aendern}

Das Team will morgens nur noch die echten Fehler sehen, Warnungen nicht mehr.

**Aufgabe:** Ändere das Skript so, dass nur noch `ERROR`-Einträge im Bericht stehen. Ändere dafür genau eine Stelle; die Logdaten bleiben, wie sie sind.

```python start
# Nachtlauf-Log auswerten
log = [
    "08:00:01 INFO login Start",
    "08:00:04 ERROR login Timeout nach 30 s",
    "08:00:09 WARN suche langsam",
    "08:00:12 ERROR suche HTTP 500",
    "08:00:15 INFO export ok",
    "08:00:19 ERROR login Timeout nach 30 s",
    "",
    "08:00:23 DEBUG export Puffer leer",
]
anzeigen = ["ERROR", "WARN"]

# Zerlegen: jede Zeile in Zeit, Level, Dienst und Text
eintraege = []
for zeile in log:
    if zeile == "":
        continue
    zeit, level, dienst, text = zeile.split(" ", 3)
    eintraege.append((zeit, level, dienst, text))

# Filtern und zählen
gefiltert = []
for e in eintraege:
    if e[1] in anzeigen:
        gefiltert.append(e)
pro_dienst = {}
for zeit, level, dienst, text in gefiltert:
    pro_dienst[dienst] = pro_dienst.get(dienst, 0) + 1

# Bericht
print("Einträge:", len(eintraege), "davon angezeigt:", len(gefiltert))
for zeit, level, dienst, text in gefiltert:
    print(f"{zeit} [{level}] {dienst}: {text}")
for dienst, anzahl in pro_dienst.items():
    print(f"{dienst}: {anzahl}")
assert len(gefiltert) <= len(eintraege)
```

```text tipp
Welche Liste legt fest, welche Level angezeigt werden? Dort, und nur dort, ändert sich etwas.
```

```text tipp
`anzeigen = ["ERROR"]`
```

```python check
zeilen = alle_zeilen_von(ausgabe)
pruefe("Einträge: 7 davon angezeigt: 3" in zeilen, "Die Übersicht soll Einträge: 7 davon angezeigt: 3 lauten. Die Zahl der Einträge bleibt 7: Ändere nicht die Logdaten.")
pruefe("suche: 1" in zeilen and "login: 2" in zeilen, "Bei den Zählern soll login: 2 und suche: 1 stehen.")
treffer = []
for z in zeilen:
    treffer.append("[WARN]" in z)
pruefe(not any(treffer), "Es erscheint noch eine WARN-Zeile.")
fall = nochmal(log=["09:00:00 WARN suche langsam", "09:00:01 ERROR export HTTP 503", "09:00:02 INFO login ok"])
pruefe("Einträge: 3 davon angezeigt: 1" in alle_zeilen_von(fall.ausgabe), "Mit anderen Logdaten passt die Übersicht nicht: Ändere die Filterliste anzeigen, nicht die Ausgabe.")
```

```python loesung
# Nachtlauf-Log auswerten
log = [
    "08:00:01 INFO login Start",
    "08:00:04 ERROR login Timeout nach 30 s",
    "08:00:09 WARN suche langsam",
    "08:00:12 ERROR suche HTTP 500",
    "08:00:15 INFO export ok",
    "08:00:19 ERROR login Timeout nach 30 s",
    "",
    "08:00:23 DEBUG export Puffer leer",
]
anzeigen = ["ERROR"]

# Zerlegen: jede Zeile in Zeit, Level, Dienst und Text
eintraege = []
for zeile in log:
    if zeile == "":
        continue
    zeit, level, dienst, text = zeile.split(" ", 3)
    eintraege.append((zeit, level, dienst, text))

# Filtern und zählen
gefiltert = []
for e in eintraege:
    if e[1] in anzeigen:
        gefiltert.append(e)
pro_dienst = {}
for zeit, level, dienst, text in gefiltert:
    pro_dienst[dienst] = pro_dienst.get(dienst, 0) + 1

# Bericht
print("Einträge:", len(eintraege), "davon angezeigt:", len(gefiltert))
for zeit, level, dienst, text in gefiltert:
    print(f"{zeit} [{level}] {dienst}: {text}")
for dienst, anzahl in pro_dienst.items():
    print(f"{dienst}: {anzahl}")
assert len(gefiltert) <= len(eintraege)
```

```python falsch
# Nachtlauf-Log auswerten
log = [
    "08:00:01 INFO login Start",
    "08:00:04 ERROR login Timeout nach 30 s",
    "08:00:12 ERROR suche HTTP 500",
    "08:00:15 INFO export ok",
    "08:00:19 ERROR login Timeout nach 30 s",
    "",
    "08:00:23 DEBUG export Puffer leer",
]
anzeigen = ["ERROR", "WARN"]

# Zerlegen: jede Zeile in Zeit, Level, Dienst und Text
eintraege = []
for zeile in log:
    if zeile == "":
        continue
    zeit, level, dienst, text = zeile.split(" ", 3)
    eintraege.append((zeit, level, dienst, text))

# Filtern und zählen
gefiltert = []
for e in eintraege:
    if e[1] in anzeigen:
        gefiltert.append(e)
pro_dienst = {}
for zeit, level, dienst, text in gefiltert:
    pro_dienst[dienst] = pro_dienst.get(dienst, 0) + 1

# Bericht
print("Einträge:", len(eintraege), "davon angezeigt:", len(gefiltert))
for zeit, level, dienst, text in gefiltert:
    print(f"{zeit} [{level}] {dienst}: {text}")
for dienst, anzahl in pro_dienst.items():
    print(f"{dienst}: {anzahl}")
assert len(gefiltert) <= len(eintraege)
```

```python falsch
# Nachtlauf-Log auswerten
log = [
    "08:00:01 INFO login Start",
    "08:00:04 ERROR login Timeout nach 30 s",
    "08:00:09 WARN suche langsam",
    "08:00:12 ERROR suche HTTP 500",
    "08:00:15 INFO export ok",
    "08:00:19 ERROR login Timeout nach 30 s",
    "",
    "08:00:23 DEBUG export Puffer leer",
]
anzeigen = ["ERROR", "INFO"]

# Zerlegen: jede Zeile in Zeit, Level, Dienst und Text
eintraege = []
for zeile in log:
    if zeile == "":
        continue
    zeit, level, dienst, text = zeile.split(" ", 3)
    eintraege.append((zeit, level, dienst, text))

# Filtern und zählen
gefiltert = []
for e in eintraege:
    if e[1] in anzeigen:
        gefiltert.append(e)
pro_dienst = {}
for zeit, level, dienst, text in gefiltert:
    pro_dienst[dienst] = pro_dienst.get(dienst, 0) + 1

# Bericht
print("Einträge:", len(eintraege), "davon angezeigt:", len(gefiltert))
for zeit, level, dienst, text in gefiltert:
    print(f"{zeit} [{level}] {dienst}: {text}")
for dienst, anzahl in pro_dienst.items():
    print(f"{dienst}: {anzahl}")
assert len(gefiltert) <= len(eintraege)
```

```markdown merksatz
Gut gebaute Skripte haben ihre Einstellungen an einer Stelle. Ändern heißt: dort ändern, nicht in den Daten oder im Bericht nachbessern.
```

## Bericht erweitern {id=bericht-erweitern typ=schreiben}

Für das Ticket will das Team wissen, in welchem Zeitraum die angezeigten Einträge lagen.

**Aufgabe:** Erweitere den Bericht um eine letzte Zeile, noch vor dem `assert`:

```text
Zeitraum: 08:00:04 bis 08:00:19
```

Das ist die Zeit des ersten und des letzten angezeigten Eintrags. Gibt es keinen, erscheint `Zeitraum: keine Einträge`. Alle anderen Zeilen bleiben, wie sie sind.

```python start-einstieg
# Nachtlauf-Log auswerten
log = [
    "08:00:01 INFO login Start",
    "08:00:04 ERROR login Timeout nach 30 s",
    "08:00:09 WARN suche langsam",
    "08:00:12 ERROR suche HTTP 500",
    "08:00:15 INFO export ok",
    "08:00:19 ERROR login Timeout nach 30 s",
    "",
    "08:00:23 DEBUG export Puffer leer",
]
anzeigen = ["ERROR", "WARN"]

# Zerlegen: jede Zeile in Zeit, Level, Dienst und Text
eintraege = []
for zeile in log:
    if zeile == "":
        continue
    zeit, level, dienst, text = zeile.split(" ", 3)
    eintraege.append((zeit, level, dienst, text))

# Filtern und zählen
gefiltert = []
for e in eintraege:
    if e[1] in anzeigen:
        gefiltert.append(e)
pro_dienst = {}
for zeit, level, dienst, text in gefiltert:
    pro_dienst[dienst] = pro_dienst.get(dienst, 0) + 1

# Bericht
print("Einträge:", len(eintraege), "davon angezeigt:", len(gefiltert))
for zeit, level, dienst, text in gefiltert:
    print(f"{zeit} [{level}] {dienst}: {text}")
for dienst, anzahl in pro_dienst.items():
    print(f"{dienst}: {anzahl}")
if len(gefiltert) > ___:
    print("Zeitraum:", gefiltert[0][0], "bis", gefiltert[___][0])
else:
    print("Zeitraum: keine Einträge")
assert len(gefiltert) <= len(eintraege)
```

```python start
# Nachtlauf-Log auswerten
log = [
    "08:00:01 INFO login Start",
    "08:00:04 ERROR login Timeout nach 30 s",
    "08:00:09 WARN suche langsam",
    "08:00:12 ERROR suche HTTP 500",
    "08:00:15 INFO export ok",
    "08:00:19 ERROR login Timeout nach 30 s",
    "",
    "08:00:23 DEBUG export Puffer leer",
]
anzeigen = ["ERROR", "WARN"]

# Zerlegen: jede Zeile in Zeit, Level, Dienst und Text
eintraege = []
for zeile in log:
    if zeile == "":
        continue
    zeit, level, dienst, text = zeile.split(" ", 3)
    eintraege.append((zeit, level, dienst, text))

# Filtern und zählen
gefiltert = []
for e in eintraege:
    if e[1] in anzeigen:
        gefiltert.append(e)
pro_dienst = {}
for zeit, level, dienst, text in gefiltert:
    pro_dienst[dienst] = pro_dienst.get(dienst, 0) + 1

# Bericht
print("Einträge:", len(eintraege), "davon angezeigt:", len(gefiltert))
for zeit, level, dienst, text in gefiltert:
    print(f"{zeit} [{level}] {dienst}: {text}")
for dienst, anzahl in pro_dienst.items():
    print(f"{dienst}: {anzahl}")
# Ergänze: Zeitraum: <erste Zeit> bis <letzte Zeit>, sonst Zeitraum: keine Einträge
assert len(gefiltert) <= len(eintraege)
```

```python start-sicher
# Nachtlauf-Log auswerten
log = [
    "08:00:01 INFO login Start",
    "08:00:04 ERROR login Timeout nach 30 s",
    "08:00:09 WARN suche langsam",
    "08:00:12 ERROR suche HTTP 500",
    "08:00:15 INFO export ok",
    "08:00:19 ERROR login Timeout nach 30 s",
    "",
    "08:00:23 DEBUG export Puffer leer",
]
anzeigen = ["ERROR", "WARN"]

# Zerlegen: jede Zeile in Zeit, Level, Dienst und Text
eintraege = []
for zeile in log:
    if zeile == "":
        continue
    zeit, level, dienst, text = zeile.split(" ", 3)
    eintraege.append((zeit, level, dienst, text))

# Filtern und zählen
gefiltert = []
for e in eintraege:
    if e[1] in anzeigen:
        gefiltert.append(e)
pro_dienst = {}
for zeit, level, dienst, text in gefiltert:
    pro_dienst[dienst] = pro_dienst.get(dienst, 0) + 1

# Bericht: alle Zeilen ausgeben, siehe Aufgabe, zum Schluss das assert
assert len(gefiltert) <= len(eintraege)
```

```text tipp
`gefiltert[0]` ist der erste angezeigte Eintrag, `gefiltert[-1]` der letzte. Die Zeit steht in jedem Tupel an Position 0.
```

```text tipp
Bei einer leeren Liste gibt es kein `gefiltert[0]`: Prüf vorher mit `if len(gefiltert) > 0:`, sonst bricht das Skript ab.
```

```python check
zeilen = zeilen_von(ausgabe)
for soll in ['Einträge: 7 davon angezeigt: 4', '08:00:04 [ERROR] login: Timeout nach 30 s', '08:00:09 [WARN] suche: langsam', '08:00:12 [ERROR] suche: HTTP 500', '08:00:19 [ERROR] login: Timeout nach 30 s', 'login: 2', 'suche: 2']:
    pruefe(soll in zeilen, f"Die Zeile {soll} fehlt noch oder ist anders geschrieben.")
pruefe(zeilen[-1:] == ["Zeitraum: 08:00:04 bis 08:00:19"], f"Die letzte Zeile soll Zeitraum: 08:00:04 bis 08:00:19 sein, nicht {zeilen[-1:]}.")
leer = zeilen_von(nochmal(anzeigen=["FATAL"]).ausgabe)
pruefe(leer[-1:] == ["Zeitraum: keine Einträge"], "Gibt es keine angezeigten Einträge, soll Zeitraum: keine Einträge erscheinen.")
fall = zeilen_von(nochmal(log=["07:00:00 INFO a x", "07:10:00 ERROR b y", "07:20:00 WARN c z", "07:30:00 INFO d w"]).ausgabe)
pruefe(fall[-1:] == ["Zeitraum: 07:10:00 bis 07:20:00"], "Mit anderen Logzeilen passt der Zeitraum nicht. Nimmst du die angezeigten Einträge, nicht alle?")
```

```python loesung
# Nachtlauf-Log auswerten
log = [
    "08:00:01 INFO login Start",
    "08:00:04 ERROR login Timeout nach 30 s",
    "08:00:09 WARN suche langsam",
    "08:00:12 ERROR suche HTTP 500",
    "08:00:15 INFO export ok",
    "08:00:19 ERROR login Timeout nach 30 s",
    "",
    "08:00:23 DEBUG export Puffer leer",
]
anzeigen = ["ERROR", "WARN"]

# Zerlegen: jede Zeile in Zeit, Level, Dienst und Text
eintraege = []
for zeile in log:
    if zeile == "":
        continue
    zeit, level, dienst, text = zeile.split(" ", 3)
    eintraege.append((zeit, level, dienst, text))

# Filtern und zählen
gefiltert = []
for e in eintraege:
    if e[1] in anzeigen:
        gefiltert.append(e)
pro_dienst = {}
for zeit, level, dienst, text in gefiltert:
    pro_dienst[dienst] = pro_dienst.get(dienst, 0) + 1

# Bericht
print("Einträge:", len(eintraege), "davon angezeigt:", len(gefiltert))
for zeit, level, dienst, text in gefiltert:
    print(f"{zeit} [{level}] {dienst}: {text}")
for dienst, anzahl in pro_dienst.items():
    print(f"{dienst}: {anzahl}")
if len(gefiltert) > 0:
    print("Zeitraum:", gefiltert[0][0], "bis", gefiltert[-1][0])
else:
    print("Zeitraum: keine Einträge")
assert len(gefiltert) <= len(eintraege)
```

```python falsch
# Nachtlauf-Log auswerten
log = [
    "08:00:01 INFO login Start",
    "08:00:04 ERROR login Timeout nach 30 s",
    "08:00:09 WARN suche langsam",
    "08:00:12 ERROR suche HTTP 500",
    "08:00:15 INFO export ok",
    "08:00:19 ERROR login Timeout nach 30 s",
    "",
    "08:00:23 DEBUG export Puffer leer",
]
anzeigen = ["ERROR", "WARN"]

# Zerlegen: jede Zeile in Zeit, Level, Dienst und Text
eintraege = []
for zeile in log:
    if zeile == "":
        continue
    zeit, level, dienst, text = zeile.split(" ", 3)
    eintraege.append((zeit, level, dienst, text))

# Filtern und zählen
gefiltert = []
for e in eintraege:
    if e[1] in anzeigen:
        gefiltert.append(e)
pro_dienst = {}
for zeit, level, dienst, text in gefiltert:
    pro_dienst[dienst] = pro_dienst.get(dienst, 0) + 1

# Bericht
print("Einträge:", len(eintraege), "davon angezeigt:", len(gefiltert))
for zeit, level, dienst, text in gefiltert:
    print(f"{zeit} [{level}] {dienst}: {text}")
for dienst, anzahl in pro_dienst.items():
    print(f"{dienst}: {anzahl}")
if len(eintraege) > 0:
    print("Zeitraum:", eintraege[0][0], "bis", eintraege[-1][0])
else:
    print("Zeitraum: keine Einträge")
assert len(gefiltert) <= len(eintraege)
```

```python falsch
# Nachtlauf-Log auswerten
log = [
    "08:00:01 INFO login Start",
    "08:00:04 ERROR login Timeout nach 30 s",
    "08:00:09 WARN suche langsam",
    "08:00:12 ERROR suche HTTP 500",
    "08:00:15 INFO export ok",
    "08:00:19 ERROR login Timeout nach 30 s",
    "",
    "08:00:23 DEBUG export Puffer leer",
]
anzeigen = ["ERROR", "WARN"]

# Zerlegen: jede Zeile in Zeit, Level, Dienst und Text
eintraege = []
for zeile in log:
    if zeile == "":
        continue
    zeit, level, dienst, text = zeile.split(" ", 3)
    eintraege.append((zeit, level, dienst, text))

# Filtern und zählen
gefiltert = []
for e in eintraege:
    if e[1] in anzeigen:
        gefiltert.append(e)
pro_dienst = {}
for zeit, level, dienst, text in gefiltert:
    pro_dienst[dienst] = pro_dienst.get(dienst, 0) + 1

# Bericht
print("Einträge:", len(eintraege), "davon angezeigt:", len(gefiltert))
for zeit, level, dienst, text in gefiltert:
    print(f"{zeit} [{level}] {dienst}: {text}")
for dienst, anzahl in pro_dienst.items():
    print(f"{dienst}: {anzahl}")
print("Zeitraum:", gefiltert[0][0], "bis", gefiltert[-1][0])
assert len(gefiltert) <= len(eintraege)
```

```python falsch
# Nachtlauf-Log auswerten
log = [
    "08:00:01 INFO login Start",
    "08:00:04 ERROR login Timeout nach 30 s",
    "08:00:09 WARN suche langsam",
    "08:00:12 ERROR suche HTTP 500",
    "08:00:15 INFO export ok",
    "08:00:19 ERROR login Timeout nach 30 s",
    "",
    "08:00:23 DEBUG export Puffer leer",
]
anzeigen = ["ERROR", "WARN"]

# Zerlegen: jede Zeile in Zeit, Level, Dienst und Text
eintraege = []
for zeile in log:
    if zeile == "":
        continue
    zeit, level, dienst, text = zeile.split(" ", 3)
    eintraege.append((zeit, level, dienst, text))

# Filtern und zählen
gefiltert = []
for e in eintraege:
    if e[1] in anzeigen:
        gefiltert.append(e)
pro_dienst = {}
for zeit, level, dienst, text in gefiltert:
    pro_dienst[dienst] = pro_dienst.get(dienst, 0) + 1

# Bericht
print("Einträge:", len(eintraege), "davon angezeigt:", len(gefiltert))
for zeit, level, dienst, text in gefiltert:
    print(f"{zeit} [{level}] {dienst}: {text}")
for dienst, anzahl in pro_dienst.items():
    print(f"{dienst}: {anzahl}")
print("Zeitraum: 08:00:04 bis 08:00:19")
assert len(gefiltert) <= len(eintraege)
```

```python richtig
# Nachtlauf-Log auswerten
log = [
    "08:00:01 INFO login Start",
    "08:00:04 ERROR login Timeout nach 30 s",
    "08:00:09 WARN suche langsam",
    "08:00:12 ERROR suche HTTP 500",
    "08:00:15 INFO export ok",
    "08:00:19 ERROR login Timeout nach 30 s",
    "",
    "08:00:23 DEBUG export Puffer leer",
]
anzeigen = ["ERROR", "WARN"]

# Zerlegen: jede Zeile in Zeit, Level, Dienst und Text
eintraege = []
for zeile in log:
    if zeile == "":
        continue
    zeit, level, dienst, text = zeile.split(" ", 3)
    eintraege.append((zeit, level, dienst, text))

# Filtern und zählen
gefiltert = []
for e in eintraege:
    if e[1] in anzeigen:
        gefiltert.append(e)
pro_dienst = {}
for zeit, level, dienst, text in gefiltert:
    pro_dienst[dienst] = pro_dienst.get(dienst, 0) + 1

# Bericht
print("Einträge:", len(eintraege), "davon angezeigt:", len(gefiltert))
for zeit, level, dienst, text in gefiltert:
    print(f"{zeit} [{level}] {dienst}: {text}")
for dienst, anzahl in pro_dienst.items():
    print(f"{dienst}: {anzahl}")
if gefiltert:
    print(f"Zeitraum: {gefiltert[0][0]} bis {gefiltert[-1][0]}")
else:
    print("Zeitraum: keine Einträge")
assert len(gefiltert) <= len(eintraege)
```

```markdown merksatz
Erweitern heißt: neue Zeilen an der passenden Stelle, die bisherige Ausgabe bleibt. Bevor du auf `[0]` zugreifst, stell sicher, dass die Liste nicht leer ist.
```

## Herausforderung: Fehlerquote pro Dienst {id=herausforderung-fehlerquote typ=schreiben niveau=sicher}

Zwei Fehler sind bei einem Dienst mit 100 Einträgen harmlos, bei einem mit 3 Einträgen nicht. Das Team will deshalb die Fehlerquote sehen.

**Aufgabe:** Erweitere den Bericht vor dem `assert` um eine Zeile pro Dienst, in der Reihenfolge, in der die Dienste in `eintraege` zuerst vorkommen:

```text
Quote login: 66 %
Quote suche: 50 %
Quote export: 0 %
```

Die Quote ist der Anteil der `ERROR`-Einträge an **allen** Einträgen des Dienstes, ganzzahlig in Prozent: Rest abschneiden. Sie hängt nicht von `anzeigen` ab.

```python start
# Nachtlauf-Log auswerten
log = [
    "08:00:01 INFO login Start",
    "08:00:04 ERROR login Timeout nach 30 s",
    "08:00:09 WARN suche langsam",
    "08:00:12 ERROR suche HTTP 500",
    "08:00:15 INFO export ok",
    "08:00:19 ERROR login Timeout nach 30 s",
    "",
    "08:00:23 DEBUG export Puffer leer",
]
anzeigen = ["ERROR", "WARN"]

# Zerlegen: jede Zeile in Zeit, Level, Dienst und Text
eintraege = []
for zeile in log:
    if zeile == "":
        continue
    zeit, level, dienst, text = zeile.split(" ", 3)
    eintraege.append((zeit, level, dienst, text))

# Filtern und zählen
gefiltert = []
for e in eintraege:
    if e[1] in anzeigen:
        gefiltert.append(e)
pro_dienst = {}
for zeit, level, dienst, text in gefiltert:
    pro_dienst[dienst] = pro_dienst.get(dienst, 0) + 1

# Bericht
print("Einträge:", len(eintraege), "davon angezeigt:", len(gefiltert))
for zeit, level, dienst, text in gefiltert:
    print(f"{zeit} [{level}] {dienst}: {text}")
for dienst, anzahl in pro_dienst.items():
    print(f"{dienst}: {anzahl}")
# Ergänze: Quote <dienst>: <n> %
assert len(gefiltert) <= len(eintraege)
```

```text tipp
Zwei Zähler pro Dienst: alle Einträge und die ERROR-Einträge. Beide sammelst du in einer Schleife über `eintraege`, nicht über `gefiltert`.
```

```text tipp
Prozent ganzzahlig: `fehler * 100 // gesamt`. Erst malnehmen, dann teilen, sonst kommt bei 2 von 3 schon vorher 0 heraus. Dienste ohne Fehler haben im Fehlerzähler keinen Eintrag: `.get(dienst, 0)`.
```

```python check
zeilen = zeilen_von(ausgabe)
for soll in ['Einträge: 7 davon angezeigt: 4', '08:00:04 [ERROR] login: Timeout nach 30 s', '08:00:09 [WARN] suche: langsam', '08:00:12 [ERROR] suche: HTTP 500', '08:00:19 [ERROR] login: Timeout nach 30 s', 'login: 2', 'suche: 2']:
    pruefe(soll in zeilen, f"Die Zeile {soll} fehlt noch oder ist anders geschrieben.")
pruefe(zeilen[-3:] == ["Quote login: 66 %", "Quote suche: 50 %", "Quote export: 0 %"], f"Die letzten drei Zeilen passen noch nicht: {zeilen[-3:]}")
fall = zeilen_von(nochmal(anzeigen=["DEBUG"], log=["1 ERROR a x", "2 INFO a y", "3 ERROR b z", "4 ERROR a w"]).ausgabe)
pruefe(fall[-2:] == ["Quote a: 66 %", "Quote b: 100 %"], f"Mit anderen Daten passt es nicht: {fall[-2:]}. Die Quote zählt alle Einträge, unabhängig von anzeigen.")
```

```python loesung
# Nachtlauf-Log auswerten
log = [
    "08:00:01 INFO login Start",
    "08:00:04 ERROR login Timeout nach 30 s",
    "08:00:09 WARN suche langsam",
    "08:00:12 ERROR suche HTTP 500",
    "08:00:15 INFO export ok",
    "08:00:19 ERROR login Timeout nach 30 s",
    "",
    "08:00:23 DEBUG export Puffer leer",
]
anzeigen = ["ERROR", "WARN"]

# Zerlegen: jede Zeile in Zeit, Level, Dienst und Text
eintraege = []
for zeile in log:
    if zeile == "":
        continue
    zeit, level, dienst, text = zeile.split(" ", 3)
    eintraege.append((zeit, level, dienst, text))

# Filtern und zählen
gefiltert = []
for e in eintraege:
    if e[1] in anzeigen:
        gefiltert.append(e)
pro_dienst = {}
for zeit, level, dienst, text in gefiltert:
    pro_dienst[dienst] = pro_dienst.get(dienst, 0) + 1

# Bericht
print("Einträge:", len(eintraege), "davon angezeigt:", len(gefiltert))
for zeit, level, dienst, text in gefiltert:
    print(f"{zeit} [{level}] {dienst}: {text}")
for dienst, anzahl in pro_dienst.items():
    print(f"{dienst}: {anzahl}")
gesamt = {}
fehler = {}
for zeit, level, dienst, text in eintraege:
    gesamt[dienst] = gesamt.get(dienst, 0) + 1
    if level == "ERROR":
        fehler[dienst] = fehler.get(dienst, 0) + 1
for dienst, anzahl in gesamt.items():
    print(f"Quote {dienst}: {fehler.get(dienst, 0) * 100 // anzahl} %")
assert len(gefiltert) <= len(eintraege)
```

```python falsch
# Nachtlauf-Log auswerten
log = [
    "08:00:01 INFO login Start",
    "08:00:04 ERROR login Timeout nach 30 s",
    "08:00:09 WARN suche langsam",
    "08:00:12 ERROR suche HTTP 500",
    "08:00:15 INFO export ok",
    "08:00:19 ERROR login Timeout nach 30 s",
    "",
    "08:00:23 DEBUG export Puffer leer",
]
anzeigen = ["ERROR", "WARN"]

# Zerlegen: jede Zeile in Zeit, Level, Dienst und Text
eintraege = []
for zeile in log:
    if zeile == "":
        continue
    zeit, level, dienst, text = zeile.split(" ", 3)
    eintraege.append((zeit, level, dienst, text))

# Filtern und zählen
gefiltert = []
for e in eintraege:
    if e[1] in anzeigen:
        gefiltert.append(e)
pro_dienst = {}
for zeit, level, dienst, text in gefiltert:
    pro_dienst[dienst] = pro_dienst.get(dienst, 0) + 1

# Bericht
print("Einträge:", len(eintraege), "davon angezeigt:", len(gefiltert))
for zeit, level, dienst, text in gefiltert:
    print(f"{zeit} [{level}] {dienst}: {text}")
for dienst, anzahl in pro_dienst.items():
    print(f"{dienst}: {anzahl}")
gesamt = {}
fehler = {}
for zeit, level, dienst, text in gefiltert:
    gesamt[dienst] = gesamt.get(dienst, 0) + 1
    if level == "ERROR":
        fehler[dienst] = fehler.get(dienst, 0) + 1
for dienst, anzahl in gesamt.items():
    print(f"Quote {dienst}: {fehler.get(dienst, 0) * 100 // anzahl} %")
assert len(gefiltert) <= len(eintraege)
```

```python falsch
# Nachtlauf-Log auswerten
log = [
    "08:00:01 INFO login Start",
    "08:00:04 ERROR login Timeout nach 30 s",
    "08:00:09 WARN suche langsam",
    "08:00:12 ERROR suche HTTP 500",
    "08:00:15 INFO export ok",
    "08:00:19 ERROR login Timeout nach 30 s",
    "",
    "08:00:23 DEBUG export Puffer leer",
]
anzeigen = ["ERROR", "WARN"]

# Zerlegen: jede Zeile in Zeit, Level, Dienst und Text
eintraege = []
for zeile in log:
    if zeile == "":
        continue
    zeit, level, dienst, text = zeile.split(" ", 3)
    eintraege.append((zeit, level, dienst, text))

# Filtern und zählen
gefiltert = []
for e in eintraege:
    if e[1] in anzeigen:
        gefiltert.append(e)
pro_dienst = {}
for zeit, level, dienst, text in gefiltert:
    pro_dienst[dienst] = pro_dienst.get(dienst, 0) + 1

# Bericht
print("Einträge:", len(eintraege), "davon angezeigt:", len(gefiltert))
for zeit, level, dienst, text in gefiltert:
    print(f"{zeit} [{level}] {dienst}: {text}")
for dienst, anzahl in pro_dienst.items():
    print(f"{dienst}: {anzahl}")
gesamt = {}
fehler = {}
for zeit, level, dienst, text in eintraege:
    gesamt[dienst] = gesamt.get(dienst, 0) + 1
    if level == "ERROR":
        fehler[dienst] = fehler.get(dienst, 0) + 1
for dienst, anzahl in gesamt.items():
    print(f"Quote {dienst}: {fehler.get(dienst, 0) // anzahl * 100} %")
assert len(gefiltert) <= len(eintraege)
```

```python falsch
# Nachtlauf-Log auswerten
log = [
    "08:00:01 INFO login Start",
    "08:00:04 ERROR login Timeout nach 30 s",
    "08:00:09 WARN suche langsam",
    "08:00:12 ERROR suche HTTP 500",
    "08:00:15 INFO export ok",
    "08:00:19 ERROR login Timeout nach 30 s",
    "",
    "08:00:23 DEBUG export Puffer leer",
]
anzeigen = ["ERROR", "WARN"]

# Zerlegen: jede Zeile in Zeit, Level, Dienst und Text
eintraege = []
for zeile in log:
    if zeile == "":
        continue
    zeit, level, dienst, text = zeile.split(" ", 3)
    eintraege.append((zeit, level, dienst, text))

# Filtern und zählen
gefiltert = []
for e in eintraege:
    if e[1] in anzeigen:
        gefiltert.append(e)
pro_dienst = {}
for zeit, level, dienst, text in gefiltert:
    pro_dienst[dienst] = pro_dienst.get(dienst, 0) + 1

# Bericht
print("Einträge:", len(eintraege), "davon angezeigt:", len(gefiltert))
for zeit, level, dienst, text in gefiltert:
    print(f"{zeit} [{level}] {dienst}: {text}")
for dienst, anzahl in pro_dienst.items():
    print(f"{dienst}: {anzahl}")
gesamt = {}
fehler = {}
for zeit, level, dienst, text in eintraege:
    gesamt[dienst] = gesamt.get(dienst, 0) + 1
    if level == "ERROR":
        fehler[dienst] = fehler.get(dienst, 0) + 1
for dienst, anzahl in gesamt.items():
    if dienst in fehler:
        print(f"Quote {dienst}: {fehler[dienst] * 100 // anzahl} %")
assert len(gefiltert) <= len(eintraege)
```

```python richtig
# Nachtlauf-Log auswerten
log = [
    "08:00:01 INFO login Start",
    "08:00:04 ERROR login Timeout nach 30 s",
    "08:00:09 WARN suche langsam",
    "08:00:12 ERROR suche HTTP 500",
    "08:00:15 INFO export ok",
    "08:00:19 ERROR login Timeout nach 30 s",
    "",
    "08:00:23 DEBUG export Puffer leer",
]
anzeigen = ["ERROR", "WARN"]

# Zerlegen: jede Zeile in Zeit, Level, Dienst und Text
eintraege = []
for zeile in log:
    if zeile == "":
        continue
    zeit, level, dienst, text = zeile.split(" ", 3)
    eintraege.append((zeit, level, dienst, text))

# Filtern und zählen
gefiltert = []
for e in eintraege:
    if e[1] in anzeigen:
        gefiltert.append(e)
pro_dienst = {}
for zeit, level, dienst, text in gefiltert:
    pro_dienst[dienst] = pro_dienst.get(dienst, 0) + 1

# Bericht
print("Einträge:", len(eintraege), "davon angezeigt:", len(gefiltert))
for zeit, level, dienst, text in gefiltert:
    print(f"{zeit} [{level}] {dienst}: {text}")
for dienst, anzahl in pro_dienst.items():
    print(f"{dienst}: {anzahl}")
dienste = []
for e in eintraege:
    if e[2] not in dienste:
        dienste.append(e[2])
for d in dienste:
    alle = []
    for e in eintraege:
        if e[2] == d:
            alle.append(e)
    rot = []
    for e in alle:
        if e[1] == "ERROR":
            rot.append(e)
    print(f"Quote {d}: {len(rot) * 100 // len(alle)} %")
assert len(gefiltert) <= len(eintraege)
```

```markdown merksatz
Zwei Zähler im selben Durchlauf sind ein häufiges Muster: alles zählen und das Auffällige zählen. Die Quote rechnest du erst danach aus.
```

## Wofür in Robot Framework? {id=wofuer-in-robot-framework typ=robot}

Robot Framework schreibt sein eigenes Log mit denselben Leveln: `TRACE`, `DEBUG`, `INFO`, `WARN` und `ERROR`. Mit `Log` legst du das Level einer Meldung fest:

```robot
*** Test Cases ***
Nachtlauf prüfen
    Log    Starte Prüfung    level=INFO
    Log    Antwort langsam: 2400 ms    level=WARN
```

Welche Level im Testprotokoll landen, steuerst du beim Start mit `--loglevel`, genau wie `anzeigen` im Skript: `robot --loglevel DEBUG tests/` zeigt mehr, `--loglevel WARN` weniger. `WARN`- und `ERROR`-Meldungen stehen zusätzlich oben im Protokoll, damit niemand sie übersieht.

## Wiederholung {typ=karten}

```python karte
teile = "a b c d e".split(" ", 2)
print(teile)
```

```python karte
eintraege = [("x", "ERROR"), ("y", "INFO"), ("z", "ERROR")]
auswahl = []
for e in eintraege:
    if e[1] == "ERROR":
        auswahl.append(e[0])
print(auswahl)
```
