---
titel: Welche Struktur wann?
dauer_min: 25
version: 1
fuehrt_ein: [tupel, verschachtelt]
ziele:
  - Die passende Struktur wählen: Liste, Dictionary oder Tupel
  - Daten aus verschachtelten Strukturen lesen, etwa umgebungen["INT"]["port"]
  - Einen Eintrag in einer verschachtelten Struktur ergänzen
---

## Strukturen ineinander {id=strukturen-ineinander typ=info niveau=einstieg}

Echte Testdaten haben mehrere Ebenen. Pro Umgebung gibt es etwa einen Host und einen Port. Dann steckt in jedem Eintrag eines Dictionarys wieder ein Dictionary:

```python
umgebungen = {
    "DEV": {"host": "dev.example.com", "port": 8080},
    "INT": {"host": "int.example.com", "port": 8443},
}
int_daten = umgebungen["INT"]      # {'host': 'int.example.com', 'port': 8443}
print(int_daten["port"])           # 8443
print(umgebungen["INT"]["port"])   # dasselbe in einem Schritt
```

Du liest von außen nach innen: erst die Umgebung, dann das Feld.

## Welche Struktur wann? {id=welche-struktur-wann typ=info}

| Du brauchst … | Struktur | Beispiel |
| --- | --- | --- |
| Werte in fester Reihenfolge, Zugriff per Position | Liste | `["DEV", "INT", "PROD"]` |
| Werte per Name nachschlagen | Dictionary | `{"DEV": 8080, "INT": 8443}` |
| feste, zusammengehörige Werte | Tupel | `("int.example.com", 8443)` |
| mehrere Datensätze mit gleichen Feldern | Liste von Dictionaries | `[{"name": "anna"}, {"name": "ben"}]` |
| Datensätze per Name nachschlagen | Dictionary von Dictionaries | `{"INT": {"port": 8443}}` |

Jede Ebene hat ihre eigenen Klammern `[ ]`. Bei einer Liste von Dictionaries holst du erst den Eintrag, dann das Feld:

```python
benutzer = [
    {"name": "anna", "rolle": "admin"},
    {"name": "ben", "rolle": "tester"},
]
print(benutzer[0]["rolle"])   # admin
```

Wird es unübersichtlich, hilft eine Zwischenvariable: `erster = benutzer[0]`, dann `erster["rolle"]`.

Ein **Tupel** steht in runden Klammern und ändert sich nicht. Oft packst du es gleich aus, dann bekommt jeder Wert einen Namen:

```python
ziel = ("int.example.com", 8443)
host, port = ziel   # host ist "int.example.com", port ist 8443
```

```markdown hintergrund
Antworten von Web-APIs (JSON) sind genau so gebaut: Dictionaries und Listen ineinander. Wer verschachtelte Strukturen lesen kann, kann auch API-Antworten in Tests prüfen.

`len()` zählt immer nur die Ebene, auf die du es anwendest: `len(umgebungen)` zählt die Umgebungen, `len(umgebungen["INT"])` die Felder von INT.
```

## Was gibt der Code aus? {id=was-gibt-der-code-aus typ=vorhersage}

Was gibt der Code aus?

```python code
umgebungen = {
    "DEV": {"host": "dev.example.com", "ports": [8080, 8081]},
    "INT": {"host": "int.example.com", "ports": [8443]},
}
print(umgebungen["DEV"]["host"])
print(umgebungen["DEV"]["ports"][-1])
print(len(umgebungen["INT"]["ports"]), len(umgebungen))
```

```text denkfehler
dev.example.com
8081
1 4
---
`len()` zählt nur die Ebene, auf die du es anwendest. `umgebungen` hat zwei Einträge: DEV und INT.
```

```text denkfehler
dev.example.com
8080
1 2
---
`[-1]` ist der letzte Eintrag der Port-Liste von DEV, also 8081.
```

```text tipp
Geh jede eckige Klammer einzeln von links nach rechts: Was liefert `umgebungen["DEV"]`, was dann `["host"]`?
```

```text tipp
`len()` zählt nur die Ebene, auf die du es anwendest. `[-1]` ist der letzte Eintrag einer Liste.
```

```markdown erklaerung
Erst die Umgebung, dann das Feld, dann bei Bedarf der Index: `umgebungen["DEV"]["ports"][-1]` ist 8081. INT hat einen Port, es gibt zwei Umgebungen.
```

## Liste von Dictionaries lesen {id=liste-von-dictionaries-lesen typ=vorhersage niveau=einstieg}

Was gibt der Code aus?

```python code
benutzer = [
    {"name": "anna", "rolle": "admin"},
    {"name": "ben", "rolle": "tester"},
]
print(benutzer[1]["name"])
print(benutzer[0]["rolle"])
print(len(benutzer), len(benutzer[0]))
```

```text denkfehler
anna
admin
2 2
---
Python zählt ab 0. `benutzer[1]` ist der zweite Eintrag, also ben.
```

```text denkfehler
ben
admin
2 4
---
`len(benutzer[0])` zählt die Felder von anna: name und rolle, also 2.
```

```text tipp
Zuerst wählt die Zahl einen Eintrag der Liste, dann der Text ein Feld darin.
```

```text tipp
Python zählt ab 0. `len(benutzer)` zählt die Personen, `len(benutzer[0])` die Felder einer Person.
```

```markdown erklaerung
`benutzer[1]` ist ben, `benutzer[0]["rolle"]` ist admin. Die Liste hat zwei Einträge, jeder Eintrag zwei Felder.
```

## Fehler finden: falsche Ebene {id=fehler-finden-falsche-ebene typ=bug}

Der Code soll den Port von INT ausgeben:

```ausgabe
INT-Port: 8443
```

**Aufgabe:** Führe den Code aus, lies die Meldung und repariere ihn.

```python start
umgebungen = {
    "DEV": {"host": "dev.example.com", "port": 8080},
    "INT": {"host": "int.example.com", "port": 8443},
}
print("INT-Port:", umgebungen["port"]["INT"])
```

```text tipp
Außen stehen die Umgebungen, innen die Felder. Den Schlüssel `port` gibt es nur innen.
```

```text tipp
Erst die Umgebung, dann das Feld: `umgebungen["INT"]["port"]`.
```

```python check
pruefe("INT-Port: 8443" in alle_zeilen_von(ausgabe), "Die Zeile INT-Port: 8443 fehlt noch.")
fall = nochmal(umgebungen={"INT": {"host": "x", "port": 1}})
pruefe("INT-Port: 1" in alle_zeilen_von(fall.ausgabe), "Schlag den Port in umgebungen nach, statt 8443 fest hinzuschreiben.")
```

```python loesung
umgebungen = {
    "DEV": {"host": "dev.example.com", "port": 8080},
    "INT": {"host": "int.example.com", "port": 8443},
}
print("INT-Port:", umgebungen["INT"]["port"])
```

```python falsch
umgebungen = {
    "DEV": {"host": "dev.example.com", "port": 8080},
    "INT": {"host": "int.example.com", "port": 8443},
}
print("INT-Port:", umgebungen["INT"])
```

```python falsch
umgebungen = {
    "DEV": {"host": "dev.example.com", "port": 8080},
    "INT": {"host": "int.example.com", "port": 8443},
}
print("INT-Port:", 8443)
```

```python richtig
umgebungen = {
    "DEV": {"host": "dev.example.com", "port": 8080},
    "INT": {"host": "int.example.com", "port": 8443},
}
int_daten = umgebungen["INT"]
print("INT-Port:", int_daten["port"])
```

```markdown merksatz
Verschachtelte Daten liest du von außen nach innen. `KeyError` bei einem Schlüssel, den es gibt, heißt oft: falsche Ebene.
```

## QA dazunehmen {id=qa-dazunehmen typ=aendern}

QA kommt als neue Umgebung dazu: Host `qa.example.com`, Port `8000`.

**Aufgabe:** Ergänze QA an der Stelle des Kommentars mit einer Zuweisung.

- Die Zeilen davor bleiben, wie sie sind.
- Danach zeigt die Ausgabe `3 Umgebungen: ['DEV', 'INT', 'QA']`.

`sorted(umgebungen)` liefert die Schlüssel als sortierte Liste.

```python start
umgebungen = {
    "DEV": {"host": "dev.example.com", "port": 8080},
    "INT": {"host": "int.example.com", "port": 8443},
}
# QA ergänzen
print(len(umgebungen), "Umgebungen:", sorted(umgebungen))
```

```text tipp
Einen neuen Eintrag legst du wie im Dictionary an: `umgebungen["QA"] = ...`. Der Wert ist hier selbst ein Dictionary.
```

```text tipp
`umgebungen["QA"] = {"host": "qa.example.com", "port": 8000}`
```

```python check
pruefe(umgebungen.get("QA") == {"host": "qa.example.com", "port": 8000}, "QA fehlt noch oder ist anders aufgebaut: ein Dictionary mit host und port, der Port als Zahl.")
pruefe("3 Umgebungen: ['DEV', 'INT', 'QA']" in alle_zeilen_von(ausgabe), "Die Ausgabe soll 3 Umgebungen: ['DEV', 'INT', 'QA'] zeigen. Steht die Zuweisung vor dem print?")
fall = nochmal(umgebungen={})
pruefe(fall.umgebungen == {"QA": {"host": "qa.example.com", "port": 8000}}, 'Ergänze QA mit umgebungen["QA"] = ..., statt das Dictionary oben neu zu schreiben.')
```

```python loesung
umgebungen = {
    "DEV": {"host": "dev.example.com", "port": 8080},
    "INT": {"host": "int.example.com", "port": 8443},
}
umgebungen["QA"] = {"host": "qa.example.com", "port": 8000}
print(len(umgebungen), "Umgebungen:", sorted(umgebungen))
```

```python falsch
umgebungen = {
    "DEV": {"host": "dev.example.com", "port": 8080},
    "INT": {"host": "int.example.com", "port": 8443},
}
umgebungen["QA"] = {"host": "qa.example.com", "port": "8000"}
print(len(umgebungen), "Umgebungen:", sorted(umgebungen))
```

```python falsch
umgebungen = {
    "DEV": {"host": "dev.example.com", "port": 8080},
    "INT": {"host": "int.example.com", "port": 8443},
}
umgebungen["QA"] = ("qa.example.com", 8000)
print(len(umgebungen), "Umgebungen:", sorted(umgebungen))
```

```python falsch
umgebungen = {
    "DEV": {"host": "dev.example.com", "port": 8080},
    "INT": {"host": "int.example.com", "port": 8443},
    "QA": {"host": "qa.example.com", "port": 8000},
}
print(len(umgebungen), "Umgebungen:", sorted(umgebungen))
```

```python richtig
umgebungen = {
    "DEV": {"host": "dev.example.com", "port": 8080},
    "INT": {"host": "int.example.com", "port": 8443},
}
qa = {"port": 8000, "host": "qa.example.com"}
umgebungen["QA"] = qa
print(len(umgebungen), "Umgebungen:", sorted(umgebungen))
```

```markdown merksatz
Ein neuer Datensatz in einem Dictionary von Dictionaries ist eine einzige Zuweisung: `umgebungen["QA"] = {...}`. Alle Datensätze haben dieselben Felder, damit der Rest des Codes überall gleich zugreifen kann.
```

## Testdaten nachschlagen {id=testdaten-nachschlagen typ=schreiben}

Pro Umgebung gibt es einen Testbenutzer und einen Timeout in Sekunden.

**Aufgabe:** Schlag die Daten von INT nach und gib genau aus:

```ausgabe
INT: tester_int, Timeout 30 s
Umgebungen: 2
```

```python start-einstieg
testdaten = {
    "DEV": {"benutzer": "tester_dev", "timeout": 10},
    "INT": {"benutzer": "tester_int", "timeout": 30},
}
eintrag = testdaten[___]
print(f"INT: {eintrag['benutzer']}, Timeout {eintrag[___]} s")
print("Umgebungen:", len(___))
```

```python start
testdaten = {
    "DEV": {"benutzer": "tester_dev", "timeout": 10},
    "INT": {"benutzer": "tester_int", "timeout": 30},
}
# Ausgabe: Benutzer und Timeout von INT, Anzahl der Umgebungen
```

```python start-sicher
testdaten = {"DEV": {"benutzer": "tester_dev", "timeout": 10}, "INT": {"benutzer": "tester_int", "timeout": 30}}
```

```text tipp
Erst die Umgebung holen, dann das Feld: `testdaten["INT"]["benutzer"]`. Eine Zwischenvariable macht die Zeile kürzer.
```

```text tipp
`len(testdaten)` zählt die Umgebungen, `len(testdaten["INT"])` dagegen die Felder von INT.
```

```python check
zeilen = alle_zeilen_von(ausgabe)
pruefe("INT: tester_int, Timeout 30 s" in zeilen, "Die Zeile INT: tester_int, Timeout 30 s fehlt noch.")
pruefe("Umgebungen: 2" in zeilen, "Die Zeile Umgebungen: 2 fehlt noch.")
fall = nochmal(testdaten={"INT": {"benutzer": "qa_user", "timeout": 5}})
neu = alle_zeilen_von(fall.ausgabe)
pruefe("INT: qa_user, Timeout 5 s" in neu, "Schlag Benutzer und Timeout in testdaten nach, statt sie fest hinzuschreiben.")
pruefe("Umgebungen: 1" in neu, "Umgebungen soll die Einträge der äußeren Ebene zählen: len(testdaten).")
```

```python loesung
testdaten = {
    "DEV": {"benutzer": "tester_dev", "timeout": 10},
    "INT": {"benutzer": "tester_int", "timeout": 30},
}
eintrag = testdaten["INT"]
print(f"INT: {eintrag['benutzer']}, Timeout {eintrag['timeout']} s")
print("Umgebungen:", len(testdaten))
```

```python falsch
testdaten = {
    "DEV": {"benutzer": "tester_dev", "timeout": 10},
    "INT": {"benutzer": "tester_int", "timeout": 30},
}
eintrag = testdaten["INT"]
print(f"INT: {eintrag['benutzer']}, Timeout {eintrag['timeout']} s")
print("Umgebungen:", len(eintrag))
```

```python falsch
testdaten = {
    "DEV": {"benutzer": "tester_dev", "timeout": 10},
    "INT": {"benutzer": "tester_int", "timeout": 30},
}
eintrag = testdaten["DEV"]
print(f"INT: {eintrag['benutzer']}, Timeout {eintrag['timeout']} s")
print("Umgebungen:", len(testdaten))
```

```python falsch
testdaten = {
    "DEV": {"benutzer": "tester_dev", "timeout": 10},
    "INT": {"benutzer": "tester_int", "timeout": 30},
}
print("INT: tester_int, Timeout 30 s")
print("Umgebungen:", len(testdaten))
```

```python richtig
testdaten = {
    "DEV": {"benutzer": "tester_dev", "timeout": 10},
    "INT": {"benutzer": "tester_int", "timeout": 30},
}
print("INT:", testdaten["INT"]["benutzer"] + ",", "Timeout", testdaten["INT"]["timeout"], "s")
print("Umgebungen:", len(testdaten))
```

```markdown merksatz
`daten["INT"]["timeout"]`: außen die Umgebung, innen das Feld. `len()` zählt die Ebene, auf die du es anwendest.
```

## Herausforderung: Zwei Tabellen zusammenführen {id=herausforderung-zusammenfuehren typ=schreiben niveau=sicher}

Hosts und Ports stehen in zwei getrennten Dictionaries. Für die Tests soll alles pro Umgebung an einer Stelle stehen.

**Aufgabe:** Leg `umgebungen` als Dictionary von Dictionaries an.

- Nur DEV und INT, jeweils mit den Feldern `host` und `port`.
- Die Werte kommen aus `hosts` und `ports`; tipp sie nicht neu.
- Fehlt ein Port, gilt 80.

Gib danach genau aus:

```ausgabe
INT: int.example.com:8443
```

```python start
hosts = {"DEV": "dev.example.com", "INT": "int.example.com", "PROD": "example.com"}
ports = {"DEV": 8080, "INT": 8443}
# Dein Code
```

```text tipp
Jeder Eintrag ist ein kleines Dictionary: `{"host": hosts["DEV"], "port": ports["DEV"]}`.
```

```text tipp
Für den fehlenden Port gibt es `.get()` mit Ersatzwert: `ports.get("DEV", 80)`.
```

```python check
pruefe(
    umgebungen == {"DEV": {"host": "dev.example.com", "port": 8080}, "INT": {"host": "int.example.com", "port": 8443}},
    "umgebungen soll genau DEV und INT enthalten, jeweils mit host und port.",
)
pruefe("INT: int.example.com:8443" in alle_zeilen_von(ausgabe), "Die Zeile INT: int.example.com:8443 fehlt noch.")
fall = nochmal(ports={"INT": 9000})
pruefe(fall.umgebungen["INT"]["port"] == 9000, "Übernimm die Ports aus ports, statt sie neu zu tippen.")
pruefe(fall.umgebungen["DEV"]["port"] == 80, "Fehlt ein Port, soll 80 gelten.")
pruefe("INT: int.example.com:9000" in alle_zeilen_von(fall.ausgabe), "Die Ausgabe soll die Werte aus umgebungen zeigen.")
```

```python loesung
hosts = {"DEV": "dev.example.com", "INT": "int.example.com", "PROD": "example.com"}
ports = {"DEV": 8080, "INT": 8443}
umgebungen = {
    "DEV": {"host": hosts["DEV"], "port": ports.get("DEV", 80)},
    "INT": {"host": hosts["INT"], "port": ports.get("INT", 80)},
}
print(f"INT: {umgebungen['INT']['host']}:{umgebungen['INT']['port']}")
```

```python falsch
hosts = {"DEV": "dev.example.com", "INT": "int.example.com", "PROD": "example.com"}
ports = {"DEV": 8080, "INT": 8443}
umgebungen = {
    "DEV": {"host": hosts["DEV"], "port": ports["DEV"]},
    "INT": {"host": hosts["INT"], "port": ports["INT"]},
}
print(f"INT: {umgebungen['INT']['host']}:{umgebungen['INT']['port']}")
```

```python falsch
hosts = {"DEV": "dev.example.com", "INT": "int.example.com", "PROD": "example.com"}
ports = {"DEV": 8080, "INT": 8443}
umgebungen = {
    "DEV": {"host": "dev.example.com", "port": 8080},
    "INT": {"host": "int.example.com", "port": 8443},
}
print(f"INT: {umgebungen['INT']['host']}:{umgebungen['INT']['port']}")
```

```python richtig
hosts = {"DEV": "dev.example.com", "INT": "int.example.com", "PROD": "example.com"}
ports = {"DEV": 8080, "INT": 8443}
umgebungen = {}
umgebungen["DEV"] = {"host": hosts["DEV"], "port": ports.get("DEV", 80)}
umgebungen["INT"] = {"host": hosts["INT"], "port": ports.get("INT", 80)}
int_daten = umgebungen["INT"]
print("INT: " + int_daten["host"] + ":" + str(int_daten["port"]))
```

```markdown merksatz
Was zusammengehört, gehört in einen Datensatz: lieber ein Dictionary von Dictionaries als zwei Tabellen, die man getrennt pflegen muss.
```

## Wofür in Robot Framework? {id=wofuer-in-robot-framework typ=robot}

Robot Framework kann Testdaten direkt aus einer Python-Datei laden. Darin steht genau so eine Struktur:

```python
# umgebungen.py
UMGEBUNGEN = {
    "DEV": {"host": "dev.example.com", "port": 8080},
    "INT": {"host": "int.example.com", "port": 8443},
}
```

```robot
*** Settings ***
Variables    umgebungen.py

*** Test Cases ***
Testdaten pro Umgebung
    Should Be Equal As Integers    ${UMGEBUNGEN}[INT][port]    8443
    Log To Console    ${UMGEBUNGEN}[DEV][host]
```

`${UMGEBUNGEN}[INT][port]` ist `UMGEBUNGEN["INT"]["port"]`, nur ohne Anführungszeichen. So bleiben die Daten an einer Stelle, und jeder Test schlägt sie nach.

## Wiederholung {typ=karten}

```python karte
d = {"a": [1, 2], "b": [3]}
print(d["a"][1], len(d))
```

```python karte
l = [{"x": 1}, {"x": 5}]
print(l[-1]["x"])
```

```python karte
t = {"DEV": ("dev", 80)}
print(t["DEV"][1])
```

## Einstufung: Verschachtelt lesen {id=einstufung-verschachtelt-lesen typ=vorhersage zweck=einstufung}

Was gibt der Code aus?

```python code
testdaten = {
    "DEV": {"benutzer": "tester_dev", "rollen": ["leser"]},
    "INT": {"benutzer": "tester_int", "rollen": ["leser", "admin"]},
}
print(testdaten["INT"]["rollen"][-1])
print(len(testdaten["DEV"]["rollen"]), len(testdaten))
```

```text denkfehler
admin
1 4
---
`len(testdaten)` zählt nur die äußere Ebene: DEV und INT.
```

```text denkfehler
leser
1 2
---
`[-1]` ist der letzte Eintrag der Rollen von INT, also admin.
```

## Einstufung: Datensatz aus einer Liste {id=einstufung-datensatz-aus-liste typ=schreiben zweck=einstufung}

**Aufgabe:** Gib `ben ist tester` aus. Nimm beide Werte aus der Liste.

```python start
benutzer = [
    {"name": "anna", "rolle": "admin"},
    {"name": "ben", "rolle": "tester"},
]
# Ausgabe: ben ist tester
```

```python check
pruefe("ben ist tester" in alle_zeilen_von(ausgabe), "Die Zeile ben ist tester fehlt noch.")
fall = nochmal(benutzer=[{"name": "x", "rolle": "y"}, {"name": "zoe", "rolle": "gast"}])
pruefe("zoe ist gast" in alle_zeilen_von(fall.ausgabe), "Nimm Name und Rolle aus dem zweiten Eintrag der Liste, statt sie fest hinzuschreiben.")
```

```python loesung
benutzer = [
    {"name": "anna", "rolle": "admin"},
    {"name": "ben", "rolle": "tester"},
]
print(benutzer[1]["name"], "ist", benutzer[1]["rolle"])
```

```python falsch
benutzer = [
    {"name": "anna", "rolle": "admin"},
    {"name": "ben", "rolle": "tester"},
]
print(benutzer[0]["name"], "ist", benutzer[0]["rolle"])
```

```python falsch
benutzer = [
    {"name": "anna", "rolle": "admin"},
    {"name": "ben", "rolle": "tester"},
]
print("ben ist tester")
```

```python richtig
benutzer = [
    {"name": "anna", "rolle": "admin"},
    {"name": "ben", "rolle": "tester"},
]
zweiter = benutzer[-1]
print(f"{zweiter['name']} ist {zweiter['rolle']}")
```
