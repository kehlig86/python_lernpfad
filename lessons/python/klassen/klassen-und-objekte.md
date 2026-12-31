---
titel: Klassen und Objekte – eigene Datentypen bauen
dauer_min: 25
version: 1
fuehrt_ein: [klassen]
ziele:
  - Eine Klasse mit __init__ als Bauplan für Objekte schreiben
  - Objekte erzeugen und ihre Attribute lesen und ändern
  - Erkennen, dass jedes Objekt seine eigenen Attribute hat
---

## Bauplan und Exemplar {id=bauplan-und-exemplar typ=info niveau=einstieg}

Bisher hast du zusammengehörige Daten in Dictionaries gesteckt: `{"name": "dev", "url": "https://dev.example.com"}`. Eine **Klasse** ist ein Bauplan für solche Daten mit festen Namen. Jedes **Objekt** ist ein Exemplar, das nach diesem Bauplan gebaut ist.

```python
class Umgebung:
    def __init__(self, name, url):
        self.name = name
        self.url = url

dev = Umgebung("dev", "https://dev.example.com")
print(dev.url)    # https://dev.example.com
```

`Umgebung(...)` baut ein neues Objekt. Dabei läuft `__init__` und legt mit `self.name = name` die **Attribute** an. Mit `dev.url` liest du sie wieder.

## class, __init__ und self {id=class-init-self typ=info}

Die Teile einer Klasse im Überblick:

- `class Umgebung:` beginnt den Bauplan. Klassennamen schreibt man mit großem Anfangsbuchstaben, bei mehreren Wörtern zusammen: `TestLauf`.
- `__init__` ist eine Funktion in der Klasse, die beim Erzeugen automatisch läuft. Die doppelten Unterstriche zeigen: Python ruft sie selbst auf.
- `self` ist das Objekt, das gerade gebaut wird. Es steht immer als erster Parameter, beim Aufruf übergibst du es aber nicht: `Umgebung("dev", "...")` hat nur zwei Argumente.
- `self.url = url` legt das Attribut `url` am Objekt an. Ohne `self.` wäre `url` nur eine lokale Variable in `__init__` und danach weg.

Attribute liest und änderst du mit Punkt: `dev.url`, `dev.timeout = 60`. Jedes Objekt hat seine eigenen Attribute. Änderst du eines bei `dev`, bleibt `prod` unberührt.

Der Gewinn gegenüber einem Dictionary: Ein Tippfehler wie `dev.ulr` fällt sofort mit `AttributeError` auf, und der Editor kann dir die Attribute vorschlagen. Und alle Umgebungen haben garantiert dieselben Felder.

```markdown hintergrund
Klassen kennst du längst, ohne es zu wissen. `type("abc")` ergibt `<class 'str'>`: Jeder Text ist ein Objekt der Klasse `str`, und `upper` ist eine Funktion dieser Klasse. Genau das baust du jetzt selbst.

Gibst du ein eigenes Objekt mit `print` aus, erscheint nur etwas wie `<__main__.Umgebung object at 0x...>`. Wie man das lesbar macht, zeigt die Lektion „Wann lohnt sich eine Klasse?“.
```

## Was gibt der Code aus? {id=was-gibt-der-code-aus typ=vorhersage}

Zwei Umgebungen, eine wird geändert. Was erscheint?

```python code
class Umgebung:
    def __init__(self, name, url, timeout=30):
        self.name = name
        self.url = url
        self.timeout = timeout

dev = Umgebung("dev", "https://dev.example.com")
prod = Umgebung("prod", "https://example.com", 10)
dev.timeout = 60
print(dev.name, dev.timeout)
print(prod.name, prod.timeout)
print(type(prod).__name__)
```

```text denkfehler
dev 60
prod 60
Umgebung
---
Jedes Objekt hat eigene Attribute. `dev.timeout = 60` ändert nur `dev`.
```

```text denkfehler
dev 60
prod 10
dict
---
Ein Objekt ist kein Dictionary, sondern ein Exemplar seiner Klasse: `Umgebung`.
```

```text tipp
Schreib für `dev` und `prod` je eine kleine Tabelle mit `name`, `url` und `timeout`.
```

```text tipp
Jedes Objekt hat eigene Attribute, eine Änderung an `dev` betrifft `prod` nicht. Ohne Angabe gilt `timeout=30`.
```

```markdown erklaerung
`dev` bekommt erst den Standardwert 30 und dann 60. `prod` behält seine 10. Der Typ eines Objekts ist seine Klasse.
```

## Attribute lesen {id=attribute-lesen typ=vorhersage niveau=einstieg}

Was gibt der Code aus?

```python code
class Benutzer:
    def __init__(self, name, rolle):
        self.name = name
        self.rolle = rolle

anna = Benutzer("anna", "admin")
print(anna.name)
print(anna.rolle.upper())
```

```text denkfehler
name
rolle
---
`anna.name` liest den **Wert** des Attributs, nicht seinen Namen.
```

```text denkfehler
anna
admin
---
`anna.rolle` ist ein ganz normaler Text. `upper()` macht daraus `ADMIN`.
```

```text tipp
Was wurde beim Erzeugen von `anna` in `self.name` und `self.rolle` gespeichert?
```

```text tipp
`anna.name` liefert den gespeicherten Wert. `.upper()` macht einen Text groß.
```

```markdown erklaerung
`anna.name` ist `"anna"`, `anna.rolle` ist `"admin"`, und darauf wirkt `upper()` wie auf jeden Text.
```

## Fehler finden: verlorenes Attribut {id=fehler-finden-attribut typ=bug}

Das Skript bricht mit `AttributeError` ab, obwohl `url` beim Erzeugen übergeben wird.

**Aufgabe:** Führe den Code aus und lies die Meldung. Repariere `__init__`, sodass jedes Objekt seine URL behält.

```python start
class Umgebung:
    def __init__(self, name, url):
        self.name = name
        url = url

test = Umgebung("test", "https://test.example.com")
print(test.name, test.url)
```

```text tipp
`url = url` weist den Parameter sich selbst zu. Das Objekt bekommt davon nichts mit.
```

```text tipp
Attribute legst du mit `self.` an: `self.url = url`.
```

```python check
pruefe("test https://test.example.com" in ausgabe, "Ausgegeben werden sollen Name und URL.")
pruefe(Umgebung("a", "https://a").url == "https://a", "Jedes Objekt soll seine eigene URL behalten.")
```

```python loesung
class Umgebung:
    def __init__(self, name, url):
        self.name = name
        self.url = url

test = Umgebung("test", "https://test.example.com")
print(test.name, test.url)
```

```python falsch
class Umgebung:
    def __init__(self, name, url):
        self.name = name
        self.adresse = url

test = Umgebung("test", "https://test.example.com")
print(test.name, test.url)
```

```python falsch
class Umgebung:
    def __init__(self, name, url):
        self.name = name
        self.url = name

test = Umgebung("test", "https://test.example.com")
print(test.name, test.url)
```

```markdown merksatz
Nur was mit `self.` gespeichert wird, gehört zum Objekt. Alles andere in `__init__` ist nach dem Aufruf vergessen.
```

## Timeout als Attribut {id=timeout-als-attribut typ=aendern}

Jede Umgebung soll einen Timeout bekommen. Meist ist er 30 Sekunden, in Produktion kürzer.

**Aufgabe:** Ergänze in `__init__` den Parameter `timeout` mit dem Standardwert 30 und speichere ihn als Attribut. Erzeuge `prod` mit dem Timeout 10 und gib in beiden Zeilen zusätzlich den Timeout aus:

```ausgabe
dev https://dev.example.com 30
prod https://example.com 10
```

```python start
class Umgebung:
    def __init__(self, name, url):
        self.name = name
        self.url = url

dev = Umgebung("dev", "https://dev.example.com")
prod = Umgebung("prod", "https://example.com")
print(dev.name, dev.url)
print(prod.name, prod.url)
```

```text tipp
Standardwerte gehen in `__init__` wie bei jeder Funktion: `def __init__(self, name, url, timeout=30):`.
```

```text tipp
Vergiss `self.timeout = timeout` nicht, und hänge in beiden `print`-Aufrufen `….timeout` an.
```

```python check
zeilen = zeilen_von(ausgabe)
pruefe(zeilen == ["dev https://dev.example.com 30", "prod https://example.com 10"], f"Die Ausgabe passt noch nicht: {zeilen}")
pruefe(Umgebung("a", "b").timeout == 30, "Ohne Angabe soll der Timeout 30 sein.")
pruefe(Umgebung("a", "b", 5).timeout == 5, "Ein angegebener Timeout soll gespeichert werden.")
```

```python loesung
class Umgebung:
    def __init__(self, name, url, timeout=30):
        self.name = name
        self.url = url
        self.timeout = timeout

dev = Umgebung("dev", "https://dev.example.com")
prod = Umgebung("prod", "https://example.com", 10)
print(dev.name, dev.url, dev.timeout)
print(prod.name, prod.url, prod.timeout)
```

```python falsch
class Umgebung:
    def __init__(self, name, url, timeout):
        self.name = name
        self.url = url
        self.timeout = timeout

dev = Umgebung("dev", "https://dev.example.com")
prod = Umgebung("prod", "https://example.com", 10)
print(dev.name, dev.url, dev.timeout)
print(prod.name, prod.url, prod.timeout)
```

```python falsch
class Umgebung:
    def __init__(self, name, url, timeout=30):
        self.name = name
        self.url = url
        self.timeout = 30

dev = Umgebung("dev", "https://dev.example.com")
prod = Umgebung("prod", "https://example.com", 10)
print(dev.name, dev.url, dev.timeout)
print(prod.name, prod.url, prod.timeout)
```

```markdown merksatz
Parameter von `__init__` funktionieren wie bei jeder Funktion, Standardwerte inklusive. Zum Attribut werden sie erst durch `self.name = name`.
```

## Eine Klasse für Testfälle {id=klasse-fuer-testfaelle typ=schreiben}

Für die Testplanung sollen Testfälle als Objekte statt als Dictionaries geführt werden.

**Aufgabe:** Schreib die Klasse `Testfall`.

- `__init__` bekommt `name` und `prioritaet` mit dem Standardwert 2.
- Jedes neue Objekt hat die Attribute `name`, `prioritaet` und `status`, der immer mit `"offen"` beginnt.
- Das Skript darunter soll ausgeben:

```ausgabe
login: offen (P1)
suche: offen (P2)
```

```python start-einstieg
class Testfall:
    def __init__(self, name, prioritaet=2):
        self.name = ___
        self.prioritaet = prioritaet
        self.status = ___

faelle = [Testfall("login", 1), Testfall("suche")]
for t in faelle:
    print(f"{t.name}: {t.status} (P{t.prioritaet})")
```

```python start
# Klasse Testfall

faelle = [Testfall("login", 1), Testfall("suche")]
for t in faelle:
    print(f"{t.name}: {t.status} (P{t.prioritaet})")
```

```python start-sicher
# Dein Code
```

```text tipp
`status` ist kein Parameter. Du setzt ihn in `__init__` fest: `self.status = "offen"`.
```

```text tipp
Der Standardwert gehört in die Parameterliste: `def __init__(self, name, prioritaet=2):`.
```

```python check
zeilen = zeilen_von(ausgabe)
pruefe(zeilen == ["login: offen (P1)", "suche: offen (P2)"], f"Die Ausgabe passt noch nicht: {zeilen}")
a = Testfall("a")
b = Testfall("b", 3)
pruefe((a.name, a.prioritaet, a.status) == ("a", 2, "offen"), "Testfall('a') soll name 'a', prioritaet 2 und status 'offen' haben.")
pruefe(b.prioritaet == 3, "Eine angegebene Priorität soll gespeichert werden.")
a.status = "bestanden"
pruefe(b.status == "offen", "Jeder Testfall soll seinen eigenen Status haben.")
```

```python loesung
class Testfall:
    def __init__(self, name, prioritaet=2):
        self.name = name
        self.prioritaet = prioritaet
        self.status = "offen"

faelle = [Testfall("login", 1), Testfall("suche")]
for t in faelle:
    print(f"{t.name}: {t.status} (P{t.prioritaet})")
```

```python falsch
class Testfall:
    def __init__(self, name, prioritaet):
        self.name = name
        self.prioritaet = prioritaet
        self.status = "offen"

faelle = [Testfall("login", 1), Testfall("suche")]
for t in faelle:
    print(f"{t.name}: {t.status} (P{t.prioritaet})")
```

```python falsch
class Testfall:
    def __init__(self, name, prioritaet=2, status="offen"):
        self.name = name
        self.prioritaet = 2
        self.status = status

faelle = [Testfall("login", 1), Testfall("suche")]
for t in faelle:
    print(f"{t.name}: {t.status} (P{t.prioritaet})")
```

```python falsch
class Testfall:
    def __init__(self, name, prioritaet=2):
        self.name = name
        self.prioritaet = prioritaet

faelle = [Testfall("login", 1), Testfall("suche")]
for t in faelle:
    print(f"{t.name}: offen (P{t.prioritaet})")
```

```python richtig
class Testfall:
    def __init__(self, name, prioritaet=2):
        self.status = "offen"
        self.name = name
        self.prioritaet = prioritaet

faelle = []
faelle.append(Testfall("login", prioritaet=1))
faelle.append(Testfall("suche"))
for t in faelle:
    print(f"{t.name}: {t.status} (P{t.prioritaet})")
```

```markdown merksatz
`__init__` legt fest, welche Attribute jedes Objekt hat. Was nicht von außen kommt, wie ein Startstatus, setzt `__init__` selbst.
```

## Herausforderung: Ein Testlauf als Objekt {id=herausforderung-testlauf typ=schreiben niveau=sicher}

Ein Testlauf hat einen Namen und Ergebnisse. Häufig gebrauchte Zahlen soll er gleich beim Erzeugen ausrechnen.

**Aufgabe:** Schreib die Klasse `Lauf`. `__init__` bekommt `name` und `ergebnisse`, ein Dictionary von Testname auf `"PASS"` oder `"FAIL"`. Jedes Objekt hat danach:

- `name` und `ergebnisse` wie übergeben,
- `bestanden`: die Zahl der Tests mit `PASS`,
- `fehlgeschlagen`: eine Liste der Namen mit `FAIL`, in der Reihenfolge des Dictionaries.

Ist `ergebnisse` leer, löst `__init__` `ValueError("<name>: keine Ergebnisse")` aus. Für das Beispiel soll erscheinen:

```ausgabe
nachtlauf: 2 bestanden, fehlgeschlagen: ['suche']
```

```python start
ergebnisse = {"login": "PASS", "suche": "FAIL", "export": "PASS"}
# Dein Code
```

```text tipp
In `__init__` darfst du rechnen wie in jeder Funktion. Leg zuerst `self.bestanden = 0` und `self.fehlgeschlagen = []` an und geh dann die Ergebnisse durch.
```

```text tipp
Die Prüfung auf ein leeres Dictionary kommt ganz an den Anfang: `if not ergebnisse:`.
```

```python check
pruefe("nachtlauf: 2 bestanden, fehlgeschlagen: ['suche']" in ausgabe, f"Die Ausgabe passt noch nicht: {ausgabe.strip()}")
lauf = Lauf("x", {"a": "FAIL", "b": "FAIL", "c": "PASS"})
pruefe((lauf.name, lauf.bestanden, lauf.fehlgeschlagen) == ("x", 1, ["a", "b"]), "Lauf('x', ...) soll 1 bestanden und fehlgeschlagen ['a', 'b'] haben.")
pruefe(lauf.ergebnisse == {"a": "FAIL", "b": "FAIL", "c": "PASS"}, "Die Ergebnisse sollen als Attribut erhalten bleiben.")
pruefe(Lauf("y", {"a": "PASS"}).fehlgeschlagen == [], "Ohne Fehlschlag soll fehlgeschlagen eine leere Liste sein.")
try:
    Lauf("leer", {})
    meldung = None
except ValueError as fehler:
    meldung = str(fehler)
pruefe(meldung == "leer: keine Ergebnisse", f"Ohne Ergebnisse soll ValueError('leer: keine Ergebnisse') kommen, nicht {meldung!r}.")
```

```python loesung
ergebnisse = {"login": "PASS", "suche": "FAIL", "export": "PASS"}

class Lauf:
    def __init__(self, name, ergebnisse):
        if not ergebnisse:
            raise ValueError(f"{name}: keine Ergebnisse")
        self.name = name
        self.ergebnisse = ergebnisse
        self.bestanden = 0
        self.fehlgeschlagen = []
        for test, status in ergebnisse.items():
            if status == "PASS":
                self.bestanden += 1
            else:
                self.fehlgeschlagen.append(test)

lauf = Lauf("nachtlauf", ergebnisse)
print(f"{lauf.name}: {lauf.bestanden} bestanden, fehlgeschlagen: {lauf.fehlgeschlagen}")
```

```python falsch
ergebnisse = {"login": "PASS", "suche": "FAIL", "export": "PASS"}

class Lauf:
    def __init__(self, name, ergebnisse):
        self.name = name
        self.ergebnisse = ergebnisse
        self.bestanden = 0
        self.fehlgeschlagen = []
        for test, status in ergebnisse.items():
            if status == "PASS":
                self.bestanden += 1
            else:
                self.fehlgeschlagen.append(test)

lauf = Lauf("nachtlauf", ergebnisse)
print(f"{lauf.name}: {lauf.bestanden} bestanden, fehlgeschlagen: {lauf.fehlgeschlagen}")
```

```python falsch
ergebnisse = {"login": "PASS", "suche": "FAIL", "export": "PASS"}

class Lauf:
    def __init__(self, name, ergebnisse):
        if not ergebnisse:
            raise ValueError(f"{name}: keine Ergebnisse")
        self.name = name
        self.ergebnisse = ergebnisse
        bestanden = 0
        fehlgeschlagen = []
        for test, status in ergebnisse.items():
            if status == "PASS":
                bestanden += 1
            else:
                fehlgeschlagen.append(test)

lauf = Lauf("nachtlauf", ergebnisse)
print(f"{lauf.name}: {lauf.bestanden} bestanden, fehlgeschlagen: {lauf.fehlgeschlagen}")
```

```python falsch
ergebnisse = {"login": "PASS", "suche": "FAIL", "export": "PASS"}

class Lauf:
    def __init__(self, name, ergebnisse):
        if not ergebnisse:
            raise ValueError(f"{name}: keine Ergebnisse")
        self.name = name
        self.ergebnisse = ergebnisse
        self.bestanden = len(ergebnisse)
        auswahl = []
        for t in ergebnisse:
            if ergebnisse[t] == "FAIL":
                auswahl.append(t)
        self.fehlgeschlagen = auswahl

lauf = Lauf("nachtlauf", ergebnisse)
print(f"{lauf.name}: {lauf.bestanden} bestanden, fehlgeschlagen: {lauf.fehlgeschlagen}")
```

```python richtig
ergebnisse = {"login": "PASS", "suche": "FAIL", "export": "PASS"}

class Lauf:
    def __init__(self, name, ergebnisse):
        if len(ergebnisse) == 0:
            raise ValueError(name + ": keine Ergebnisse")
        self.name = name
        self.ergebnisse = ergebnisse
        self.fehlgeschlagen = []
        self.bestanden = 0
        for t, s in ergebnisse.items():
            if s == "FAIL":
                self.fehlgeschlagen.append(t)
            if s == "PASS":
                self.bestanden += 1

lauf = Lauf("nachtlauf", ergebnisse)
print(f"{lauf.name}: {lauf.bestanden} bestanden, fehlgeschlagen: {lauf.fehlgeschlagen}")
```

```markdown merksatz
`__init__` darf prüfen und rechnen. Ein Objekt, das ungültige Daten gleich beim Erzeugen ablehnt, ist danach immer in einem brauchbaren Zustand.
```

## Wofür in Robot Framework? {id=wofuer-in-robot-framework typ=robot}

Eine Python-Library für Robot Framework darf eine Klasse sein. Heißen Datei und Klasse gleich, erzeugt Robot Framework beim Import ein Objekt davon. Die Argumente hinter dem Dateinamen gehen an `__init__`:

```python
# Umgebung.py
class Umgebung:
    def __init__(self, name="test"):
        self.name = name
        self.url = f"https://{name}.example.com"
```

```robot
*** Settings ***
Library    Umgebung.py    dev
```

Diese Zeile entspricht `Umgebung("dev")` in Python. So bekommt eine ganze Suite ihre Umgebung bei der Einrichtung mit. Welche Keywords das Objekt anbietet, bestimmen seine Methoden. Die schreibst du in der Lektion „Methoden und Zustand“.

## Wiederholung {typ=karten}

```python karte
class Punkt:
    def __init__(self, x, y):
        self.x = x
        self.y = y

p = Punkt(2, 3)
print(p.x + p.y)
```

```python karte
class Zaehler:
    def __init__(self, start=0):
        self.wert = start

a = Zaehler()
b = Zaehler(5)
a.wert = a.wert + 1
print(a.wert, b.wert)
```

```python karte
class Host:
    def __init__(self, name):
        self.name = name

hosts = [Host("dev"), Host("test")]
auswahl = []
for h in hosts:
    auswahl.append(h.name)
print(auswahl)
```

## Einstufung: Zwei Objekte {id=einstufung-zwei-objekte typ=vorhersage zweck=einstufung}

Was gibt der Code aus?

```python code
class Server:
    def __init__(self, name, port=443):
        self.name = name
        self.port = port

a = Server("api")
b = Server("web", 8080)
b.port = b.port + 1
print(a.port, b.port, b.name)
```

```text denkfehler
443 8080 web
---
`b.port = b.port + 1` speichert den neuen Wert im Objekt: 8081.
```

```text denkfehler
8081 8081 web
---
Jedes Objekt hat seinen eigenen `port`. `a` behält den Standardwert 443.
```

## Einstufung: Attribut anlegen {id=einstufung-attribut-anlegen typ=luecke zweck=einstufung}

**Aufgabe:** Jedes `Benutzer`-Objekt soll seine Rolle als Attribut `rolle` behalten. Ersetze die Lücke.

```python start
class Benutzer:
    def __init__(self, name, rolle):
        self.name = name
        ___ = rolle

b = Benutzer("anna", "admin")
print(b.rolle)
```

```python check
pruefe("admin" in ausgabe, "Ausgegeben werden soll die Rolle admin.")
pruefe(Benutzer("x", "leser").rolle == "leser", "Jeder Benutzer soll seine eigene Rolle haben.")
```

```python loesung
class Benutzer:
    def __init__(self, name, rolle):
        self.name = name
        self.rolle = rolle

b = Benutzer("anna", "admin")
print(b.rolle)
```

```python falsch
class Benutzer:
    def __init__(self, name, rolle):
        self.name = name
        rolle = rolle

b = Benutzer("anna", "admin")
print(b.rolle)
```

```python falsch
class Benutzer:
    def __init__(self, name, rolle):
        self.name = name
        self.name = rolle

b = Benutzer("anna", "admin")
print(b.rolle)
```
