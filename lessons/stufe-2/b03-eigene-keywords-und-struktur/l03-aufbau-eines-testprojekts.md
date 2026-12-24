---
id: s2-b03-l03
titel: Aufbau eines Testprojekts
stufe: 2
block: 3
block_titel: Eigene Keywords und Struktur
nummer: 3
dauer_min: 25
version: 1
fuehrt_ein: [rf-projekt]
braucht: [print, strings, kommentare, variablen, zahlen, rechnen, bool, type, typumwandlung, objekte, methoden, f-strings, listen, index, len, in, listen-aendern, slicing, dict, get, tupel, sets, verschachtelt, vergleiche, bool-logik, if, einrueckung, for, range, while, schleifen-steuerung, zaehlmuster, assert, comprehensions, funktionen, return, parameter, scope, module, eigene-module, exceptions, raise, dateien, with, dateien-schreiben, json, klassen, self, zustand, klassen-design, debugging, venv, pip, rf-testfall, rf-libraries, rf-ausfuehren, rf-log, rf-variablen, rf-listen-dicts, rf-gueltigkeit, rf-umgebungen, rf-keywords, rf-resources]
ziele:
  - Ein Testprojekt in Ordner für Tests, Keywords, Libraries und Ergebnisse gliedern
  - Vorhersagen, welchen Suite-Namen Robot Framework aus Ordnern und Dateien macht
  - Einstellungen für eine ganze Suite in einer __init__.robot ablegen
---

## Ordnung, die mitwächst {id=ordnung-die-mitwaechst typ=info}

Ein paar Tests passen in eine Datei. Eine Testsuite für ein ganzes Produkt braucht eine Ordnung, die jeder im Team versteht. So sieht ein übliches Projekt aus:

```text
robot-lernen/
├── tests/                Testfälle, nach Fachgebiet in Unterordnern
│   ├── __init__.robot    Einstellungen für alle Tests darunter
│   ├── 01__login/
│   └── 02__suche/
├── resources/            eigene Keywords (.resource), ab Block 2
├── libraries/            eigene Python-Libraries, ab Block 5
├── variablen/            Werte pro Umgebung, ab Block 4
├── ergebnisse/           Log und Report, steht in .gitignore
├── requirements.txt
└── .gitignore
```

Aus Ordnern und Dateien macht Robot Framework die **Suite-Namen**:

- Die Endung `.robot` fällt weg, Unterstriche werden zu Leerzeichen.
- Ist ein Name ganz klein geschrieben, bekommt jedes Wort einen großen Anfangsbuchstaben: `login_basis` wird `Login Basis`. Sonst bleibt er, wie er ist: `API_checks` wird `API checks`.
- Ein Präfix mit zwei Unterstrichen fällt weg: Aus `01__login` wird `Login`. So legst du die Reihenfolge fest, denn Suiten laufen alphabetisch.

Eine Datei `__init__.robot` in einem Ordner gilt für die Suite dieses Ordners. Sie hat keine Testfälle, sondern Einstellungen wie eine Beschreibung oder ein `Suite Setup`, das einmal vor allen Tests darunter läuft.

```robot
*** Settings ***
Documentation    Alle Tests des Lernprojekts
Suite Setup      Log    Die Suite startet
```

```markdown hintergrund
Robot Framework sucht nur nach `.robot`-Dateien, wenn du einen Ordner übergibst. `.resource`-Dateien mit Keywords werden nie als Tests ausgeführt, darum liegen sie gut in einem eigenen Ordner.

Teams gliedern Tests meist nach Fachgebiet (Login, Suche, Bestellung), nicht nach Technik. Wer einen Fehler im Login sucht, findet so alle passenden Tests an einer Stelle.
```

## Wie heißt die Suite? {id=wie-heisst-die-suite typ=frage}

Robot Framework läuft über den Ordner `tests/`. Wie heißt die Suite der Datei `tests/02__suche/suche_mit_filter.robot`?

```text wahl-richtig
`Tests.Suche.Suche Mit Filter`
```

```text wahl
`Tests.02__suche.suche_mit_filter`
---
Unterstriche werden zu Leerzeichen, und das Präfix `02__` fällt weg.
```

```text wahl
`Suche Mit Filter`
---
Der volle Name enthält alle übergeordneten Suiten, getrennt durch Punkte.
```

```text wahl
`Tests.02 Suche.Suche Mit Filter`
---
Ein Präfix vor zwei Unterstrichen verschwindet ganz. Es dient nur der Reihenfolge.
```

```markdown erklaerung
`tests` wird `Tests`, `02__suche` wird `Suche`, `suche_mit_filter` wird `Suche Mit Filter`. Diesen vollen Namen brauchst du etwa für `--suite` und findest ihn im Log wieder.
```

## Wohin mit dem Suite Setup? {id=wohin-mit-dem-suite-setup typ=frage}

Vor allen Tests unter `tests/` soll einmal eine Testumgebung vorbereitet werden, egal welche Datei gerade läuft. Wohin gehört das `Suite Setup`?

```text wahl-richtig
In `tests/__init__.robot`, unter `*** Settings ***`.
```

```text wahl
In jede Testdatei einmal.
---
Dann liefe die Vorbereitung vor jeder Datei erneut, und jede neue Datei müsste daran denken.
```

```text wahl
In `requirements.txt`.
---
Dort stehen nur Pakete mit Versionen. Robot Framework liest die Datei gar nicht.
```

```markdown erklaerung
Die `__init__.robot` gehört zur Suite des Ordners. Ihr `Suite Setup` läuft einmal, bevor irgendein Test darunter startet, und ihr `Suite Teardown` einmal am Ende.
```

## Suite-Namen nachbauen {id=suite-namen-nachbauen typ=schreiben}

Ein Werkzeug für Auswertungen soll aus dem Pfad einer Testdatei den Suite-Namen bilden, genau wie Robot Framework.

**Aufgabe:** Schreib `suite_name(pfad)`. Sie zerlegt den Pfad an `/` und bildet für jeden Teil den Namen nach den Regeln oben: Endung `.robot` weg, Präfix bis einschließlich `__` weg, Unterstriche zu Leerzeichen, ganz kleine Namen mit großen Anfangsbuchstaben. Die Teile verbindet sie mit Punkten. Gib für jeden Pfad in `PFADE` den Namen aus:

```text
Tests.Login.Login Basis
Tests.Login.API checks
Tests.Suche.sucheMitFilter
```

```python start
PFADE = [
    "tests/01__login/login_basis.robot",
    "tests/01__login/API_checks.robot",
    "tests/02__suche/sucheMitFilter.robot",
]
# Dein Code
```

```text tipp
Schreib zuerst eine Funktion für einen einzelnen Teil. `teil.split("__")[-1]` liefert den Text nach dem Präfix, auch wenn es keins gibt.
```

```text tipp
Ob ein Name ganz klein ist, prüfst du mit `name == name.lower()`. Dann hilft `" ".join(wort.capitalize() for wort in name.split())`.
```

```python check
zeilen = [z.strip() for z in ausgabe.splitlines() if z.strip()]
pruefe(zeilen == ["Tests.Login.Login Basis", "Tests.Login.API checks", "Tests.Suche.sucheMitFilter"], f"Die Ausgabe passt noch nicht: {zeilen}")
for pfad, soll in [("tests/smoke_tests.robot", "Tests.Smoke Tests"), ("abnahme/10__Bestellung/bestellen.robot", "Abnahme.Bestellung.Bestellen"), ("erster_test.robot", "Erster Test")]:
    pruefe(suite_name(pfad) == soll, f"suite_name({pfad!r}) soll {soll!r} liefern, nicht {suite_name(pfad)!r}.")
```

```python loesung
PFADE = [
    "tests/01__login/login_basis.robot",
    "tests/01__login/API_checks.robot",
    "tests/02__suche/sucheMitFilter.robot",
]

def teil_name(teil):
    if teil.endswith(".robot"):
        teil = teil[:-len(".robot")]
    name = teil.split("__")[-1].replace("_", " ").strip()
    if name == name.lower():
        name = " ".join(wort.capitalize() for wort in name.split())
    return name

def suite_name(pfad):
    return ".".join(teil_name(teil) for teil in pfad.split("/") if teil)

for pfad in PFADE:
    print(suite_name(pfad))
```

```python falsch
PFADE = [
    "tests/01__login/login_basis.robot",
    "tests/01__login/API_checks.robot",
    "tests/02__suche/sucheMitFilter.robot",
]

def teil_name(teil):
    if teil.endswith(".robot"):
        teil = teil[:-len(".robot")]
    name = teil.split("__")[-1].replace("_", " ").strip()
    return " ".join(wort.capitalize() for wort in name.split())

def suite_name(pfad):
    return ".".join(teil_name(teil) for teil in pfad.split("/") if teil)

for pfad in PFADE:
    print(suite_name(pfad))
```

```python falsch
PFADE = [
    "tests/01__login/login_basis.robot",
    "tests/01__login/API_checks.robot",
    "tests/02__suche/sucheMitFilter.robot",
]

def teil_name(teil):
    if teil.endswith(".robot"):
        teil = teil[:-len(".robot")]
    name = teil.replace("_", " ").strip()
    if name == name.lower():
        name = " ".join(wort.capitalize() for wort in name.split())
    return name

def suite_name(pfad):
    return ".".join(teil_name(teil) for teil in pfad.split("/") if teil)

for pfad in PFADE:
    print(suite_name(pfad))
```

```python richtig
PFADE = [
    "tests/01__login/login_basis.robot",
    "tests/01__login/API_checks.robot",
    "tests/02__suche/sucheMitFilter.robot",
]

def suite_name(pfad):
    namen = []
    for teil in pfad.replace(".robot", "").split("/"):
        if "__" in teil:
            teil = teil[teil.index("__") + 2:]
        name = teil.replace("_", " ")
        if name.lower() == name:
            name = name.title()
        namen.append(name)
    return ".".join(namen)

for pfad in PFADE:
    print(suite_name(pfad))
```

```markdown merksatz
Ordner und Dateinamen sind die Gliederung, die alle im Log sehen. Ein gutes Projekt hat sprechende Namen und eine `__init__.robot` für alles, was für viele Tests gilt.
```

## Projekt gliedern auf deinem Rechner {id=projekt-gliedern typ=lokal}

Bring deinen Übungsordner in Form:

1. Leg die Ordner `tests/01__einstieg`, `resources`, `libraries` und `variablen` an.
2. Verschiebe `erster_test.robot` und `suche.robot` nach `tests/01__einstieg/`.
3. Leg `tests/__init__.robot` an:

```robot
*** Settings ***
Documentation    Alle Tests des Lernprojekts
Suite Setup      Log    Die Suite startet
```

4. Starte alles mit `robot --outputdir ergebnisse tests/`.

Leere Ordner nimmt Git nicht mit. Wenn du das Projekt teilst, leg in `resources`, `libraries` und `variablen` je eine leere Datei `.gitkeep`.

```markdown selbstcheck
- Die Konsole zeigt die oberste Suite als `Tests :: Alle Tests` und darunter `Tests.Einstieg`
- Die Tests aus beiden Dateien laufen weiter wie vorher
- In `ergebnisse/log.html` steht beim Suite Setup die Meldung „Die Suite startet“
```

```text tipp
Robot Framework meldet `contains no tests`? Dann hast du die `__init__.robot` statt des Ordners gestartet. Übergib immer den Ordner: `tests/`.
```

```text tipp
Die Beschreibung steht hinter `::` in der Konsole. Fehlt sie, ist die `__init__.robot` vielleicht falsch benannt: zwei Unterstriche vor und nach `init`.
```

```markdown merksatz
Tests nach Fachgebiet in Ordnern, gemeinsame Einstellungen in `__init__.robot`, Ergebnisse außerhalb des Repositorys.
```
