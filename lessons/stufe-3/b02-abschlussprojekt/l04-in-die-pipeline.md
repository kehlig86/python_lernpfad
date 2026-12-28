---
id: s3-b02-l04
titel: "Abschlussprojekt: In die Pipeline"
stufe: 3
block: 2
block_titel: Abschlussprojekt
nummer: 4
dauer_min: 40
version: 1
art: projekt
fuehrt_ein: []
braucht: [print, strings, kommentare, variablen, zahlen, rechnen, bool, type, typumwandlung, objekte, methoden, f-strings, listen, index, len, in, listen-aendern, slicing, dict, get, tupel, sets, verschachtelt, vergleiche, bool-logik, if, einrueckung, for, range, while, schleifen-steuerung, zaehlmuster, assert, comprehensions, funktionen, return, parameter, scope, module, eigene-module, exceptions, raise, dateien, with, dateien-schreiben, json, klassen, self, zustand, klassen-design, debugging, venv, pip, rf-testfall, rf-libraries, rf-ausfuehren, rf-log, rf-variablen, rf-listen-dicts, rf-gueltigkeit, rf-umgebungen, rf-keywords, rf-argumente, rf-resources, rf-projekt, rf-kontrollfluss, rf-setup, rf-tags, rf-daten, rf-python-library, rf-library-meldungen, rf-library-klasse, rf-browser, rf-devtools, rf-selektoren, rf-warten, rf-installation, rf-vscode, rf-lokaler-lauf, rf-browser-einrichten, rf-pytest]
ziele:
  - Erklären, was ein Pipeline-Job für Robot-Tests braucht
  - Versionen in requirements.txt festlegen, damit die Pipeline jeden Tag gleich arbeitet
  - Den eigenen Test in der Pipeline laufen lassen und Log und Report aus dem Job holen
---

## Tests ohne deinen Rechner {id=tests-ohne-deinen-rechner typ=info}

In der Pipeline läuft dein Test auf einem Server, ohne Bildschirm und ohne deine Einstellungen. Alles, was er braucht, muss im Repository stehen oder von der Pipeline kommen:

| Was | Woher |
|---|---|
| Python, Node.js und die Browser der Browser Library | dem Image des Jobs |
| Robot Framework, Browser Library, pytest | `requirements.txt` |
| Adresse und Zeitlimit der Umgebung | `--variablefile variablen/umgebungen.py:test` |
| Passwort | einer geschützten Variable der Pipeline, im Test `%{TESTPASS}` |

So kann ein Job in GitLab CI aussehen. In eurem Team gibt es vielleicht schon eine Vorlage, dann gilt die:

```yaml
stages:
  - test

robot-tests:
  stage: test
  image: $ROBOT_IMAGE
  script:
    - pip install -r requirements.txt
    - pytest unittests/
    - robot --outputdir ergebnisse --xunit xunit.xml --variablefile variablen/umgebungen.py:test --exclude wip tests/
  artifacts:
    when: always
    paths:
      - ergebnisse/
    reports:
      junit: ergebnisse/xunit.xml
```

- `$ROBOT_IMAGE` steht für das Image, das euer Team für Browser-Tests nutzt. Die Browser Library nennt in ihrer Dokumentation fertige Images.
- `pytest` läuft vor `robot`: Ist die Library kaputt, ist der Job nach Sekunden rot („Auf dem eigenen Rechner“).
- `robot` endet mit der Anzahl roter Tests als Exit-Code. Alles außer 0 macht den Job rot.
- `--xunit xunit.xml` schreibt zusätzlich eine Datei, aus der GitLab eine Testübersicht im Merge Request baut.
- `artifacts` hebt den Ordner `ergebnisse/` mit Log und Report auf.

```markdown hintergrund
Fehlen die Browser im Image, installiert `rfbrowser init` sie nach `pip install`. Das dauert bei jedem Lauf einige Minuten. Ein Image, das sie schon enthält, spart diese Zeit.

Eine nächtliche Pipeline gegen TEST oder INT, wie sie viele Teams haben, braucht keinen anderen Job: Nur der Zeitplan kommt dazu. Den legt man in GitLab unter „Pipeline schedules“ an.
```

## Wo ist das Log? {id=wo-ist-das-log typ=frage}

Ohne `when: always` hebt GitLab Artefakte nur auf, wenn der Job grün ist. Was heißt das für deine Robot-Tests?

```text wahl-richtig
Gerade bei roten Tests, wenn du Log und Screenshot brauchst, gäbe es kein Log.
```

```text wahl
Nichts, Robot Framework schreibt das Log auch bei roten Tests.
---
Robot Framework schreibt es, aber im Job auf dem Server. Ohne Artefakt ist es nach dem Job verloren.
```

```text wahl
Der Job wäre bei roten Tests grün, weil kein Artefakt fehlt.
---
Ob ein Job rot oder grün ist, entscheidet der Exit-Code von `robot`, nicht die Artefakte.
```

```markdown erklaerung
`robot` beendet sich mit einem Exit-Code ungleich 0, sobald ein Test rot ist, und GitLab wertet den Job als gescheitert. Mit der Vorgabe `on_success` bliebe dann kein Artefakt übrig. `when: always` hebt `ergebnisse/` in jedem Fall auf.
```

## Gestern grün, heute rot {id=gestern-gruen-heute-rot typ=frage}

Gestern lief die Pipeline, heute scheitert sie schon beim Import der Browser Library. Im Repository hat sich nichts geändert. In `requirements.txt` steht `robotframework-browser` ohne Version. Was ist am wahrscheinlichsten?

```text wahl-richtig
Seit gestern gibt es eine neue Version der Browser Library, und `pip install` hat sie geholt.
```

```text wahl
Der Server hat zu wenig Speicher.
---
Das zeigt sich anders, etwa mit abgebrochenen Jobs. Und warum sollte es genau seit gestern so sein?
```

```text wahl
Das Passwort in der Pipeline-Variable ist abgelaufen.
---
Ein falsches Passwort lässt die Anmeldung scheitern, nicht den Import einer Library.
```

```markdown erklaerung
Ohne feste Version installiert `pip` immer die neueste. Mit `robotframework-browser==21.1.0` bekommt jeder Lauf dieselbe Version, und ein Update ist eine bewusste Änderung im Repository, die man testen kann.
```

## Versionen prüfen {id=versionen-pruefen typ=schreiben}

Ein kleines Skript soll in der Pipeline warnen, wenn in `requirements.txt` eine Version nicht festgelegt ist.

**Aufgabe:** Schreib `ungepinnt(text)`. Die Funktion gibt die Namen der Pakete zurück, die keine feste Version mit `==` haben. Leere Zeilen und Kommentare ab `#` zählen nicht. Der Name eines Pakets endet vor dem ersten `=`, `<`, `>`, `~`, `!` oder Leerzeichen. Die Ausgabe:

```text
Ohne feste Version: robotframework-browser, pytest
```

```python start
REQUIREMENTS = """# Testwerkzeuge
robotframework==7.5.1
robotframework-browser>=21
pytest

requests==2.32.3  # für API-Tests
"""

# Dein Code: ungepinnt(text)

print("Ohne feste Version: " + ", ".join(ungepinnt(REQUIREMENTS)))
```

```text tipp
`zeile.split("#")[0].strip()` entfernt einen Kommentar und die Leerzeichen drumherum. Bleibt nichts übrig, geht es mit `continue` weiter.
```

```text tipp
Für den Namen schneidest du nacheinander an jedem der Zeichen ab: `for zeichen in "=<>~! ":` und darin `name = name.split(zeichen)[0]`.
```

```python check
zeilen = [z.strip() for z in ausgabe.splitlines() if z.strip()]
pruefe(zeilen == ["Ohne feste Version: robotframework-browser, pytest"], f"Die Ausgabe passt noch nicht: {zeilen}")
probe = ungepinnt("a==1  # fest\nb ~= 2.0\n   # nur Kommentar\nc!=3\n")
pruefe(probe == ["b", "c"], f"Für eine Probe mit ~=, != und Kommentaren soll ['b', 'c'] herauskommen, nicht {probe}.")
pruefe(ungepinnt("") == [], "Eine leere Datei hat keine Pakete.")
```

```python loesung
REQUIREMENTS = """# Testwerkzeuge
robotframework==7.5.1
robotframework-browser>=21
pytest

requests==2.32.3  # für API-Tests
"""

def ungepinnt(text):
    offen = []
    for zeile in text.splitlines():
        zeile = zeile.split("#")[0].strip()
        if not zeile or "==" in zeile:
            continue
        name = zeile
        for zeichen in "=<>~! ":
            name = name.split(zeichen)[0]
        offen.append(name)
    return offen

print("Ohne feste Version: " + ", ".join(ungepinnt(REQUIREMENTS)))
```

```python falsch
REQUIREMENTS = """# Testwerkzeuge
robotframework==7.5.1
robotframework-browser>=21
pytest

requests==2.32.3  # für API-Tests
"""

def ungepinnt(text):
    offen = []
    for zeile in text.splitlines():
        zeile = zeile.split("#")[0].strip()
        if not zeile or "=" in zeile:
            continue
        name = zeile
        for zeichen in "=<>~! ":
            name = name.split(zeichen)[0]
        offen.append(name)
    return offen

print("Ohne feste Version: " + ", ".join(ungepinnt(REQUIREMENTS)))
```

```python falsch
REQUIREMENTS = """# Testwerkzeuge
robotframework==7.5.1
robotframework-browser>=21
pytest

requests==2.32.3  # für API-Tests
"""

def ungepinnt(text):
    offen = []
    for zeile in text.splitlines():
        zeile = zeile.strip()
        if not zeile or "==" in zeile:
            continue
        name = zeile
        for zeichen in "=<>~! ":
            name = name.split(zeichen)[0]
        offen.append(name)
    return offen

print("Ohne feste Version: " + ", ".join(ungepinnt(REQUIREMENTS)))
```

```python richtig
REQUIREMENTS = """# Testwerkzeuge
robotframework==7.5.1
robotframework-browser>=21
pytest

requests==2.32.3  # für API-Tests
"""

TRENNZEICHEN = "=<>~! "

def paketname(eintrag):
    for position, zeichen in enumerate(eintrag):
        if zeichen in TRENNZEICHEN:
            return eintrag[:position]
    return eintrag

def ungepinnt(text):
    ergebnis = []
    for zeile in text.splitlines():
        eintrag = zeile.split("#")[0].strip()
        if eintrag and "==" not in eintrag:
            ergebnis.append(paketname(eintrag))
    return ergebnis

print("Ohne feste Version: " + ", ".join(ungepinnt(REQUIREMENTS)))
```

```markdown merksatz
Die Pipeline braucht alles aus dem Repository: feste Versionen, Variablendatei, Passwort aus einer geschützten Variable. Log und Report hebt sie mit `when: always` auf.
```

## Bereit für die Pipeline {id=bereit-fuer-die-pipeline typ=lokal}

Bereite dein Projekt vor:

1. Lies die installierten Versionen und leg in `requirements.txt` feste Versionen für Robot Framework, die Browser Library und pytest fest:

```text
pip freeze
```

2. Lass dein Skript aus der Aufgabe über `requirements.txt` laufen.
3. Starte lokal genau den Befehl, den die Pipeline nutzen wird:

```text
robot --outputdir ergebnisse --xunit xunit.xml --variablefile variablen/umgebungen.py:test --exclude wip tests/
```

```markdown selbstcheck
- Dein Skript meldet keine Pakete ohne feste Version
- Der Befehl läuft lokal ohne `headless=False` und ist grün
- In `ergebnisse/` liegen `log.html`, `report.html`, `output.xml` und `xunit.xml`
- `ergebnisse/` steht in `.gitignore`
```

```text tipp
`pip freeze` listet alles, auch Pakete, die nur nebenbei mitinstalliert wurden. In `requirements.txt` gehören die, die du selbst installiert hast. Den Rest holt `pip` von allein, aber in der Version des Tages. Soll auch er jeden Tag gleich sein, legt das Team die volle Liste aus `pip freeze` als `constraints.txt` daneben und installiert mit `pip install -r requirements.txt -c constraints.txt`, oder nimmt ein Werkzeug wie pip-tools.
```

```text tipp
Fehlt dein Test im Lauf, prüf seine Tags: Einen Test mit `wip` überspringt `--exclude wip`, lokal wie in der Pipeline.
```

```markdown merksatz
Was lokal mit dem Pipeline-Befehl grün ist, wird es in der Pipeline sehr wahrscheinlich auch.
```

## Der erste Lauf in der Pipeline {id=der-erste-lauf-in-der-pipeline typ=lokal}

Bring den Test in die Pipeline. Arbeite dabei mit der Vorlage und den Regeln deines Teams:

1. Leg die Pipeline-Datei an oder ergänz die vorhandene um deinen Job.
2. Lass dir die geschützte Variable `TESTPASS` einrichten, falls du das nicht selbst darfst.
3. Push deinen Stand und beobachte den Job.
4. Lade das Artefakt herunter und öffne `log.html`.
5. Mach auf deinem eigenen Branch einmal absichtlich einen Test rot, push, sieh dir den roten Job und sein Artefakt an, und mach die Änderung wieder rückgängig. Nie auf `main`: Dort würde der rote Lauf alle im Team treffen.

```markdown selbstcheck
- Der Job ist grün und zeigt in der Ausgabe die Zusammenfassung von `robot`
- Das Artefakt enthält Log und Report
- Beim absichtlich roten Lauf gibt es trotzdem ein Artefakt mit Screenshot
- Das Passwort erscheint weder in der Job-Ausgabe noch im Log
```

```text tipp
`No module named robot` oder `rfbrowser: command not found` im Job heißt: `pip install -r requirements.txt` fehlt im Skript, oder es lief in einer anderen Umgebung.
```

```text tipp
Ist der Job rot mit `Environment variable '%{TESTPASS}' not found.`, ist die Variable nicht gesetzt. Geschützte Variablen gibt GitLab oft nur auf geschützte Branches weiter, also etwa nicht auf deinen Arbeits-Branch.
```

```markdown merksatz
Ein Test, der automatisch läuft und sein Log aufhebt, schützt das Team auch dann, wenn niemand daran denkt.
```
