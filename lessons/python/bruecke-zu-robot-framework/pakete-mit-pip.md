---
titel: Pakete mit pip – fremden Code installieren
dauer_min: 25
version: 1
fuehrt_ein: [pip]
ziele:
  - Erklären, wie pip Pakete installiert und eine requirements.txt sie festhält
  - Versionsangaben wie ==, >= und ~= lesen und Versionen richtig vergleichen
  - Prüfen, ob die installierten Pakete zu den Anforderungen passen
---

## Pakete aus dem Netz {id=pakete-aus-dem-netz typ=info niveau=einstieg}

Robot Framework, die Browser-Library oder `requests` gehören nicht zu Python. Du installierst sie mit **pip** aus dem Paketverzeichnis PyPI, und zwar in die aktive venv:

```text
python -m pip install robotframework           # neueste Version
python -m pip install "robotframework==7.5.1"  # genau diese Version
python -m pip list                             # was ist installiert?
python -m pip show robotframework              # Version und Details
python -m pip uninstall robotframework
```

Im Browser läuft pip nicht. Installiert wird auf deinem Rechner in der Etappe „Lokal und im Team“, Lektion „Robot Framework installieren“. Hier lernst du, was die Befehle tun und wie du Versionen liest.

Damit alle im Team und die Pipeline dieselben Pakete haben, stehen sie in einer Datei `requirements.txt` im Repository:

```text
python -m pip freeze > requirements.txt     # alles Installierte mit Version festhalten
python -m pip install -r requirements.txt   # alles daraus installieren
```

## requirements.txt und Versionen {id=requirements-und-versionen typ=info}

Eine `requirements.txt` hat ein Paket pro Zeile, Kommentare beginnen mit `#`:

```text
# Testwerkzeuge
robotframework==7.5.1
robotframework-browser>=21.0
robotframework-requests~=0.9
requests
```

| Angabe | Bedeutung |
| --- | --- |
| `==7.5.1` | genau diese Version |
| `>=21.0` | diese oder neuer |
| `~=0.9` | verträglich: mindestens 0.9, aber unter 1.0 |
| keine | irgendeine Version |

Versionen bestehen aus Zahlen mit Punkten: `7.10.0` ist **neuer** als `7.9.0`. Als Text verglichen wäre es umgekehrt, denn `"1"` kommt vor `"9"`. Wer Versionen vergleicht, zerlegt sie darum in Zahlen.

Für Pipelines pinnt man mit `==`: Dann ändert sich nichts unbemerkt, wenn morgen eine neue Version erscheint. Aktualisiert wird bewusst, mit einem eigenen Commit.

Paketname und Importname sind nicht immer gleich: `pip install robotframework-browser`, aber `Library    Browser`. `pip install pyyaml`, aber `import yaml`.

```markdown hintergrund
Viele Projekte folgen der Regel Hauptversion.Nebenversion.Korrektur: Ändert sich die erste Zahl, kann alter Code brechen. Darauf beruht `~=`.

Ein Tippfehler im Paketnamen kann ein fremdes, schädliches Paket installieren, das absichtlich so ähnlich heißt. Prüfe neue Namen auf PyPI, bevor du sie in die `requirements.txt` schreibst.

Firmen betreiben oft ein eigenes Paketverzeichnis. pip nutzt es mit `--index-url`, die Einstellung steht meist in einer `pip.conf` oder in der Pipeline.
```

## Was gibt der Code aus? {id=was-gibt-der-code-aus typ=vorhersage}

Ein Skript liest Zeilen einer `requirements.txt`. Was erscheint?

```python code
zeilen = ["robotframework==7.5.1", "# Browser-Tests", "robotframework-browser>=21.0", "", "requests"]
pakete = {}
for zeile in zeilen:
    zeile = zeile.strip()
    if not zeile or zeile.startswith("#"):
        continue
    if "==" in zeile:
        name, version = zeile.split("==")
        pakete[name] = version
    else:
        pakete[zeile] = "beliebig"
print(len(pakete))
print(pakete["robotframework"], pakete["requests"])
print(list(pakete)[1])
```

```text denkfehler
3
7.5.1 beliebig
robotframework-browser
---
Das Skript zerlegt nur Zeilen mit `==`. Die Zeile mit `>=` landet unverändert als Schlüssel im Dictionary.
```

```text denkfehler
5
7.5.1 beliebig
# Browser-Tests
---
Kommentare und leere Zeilen überspringt `continue`. Es bleiben drei Pakete.
```

```text tipp
Streich die Zeilen, die `continue` überspringt. Welche Zeilen enthalten `==`?
```

```text tipp
Nur Zeilen mit `==` werden in Name und Version zerlegt, alle anderen werden ganz zum Schlüssel. Ein Dictionary behält die Reihenfolge.
```

```markdown erklaerung
Drei Pakete. `robotframework` hat die Version `7.5.1`, `requests` keine. Der zweite Schlüssel ist die ganze Zeile `robotframework-browser>=21.0`, weil sie kein `==` enthält.
```

## Versionen vergleichen {id=versionen-vergleichen typ=vorhersage niveau=einstieg}

Was gibt der Code aus?

```python code
print("7.10" > "7.9")
print((7, 10) > (7, 9))
```

```text denkfehler
True
True
---
Texte vergleicht Python Zeichen für Zeichen: `"1"` kommt vor `"9"`, also ist `"7.10"` kleiner als `"7.9"`.
```

```text denkfehler
False
False
---
Tupel aus Zahlen vergleicht Python Zahl für Zahl: 10 ist größer als 9.
```

```text tipp
In der ersten Zeile stehen Texte, in der zweiten Tupel aus Zahlen.
```

```text tipp
Texte vergleicht Python Zeichen für Zeichen, Tupel Zahl für Zahl.
```

```markdown erklaerung
Als Text ist `"7.10"` kleiner, weil nach `7.` die `1` vor der `9` kommt. Als Zahlen-Tupel ist `(7, 10)` richtig größer.
```

## Fehler finden: neue Version gilt als zu alt {id=fehler-finden-version typ=bug}

Die Prüfung meldet, Robot Framework 7.10.0 sei älter als 7.9.0.

**Aufgabe:** Führe den Code aus. `zu_alt` vergleicht Texte. Repariere die Funktion, sodass sie die Versionen als Zahlen vergleicht.

```python start
def zu_alt(installiert, mindestens):
    return installiert < mindestens

pruefungen = [("7.9.0", "7.1.0"), ("7.10.0", "7.9.0"), ("6.1.1", "7.0.0")]
for installiert, mindestens in pruefungen:
    print(installiert, ">=", mindestens, ":", not zu_alt(installiert, mindestens))
```

```text tipp
Zerleg jede Version am Punkt und wandle die Teile in einer Schleife mit `int(teil)` in Zahlen um.
```

```text tipp
Listen und Tupel aus Zahlen vergleicht Python Stelle für Stelle. Eine kleine Hilfsfunktion `als_zahlen(version)` macht `zu_alt` lesbar.
```

```python check
zeilen = zeilen_von(ausgabe)
pruefe(zeilen == ["7.9.0 >= 7.1.0 : True", "7.10.0 >= 7.9.0 : True", "6.1.1 >= 7.0.0 : False"], f"Die Ausgabe passt noch nicht: {zeilen}")
for installiert, mindestens, soll in [("1.10", "1.9", False), ("2.0", "10.0", True), ("1.2.10", "1.3.0", True), ("3.0", "3.0", False)]:
    pruefe(zu_alt(installiert, mindestens) == soll, f"zu_alt({installiert!r}, {mindestens!r}) soll {soll} liefern.")
```

```python loesung
def als_zahlen(version):
    ergebnis = []
    for teil in version.split("."):
        ergebnis.append(int(teil))
    return ergebnis

def zu_alt(installiert, mindestens):
    return als_zahlen(installiert) < als_zahlen(mindestens)

pruefungen = [("7.9.0", "7.1.0"), ("7.10.0", "7.9.0"), ("6.1.1", "7.0.0")]
for installiert, mindestens in pruefungen:
    print(installiert, ">=", mindestens, ":", not zu_alt(installiert, mindestens))
```

```python falsch
def zu_alt(installiert, mindestens):
    return int(installiert.replace(".", "")) < int(mindestens.replace(".", ""))

pruefungen = [("7.9.0", "7.1.0"), ("7.10.0", "7.9.0"), ("6.1.1", "7.0.0")]
for installiert, mindestens in pruefungen:
    print(installiert, ">=", mindestens, ":", not zu_alt(installiert, mindestens))
```

```python falsch
def zu_alt(installiert, mindestens):
    return int(installiert.split(".")[0]) < int(mindestens.split(".")[0])

pruefungen = [("7.9.0", "7.1.0"), ("7.10.0", "7.9.0"), ("6.1.1", "7.0.0")]
for installiert, mindestens in pruefungen:
    print(installiert, ">=", mindestens, ":", not zu_alt(installiert, mindestens))
```

```markdown hintergrund
Die Zerlegung in Zahlen reicht für Versionen wie `7.5.1`. Vorabversionen wie `7.5rc1` enthalten Buchstaben, dort scheitert `int()`. Für echte Werkzeuge gibt es das Paket `packaging`, das auch pip verwendet: `Version("7.5rc1") < Version("7.5")` aus `packaging.version` ist wahr.
```

```markdown merksatz
Versionen sind keine Texte: Zerleg sie am Punkt in Zahlen und vergleiche die Listen. Dann ist 7.10 neuer als 7.9.
```

## Exakt gepinnt {id=exakt-gepinnt typ=aendern}

Ein Skript erzeugt aus den installierten Paketen eine `requirements.txt`. Für die Pipeline sollen die Versionen exakt festgelegt und die Pakete alphabetisch sortiert sein.

**Aufgabe:** Ändere die Schleife so, dass sie `==` statt `>=` schreibt und die Namen sortiert durchgeht. Erwartet:

```ausgabe
requests==2.32.3
robotframework==7.5.1
robotframework-browser==21.1.0
```

```python start
installiert = {"robotframework-browser": "21.1.0", "robotframework": "7.5.1", "requests": "2.32.3"}
for name in installiert:
    print(f"{name}>={installiert[name]}")
```

```text tipp
`sorted(installiert)` liefert die Schlüssel eines Dictionaries sortiert.
```

```text tipp
Im f-String wird aus `>=` einfach `==`.
```

```python check
zeilen = zeilen_von(ausgabe)
pruefe(zeilen == ["requests==2.32.3", "robotframework==7.5.1", "robotframework-browser==21.1.0"], f"Die Ausgabe passt noch nicht: {zeilen}")
fall = zeilen_von(nochmal(installiert={"b": "1.0", "a": "2.0"}).ausgabe)
pruefe(fall == ["a==2.0", "b==1.0"], f"Mit anderen Paketen passt es nicht: {fall}")
```

```python loesung
installiert = {"robotframework-browser": "21.1.0", "robotframework": "7.5.1", "requests": "2.32.3"}
for name in sorted(installiert):
    print(f"{name}=={installiert[name]}")
```

```python falsch
installiert = {"robotframework-browser": "21.1.0", "robotframework": "7.5.1", "requests": "2.32.3"}
for name in sorted(installiert):
    print(f"{name}>={installiert[name]}")
```

```python falsch
installiert = {"robotframework-browser": "21.1.0", "robotframework": "7.5.1", "requests": "2.32.3"}
for name in installiert:
    print(f"{name}=={installiert[name]}")
```

```markdown merksatz
Eine `requirements.txt` für Pipelines pinnt mit `==` und ist sortiert. So zeigt jeder Unterschied im Git-Diff genau eine geänderte Version.
```

## requirements.txt einlesen {id=requirements-einlesen typ=schreiben}

Für eine Prüfung vor dem Lauf soll das Skript die `requirements.txt` in ein Dictionary einlesen.

**Aufgabe:** Schreib `lies_requirements(text)`.

- Sie gibt ein Dictionary von Paketname auf Versionsangabe zurück, die Versionsangabe mit Operator, also `"==7.5.1"`, oder `""`, wenn keine dasteht.
- Unterstützt werden `==`, `>=` und `~=`.
- Kommentare, auch hinter einem Paket, und leere Zeilen fallen weg.
- Leerzeichen um Namen und Versionen auch.
- Erwartet:

```ausgabe
{'robotframework': '==7.5.1', 'robotframework-browser': '>=21.0', 'requests': '', 'robotframework-requests': '~=0.9'}
```

```python start-einstieg
REQUIREMENTS = """# Testwerkzeuge
robotframework==7.5.1
robotframework-browser>=21.0
requests  # für API-Tests
robotframework-requests~=0.9
"""

def lies_requirements(text):
    pakete = {}
    for zeile in text.splitlines():
        zeile = zeile.split(___)[0].strip()
        if not zeile:
            continue
        name, spez = zeile, ""
        for operator in ["==", ">=", "~="]:
            if operator in zeile:
                name, version = zeile.split(operator)
                spez = operator + ___
                break
        pakete[name.strip()] = spez
    return pakete

print(lies_requirements(REQUIREMENTS))
```

```python start
REQUIREMENTS = """# Testwerkzeuge
robotframework==7.5.1
robotframework-browser>=21.0
requests  # für API-Tests
robotframework-requests~=0.9
"""

# Funktion lies_requirements(text)

print(lies_requirements(REQUIREMENTS))
```

```python start-sicher
REQUIREMENTS = """# Testwerkzeuge
robotframework==7.5.1
robotframework-browser>=21.0
requests  # für API-Tests
robotframework-requests~=0.9
"""
# Dein Code
```

```text tipp
`zeile.split("#")[0]` schneidet einen Kommentar ab, egal ob er die ganze Zeile füllt oder hinter dem Paket steht.
```

```text tipp
Probier die drei Operatoren der Reihe nach. Passt einer, trennst du die Zeile daran und hörst mit `break` auf.
```

```python check
pruefe(lies_requirements(REQUIREMENTS) == {"robotframework": "==7.5.1", "robotframework-browser": ">=21.0", "requests": "", "robotframework-requests": "~=0.9"}, f"lies_requirements(REQUIREMENTS) liefert {lies_requirements(REQUIREMENTS)!r}.")
pruefe(lies_requirements("a == 1.0\nb\n# c==2\n\n") == {"a": "==1.0", "b": ""}, "Leerzeichen um den Operator sollen verschwinden, Kommentarzeilen wegfallen.")
pruefe(lies_requirements("") == {}, "Ein leerer Text ergibt ein leeres Dictionary.")
pruefe("{'robotframework': '==7.5.1'" in ausgabe, "Gib das Ergebnis für REQUIREMENTS aus.")
```

```python loesung
REQUIREMENTS = """# Testwerkzeuge
robotframework==7.5.1
robotframework-browser>=21.0
requests  # für API-Tests
robotframework-requests~=0.9
"""

def lies_requirements(text):
    pakete = {}
    for zeile in text.splitlines():
        zeile = zeile.split("#")[0].strip()
        if not zeile:
            continue
        name, spez = zeile, ""
        for operator in ["==", ">=", "~="]:
            if operator in zeile:
                name, version = zeile.split(operator)
                spez = operator + version.strip()
                break
        pakete[name.strip()] = spez
    return pakete

print(lies_requirements(REQUIREMENTS))
```

```python falsch
REQUIREMENTS = """# Testwerkzeuge
robotframework==7.5.1
robotframework-browser>=21.0
requests  # für API-Tests
robotframework-requests~=0.9
"""

def lies_requirements(text):
    pakete = {}
    for zeile in text.splitlines():
        zeile = zeile.strip()
        if not zeile or zeile.startswith("#"):
            continue
        name, spez = zeile, ""
        for operator in ["==", ">=", "~="]:
            if operator in zeile:
                name, version = zeile.split(operator)
                spez = operator + version.strip()
                break
        pakete[name.strip()] = spez
    return pakete

print(lies_requirements(REQUIREMENTS))
```

```python falsch
REQUIREMENTS = """# Testwerkzeuge
robotframework==7.5.1
robotframework-browser>=21.0
requests  # für API-Tests
robotframework-requests~=0.9
"""

def lies_requirements(text):
    pakete = {}
    for zeile in text.splitlines():
        zeile = zeile.split("#")[0].strip()
        if not zeile:
            continue
        name, spez = zeile, ""
        for operator in ["==", ">=", "~="]:
            if operator in zeile:
                name, version = zeile.split(operator)
                spez = version.strip()
                break
        pakete[name.strip()] = spez
    return pakete

print(lies_requirements(REQUIREMENTS))
```

```python falsch
REQUIREMENTS = """# Testwerkzeuge
robotframework==7.5.1
robotframework-browser>=21.0
requests  # für API-Tests
robotframework-requests~=0.9
"""

def lies_requirements(text):
    pakete = {}
    for zeile in text.splitlines():
        zeile = zeile.split("#")[0].strip()
        if not zeile:
            continue
        name, spez = zeile, ""
        if "==" in zeile:
            name, version = zeile.split("==")
            spez = "==" + version.strip()
        pakete[name.strip()] = spez
    return pakete

print(lies_requirements(REQUIREMENTS))
```

```python richtig
REQUIREMENTS = """# Testwerkzeuge
robotframework==7.5.1
robotframework-browser>=21.0
requests  # für API-Tests
robotframework-requests~=0.9
"""

def zerlege(zeile):
    for operator in ["==", ">=", "~="]:
        if operator in zeile:
            name, version = zeile.split(operator)
            return name.strip(), operator + version.strip()
    return zeile.strip(), ""

def lies_requirements(text):
    pakete = {}
    for zeile in text.splitlines():
        ohne_kommentar = zeile.split("#")[0]
        if ohne_kommentar.strip():
            name, spez = zerlege(ohne_kommentar)
            pakete[name] = spez
    return pakete

print(lies_requirements(REQUIREMENTS))
```

```markdown merksatz
Erst den Kommentar abschneiden, dann leere Zeilen überspringen, dann am Operator trennen. Wer die Reihenfolge einhält, liest auch unordentliche Dateien richtig.
```

## Herausforderung: Passt die Installation? {id=herausforderung-installation typ=schreiben niveau=sicher}

Vor dem Lauf soll das Skript melden, welche installierten Pakete nicht zu den Anforderungen passen.

**Aufgabe:** Schreib `vergleiche(anforderungen, installiert)`.

- Beide sind Dictionaries: Anforderungen wie aus `lies_requirements`, installiert von Name auf Version.
- Geh die Anforderungen nach Namen sortiert durch und gib eine Liste der Probleme zurück:

- nicht installiert: `pyyaml: fehlt`
- bei `==`, andere Version: `robotframework: 7.0.1 statt 7.5.1`
- bei `>=`, zu alt (als Zahlen verglichen): `name: 1.9 zu alt, mindestens 1.10`
- ein anderer Operator: `robotframework-requests: ~=0.9 nicht prüfbar`
- ohne Versionsangabe reicht, dass das Paket installiert ist.

Gib jedes Problem in einer eigenen Zeile aus, oder `Alles passt`, wenn es keine gibt. Erwartet:

```ausgabe
pyyaml: fehlt
robotframework: 7.0.1 statt 7.5.1
robotframework-requests: ~=0.9 nicht prüfbar
```

```python start
anforderungen = {"robotframework": "==7.5.1", "robotframework-browser": ">=21.0", "requests": "", "robotframework-requests": "~=0.9", "pyyaml": ">=6.0"}
installiert = {"robotframework": "7.0.1", "robotframework-browser": "21.1.0", "requests": "2.32.3", "robotframework-requests": "0.9.7"}
# Dein Code
```

```text tipp
Die ersten zwei Zeichen der Angabe sind der Operator, der Rest die Version: `spez[:2]` und `spez[2:]`.
```

```text tipp
Für `>=` brauchst du den Zahlenvergleich aus der Fehleraufgabe: jede Version am Punkt zerlegen und die Teile mit `int(teil)` in eine Liste von Zahlen umwandeln, für beide Versionen.
```

```python check
zeilen = zeilen_von(ausgabe)
pruefe(zeilen == ["pyyaml: fehlt", "robotframework: 7.0.1 statt 7.5.1", "robotframework-requests: ~=0.9 nicht prüfbar"], f"Die Ausgabe passt noch nicht: {zeilen}")
faelle = [
    (({"a": ">=1.10"}, {"a": "1.10"}), []),
    (({"a": ">=1.10"}, {"a": "1.9"}), ["a: 1.9 zu alt, mindestens 1.10"]),
    (({"b": "", "a": "==2"}, {"a": "2"}), ["b: fehlt"]),
    (({"z": "==1", "a": "==1"}, {}), ["a: fehlt", "z: fehlt"]),
    (({}, {"a": "1"}), []),
]
for argumente, soll in faelle:
    ist = vergleiche(*argumente)
    pruefe(ist == soll, f"vergleiche{argumente} soll {soll!r} liefern, nicht {ist!r}.")
leer = zeilen_von(nochmal(anforderungen={"a": ""}, installiert={"a": "1"}).ausgabe)
pruefe(leer == ["Alles passt"], f"Ohne Probleme soll 'Alles passt' erscheinen, nicht {leer}.")
```

```python loesung
anforderungen = {"robotframework": "==7.5.1", "robotframework-browser": ">=21.0", "requests": "", "robotframework-requests": "~=0.9", "pyyaml": ">=6.0"}
installiert = {"robotframework": "7.0.1", "robotframework-browser": "21.1.0", "requests": "2.32.3", "robotframework-requests": "0.9.7"}

def als_zahlen(version):
    ergebnis = []
    for teil in version.split("."):
        ergebnis.append(int(teil))
    return ergebnis

def vergleiche(anforderungen, installiert):
    probleme = []
    for name in sorted(anforderungen):
        spez = anforderungen[name]
        if name not in installiert:
            probleme.append(f"{name}: fehlt")
            continue
        ist = installiert[name]
        operator, version = spez[:2], spez[2:]
        if spez == "":
            continue
        if operator == "==":
            if ist != version:
                probleme.append(f"{name}: {ist} statt {version}")
        elif operator == ">=":
            if als_zahlen(ist) < als_zahlen(version):
                probleme.append(f"{name}: {ist} zu alt, mindestens {version}")
        else:
            probleme.append(f"{name}: {spez} nicht prüfbar")
    return probleme

probleme = vergleiche(anforderungen, installiert)
for problem in probleme:
    print(problem)
if not probleme:
    print("Alles passt")
```

```python falsch
anforderungen = {"robotframework": "==7.5.1", "robotframework-browser": ">=21.0", "requests": "", "robotframework-requests": "~=0.9", "pyyaml": ">=6.0"}
installiert = {"robotframework": "7.0.1", "robotframework-browser": "21.1.0", "requests": "2.32.3", "robotframework-requests": "0.9.7"}

def vergleiche(anforderungen, installiert):
    probleme = []
    for name in sorted(anforderungen):
        spez = anforderungen[name]
        if name not in installiert:
            probleme.append(f"{name}: fehlt")
            continue
        ist = installiert[name]
        operator, version = spez[:2], spez[2:]
        if spez == "":
            continue
        if operator == "==":
            if ist != version:
                probleme.append(f"{name}: {ist} statt {version}")
        elif operator == ">=":
            if ist < version:
                probleme.append(f"{name}: {ist} zu alt, mindestens {version}")
        else:
            probleme.append(f"{name}: {spez} nicht prüfbar")
    return probleme

probleme = vergleiche(anforderungen, installiert)
for problem in probleme:
    print(problem)
if not probleme:
    print("Alles passt")
```

```python falsch
anforderungen = {"robotframework": "==7.5.1", "robotframework-browser": ">=21.0", "requests": "", "robotframework-requests": "~=0.9", "pyyaml": ">=6.0"}
installiert = {"robotframework": "7.0.1", "robotframework-browser": "21.1.0", "requests": "2.32.3", "robotframework-requests": "0.9.7"}

def als_zahlen(version):
    ergebnis = []
    for teil in version.split("."):
        ergebnis.append(int(teil))
    return ergebnis

def vergleiche(anforderungen, installiert):
    probleme = []
    for name in anforderungen:
        spez = anforderungen[name]
        if name not in installiert:
            probleme.append(f"{name}: fehlt")
            continue
        ist = installiert[name]
        operator, version = spez[:2], spez[2:]
        if spez == "":
            continue
        if operator == "==":
            if ist != version:
                probleme.append(f"{name}: {ist} statt {version}")
        elif operator == ">=":
            if als_zahlen(ist) < als_zahlen(version):
                probleme.append(f"{name}: {ist} zu alt, mindestens {version}")
        else:
            probleme.append(f"{name}: {spez} nicht prüfbar")
    return probleme

probleme = vergleiche(anforderungen, installiert)
for problem in probleme:
    print(problem)
if not probleme:
    print("Alles passt")
```

```python falsch
anforderungen = {"robotframework": "==7.5.1", "robotframework-browser": ">=21.0", "requests": "", "robotframework-requests": "~=0.9", "pyyaml": ">=6.0"}
installiert = {"robotframework": "7.0.1", "robotframework-browser": "21.1.0", "requests": "2.32.3", "robotframework-requests": "0.9.7"}

def als_zahlen(version):
    ergebnis = []
    for teil in version.split("."):
        ergebnis.append(int(teil))
    return ergebnis

def vergleiche(anforderungen, installiert):
    probleme = []
    for name in sorted(anforderungen):
        spez = anforderungen[name]
        ist = installiert.get(name, "0")
        operator, version = spez[:2], spez[2:]
        if spez == "":
            continue
        if operator == "==":
            if ist != version:
                probleme.append(f"{name}: {ist} statt {version}")
        elif operator == ">=":
            if als_zahlen(ist) < als_zahlen(version):
                probleme.append(f"{name}: {ist} zu alt, mindestens {version}")
        else:
            probleme.append(f"{name}: {spez} nicht prüfbar")
    return probleme

probleme = vergleiche(anforderungen, installiert)
for problem in probleme:
    print(problem)
if not probleme:
    print("Alles passt")
```

```python richtig
anforderungen = {"robotframework": "==7.5.1", "robotframework-browser": ">=21.0", "requests": "", "robotframework-requests": "~=0.9", "pyyaml": ">=6.0"}
installiert = {"robotframework": "7.0.1", "robotframework-browser": "21.1.0", "requests": "2.32.3", "robotframework-requests": "0.9.7"}

def als_zahlen(version):
    ergebnis = []
    for teil in version.split("."):
        ergebnis.append(int(teil))
    return ergebnis

def problem(name, spez, ist):
    """Ein Problem als Text oder None, wenn alles passt."""
    if ist is None:
        return f"{name}: fehlt"
    if spez.startswith("=="):
        if ist != spez[2:]:
            return f"{name}: {ist} statt {spez[2:]}"
    elif spez.startswith(">="):
        if als_zahlen(ist) < als_zahlen(spez[2:]):
            return f"{name}: {ist} zu alt, mindestens {spez[2:]}"
    elif spez:
        return f"{name}: {spez} nicht prüfbar"
    return None

def vergleiche(anforderungen, installiert):
    ergebnisse = []
    for name in sorted(anforderungen):
        ergebnisse.append(problem(name, anforderungen[name], installiert.get(name)))
    probleme = []
    for text in ergebnisse:
        if text is not None:
            probleme.append(text)
    return probleme

probleme = vergleiche(anforderungen, installiert)
if probleme:
    print("\n".join(probleme))
else:
    print("Alles passt")
```

```markdown merksatz
Eine Prüfung vor dem Lauf vergleicht Anforderung und Installation Paket für Paket. Versionen vergleicht sie als Zahlen, nie als Text.
```

## Wofür in Robot Framework? {id=wofuer-in-robot-framework typ=robot}

Jedes Robot-Projekt hat eine `requirements.txt`. Sie legt fest, welche Libraries die Suite braucht:

```text
robotframework==7.5.1
robotframework-browser==21.1.0
robotframework-requests==0.9.7
```

```robot
*** Settings ***
Library    Browser
Library    RequestsLibrary
```

In der Pipeline steht vor dem Testlauf `python -m pip install -r requirements.txt`, für die Browser-Library zusätzlich `rfbrowser init`. Fehlt ein Paket, meldet Robot Framework etwa `Importing library 'Browser' failed: ModuleNotFoundError: No module named 'Browser'`. Das ist dann kein Fehler im Test, sondern in der Einrichtung: falsche venv, oder die `requirements.txt` wurde nicht installiert. Beachte auch hier: Das Paket heißt `robotframework-browser`, die Library `Browser`.

## Wiederholung {typ=karten}

```python karte
auswahl = []
for t in "7.10.2".split("."):
    auswahl.append(int(t))
print(auswahl)
```

```python karte
zeile = "requests  # für API-Tests"
print(zeile.split("#")[0].strip())
```

```python karte
spez = ">=21.0"
print(spez[:2], spez[2:])
```

## Einstufung: Versionsangabe zerlegen {id=einstufung-versionsangabe typ=vorhersage zweck=einstufung}

Was gibt der Code aus?

```python code
spez = "robotframework>=7.0"
name, version = spez.split(">=")
teile = []
for t in version.split("."):
    teile.append(int(t))
print(name, teile, teile >= [6, 1])
```

```text denkfehler
robotframework>= [7, 0] True
---
`split(">=")` trennt an `>=` und entfernt es. Übrig bleiben Name und Version.
```

```text denkfehler
robotframework [7, 0] False
---
Listen vergleicht Python Stelle für Stelle: 7 ist größer als 6, damit ist `[7, 0]` größer als `[6, 1]`.
```

## Einstufung: Gepinnte Zeilen erkennen {id=einstufung-gepinnt typ=luecke zweck=einstufung}

**Aufgabe:** Eine Zeile gilt als gepinnt, wenn sie eine exakte Version vorgibt. Ersetze die Lücke.

```python start
def gepinnt(zeile):
    return ___ in zeile

for zeile in ["robotframework==7.5.1", "requests>=2.0", "pyyaml"]:
    print(zeile, gepinnt(zeile))
```

```python check
zeilen = zeilen_von(ausgabe)
pruefe(zeilen == ["robotframework==7.5.1 True", "requests>=2.0 False", "pyyaml False"], f"Die Ausgabe passt noch nicht: {zeilen}")
pruefe(gepinnt("a~=1.0") is False, "~= ist keine exakte Version.")
```

```python loesung
def gepinnt(zeile):
    return "==" in zeile

for zeile in ["robotframework==7.5.1", "requests>=2.0", "pyyaml"]:
    print(zeile, gepinnt(zeile))
```

```python falsch
def gepinnt(zeile):
    return "=" in zeile

for zeile in ["robotframework==7.5.1", "requests>=2.0", "pyyaml"]:
    print(zeile, gepinnt(zeile))
```

```python falsch
def gepinnt(zeile):
    return ">=" in zeile

for zeile in ["robotframework==7.5.1", "requests>=2.0", "pyyaml"]:
    print(zeile, gepinnt(zeile))
```
