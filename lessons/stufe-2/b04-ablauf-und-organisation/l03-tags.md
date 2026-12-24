---
id: s2-b04-l03
titel: Tags
stufe: 2
block: 4
block_titel: Ablauf und Organisation
nummer: 3
dauer_min: 25
version: 1
fuehrt_ein: [rf-tags]
braucht: [print, strings, kommentare, variablen, zahlen, rechnen, bool, type, typumwandlung, objekte, methoden, f-strings, listen, index, len, in, listen-aendern, slicing, dict, get, tupel, sets, verschachtelt, vergleiche, bool-logik, if, einrueckung, for, range, while, schleifen-steuerung, zaehlmuster, assert, comprehensions, funktionen, return, parameter, scope, module, eigene-module, exceptions, raise, dateien, with, dateien-schreiben, json, klassen, self, zustand, klassen-design, debugging, venv, pip, rf-testfall, rf-libraries, rf-ausfuehren, rf-log, rf-variablen, rf-listen-dicts, rf-gueltigkeit, rf-umgebungen, rf-keywords, rf-argumente, rf-resources, rf-projekt, rf-kontrollfluss, rf-setup]
ziele:
  - Tests mit Tags nach Zweck und Fachgebiet kennzeichnen
  - Mit --include und --exclude genau die Tests starten, die gerade gebraucht werden
  - Tags so wählen, dass Report und Pipeline davon profitieren
---

## Tests markieren {id=tests-markieren typ=info}

Tags sind Etiketten an Tests. Mit ihnen startest du gezielt eine Auswahl und siehst im Report Zahlen pro Etikett:

```robot
*** Settings ***
Test Tags    login

*** Test Cases ***
Anmelden
    [Tags]    smoke
    Log    a

Passwort vergessen
    [Tags]    smoke    wip
    Log    b

Abmelden
    [Tags]    -login    regression
    Log    c
```

- `Test Tags` unter `*** Settings ***` gilt für alle Tests der Datei, `[Tags]` für einen Test.
- Ein Tag mit Minus wie `-login` nimmt einen geerbten Tag wieder weg.
- Groß- und Kleinschreibung, Leerzeichen und Unterstriche zählen bei Tags nicht.

Beim Start wählst du aus:

```text
robot --include smoke tests/                     # nur Tests mit smoke
robot --include smoke --exclude wip tests/       # smoke, aber nichts, was in Arbeit ist
robot --include "smoke AND login" tests/         # beides muss passen
```

Bewährte Tags: `smoke` für den schnellen Rauchtest nach jedem Deployment und `regression` für den großen Lauf. Dazu Fachgebiete wie `login`, die Nummer eines Tickets und `wip` für Tests, die noch nicht fertig sind.

```markdown hintergrund
Neben `AND` gibt es `OR` und `NOT`: `--include "smoke NOT wip"`. Schreib Operatoren groß und mit Leerzeichen drumherum, sonst warnt das aktuelle Robot Framework.

In Python gibt es für solche Prüfungen zwei Abkürzungen: `all(...)` ist wahr, wenn jede Bedingung wahr ist, `any(...)`, wenn mindestens eine wahr ist. Die zweite Musterlösung nutzt sie.

Tags mit dem Präfix `robot:` haben feste Bedeutungen. `robot:skip` überspringt einen Test, er erscheint im Report gelb als übersprungen.

In älteren Suiten triffst du `Force Tags` und `Default Tags`. Sie laufen noch, neu schreibst du `Test Tags` und nimmst Ausnahmen mit `-tag` im einzelnen Test.
```

## Welche Tests laufen? {id=welche-tests-laufen typ=frage}

Mit den drei Tests oben: Welche laufen bei `robot --include smoke --exclude wip tests/`?

```text wahl-richtig
Nur `Anmelden`.
```

```text wahl
`Anmelden` und `Passwort vergessen`.
---
`Passwort vergessen` hat zwar `smoke`, aber auch `wip`. `--exclude` gewinnt.
```

```text wahl
Alle drei, weil `login` über `Test Tags` an allen hängt.
---
Gefiltert wird nach `smoke` und `wip`. `login` spielt hier keine Rolle, und `Abmelden` hat es ohnehin entfernt.
```

```markdown erklaerung
Erst nimmt `--include` alle Tests mit `smoke`, dann wirft `--exclude` alles mit `wip` hinaus. Übrig bleibt `Anmelden`.
```

## Welche Tags hat der Test? {id=welche-tags-hat-der-test typ=frage}

Welche Tags hat `Abmelden` aus dem Beispiel oben?

```text wahl-richtig
Nur `regression`.
```

```text wahl
`login` und `regression`.
---
`-login` in `[Tags]` entfernt das geerbte `login` aus `Test Tags`.
```

```text wahl
`login`, `regression` und `-login`.
---
Ein Tag mit Minus vorne ist kein eigener Tag, sondern die Anweisung, diesen Tag zu entfernen.
```

```markdown erklaerung
`Test Tags` gibt allen Tests `login`, `[Tags]    -login    regression` entfernt es wieder und fügt `regression` hinzu. So hat ein einzelner Test eine Ausnahme, ohne dass man die Einstellung für alle ändert.
```

## Auswahl wie robot {id=auswahl-wie-robot typ=schreiben}

Ein Planungswerkzeug soll vorab zeigen, welche Tests eine Auswahl trifft.

**Aufgabe:** Schreib `laeuft(tags, include, exclude)`. `tags` ist die Liste der Tags eines Tests, `include` und `exclude` sind Listen von Mustern. Ein Muster ist ein Tag oder mehrere, verbunden mit ` AND `. Ein Muster passt, wenn alle seine Tags am Test hängen. Groß- und Kleinschreibung, Leerzeichen und Unterstriche zählen nicht. Ein Test läuft, wenn `include` leer ist oder eins seiner Muster passt, und keins aus `exclude` passt. Gib für jede Auswahl in `AUSWAHLEN` die Namen der laufenden Tests aus:

```text
['Anmelden', 'Passwort vergessen']
['Anmelden']
['Anmelden', 'Passwort vergessen']
['Anmelden', 'Abmelden']
```

```python start
TESTS = {
    "Anmelden": ["login", "smoke"],
    "Passwort vergessen": ["login", "smoke", "wip"],
    "Abmelden": ["regression"],
}
AUSWAHLEN = [
    (["smoke"], []),
    (["smoke"], ["wip"]),
    (["SMOKE AND login"], []),
    ([], ["WIP"]),
]
# Dein Code
```

```text tipp
Schreib zuerst `normalisiere(tag)`: klein, ohne Leerzeichen und Unterstriche. Ein Muster zerlegst du mit `muster.split(" AND ")`.
```

```text tipp
`passt(tags, muster)` ist wahr, wenn jeder Teil des Musters in den normalisierten Tags steht. Fehlt ein Teil, gibst du sofort `False` zurück. In `laeuft` prüfst du zuerst `exclude`, dann `include`.
```

```python check
zeilen = [z.strip() for z in ausgabe.splitlines() if z.strip()]
pruefe(zeilen == ["['Anmelden', 'Passwort vergessen']", "['Anmelden']", "['Anmelden', 'Passwort vergessen']", "['Anmelden', 'Abmelden']"], f"Die Ausgabe passt noch nicht: {zeilen}")
pruefe(laeuft(["Ticket_123"], ["ticket 123"], []) is True, "Unterstriche und Leerzeichen zählen nicht.")
pruefe(laeuft(["smoke"], ["smoke AND login"], []) is False, "Bei AND müssen alle Tags passen.")
pruefe(laeuft(["smoke", "login"], ["regression", "smoke"], ["wip AND login"]) is True, "Ein passendes Include reicht, ein Exclude mit AND braucht beide Tags.")
pruefe(laeuft(["smoke", "login", "wip"], [], ["wip AND login"]) is False, "Passt ein Exclude, läuft der Test nicht.")
```

```python loesung
TESTS = {
    "Anmelden": ["login", "smoke"],
    "Passwort vergessen": ["login", "smoke", "wip"],
    "Abmelden": ["regression"],
}
AUSWAHLEN = [
    (["smoke"], []),
    (["smoke"], ["wip"]),
    (["SMOKE AND login"], []),
    ([], ["WIP"]),
]

def normalisiere(tag):
    return tag.lower().replace(" ", "").replace("_", "")

def passt(tags, muster):
    vorhanden = [normalisiere(t) for t in tags]
    for teil in muster.split(" AND "):
        if normalisiere(teil) not in vorhanden:
            return False
    return True

def laeuft(tags, include, exclude):
    for muster in exclude:
        if passt(tags, muster):
            return False
    if not include:
        return True
    for muster in include:
        if passt(tags, muster):
            return True
    return False

for include, exclude in AUSWAHLEN:
    print([name for name, tags in TESTS.items() if laeuft(tags, include, exclude)])
```

```python falsch
TESTS = {
    "Anmelden": ["login", "smoke"],
    "Passwort vergessen": ["login", "smoke", "wip"],
    "Abmelden": ["regression"],
}
AUSWAHLEN = [
    (["smoke"], []),
    (["smoke"], ["wip"]),
    (["SMOKE AND login"], []),
    ([], ["WIP"]),
]

def laeuft(tags, include, exclude):
    for muster in exclude:
        if muster in tags:
            return False
    if not include:
        return True
    for muster in include:
        if muster in tags:
            return True
    return False

for include, exclude in AUSWAHLEN:
    print([name for name, tags in TESTS.items() if laeuft(tags, include, exclude)])
```

```python falsch
TESTS = {
    "Anmelden": ["login", "smoke"],
    "Passwort vergessen": ["login", "smoke", "wip"],
    "Abmelden": ["regression"],
}
AUSWAHLEN = [
    (["smoke"], []),
    (["smoke"], ["wip"]),
    (["SMOKE AND login"], []),
    ([], ["WIP"]),
]

def normalisiere(tag):
    return tag.lower().replace(" ", "").replace("_", "")

def passt(tags, muster):
    vorhanden = [normalisiere(t) for t in tags]
    for teil in muster.split(" AND "):
        if normalisiere(teil) in vorhanden:
            return True
    return False

def laeuft(tags, include, exclude):
    for muster in exclude:
        if passt(tags, muster):
            return False
    if not include:
        return True
    for muster in include:
        if passt(tags, muster):
            return True
    return False

for include, exclude in AUSWAHLEN:
    print([name for name, tags in TESTS.items() if laeuft(tags, include, exclude)])
```

```python richtig
TESTS = {
    "Anmelden": ["login", "smoke"],
    "Passwort vergessen": ["login", "smoke", "wip"],
    "Abmelden": ["regression"],
}
AUSWAHLEN = [
    (["smoke"], []),
    (["smoke"], ["wip"]),
    (["SMOKE AND login"], []),
    ([], ["WIP"]),
]

def normalisiere(tag):
    return tag.lower().replace(" ", "").replace("_", "")

def passt(tags, muster):
    vorhanden = [normalisiere(t) for t in tags]
    return all(normalisiere(teil) in vorhanden for teil in muster.split(" AND "))

def laeuft(tags, include, exclude):
    raus = any(passt(tags, m) for m in exclude)
    drin = not include or any(passt(tags, m) for m in include)
    return drin and not raus

for include, exclude in AUSWAHLEN:
    print([name for name, tags in TESTS.items() if laeuft(tags, include, exclude)])
```

```markdown merksatz
`--include` wählt aus, `--exclude` wirft wieder hinaus, und `--exclude` gewinnt. Tags vergleicht Robot Framework ohne Groß- und Kleinschreibung, Leerzeichen und Unterstriche.
```

## Tags auf deinem Rechner {id=tags-auf-deinem-rechner typ=lokal}

Versieh deine Tests in `robot-lernen` mit Tags:

1. Gib allen Tests in `tests/01__einstieg/` über `Test Tags` den Tag `einstieg`, den Browser-Tests `browser`.
2. Markiere zwei schnelle Tests mit `smoke` und den absichtlich roten Test mit `wip`.
3. Starte nacheinander:

```text
robot --outputdir ergebnisse --include smoke tests/
robot --outputdir ergebnisse --exclude wip tests/
robot --outputdir ergebnisse --include "browser AND smoke" tests/
```

4. Öffne nach dem zweiten Lauf `report.html` und such die Statistik nach Tags.

```markdown selbstcheck
- Mit `--include smoke` laufen genau deine zwei Smoke-Tests
- Mit `--exclude wip` ist der Lauf grün, weil der absichtlich rote Test fehlt
- Der Report zeigt eine Statistik pro Tag
- Mit `"browser AND smoke"` laufen nur Tests, die beide Tags haben, oder keiner, wenn es keinen gibt
```

```text tipp
Ohne Anführungszeichen wird `browser AND smoke` an den Leerzeichen getrennt, und robot hält `AND` und `smoke` für Pfade.
```

```text tipp
Trifft eine Auswahl keinen einzigen Test, endet robot mit einem Fehler und dem Exit-Code 252, wie bei `--test` (Block 1).
```

```markdown merksatz
Tags machen aus einer großen Suite viele kleine: Rauchtest nach dem Deployment, Fachgebiet beim Entwickeln, alles in der Nacht.
```
