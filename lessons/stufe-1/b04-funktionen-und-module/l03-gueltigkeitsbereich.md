---
id: s1-b04-l03
titel: Gültigkeitsbereich – wo eine Variable gilt
stufe: 1
block: 4
block_titel: Funktionen und Module
nummer: 3
dauer_min: 25
version: 1
fuehrt_ein: [scope]
braucht: [print, strings, kommentare, variablen, zahlen, rechnen, bool, type, typumwandlung, objekte, methoden, f-strings, listen, index, len, in, listen-aendern, slicing, dict, get, tupel, sets, verschachtelt, vergleiche, bool-logik, if, einrueckung, for, range, while, schleifen-steuerung, zaehlmuster, assert, comprehensions, funktionen, return, parameter]
ziele:
  - Erklären, warum eine Variable aus einer Funktion außen nicht sichtbar ist
  - Erkennen, wann eine Funktion eine äußere Variable liest und wann sie eine eigene anlegt
  - Werte über Parameter und return weitergeben statt über globale Variablen
---

## Was in der Funktion bleibt {id=was-in-der-funktion-bleibt typ=info niveau=einstieg}

Eine Funktion ist wie ein eigener kleiner Raum. Was du darin anlegst, gibt es nur dort und nur, solange die Funktion läuft.

```python
def baue_url():
    url = "https://int.example.com"
    return url

baue_url()
print(url)   # NameError: name 'url' is not defined
```

`url` ist eine **lokale** Variable von `baue_url`. Draußen kennt sie niemand. Um das Ergebnis zu nutzen, fängst du den Rückgabewert auf: `url = baue_url()`.

## Lokal und global {id=lokal-und-global typ=info}

Welche Variable gemeint ist, hängt davon ab, wo sie steht. Das nennt man **Gültigkeitsbereich**:

| Wo | Was gilt |
| --- | --- |
| außerhalb jeder Funktion | **global**: überall lesbar |
| `=` innerhalb einer Funktion | **lokal**: eine neue Variable, nur in dieser Funktion |
| nur gelesen in einer Funktion | Python sucht erst lokal, dann global |

```python
umgebung = "INT"          # global

def zeige():
    print(umgebung)       # liest die globale: INT

def wechsle():
    umgebung = "QA"       # neue lokale, die globale bleibt INT
```

Mit `global umgebung` am Anfang einer Funktion kann sie die globale Variable ändern. Das macht Code aber schwer zu durchschauen. Besser: Werte kommen über **Parameter** hinein und über **return** hinaus.

```markdown hintergrund
Weist eine Funktion einem Namen irgendwo etwas zu, gilt er für die **ganze** Funktion als lokal, auch in den Zeilen davor. Darum bricht `zaehler = zaehler + 1` in einer Funktion ab: Rechts soll die lokale Variable gelesen werden, die es noch nicht gibt. Die Meldung heißt `UnboundLocalError` und ist eine Sonderform des `NameError`.

Parameter sind ebenfalls lokale Variablen. Heißt ein Parameter wie eine globale Variable, verdeckt er sie in der Funktion.
```

## Was gibt der Code aus? {id=was-gibt-der-code-aus typ=vorhersage}

Wie viele `umgebung` gibt es hier?

```python code
umgebung = "INT"

def setze_umgebung():
    umgebung = "QA"
    print("innen:", umgebung)

setze_umgebung()
print("außen:", umgebung)
```

```text denkfehler
innen: QA
außen: QA
---
`umgebung = "QA"` in der Funktion legt eine neue, lokale Variable an. Die globale bleibt `INT`.
```

```text denkfehler
außen: INT
---
Der Aufruf `setze_umgebung()` führt das `print` in der Funktion aus, bevor die letzte Zeile drankommt.
```

```markdown erklaerung
Es gibt zwei Variablen mit demselben Namen: eine lokale in der Funktion (`QA`) und die globale (`INT`). Die Funktion ändert die globale nicht.
```

## Gelesen wird beim Aufruf {id=gelesen-beim-aufruf typ=vorhersage niveau=einstieg}

Was gibt der Code aus?

```python code
timeout = 30

def meldung():
    return f"Timeout: {timeout} s"

print(meldung())
timeout = 60
print(meldung())
```

```text denkfehler
Timeout: 30 s
Timeout: 30 s
---
Die Funktion liest `timeout` erst, wenn sie aufgerufen wird. Beim zweiten Aufruf ist es schon 60.
```

```text denkfehler
Timeout: 60 s
Timeout: 60 s
---
Der erste Aufruf kommt vor der Zeile `timeout = 60`. Da ist es noch 30.
```

```markdown erklaerung
Liest eine Funktion eine globale Variable, gilt der Wert zum Zeitpunkt des Aufrufs: erst 30, dann 60.
```

## Fehler finden: Zähler in der Funktion {id=fehler-finden-zaehler typ=bug}

Die Funktion soll jeden Fehler melden und mitzählen. Beim ersten Aufruf bricht sie ab.

**Aufgabe:** Führe den Code aus. Repariere ihn so, dass am Ende `Anzahl: 2` erscheint. Am saubersten gibt die Funktion den neuen Stand mit `return` zurück.

```python start
fehler = 0

def melde_fehler(text):
    fehler = fehler + 1
    print("Fehler:", text)

melde_fehler("Timeout")
melde_fehler("HTTP 500")
print("Anzahl:", fehler)
```

```text tipp
Weil die Funktion `fehler` etwas zuweist, ist `fehler` in ihr lokal. Rechts von `=` soll diese lokale Variable gelesen werden, die es noch nicht gibt.
```

```text tipp
Gib der Funktion den Stand als Parameter mit und den neuen zurück: `def melde_fehler(text, fehler):` … `return fehler + 1`. Beim Aufruf: `fehler = melde_fehler("Timeout", fehler)`.
```

```python check
zeilen = [z.strip() for z in ausgabe.splitlines()]
pruefe(zeilen == ["Fehler: Timeout", "Fehler: HTTP 500", "Anzahl: 2"], f"Erwartet sind die beiden Fehlermeldungen und Anzahl: 2, nicht {zeilen}.")
fall = nochmal(fehler=5)
pruefe("Anzahl: 7" in [z.strip() for z in fall.ausgabe.splitlines()], "Startet der Zähler bei 5, soll Anzahl: 7 herauskommen: Zähle mit melde_fehler, statt die Zahl einzutragen.")
```

```python loesung
fehler = 0

def melde_fehler(text, fehler):
    print("Fehler:", text)
    return fehler + 1

fehler = melde_fehler("Timeout", fehler)
fehler = melde_fehler("HTTP 500", fehler)
print("Anzahl:", fehler)
```

```python falsch
fehler = 0

def melde_fehler(text, fehler):
    print("Fehler:", text)
    return fehler + 1

melde_fehler("Timeout", fehler)
melde_fehler("HTTP 500", fehler)
print("Anzahl:", fehler)
```

```python falsch
fehler = 0

def melde_fehler(text):
    zaehler = fehler + 1
    print("Fehler:", text)

melde_fehler("Timeout")
melde_fehler("HTTP 500")
print("Anzahl:", fehler)
```

```python richtig
fehler = 0

def melde_fehler(text):
    global fehler
    fehler = fehler + 1
    print("Fehler:", text)

melde_fehler("Timeout")
melde_fehler("HTTP 500")
print("Anzahl:", fehler)
```

```markdown merksatz
Eine Funktion ändert globale Variablen nicht von selbst. Der saubere Weg: Stand hinein als Parameter, neuer Stand hinaus mit `return`, und beim Aufruf auffangen.
```

## Basis als Parameter {id=basis-als-parameter typ=aendern}

`adresse()` liest die Basis-URL aus einer globalen Variable. Damit hängt die Funktion an einer Stelle, die sie selbst nicht kontrolliert.

**Aufgabe:** Ändere `adresse` so, dass die Basis als Parameter `basis` hineinkommt, mit dem Standardwert `"https://int.example.com"`. Die globale Variable `basis` fällt weg. Die Ausgabe bleibt gleich.

```python start
basis = "https://int.example.com"

def adresse(pfad):
    return basis + pfad

print(adresse("/login"))
print(adresse("/suche"))
```

```text tipp
Die erste Zeile mit `basis = ...` löschst du. Dafür bekommt die Funktion einen zweiten Parameter.
```

```text tipp
`def adresse(pfad, basis="https://int.example.com"):` und der Rest bleibt.
```

```python check
pruefe(adresse("/x") == "https://int.example.com/x", "adresse(\"/x\") soll ohne Angabe die INT-Basis nehmen.")
pruefe(adresse("/x", basis="https://qa.example.com") == "https://qa.example.com/x", "adresse(\"/x\", basis=\"https://qa.example.com\") soll die QA-Adresse liefern.")
pruefe(not any(z.startswith("basis") for z in code.splitlines()), "Die globale Variable basis soll wegfallen.")
pruefe([z.strip() for z in ausgabe.splitlines()] == ["https://int.example.com/login", "https://int.example.com/suche"], "Die Ausgabe soll gleich bleiben.")
```

```python loesung
def adresse(pfad, basis="https://int.example.com"):
    return basis + pfad

print(adresse("/login"))
print(adresse("/suche"))
```

```python falsch
basis = "https://int.example.com"

def adresse(pfad, ziel="https://int.example.com"):
    return basis + pfad

print(adresse("/login"))
print(adresse("/suche"))
```

```python falsch
def adresse(pfad, basis):
    return basis + pfad

print(adresse("/login", "https://int.example.com"))
print(adresse("/suche", "https://int.example.com"))
```

```markdown merksatz
Was eine Funktion braucht, bekommt sie als Parameter. Dann sieht man am Aufruf, wovon das Ergebnis abhängt.
```

## Zählen mit der Liste aus dem Aufruf {id=zaehlen-mit-der-liste typ=schreiben}

Ein häufiger Fehler: Die Funktion rechnet mit der globalen Liste statt mit der, die ihr übergeben wird. Mit den Beispieldaten fällt das nicht auf, mit anderen schon.

**Aufgabe:** Schreib `zaehle(liste, gesucht)`, die zurückgibt, wie oft `gesucht` in `liste` vorkommt. Gib danach aus: `PASS: 2` und `FAIL: 1`. Die Daten: `ergebnisse = ["PASS", "FAIL", "PASS"]`.

```python start-einstieg
ergebnisse = ["PASS", "FAIL", "PASS"]

def zaehle(liste, gesucht):
    anzahl = 0
    for e in ___:
        if e == gesucht:
            anzahl = anzahl + 1
    return ___

print("PASS:", zaehle(ergebnisse, "PASS"))
print("FAIL:", zaehle(ergebnisse, "FAIL"))
```

```python start
ergebnisse = ["PASS", "FAIL", "PASS"]
# Funktion zaehle(liste, gesucht)

print("PASS:", zaehle(ergebnisse, "PASS"))
print("FAIL:", zaehle(ergebnisse, "FAIL"))
```

```python start-sicher
# Dein Code
```

```text tipp
In der Funktion arbeitest du nur mit `liste` und `gesucht`. Der Name `ergebnisse` kommt in ihr nicht vor.
```

```text tipp
Der Zähler beginnt in der Funktion bei 0 und wird am Ende mit `return` zurückgegeben.
```

```text tipp
Prüf dich selbst: Was liefert `zaehle(["FAIL", "FAIL"], "FAIL")`? Es muss 2 sein.
```

```python check
pruefe(zaehle(["FAIL", "FAIL"], "FAIL") == 2, f"zaehle([\"FAIL\", \"FAIL\"], \"FAIL\") liefert {zaehle(['FAIL', 'FAIL'], 'FAIL')!r}, erwartet 2. Rechnest du mit liste statt mit ergebnisse?")
pruefe(zaehle([], "PASS") == 0, "zaehle([], \"PASS\") soll 0 liefern.")
zeilen = [z.strip() for z in ausgabe.splitlines() if z.strip()]
pruefe(zeilen == ["PASS: 2", "FAIL: 1"], f"Die Ausgabe soll PASS: 2 und FAIL: 1 zeigen, nicht {zeilen}.")
```

```python loesung
ergebnisse = ["PASS", "FAIL", "PASS"]

def zaehle(liste, gesucht):
    anzahl = 0
    for e in liste:
        if e == gesucht:
            anzahl = anzahl + 1
    return anzahl

print("PASS:", zaehle(ergebnisse, "PASS"))
print("FAIL:", zaehle(ergebnisse, "FAIL"))
```

```python falsch
ergebnisse = ["PASS", "FAIL", "PASS"]

def zaehle(liste, gesucht):
    anzahl = 0
    for e in ergebnisse:
        if e == gesucht:
            anzahl = anzahl + 1
    return anzahl

print("PASS:", zaehle(ergebnisse, "PASS"))
print("FAIL:", zaehle(ergebnisse, "FAIL"))
```

```python falsch
ergebnisse = ["PASS", "FAIL", "PASS"]

def zaehle(liste, gesucht):
    anzahl = 0
    for e in liste:
        if e == gesucht:
            anzahl = anzahl + 1
    print(anzahl)

print("PASS:", zaehle(ergebnisse, "PASS"))
print("FAIL:", zaehle(ergebnisse, "FAIL"))
```

```python falsch
ergebnisse = ["PASS", "FAIL", "PASS"]
anzahl = 0

def zaehle(liste, gesucht):
    for e in liste:
        if e == gesucht:
            print(e)
    return anzahl

print("PASS:", zaehle(ergebnisse, "PASS"))
print("FAIL:", zaehle(ergebnisse, "FAIL"))
```

```python richtig
ergebnisse = ["PASS", "FAIL", "PASS"]

def zaehle(liste, gesucht):
    return liste.count(gesucht)

print("PASS:", zaehle(ergebnisse, "PASS"))
print("FAIL:", zaehle(ergebnisse, "FAIL"))
```

```markdown merksatz
Eine Funktion arbeitet mit ihren Parametern, nicht mit globalen Variablen, die zufällig gleich aussehen. Teste sie mit anderen Daten als den Beispieldaten.
```

## Herausforderung: Konfiguration ohne Nebenwirkung {id=herausforderung-konfiguration typ=schreiben niveau=sicher}

Ein Dictionary, das eine Funktion bekommt, ist dasselbe Objekt wie draußen. Ändert die Funktion es, ändert sie es auch für den Aufrufer, und das merkt erst der nächste Test.

**Aufgabe:** Schreib `konfig_fuer(umgebung, basis, anpassungen)`. Sie gibt ein **neues** Dictionary zurück: alles aus `basis`, überschrieben mit `anpassungen` für diese Umgebung (falls vorhanden), plus den Schlüssel `"umgebung"`. `basis` und `anpassungen` dürfen sich dabei nicht verändern. Gib zum Schluss `konfig_fuer("PROD", basis, anpassungen)` aus.

```python start
basis = {"timeout": 30, "url": "https://int.example.com", "retries": 2}
anpassungen = {"QA": {"url": "https://qa.example.com"}, "PROD": {"timeout": 60, "retries": 0}}
# Deine Funktion konfig_fuer(umgebung, basis, anpassungen)
```

```text tipp
`basis.copy()` liefert eine Kopie. Ändere nur die Kopie, nie `basis` selbst.
```

```text tipp
`.update(anderes_dict)` überschreibt Schlüssel mit den Werten aus dem anderen Dictionary. Für unbekannte Umgebungen liefert `anpassungen.get(umgebung, {})` ein leeres Dictionary.
```

```python check
import copy
b0 = copy.deepcopy(basis)
a0 = copy.deepcopy(anpassungen)
prod = konfig_fuer("PROD", basis, anpassungen)
pruefe(prod == {"timeout": 60, "url": "https://int.example.com", "retries": 0, "umgebung": "PROD"}, f"Für PROD liefert die Funktion {prod!r}.")
qa = konfig_fuer("QA", basis, anpassungen)
pruefe(qa == {"timeout": 30, "url": "https://qa.example.com", "retries": 2, "umgebung": "QA"}, f"Für QA liefert die Funktion {qa!r}.")
dev = konfig_fuer("DEV", basis, anpassungen)
pruefe(dev == {"timeout": 30, "url": "https://int.example.com", "retries": 2, "umgebung": "DEV"}, "Für eine Umgebung ohne Anpassungen gilt die Basis plus umgebung.")
pruefe(basis == b0, f"basis hat sich verändert: {basis!r}. Arbeite mit einer Kopie.")
pruefe(anpassungen == a0, "anpassungen hat sich verändert.")
pruefe(konfig_fuer("X", {"a": 1}, {}) == {"a": 1, "umgebung": "X"}, "Die Funktion soll mit den übergebenen Daten rechnen, nicht mit den globalen.")
pruefe("'umgebung': 'PROD'" in ausgabe, "Gib zum Schluss die Konfiguration für PROD aus.")
```

```python loesung
basis = {"timeout": 30, "url": "https://int.example.com", "retries": 2}
anpassungen = {"QA": {"url": "https://qa.example.com"}, "PROD": {"timeout": 60, "retries": 0}}

def konfig_fuer(umgebung, basis, anpassungen):
    ergebnis = basis.copy()
    ergebnis.update(anpassungen.get(umgebung, {}))
    ergebnis["umgebung"] = umgebung
    return ergebnis

print(konfig_fuer("PROD", basis, anpassungen))
```

```python falsch
basis = {"timeout": 30, "url": "https://int.example.com", "retries": 2}
anpassungen = {"QA": {"url": "https://qa.example.com"}, "PROD": {"timeout": 60, "retries": 0}}

def konfig_fuer(umgebung, basis, anpassungen):
    basis.update(anpassungen.get(umgebung, {}))
    basis["umgebung"] = umgebung
    return basis

print(konfig_fuer("PROD", basis, anpassungen))
```

```python falsch
basis = {"timeout": 30, "url": "https://int.example.com", "retries": 2}
anpassungen = {"QA": {"url": "https://qa.example.com"}, "PROD": {"timeout": 60, "retries": 0}}

def konfig_fuer(umgebung, basis, anpassungen):
    ergebnis = basis.copy()
    ergebnis.update(anpassungen[umgebung])
    ergebnis["umgebung"] = umgebung
    return ergebnis

print(konfig_fuer("PROD", basis, anpassungen))
```

```python falsch
basis = {"timeout": 30, "url": "https://int.example.com", "retries": 2}
anpassungen = {"QA": {"url": "https://qa.example.com"}, "PROD": {"timeout": 60, "retries": 0}}

def konfig_fuer(umgebung, basis, anpassungen):
    ergebnis = basis
    ergebnis.update(anpassungen.get(umgebung, {}))
    ergebnis["umgebung"] = umgebung
    return ergebnis

print(konfig_fuer("PROD", basis, anpassungen))
```

```python richtig
basis = {"timeout": 30, "url": "https://int.example.com", "retries": 2}
anpassungen = {"QA": {"url": "https://qa.example.com"}, "PROD": {"timeout": 60, "retries": 0}}

def konfig_fuer(umgebung, basis, anpassungen):
    ergebnis = {}
    for schluessel, wert in basis.items():
        ergebnis[schluessel] = wert
    for schluessel, wert in anpassungen.get(umgebung, {}).items():
        ergebnis[schluessel] = wert
    ergebnis["umgebung"] = umgebung
    return ergebnis

print(konfig_fuer("PROD", basis, anpassungen))
```

```markdown hintergrund
`basis.copy()` kopiert **flach**: Die Kopie ist ein neues Dictionary, aber Werte, die selbst Listen oder Dictionaries sind, teilen sich Original und Kopie weiter. Ändert man so einen inneren Wert, ändert er sich in beiden. Für verschachtelte Testdaten gibt es `copy.deepcopy(basis)` aus dem Modul `copy`: Das kopiert auch alles darin.
```

```markdown merksatz
Listen und Dictionaries kommen nicht als Kopie in die Funktion, sondern als dasselbe Objekt. Wer sie nur lesen will, ändert sie nicht; wer ein verändertes Ergebnis braucht, arbeitet auf einer Kopie.
```

## Wofür in Robot Framework? {id=wofuer-in-robot-framework typ=robot}

Auch Robot Framework hat Gültigkeitsbereiche. Eine Variable, die in einem Keyword entsteht, ist lokal. Mit `Set Test Variable`, `Set Suite Variable` und `Set Global Variable` machst du sie größer:

```robot
*** Keywords ***
Hole Token
    ${token}=    Set Variable    abc123
    RETURN    ${token}

*** Test Cases ***
Mit Token arbeiten
    ${token}=    Hole Token
    Log    ${token}
```

Wie in Python ist `RETURN` meist besser als `Set Global Variable`: Man sieht am Aufruf, woher der Wert kommt. Globale Variablen, die irgendwo gesetzt und woanders gelesen werden, machen Tests von ihrer Reihenfolge abhängig. Dann ist ein Test allein grün und in der Suite rot.

## Wiederholung {typ=karten}

```python karte
x = 1
def f():
    x = 2
    return x
print(f(), x)
```

```python karte
name = "INT"
def g():
    return name.lower()
print(g())
```

```python karte
def h(liste):
    liste.append(3)
zahlen = [1, 2]
h(zahlen)
print(zahlen)
```

## Einstufung: global oder lokal? {id=einstufung-global-oder-lokal typ=vorhersage zweck=einstufung}

Was gibt der Code aus?

```python code
zaehler = 0

def erhoehe():
    global zaehler
    zaehler = zaehler + 1

def versuch():
    zaehler = 100
    return zaehler

erhoehe()
erhoehe()
print(versuch(), zaehler)
```

```text denkfehler
100 100
---
`versuch` legt eine eigene, lokale Variable an. Die globale ändern nur Funktionen mit `global zaehler`.
```

```text denkfehler
100 0
---
`erhoehe` sagt `global zaehler` und ändert damit die globale Variable, zweimal.
```

## Einstufung: Globalen Zähler ändern {id=einstufung-globalen-zaehler typ=luecke zweck=einstufung}

**Aufgabe:** Die Funktion soll den globalen Zähler erhöhen, sodass am Ende `2` erscheint. Ersetze die Lücke.

```python start
laeufe = 0

def neuer_lauf():
    ___ laeufe
    laeufe = laeufe + 1

neuer_lauf()
neuer_lauf()
print(laeufe)
```

```python check
pruefe(laeufe == 2, "Am Ende soll laeufe 2 sein.")
```

```python loesung
laeufe = 0

def neuer_lauf():
    global laeufe
    laeufe = laeufe + 1

neuer_lauf()
neuer_lauf()
print(laeufe)
```

```python falsch
laeufe = 0

def neuer_lauf():
    lokal = laeufe
    laeufe = laeufe + 1

neuer_lauf()
neuer_lauf()
print(laeufe)
```

```python falsch
laeufe = 0

def neuer_lauf():
    return laeufe
    laeufe = laeufe + 1

neuer_lauf()
neuer_lauf()
print(laeufe)
```
