---
titel: Dateien lesen
dauer_min: 25
version: 1
fuehrt_ein: [dateien, with]
ziele:
  - Eine Textdatei mit with öffnen und Zeile für Zeile oder am Stück lesen
  - Zeilenumbrüche, leere Zeilen und Kommentare beim Einlesen richtig behandeln
  - Eine Konfigurationsdatei in ein Dictionary einlesen
---

## Öffnen, lesen, schließen {id=oeffnen-lesen-schliessen typ=info niveau=einstieg}

Testdaten, Konfigurationen und Logs liegen meist in Dateien. Mit einer Datei arbeitest du in drei Schritten: öffnen, lesen, schließen. `with` erledigt das Schließen für dich:

```python
with open("hosts.txt", encoding="utf-8") as datei:
    for zeile in datei:
        print(zeile.strip())
```

`open` öffnet die Datei, `as datei` gibt ihr einen Namen. Im eingerückten Block liest du. Sobald der Block endet, schließt Python die Datei, auch wenn darin ein Fehler auftritt.

**In der Werkbank** gibt es keine Dateien von deinem Rechner. Die Aufgaben nehmen darum `io.StringIO(text)`: Das macht aus einem Text etwas, das sich genau wie eine geöffnete Datei lesen lässt.

## Drei Arten zu lesen {id=drei-arten-zu-lesen typ=info}

Eine geöffnete Datei kannst du auf drei Arten lesen:

| Schreibweise | Ergebnis |
| --- | --- |
| `for zeile in datei:` | eine Zeile nach der anderen, gut für große Dateien |
| `datei.read()` | der ganze Inhalt als ein Text |
| `datei.readlines()` | eine Liste aller Zeilen |

Jede Zeile endet mit einem Zeilenumbruch `"\n"`, nur die letzte nicht immer. Darum folgt fast immer `zeile.strip()`.

Gelesen wird nur einmal: Die Datei merkt sich, wie weit du bist. Nach `read()` steht sie am Ende, und eine anschließende Schleife findet nichts mehr.

```python
import io

text = "dev.example.com\ntest.example.com\n"
with io.StringIO(text) as datei:     # in echten Skripten: open("hosts.txt", encoding="utf-8")
    hosts = []
    for zeile in datei:
        hosts.append(zeile.strip())
print(hosts)   # ['dev.example.com', 'test.example.com']
```

Fehlt die Datei, löst `open` einen `FileNotFoundError` aus. Den kannst du mit `try` abfangen.

```markdown hintergrund
Gib beim Öffnen immer `encoding="utf-8"` an. Ohne diese Angabe nimmt Python unter Windows oft eine andere Kodierung, und aus „Prüfung“ wird „PrÃ¼fung“.

Ein Pfad wie `"testdaten/hosts.txt"` gilt relativ zu dem Ordner, **aus dem** das Skript gestartet wird, nicht zu dem, in dem es liegt. Das ist eine häufige Fehlerquelle in Pipelines. Robot Framework hat dafür `${CURDIR}`: den Ordner der `.robot`-Datei.

`with` funktioniert nicht nur mit Dateien, sondern mit allem, was nach Gebrauch aufgeräumt werden muss, etwa Verbindungen oder Sperren.
```

## Was gibt der Code aus? {id=was-gibt-der-code-aus typ=vorhersage}

Der Text hat vier Zeilen, eine davon leer. Was erscheint?

```python code
import io

text = "a\nbb\n\nccc"
with io.StringIO(text) as datei:
    for zeile in datei:
        print(len(zeile), zeile.strip())
```

```text denkfehler
1 a
2 bb
0
3 ccc
---
Jede Zeile außer der letzten enthält noch den Zeilenumbruch. `len` zählt ihn mit.
```

```text denkfehler
2 a
3 bb
4 ccc
---
Die leere Zeile wird mitgelesen. Sie besteht nur aus dem Zeilenumbruch, also Länge 1.
```

```text tipp
Teil den Text an jedem `\n` in Zeilen. Wie viele Zeilen sind es, und welche ist leer?
```

```text tipp
Jede Zeile außer der letzten enthält ihren Zeilenumbruch, `len()` zählt ihn mit. `strip()` entfernt ihn nur für die Ausgabe.
```

```markdown erklaerung
`"a\n"` hat zwei Zeichen, `"bb\n"` drei, die leere Zeile `"\n"` eins. `"ccc"` steht am Ende ohne Umbruch und hat drei. `strip()` entfernt die Umbrüche für die Ausgabe.
```

## Alle Zeilen als Liste {id=alle-zeilen-als-liste typ=vorhersage niveau=einstieg}

Was gibt der Code aus?

```python code
import io

with io.StringIO("ERROR a\nINFO b\n") as datei:
    zeilen = datei.readlines()
print(len(zeilen))
print(zeilen[0].strip())
```

```text denkfehler
3
ERROR a
---
Der Umbruch am Ende schließt die zweite Zeile ab. Danach beginnt keine dritte.
```

```text denkfehler
2
INFO b
---
`zeilen[0]` ist die erste Zeile, wie bei jeder Liste.
```

```text tipp
Wie viele Zeilen hat der Text? Ein Umbruch am Ende beginnt keine neue Zeile.
```

```text tipp
`readlines()` liefert eine Liste mit einer Zeile pro Eintrag. `strip()` entfernt den Umbruch.
```

```markdown erklaerung
`readlines()` liefert zwei Zeilen. Die erste ist `"ERROR a\n"`, nach `strip()` bleibt `ERROR a`. Die Liste gibt es auch nach dem `with`-Block noch.
```

## Fehler finden: zweimal gelesen {id=fehler-finden-zweimal-gelesen typ=bug}

Das Skript soll die Zeichen und die Fehlerzeilen im Log zählen. Die Zeichenzahl stimmt, aber es meldet immer `Fehler: 0`.

**Aufgabe:** Führe den Code aus und überlege, wo die Datei nach `read()` steht. Ändere das Skript so, dass es beide Zahlen richtig ermittelt.

```python start
import io

LOG = "08:00 ERROR login\n08:01 INFO suche\n08:02 ERROR suche\n"
with io.StringIO(LOG) as datei:
    print("Zeichen:", len(datei.read()))
    fehler = 0
    for zeile in datei:
        if "ERROR" in zeile:
            fehler += 1
print("Fehler:", fehler)
```

```text tipp
Nach `datei.read()` ist alles gelesen. Die Schleife danach bekommt keine einzige Zeile mehr.
```

```text tipp
Lies nur einmal und merk dir das Ergebnis: `text = datei.read()`. Dann zählst du die Zeichen mit `len(text)` und gehst die Zeilen mit `text.splitlines()` durch.
```

```python check
zeilen = zeilen_von(ausgabe)
pruefe(zeilen == ["Zeichen: 53", "Fehler: 2"], f"Die Ausgabe passt noch nicht: {zeilen}")
fall = zeilen_von(nochmal(LOG="ERROR x\nERROR y\nERROR z").ausgabe)
pruefe(fall == ["Zeichen: 23", "Fehler: 3"], f"Mit einem anderen Log passt es nicht: {fall}")
```

```python loesung
import io

LOG = "08:00 ERROR login\n08:01 INFO suche\n08:02 ERROR suche\n"
with io.StringIO(LOG) as datei:
    text = datei.read()
print("Zeichen:", len(text))
fehler = 0
for zeile in text.splitlines():
    if "ERROR" in zeile:
        fehler += 1
print("Fehler:", fehler)
```

```python falsch
import io

LOG = "08:00 ERROR login\n08:01 INFO suche\n08:02 ERROR suche\n"
with io.StringIO(LOG) as datei:
    fehler = 0
    for zeile in datei:
        if "ERROR" in zeile:
            fehler += 1
    print("Zeichen:", len(datei.read()))
print("Fehler:", fehler)
```

```python falsch
import io

LOG = "08:00 ERROR login\n08:01 INFO suche\n08:02 ERROR suche\n"
with io.StringIO(LOG) as datei:
    print("Zeichen:", len(datei.read()))
    fehler = 0
    for zeile in datei.readlines():
        if "ERROR" in zeile:
            fehler += 1
print("Fehler:", fehler)
```

```markdown merksatz
Eine Datei liest du einmal. Brauchst du den Inhalt mehrfach, speicherst du ihn in einer Variablen.
```

## Saubere Hostliste {id=saubere-hostliste typ=aendern}

Die Hostliste soll für Tests genutzt werden. Noch hängen Zeilenumbrüche an den Namen, und eine leere Zeile ist auch dabei.

**Aufgabe:** Ändere die Zeile mit `readlines()` so, dass `hosts` nur die Namen ohne Umbrüche und ohne leere Einträge enthält: `['dev.example.com', 'test.example.com']`.

```python start
import io

HOSTS = "dev.example.com\ntest.example.com\n\n"
with io.StringIO(HOSTS) as datei:
    hosts = datei.readlines()
print(hosts)
```

```text tipp
Eine Schleife über die Datei kann gleichzeitig säubern und filtern: leere Liste anlegen, `for zeile in datei:`, dann nur passende Zeilen anhängen.
```

```text tipp
In der Schleife: `if zeile.strip():` und dann `hosts.append(zeile.strip())`. Leere Texte gelten als falsch und fallen heraus.
```

```python check
pruefe(hosts == ["dev.example.com", "test.example.com"], f"hosts ist noch {hosts!r}.")
pruefe(nochmal(HOSTS=" a \n\nb").hosts == ["a", "b"], "Auch Leerzeichen am Rand und leere Zeilen in der Mitte sollen verschwinden.")
```

```python loesung
import io

HOSTS = "dev.example.com\ntest.example.com\n\n"
with io.StringIO(HOSTS) as datei:
    hosts = []
    for zeile in datei:
        if zeile.strip():
            hosts.append(zeile.strip())
print(hosts)
```

```python falsch
import io

HOSTS = "dev.example.com\ntest.example.com\n\n"
with io.StringIO(HOSTS) as datei:
    hosts = []
    for zeile in datei:
        hosts.append(zeile.strip())
print(hosts)
```

```python falsch
import io

HOSTS = "dev.example.com\ntest.example.com\n\n"
with io.StringIO(HOSTS) as datei:
    hosts = datei.read().split("\n")
print(hosts)
```

```markdown merksatz
Gelesene Zeilen tragen ihren Umbruch mit. `strip()` beim Einlesen und ein Filter auf leere Zeilen sparen später viel Ärger.
```

## Konfiguration einlesen {id=konfiguration-einlesen typ=schreiben}

Die Testkonfiguration liegt als Textdatei mit Zeilen der Form `name=wert` vor. Kommentare beginnen mit `#`.

**Aufgabe:** Lies `KONFIG` über `with io.StringIO(KONFIG) as datei:` Zeile für Zeile in das Dictionary `konfig` ein.

- Überspringe leere Zeilen und Kommentare.
- Trenne jede Zeile am **ersten** `=`, denn auch Werte können ein `=` enthalten.
- Erwartet:

```ausgabe
{'url': 'https://test.example.com', 'timeout': '30', 'user': 'tester'}
```

```python start-einstieg
import io

KONFIG = """# Testumgebung
url=https://test.example.com
timeout=30

user=tester
"""

konfig = {}
with io.StringIO(KONFIG) as datei:
    for zeile in datei:
        zeile = zeile.strip()
        if zeile == "" or zeile.startswith("#"):
            continue
        name, wert = zeile.split("=", ___)
        konfig[name] = ___
print(konfig)
```

```python start
import io

KONFIG = """# Testumgebung
url=https://test.example.com
timeout=30

user=tester
"""

konfig = {}
# Öffne KONFIG mit io.StringIO und lies jede Zeile in konfig ein
print(konfig)
```

```python start-sicher
import io

KONFIG = """# Testumgebung
url=https://test.example.com
timeout=30

user=tester
"""
# Dein Code
```

```text tipp
Erst `zeile.strip()`, dann prüfen: leer oder beginnt mit `#`? Dann `continue`.
```

```text tipp
`zeile.split("=", 1)` trennt höchstens einmal und liefert genau zwei Teile.
```

```python check
pruefe("with" in code, "Lies den Text über with io.StringIO(KONFIG) as datei: wie eine Datei.")
pruefe(konfig == {"url": "https://test.example.com", "timeout": "30", "user": "tester"}, f"konfig ist noch {konfig!r}.")
fall = nochmal(KONFIG="a=1=2\n\n# c=3\nb=x\n").konfig
pruefe(fall == {"a": "1=2", "b": "x"}, f"Mit einer anderen Konfiguration kommt {fall!r} heraus.")
```

```python loesung
import io

KONFIG = """# Testumgebung
url=https://test.example.com
timeout=30

user=tester
"""

konfig = {}
with io.StringIO(KONFIG) as datei:
    for zeile in datei:
        zeile = zeile.strip()
        if zeile == "" or zeile.startswith("#"):
            continue
        name, wert = zeile.split("=", 1)
        konfig[name] = wert
print(konfig)
```

```python falsch
import io

KONFIG = """# Testumgebung
url=https://test.example.com
timeout=30

user=tester
"""

konfig = {}
with io.StringIO(KONFIG) as datei:
    for zeile in datei:
        if zeile.strip() == "" or zeile.startswith("#"):
            continue
        name, wert = zeile.split("=", 1)
        konfig[name] = wert
print(konfig)
```

```python falsch
import io

KONFIG = """# Testumgebung
url=https://test.example.com
timeout=30

user=tester
"""

konfig = {}
with io.StringIO(KONFIG) as datei:
    for zeile in datei:
        zeile = zeile.strip()
        if zeile == "":
            continue
        name, wert = zeile.split("=", 1)
        konfig[name] = wert
print(konfig)
```

```python falsch
import io

KONFIG = """# Testumgebung
url=https://test.example.com
timeout=30

user=tester
"""

konfig = {}
with io.StringIO(KONFIG) as datei:
    for zeile in datei:
        zeile = zeile.strip()
        if zeile == "" or zeile.startswith("#"):
            continue
        teile = zeile.split("=")
        konfig[teile[0]] = teile[1]
print(konfig)
```

```python richtig
import io

KONFIG = """# Testumgebung
url=https://test.example.com
timeout=30

user=tester
"""

konfig = {}
with io.StringIO(KONFIG) as datei:
    zeilen = []
    for z in datei:
        zeilen.append(z.strip())
for zeile in zeilen:
    if zeile and not zeile.startswith("#"):
        name, wert = zeile.split("=", 1)
        konfig[name] = wert
print(konfig)
```

```markdown merksatz
Eine Datei einlesen heißt fast immer: Zeile säubern, Unwichtiges überspringen, den Rest zerlegen. In dieser Reihenfolge.
```

## Herausforderung: Ergebnisdatei mit Zeilennummern {id=herausforderung-ergebnisdatei typ=schreiben niveau=sicher}

Eine Ergebnisdatei enthält pro Zeile einen Test und sein Ergebnis. Steht dort etwas anderes als `PASS` oder `FAIL`, soll das Einlesen mit Zeilennummer scheitern.

**Aufgabe:** Schreib `lies_ergebnisse(datei)`.

- Sie bekommt eine geöffnete Datei und gibt ein Dictionary `{"PASS": [...], "FAIL": [...]}` mit den Testnamen zurück.
- Leere Zeilen überspringt sie, zählt sie aber bei der Zeilennummer mit.
- Bei einem anderen Ergebnis löst sie `ValueError("Zeile <nummer>: unbekanntes Ergebnis <ergebnis>")` aus.
- Lies damit `ERGEBNISSE` ein und gib aus:

```ausgabe
Bestanden: ['login', 'export']
Fehlgeschlagen: ['suche']
```

```python start
import io

ERGEBNISSE = """login PASS
suche FAIL

export PASS
"""
# Dein Code
```

```text tipp
Zeilennummern zählst du mit einer eigenen Variablen, die du am Anfang jedes Schleifendurchlaufs um 1 erhöhst, also auch bei leeren Zeilen.
```

```text tipp
`name, ergebnis = zeile.split()` zerlegt die Zeile. Mit `if ergebnis not in ergebnisse:` erkennst du Unbekanntes, wenn das Dictionary schon beide Schlüssel hat.
```

```python check
import io
zeilen = zeilen_von(ausgabe)
pruefe(zeilen == ["Bestanden: ['login', 'export']", "Fehlgeschlagen: ['suche']"], f"Die Ausgabe passt noch nicht: {zeilen}")
pruefe(lies_ergebnisse(io.StringIO("a FAIL\n\nb FAIL")) == {"PASS": [], "FAIL": ["a", "b"]}, "lies_ergebnisse soll immer beide Schlüssel liefern, auch wenn eine Liste leer bleibt.")
try:
    lies_ergebnisse(io.StringIO("a PASS\n\nb SKIP\n"))
    meldung = None
except ValueError as fehler:
    meldung = str(fehler)
pruefe(meldung == "Zeile 3: unbekanntes Ergebnis SKIP", f"Bei SKIP in Zeile 3 soll der ValueError 'Zeile 3: unbekanntes Ergebnis SKIP' kommen, nicht {meldung!r}.")
```

```python loesung
import io

ERGEBNISSE = """login PASS
suche FAIL

export PASS
"""

def lies_ergebnisse(datei):
    ergebnisse = {"PASS": [], "FAIL": []}
    nummer = 0
    for zeile in datei:
        nummer += 1
        zeile = zeile.strip()
        if zeile == "":
            continue
        name, ergebnis = zeile.split()
        if ergebnis not in ergebnisse:
            raise ValueError(f"Zeile {nummer}: unbekanntes Ergebnis {ergebnis}")
        ergebnisse[ergebnis].append(name)
    return ergebnisse

with io.StringIO(ERGEBNISSE) as datei:
    ergebnis = lies_ergebnisse(datei)
print("Bestanden:", ergebnis["PASS"])
print("Fehlgeschlagen:", ergebnis["FAIL"])
```

```python falsch
import io

ERGEBNISSE = """login PASS
suche FAIL

export PASS
"""

def lies_ergebnisse(datei):
    ergebnisse = {"PASS": [], "FAIL": []}
    nummer = 0
    for zeile in datei:
        zeile = zeile.strip()
        if zeile == "":
            continue
        nummer += 1
        name, ergebnis = zeile.split()
        if ergebnis not in ergebnisse:
            raise ValueError(f"Zeile {nummer}: unbekanntes Ergebnis {ergebnis}")
        ergebnisse[ergebnis].append(name)
    return ergebnisse

with io.StringIO(ERGEBNISSE) as datei:
    ergebnis = lies_ergebnisse(datei)
print("Bestanden:", ergebnis["PASS"])
print("Fehlgeschlagen:", ergebnis["FAIL"])
```

```python falsch
import io

ERGEBNISSE = """login PASS
suche FAIL

export PASS
"""

def lies_ergebnisse(datei):
    ergebnisse = {"PASS": [], "FAIL": []}
    for zeile in datei:
        zeile = zeile.strip()
        if zeile == "":
            continue
        name, ergebnis = zeile.split()
        if ergebnis in ergebnisse:
            ergebnisse[ergebnis].append(name)
    return ergebnisse

with io.StringIO(ERGEBNISSE) as datei:
    ergebnis = lies_ergebnisse(datei)
print("Bestanden:", ergebnis["PASS"])
print("Fehlgeschlagen:", ergebnis["FAIL"])
```

```python falsch
import io

ERGEBNISSE = """login PASS
suche FAIL

export PASS
"""

def lies_ergebnisse(datei):
    ergebnisse = {}
    nummer = 0
    for zeile in datei:
        nummer += 1
        zeile = zeile.strip()
        if zeile == "":
            continue
        name, ergebnis = zeile.split()
        if ergebnis != "PASS" and ergebnis != "FAIL":
            raise ValueError(f"Zeile {nummer}: unbekanntes Ergebnis {ergebnis}")
        if ergebnis not in ergebnisse:
            ergebnisse[ergebnis] = []
        ergebnisse[ergebnis].append(name)
    return ergebnisse

with io.StringIO(ERGEBNISSE) as datei:
    ergebnis = lies_ergebnisse(datei)
print("Bestanden:", ergebnis["PASS"])
print("Fehlgeschlagen:", ergebnis["FAIL"])
```

```python richtig
import io

ERGEBNISSE = """login PASS
suche FAIL

export PASS
"""

def lies_ergebnisse(datei):
    bestanden, gescheitert = [], []
    nummer = 0
    for zeile in datei:
        nummer = nummer + 1
        if not zeile.strip():
            continue
        name, ergebnis = zeile.split()
        if ergebnis == "PASS":
            bestanden.append(name)
        elif ergebnis == "FAIL":
            gescheitert.append(name)
        else:
            raise ValueError(f"Zeile {nummer}: unbekanntes Ergebnis {ergebnis}")
    return {"PASS": bestanden, "FAIL": gescheitert}

with io.StringIO(ERGEBNISSE) as datei:
    ergebnis = lies_ergebnisse(datei)
print("Bestanden:", ergebnis["PASS"])
print("Fehlgeschlagen:", ergebnis["FAIL"])
```

```markdown merksatz
Eine Funktion, die eine geöffnete Datei bekommt statt eines Dateinamens, lässt sich mit `io.StringIO` testen, ganz ohne echte Datei.
```

## Wofür in Robot Framework? {id=wofuer-in-robot-framework typ=robot}

Robot Framework liest Dateien mit der Library `OperatingSystem`. `${CURDIR}` ist der Ordner der `.robot`-Datei, damit stimmt der Pfad egal, von wo der Test gestartet wird:

```robot
*** Settings ***
Library    OperatingSystem
Library    String

*** Test Cases ***
Hostliste ist vollständig
    ${inhalt}=    Get File    ${CURDIR}/testdaten/hosts.txt    encoding=UTF-8
    @{hosts}=    Split To Lines    ${inhalt}
    Length Should Be    ${hosts}    2
```

`Get File` entspricht `datei.read()`, `Split To Lines` entspricht `text.splitlines()`. Wird das Einlesen aufwendiger, etwa mit Kommentaren und `name=wert`-Zeilen wie oben, schreibst du es besser in Python und rufst es als Keyword auf.

## Wiederholung {typ=karten}

```python karte
import io
with io.StringIO("eins\nzwei\n") as datei:
    print(datei.read().upper())
```

```python karte
import io
with io.StringIO("a\n\nb\n") as datei:
    auswahl = []
    for z in datei:
        if z.strip():
            auswahl.append(z.strip())
    print(auswahl)
```

```python karte
import io
with io.StringIO("x=1\ny=2") as datei:
    for zeile in datei:
        print(zeile.strip().split("="))
```

## Einstufung: Dateiinhalt auswerten {id=einstufung-dateiinhalt typ=vorhersage zweck=einstufung}

Was gibt der Code aus?

```python code
import io

with io.StringIO("PASS\nFAIL\nPASS\n") as datei:
    inhalt = datei.read()
print(inhalt.count("PASS"), len(inhalt.splitlines()))
```

```text denkfehler
2 4
---
`splitlines()` erzeugt für den Umbruch am Ende keine leere Zeile. Es bleiben drei.
```

```text denkfehler
1 3
---
`count` zählt jedes Vorkommen im ganzen Text, hier zweimal `PASS`.
```

## Einstufung: Datei sicher öffnen {id=einstufung-datei-sicher-oeffnen typ=luecke zweck=einstufung}

**Aufgabe:** Ersetze die Lücke durch das Wort, das die Datei öffnet und nach dem Block wieder schließt.

```python start
import io

LOG = "ERROR a\nINFO b\nERROR c\n"
fehler = 0
___ io.StringIO(LOG) as datei:
    for zeile in datei:
        if zeile.startswith("ERROR"):
            fehler += 1
print("Fehler:", fehler)
```

```python check
pruefe("Fehler: 2" in ausgabe, "Im Log stehen zwei Fehlerzeilen.")
pruefe(nochmal(LOG="ERROR x\n").fehler == 1, "Mit einem anderen Log soll anders gezählt werden.")
```

```python loesung
import io

LOG = "ERROR a\nINFO b\nERROR c\n"
fehler = 0
with io.StringIO(LOG) as datei:
    for zeile in datei:
        if zeile.startswith("ERROR"):
            fehler += 1
print("Fehler:", fehler)
```

```python falsch
import io

LOG = "ERROR a\nINFO b\nERROR c\n"
fehler = 0
with io.StringIO(LOG) as datei:
    for zeile in datei:
        if zeile.startswith("INFO"):
            fehler += 1
print("Fehler:", fehler)
```

```python falsch
import io

LOG = "ERROR a\nINFO b\nERROR c\n"
fehler = 0
try io.StringIO(LOG) as datei:
    for zeile in datei:
        if zeile.startswith("ERROR"):
            fehler += 1
print("Fehler:", fehler)
```
