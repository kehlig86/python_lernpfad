---
id: s2-b03-l02
titel: Resource-Dateien
stufe: 2
block: 3
block_titel: Eigene Keywords und Struktur
nummer: 2
dauer_min: 25
version: 1
fuehrt_ein: [rf-resources]
braucht: [print, strings, kommentare, variablen, zahlen, rechnen, bool, type, typumwandlung, objekte, methoden, f-strings, listen, index, len, in, listen-aendern, slicing, dict, get, tupel, sets, verschachtelt, vergleiche, bool-logik, if, einrueckung, for, range, while, schleifen-steuerung, zaehlmuster, assert, comprehensions, funktionen, return, parameter, scope, module, eigene-module, exceptions, raise, dateien, with, dateien-schreiben, json, klassen, self, zustand, klassen-design, debugging, venv, pip, rf-testfall, rf-libraries, rf-ausfuehren, rf-log, rf-variablen, rf-listen-dicts, rf-gueltigkeit, rf-umgebungen, rf-keywords]
ziele:
  - Keywords und Variablen in Resource-Dateien auslagern und in mehreren Tests nutzen
  - Pfade zu Resource-Dateien so angeben, dass sie überall funktionieren
  - Fehler beim Einbinden von Resource-Dateien erkennen
---

## Keywords für alle {id=keywords-fuer-alle typ=info}

Ein Keyword, das nur in einer Testdatei steht, kennt nur diese Datei. Damit alle Tests es nutzen können, kommt es in eine **Resource-Datei** mit der Endung `.resource`:

```robot
*** Settings ***
Library    Collections

*** Variables ***
${STANDARD_MENGE}    1

*** Keywords ***
Lege Bestellung An
    [Arguments]    ${artikel}    ${menge}=${STANDARD_MENGE}
    RETURN    ${menge} x ${artikel}
```

Eine Resource-Datei darf alles außer Testfällen: Libraries und andere Resources einbinden, Variablen und Keywords anlegen. Eine Testdatei holt sie mit `Resource` unter `*** Settings ***`:

```robot
*** Settings ***
Resource    ../../resources/bestellung.resource

*** Test Cases ***
Bestellung mit Standardmenge
    ${bestellung}=    Lege Bestellung An    Kabel
    Should Be Equal    ${bestellung}    1 x Kabel
```

Der Pfad gilt **relativ zur Datei, die ihn einbindet**. Liegt der Test in `tests/02__grundlagen/`, geht es mit `../../` zwei Ordner hoch zum Projektordner und von dort nach `resources/`.

```markdown hintergrund
Findet Robot Framework eine Resource-Datei nicht relativ zur Datei, sucht es zusätzlich in den Suchpfaden von Python. Bei `python -m robot` gehört der aktuelle Ordner dazu, beim Befehl `robot` nicht. Ein Pfad wie `resources/bestellung.resource` klappt darum manchmal und manchmal nicht. Mit Pfaden relativ zur Datei bist du auf der sicheren Seite. `${CURDIR}` steht für den Ordner der aktuellen Datei, falls du ihn ausdrücklich brauchst.

Gibt es denselben Keyword-Namen in zwei Resource-Dateien, schreibst du den Dateinamen davor: `bestellung.Lege Bestellung An`.

Teams schneiden Resource-Dateien nach Fachgebiet: `login.resource`, `bestellung.resource`, dazu eine `gemeinsam.resource` für alles, was überall gebraucht wird.
```

## Testfälle in der Resource-Datei {id=testfaelle-in-der-resource typ=frage}

Jemand hat in `bestellung.resource` unter die Keywords noch einen Test geschrieben, zum schnellen Ausprobieren. Was passiert, wenn eine Testdatei sie einbindet?

```text wahl-richtig
Robot Framework meldet `Resource file with 'Test Cases' section is invalid.`, und die Keywords daraus fehlen.
```

```text wahl
Der Test aus der Resource-Datei läuft zusätzlich mit.
---
Resource-Dateien werden nie als Tests ausgeführt. Ein Abschnitt mit Testfällen macht die ganze Datei ungültig.
```

```text wahl
Robot Framework ignoriert den Testfall still, die Keywords funktionieren.
---
Robot Framework meldet die Datei als ungültig, und Tests, die ihre Keywords nutzen, scheitern mit `No keyword with name`.
```

```markdown erklaerung
Eine Resource-Datei ist eine Sammlung von Bausteinen, kein Test. Zum Ausprobieren gehört der Test in eine eigene `.robot`-Datei, die die Resource einbindet.
```

## Lokal grün, in der Pipeline rot {id=lokal-gruen-pipeline-rot typ=frage}

Ein Test in `tests/02__grundlagen/bestellung.robot` bindet so ein:

```robot
*** Settings ***
Resource    resources/bestellung.resource
```

Bei dir läuft `python -m robot tests/` im Projektordner grün. In der Pipeline scheitert `robot tests/` mit `Resource file 'resources/bestellung.resource' does not exist.` Was ist die beste Lösung?

```text wahl-richtig
Den Pfad relativ zur Testdatei schreiben: `../../resources/bestellung.resource`.
```

```text wahl
Die Pipeline soll auch `python -m robot` nutzen.
---
Das kaschiert den Fehler nur: Es hängt dann davon ab, aus welchem Ordner jemand startet. Ein Pfad relativ zur Datei klappt immer.
```

```text wahl
Die Resource-Datei in jeden Testordner kopieren.
---
Kopien laufen auseinander, sobald jemand eine davon ändert. Eine Resource-Datei gibt es genau einmal.
```

```markdown erklaerung
Relativ zur Datei sucht Robot Framework immer zuerst. Nur wenn es dort nichts findet, schaut es in den Suchpfaden von Python, und dazu gehört der aktuelle Ordner bei `python -m robot`, beim Befehl `robot` aber nicht. Daher der Unterschied zwischen deinem Rechner und der Pipeline.
```

## Relative Pfade berechnen {id=relative-pfade-berechnen typ=schreiben}

Ein Skript soll beim Anlegen neuer Testdateien die richtige `Resource`-Zeile vorschlagen.

**Aufgabe:** Schreib `relativ(von_datei, zu_datei)`. Beide Pfade sind relativ zum Projektordner und mit `/` getrennt. Die Funktion gibt den Pfad von der Datei `von_datei` aus zu `zu_datei` zurück: für jeden Ordner von `von_datei`, der nicht auch am Anfang von `zu_datei` steht, ein `../`, dann der Rest von `zu_datei`. Gib für die Fälle in `FAELLE` je eine Zeile `Resource    <pfad>` aus:

```text
Resource    ../../resources/bestellung.resource
Resource    ../resources/login.resource
Resource    gemeinsam.resource
```

```python start
FAELLE = [
    ("tests/02__grundlagen/bestellung.robot", "resources/bestellung.resource"),
    ("tests/login.robot", "resources/login.resource"),
    ("resources/login.resource", "resources/gemeinsam.resource"),
]
# Dein Code
```

```text tipp
Zerleg beide Pfade an `/`. Bei `von_datei` zählen nur die Ordner, also alles außer dem letzten Teil.
```

```text tipp
Zähl, wie viele Ordner am Anfang gleich sind. Für die übrigen Ordner von `von_datei` kommt je ein `../`, dahinter die restlichen Teile von `zu_datei`, verbunden mit `/`.
```

```python check
zeilen = [z.strip() for z in ausgabe.splitlines() if z.strip()]
pruefe(zeilen == ["Resource    ../../resources/bestellung.resource", "Resource    ../resources/login.resource", "Resource    gemeinsam.resource"], f"Die Ausgabe passt noch nicht: {zeilen}")
for von, zu, soll in [("a.robot", "resources/x.resource", "resources/x.resource"), ("tests/a/b/c.robot", "tests/a/d/x.resource", "../d/x.resource"), ("tests/a.robot", "tests/x.resource", "x.resource")]:
    pruefe(relativ(von, zu) == soll, f"relativ({von!r}, {zu!r}) soll {soll!r} liefern, nicht {relativ(von, zu)!r}.")
```

```python loesung
FAELLE = [
    ("tests/02__grundlagen/bestellung.robot", "resources/bestellung.resource"),
    ("tests/login.robot", "resources/login.resource"),
    ("resources/login.resource", "resources/gemeinsam.resource"),
]

def relativ(von_datei, zu_datei):
    ordner = von_datei.split("/")[:-1]
    ziel = zu_datei.split("/")
    gleich = 0
    while gleich < len(ordner) and gleich < len(ziel) - 1 and ordner[gleich] == ziel[gleich]:
        gleich += 1
    hoch = [".."] * (len(ordner) - gleich)
    return "/".join(hoch + ziel[gleich:])

for von, zu in FAELLE:
    print(f"Resource    {relativ(von, zu)}")
```

```python falsch
FAELLE = [
    ("tests/02__grundlagen/bestellung.robot", "resources/bestellung.resource"),
    ("tests/login.robot", "resources/login.resource"),
    ("resources/login.resource", "resources/gemeinsam.resource"),
]

def relativ(von_datei, zu_datei):
    ordner = von_datei.split("/")[:-1]
    return "../" * len(ordner) + zu_datei

for von, zu in FAELLE:
    print(f"Resource    {relativ(von, zu)}")
```

```python falsch
FAELLE = [
    ("tests/02__grundlagen/bestellung.robot", "resources/bestellung.resource"),
    ("tests/login.robot", "resources/login.resource"),
    ("resources/login.resource", "resources/gemeinsam.resource"),
]

def relativ(von_datei, zu_datei):
    ordner = von_datei.split("/")
    ziel = zu_datei.split("/")
    gleich = 0
    while gleich < len(ordner) and gleich < len(ziel) and ordner[gleich] == ziel[gleich]:
        gleich += 1
    hoch = [".."] * (len(ordner) - gleich)
    return "/".join(hoch + ziel[gleich:])

for von, zu in FAELLE:
    print(f"Resource    {relativ(von, zu)}")
```

```python richtig
FAELLE = [
    ("tests/02__grundlagen/bestellung.robot", "resources/bestellung.resource"),
    ("tests/login.robot", "resources/login.resource"),
    ("resources/login.resource", "resources/gemeinsam.resource"),
]

def relativ(von_datei, zu_datei):
    ordner = von_datei.split("/")[:-1]
    ziel_ordner = zu_datei.split("/")[:-1]
    datei = zu_datei.split("/")[-1]
    while ordner and ziel_ordner and ordner[0] == ziel_ordner[0]:
        ordner = ordner[1:]
        ziel_ordner = ziel_ordner[1:]
    teile = [".."] * len(ordner) + ziel_ordner + [datei]
    return "/".join(teile)

for von, zu in FAELLE:
    print(f"Resource    {relativ(von, zu)}")
```

```markdown merksatz
Pfade zu Resource-Dateien gelten relativ zur Datei, die sie einbindet. `../` geht einen Ordner hoch.
```

## Resource-Datei auf deinem Rechner {id=resource-auf-deinem-rechner typ=lokal}

Verschiebe die Keywords aus `tests/02__grundlagen/keywords.robot` (letzte Lektion) in eine Resource-Datei:

1. Leg `resources/bestellung.resource` an und schneide den Abschnitt `*** Keywords ***` aus der Testdatei aus und füge ihn dort ein.
2. Binde die Datei im Test ein: `Resource    ../../resources/bestellung.resource`.
3. Leg einen zweiten Test in `tests/01__einstieg/bestellung_kurz.robot` an, der dasselbe Keyword nutzt. Welcher Pfad ist dort richtig?
4. Starte alles mit dem Befehl `robot --outputdir ergebnisse tests/`, nicht mit `python -m robot`.

```markdown selbstcheck
- `keywords.robot` enthält nur noch Testfälle und die `Resource`-Zeile
- Beide Testdateien nutzen `Lege Bestellung An` aus derselben Resource-Datei
- Alle Tests sind grün, gestartet mit `robot`
- Fährst du im Editor über das Keyword, zeigt er, dass es aus `bestellung.resource` kommt
```

```text tipp
`Resource file '…' does not exist`? Zähl die Ordner von der Testdatei aus nach oben. Aus `tests/01__einstieg/` sind es zwei bis zum Projektordner.
```

```text tipp
Viele Editoren schlagen den Pfad beim Tippen vor. In RobotCode hilft die Vervollständigung nach `Resource    `.
```

```markdown merksatz
Keywords, die mehr als eine Testdatei braucht, gehören in eine Resource-Datei. So gibt es jedes Keyword genau einmal.
```
