---
id: s2-b04-l03
titel: Tags – Tests markieren und auswählen
stufe: 2
block: 4
block_titel: Ablauf und Organisation
nummer: 3
dauer_min: 25
version: 2
fuehrt_ein: [rf-tags]
braucht: [print, strings, kommentare, variablen, zahlen, rechnen, bool, type, typumwandlung, objekte, methoden, f-strings, listen, index, len, in, listen-aendern, slicing, dict, get, tupel, sets, verschachtelt, vergleiche, bool-logik, if, einrueckung, for, range, while, schleifen-steuerung, zaehlmuster, assert, comprehensions, funktionen, return, parameter, scope, module, eigene-module, exceptions, raise, dateien, with, dateien-schreiben, json, klassen, self, zustand, klassen-design, debugging, venv, pip, rf-testfall, rf-libraries, rf-ausfuehren, rf-log, rf-variablen, rf-listen-dicts, rf-gueltigkeit, rf-umgebungen, rf-keywords, rf-argumente, rf-resources, rf-projekt, rf-kontrollfluss, rf-setup]
ziele:
  - Tests mit Test Tags und [Tags] markieren
  - Mit --include und --exclude Tests nach Tags auswählen
  - Vorhersagen, welche Tests bei einer Tag-Auswahl laufen
---

## Tests markieren {id=tests-markieren typ=info}

Eine Suite wächst schnell auf hunderte Tests. Nicht alle sollen immer laufen: Nach jedem Commit nur die schnellen Smoke-Tests, nachts alles. Dafür bekommen Tests **Tags**:

```robot
*** Settings ***
Test Tags    stage

*** Test Cases ***
Login
    [Tags]    smoke    login
    Log To Console    Login ok

Suche
    [Tags]    regression
    Log To Console    Suche ok

Export
    [Tags]    smoke    langsam
    Log To Console    Export ok
```

- `Test Tags` in `*** Settings ***` gibt jedem Test der Datei Tags, hier `stage`.
- `[Tags]` im Test ergänzt eigene Tags. `Login` hat also `login`, `smoke` und `stage`.
- Im Report und im Log stehen die Tags neben jedem Test; der Report zählt grüne und rote Tests je Tag (im Abschnitt „Statistics by Tag“).

Ausgewählt wird im Befehl:

| Befehl | Es laufen |
| --- | --- |
| `robot --include smoke tests.robot` | Login, Export |
| `robot --exclude smoke tests.robot` | Suche |
| `robot --include smoke --exclude langsam tests.robot` | Login |
| `robot --include smokeANDlogin tests.robot` | Login |

`--include` (kurz `-i`) nimmt nur Tests mit dem Tag, `--exclude` (kurz `-e`) wirft Tests mit dem Tag raus. `--exclude` gewinnt. Mehrere `--include` gelten als „oder“, `AND` in einem Tag-Muster als „und“. Groß- und Kleinschreibung spielt keine Rolle.

```markdown hintergrund
Gute Tags beschreiben, **wann** ein Test laufen soll (`smoke`, `nightly`) oder **was** er prüft (`login`, `export`), nicht wer ihn geschrieben hat. Eine kleine, feste Liste von Tags im Team hält die Auswahl verlässlich.

In der Pipeline (Stufe 3) steht genau so ein Befehl: `robot --include smoke tests/` nach jedem Commit, `robot tests/` jede Nacht.
```

## Welche Tests laufen? {id=welche-tests-laufen typ=frage}

Welche Tests laufen mit `robot --include regression --exclude langsam tests.robot`?

```robot
*** Settings ***
Test Tags    stage

*** Test Cases ***
Anmeldung
    [Tags]    smoke
    No Operation

Suche
    [Tags]    regression
    No Operation

Bericht
    [Tags]    regression    langsam
    No Operation

Profil
    No Operation
```

```text wahl-richtig
Nur `Suche`.
```

```text wahl
`Suche` und `Bericht`
---
`Bericht` hat auch `langsam`, und `--exclude` gewinnt gegen `--include`.
```

```text wahl
`Anmeldung`, `Suche` und `Profil`
---
Mit `--include` laufen nur Tests, die den Tag haben. Ohne `--include` liefen alle außer `Bericht`.
```

```markdown erklaerung
`--include regression` nimmt `Suche` und `Bericht`. `--exclude langsam` wirft `Bericht` wieder raus. Übrig bleibt `Suche`.
```

## Welche Tags hat der Test? {id=welche-tags-hat-der-test typ=frage niveau=einstieg,basis}

Welche Tags hat `Login` im Report?

```robot
*** Settings ***
Test Tags    stage    web

*** Test Cases ***
Login
    [Tags]    smoke
    No Operation
```

```text wahl-richtig
`smoke`, `stage` und `web`
```

```text wahl
Nur `smoke`
---
`[Tags]` ersetzt `Test Tags` nicht, es ergänzt sie.
```

```text wahl
Nur `stage` und `web`
---
`[Tags]` im Test kommt zu den Tags aus den Einstellungen dazu.
```

```markdown erklaerung
Ein Test hat alle Tags aus `Test Tags` und dazu seine eigenen aus `[Tags]`. Im Report stehen sie alphabetisch sortiert.
```

## Nur die Smoke-Tests {id=nur-die-smoke-tests typ=aendern sprache=robot}

Nach jedem Commit sollen nur die Smoke-Tests laufen.

**Aufgabe:** Ändere den **Befehl** unter dem Editor so, dass nur Tests mit dem Tag `smoke` laufen. Den Code musst du nicht ändern.

```robot start
*** Test Cases ***
Login
    [Tags]    smoke    login
    Log To Console    Login ok

Suche
    [Tags]    regression
    Log To Console    Suche ok

Export
    [Tags]    smoke
    Log To Console    Export ok
```

```text befehl
robot tests.robot
```

```text befehl-loesung
robot --include smoke tests.robot
```

```text tipp
Zwischen `robot` und `tests.robot` steht die Option `--include` mit dem Tag.
```

```robot loesung
*** Test Cases ***
Login
    [Tags]    smoke    login
    Log To Console    Login ok

Suche
    [Tags]    regression
    Log To Console    Suche ok

Export
    [Tags]    smoke
    Log To Console    Export ok
```

```python check
pruefe("Suche" in code, "Lass den Test Suche stehen und wähle im Befehl aus.")
pruefe(sorted(t["name"] for t in tests) == ["Export", "Login"], f"Es sollen Login und Export laufen. Gelaufen sind: {[t['name'] for t in tests]}.")
```

```robot falsch
*** Test Cases ***
Login
    [Tags]    smoke    login
    Log To Console    Login ok

Export
    [Tags]    smoke
    Log To Console    Export ok
```

```markdown merksatz
`robot --include <tag> tests.robot` startet nur Tests mit diesem Tag. Die Tests selbst bleiben unverändert.
```

## Fehler finden: der Smoke-Test fehlt {id=fehler-finden-smoke-fehlt typ=bug sprache=robot}

Mit `robot --include smoke tests.robot` sollen `Login` und `Export` laufen. Es läuft nur `Login`.

**Aufgabe:** Finde den Fehler im Code. Der Befehl bleibt.

```robot start
*** Test Cases ***
Login
    [Tags]    smoke
    Log To Console    Login ok

Suche
    [Tags]    regression
    Log To Console    Suche ok

Export
    [Tags]    smoke, langsam
    Log To Console    Export ok
```

```text befehl
robot --include smoke tests.robot
```

```text tipp
Wie trennt Robot Framework Werte in einer Zeile? Ein Komma gehört nicht dazu.
```

```python check
pruefe(sorted(t["name"] for t in tests) == ["Export", "Login"], f"Es sollen Login und Export laufen. Gelaufen sind: {[t['name'] for t in tests]}.")
e = test("Export")
pruefe("langsam" in e["tags"], "Export behält den Tag langsam.")
```

```robot loesung
*** Test Cases ***
Login
    [Tags]    smoke
    Log To Console    Login ok

Suche
    [Tags]    regression
    Log To Console    Suche ok

Export
    [Tags]    smoke    langsam
    Log To Console    Export ok
```

```robot falsch
*** Test Cases ***
Login
    [Tags]    smoke
    Log To Console    Login ok

Suche
    [Tags]    regression
    Log To Console    Suche ok

Export
    [Tags]    smoke
    Log To Console    Export ok
```

```markdown merksatz
Tags trennst du wie alle Werte mit mindestens zwei Leerzeichen. `smoke, langsam` ist ein einziger Tag mit Komma.
```

## Tags vergeben {id=tags-vergeben typ=schreiben sprache=robot}

**Aufgabe:** Vergib die Tags: Alle Tests bekommen über `Test Tags` den Tag `stage`. `Login` bekommt `smoke`, `Export` bekommt `smoke` und `langsam`, `Suche` bekommt `regression`.

```robot start-einstieg
*** Settings ***
Test Tags    ___

*** Test Cases ***
Login
    [Tags]    smoke
    Log To Console    Login ok

Suche
    [Tags]    ___
    Log To Console    Suche ok

Export
    [Tags]    smoke    ___
    Log To Console    Export ok
```

```robot start
*** Settings ***
Test Tags    stage

*** Test Cases ***
Login
    # Tags
    Log To Console    Login ok

Suche
    # Tags
    Log To Console    Suche ok

Export
    # Tags
    Log To Console    Export ok
```

```robot start-sicher
*** Test Cases ***
Login
    Log To Console    Login ok

Suche
    Log To Console    Suche ok

Export
    Log To Console    Export ok
```

```text tipp
`[Tags]` steht als erste Zeile im Test, dahinter die Tags mit je zwei Leerzeichen Abstand.
```

```text tipp
`Test Tags    stage` gehört in einen Abschnitt `*** Settings ***` über den Tests.
```

```python check
pruefe(len(tests) == 3, f"Alle drei Tests sollen laufen. Gelaufen sind: {[t['name'] for t in tests]}")
soll = {"Login": ["smoke", "stage"], "Suche": ["regression", "stage"], "Export": ["langsam", "smoke", "stage"]}
for name, tags in soll.items():
    t = test(name)
    pruefe(t is not None, f"Der Test {name} fehlt.")
    pruefe(sorted(x.lower() for x in t["tags"]) == tags, f"{name} hat die Tags {sorted(t['tags'])}, soll aber {tags} haben.")
pruefe("Test Tags" in code, "Gib stage über Test Tags an alle Tests.")
```

```robot loesung
*** Settings ***
Test Tags    stage

*** Test Cases ***
Login
    [Tags]    smoke
    Log To Console    Login ok

Suche
    [Tags]    regression
    Log To Console    Suche ok

Export
    [Tags]    smoke    langsam
    Log To Console    Export ok
```

```robot richtig
*** Settings ***
Test Tags    STAGE

*** Test Cases ***
Login
    [Tags]    Smoke
    Log To Console    Login ok

Suche
    [Tags]    regression
    Log To Console    Suche ok

Export
    [Tags]    langsam    smoke
    Log To Console    Export ok
```

```robot falsch
*** Test Cases ***
Login
    [Tags]    smoke    stage
    Log To Console    Login ok

Suche
    [Tags]    regression    stage
    Log To Console    Suche ok

Export
    [Tags]    smoke    langsam    stage
    Log To Console    Export ok
```

```robot falsch
*** Settings ***
Test Tags    stage

*** Test Cases ***
Login
    [Tags]    smoke
    Log To Console    Login ok

Suche
    [Tags]    regression
    Log To Console    Suche ok

Export
    [Tags]    smoke langsam
    Log To Console    Export ok
```

```markdown merksatz
`Test Tags` für alle Tests einer Datei, `[Tags]` für die eigenen eines Tests. Beide zusammen ergeben die Tags im Report.
```

## Herausforderung: Test und Auswahl {id=herausforderung-test-und-auswahl typ=schreiben sprache=robot niveau=sicher}

**Aufgabe:** Ergänze den Test `Passwort ändern` mit den Tags `login` und `regression`; er schreibt `Passwort ok`. Ändere dann den **Befehl** so, dass alle Tests mit `login` laufen, aber keiner mit `smoke`.

```robot start
*** Test Cases ***
Login
    [Tags]    smoke    login
    Log To Console    Login ok

Suche
    [Tags]    regression
    Log To Console    Suche ok
```

```text befehl
robot tests.robot
```

```text befehl-loesung
robot --include login --exclude smoke tests.robot
```

```text tipp
`--include` und `--exclude` dürfen beide im Befehl stehen.
```

```python check
pruefe("Log To Console    Login ok" in code, "Lass den Test Login stehen und wähle im Befehl aus.")
pruefe([t["name"] for t in tests] == ["Passwort ändern"], f"Es soll nur „Passwort ändern“ laufen. Gelaufen sind: {[t['name'] for t in tests]}.")
t = tests[0]
pruefe(sorted(x.lower() for x in t["tags"]) == ["login", "regression"], f"„Passwort ändern“ hat die Tags {t['tags']}.")
pruefe("Passwort ok" in ausgabe and t["status"] == "PASS", "Der Test schreibt „Passwort ok“ und ist grün.")
pruefe("smoke" in befehl, "Wirf die smoke-Tests im Befehl mit --exclude raus.")
```

```robot loesung
*** Test Cases ***
Login
    [Tags]    smoke    login
    Log To Console    Login ok

Suche
    [Tags]    regression
    Log To Console    Suche ok

Passwort ändern
    [Tags]    login    regression
    Log To Console    Passwort ok
```

```robot richtig
*** Test Cases ***
Passwort ändern
    [Tags]    regression    login
    Log To Console    Passwort ok

Login
    [Tags]    smoke    login
    Log To Console    Login ok

Suche
    [Tags]    regression
    Log To Console    Suche ok
```

```robot falsch
*** Test Cases ***
Login
    [Tags]    smoke    login
    Log To Console    Login ok

Suche
    [Tags]    regression
    Log To Console    Suche ok

Passwort ändern
    [Tags]    regression
    Log To Console    Passwort ok
```

```markdown merksatz
Ein Befehl kann Tags ein- und ausschließen. So entsteht aus einer Suite der passende Lauf für jeden Anlass.
```

## Wiederholung {typ=karten}

```robot karte
*** Settings ***
Test Tags    stage

*** Test Cases ***
T
    [Tags]    smoke
    Log To Console    ${TEST TAGS}
```

```robot karte
*** Test Cases ***
Erster
    [Tags]    smoke
    Log To Console    ${TEST NAME}
Zweiter
    Log To Console    ${TEST NAME}
```

## Einstufung: Auswahl nach Tag {id=einstufung-auswahl-nach-tag typ=aendern sprache=robot zweck=einstufung}

**Aufgabe:** Ändere den **Befehl** so, dass alle Tests laufen außer denen mit dem Tag `langsam`.

```robot start
*** Test Cases ***
Login
    [Tags]    smoke
    Log To Console    Login ok

Bericht
    [Tags]    langsam
    Log To Console    Bericht ok

Suche
    Log To Console    Suche ok
```

```text befehl
robot tests.robot
```

```text befehl-loesung
robot --exclude langsam tests.robot
```

```robot loesung
*** Test Cases ***
Login
    [Tags]    smoke
    Log To Console    Login ok

Bericht
    [Tags]    langsam
    Log To Console    Bericht ok

Suche
    Log To Console    Suche ok
```

```python check
pruefe("Bericht" in code, "Lass den Test Bericht stehen und wähle im Befehl aus.")
pruefe(sorted(t["name"] for t in tests) == ["Login", "Suche"], f"Es sollen Login und Suche laufen. Gelaufen sind: {[t['name'] for t in tests]}.")
```

```robot falsch
*** Test Cases ***
Login
    [Tags]    smoke
    Log To Console    Login ok

Suche
    Log To Console    Suche ok
```
