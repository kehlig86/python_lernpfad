---
titel: Methoden und Zustand
dauer_min: 25
version: 1
fuehrt_ein: [self, zustand]
ziele:
  - Methoden schreiben, die mit self auf die Attribute ihres Objekts zugreifen
  - Den Zustand eines Objekts über mehrere Methodenaufrufe verfolgen
  - Ungültige Aufrufe abhängig vom Zustand mit einem Fehler ablehnen
---

## Daten und Verhalten zusammen {id=daten-und-verhalten typ=info niveau=einstieg}

Eine **Methode** ist eine Funktion, die in der Klasse steht und mit den Daten ihres Objekts arbeitet. Du kennst Methoden schon: `text.upper()` ist eine Methode der Klasse `str`.

```python
class Testfall:
    def __init__(self, name):
        self.name = name
        self.status = "offen"

    def bestehe(self):
        self.status = "bestanden"

t = Testfall("login")
t.bestehe()
print(t.status)    # bestanden
```

`t.bestehe()` ruft die Methode für das Objekt `t` auf. In der Methode ist `self` genau dieses Objekt. Die Änderung bleibt im Objekt gespeichert: Das ist sein **Zustand**.

## self, Methoden und Zustand {id=self-methoden-zustand typ=info}

Jede Methode bekommt als ersten Parameter `self`. Beim Aufruf schreibst du das Objekt vor den Punkt, Python reicht es als `self` hinein: `t.abschliessen("PASS")` wird zu `Testfall.abschliessen(t, "PASS")`.

Methoden können:

- **Attribute lesen** und etwas zurückgeben: `return self.status == "offen"`.
- **Attribute ändern**, also den Zustand: `self.versuche += 1`.
- **andere Methoden aufrufen**, ebenfalls über `self`: `self.abschliessen("FAIL")`.

Der Zustand bleibt zwischen den Aufrufen erhalten. Ein Objekt merkt sich, was mit ihm passiert ist. Darin liegt der Unterschied zu einer Funktion, die nach jedem Aufruf alles vergisst.

Die Klammern beim Aufruf sind wichtig. `t.ist_offen()` ruft die Methode auf und liefert `True` oder `False`. `t.ist_offen` ohne Klammern ist die Methode selbst, und die gilt in einem `if` immer als wahr.

```markdown hintergrund
Vergisst du `self` in der Parameterliste, meldet Python beim Aufruf etwas wie `bestehe() takes 0 positional arguments but 1 was given`. Das eine Argument ist das Objekt, das Python automatisch übergibt.

Methoden mit doppelten Unterstrichen wie `__init__` ruft Python selbst auf. Methoden mit **einem** Unterstrich am Anfang, etwa `_pruefe`, sind eine Absprache: nur für den Gebrauch innerhalb der Klasse gedacht.
```

## Was gibt der Code aus? {id=was-gibt-der-code-aus typ=vorhersage}

Zwei Zähler, mehrere Aufrufe. Was erscheint?

```python code
class Zaehler:
    def __init__(self, name):
        self.name = name
        self.wert = 0

    def erhoehe(self, schritt=1):
        self.wert += schritt
        return self.wert

    def zuruecksetzen(self):
        self.wert = 0

fehler = Zaehler("fehler")
warnungen = Zaehler("warnungen")
fehler.erhoehe()
fehler.erhoehe(2)
warnungen.erhoehe()
print(fehler.name, fehler.wert)
fehler.zuruecksetzen()
print(fehler.wert, warnungen.wert, warnungen.erhoehe())
```

```text denkfehler
fehler 3
0 0 1
---
`zuruecksetzen` ändert nur das Objekt, für das es aufgerufen wird. `warnungen` behält seine 1.
```

```text denkfehler
fehler 3
0 2 2
---
Die Werte in `print` werden von links nach rechts ermittelt. `warnungen.wert` ist noch 1, erst danach erhöht `erhoehe()` auf 2.
```

```text tipp
Führ für `fehler` und `warnungen` getrennt Buch: Wie ändert jeder Aufruf `wert`?
```

```text tipp
Jedes Objekt hat seinen eigenen `wert`. In einem `print` mit mehreren Werten wird von links nach rechts ausgewertet.
```

```markdown erklaerung
`fehler` zählt 1 + 2 = 3 und wird dann auf 0 gesetzt. `warnungen` steht auf 1, `erhoehe()` macht daraus 2 und gibt das zurück.
```

## Zustand ändern {id=zustand-aendern typ=vorhersage niveau=einstieg}

Was gibt der Code aus?

```python code
class Testfall:
    def __init__(self, name):
        self.name = name
        self.status = "offen"

    def bestehe(self):
        self.status = "bestanden"

t = Testfall("login")
print(t.status)
t.bestehe()
print(t.status)
```

```text denkfehler
bestanden
bestanden
---
Beim ersten `print` wurde `bestehe()` noch nicht aufgerufen. Der Status ist noch `offen`.
```

```text denkfehler
offen
offen
---
`bestehe()` ändert `self.status`, und das ist das Attribut von `t`.
```

```text tipp
Achte auf die Reihenfolge: Wann wird `bestehe()` aufgerufen, vor oder nach dem ersten `print`?
```

```text tipp
`bestehe()` ändert `self.status` des Objekts `t`.
```

```markdown erklaerung
Erst ist der Status `offen`, wie in `__init__` gesetzt. Nach `t.bestehe()` ist er `bestanden`.
```

## Fehler finden: alle sind offen {id=fehler-finden-alle-offen typ=bug}

Zwei der drei Testfälle sind abgeschlossen. Trotzdem meldet das Skript alle drei als offen.

**Aufgabe:** Führe den Code aus. Sieh dir die Bedingung im `if` genau an und repariere sie.

```python start
class Testfall:
    def __init__(self, name):
        self.name = name
        self.status = "offen"

    def ist_offen(self):
        return self.status == "offen"

    def abschliessen(self, status):
        self.status = status

faelle = [Testfall("login"), Testfall("suche"), Testfall("export")]
faelle[0].abschliessen("PASS")
faelle[2].abschliessen("FAIL")
offen = []
for t in faelle:
    if t.ist_offen:
        offen.append(t.name)
print("Offen:", offen)
```

```text tipp
`t.ist_offen` ohne Klammern ist die Methode selbst, nicht ihr Ergebnis. Eine Methode gilt in einer Bedingung immer als wahr.
```

```text tipp
Erst `t.ist_offen()` mit Klammern ruft die Methode auf.
```

```python check
pruefe("Offen: ['suche']" in ausgabe, f"Nur suche ist noch offen. Ausgabe: {ausgabe.strip()}")
fall = nochmal(faelle=[Testfall("a"), Testfall("b"), Testfall("c")])
pruefe(fall.offen == ["b"], f"Mit anderen Testfällen kommt {fall.offen!r} heraus.")
```

```python loesung
class Testfall:
    def __init__(self, name):
        self.name = name
        self.status = "offen"

    def ist_offen(self):
        return self.status == "offen"

    def abschliessen(self, status):
        self.status = status

faelle = [Testfall("login"), Testfall("suche"), Testfall("export")]
faelle[0].abschliessen("PASS")
faelle[2].abschliessen("FAIL")
offen = []
for t in faelle:
    if t.ist_offen():
        offen.append(t.name)
print("Offen:", offen)
```

```python falsch
class Testfall:
    def __init__(self, name):
        self.name = name
        self.status = "offen"

    def ist_offen(self):
        return self.status == "offen"

    def abschliessen(self, status):
        self.status = status

faelle = [Testfall("login"), Testfall("suche"), Testfall("export")]
faelle[0].abschliessen("PASS")
faelle[2].abschliessen("FAIL")
offen = []
for t in faelle:
    if t.ist_offen == True:
        offen.append(t.name)
print("Offen:", offen)
```

```python falsch
class Testfall:
    def __init__(self, name):
        self.name = name
        self.status = "offen"

    def ist_offen(self):
        return self.status == "offen"

    def abschliessen(self, status):
        self.status = status

faelle = [Testfall("login"), Testfall("suche"), Testfall("export")]
faelle[0].abschliessen("PASS")
faelle[2].abschliessen("FAIL")
offen = []
for t in faelle:
    if not t.ist_offen:
        offen.append(t.name)
print("Offen:", offen)
```

```markdown merksatz
Methoden ruft man mit Klammern auf, auch ohne Argumente: `t.ist_offen()`. Ohne Klammern ist es die Methode selbst, und die ist immer wahr.
```

## Versuche mitzählen {id=versuche-mitzaehlen typ=aendern}

Flackernde Tests sollen auffallen. Dafür soll jeder Testfall mitzählen, wie oft er abgeschlossen wurde.

**Aufgabe:** Ergänze das Attribut `versuche`, das bei jedem neuen Testfall mit 0 beginnt. Jeder Aufruf von `abschliessen` erhöht es um 1. Gib in der letzten Zeile zusätzlich die Versuche aus: `login PASS 2`.

```python start
class Testfall:
    def __init__(self, name):
        self.name = name
        self.status = "offen"

    def abschliessen(self, status):
        self.status = status

t = Testfall("login")
t.abschliessen("FAIL")
t.abschliessen("PASS")
print(t.name, t.status)
```

```text tipp
Der Startwert gehört in `__init__`: `self.versuche = 0`. Dort entsteht das Attribut für jedes neue Objekt.
```

```text tipp
In `abschliessen` erhöhst du mit `self.versuche += 1`. Ohne `self.` wäre `versuche` eine lokale Variable der Methode.
```

```python check
pruefe("login PASS 2" in ausgabe, f"Ausgegeben werden soll login PASS 2, nicht {ausgabe.strip()!r}.")
a = Testfall("a")
b = Testfall("b")
pruefe(a.versuche == 0, "Ein neuer Testfall soll 0 Versuche haben.")
for status in ["FAIL", "FAIL", "PASS"]:
    a.abschliessen(status)
pruefe(a.versuche == 3, f"Nach drei Aufrufen soll versuche 3 sein, nicht {a.versuche}.")
pruefe(b.versuche == 0, "Jeder Testfall soll seine eigenen Versuche zählen.")
```

```python loesung
class Testfall:
    def __init__(self, name):
        self.name = name
        self.status = "offen"
        self.versuche = 0

    def abschliessen(self, status):
        self.status = status
        self.versuche += 1

t = Testfall("login")
t.abschliessen("FAIL")
t.abschliessen("PASS")
print(t.name, t.status, t.versuche)
```

```python falsch
class Testfall:
    def __init__(self, name):
        self.name = name
        self.status = "offen"

    def abschliessen(self, status):
        self.status = status
        self.versuche = 1

t = Testfall("login")
t.abschliessen("FAIL")
t.abschliessen("PASS")
print(t.name, t.status, t.versuche)
```

```python falsch
class Testfall:
    def __init__(self, name):
        self.name = name
        self.status = "offen"

    def abschliessen(self, status):
        self.status = status
        self.versuche += 1

t = Testfall("login")
t.abschliessen("FAIL")
t.abschliessen("PASS")
print(t.name, t.status, t.versuche)
```

```python falsch
class Testfall:
    def __init__(self, name):
        self.name = name
        self.status = "offen"
        self.versuche = 0

    def abschliessen(self, status):
        self.status = status
        versuche = self.versuche + 1

t = Testfall("login")
t.abschliessen("FAIL")
t.abschliessen("PASS")
print(t.name, t.status, t.versuche)
```

```markdown merksatz
Jedes Attribut bekommt seinen Startwert in `__init__`. Methoden ändern es danach über `self`, und das Objekt merkt es sich.
```

## Ergebnisse sammeln {id=ergebnisse-sammeln typ=schreiben}

Während eines Laufs sollen Ergebnisse in einem Objekt gesammelt werden, das auch gleich die Auswertung kennt.

**Aufgabe:** Schreib die Klasse `Ergebnisse`.

- `__init__` legt die leere Liste `liste` an.
- Die Methode `erfasse(name, status)` hängt das Tupel `(name, status)` an.
- Die Methode `fehlgeschlagen()` gibt die Namen mit Status `"FAIL"` zurück.
- Das Skript darunter soll ausgeben:

```ausgabe
3 ['suche', 'export']
```

```python start-einstieg
class Ergebnisse:
    def __init__(self):
        self.liste = []

    def erfasse(self, name, status):
        self.liste.append(___)

    def fehlgeschlagen(self):
        ergebnis = []
        for name, status in self.liste:
            if status == ___:
                ergebnis.append(name)
        return ergebnis

e = Ergebnisse()
e.erfasse("login", "PASS")
e.erfasse("suche", "FAIL")
e.erfasse("export", "FAIL")
print(len(e.liste), e.fehlgeschlagen())
```

```python start
# Klasse Ergebnisse

e = Ergebnisse()
e.erfasse("login", "PASS")
e.erfasse("suche", "FAIL")
e.erfasse("export", "FAIL")
print(len(e.liste), e.fehlgeschlagen())
```

```python start-sicher
# Dein Code
```

```text tipp
Ein Tupel aus zwei Werten schreibst du in Klammern: `(name, status)`. In `append(...)` brauchst du darum doppelte Klammern.
```

```text tipp
Die leere Liste gehört in `__init__`, damit jedes `Ergebnisse`-Objekt seine eigene bekommt.
```

```python check
pruefe("3 ['suche', 'export']" in ausgabe, f"Die Ausgabe passt noch nicht: {ausgabe.strip()}")
a = Ergebnisse()
b = Ergebnisse()
a.erfasse("x", "FAIL")
pruefe(a.liste == [("x", "FAIL")], f"Nach erfasse('x', 'FAIL') soll liste [('x', 'FAIL')] sein, nicht {a.liste!r}.")
pruefe(b.liste == [], "Jedes Ergebnisse-Objekt soll seine eigene Liste haben.")
pruefe(b.fehlgeschlagen() == [], "Ohne Ergebnisse soll fehlgeschlagen() eine leere Liste liefern.")
```

```python loesung
class Ergebnisse:
    def __init__(self):
        self.liste = []

    def erfasse(self, name, status):
        self.liste.append((name, status))

    def fehlgeschlagen(self):
        ergebnis = []
        for name, status in self.liste:
            if status == "FAIL":
                ergebnis.append(name)
        return ergebnis

e = Ergebnisse()
e.erfasse("login", "PASS")
e.erfasse("suche", "FAIL")
e.erfasse("export", "FAIL")
print(len(e.liste), e.fehlgeschlagen())
```

```python falsch
class Ergebnisse:
    liste = []

    def erfasse(self, name, status):
        self.liste.append((name, status))

    def fehlgeschlagen(self):
        ergebnis = []
        for name, status in self.liste:
            if status == "FAIL":
                ergebnis.append(name)
        return ergebnis

e = Ergebnisse()
e.erfasse("login", "PASS")
e.erfasse("suche", "FAIL")
e.erfasse("export", "FAIL")
print(len(e.liste), e.fehlgeschlagen())
```

```python falsch
class Ergebnisse:
    def __init__(self):
        self.liste = []

    def erfasse(self, name, status):
        self.liste.append((name, status))

    def fehlgeschlagen(self):
        auswahl = []
        for name, status in self.liste:
            if status == "FAIL":
                auswahl.append(name)
        print(auswahl)

e = Ergebnisse()
e.erfasse("login", "PASS")
e.erfasse("suche", "FAIL")
e.erfasse("export", "FAIL")
print(len(e.liste), e.fehlgeschlagen())
```

```python falsch
class Ergebnisse:
    def __init__(self):
        self.liste = []

    def erfasse(self, name, status):
        self.liste = [(name, status)]

    def fehlgeschlagen(self):
        ergebnis = []
        for name, status in self.liste:
            if status == "FAIL":
                ergebnis.append(name)
        return ergebnis

e = Ergebnisse()
e.erfasse("login", "PASS")
e.erfasse("suche", "FAIL")
e.erfasse("export", "FAIL")
print(len(e.liste), e.fehlgeschlagen())
```

```python richtig
class Ergebnisse:
    def __init__(self):
        self.liste = []

    def erfasse(self, name, status):
        eintrag = (name, status)
        self.liste.append(eintrag)

    def fehlgeschlagen(self):
        namen = []
        for name, status in self.liste:
            if status == "FAIL":
                namen.append(name)
        return namen

e = Ergebnisse()
e.erfasse("login", "PASS")
e.erfasse("suche", "FAIL")
e.erfasse("export", "FAIL")
print(len(e.liste), e.fehlgeschlagen())
```

```markdown merksatz
Ein Objekt kann Daten sammeln und sie selbst auswerten. Wer es benutzt, ruft nur Methoden auf und muss nicht wissen, wie die Daten darin liegen.
```

## Herausforderung: Ein Testlauf mit Zuständen {id=herausforderung-zustaende typ=schreiben niveau=sicher}

Ein Testlauf durchläuft die Zustände `bereit`, `laeuft` und `beendet`. Nicht jeder Schritt passt zu jedem Zustand.

**Aufgabe:** Schreib die Klasse `Testlauf`:

- `Testlauf(name)`: Attribute `name`, `status = "bereit"` und das leere Dictionary `ergebnisse`.
- `starte()`: nur im Status `bereit` erlaubt, setzt `laeuft`.
- `erfasse(test, ergebnis)`: nur im Status `laeuft` erlaubt, speichert `ergebnisse[test] = ergebnis`.
- `beende()`: nur im Status `laeuft` erlaubt, setzt `beendet` und gibt `"<name>: <anzahl> Tests, <fails> FAIL"` zurück.

Ist ein Schritt im aktuellen Status nicht erlaubt, löst die Methode `RuntimeError("<name>: <methode> geht nicht im Status <status>")` aus. Das Skript darunter soll ausgeben:

```ausgabe
nachtlauf: 2 Tests, 1 FAIL
Fehler: nachtlauf: erfasse geht nicht im Status beendet
```

```python start
# Klasse Testlauf

lauf = Testlauf("nachtlauf")
lauf.starte()
lauf.erfasse("login", "PASS")
lauf.erfasse("suche", "FAIL")
print(lauf.beende())
try:
    lauf.erfasse("export", "PASS")
except RuntimeError as fehler:
    print("Fehler:", fehler)
```

```text tipp
Jede der drei Methoden beginnt mit derselben Art Prüfung. Eine kleine Hilfsmethode `_erlaubt(self, methode, status)` kann sie für alle erledigen und bei Bedarf den Fehler auslösen.
```

```text tipp
Die Zahl der Fehlschläge zählst du mit `list(self.ergebnisse.values()).count("FAIL")`.
```

```python check
zeilen = zeilen_von(ausgabe)
pruefe(zeilen == ["nachtlauf: 2 Tests, 1 FAIL", "Fehler: nachtlauf: erfasse geht nicht im Status beendet"], f"Die Ausgabe passt noch nicht: {zeilen}")
def meldung(aufruf):
    try:
        aufruf()
    except RuntimeError as fehler:
        return str(fehler)
    return None
x = Testlauf("x")
pruefe((x.status, x.ergebnisse) == ("bereit", {}), "Ein neuer Testlauf soll den Status bereit und leere Ergebnisse haben.")
pruefe(meldung(lambda: x.erfasse("a", "PASS")) == "x: erfasse geht nicht im Status bereit", "erfasse vor starte soll abgelehnt werden.")
pruefe(meldung(x.beende) == "x: beende geht nicht im Status bereit", "beende vor starte soll abgelehnt werden.")
x.starte()
pruefe(x.status == "laeuft", "Nach starte soll der Status laeuft sein.")
pruefe(meldung(x.starte) == "x: starte geht nicht im Status laeuft", "Ein zweites starte soll abgelehnt werden.")
x.erfasse("a", "FAIL")
x.erfasse("b", "FAIL")
pruefe(x.beende() == "x: 2 Tests, 2 FAIL", "beende soll die Zusammenfassung zurückgeben.")
pruefe(x.status == "beendet", "Nach beende soll der Status beendet sein.")
pruefe(meldung(x.beende) == "x: beende geht nicht im Status beendet", "Ein zweites beende soll abgelehnt werden.")
```

```python loesung
class Testlauf:
    def __init__(self, name):
        self.name = name
        self.status = "bereit"
        self.ergebnisse = {}

    def _erlaubt(self, methode, status):
        if self.status != status:
            raise RuntimeError(f"{self.name}: {methode} geht nicht im Status {self.status}")

    def starte(self):
        self._erlaubt("starte", "bereit")
        self.status = "laeuft"

    def erfasse(self, test, ergebnis):
        self._erlaubt("erfasse", "laeuft")
        self.ergebnisse[test] = ergebnis

    def beende(self):
        self._erlaubt("beende", "laeuft")
        self.status = "beendet"
        fails = list(self.ergebnisse.values()).count("FAIL")
        return f"{self.name}: {len(self.ergebnisse)} Tests, {fails} FAIL"

lauf = Testlauf("nachtlauf")
lauf.starte()
lauf.erfasse("login", "PASS")
lauf.erfasse("suche", "FAIL")
print(lauf.beende())
try:
    lauf.erfasse("export", "PASS")
except RuntimeError as fehler:
    print("Fehler:", fehler)
```

```python falsch
class Testlauf:
    def __init__(self, name):
        self.name = name
        self.status = "bereit"
        self.ergebnisse = {}

    def starte(self):
        self.status = "laeuft"

    def erfasse(self, test, ergebnis):
        if self.status != "laeuft":
            raise RuntimeError(f"{self.name}: erfasse geht nicht im Status {self.status}")
        self.ergebnisse[test] = ergebnis

    def beende(self):
        self.status = "beendet"
        fails = list(self.ergebnisse.values()).count("FAIL")
        return f"{self.name}: {len(self.ergebnisse)} Tests, {fails} FAIL"

lauf = Testlauf("nachtlauf")
lauf.starte()
lauf.erfasse("login", "PASS")
lauf.erfasse("suche", "FAIL")
print(lauf.beende())
try:
    lauf.erfasse("export", "PASS")
except RuntimeError as fehler:
    print("Fehler:", fehler)
```

```python falsch
class Testlauf:
    def __init__(self, name):
        self.name = name
        self.status = "bereit"
        self.ergebnisse = {}

    def _erlaubt(self, methode, status):
        if self.status != status:
            raise RuntimeError(f"{self.name}: {methode} geht nicht im Status {self.status}")

    def starte(self):
        self._erlaubt("starte", "bereit")
        self.status = "laeuft"

    def erfasse(self, test, ergebnis):
        self._erlaubt("erfasse", "laeuft")
        self.ergebnisse[test] = ergebnis

    def beende(self):
        self.status = "beendet"
        self._erlaubt("beende", "laeuft")
        fails = list(self.ergebnisse.values()).count("FAIL")
        return f"{self.name}: {len(self.ergebnisse)} Tests, {fails} FAIL"

lauf = Testlauf("nachtlauf")
lauf.starte()
lauf.erfasse("login", "PASS")
lauf.erfasse("suche", "FAIL")
print(lauf.beende())
try:
    lauf.erfasse("export", "PASS")
except RuntimeError as fehler:
    print("Fehler:", fehler)
```

```python falsch
class Testlauf:
    def __init__(self, name):
        self.name = name
        self.status = "bereit"
        self.ergebnisse = {}

    def _erlaubt(self, methode, status):
        if self.status != status:
            raise RuntimeError(f"{self.name}: {methode} geht nicht im Status {status}")

    def starte(self):
        self._erlaubt("starte", "bereit")
        self.status = "laeuft"

    def erfasse(self, test, ergebnis):
        self._erlaubt("erfasse", "laeuft")
        self.ergebnisse[test] = ergebnis

    def beende(self):
        self._erlaubt("beende", "laeuft")
        self.status = "beendet"
        fails = list(self.ergebnisse.values()).count("FAIL")
        return f"{self.name}: {len(self.ergebnisse)} Tests, {fails} FAIL"

lauf = Testlauf("nachtlauf")
lauf.starte()
lauf.erfasse("login", "PASS")
lauf.erfasse("suche", "FAIL")
print(lauf.beende())
try:
    lauf.erfasse("export", "PASS")
except RuntimeError as fehler:
    print("Fehler:", fehler)
```

```python richtig
class Testlauf:
    def __init__(self, name):
        self.name = name
        self.status = "bereit"
        self.ergebnisse = {}

    def _fehler(self, methode):
        return RuntimeError(f"{self.name}: {methode} geht nicht im Status {self.status}")

    def starte(self):
        if self.status != "bereit":
            raise self._fehler("starte")
        self.status = "laeuft"

    def erfasse(self, test, ergebnis):
        if self.status != "laeuft":
            raise self._fehler("erfasse")
        self.ergebnisse[test] = ergebnis

    def beende(self):
        if self.status != "laeuft":
            raise self._fehler("beende")
        self.status = "beendet"
        auswahl = []
        for e in self.ergebnisse.values():
            if e == "FAIL":
                auswahl.append(e)
        fails = len(auswahl)
        return f"{self.name}: {len(self.ergebnisse)} Tests, {fails} FAIL"

lauf = Testlauf("nachtlauf")
lauf.starte()
lauf.erfasse("login", "PASS")
lauf.erfasse("suche", "FAIL")
print(lauf.beende())
try:
    lauf.erfasse("export", "PASS")
except RuntimeError as fehler:
    print("Fehler:", fehler)
```

```markdown merksatz
Ein Objekt mit Zustand prüft zuerst, ob der gewünschte Schritt gerade erlaubt ist, und ändert erst dann etwas. So kommt es nie in einen unsinnigen Zustand.
```

## Wofür in Robot Framework? {id=wofuer-in-robot-framework typ=robot}

In einer Library-Klasse wird jede Methode ohne Unterstrich am Anfang zum Keyword. Aus `erfasse` wird `Erfasse`, aus `fehlgeschlagen_sollte_leer_sein` wird `Fehlgeschlagen Sollte Leer Sein`:

```python
# Ergebnisse.py
class Ergebnisse:
    ROBOT_LIBRARY_SCOPE = "SUITE"

    def __init__(self):
        self.liste = []

    def erfasse(self, name, status):
        self.liste.append((name, status))

    def fehlgeschlagen_sollte_leer_sein(self):
        fehler = []
        for name, status in self.liste:
            if status == "FAIL":
                fehler.append(name)
        if fehler:
            raise AssertionError(f"Fehlgeschlagen: {fehler}")
```

```robot
*** Settings ***
Library    Ergebnisse.py

*** Test Cases ***
Login prüfen
    Erfasse    login    PASS

Auswertung
    Fehlgeschlagen Sollte Leer Sein
```

`ROBOT_LIBRARY_SCOPE` legt fest, wie lange ein Objekt lebt. Ohne Angabe gilt `TEST`: Jeder Test bekommt ein neues Objekt, und der Zustand ist danach weg. Mit `SUITE` teilen sich alle Tests einer Suite ein Objekt. Nur so sieht die `Auswertung`, was `Login prüfen` erfasst hat.

Das Beispiel zeigt nur, wie lange das Objekt lebt. In echten Suiten sollte kein Test vom vorigen abhängen: Läuft `Auswertung` allein oder in anderer Reihenfolge, fehlt ihr der Stand. Wie Setup und Teardown das sauber lösen, zeigt der Block „Ablauf und Organisation“.

## Wiederholung {typ=karten}

```python karte
class Stapel:
    def __init__(self):
        self.teile = []

    def lege(self, teil):
        self.teile.append(teil)

s = Stapel()
s.lege("a")
s.lege("b")
print(s.teile)
```

```python karte
class Schalter:
    def __init__(self):
        self.an = False

    def umschalten(self):
        self.an = not self.an

s = Schalter()
s.umschalten()
s.umschalten()
s.umschalten()
print(s.an)
```

```python karte
class Konto:
    def __init__(self):
        self.stand = 0

    def buche(self, betrag):
        self.stand += betrag
        return self.stand

k = Konto()
k.buche(50)
print(k.buche(-20))
```

## Einstufung: Ampel {id=einstufung-ampel typ=vorhersage zweck=einstufung}

Was gibt der Code aus?

```python code
class Ampel:
    def __init__(self):
        self.farbe = "rot"

    def weiter(self):
        if self.farbe == "rot":
            self.farbe = "grün"
        else:
            self.farbe = "rot"
        return self.farbe

a = Ampel()
a.weiter()
print(a.weiter(), a.farbe)
```

```text denkfehler
grün grün
---
Der erste Aufruf von `weiter()` hat die Ampel schon auf grün gestellt. Der zweite stellt sie zurück auf rot.
```

```text denkfehler
rot grün
---
Die Werte werden von links nach rechts ermittelt. Wenn `a.farbe` gelesen wird, hat `weiter()` schon auf rot gestellt.
```

## Einstufung: Zustand ändern {id=einstufung-zustand-aendern typ=luecke zweck=einstufung}

**Aufgabe:** Jeder Aufruf von `erhoehe` soll den Zähler des Objekts um 1 erhöhen. Ersetze die Lücke.

```python start
class Zaehler:
    def __init__(self):
        self.wert = 0

    def erhoehe(self):
        ___ += 1

z = Zaehler()
z.erhoehe()
z.erhoehe()
print(z.wert)
```

```python check
pruefe(ausgabe.strip() == "2", "Nach zwei Aufrufen soll 2 erscheinen.")
a = Zaehler()
b = Zaehler()
a.erhoehe()
pruefe((a.wert, b.wert) == (1, 0), "Jeder Zähler soll für sich zählen.")
```

```python loesung
class Zaehler:
    def __init__(self):
        self.wert = 0

    def erhoehe(self):
        self.wert += 1

z = Zaehler()
z.erhoehe()
z.erhoehe()
print(z.wert)
```

```python falsch
class Zaehler:
    def __init__(self):
        self.wert = 0

    def erhoehe(self):
        wert += 1

z = Zaehler()
z.erhoehe()
z.erhoehe()
print(z.wert)
```

```python falsch
class Zaehler:
    def __init__(self):
        self.wert = 0

    def erhoehe(self):
        self.wert = 1

z = Zaehler()
z.erhoehe()
z.erhoehe()
print(z.wert)
```
