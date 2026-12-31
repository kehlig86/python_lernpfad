---
titel: Wann lohnt sich eine Klasse?
dauer_min: 25
version: 1
fuehrt_ein: [klassen-design]
ziele:
  - Zwischen Dictionary, Funktion, Klasse und dataclass begründet wählen
  - Eine dataclass mit Standardwerten schreiben und ihre fertigen Fähigkeiten nutzen
  - Eine Liste als Standardwert einer dataclass richtig anlegen
---

## Nicht alles braucht eine Klasse {id=nicht-alles-braucht-klasse typ=info niveau=einstieg}

Klassen sind praktisch, aber kein Selbstzweck. Eine Faustregel für die Wahl:

| Situation | Wahl |
| --- | --- |
| Werte gehören kurz zusammen, etwa eine Zeile aus JSON | Dictionary |
| Eingabe rein, Ergebnis raus, nichts zu merken | Funktion |
| Feste Felder, wird weitergereicht, verglichen, ausgegeben | dataclass |
| Daten mit Regeln und Zustand, der sich ändert | Klasse mit Methoden |

Für den dritten Fall gibt es eine Abkürzung: die **dataclass**. Du schreibst nur die Felder hin, Python baut `__init__` und mehr selbst.

```python
from dataclasses import dataclass

@dataclass
class Umgebung:
    name: str
    url: str
    timeout: int = 30

print(Umgebung("dev", "https://dev.example.com"))
# Umgebung(name='dev', url='https://dev.example.com', timeout=30)
```

## Was eine dataclass mitbringt {id=was-dataclass-mitbringt typ=info}

Jedes Feld steht als `name: typ` in der Klasse, auf Wunsch mit Standardwert. `@dataclass` darüber baut daraus drei Dinge:

| Du bekommst | statt |
| --- | --- |
| `__init__` mit genau diesen Feldern | `__init__` selbst schreiben |
| eine lesbare Ausgabe mit `print` | `<... object at 0x...>` |
| `==`, das die Inhalte vergleicht | gleich nur, wenn es dasselbe Objekt ist |

Methoden schreibst du wie gewohnt dazu. Zwei Regeln:

1. Felder mit Standardwert stehen **hinter** den Feldern ohne.
2. Eine Liste als Standardwert schreibst du als `tags: list = field(default_factory=list)`, nicht als `tags: list = []`. Dann bekommt jedes Objekt seine eigene Liste.

```markdown hintergrund
`@dataclass` ist ein **Decorator**: Er nimmt die Klasse und baut sie um.

Warum keine Liste als Standardwert? Er wird einmal erzeugt, wenn Python die Klasse liest. Alle Objekte bekämen dieselbe Liste, und ein `append` bei einem Objekt stünde bei allen. Die dataclass verbietet das darum gleich.

Die Typangaben wie `name: str` prüft Python zur Laufzeit nicht; Editor und Werkzeuge wie mypy nutzen sie, um Fehler vorher anzuzeigen.
```

## Was gibt der Code aus? {id=was-gibt-der-code-aus typ=vorhersage}

Drei Objekte einer dataclass. Was erscheint?

```python code
from dataclasses import dataclass

@dataclass
class Umgebung:
    name: str
    timeout: int = 30

a = Umgebung("dev")
b = Umgebung("dev", 30)
c = Umgebung("prod", 10)
print(a)
print(a == b, a == c)
```

```text denkfehler
Umgebung(name='dev', timeout=30)
False False
---
Eine dataclass vergleicht mit `==` die Inhalte. `a` und `b` haben dieselben Werte, also `True`.
```

```text denkfehler
Umgebung(dev, 30)
True False
---
Die Ausgabe einer dataclass nennt jedes Feld mit Namen: `name='dev', timeout=30`.
```

```text tipp
Schreib für `a`, `b` und `c` die Werte von `name` und `timeout` auf.
```

```text tipp
Eine dataclass zeigt sich als `Umgebung(name='…', timeout=…)` und vergleicht mit `==` die Inhalte.
```

```markdown erklaerung
`print` zeigt Klassenname, Felder und Werte. `a` und `b` stimmen in allen Feldern überein, `c` nicht.
```

## Standardwert und Ausgabe {id=standardwert-und-ausgabe typ=vorhersage niveau=einstieg}

Was gibt der Code aus?

```python code
from dataclasses import dataclass

@dataclass
class Benutzer:
    name: str
    rolle: str = "leser"

b = Benutzer("anna")
print(b.name, b.rolle)
print(b)
```

```text denkfehler
anna None
Benutzer(name='anna', rolle=None)
---
`rolle` hat den Standardwert `"leser"`. Er greift, wenn beim Erzeugen nichts angegeben ist.
```

```text denkfehler
anna leser
Benutzer(anna, leser)
---
In der Ausgabe stehen auch die Feldnamen: `name='anna', rolle='leser'`.
```

```text tipp
Beim Erzeugen wird nur der Name angegeben. Welchen Wert bekommt `rolle`?
```

```text tipp
Der Standardwert greift, wenn nichts übergeben wird. `print(b)` zeigt Klasse und Felder mit Namen.
```

```markdown erklaerung
Ohne Angabe gilt der Standardwert `leser`. `print(b)` zeigt alle Felder mit Namen und Wert.
```

## Fehler finden: Liste als Standardwert {id=fehler-finden-liste typ=bug}

Testfälle sollen Tags bekommen können. Schon beim Lesen der Klasse bricht Python mit einem `ValueError` ab.

**Aufgabe:** Führe den Code aus und lies die Meldung. Repariere den Standardwert von `tags`, sodass jeder Testfall seine eigene leere Liste bekommt.

```python start
from dataclasses import dataclass

@dataclass
class Testfall:
    name: str
    prioritaet: int = 2
    tags: list = []

login = Testfall("login", 1)
suche = Testfall("suche")
login.tags.append("smoke")
print(login)
print(suche)
```

```text tipp
Die Meldung nennt die Lösung schon: `use default_factory`.
```

```text tipp
`tags: list = field(default_factory=list)`. Dafür importierst du `field` zusätzlich: `from dataclasses import dataclass, field`.
```

```python check
zeilen = zeilen_von(ausgabe)
pruefe(zeilen == ["Testfall(name='login', prioritaet=1, tags=['smoke'])", "Testfall(name='suche', prioritaet=2, tags=[])"], f"Die Ausgabe passt noch nicht: {zeilen}")
a = Testfall("a")
b = Testfall("b")
a.tags.append("x")
pruefe(b.tags == [], "Jeder Testfall soll seine eigene Liste haben.")
```

```python loesung
from dataclasses import dataclass, field

@dataclass
class Testfall:
    name: str
    prioritaet: int = 2
    tags: list = field(default_factory=list)

login = Testfall("login", 1)
suche = Testfall("suche")
login.tags.append("smoke")
print(login)
print(suche)
```

```python falsch
from dataclasses import dataclass, field

@dataclass
class Testfall:
    name: str
    prioritaet: int = 2
    tags: list = None

login = Testfall("login", 1)
suche = Testfall("suche")
login.tags.append("smoke")
print(login)
print(suche)
```

```python falsch
from dataclasses import dataclass, field

@dataclass
class Testfall:
    name: str
    prioritaet: int = 2
    tags = field(default_factory=list)

login = Testfall("login", 1)
suche = Testfall("suche")
login.tags.append("smoke")
print(login)
print(suche)
```

```markdown merksatz
Listen und Dictionaries als Standardwert einer dataclass immer mit `field(default_factory=list)` oder `field(default_factory=dict)`.
```

## Aus Klasse wird dataclass {id=aus-klasse-wird-dataclass typ=aendern}

Die Klasse `Umgebung` hat nur `__init__`, sonst nichts. Ihre Ausgabe ist unlesbar, und zwei gleiche Umgebungen gelten als verschieden.

**Aufgabe:** Ersetze die Klasse durch eine dataclass mit denselben Feldern und demselben Standardwert. Die drei Zeilen darunter bleiben. Danach soll erscheinen:

```ausgabe
Umgebung(name='dev', url='https://dev.example.com', timeout=30)
True
```

```python start
class Umgebung:
    def __init__(self, name, url, timeout=30):
        self.name = name
        self.url = url
        self.timeout = timeout

dev = Umgebung("dev", "https://dev.example.com")
print(dev)
print(dev == Umgebung("dev", "https://dev.example.com"))
```

```text tipp
`from dataclasses import dataclass` an den Anfang, `@dataclass` direkt über `class Umgebung:`.
```

```text tipp
Statt `__init__` stehen die Felder in der Klasse: `name: str`, `url: str`, `timeout: int = 30`. Das Feld mit Standardwert kommt zuletzt.
```

```python check
zeilen = zeilen_von(ausgabe)
pruefe(zeilen == ["Umgebung(name='dev', url='https://dev.example.com', timeout=30)", "True"], f"Die Ausgabe passt noch nicht: {zeilen}")
pruefe(Umgebung("a", "b", 5).timeout == 5, "Ein angegebener Timeout soll gespeichert werden.")
```

```python loesung
from dataclasses import dataclass

@dataclass
class Umgebung:
    name: str
    url: str
    timeout: int = 30

dev = Umgebung("dev", "https://dev.example.com")
print(dev)
print(dev == Umgebung("dev", "https://dev.example.com"))
```

```python falsch
from dataclasses import dataclass

@dataclass
class Umgebung:
    timeout: int = 30
    name: str
    url: str

dev = Umgebung("dev", "https://dev.example.com")
print(dev)
print(dev == Umgebung("dev", "https://dev.example.com"))
```

```python falsch
from dataclasses import dataclass

class Umgebung:
    name: str
    url: str
    timeout: int = 30

dev = Umgebung("dev", "https://dev.example.com")
print(dev)
print(dev == Umgebung("dev", "https://dev.example.com"))
```

```markdown merksatz
Eine Klasse, die nur Werte speichert, ist als dataclass kürzer, lesbarer in der Ausgabe und vergleichbar mit `==`.
```

## Ergebnisse als dataclass {id=ergebnisse-als-dataclass typ=schreiben}

Testergebnisse kommen als Dictionaries aus einer API. Im Skript sollen sie als Objekte mit festen Feldern weiterlaufen.

**Aufgabe:** Schreib die dataclass `Ergebnis`.

- Felder `name`, `status` und `dauer`, mit Standardwert `0.0` für `dauer`.
- Methode `ist_fehler()`: `True`, wenn der Status `"FAIL"` ist.

Das Skript darunter soll ausgeben:

```ausgabe
Ergebnis(name='suche', status='FAIL', dauer=3.4)
['suche']
```

```python start-einstieg
from dataclasses import dataclass

@dataclass
class Ergebnis:
    name: str
    status: str
    dauer: float = ___

    def ist_fehler(self):
        return self.status == ___

daten = [
    {"name": "login", "status": "PASS", "dauer": 1.2},
    {"name": "suche", "status": "FAIL", "dauer": 3.4},
]
ergebnisse = []
for d in daten:
    ergebnisse.append(Ergebnis(d["name"], d["status"], d["dauer"]))
print(ergebnisse[1])
auswahl = []
for e in ergebnisse:
    if e.ist_fehler():
        auswahl.append(e.name)
print(auswahl)
```

```python start
from dataclasses import dataclass

# dataclass Ergebnis mit der Methode ist_fehler()

daten = [
    {"name": "login", "status": "PASS", "dauer": 1.2},
    {"name": "suche", "status": "FAIL", "dauer": 3.4},
]
ergebnisse = []
for d in daten:
    ergebnisse.append(Ergebnis(d["name"], d["status"], d["dauer"]))
print(ergebnisse[1])
auswahl = []
for e in ergebnisse:
    if e.ist_fehler():
        auswahl.append(e.name)
print(auswahl)
```

```python start-sicher
daten = [
    {"name": "login", "status": "PASS", "dauer": 1.2},
    {"name": "suche", "status": "FAIL", "dauer": 3.4},
]
# Dein Code
```

```text tipp
Methoden stehen in einer dataclass genauso wie in jeder Klasse, mit `self` als erstem Parameter.
```

```text tipp
Ein Objekt pro Dictionary: In einer Schleife über `daten` hängst du `Ergebnis(d["name"], d["status"], d["dauer"])` an eine Liste an.
```

```python check
zeilen = zeilen_von(ausgabe)
pruefe(zeilen == ["Ergebnis(name='suche', status='FAIL', dauer=3.4)", "['suche']"], f"Die Ausgabe passt noch nicht: {zeilen}")
pruefe(Ergebnis("a", "PASS").dauer == 0.0, "Ohne Angabe soll die Dauer 0.0 sein.")
pruefe(Ergebnis("a", "FAIL", 1.0) == Ergebnis("a", "FAIL", 1.0), "Zwei gleiche Ergebnisse sollen mit == gleich sein: Das kann die dataclass.")
auswahl = []
for s in ["PASS", "FAIL", "SKIP"]:
    auswahl.append(Ergebnis("a", s).ist_fehler())
pruefe(auswahl == [False, True, False], "ist_fehler() soll nur bei FAIL True liefern.")
```

```python loesung
from dataclasses import dataclass

@dataclass
class Ergebnis:
    name: str
    status: str
    dauer: float = 0.0

    def ist_fehler(self):
        return self.status == "FAIL"

daten = [
    {"name": "login", "status": "PASS", "dauer": 1.2},
    {"name": "suche", "status": "FAIL", "dauer": 3.4},
]
ergebnisse = []
for d in daten:
    ergebnisse.append(Ergebnis(d["name"], d["status"], d["dauer"]))
print(ergebnisse[1])
auswahl = []
for e in ergebnisse:
    if e.ist_fehler():
        auswahl.append(e.name)
print(auswahl)
```

```python falsch
class Ergebnis:
    def __init__(self, name, status, dauer=0.0):
        self.name = name
        self.status = status
        self.dauer = dauer

    def ist_fehler(self):
        return self.status == "FAIL"

daten = [
    {"name": "login", "status": "PASS", "dauer": 1.2},
    {"name": "suche", "status": "FAIL", "dauer": 3.4},
]
ergebnisse = []
for d in daten:
    ergebnisse.append(Ergebnis(d["name"], d["status"], d["dauer"]))
print(ergebnisse[1])
auswahl = []
for e in ergebnisse:
    if e.ist_fehler():
        auswahl.append(e.name)
print(auswahl)
```

```python falsch
from dataclasses import dataclass

@dataclass
class Ergebnis:
    name: str
    status: str
    dauer: float = 0.0

    def ist_fehler(self):
        return self.status != "PASS"

daten = [
    {"name": "login", "status": "PASS", "dauer": 1.2},
    {"name": "suche", "status": "FAIL", "dauer": 3.4},
]
ergebnisse = []
for d in daten:
    ergebnisse.append(Ergebnis(d["name"], d["status"], d["dauer"]))
print(ergebnisse[1])
auswahl = []
for e in ergebnisse:
    if e.ist_fehler():
        auswahl.append(e.name)
print(auswahl)
```

```python falsch
from dataclasses import dataclass

@dataclass
class Ergebnis:
    name: str
    status: str
    dauer: float

    def ist_fehler(self):
        return self.status == "FAIL"

daten = [
    {"name": "login", "status": "PASS", "dauer": 1.2},
    {"name": "suche", "status": "FAIL", "dauer": 3.4},
]
ergebnisse = []
for d in daten:
    ergebnisse.append(Ergebnis(d["name"], d["status"], d["dauer"]))
print(ergebnisse[1])
auswahl = []
for e in ergebnisse:
    if e.ist_fehler():
        auswahl.append(e.name)
print(auswahl)
```

```python richtig
from dataclasses import dataclass

@dataclass
class Ergebnis:
    name: str
    status: str
    dauer: float = 0.0

    def ist_fehler(self):
        if self.status == "FAIL":
            return True
        return False

daten = [
    {"name": "login", "status": "PASS", "dauer": 1.2},
    {"name": "suche", "status": "FAIL", "dauer": 3.4},
]
ergebnisse = []
for d in daten:
    ergebnisse.append(Ergebnis(name=d["name"], status=d["status"], dauer=d["dauer"]))
print(ergebnisse[1])
auswahl = []
for e in ergebnisse:
    if e.ist_fehler():
        auswahl.append(e.name)
print(auswahl)
```

```markdown merksatz
Eine dataclass ist eine echte Klasse: Felder oben, Methoden darunter. Sie spart nur das Schreiben von `__init__` und Co.
```

## Herausforderung: Unveränderliche Konfiguration {id=herausforderung-unveraenderlich typ=schreiben niveau=sicher}

Eine Testkonfiguration wird einmal aus JSON gelesen und soll danach von niemandem mehr geändert werden können.

Unveränderlich wird eine dataclass mit `@dataclass(frozen=True)`: Jede Zuweisung an ein Feld löst dann einen Fehler aus.

**Aufgabe:** Schreib:

- die unveränderliche dataclass `Konfig` mit den Feldern `umgebung`, `url` und `timeout` (Standardwert 30),
- `aus_json(text)`: Sie wandelt den Text in ein `Konfig`-Objekt um. Enthält er ein Feld, das `Konfig` nicht kennt, löst sie `ValueError("unbekanntes Feld: <name>")` aus. Fehlt `umgebung` oder `url`, `ValueError("Pflichtfeld fehlt: <name>")`. Unbekannte Felder werden zuerst geprüft.
- `als_json(konfig)`: Sie gibt das Objekt als JSON-Text zurück.

Das Skript darunter soll ausgeben:

```ausgabe
Konfig(umgebung='test', url='https://test.example.com', timeout=30)
{"umgebung": "test", "url": "https://test.example.com", "timeout": 30}
unveränderlich
```

```python start
import json

# dataclass Konfig, aus_json(text), als_json(konfig)

k = aus_json('{"umgebung": "test", "url": "https://test.example.com"}')
print(k)
print(als_json(k))
try:
    k.timeout = 5
except AttributeError:
    print("unveränderlich")
```

```text tipp
Der Fehler bei einer Zuweisung an ein Feld eines `frozen`-Objekts ist eine Art `AttributeError`.
```

```text tipp
`from dataclasses import dataclass, asdict`. `json.dumps(asdict(konfig))` liefert den JSON-Text. Die erlaubten Feldnamen legst du am einfachsten in einer Liste ab.
```

```python check
zeilen = zeilen_von(ausgabe)
pruefe(zeilen == ["Konfig(umgebung='test', url='https://test.example.com', timeout=30)", '{"umgebung": "test", "url": "https://test.example.com", "timeout": 30}', "unveränderlich"], f"Die Ausgabe passt noch nicht: {zeilen}")
def meldung(text):
    try:
        aus_json(text)
    except ValueError as fehler:
        return str(fehler)
    return None
pruefe(meldung('{"umgebung": "dev", "url": "u", "farbe": 1}') == "unbekanntes Feld: farbe", "Ein unbekanntes Feld soll abgelehnt werden.")
pruefe(meldung('{"url": "u"}') == "Pflichtfeld fehlt: umgebung", "Ohne umgebung soll 'Pflichtfeld fehlt: umgebung' kommen.")
pruefe(meldung('{"umgebung": "dev"}') == "Pflichtfeld fehlt: url", "Ohne url soll 'Pflichtfeld fehlt: url' kommen.")
pruefe(meldung('{"farbe": 1}') == "unbekanntes Feld: farbe", "Unbekannte Felder werden vor fehlenden geprüft.")
k2 = aus_json('{"umgebung": "dev", "url": "u", "timeout": 5}')
pruefe(k2 == Konfig("dev", "u", 5), "Ein angegebener Timeout soll übernommen werden.")
pruefe(aus_json(als_json(k2)) == k2, "Was als_json schreibt, soll aus_json wieder genauso einlesen.")
```

```python loesung
import json
from dataclasses import dataclass, asdict

FELDER = ["umgebung", "url", "timeout"]

@dataclass(frozen=True)
class Konfig:
    umgebung: str
    url: str
    timeout: int = 30

def aus_json(text):
    daten = json.loads(text)
    for name in daten:
        if name not in FELDER:
            raise ValueError(f"unbekanntes Feld: {name}")
    for name in ["umgebung", "url"]:
        if name not in daten:
            raise ValueError(f"Pflichtfeld fehlt: {name}")
    return Konfig(daten["umgebung"], daten["url"], daten.get("timeout", 30))

def als_json(konfig):
    return json.dumps(asdict(konfig))

k = aus_json('{"umgebung": "test", "url": "https://test.example.com"}')
print(k)
print(als_json(k))
try:
    k.timeout = 5
except AttributeError:
    print("unveränderlich")
```

```python falsch
import json
from dataclasses import dataclass, asdict

FELDER = ["umgebung", "url", "timeout"]

@dataclass
class Konfig:
    umgebung: str
    url: str
    timeout: int = 30

def aus_json(text):
    daten = json.loads(text)
    for name in daten:
        if name not in FELDER:
            raise ValueError(f"unbekanntes Feld: {name}")
    for name in ["umgebung", "url"]:
        if name not in daten:
            raise ValueError(f"Pflichtfeld fehlt: {name}")
    return Konfig(daten["umgebung"], daten["url"], daten.get("timeout", 30))

def als_json(konfig):
    return json.dumps(asdict(konfig))

k = aus_json('{"umgebung": "test", "url": "https://test.example.com"}')
print(k)
print(als_json(k))
try:
    k.timeout = 5
except AttributeError:
    print("unveränderlich")
```

```python falsch
import json
from dataclasses import dataclass, asdict

@dataclass(frozen=True)
class Konfig:
    umgebung: str
    url: str
    timeout: int = 30

def aus_json(text):
    daten = json.loads(text)
    for name in ["umgebung", "url"]:
        if name not in daten:
            raise ValueError(f"Pflichtfeld fehlt: {name}")
    return Konfig(daten["umgebung"], daten["url"], daten.get("timeout", 30))

def als_json(konfig):
    return json.dumps(asdict(konfig))

k = aus_json('{"umgebung": "test", "url": "https://test.example.com"}')
print(k)
print(als_json(k))
try:
    k.timeout = 5
except AttributeError:
    print("unveränderlich")
```

```python falsch
import json
from dataclasses import dataclass, asdict

FELDER = ["umgebung", "url", "timeout"]

@dataclass(frozen=True)
class Konfig:
    umgebung: str
    url: str
    timeout: int = 30

def aus_json(text):
    daten = json.loads(text)
    for name in ["umgebung", "url"]:
        if name not in daten:
            raise ValueError(f"Pflichtfeld fehlt: {name}")
    for name in daten:
        if name not in FELDER:
            raise ValueError(f"unbekanntes Feld: {name}")
    return Konfig(daten["umgebung"], daten["url"], daten.get("timeout", 30))

def als_json(konfig):
    return json.dumps(asdict(konfig))

k = aus_json('{"umgebung": "test", "url": "https://test.example.com"}')
print(k)
print(als_json(k))
try:
    k.timeout = 5
except AttributeError:
    print("unveränderlich")
```

```python richtig
import json
from dataclasses import dataclass, asdict

@dataclass(frozen=True)
class Konfig:
    umgebung: str
    url: str
    timeout: int = 30

ERLAUBT = {"umgebung", "url", "timeout"}

def aus_json(text):
    daten = json.loads(text)
    unbekannt = []
    for name in daten:
        if name not in ERLAUBT:
            unbekannt.append(name)
    if unbekannt:
        raise ValueError("unbekanntes Feld: " + unbekannt[0])
    fehlend = []
    for name in ["umgebung", "url"]:
        if name not in daten:
            fehlend.append(name)
    if fehlend:
        raise ValueError("Pflichtfeld fehlt: " + fehlend[0])
    return Konfig(umgebung=daten["umgebung"], url=daten["url"], timeout=daten.get("timeout", 30))

def als_json(konfig):
    return json.dumps(asdict(konfig))

k = aus_json('{"umgebung": "test", "url": "https://test.example.com"}')
print(k)
print(als_json(k))
try:
    k.timeout = 5
except AttributeError:
    print("unveränderlich")
```

```markdown merksatz
Was einmal geprüft ist und sich nicht mehr ändern soll, bekommt `frozen=True`. Dann kann es auch kein Test versehentlich verbiegen.
```

## Wofür in Robot Framework? {id=wofuer-in-robot-framework typ=robot}

Keywords dürfen Objekte zurückgeben. Eine dataclass ist dafür ideal: Ihre Felder erreichst du in Robot Framework mit Punkt, und ihre lesbare Ausgabe erscheint im Log.

```python
# umgebungen.py
from dataclasses import dataclass

@dataclass
class Umgebung:
    name: str
    url: str
    timeout: int = 30

def hole_umgebung(name):
    return Umgebung(name, f"https://{name}.example.com")
```

```robot
*** Settings ***
Library    umgebungen.py

*** Test Cases ***
Testumgebung hat den Standard-Timeout
    ${umgebung}=    Hole Umgebung    test
    Should Be Equal As Integers    ${umgebung.timeout}    30
    Log    ${umgebung}
```

`${umgebung.timeout}` liest das Feld wie `umgebung.timeout` in Python. `Log` schreibt `Umgebung(name='test', url='https://test.example.com', timeout=30)` ins Log. Mit einer normalen Klasse stünde dort nur `<umgebungen.Umgebung object at 0x...>`.

## Wiederholung {typ=karten}

```python karte
from dataclasses import dataclass

@dataclass
class Punkt:
    x: int
    y: int = 0

print(Punkt(3))
```

```python karte
from dataclasses import dataclass

@dataclass
class Host:
    name: str

print(Host("dev") == Host("dev"), Host("dev") == Host("test"))
```

```python karte
from dataclasses import dataclass, field

@dataclass
class Gruppe:
    namen: list = field(default_factory=list)

a = Gruppe()
b = Gruppe()
a.namen.append("x")
print(a.namen, b.namen)
```

## Einstufung: dataclass vergleichen {id=einstufung-dataclass-vergleichen typ=vorhersage zweck=einstufung}

Was gibt der Code aus?

```python code
from dataclasses import dataclass

@dataclass
class Port:
    host: str
    nummer: int = 443

a = Port("api")
b = Port("api", 443)
print(a == b, a)
```

```text denkfehler
False Port(host='api', nummer=443)
---
Eine dataclass vergleicht die Inhalte. Beide haben `api` und 443.
```

```text denkfehler
True Port(api, 443)
---
Die Ausgabe nennt die Felder mit Namen: `host='api', nummer=443`.
```

## Einstufung: dataclass anlegen {id=einstufung-dataclass-anlegen typ=luecke zweck=einstufung}

**Aufgabe:** Aus der Klasse soll eine dataclass werden. Ersetze die Lücke durch die fehlende Zeile.

```python start
from dataclasses import dataclass

___
class Benutzer:
    name: str
    rolle: str = "leser"

b = Benutzer("anna")
print(b)
```

```python check
pruefe(ausgabe.strip() == "Benutzer(name='anna', rolle='leser')", f"Die Ausgabe passt noch nicht: {ausgabe.strip()}")
```

```python loesung
from dataclasses import dataclass

@dataclass
class Benutzer:
    name: str
    rolle: str = "leser"

b = Benutzer("anna")
print(b)
```

```python falsch
from dataclasses import dataclass

# dataclass
class Benutzer:
    name: str
    rolle: str = "leser"

b = Benutzer("anna")
print(b)
```

```python falsch
from dataclasses import dataclass

dataclass
class Benutzer:
    name: str
    rolle: str = "leser"

b = Benutzer("anna")
print(b)
```
