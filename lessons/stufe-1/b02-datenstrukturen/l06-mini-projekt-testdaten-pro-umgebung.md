---
id: s1-b02-l06
titel: "Mini-Projekt: Testdaten pro Umgebung"
art: projekt
stufe: 1
block: 2
block_titel: Datenstrukturen
nummer: 6
dauer_min: 30
version: 1
fuehrt_ein: []
braucht: [print, strings, kommentare, variablen, zahlen, rechnen, bool, type, typumwandlung, objekte, methoden, f-strings, listen, index, len, in, listen-aendern, slicing, dict, get, tupel, sets, verschachtelt]
ziele:
  - Ein fremdes Skript mit verschachtelten Testdaten lesen und seine Ausgabe vorhersagen
  - Einen Fehler finden, bei dem ein Set wie eine Liste benutzt wird
  - Testdaten ergänzen und den Bericht erweitern, ohne andere Umgebungen zu verändern
---

## Ein fremdes Skript übernehmen {id=fremdes-skript-uebernehmen typ=info niveau=einstieg}

Die Kollegin, die die Testdaten für den Nachtlauf pflegt, wechselt ins andere Team. Ab heute kümmerst du dich um ihr Skript. So gehst du an verschachtelte Daten heran:

1. **Klammern lesen.** `{ }` mit Doppelpunkten ist ein Dictionary, `{ }` ohne Doppelpunkte ein Set, `[ ]` eine Liste.
2. **Ebenen verfolgen.** Von außen nach innen: erst die Umgebung, dann das Feld.
3. **Erst vorhersagen, dann ändern.** Sag vorher, was herauskommt, und prüfe es dann.

Alles in diesem Skript kennst du aus den bisherigen Python-Lektionen. Neu ist nur, dass alles zusammenkommt.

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
    "DEV": ["anna", "ben"],
    "INT": ["anna", "ben", "cem", "dora"],
    "QA": ["qa-bot"],
}
timeouts = {"QA": 10}
gesperrt = {"ben", "erik"}

# Auswahl: Umgebung für den Testlauf
ziel_text = " int "
ziel = ziel_text.strip().upper()
daten = umgebungen[ziel]

# Ableiten: was der Testlauf braucht
url = f"https://{daten['host']}:{daten['port']}"
timeout = timeouts.get(ziel, 5)
alle = benutzer[ziel]
nutzbar = sorted(set(alle) - gesperrt)
login = nutzbar[0]
reserve = nutzbar[1:]

# Bericht
print(f"Umgebung: {ziel} ({len(umgebungen)} bekannt)")
print(f"Adresse: {url}")
print(f"Timeout: {timeout} s")
print(f"Benutzer: {len(nutzbar)} von {len(alle)} nutzbar")
print(f"Login: {login}, Reserve: {reserve}")
```

Die Testdaten stehen in Tabellen, die alle nach Umgebung geordnet sind: `umgebungen` mit Host und Port, `benutzer` mit den Testbenutzern, `timeouts` mit Ausnahmen vom Standard-Timeout. Gesperrte Konten stehen in einem Set, denn es zählt nur, ob jemand drin ist.

```markdown hintergrund
`timeouts.get(ziel, 5)` liefert den Timeout der Umgebung, wenn sie einen hat, sonst 5. So braucht nur QA einen Eintrag, alle anderen nehmen den Standardwert.

Im f-String stehen die Schlüssel in einfachen Anführungszeichen: `{daten['host']}`. Doppelte stoßen in älteren Python-Versionen mit den Anführungszeichen des f-Strings zusammen.
```

## Was gibt das Skript aus? {id=was-gibt-das-skript-aus typ=vorhersage}

Sag die fünf Zeilen des Berichts voraus. Geh dafür jede Variable vom Anfang bis zum Bericht durch. Listen schreibst du so, wie `print()` sie zeigt.

```python code
# Testdaten pro Umgebung
umgebungen = {
    "DEV": {"host": "dev.example.com", "port": 8080},
    "INT": {"host": "int.example.com", "port": 8443},
    "QA": {"host": "qa.example.com", "port": 9443},
}
benutzer = {
    "DEV": ["anna", "ben"],
    "INT": ["anna", "ben", "cem", "dora"],
    "QA": ["qa-bot"],
}
timeouts = {"QA": 10}
gesperrt = {"ben", "erik"}

# Auswahl: Umgebung für den Testlauf
ziel_text = " int "
ziel = ziel_text.strip().upper()
daten = umgebungen[ziel]

# Ableiten: was der Testlauf braucht
url = f"https://{daten['host']}:{daten['port']}"
timeout = timeouts.get(ziel, 5)
alle = benutzer[ziel]
nutzbar = sorted(set(alle) - gesperrt)
login = nutzbar[0]
reserve = nutzbar[1:]

# Bericht
print(f"Umgebung: {ziel} ({len(umgebungen)} bekannt)")
print(f"Adresse: {url}")
print(f"Timeout: {timeout} s")
print(f"Benutzer: {len(nutzbar)} von {len(alle)} nutzbar")
print(f"Login: {login}, Reserve: {reserve}")
```

```text denkfehler
Umgebung: INT (3 bekannt)
Adresse: https://int.example.com:8443
Timeout: 5 s
Benutzer: 4 von 4 nutzbar
Login: anna, Reserve: ['ben', 'cem', 'dora']
---
`ben` steht in `gesperrt`. `set(alle) - gesperrt` nimmt ihn heraus, bevor sortiert wird.
```

```text denkfehler
Umgebung: INT (3 bekannt)
Adresse: https://int.example.com:8443
Timeout: 10 s
Benutzer: 3 von 4 nutzbar
Login: anna, Reserve: ['cem', 'dora']
---
Nur QA hat einen eigenen Timeout. INT steht nicht in `timeouts`, darum liefert `.get()` den Standardwert 5.
```

```markdown erklaerung
`ziel` ist nach dem Aufbereiten `INT`, `umgebungen` hat drei Einträge. INT hat keinen eigenen Timeout, also gilt 5. Von den vier Benutzern ist `ben` gesperrt; `sorted()` macht aus dem Rest die Liste `['anna', 'cem', 'dora']`. `anna` loggt sich ein, `[1:]` sind die übrigen.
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

```markdown erklaerung
`qa` ist das innere Dictionary von QA, sein Port 9443. Der letzte Benutzer von DEV ist ben, QA hat einen. Außen stehen zwei Umgebungen, QA hat zwei Felder.
```

## Fehler finden: Abbruch beim Login {id=fehler-finden-abbruch-login typ=bug}

Die Kollegin hat vor dem Wechsel noch „vereinfacht“. Seitdem bricht das Skript mit einem `TypeError` ab.

**Aufgabe:** Python bricht beim Login ab. Der Fehler entsteht eine Zeile weiter oben. Finde heraus, welchen Typ `nutzbar` hat, und repariere die Stelle, an der es entsteht.

```python start
# Testdaten pro Umgebung
umgebungen = {
    "DEV": {"host": "dev.example.com", "port": 8080},
    "INT": {"host": "int.example.com", "port": 8443},
    "QA": {"host": "qa.example.com", "port": 9443},
}
benutzer = {
    "DEV": ["anna", "ben"],
    "INT": ["anna", "ben", "cem", "dora"],
    "QA": ["qa-bot"],
}
timeouts = {"QA": 10}
gesperrt = {"ben", "erik"}

# Auswahl: Umgebung für den Testlauf
ziel_text = " int "
ziel = ziel_text.strip().upper()
daten = umgebungen[ziel]

# Ableiten: was der Testlauf braucht
url = f"https://{daten['host']}:{daten['port']}"
timeout = timeouts.get(ziel, 5)
alle = benutzer[ziel]
nutzbar = set(alle) - gesperrt
login = nutzbar[0]
reserve = nutzbar[1:]

# Bericht
print(f"Umgebung: {ziel} ({len(umgebungen)} bekannt)")
print(f"Adresse: {url}")
print(f"Timeout: {timeout} s")
print(f"Benutzer: {len(nutzbar)} von {len(alle)} nutzbar")
print(f"Login: {login}, Reserve: {reserve}")
```

```text tipp
Python bricht bei `login = nutzbar[0]` ab. Was für ein Wert entsteht bei `set(alle) - gesperrt`?
```

```text tipp
Zwei Sets ergeben wieder ein Set, und ein Set hat keinen Index. `sorted()` macht daraus eine sortierte Liste: `nutzbar = sorted(set(alle) - gesperrt)`.
```

```python check
pruefe(isinstance(nutzbar, list), "Das Skript läuft, aber nutzbar ist weiter ein Set: Du hast erst beim Login umgewandelt. Repariere die Stelle, an der nutzbar entsteht. Dann ist nutzbar überall eine sortierte Liste.")
zeilen = ausgabe.splitlines()
for soll in ["Benutzer: 3 von 4 nutzbar", "Login: anna, Reserve: ['cem', 'dora']"]:
    pruefe(soll in zeilen, f"Die Zeile {soll} fehlt noch.")
fall = nochmal(ziel_text="dev")
pruefe("Login: anna, Reserve: []" in fall.ausgabe.splitlines(), "Mit ziel_text = \"dev\" soll Login: anna, Reserve: [] erscheinen. Die Benutzer müssen weiter aus den Testdaten kommen, ohne die gesperrten.")
```

```python loesung
# Testdaten pro Umgebung
umgebungen = {
    "DEV": {"host": "dev.example.com", "port": 8080},
    "INT": {"host": "int.example.com", "port": 8443},
    "QA": {"host": "qa.example.com", "port": 9443},
}
benutzer = {
    "DEV": ["anna", "ben"],
    "INT": ["anna", "ben", "cem", "dora"],
    "QA": ["qa-bot"],
}
timeouts = {"QA": 10}
gesperrt = {"ben", "erik"}

# Auswahl: Umgebung für den Testlauf
ziel_text = " int "
ziel = ziel_text.strip().upper()
daten = umgebungen[ziel]

# Ableiten: was der Testlauf braucht
url = f"https://{daten['host']}:{daten['port']}"
timeout = timeouts.get(ziel, 5)
alle = benutzer[ziel]
nutzbar = sorted(set(alle) - gesperrt)
login = nutzbar[0]
reserve = nutzbar[1:]

# Bericht
print(f"Umgebung: {ziel} ({len(umgebungen)} bekannt)")
print(f"Adresse: {url}")
print(f"Timeout: {timeout} s")
print(f"Benutzer: {len(nutzbar)} von {len(alle)} nutzbar")
print(f"Login: {login}, Reserve: {reserve}")
```

```python falsch
# Testdaten pro Umgebung
umgebungen = {
    "DEV": {"host": "dev.example.com", "port": 8080},
    "INT": {"host": "int.example.com", "port": 8443},
    "QA": {"host": "qa.example.com", "port": 9443},
}
benutzer = {
    "DEV": ["anna", "ben"],
    "INT": ["anna", "ben", "cem", "dora"],
    "QA": ["qa-bot"],
}
timeouts = {"QA": 10}
gesperrt = {"ben", "erik"}

# Auswahl: Umgebung für den Testlauf
ziel_text = " int "
ziel = ziel_text.strip().upper()
daten = umgebungen[ziel]

# Ableiten: was der Testlauf braucht
url = f"https://{daten['host']}:{daten['port']}"
timeout = timeouts.get(ziel, 5)
alle = benutzer[ziel]
nutzbar = set(alle) - gesperrt
login = sorted(nutzbar)[0]
reserve = sorted(nutzbar)[1:]

# Bericht
print(f"Umgebung: {ziel} ({len(umgebungen)} bekannt)")
print(f"Adresse: {url}")
print(f"Timeout: {timeout} s")
print(f"Benutzer: {len(nutzbar)} von {len(alle)} nutzbar")
print(f"Login: {login}, Reserve: {reserve}")
```

```python falsch
# Testdaten pro Umgebung
umgebungen = {
    "DEV": {"host": "dev.example.com", "port": 8080},
    "INT": {"host": "int.example.com", "port": 8443},
    "QA": {"host": "qa.example.com", "port": 9443},
}
benutzer = {
    "DEV": ["anna", "ben"],
    "INT": ["anna", "ben", "cem", "dora"],
    "QA": ["qa-bot"],
}
timeouts = {"QA": 10}
gesperrt = {"ben", "erik"}

# Auswahl: Umgebung für den Testlauf
ziel_text = " int "
ziel = ziel_text.strip().upper()
daten = umgebungen[ziel]

# Ableiten: was der Testlauf braucht
url = f"https://{daten['host']}:{daten['port']}"
timeout = timeouts.get(ziel, 5)
alle = benutzer[ziel]
nutzbar = sorted(alle)
login = nutzbar[0]
reserve = nutzbar[1:]

# Bericht
print(f"Umgebung: {ziel} ({len(umgebungen)} bekannt)")
print(f"Adresse: {url}")
print(f"Timeout: {timeout} s")
print(f"Benutzer: {len(nutzbar)} von {len(alle)} nutzbar")
print(f"Login: {login}, Reserve: {reserve}")
```

```python falsch
# Testdaten pro Umgebung
umgebungen = {
    "DEV": {"host": "dev.example.com", "port": 8080},
    "INT": {"host": "int.example.com", "port": 8443},
    "QA": {"host": "qa.example.com", "port": 9443},
}
benutzer = {
    "DEV": ["anna", "ben"],
    "INT": ["anna", "ben", "cem", "dora"],
    "QA": ["qa-bot"],
}
timeouts = {"QA": 10}
gesperrt = {"ben", "erik"}

# Auswahl: Umgebung für den Testlauf
ziel_text = " int "
ziel = ziel_text.strip().upper()
daten = umgebungen[ziel]

# Ableiten: was der Testlauf braucht
url = f"https://{daten['host']}:{daten['port']}"
timeout = timeouts.get(ziel, 5)
alle = benutzer[ziel]
nutzbar = sorted(gesperrt - set(alle))
login = nutzbar[0]
reserve = nutzbar[1:]

# Bericht
print(f"Umgebung: {ziel} ({len(umgebungen)} bekannt)")
print(f"Adresse: {url}")
print(f"Timeout: {timeout} s")
print(f"Benutzer: {len(nutzbar)} von {len(alle)} nutzbar")
print(f"Login: {login}, Reserve: {reserve}")
```

```python richtig
# Testdaten pro Umgebung
umgebungen = {
    "DEV": {"host": "dev.example.com", "port": 8080},
    "INT": {"host": "int.example.com", "port": 8443},
    "QA": {"host": "qa.example.com", "port": 9443},
}
benutzer = {
    "DEV": ["anna", "ben"],
    "INT": ["anna", "ben", "cem", "dora"],
    "QA": ["qa-bot"],
}
timeouts = {"QA": 10}
gesperrt = {"ben", "erik"}

# Auswahl: Umgebung für den Testlauf
ziel_text = " int "
ziel = ziel_text.strip().upper()
daten = umgebungen[ziel]

# Ableiten: was der Testlauf braucht
url = f"https://{daten['host']}:{daten['port']}"
timeout = timeouts.get(ziel, 5)
alle = benutzer[ziel]
nutzbar = list(set(alle) - gesperrt)
nutzbar.sort()
login = nutzbar[0]
reserve = nutzbar[1:]

# Bericht
print(f"Umgebung: {ziel} ({len(umgebungen)} bekannt)")
print(f"Adresse: {url}")
print(f"Timeout: {timeout} s")
print(f"Benutzer: {len(nutzbar)} von {len(alle)} nutzbar")
print(f"Login: {login}, Reserve: {reserve}")
```

```markdown merksatz
Zwei Sets ergeben wieder ein Set, ohne Reihenfolge und ohne Index. Brauchst du Position oder Ausschnitt, mach mit `sorted()` eine Liste daraus, und zwar dort, wo der Wert entsteht.
```

## Neue Benutzerin, neue Sperre {id=neue-benutzerin-neue-sperre typ=aendern}

Für INT gibt es ab heute die Testbenutzerin `emma`. Das Konto `cem` wurde gesperrt.

**Aufgabe:** Ändere nur die Testdaten oben. Danach zeigt der Bericht `Benutzer: 3 von 5 nutzbar` und `Login: anna, Reserve: ['dora', 'emma']`.

```python start
# Testdaten pro Umgebung
umgebungen = {
    "DEV": {"host": "dev.example.com", "port": 8080},
    "INT": {"host": "int.example.com", "port": 8443},
    "QA": {"host": "qa.example.com", "port": 9443},
}
benutzer = {
    "DEV": ["anna", "ben"],
    "INT": ["anna", "ben", "cem", "dora"],
    "QA": ["qa-bot"],
}
timeouts = {"QA": 10}
gesperrt = {"ben", "erik"}

# Auswahl: Umgebung für den Testlauf
ziel_text = " int "
ziel = ziel_text.strip().upper()
daten = umgebungen[ziel]

# Ableiten: was der Testlauf braucht
url = f"https://{daten['host']}:{daten['port']}"
timeout = timeouts.get(ziel, 5)
alle = benutzer[ziel]
nutzbar = sorted(set(alle) - gesperrt)
login = nutzbar[0]
reserve = nutzbar[1:]

# Bericht
print(f"Umgebung: {ziel} ({len(umgebungen)} bekannt)")
print(f"Adresse: {url}")
print(f"Timeout: {timeout} s")
print(f"Benutzer: {len(nutzbar)} von {len(alle)} nutzbar")
print(f"Login: {login}, Reserve: {reserve}")
```

```text tipp
`emma` gehört in die Liste von INT in `benutzer`, `cem` in das Set `gesperrt`. Der Rest rechnet mit.
```

```python check
zeilen = ausgabe.splitlines()
pruefe("Benutzer: 3 von 5 nutzbar" in zeilen, "Die Zeile Benutzer: 3 von 5 nutzbar fehlt noch.")
pruefe("Login: anna, Reserve: ['dora', 'emma']" in zeilen, "Die Zeile Login: anna, Reserve: ['dora', 'emma'] fehlt noch.")
pruefe("emma" in benutzer["INT"] and "cem" in gesperrt, "Ändere die Testdaten oben: emma in die Liste von INT, cem in das Set gesperrt. Nicht den Bericht nachbessern.")
pruefe(len(benutzer["DEV"]) + len(benutzer["QA"]) == 3, "DEV und QA bleiben, wie sie sind. emma ist nur für INT neu.")
```

```python loesung
# Testdaten pro Umgebung
umgebungen = {
    "DEV": {"host": "dev.example.com", "port": 8080},
    "INT": {"host": "int.example.com", "port": 8443},
    "QA": {"host": "qa.example.com", "port": 9443},
}
benutzer = {
    "DEV": ["anna", "ben"],
    "INT": ["anna", "ben", "cem", "dora", "emma"],
    "QA": ["qa-bot"],
}
timeouts = {"QA": 10}
gesperrt = {"ben", "erik", "cem"}

# Auswahl: Umgebung für den Testlauf
ziel_text = " int "
ziel = ziel_text.strip().upper()
daten = umgebungen[ziel]

# Ableiten: was der Testlauf braucht
url = f"https://{daten['host']}:{daten['port']}"
timeout = timeouts.get(ziel, 5)
alle = benutzer[ziel]
nutzbar = sorted(set(alle) - gesperrt)
login = nutzbar[0]
reserve = nutzbar[1:]

# Bericht
print(f"Umgebung: {ziel} ({len(umgebungen)} bekannt)")
print(f"Adresse: {url}")
print(f"Timeout: {timeout} s")
print(f"Benutzer: {len(nutzbar)} von {len(alle)} nutzbar")
print(f"Login: {login}, Reserve: {reserve}")
```

```python falsch
# Testdaten pro Umgebung
umgebungen = {
    "DEV": {"host": "dev.example.com", "port": 8080},
    "INT": {"host": "int.example.com", "port": 8443},
    "QA": {"host": "qa.example.com", "port": 9443},
}
benutzer = {
    "DEV": ["anna", "ben"],
    "INT": ["anna", "ben", "dora", "emma"],
    "QA": ["qa-bot"],
}
timeouts = {"QA": 10}
gesperrt = {"ben", "erik"}

# Auswahl: Umgebung für den Testlauf
ziel_text = " int "
ziel = ziel_text.strip().upper()
daten = umgebungen[ziel]

# Ableiten: was der Testlauf braucht
url = f"https://{daten['host']}:{daten['port']}"
timeout = timeouts.get(ziel, 5)
alle = benutzer[ziel]
nutzbar = sorted(set(alle) - gesperrt)
login = nutzbar[0]
reserve = nutzbar[1:]

# Bericht
print(f"Umgebung: {ziel} ({len(umgebungen)} bekannt)")
print(f"Adresse: {url}")
print(f"Timeout: {timeout} s")
print(f"Benutzer: {len(nutzbar)} von {len(alle)} nutzbar")
print(f"Login: {login}, Reserve: {reserve}")
```

```python falsch
# Testdaten pro Umgebung
umgebungen = {
    "DEV": {"host": "dev.example.com", "port": 8080},
    "INT": {"host": "int.example.com", "port": 8443},
    "QA": {"host": "qa.example.com", "port": 9443},
}
benutzer = {
    "DEV": ["anna", "ben"],
    "INT": ["anna", "ben", "cem", "dora"],
    "QA": ["qa-bot"],
}
timeouts = {"QA": 10}
gesperrt = {"ben", "erik"}

# Auswahl: Umgebung für den Testlauf
ziel_text = " int "
ziel = ziel_text.strip().upper()
daten = umgebungen[ziel]

# Ableiten: was der Testlauf braucht
url = f"https://{daten['host']}:{daten['port']}"
timeout = timeouts.get(ziel, 5)
alle = benutzer[ziel]
nutzbar = sorted(set(alle) - gesperrt)
login = nutzbar[0]
reserve = nutzbar[1:]

# Bericht
print(f"Umgebung: {ziel} ({len(umgebungen)} bekannt)")
print(f"Adresse: {url}")
print(f"Timeout: {timeout} s")
print("Benutzer: 3 von 5 nutzbar")
print("Login: anna, Reserve: ['dora', 'emma']")
```

```python falsch
# Testdaten pro Umgebung
umgebungen = {
    "DEV": {"host": "dev.example.com", "port": 8080},
    "INT": {"host": "int.example.com", "port": 8443},
    "QA": {"host": "qa.example.com", "port": 9443},
}
benutzer = {
    "DEV": ["anna", "ben", "emma"],
    "INT": ["anna", "ben", "cem", "dora"],
    "QA": ["qa-bot"],
}
timeouts = {"QA": 10}
gesperrt = {"ben", "erik", "cem"}

# Auswahl: Umgebung für den Testlauf
ziel_text = " int "
ziel = ziel_text.strip().upper()
daten = umgebungen[ziel]

# Ableiten: was der Testlauf braucht
url = f"https://{daten['host']}:{daten['port']}"
timeout = timeouts.get(ziel, 5)
alle = benutzer[ziel]
nutzbar = sorted(set(alle) - gesperrt)
login = nutzbar[0]
reserve = nutzbar[1:]

# Bericht
print(f"Umgebung: {ziel} ({len(umgebungen)} bekannt)")
print(f"Adresse: {url}")
print(f"Timeout: {timeout} s")
print(f"Benutzer: {len(nutzbar)} von {len(alle)} nutzbar")
print(f"Login: {login}, Reserve: {reserve}")
```

```python richtig
# Testdaten pro Umgebung
umgebungen = {
    "DEV": {"host": "dev.example.com", "port": 8080},
    "INT": {"host": "int.example.com", "port": 8443},
    "QA": {"host": "qa.example.com", "port": 9443},
}
benutzer = {
    "DEV": ["anna", "ben"],
    "INT": ["emma", "anna", "ben", "cem", "dora"],
    "QA": ["qa-bot"],
}
timeouts = {"QA": 10}
gesperrt = {"cem", "ben", "erik"}

# Auswahl: Umgebung für den Testlauf
ziel_text = " int "
ziel = ziel_text.strip().upper()
daten = umgebungen[ziel]

# Ableiten: was der Testlauf braucht
url = f"https://{daten['host']}:{daten['port']}"
timeout = timeouts.get(ziel, 5)
alle = benutzer[ziel]
nutzbar = sorted(set(alle) - gesperrt)
login = nutzbar[0]
reserve = nutzbar[1:]

# Bericht
print(f"Umgebung: {ziel} ({len(umgebungen)} bekannt)")
print(f"Adresse: {url}")
print(f"Timeout: {timeout} s")
print(f"Benutzer: {len(nutzbar)} von {len(alle)} nutzbar")
print(f"Login: {login}, Reserve: {reserve}")
```

```markdown merksatz
Testdaten stehen an einer Stelle: neue Benutzer, neue Sperren oben eintragen, der Rest rechnet mit. Weil `sorted()` sortiert, ist egal, an welcher Stelle du einträgst.
```

## Bericht erweitern {id=bericht-erweitern typ=schreiben}

Das Team will im Bericht sehen, welche Konten der gewählten Umgebung gesperrt sind.

**Aufgabe:** Erweitere das Skript. Der Bericht soll danach so aussehen:

```text
Umgebung: INT (3 bekannt)
Adresse: https://int.example.com:8443
Timeout: 5 s
Benutzer: 3 von 4 nutzbar
Login: anna, Reserve: ['cem', 'dora']
Gesperrt: ['ben']
```

`erik` steht zwar in `gesperrt`, hat aber kein Konto in INT. Er gehört nicht in die Zeile.

```python start-einstieg
# Testdaten pro Umgebung
umgebungen = {
    "DEV": {"host": "dev.example.com", "port": 8080},
    "INT": {"host": "int.example.com", "port": 8443},
    "QA": {"host": "qa.example.com", "port": 9443},
}
benutzer = {
    "DEV": ["anna", "ben"],
    "INT": ["anna", "ben", "cem", "dora"],
    "QA": ["qa-bot"],
}
timeouts = {"QA": 10}
gesperrt = {"ben", "erik"}

# Auswahl: Umgebung für den Testlauf
ziel_text = " int "
ziel = ziel_text.strip().upper()
daten = umgebungen[ziel]

# Ableiten: was der Testlauf braucht
url = f"https://{daten['host']}:{daten['port']}"
timeout = timeouts.get(ziel, 5)
alle = benutzer[ziel]
nutzbar = sorted(set(alle) - gesperrt)
login = nutzbar[0]
reserve = nutzbar[1:]
gesperrt_hier = sorted(set(alle) ___ gesperrt)

# Bericht
print(f"Umgebung: {ziel} ({len(umgebungen)} bekannt)")
print(f"Adresse: {url}")
print(f"Timeout: {timeout} s")
print(f"Benutzer: {len(nutzbar)} von {len(alle)} nutzbar")
print(f"Login: {login}, Reserve: {reserve}")
print(f"Gesperrt: {___}")
```

```python start
# Testdaten pro Umgebung
umgebungen = {
    "DEV": {"host": "dev.example.com", "port": 8080},
    "INT": {"host": "int.example.com", "port": 8443},
    "QA": {"host": "qa.example.com", "port": 9443},
}
benutzer = {
    "DEV": ["anna", "ben"],
    "INT": ["anna", "ben", "cem", "dora"],
    "QA": ["qa-bot"],
}
timeouts = {"QA": 10}
gesperrt = {"ben", "erik"}

# Auswahl: Umgebung für den Testlauf
ziel_text = " int "
ziel = ziel_text.strip().upper()
daten = umgebungen[ziel]

# Ableiten: was der Testlauf braucht
url = f"https://{daten['host']}:{daten['port']}"
timeout = timeouts.get(ziel, 5)
alle = benutzer[ziel]
nutzbar = sorted(set(alle) - gesperrt)
login = nutzbar[0]
reserve = nutzbar[1:]

# Bericht
print(f"Umgebung: {ziel} ({len(umgebungen)} bekannt)")
print(f"Adresse: {url}")
print(f"Timeout: {timeout} s")
print(f"Benutzer: {len(nutzbar)} von {len(alle)} nutzbar")
print(f"Login: {login}, Reserve: {reserve}")

# Ergänze: Gesperrt: ['ben']
```

```python start-sicher
# Testdaten pro Umgebung
umgebungen = {
    "DEV": {"host": "dev.example.com", "port": 8080},
    "INT": {"host": "int.example.com", "port": 8443},
    "QA": {"host": "qa.example.com", "port": 9443},
}
benutzer = {
    "DEV": ["anna", "ben"],
    "INT": ["anna", "ben", "cem", "dora"],
    "QA": ["qa-bot"],
}
timeouts = {"QA": 10}
gesperrt = {"ben", "erik"}

# Auswahl: Umgebung für den Testlauf
ziel_text = " int "
ziel = ziel_text.strip().upper()
daten = umgebungen[ziel]

# Ableiten: was der Testlauf braucht
url = f"https://{daten['host']}:{daten['port']}"
timeout = timeouts.get(ziel, 5)
alle = benutzer[ziel]
nutzbar = sorted(set(alle) - gesperrt)
login = nutzbar[0]
reserve = nutzbar[1:]

# Bericht: alle sechs Zeilen ausgeben, siehe Aufgabe
```

```text tipp
`&` zwischen zwei Sets heißt: in beiden. Welche Konten aus `alle` stehen auch in `gesperrt`? Mach aus `alle` vorher ein Set.
```

```text tipp
Leg das Ergebnis im Abschnitt Ableiten ab und gib es im Bericht aus: `gesperrt_hier = sorted(set(alle) & gesperrt)`, dann `print(f"Gesperrt: {gesperrt_hier}")`.
```

```python check
zeilen = [z.strip() for z in ausgabe.splitlines()]
for soll in ["Umgebung: INT (3 bekannt)", "Adresse: https://int.example.com:8443", "Timeout: 5 s", "Benutzer: 3 von 4 nutzbar", "Login: anna, Reserve: ['cem', 'dora']", "Gesperrt: ['ben']"]:
    pruefe(soll in zeilen, f"Die Zeile {soll} fehlt noch oder ist anders geschrieben.")
fall = nochmal(gesperrt={"dora", "anna", "erik"})
pruefe("Gesperrt: ['anna', 'dora']" in [z.strip() for z in fall.ausgabe.splitlines()], "Mit anderen gesperrten Konten soll Gesperrt: ['anna', 'dora'] erscheinen, sortiert und ohne erik. Rechne aus alle und gesperrt und sortiere mit sorted().")
```

```python loesung
# Testdaten pro Umgebung
umgebungen = {
    "DEV": {"host": "dev.example.com", "port": 8080},
    "INT": {"host": "int.example.com", "port": 8443},
    "QA": {"host": "qa.example.com", "port": 9443},
}
benutzer = {
    "DEV": ["anna", "ben"],
    "INT": ["anna", "ben", "cem", "dora"],
    "QA": ["qa-bot"],
}
timeouts = {"QA": 10}
gesperrt = {"ben", "erik"}

# Auswahl: Umgebung für den Testlauf
ziel_text = " int "
ziel = ziel_text.strip().upper()
daten = umgebungen[ziel]

# Ableiten: was der Testlauf braucht
url = f"https://{daten['host']}:{daten['port']}"
timeout = timeouts.get(ziel, 5)
alle = benutzer[ziel]
nutzbar = sorted(set(alle) - gesperrt)
login = nutzbar[0]
reserve = nutzbar[1:]
gesperrt_hier = sorted(set(alle) & gesperrt)

# Bericht
print(f"Umgebung: {ziel} ({len(umgebungen)} bekannt)")
print(f"Adresse: {url}")
print(f"Timeout: {timeout} s")
print(f"Benutzer: {len(nutzbar)} von {len(alle)} nutzbar")
print(f"Login: {login}, Reserve: {reserve}")
print(f"Gesperrt: {gesperrt_hier}")
```

```python falsch
# Testdaten pro Umgebung
umgebungen = {
    "DEV": {"host": "dev.example.com", "port": 8080},
    "INT": {"host": "int.example.com", "port": 8443},
    "QA": {"host": "qa.example.com", "port": 9443},
}
benutzer = {
    "DEV": ["anna", "ben"],
    "INT": ["anna", "ben", "cem", "dora"],
    "QA": ["qa-bot"],
}
timeouts = {"QA": 10}
gesperrt = {"ben", "erik"}

# Auswahl: Umgebung für den Testlauf
ziel_text = " int "
ziel = ziel_text.strip().upper()
daten = umgebungen[ziel]

# Ableiten: was der Testlauf braucht
url = f"https://{daten['host']}:{daten['port']}"
timeout = timeouts.get(ziel, 5)
alle = benutzer[ziel]
nutzbar = sorted(set(alle) - gesperrt)
login = nutzbar[0]
reserve = nutzbar[1:]

# Bericht
print(f"Umgebung: {ziel} ({len(umgebungen)} bekannt)")
print(f"Adresse: {url}")
print(f"Timeout: {timeout} s")
print(f"Benutzer: {len(nutzbar)} von {len(alle)} nutzbar")
print(f"Login: {login}, Reserve: {reserve}")
print("Gesperrt: ['ben']")
```

```python falsch
# Testdaten pro Umgebung
umgebungen = {
    "DEV": {"host": "dev.example.com", "port": 8080},
    "INT": {"host": "int.example.com", "port": 8443},
    "QA": {"host": "qa.example.com", "port": 9443},
}
benutzer = {
    "DEV": ["anna", "ben"],
    "INT": ["anna", "ben", "cem", "dora"],
    "QA": ["qa-bot"],
}
timeouts = {"QA": 10}
gesperrt = {"ben", "erik"}

# Auswahl: Umgebung für den Testlauf
ziel_text = " int "
ziel = ziel_text.strip().upper()
daten = umgebungen[ziel]

# Ableiten: was der Testlauf braucht
url = f"https://{daten['host']}:{daten['port']}"
timeout = timeouts.get(ziel, 5)
alle = benutzer[ziel]
nutzbar = sorted(set(alle) - gesperrt)
login = nutzbar[0]
reserve = nutzbar[1:]

# Bericht
print(f"Umgebung: {ziel} ({len(umgebungen)} bekannt)")
print(f"Adresse: {url}")
print(f"Timeout: {timeout} s")
print(f"Benutzer: {len(nutzbar)} von {len(alle)} nutzbar")
print(f"Login: {login}, Reserve: {reserve}")
print(f"Gesperrt: {sorted(gesperrt)}")
```

```python falsch
# Testdaten pro Umgebung
umgebungen = {
    "DEV": {"host": "dev.example.com", "port": 8080},
    "INT": {"host": "int.example.com", "port": 8443},
    "QA": {"host": "qa.example.com", "port": 9443},
}
benutzer = {
    "DEV": ["anna", "ben"],
    "INT": ["anna", "ben", "cem", "dora"],
    "QA": ["qa-bot"],
}
timeouts = {"QA": 10}
gesperrt = {"ben", "erik"}

# Auswahl: Umgebung für den Testlauf
ziel_text = " int "
ziel = ziel_text.strip().upper()
daten = umgebungen[ziel]

# Ableiten: was der Testlauf braucht
url = f"https://{daten['host']}:{daten['port']}"
timeout = timeouts.get(ziel, 5)
alle = benutzer[ziel]
nutzbar = sorted(set(alle) - gesperrt)
login = nutzbar[0]
reserve = nutzbar[1:]
gesperrt_hier = set(alle) & gesperrt

# Bericht
print(f"Umgebung: {ziel} ({len(umgebungen)} bekannt)")
print(f"Adresse: {url}")
print(f"Timeout: {timeout} s")
print(f"Benutzer: {len(nutzbar)} von {len(alle)} nutzbar")
print(f"Login: {login}, Reserve: {reserve}")
print(f"Gesperrt: {gesperrt_hier}")
```

```python richtig
# Testdaten pro Umgebung
umgebungen = {
    "DEV": {"host": "dev.example.com", "port": 8080},
    "INT": {"host": "int.example.com", "port": 8443},
    "QA": {"host": "qa.example.com", "port": 9443},
}
benutzer = {
    "DEV": ["anna", "ben"],
    "INT": ["anna", "ben", "cem", "dora"],
    "QA": ["qa-bot"],
}
timeouts = {"QA": 10}
gesperrt = {"ben", "erik"}

# Auswahl: Umgebung für den Testlauf
ziel_text = " int "
ziel = ziel_text.strip().upper()
daten = umgebungen[ziel]

# Ableiten: was der Testlauf braucht
url = f"https://{daten['host']}:{daten['port']}"
timeout = timeouts.get(ziel, 5)
alle = benutzer[ziel]
nutzbar = sorted(set(alle) - gesperrt)
login = nutzbar[0]
reserve = nutzbar[1:]

# Bericht
print(f"Umgebung: {ziel} ({len(umgebungen)} bekannt)")
print(f"Adresse: {url}")
print(f"Timeout: {timeout} s")
print(f"Benutzer: {len(nutzbar)} von {len(alle)} nutzbar")
print(f"Login: {login}, Reserve: {reserve}")
print("Gesperrt:", sorted(gesperrt & set(alle)))
```

```markdown merksatz
`a - b`: in a, aber nicht in b. `a & b`: in beiden. Für die Ausgabe immer `sorted()`, dann ist die Reihenfolge fest.
```

## Herausforderung: Neue Umgebung aus der Pipeline {id=herausforderung-neue-umgebung typ=schreiben niveau=sicher}

Die Pipeline legt eine Umgebung für Lasttests an und meldet sie als Tupel: Name, Host, Port. Der Name kommt klein geschrieben.

**Aufgabe:** Trag die neue Umgebung im Abschnitt „Neue Umgebung“ in beide Tabellen ein, bevor ausgewählt wird.

- Sie bekommt dieselben Benutzer wie INT und dazu `pipeline-bot`.
- INT selbst ändert sich dabei nicht.

Gib am Ende diese Zeile aus:

```text
Neu: STAGE mit 5 Benutzern
```

Der übrige Bericht bleibt für INT gleich, nur die Zahl der bekannten Umgebungen steigt auf 4.

```python start
# Testdaten pro Umgebung
umgebungen = {
    "DEV": {"host": "dev.example.com", "port": 8080},
    "INT": {"host": "int.example.com", "port": 8443},
    "QA": {"host": "qa.example.com", "port": 9443},
}
benutzer = {
    "DEV": ["anna", "ben"],
    "INT": ["anna", "ben", "cem", "dora"],
    "QA": ["qa-bot"],
}
timeouts = {"QA": 10}
gesperrt = {"ben", "erik"}
neu = ("stage", "stage.example.com", 7443)

# Neue Umgebung: hier ergänzen

# Auswahl: Umgebung für den Testlauf
ziel_text = " int "
ziel = ziel_text.strip().upper()
daten = umgebungen[ziel]

# Ableiten: was der Testlauf braucht
url = f"https://{daten['host']}:{daten['port']}"
timeout = timeouts.get(ziel, 5)
alle = benutzer[ziel]
nutzbar = sorted(set(alle) - gesperrt)
login = nutzbar[0]
reserve = nutzbar[1:]

# Bericht
print(f"Umgebung: {ziel} ({len(umgebungen)} bekannt)")
print(f"Adresse: {url}")
print(f"Timeout: {timeout} s")
print(f"Benutzer: {len(nutzbar)} von {len(alle)} nutzbar")
print(f"Login: {login}, Reserve: {reserve}")
```

```text tipp
Pack das Tupel aus: `name, host, port = neu`. Mit `.upper()` passt der Name zu den anderen Schlüsseln.
```

```text tipp
`benutzer[name] = benutzer["INT"]` legt keine neue Liste an, sondern gibt derselben Liste einen zweiten Namen. Hängst du dann an, wächst auch INT. Nimm `.copy()`.
```

```python check
zeilen = [z.strip() for z in ausgabe.splitlines()]
pruefe("Umgebung: INT (4 bekannt)" in zeilen, "Die neue Umgebung fehlt noch in umgebungen: Die Zeile Umgebung: INT (4 bekannt) erscheint noch nicht.")
pruefe("Neu: stage mit 5 Benutzern" not in zeilen, "Der Name kommt klein aus der Pipeline. Mit .upper() passt er zu den anderen Schlüsseln: STAGE.")
pruefe("Benutzer: 3 von 4 nutzbar" in zeilen, "INT hat jetzt mehr Benutzer: Die neue Umgebung und INT teilen sich dieselbe Liste. Nimm eine Kopie mit .copy(), bevor du pipeline-bot anhängst.")
pruefe("Neu: STAGE mit 5 Benutzern" in zeilen, "Die Zeile Neu: STAGE mit 5 Benutzern fehlt noch.")
fall = nochmal(neu=("perf", "perf.example.com", 6443), ziel_text="perf")
neu_zeilen = [z.strip() for z in fall.ausgabe.splitlines()]
for soll in ["Umgebung: PERF (4 bekannt)", "Adresse: https://perf.example.com:6443", "Benutzer: 4 von 5 nutzbar", "Neu: PERF mit 5 Benutzern"]:
    pruefe(soll in neu_zeilen, f"Mit neu = (\"perf\", \"perf.example.com\", 6443) und ziel_text = \"perf\" fehlt die Zeile {soll}. Nimm Name, Host und Port aus dem Tupel und trag die Umgebung ein, bevor ausgewählt wird.")
```

```python loesung
# Testdaten pro Umgebung
umgebungen = {
    "DEV": {"host": "dev.example.com", "port": 8080},
    "INT": {"host": "int.example.com", "port": 8443},
    "QA": {"host": "qa.example.com", "port": 9443},
}
benutzer = {
    "DEV": ["anna", "ben"],
    "INT": ["anna", "ben", "cem", "dora"],
    "QA": ["qa-bot"],
}
timeouts = {"QA": 10}
gesperrt = {"ben", "erik"}
neu = ("stage", "stage.example.com", 7443)

# Neue Umgebung: in beide Tabellen eintragen
name, host, port = neu
name = name.upper()
umgebungen[name] = {"host": host, "port": port}
benutzer[name] = benutzer["INT"].copy()
benutzer[name].append("pipeline-bot")

# Auswahl: Umgebung für den Testlauf
ziel_text = " int "
ziel = ziel_text.strip().upper()
daten = umgebungen[ziel]

# Ableiten: was der Testlauf braucht
url = f"https://{daten['host']}:{daten['port']}"
timeout = timeouts.get(ziel, 5)
alle = benutzer[ziel]
nutzbar = sorted(set(alle) - gesperrt)
login = nutzbar[0]
reserve = nutzbar[1:]

# Bericht
print(f"Umgebung: {ziel} ({len(umgebungen)} bekannt)")
print(f"Adresse: {url}")
print(f"Timeout: {timeout} s")
print(f"Benutzer: {len(nutzbar)} von {len(alle)} nutzbar")
print(f"Login: {login}, Reserve: {reserve}")
print(f"Neu: {name} mit {len(benutzer[name])} Benutzern")
```

```python falsch
# Testdaten pro Umgebung
umgebungen = {
    "DEV": {"host": "dev.example.com", "port": 8080},
    "INT": {"host": "int.example.com", "port": 8443},
    "QA": {"host": "qa.example.com", "port": 9443},
}
benutzer = {
    "DEV": ["anna", "ben"],
    "INT": ["anna", "ben", "cem", "dora"],
    "QA": ["qa-bot"],
}
timeouts = {"QA": 10}
gesperrt = {"ben", "erik"}
neu = ("stage", "stage.example.com", 7443)

# Neue Umgebung: in beide Tabellen eintragen
name, host, port = neu
name = name.upper()
umgebungen[name] = {"host": host, "port": port}
benutzer[name] = benutzer["INT"]
benutzer[name].append("pipeline-bot")

# Auswahl: Umgebung für den Testlauf
ziel_text = " int "
ziel = ziel_text.strip().upper()
daten = umgebungen[ziel]

# Ableiten: was der Testlauf braucht
url = f"https://{daten['host']}:{daten['port']}"
timeout = timeouts.get(ziel, 5)
alle = benutzer[ziel]
nutzbar = sorted(set(alle) - gesperrt)
login = nutzbar[0]
reserve = nutzbar[1:]

# Bericht
print(f"Umgebung: {ziel} ({len(umgebungen)} bekannt)")
print(f"Adresse: {url}")
print(f"Timeout: {timeout} s")
print(f"Benutzer: {len(nutzbar)} von {len(alle)} nutzbar")
print(f"Login: {login}, Reserve: {reserve}")
print(f"Neu: {name} mit {len(benutzer[name])} Benutzern")
```

```python falsch
# Testdaten pro Umgebung
umgebungen = {
    "DEV": {"host": "dev.example.com", "port": 8080},
    "INT": {"host": "int.example.com", "port": 8443},
    "QA": {"host": "qa.example.com", "port": 9443},
}
benutzer = {
    "DEV": ["anna", "ben"],
    "INT": ["anna", "ben", "cem", "dora"],
    "QA": ["qa-bot"],
}
timeouts = {"QA": 10}
gesperrt = {"ben", "erik"}
neu = ("stage", "stage.example.com", 7443)

# Neue Umgebung: in beide Tabellen eintragen
name, host, port = neu
umgebungen[name] = {"host": host, "port": port}
benutzer[name] = benutzer["INT"].copy()
benutzer[name].append("pipeline-bot")

# Auswahl: Umgebung für den Testlauf
ziel_text = " int "
ziel = ziel_text.strip().upper()
daten = umgebungen[ziel]

# Ableiten: was der Testlauf braucht
url = f"https://{daten['host']}:{daten['port']}"
timeout = timeouts.get(ziel, 5)
alle = benutzer[ziel]
nutzbar = sorted(set(alle) - gesperrt)
login = nutzbar[0]
reserve = nutzbar[1:]

# Bericht
print(f"Umgebung: {ziel} ({len(umgebungen)} bekannt)")
print(f"Adresse: {url}")
print(f"Timeout: {timeout} s")
print(f"Benutzer: {len(nutzbar)} von {len(alle)} nutzbar")
print(f"Login: {login}, Reserve: {reserve}")
print(f"Neu: {name} mit {len(benutzer[name])} Benutzern")
```

```python falsch
# Testdaten pro Umgebung
umgebungen = {
    "DEV": {"host": "dev.example.com", "port": 8080},
    "INT": {"host": "int.example.com", "port": 8443},
    "QA": {"host": "qa.example.com", "port": 9443},
}
benutzer = {
    "DEV": ["anna", "ben"],
    "INT": ["anna", "ben", "cem", "dora"],
    "QA": ["qa-bot"],
}
timeouts = {"QA": 10}
gesperrt = {"ben", "erik"}
neu = ("stage", "stage.example.com", 7443)

# Neue Umgebung: in beide Tabellen eintragen
umgebungen["STAGE"] = {"host": "stage.example.com", "port": 7443}
benutzer["STAGE"] = ["anna", "ben", "cem", "dora", "pipeline-bot"]

# Auswahl: Umgebung für den Testlauf
ziel_text = " int "
ziel = ziel_text.strip().upper()
daten = umgebungen[ziel]

# Ableiten: was der Testlauf braucht
url = f"https://{daten['host']}:{daten['port']}"
timeout = timeouts.get(ziel, 5)
alle = benutzer[ziel]
nutzbar = sorted(set(alle) - gesperrt)
login = nutzbar[0]
reserve = nutzbar[1:]

# Bericht
print(f"Umgebung: {ziel} ({len(umgebungen)} bekannt)")
print(f"Adresse: {url}")
print(f"Timeout: {timeout} s")
print(f"Benutzer: {len(nutzbar)} von {len(alle)} nutzbar")
print(f"Login: {login}, Reserve: {reserve}")
print("Neu: STAGE mit 5 Benutzern")
```

```python richtig
# Testdaten pro Umgebung
umgebungen = {
    "DEV": {"host": "dev.example.com", "port": 8080},
    "INT": {"host": "int.example.com", "port": 8443},
    "QA": {"host": "qa.example.com", "port": 9443},
}
benutzer = {
    "DEV": ["anna", "ben"],
    "INT": ["anna", "ben", "cem", "dora"],
    "QA": ["qa-bot"],
}
timeouts = {"QA": 10}
gesperrt = {"ben", "erik"}
neu = ("stage", "stage.example.com", 7443)

# Neue Umgebung: in beide Tabellen eintragen
name = neu[0].upper()
umgebungen[name] = {"host": neu[1], "port": neu[2]}
benutzer[name] = benutzer["INT"] + ["pipeline-bot"]

# Auswahl: Umgebung für den Testlauf
ziel_text = " int "
ziel = ziel_text.strip().upper()
daten = umgebungen[ziel]

# Ableiten: was der Testlauf braucht
url = f"https://{daten['host']}:{daten['port']}"
timeout = timeouts.get(ziel, 5)
alle = benutzer[ziel]
nutzbar = sorted(set(alle) - gesperrt)
login = nutzbar[0]
reserve = nutzbar[1:]

# Bericht
print(f"Umgebung: {ziel} ({len(umgebungen)} bekannt)")
print(f"Adresse: {url}")
print(f"Timeout: {timeout} s")
print(f"Benutzer: {len(nutzbar)} von {len(alle)} nutzbar")
print(f"Login: {login}, Reserve: {reserve}")
print(f"Neu: {name} mit {len(benutzer[name])} Benutzern")
```

```markdown merksatz
Eine Liste unter neuem Namen ist dieselbe Liste. Soll die neue Umgebung eigene Benutzer bekommen, nimm eine Kopie: `.copy()` oder `liste + [neuer]`.
```

## Wofür in Robot Framework? {id=wofuer-in-robot-framework typ=robot}

In Robot-Projekten liegen Testdaten oft genau so in einer Python-Datei. Robot Framework lädt sie als **Variablendatei**: Jede Variable darin wird zur Robot-Variablen.

```python
# testdaten.py
UMGEBUNGEN = {
    "DEV": {"host": "dev.example.com", "port": 8080},
    "INT": {"host": "int.example.com", "port": 8443},
    "QA": {"host": "qa.example.com", "port": 9443},
}
BENUTZER = {
    "DEV": ["anna", "ben"],
    "INT": ["anna", "ben", "cem", "dora"],
    "QA": ["qa-bot"],
}
```

Der Test liest die Daten Ebene für Ebene, wie `umgebungen[ziel]["port"]` in Python:

```robot
*** Settings ***
Variables    testdaten.py

*** Variables ***
${ZIEL}    INT

*** Test Cases ***
Testdaten der Umgebung anzeigen
    ${daten}=    Set Variable    ${UMGEBUNGEN}[${ZIEL}]
    ${login}=    Set Variable    ${BENUTZER}[${ZIEL}][0]
    Log To Console    https://${daten}[host]:${daten}[port] als ${login}
```

Gegen QA startest du denselben Test, ohne eine Datei zu ändern: `robot --variable ZIEL:QA testdaten.robot`. Neue Umgebungen und Benutzer trägst du einmal in `testdaten.py` ein, alle Tests nutzen sie.

## Wiederholung {typ=karten}

```python karte
daten = {"INT": {"port": 8443}}
print(daten["INT"].get("timeout", 5))
```

```python karte
nutzbar = sorted({"cem", "anna", "ben"} - {"ben"})
print(nutzbar[0], nutzbar[1:])
```

```python karte
alle = ["anna", "ben"]
kopie = alle.copy()
kopie.append("emma")
print(len(alle), len(kopie))
```
