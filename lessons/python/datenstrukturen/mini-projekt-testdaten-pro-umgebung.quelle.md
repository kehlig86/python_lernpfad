---
titel: "Mini-Projekt: Testdaten pro Umgebung"
art: projekt
dauer_min: 30
version: 2
fuehrt_ein: []
ziele:
  - Ein fremdes Skript mit verschachtelten Testdaten lesen und seine Ausgabe vorhersagen
  - Einen KeyError deuten, bei dem eine Ebene der Testdaten vergessen wurde
  - Testdaten ergänzen und den Bericht erweitern, ohne andere Umgebungen zu verändern
---

## Ein fremdes Skript übernehmen {id=fremdes-skript-uebernehmen typ=info niveau=einstieg}

Die Kollegin, die die Testdaten für den Nachtlauf pflegt, wechselt ins andere Team. Ab heute kümmerst du dich um ihr Skript. So gehst du an verschachtelte Daten heran:

1. **Klammern lesen.** `{ }` ist ein Dictionary, `[ ]` eine Liste.
2. **Ebenen verfolgen.** Von außen nach innen: erst die Umgebung, dann das Feld.
3. **Erst vorhersagen, dann ändern.** Sag vorher, was herauskommt, und prüfe es dann.

Die einzelnen Bausteine kennst du aus den bisherigen Python-Lektionen. Neu ist, dass alles in einem Skript zusammenkommt. Nimm dir Zeit dafür, das ist normal.

## Das Skript lesen {id=das-skript-lesen typ=info}

Das Skript hat vier Abschnitte: Testdaten, Auswahl, Ableiten, Bericht.

```python
# Testdaten pro Umgebung
umgebungen = {
    "DEV": {"host": "dev.example.com", "port": 8080},
    "INT": {"host": "int.example.com", "port": 8443},
    "QA": {"host": "qa.example.com", "port": 9443},
}
benutzer = {
    "DEV": {"aktiv": ["ben", "anna"], "gesperrt": []},
    "INT": {"aktiv": ["dora", "anna", "cem"], "gesperrt": ["ben"]},
    "QA": {"aktiv": ["qa-bot"], "gesperrt": []},
}
timeouts = {"QA": 10}

# Auswahl: Umgebung für den Testlauf
ziel_text = " int "
ziel = ziel_text.strip().upper()
daten = umgebungen[ziel]

# Ableiten: was der Testlauf braucht
url = f"https://{daten['host']}:{daten['port']}"
timeout = timeouts.get(ziel, 5)
konten = benutzer[ziel]
nutzbar = sorted(konten["aktiv"])
login = nutzbar[0]
reserve = nutzbar[1:]

# Bericht
print(f"Umgebung: {ziel} ({len(umgebungen)} bekannt)")
print(f"Adresse: {url}")
print(f"Timeout: {timeout} s")
print(f"Benutzer: {len(nutzbar)} nutzbar, {len(konten['gesperrt'])} gesperrt")
print(f"Login: {login}, Reserve: {reserve}")
```

Die Testdaten stehen in Tabellen, die alle nach Umgebung geordnet sind: `umgebungen` mit Host und Port, `benutzer` mit den aktiven und den gesperrten Testkonten, `timeouts` mit Ausnahmen vom Standard-Timeout. `konten` ist das innere Dictionary der gewählten Umgebung.

```markdown hintergrund
`timeouts.get(ziel, 5)` liefert den Timeout der Umgebung, wenn sie einen hat, sonst 5. So braucht nur QA einen Eintrag, alle anderen nehmen den Standardwert.

Im f-String stehen die Schlüssel in einfachen Anführungszeichen: `{daten['host']}`. Doppelte stoßen in älteren Python-Versionen mit den Anführungszeichen des f-Strings zusammen.
```

## Was gibt das Skript aus? {id=was-gibt-das-skript-aus typ=vorhersage}

Sag die fünf Zeilen des Berichts voraus. Geh dafür jede Variable vom Anfang bis zum Bericht durch. Listen schreibst du so, wie `print()` sie zeigt.

```python code name=skript
# Testdaten pro Umgebung
umgebungen = {
    "DEV": {"host": "dev.example.com", "port": 8080},
    "INT": {"host": "int.example.com", "port": 8443},
    "QA": {"host": "qa.example.com", "port": 9443},
}
benutzer = {
    "DEV": {"aktiv": ["ben", "anna"], "gesperrt": []},
    "INT": {"aktiv": ["dora", "anna", "cem"], "gesperrt": ["ben"]},
    "QA": {"aktiv": ["qa-bot"], "gesperrt": []},
}
timeouts = {"QA": 10}

# Auswahl: Umgebung für den Testlauf
ziel_text = " int "
ziel = ziel_text.strip().upper()
daten = umgebungen[ziel]

# Ableiten: was der Testlauf braucht
url = f"https://{daten['host']}:{daten['port']}"
timeout = timeouts.get(ziel, 5)
konten = benutzer[ziel]
nutzbar = sorted(konten["aktiv"])
login = nutzbar[0]
reserve = nutzbar[1:]

# Bericht
print(f"Umgebung: {ziel} ({len(umgebungen)} bekannt)")
print(f"Adresse: {url}")
print(f"Timeout: {timeout} s")
print(f"Benutzer: {len(nutzbar)} nutzbar, {len(konten['gesperrt'])} gesperrt")
print(f"Login: {login}, Reserve: {reserve}")
```

```text denkfehler
Umgebung: INT (3 bekannt)
Adresse: https://int.example.com:8443
Timeout: 5 s
Benutzer: 3 nutzbar, 1 gesperrt
Login: dora, Reserve: ['anna', 'cem']
---
`sorted()` macht aus der Liste eine sortierte: `['anna', 'cem', 'dora']`. Der erste Eintrag ist danach `anna`.
```

```text denkfehler
Umgebung: INT (3 bekannt)
Adresse: https://int.example.com:8443
Timeout: 10 s
Benutzer: 3 nutzbar, 1 gesperrt
Login: anna, Reserve: ['cem', 'dora']
---
Nur QA hat einen eigenen Timeout. INT steht nicht in `timeouts`, darum liefert `.get()` den Standardwert 5.
```

```text tipp
Fang bei `ziel` an: Was machen `.strip()` und `.upper()` aus `" int "`? Damit wählst du die Daten aus allen Dictionaries.
```

```text tipp
`.get(ziel, 5)` liefert 5, wenn `ziel` fehlt. `konten` ist `benutzer["INT"]`, also das innere Dictionary mit `aktiv` und `gesperrt`.
```

```markdown erklaerung
`ziel` ist nach dem Aufbereiten `INT`, `umgebungen` hat drei Einträge. INT hat keinen eigenen Timeout, also gilt 5. `sorted()` macht aus den drei aktiven Konten die Liste `['anna', 'cem', 'dora']`. `anna` loggt sich ein, `[1:]` sind die übrigen.
```

## Ebenen verfolgen {id=ebenen-verfolgen typ=vorhersage niveau=einstieg}

Ein Ausschnitt mit zwei Umgebungen. Was gibt er aus?

```python code
umgebungen = {
    "DEV": {"host": "dev.example.com", "port": 8080},
    "QA": {"host": "qa.example.com", "port": 9443},
}
benutzer = {"DEV": ["anna", "ben"], "QA": ["qa-bot"]}
qa = umgebungen["QA"]
print(qa["port"])
print(benutzer["DEV"][-1], len(benutzer["QA"]))
print(len(umgebungen), len(qa))
```

```text denkfehler
9443
anna 1
2 2
---
`[-1]` ist der letzte Eintrag der Liste von DEV, also ben.
```

```text denkfehler
9443
ben 1
4 2
---
`len(umgebungen)` zählt nur die äußere Ebene: DEV und QA, also 2.
```

```text tipp
`qa` ist das innere Dictionary von QA. Arbeite mit ihm weiter, nicht mit `umgebungen`.
```

```text tipp
`len()` zählt immer nur die Ebene, auf die du es anwendest. `[-1]` ist der letzte Eintrag einer Liste.
```

```markdown erklaerung
`qa` ist das innere Dictionary von QA, sein Port 9443. Der letzte Benutzer von DEV ist ben, QA hat einen. Außen stehen zwei Umgebungen, QA hat zwei Felder.
```

## Fehler finden: Abbruch beim Login {id=fehler-finden-abbruch-login typ=bug}

Die Kollegin hat vor dem Wechsel noch „vereinfacht“. Seitdem bricht das Skript mit `KeyError: 'aktiv'` ab.

**Aufgabe:** Python findet den Schlüssel `aktiv` nicht. Schau dir `benutzer` an: Auf welcher Ebene steht er? Repariere die Zeile.

```python start aus=skript
  konten = benutzer[ziel]
- nutzbar = sorted(konten["aktiv"])
+ nutzbar = sorted(benutzer["aktiv"])
  login = nutzbar[0]
```

```text tipp
`benutzer` hat außen nur die Schlüssel `DEV`, `INT` und `QA`. `aktiv` steht eine Ebene weiter innen.
```

```text tipp
`konten` ist schon das innere Dictionary der gewählten Umgebung: `nutzbar = sorted(konten["aktiv"])`.
```

```python check
zeilen = ausgabe.splitlines()
for soll in ["Benutzer: 3 nutzbar, 1 gesperrt", "Login: anna, Reserve: ['cem', 'dora']"]:
    pruefe(soll in zeilen, f"Die Zeile {soll} fehlt noch.")
fall = nochmal(ziel_text="dev")
pruefe("Login: anna, Reserve: ['ben']" in fall.ausgabe.splitlines(), "Mit ziel_text = \"dev\" soll Login: anna, Reserve: ['ben'] erscheinen. Nimm die gewählte Umgebung, nicht fest INT.")
```

```python loesung aus=start
  konten = benutzer[ziel]
- nutzbar = sorted(benutzer["aktiv"])
+ nutzbar = sorted(konten["aktiv"])
  login = nutzbar[0]
```

```python falsch aus=start
  konten = benutzer[ziel]
- nutzbar = sorted(benutzer["aktiv"])
+ nutzbar = sorted(benutzer["INT"]["aktiv"])
  login = nutzbar[0]
```

```python falsch aus=start
  konten = benutzer[ziel]
- nutzbar = sorted(benutzer["aktiv"])
+ nutzbar = konten["aktiv"]
  login = nutzbar[0]
```

```python falsch aus=start
  konten = benutzer[ziel]
- nutzbar = sorted(benutzer["aktiv"])
+ nutzbar = sorted(benutzer[ziel])
  login = nutzbar[0]
```

```python richtig aus=start
  konten = benutzer[ziel]
- nutzbar = sorted(benutzer["aktiv"])
+ nutzbar = sorted(benutzer[ziel]["aktiv"])
  login = nutzbar[0]
```

```markdown merksatz
Ein `KeyError` nennt den Schlüssel, den es auf dieser Ebene nicht gibt. Oft fehlt eine Ebene davor: erst die Umgebung, dann das Feld.
```

## Neue Benutzerin, neue Sperre {id=neue-benutzerin-neue-sperre typ=aendern}

Für INT gibt es ab heute die Testbenutzerin `emma`. Das Konto `cem` wurde gesperrt.

**Aufgabe:** Ändere nur die Testdaten oben. Danach zeigt der Bericht `Benutzer: 3 nutzbar, 2 gesperrt` und `Login: anna, Reserve: ['dora', 'emma']`.

```python start aus=skript
```

```text tipp
Beides steht in der Zeile von INT: `emma` kommt in die Liste `aktiv`, `cem` wandert von `aktiv` nach `gesperrt`. Der Rest rechnet mit.
```

```python check
zeilen = ausgabe.splitlines()
pruefe("Benutzer: 3 nutzbar, 2 gesperrt" in zeilen, "Die Zeile Benutzer: 3 nutzbar, 2 gesperrt fehlt noch.")
pruefe("Login: anna, Reserve: ['dora', 'emma']" in zeilen, "Die Zeile Login: anna, Reserve: ['dora', 'emma'] fehlt noch.")
pruefe("emma" in benutzer["INT"]["aktiv"] and "cem" in benutzer["INT"]["gesperrt"], "Ändere die Testdaten oben: emma in die Liste aktiv von INT, cem in die Liste gesperrt. Nicht den Bericht nachbessern.")
pruefe(len(benutzer["DEV"]["aktiv"]) == 2 and len(benutzer["QA"]["aktiv"]) == 1, "DEV und QA bleiben, wie sie sind. emma ist nur für INT neu.")
```

```python loesung aus=start
      "DEV": {"aktiv": ["ben", "anna"], "gesperrt": []},
-     "INT": {"aktiv": ["dora", "anna", "cem"], "gesperrt": ["ben"]},
+     "INT": {"aktiv": ["dora", "anna", "emma"], "gesperrt": ["ben", "cem"]},
      "QA": {"aktiv": ["qa-bot"], "gesperrt": []},
```

```python falsch aus=start
      "DEV": {"aktiv": ["ben", "anna"], "gesperrt": []},
-     "INT": {"aktiv": ["dora", "anna", "cem"], "gesperrt": ["ben"]},
+     "INT": {"aktiv": ["dora", "anna", "emma"], "gesperrt": ["ben"]},
      "QA": {"aktiv": ["qa-bot"], "gesperrt": []},
```

```python falsch aus=start
  print(f"Timeout: {timeout} s")
- print(f"Benutzer: {len(nutzbar)} nutzbar, {len(konten['gesperrt'])} gesperrt")
- print(f"Login: {login}, Reserve: {reserve}")
+ print("Benutzer: 3 nutzbar, 2 gesperrt")
+ print("Login: anna, Reserve: ['dora', 'emma']")
```

```python falsch aus=start
  benutzer = {
-     "DEV": {"aktiv": ["ben", "anna"], "gesperrt": []},
-     "INT": {"aktiv": ["dora", "anna", "cem"], "gesperrt": ["ben"]},
+     "DEV": {"aktiv": ["ben", "anna", "emma"], "gesperrt": []},
+     "INT": {"aktiv": ["dora", "anna"], "gesperrt": ["ben", "cem"]},
      "QA": {"aktiv": ["qa-bot"], "gesperrt": []},
```

```python richtig aus=start
      "DEV": {"aktiv": ["ben", "anna"], "gesperrt": []},
-     "INT": {"aktiv": ["dora", "anna", "cem"], "gesperrt": ["ben"]},
+     "INT": {"aktiv": ["emma", "dora", "anna"], "gesperrt": ["cem", "ben"]},
      "QA": {"aktiv": ["qa-bot"], "gesperrt": []},
```

```markdown merksatz
Testdaten stehen an einer Stelle: neue Benutzer und neue Sperren oben eintragen, der Rest rechnet mit. Weil `sorted()` sortiert, ist egal, an welcher Stelle du einträgst.
```

## Bericht erweitern {id=bericht-erweitern typ=schreiben}

Das Team will im Bericht sehen, welche Konten der gewählten Umgebung gesperrt sind.

**Aufgabe:** Erweitere das Skript. Der Bericht soll danach so aussehen:

```ausgabe
Umgebung: INT (3 bekannt)
Adresse: https://int.example.com:8443
Timeout: 5 s
Benutzer: 3 nutzbar, 1 gesperrt
Login: anna, Reserve: ['cem', 'dora']
Gesperrt: ['ben']
```

```python start-einstieg aus=skript
  reserve = nutzbar[1:]
+ gesperrt = konten[___]

@@
  print(f"Login: {login}, Reserve: {reserve}")
+ print(f"Gesperrt: {___}")
```

```python start aus=skript
  print(f"Login: {login}, Reserve: {reserve}")
+
+ # Ergänze: Gesperrt: ['ben']
```

```python start-sicher aus=start

- # Bericht
- print(f"Umgebung: {ziel} ({len(umgebungen)} bekannt)")
- print(f"Adresse: {url}")
- print(f"Timeout: {timeout} s")
- print(f"Benutzer: {len(nutzbar)} nutzbar, {len(konten['gesperrt'])} gesperrt")
- print(f"Login: {login}, Reserve: {reserve}")
-
- # Ergänze: Gesperrt: ['ben']
+ # Bericht: alle sechs Zeilen ausgeben, siehe Aufgabe
```

```text tipp
Die gesperrten Konten stehen im inneren Dictionary neben den aktiven. Der Schlüssel ist ein Text und braucht Anführungszeichen.
```

```text tipp
Leg das Ergebnis im Abschnitt Ableiten ab und gib es im Bericht aus: `gesperrt = konten["gesperrt"]`, dann `print(f"Gesperrt: {gesperrt}")`.
```

```python check
zeilen = alle_zeilen_von(ausgabe)
for soll in ["Umgebung: INT (3 bekannt)", "Adresse: https://int.example.com:8443", "Timeout: 5 s", "Benutzer: 3 nutzbar, 1 gesperrt", "Login: anna, Reserve: ['cem', 'dora']", "Gesperrt: ['ben']"]:
    pruefe(soll in zeilen, f"Die Zeile {soll} fehlt noch oder ist anders geschrieben.")
fall = nochmal(ziel_text="qa")
pruefe("Gesperrt: []" in alle_zeilen_von(fall.ausgabe), "Mit ziel_text = \"qa\" soll Gesperrt: [] erscheinen. Lies die gesperrten Konten aus den Testdaten der gewählten Umgebung.")
```

```python loesung aus=start
  reserve = nutzbar[1:]
+ gesperrt = konten["gesperrt"]

@@
  print(f"Login: {login}, Reserve: {reserve}")
-
- # Ergänze: Gesperrt: ['ben']
+ print(f"Gesperrt: {gesperrt}")
```

```python falsch aus=start
  print(f"Login: {login}, Reserve: {reserve}")
-
- # Ergänze: Gesperrt: ['ben']
+ print("Gesperrt: ['ben']")
```

```python falsch aus=start
  print(f"Login: {login}, Reserve: {reserve}")
-
- # Ergänze: Gesperrt: ['ben']
+ print(f"Gesperrt: {konten}")
```

```python falsch aus=start
  print(f"Login: {login}, Reserve: {reserve}")
-
- # Ergänze: Gesperrt: ['ben']
+ print(f"Gesperrt: {benutzer['INT']['gesperrt']}")
```

```python richtig aus=start
  print(f"Login: {login}, Reserve: {reserve}")
-
- # Ergänze: Gesperrt: ['ben']
+ print("Gesperrt:", benutzer[ziel]["gesperrt"])
```

```markdown merksatz
Ein neuer Wert im Bericht braucht zwei Schritte: aus den Testdaten holen und ausgeben. Frag dabei immer die gewählte Umgebung, nie eine feste.
```

## Herausforderung: Neue Umgebung aus der Pipeline {id=herausforderung-neue-umgebung typ=schreiben niveau=sicher}

Die Pipeline legt eine Umgebung für Lasttests an und meldet sie als Tupel: Name, Host, Port. Der Name kommt klein geschrieben.

**Aufgabe:** Trag die neue Umgebung im Abschnitt „Neue Umgebung“ in beide Tabellen ein, bevor ausgewählt wird.

- Sie bekommt dieselben aktiven Benutzer wie INT und dazu `pipeline-bot`. Gesperrt ist niemand.
- INT selbst ändert sich dabei nicht.

Gib am Ende diese Zeile aus:

```ausgabe
Neu: STAGE mit 4 Benutzern
```

Der übrige Bericht bleibt für INT gleich, nur die Zahl der bekannten Umgebungen steigt auf 4.

```python start aus=skript
  timeouts = {"QA": 10}
+ neu = ("stage", "stage.example.com", 7443)
+
+ # Neue Umgebung: hier ergänzen

```

```text tipp
Pack das Tupel aus: `name, host, port = neu`. Mit `.upper()` passt der Name zu den anderen Schlüsseln.
```

```text tipp
`benutzer["INT"]["aktiv"]` ist eine Liste. Trägst du sie so bei der neuen Umgebung ein, haben beide dieselbe Liste. Hängst du dann an, wächst auch INT. Nimm `.copy()`.
```

```python check
zeilen = alle_zeilen_von(ausgabe)
pruefe("Umgebung: INT (4 bekannt)" in zeilen, "Die neue Umgebung fehlt noch in umgebungen: Die Zeile Umgebung: INT (4 bekannt) erscheint noch nicht.")
pruefe("Neu: stage mit 4 Benutzern" not in zeilen, "Der Name kommt klein aus der Pipeline. Mit .upper() passt er zu den anderen Schlüsseln: STAGE.")
pruefe("Benutzer: 3 nutzbar, 1 gesperrt" in zeilen, "INT hat jetzt mehr Benutzer: Die neue Umgebung und INT teilen sich dieselbe Liste. Nimm eine Kopie mit .copy(), bevor du pipeline-bot anhängst.")
pruefe("Neu: STAGE mit 4 Benutzern" in zeilen, "Die Zeile Neu: STAGE mit 4 Benutzern fehlt noch.")
fall = nochmal(neu=("perf", "perf.example.com", 6443), ziel_text="perf")
neu_zeilen = alle_zeilen_von(fall.ausgabe)
for soll in ["Umgebung: PERF (4 bekannt)", "Adresse: https://perf.example.com:6443", "Benutzer: 4 nutzbar, 0 gesperrt", "Neu: PERF mit 4 Benutzern"]:
    pruefe(soll in neu_zeilen, f"Mit neu = (\"perf\", \"perf.example.com\", 6443) und ziel_text = \"perf\" fehlt die Zeile {soll}. Nimm Name, Host und Port aus dem Tupel und trag die Umgebung ein, bevor ausgewählt wird.")
```

```python loesung aus=start

- # Neue Umgebung: hier ergänzen
+ # Neue Umgebung: in beide Tabellen eintragen
+ name, host, port = neu
+ name = name.upper()
+ umgebungen[name] = {"host": host, "port": port}
+ aktive = benutzer["INT"]["aktiv"].copy()
+ aktive.append("pipeline-bot")
+ benutzer[name] = {"aktiv": aktive, "gesperrt": []}

@@
  print(f"Login: {login}, Reserve: {reserve}")
+ print(f"Neu: {name} mit {len(aktive)} Benutzern")
```

```python falsch aus=loesung
  umgebungen[name] = {"host": host, "port": port}
- aktive = benutzer["INT"]["aktiv"].copy()
+ aktive = benutzer["INT"]["aktiv"]
  aktive.append("pipeline-bot")
```

```python falsch aus=loesung
  name, host, port = neu
- name = name.upper()
  umgebungen[name] = {"host": host, "port": port}
```

```python falsch aus=start

- # Neue Umgebung: hier ergänzen
+ # Neue Umgebung: in beide Tabellen eintragen
+ umgebungen["STAGE"] = {"host": "stage.example.com", "port": 7443}
+ benutzer["STAGE"] = {"aktiv": ["anna", "cem", "dora", "pipeline-bot"], "gesperrt": []}

@@
  print(f"Login: {login}, Reserve: {reserve}")
+ print("Neu: STAGE mit 4 Benutzern")
```

```python richtig aus=start

- # Neue Umgebung: hier ergänzen
+ # Neue Umgebung: in beide Tabellen eintragen
+ name = neu[0].upper()
+ umgebungen[name] = {"host": neu[1], "port": neu[2]}
+ benutzer[name] = {"aktiv": benutzer["INT"]["aktiv"] + ["pipeline-bot"], "gesperrt": []}

@@
  print(f"Login: {login}, Reserve: {reserve}")
+ print(f"Neu: {name} mit {len(benutzer[name]['aktiv'])} Benutzern")
```

```markdown merksatz
Eine Liste unter neuem Namen ist dieselbe Liste. Soll die neue Umgebung eigene Benutzer bekommen, nimm eine Kopie: `.copy()` oder `liste + [neuer]`.
```

## Wofür in Robot Framework? {id=wofuer-in-robot-framework typ=robot}

In Robot-Projekten liegen Testdaten oft genau so in einer Python-Datei. Robot Framework lädt sie als Variablendatei: Jede Variable darin wird zur Robot-Variablen.

```python
# testdaten.py
UMGEBUNGEN = {
    "DEV": {"host": "dev.example.com", "port": 8080},
    "INT": {"host": "int.example.com", "port": 8443},
    "QA": {"host": "qa.example.com", "port": 9443},
}
BENUTZER = {
    "DEV": {"aktiv": ["ben", "anna"], "gesperrt": []},
    "INT": {"aktiv": ["dora", "anna", "cem"], "gesperrt": ["ben"]},
    "QA": {"aktiv": ["qa-bot"], "gesperrt": []},
}
```

Der Test liest die Daten Ebene für Ebene, wie `umgebungen[ziel]["port"]` in Python:

```robot name=skript-robot
*** Settings ***
Variables    testdaten.py

*** Variables ***
${ZIEL}    INT

*** Test Cases ***
Testdaten der Umgebung anzeigen
    ${daten}=    Set Variable    ${UMGEBUNGEN}[${ZIEL}]
    ${login}=    Set Variable    ${BENUTZER}[${ZIEL}][aktiv][0]
    Log To Console    https://${daten}[host]:${daten}[port] als ${login}
```

Gegen QA startest du denselben Test, ohne eine Datei zu ändern: `robot --variable ZIEL:QA testdaten.robot`. Neue Umgebungen und Benutzer trägst du einmal in `testdaten.py` ein, alle Tests nutzen sie.

## Wiederholung {typ=karten}

```python karte
daten = {"INT": {"port": 8443}}
print(daten["INT"].get("timeout", 5))
```

```python karte
konten = {"aktiv": ["cem", "anna"], "gesperrt": ["ben"]}
nutzbar = sorted(konten["aktiv"])
print(nutzbar[0], len(konten["gesperrt"]))
```

```python karte
alle = ["anna", "ben"]
kopie = alle.copy()
kopie.append("emma")
print(len(alle), len(kopie))
```
