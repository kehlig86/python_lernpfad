---
id: s2-b01-l03
titel: Tests starten
stufe: 2
block: 1
block_titel: Robot zum Laufen bringen
nummer: 3
dauer_min: 25
version: 1
fuehrt_ein: [rf-ausfuehren]
braucht: [print, strings, kommentare, variablen, zahlen, rechnen, bool, type, typumwandlung, objekte, methoden, f-strings, listen, index, len, in, listen-aendern, slicing, dict, get, tupel, sets, verschachtelt, vergleiche, bool-logik, if, einrueckung, for, range, while, schleifen-steuerung, zaehlmuster, assert, comprehensions, funktionen, return, parameter, scope, module, eigene-module, exceptions, raise, dateien, with, dateien-schreiben, json, klassen, self, zustand, klassen-design, debugging, venv, pip, rf-installation, rf-testfall]
ziele:
  - Einen ganzen Ordner, eine Datei oder einzelne Tests starten
  - Die wichtigsten Optionen von robot nutzen, etwa für den Ergebnisordner
  - Den Exit-Code von robot lesen, wie es eine Pipeline tut
---

## Was robot startet {id=was-robot-startet typ=info}

`robot` bekommt Optionen und einen Pfad. Der Pfad kann eine Datei sein oder ein Ordner:

```text
robot erster_test.robot          # eine Datei
robot tests/                     # alle .robot-Dateien im Ordner, auch in Unterordnern
```

Jede Datei ist eine **Suite**, jeder Ordner auch. Aus `tests/login_tests.robot` wird die Suite `Tests.Login Tests`: Unterstriche werden zu Leerzeichen, Anfangsbuchstaben groß.

Die Optionen, die du am häufigsten brauchst:

| Option | Wirkung |
| --- | --- |
| `--outputdir ergebnisse` (kurz `-d`) | Log, Report und `output.xml` landen dort statt im aktuellen Ordner |
| `--test "Login*"` (kurz `-t`) | nur Tests mit passendem Namen, `*` steht für beliebigen Text |
| `--suite "Login Tests"` (kurz `-s`) | nur diese Suite |
| `--variable UMGEBUNG:test` (kurz `-v`) | setzt eine Variable von außen |
| `--loglevel DEBUG` (kurz `-L`) | mehr Details im Log |

Groß- und Kleinschreibung zählen bei `--test` und `--suite` nicht.

Am Ende meldet `robot` einen **Exit-Code**: 0, wenn alle Tests grün sind, sonst die Zahl der fehlgeschlagenen Tests. Daran erkennt eine Pipeline, ob sie weitermachen darf.

```markdown hintergrund
Höhere Exit-Codes haben feste Bedeutungen: 250 heißt „250 oder mehr Tests rot“, 251 kommt nach `--help` oder `--version`, 252 bei ungültigen Optionen oder wenn kein Test zum Filter passt, 253 nach einem Abbruch mit Strg+C, 255 bei einem internen Fehler.

`python -m robot` ist dasselbe wie `robot` und funktioniert auch ohne aktivierte venv, wenn man das Python der venv direkt aufruft.

Mit `robot --rerunfailed ergebnisse/output.xml tests/` startest du nur die Tests erneut, die beim letzten Lauf rot waren.
```

## Welche Tests laufen? {id=welche-tests-laufen typ=frage}

Im Ordner `tests/` liegen zwei Dateien:

```robot
*** Test Cases ***
Login klappt
    Log    a

Login scheitert
    Fail    absichtlich
```

```robot
*** Test Cases ***
Suche findet etwas
    Log    b
```

Die erste heißt `login_tests.robot`, die zweite `suche.robot`. Was passiert bei `robot --test "login*" tests/`?

```text wahl-richtig
Die beiden Login-Tests laufen, einer grün, einer rot.
```

```text wahl
Kein Test läuft, weil die Namen mit großem L beginnen.
---
Bei `--test` zählt Groß- und Kleinschreibung nicht.
```

```text wahl
Alle drei Tests laufen, weil der Filter nur für Dateinamen gilt.
---
`--test` filtert nach Testnamen. Für Suiten gibt es `--suite`.
```

```text wahl
Nur `Login klappt` läuft. Ein roter Test wird vom Filter ausgeschlossen.
---
Der Filter fragt nur nach dem Namen, nicht nach dem Ergebnis.
```

```markdown erklaerung
`login*` passt auf `Login klappt` und `Login scheitert`, unabhängig von der Schreibweise. `Suche findet etwas` bleibt draußen. Die Konsole meldet `2 tests, 1 passed, 1 failed`, der Exit-Code ist 1.
```

## Exit-Code in der Pipeline {id=exit-code-in-der-pipeline typ=frage}

Eine Pipeline startet `robot tests/`. Drei von zwanzig Tests sind rot. Was passiert?

```text wahl-richtig
`robot` endet mit dem Exit-Code 3, die Pipeline wertet den Schritt als fehlgeschlagen.
```

```text wahl
`robot` endet mit 0, weil der Lauf selbst geklappt hat.
---
0 gibt es nur, wenn alle Tests grün sind. Sonst wäre jede rote Suite in der Pipeline unsichtbar.
```

```text wahl
`robot` endet mit 1, egal wie viele Tests rot sind.
---
Der Exit-Code ist die Zahl der roten Tests, bis 250.
```

```markdown erklaerung
Pipelines brechen bei jedem Exit-Code ungleich 0 ab. Mit 3 roten Tests ist der Code 3. Log und Report solltest du trotzdem aufheben, auch und gerade wenn der Schritt rot ist.
```

## Exit-Codes übersetzen {id=exit-codes-uebersetzen typ=schreiben}

Ein Skript fasst den Lauf für den Team-Chat zusammen. Dafür übersetzt es den Exit-Code von `robot`.

**Aufgabe:** Schreib `bedeutung(rc)`:

- 0: `alle Tests grün`
- 1 bis 249: `<rc> Tests rot`, bei 1 aber `1 Test rot`
- 250: `250 oder mehr Tests rot`
- 251: `Hilfe oder Version angezeigt`
- 252: `ungültige Optionen oder keine passenden Tests`
- 253: `vom Benutzer abgebrochen`
- jeder andere Wert: `interner Fehler`

Gib für die Codes in `CODES` je eine Zeile `<rc>: <bedeutung>` aus.

```python start
CODES = [0, 1, 3, 252, 255]
# Dein Code
```

```text tipp
Prüfe die Sonderfälle mit `if` und `elif` von oben nach unten. Für 1 bis 249 hilft ein Vergleich wie `1 <= rc <= 249`.
```

```text tipp
Einzahl und Mehrzahl: `1 Test rot`, aber `3 Tests rot`. Dafür braucht 1 einen eigenen Zweig.
```

```python check
zeilen = [z.strip() for z in ausgabe.splitlines() if z.strip()]
pruefe(zeilen == ["0: alle Tests grün", "1: 1 Test rot", "3: 3 Tests rot", "252: ungültige Optionen oder keine passenden Tests", "255: interner Fehler"], f"Die Ausgabe passt noch nicht: {zeilen}")
for rc, soll in [(249, "249 Tests rot"), (250, "250 oder mehr Tests rot"), (251, "Hilfe oder Version angezeigt"), (253, "vom Benutzer abgebrochen"), (254, "interner Fehler"), (2, "2 Tests rot")]:
    pruefe(bedeutung(rc) == soll, f"bedeutung({rc}) soll {soll!r} liefern, nicht {bedeutung(rc)!r}.")
```

```python loesung
CODES = [0, 1, 3, 252, 255]

def bedeutung(rc):
    if rc == 0:
        return "alle Tests grün"
    if rc == 1:
        return "1 Test rot"
    if 2 <= rc <= 249:
        return f"{rc} Tests rot"
    if rc == 250:
        return "250 oder mehr Tests rot"
    if rc == 251:
        return "Hilfe oder Version angezeigt"
    if rc == 252:
        return "ungültige Optionen oder keine passenden Tests"
    if rc == 253:
        return "vom Benutzer abgebrochen"
    return "interner Fehler"

for rc in CODES:
    print(f"{rc}: {bedeutung(rc)}")
```

```python falsch
CODES = [0, 1, 3, 252, 255]

def bedeutung(rc):
    if rc == 0:
        return "alle Tests grün"
    if rc < 250:
        return f"{rc} Tests rot"
    if rc == 250:
        return "250 oder mehr Tests rot"
    if rc == 252:
        return "ungültige Optionen oder keine passenden Tests"
    return "interner Fehler"

for rc in CODES:
    print(f"{rc}: {bedeutung(rc)}")
```

```python falsch
CODES = [0, 1, 3, 252, 255]

def bedeutung(rc):
    if rc == 0:
        return "alle Tests grün"
    if rc == 1:
        return "1 Test rot"
    if rc <= 250:
        return f"{rc} Tests rot"
    if rc == 251:
        return "Hilfe oder Version angezeigt"
    if rc == 252:
        return "ungültige Optionen oder keine passenden Tests"
    if rc == 253:
        return "vom Benutzer abgebrochen"
    return "interner Fehler"

for rc in CODES:
    print(f"{rc}: {bedeutung(rc)}")
```

```python richtig
CODES = [0, 1, 3, 252, 255]

FESTE = {
    0: "alle Tests grün",
    1: "1 Test rot",
    250: "250 oder mehr Tests rot",
    251: "Hilfe oder Version angezeigt",
    252: "ungültige Optionen oder keine passenden Tests",
    253: "vom Benutzer abgebrochen",
}

def bedeutung(rc):
    if rc in FESTE:
        return FESTE[rc]
    if 2 <= rc <= 249:
        return f"{rc} Tests rot"
    return "interner Fehler"

for rc in CODES:
    print(f"{rc}: {bedeutung(rc)}")
```

```markdown merksatz
Exit-Code 0 heißt alles grün, 1 bis 250 zählt die roten Tests, ab 251 ist etwas anderes passiert. Pipelines stoppen bei allem außer 0.
```

## Starten auf deinem Rechner {id=starten-auf-deinem-rechner typ=lokal}

Leg in `robot-lernen` einen Ordner `tests` an und verschiebe `erster_test.robot` hinein. Leg daneben `tests/suche.robot` mit einem kleinen grünen Test an. Dann probierst du die Optionen aus:

```text
robot --outputdir ergebnisse tests/
robot --outputdir ergebnisse --test "Begrüßung*" tests/
robot --outputdir ergebnisse --test "gibt es nicht" tests/
```

Lass dir nach jedem Lauf den Exit-Code anzeigen:

```text
echo $?                 # Linux, macOS, Git Bash
echo $LASTEXITCODE      # PowerShell
echo %ERRORLEVEL%       # Eingabeaufforderung (cmd)
```

Leg zum Schluss eine Datei `.gitignore` an, die den Ergebnisordner und die venv ausschließt:

```text
.venv/
ergebnisse/
```

```markdown selbstcheck
- Der Lauf über den ganzen Ordner zeigt die Suiten `Tests.Erster Test` und `Tests.Suche`
- `log.html` und `report.html` liegen jetzt in `ergebnisse/`, nicht mehr im Projektordner
- Mit `--test "gibt es nicht"` meldet robot einen Fehler und den Exit-Code 252
- `.gitignore` schließt `.venv/` und `ergebnisse/` aus
```

```text tipp
Steht der Name in Anführungszeichen? Ohne sie wird `--test Begrüßung stimmt` an der Leerstelle getrennt, und `stimmt` gilt als Pfad.
```

```text tipp
Liegen noch alte `log.html` und `report.html` im Projektordner? Die stammen aus der letzten Lektion und können weg.
```

```markdown merksatz
Ergebnisse gehören in einen eigenen Ordner, der nicht ins Repository kommt: `--outputdir ergebnisse` und ein Eintrag in `.gitignore`.
```
