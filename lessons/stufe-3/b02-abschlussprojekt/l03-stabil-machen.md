---
id: s3-b02-l03
titel: "Abschlussprojekt: Stabil machen"
stufe: 3
block: 2
block_titel: Abschlussprojekt
nummer: 3
dauer_min: 40
version: 1
art: projekt
fuehrt_ein: []
braucht: [print, strings, kommentare, variablen, zahlen, rechnen, bool, type, typumwandlung, objekte, methoden, f-strings, listen, index, len, in, listen-aendern, slicing, dict, get, tupel, sets, verschachtelt, vergleiche, bool-logik, if, einrueckung, for, range, while, schleifen-steuerung, zaehlmuster, assert, comprehensions, funktionen, return, parameter, scope, module, eigene-module, exceptions, raise, dateien, with, dateien-schreiben, json, klassen, self, zustand, klassen-design, debugging, venv, pip, rf-testfall, rf-libraries, rf-ausfuehren, rf-log, rf-variablen, rf-listen-dicts, rf-gueltigkeit, rf-umgebungen, rf-keywords, rf-argumente, rf-resources, rf-projekt, rf-kontrollfluss, rf-setup, rf-tags, rf-daten, rf-python-library, rf-library-meldungen, rf-library-klasse, rf-browser, rf-devtools, rf-selektoren, rf-warten, rf-installation, rf-vscode, rf-lokaler-lauf, rf-browser-einrichten, rf-pytest]
ziele:
  - Einen Test wiederholt laufen lassen und Wackler erkennen
  - Ursachen für wackelige Tests finden: Warten, Selektoren, Testdaten, Reihenfolge
  - Den Test unsichtbar, in zufälliger Reihenfolge und auf TEST zuverlässig grün bekommen
---

## Einmal grün reicht nicht {id=einmal-gruen-reicht-nicht typ=info}

Ein Test, der manchmal rot ist, ohne dass sich etwas geändert hat, heißt **wackelig**. Er ist schlimmer als gar kein Test: Nach dem dritten Fehlalarm schaut niemand mehr hin, auch nicht beim echten Fehler. Darum lässt du deinen Test vor der Pipeline mehrmals laufen:

```text
# Linux und macOS
for i in $(seq 1 10); do robot --outputdir ergebnisse/lauf$i tests/06__abschluss/; done
# Windows PowerShell
1..10 | ForEach-Object { robot --outputdir "ergebnisse/lauf$_" tests/06__abschluss/ }
```

Typische Ursachen und was hilft:

| Ursache | Erkennst du an | Abhilfe |
|---|---|---|
| Zu frühes Prüfen | `TimeoutError` oder ein alter Wert in der Meldung | Auf einen Zustand warten, nie `Sleep` („Web-Tests verstehen“) |
| Wackeliger Selektor | `strict mode violation` oder falsches Element | Stabiles Attribut wie `data-testid` („Web-Tests verstehen“) |
| Geteilte Testdaten | Rot nur nach einem bestimmten anderen Test | Eigene Daten anlegen und im Teardown entfernen („Ablauf und Organisation“) |
| Langsame Umgebung | Rot nur auf TEST oder in der Pipeline | Zeitlimit aus der Variablendatei („Variablen und Daten“) |

Zwei Schalter decken versteckte Abhängigkeiten auf: `--randomize tests` startet die Tests in zufälliger Reihenfolge, und ohne `headless=False` läuft der Browser unsichtbar wie in der Pipeline.

```markdown hintergrund
Mit welcher Zahl gemischt wurde, steht in Log und Report bei den Metadaten der Suite, etwa `Randomized: Tests (seed 690284328438040453)`. Mit `--randomize tests:1234` wiederholst du genau diese Reihenfolge, wenn sie einen Fehler gezeigt hat.

Robot Framework kann gescheiterte Tests mit `--rerunfailed output.xml` erneut starten. Das ist praktisch beim Untersuchen, aber keine Lösung für Wackler: Ein Test, der erst beim zweiten Versuch grün ist, versteckt sein Problem nur.
```

## Rot in der Pipeline {id=rot-in-der-pipeline typ=frage}

Dein Test ist auf deinem Rechner immer grün. In der Pipeline ist er ab und zu rot mit `TimeoutError: locator.click: Timeout 10000ms exceeded.` beim Klick auf `text=Speichern`. Was ist der beste erste Schritt?

```text wahl-richtig
Im Log des roten Laufs den Screenshot ansehen: Was hat die Seite in dem Moment gezeigt?
```

```text wahl
Vor den Klick ein `Sleep    5s` setzen.
---
Das macht jeden Lauf fünf Sekunden langsamer und hilft nur, wenn die Seite zufällig rechtzeitig fertig ist. Die Ursache kennst du danach immer noch nicht.
```

```text wahl
Mit `Set Browser Timeout` das Zeitlimit für alle Tests auf eine Minute setzen.
---
Vielleicht hilft das, vielleicht nicht. Vielleicht stand dort eine Fehlermeldung oder ein Hinweis-Dialog, dann wartet der Test nur länger auf etwas, das nie kommt.
```

```markdown erklaerung
Erst verstehen, dann ändern. Der Screenshot zeigt, ob der Knopf noch lädt, verdeckt ist, anders heißt oder ob die Seite einen Fehler zeigt. Je nach Ursache ist die Abhilfe eine andere.
```

## Nur in dieser Reihenfolge {id=nur-in-dieser-reihenfolge typ=frage}

Test B ist rot, wenn er direkt nach Test A läuft. Allein gestartet mit `--test` ist er grün. Woran liegt das am wahrscheinlichsten?

```text wahl-richtig
A verändert Daten, die B voraussetzt, etwa einen Kunden, den A löscht oder umbenennt.
```

```text wahl
Robot Framework startet B zu früh, bevor A ganz fertig ist.
---
Tests einer Suite laufen nacheinander. B beginnt erst, wenn A samt Teardown fertig ist.
```

```text wahl
B ist zu langsam und braucht ein höheres Zeitlimit.
---
Dann wäre B auch allein mal rot. Dass es nur nach A passiert, spricht für eine Abhängigkeit zwischen den Tests.
```

```markdown erklaerung
Tests dürfen sich nicht aufeinander verlassen. Jeder Test legt an, was er braucht, und räumt im Teardown auf. `--randomize tests` findet solche Abhängigkeiten, bevor sie in der Pipeline auffallen.
```

## Läufe auswerten {id=laeufe-auswerten typ=schreiben}

Nach zehn Läufen willst du wissen, welcher Test wackelt. Jeder Lauf ist ein Dictionary mit Testname und Status. Wie du so eins aus der `output.xml` eines Laufs liest, zeigt der nächste Schritt.

**Aufgabe:** Schreib `einordnen(laeufe)`. Die Funktion gibt für jeden Test einen Text zurück: `stabil`, wenn er nie rot war, `kaputt`, wenn er immer rot war, sonst `wackelig`, jeweils mit `(<rot> von <läufe> rot)`. Gezählt werden nur die Läufe, in denen der Test vorkommt. Die Ausgabe:

```text
Anmelden: stabil (0 von 5 rot)
Bestellen: wackelig (1 von 5 rot)
Export: kaputt (5 von 5 rot)
```

```python start
LAEUFE = [
    {"Anmelden": "PASS", "Bestellen": "PASS", "Export": "FAIL"},
    {"Anmelden": "PASS", "Bestellen": "FAIL", "Export": "FAIL"},
    {"Anmelden": "PASS", "Bestellen": "PASS", "Export": "FAIL"},
    {"Anmelden": "PASS", "Bestellen": "PASS", "Export": "FAIL"},
    {"Anmelden": "PASS", "Bestellen": "PASS", "Export": "FAIL"},
]

# Dein Code: einordnen(laeufe)

ergebnis = einordnen(LAEUFE)
for name in sorted(ergebnis):
    print(f"{name}: {ergebnis[name]}")
```

```text tipp
Zähl in zwei Dictionaries mit: `gesamt[name]` für die Läufe, in denen der Test vorkommt, und `rot[name]` für die roten. `dict.get(name, 0) + 1` hilft beim ersten Mal.
```

```text tipp
Danach entscheidest du pro Test: `rot == 0` heißt stabil, `rot == gesamt` heißt kaputt, alles dazwischen wackelig.
```

```python check
zeilen = [z.strip() for z in ausgabe.splitlines() if z.strip()]
pruefe(zeilen == ["Anmelden: stabil (0 von 5 rot)", "Bestellen: wackelig (1 von 5 rot)", "Export: kaputt (5 von 5 rot)"], f"Die Ausgabe passt noch nicht: {zeilen}")
teilweise = einordnen([{"A": "PASS"}, {"A": "FAIL", "B": "PASS"}])
pruefe(teilweise.get("B") == "stabil (0 von 1 rot)", f"Zähl nur die Läufe, in denen der Test vorkommt. B ergibt: {teilweise.get('B')}")
pruefe(teilweise.get("A") == "wackelig (1 von 2 rot)", f"A ergibt: {teilweise.get('A')}")
pruefe(einordnen([]) == {}, "Ohne Läufe gibt es ein leeres Dictionary.")
```

```python loesung
LAEUFE = [
    {"Anmelden": "PASS", "Bestellen": "PASS", "Export": "FAIL"},
    {"Anmelden": "PASS", "Bestellen": "FAIL", "Export": "FAIL"},
    {"Anmelden": "PASS", "Bestellen": "PASS", "Export": "FAIL"},
    {"Anmelden": "PASS", "Bestellen": "PASS", "Export": "FAIL"},
    {"Anmelden": "PASS", "Bestellen": "PASS", "Export": "FAIL"},
]

def einordnen(laeufe):
    gesamt = {}
    rot = {}
    for lauf in laeufe:
        for name, status in lauf.items():
            gesamt[name] = gesamt.get(name, 0) + 1
            if status == "FAIL":
                rot[name] = rot.get(name, 0) + 1
    ergebnis = {}
    for name in gesamt:
        anzahl_rot = rot.get(name, 0)
        if anzahl_rot == 0:
            art = "stabil"
        elif anzahl_rot == gesamt[name]:
            art = "kaputt"
        else:
            art = "wackelig"
        ergebnis[name] = f"{art} ({anzahl_rot} von {gesamt[name]} rot)"
    return ergebnis

ergebnis = einordnen(LAEUFE)
for name in sorted(ergebnis):
    print(f"{name}: {ergebnis[name]}")
```

```python falsch
LAEUFE = [
    {"Anmelden": "PASS", "Bestellen": "PASS", "Export": "FAIL"},
    {"Anmelden": "PASS", "Bestellen": "FAIL", "Export": "FAIL"},
    {"Anmelden": "PASS", "Bestellen": "PASS", "Export": "FAIL"},
    {"Anmelden": "PASS", "Bestellen": "PASS", "Export": "FAIL"},
    {"Anmelden": "PASS", "Bestellen": "PASS", "Export": "FAIL"},
]

def einordnen(laeufe):
    rot = {}
    for lauf in laeufe:
        for name, status in lauf.items():
            if name not in rot:
                rot[name] = 0
            if status == "FAIL":
                rot[name] += 1
    ergebnis = {}
    for name in rot:
        if rot[name] == 0:
            art = "stabil"
        elif rot[name] == len(laeufe):
            art = "kaputt"
        else:
            art = "wackelig"
        ergebnis[name] = f"{art} ({rot[name]} von {len(laeufe)} rot)"
    return ergebnis

ergebnis = einordnen(LAEUFE)
for name in sorted(ergebnis):
    print(f"{name}: {ergebnis[name]}")
```

```python falsch
LAEUFE = [
    {"Anmelden": "PASS", "Bestellen": "PASS", "Export": "FAIL"},
    {"Anmelden": "PASS", "Bestellen": "FAIL", "Export": "FAIL"},
    {"Anmelden": "PASS", "Bestellen": "PASS", "Export": "FAIL"},
    {"Anmelden": "PASS", "Bestellen": "PASS", "Export": "FAIL"},
    {"Anmelden": "PASS", "Bestellen": "PASS", "Export": "FAIL"},
]

def einordnen(laeufe):
    gesamt = {}
    rot = {}
    for lauf in laeufe:
        for name, status in lauf.items():
            gesamt[name] = gesamt.get(name, 0) + 1
            if status == "FAIL":
                rot[name] = rot.get(name, 0) + 1
    ergebnis = {}
    for name in gesamt:
        anzahl_rot = rot.get(name, 0)
        if anzahl_rot == 0:
            art = "stabil"
        else:
            art = "kaputt"
        ergebnis[name] = f"{art} ({anzahl_rot} von {gesamt[name]} rot)"
    return ergebnis

ergebnis = einordnen(LAEUFE)
for name in sorted(ergebnis):
    print(f"{name}: {ergebnis[name]}")
```

```python richtig
LAEUFE = [
    {"Anmelden": "PASS", "Bestellen": "PASS", "Export": "FAIL"},
    {"Anmelden": "PASS", "Bestellen": "FAIL", "Export": "FAIL"},
    {"Anmelden": "PASS", "Bestellen": "PASS", "Export": "FAIL"},
    {"Anmelden": "PASS", "Bestellen": "PASS", "Export": "FAIL"},
    {"Anmelden": "PASS", "Bestellen": "PASS", "Export": "FAIL"},
]

def einordnen(laeufe):
    verlauf = {}
    for lauf in laeufe:
        for name, status in lauf.items():
            if name not in verlauf:
                verlauf[name] = []
            verlauf[name].append(status)
    ergebnis = {}
    for name, stati in verlauf.items():
        rot = stati.count("FAIL")
        if rot == 0:
            ergebnis[name] = f"stabil ({rot} von {len(stati)} rot)"
        elif rot == len(stati):
            ergebnis[name] = f"kaputt ({rot} von {len(stati)} rot)"
        else:
            ergebnis[name] = f"wackelig ({rot} von {len(stati)} rot)"
    return ergebnis

ergebnis = einordnen(LAEUFE)
for name in sorted(ergebnis):
    print(f"{name}: {ergebnis[name]}")
```

```markdown merksatz
Ein Test ist erst fertig, wenn er zuverlässig grün ist. Wackler behebst du an der Ursache, nicht mit `Sleep` oder Wiederholungen.
```

## Zehn Läufe {id=zehn-laeufe typ=lokal}

Robot Framework bringt das Lesen der `output.xml` selbst mit. `status_aus` gibt für einen Lauf das Dictionary aus Testname und Status zurück, so wie `einordnen` es erwartet:

```python
from robot.api import ExecutionResult

def status_aus(pfad):
    ergebnis = ExecutionResult(pfad)
    return {test.name: test.status for test in ergebnis.suite.all_tests}
```

Prüf damit, wie stabil dein Test ist:

1. Lass deinen Test zehnmal laufen, mit der Schleife aus der Erklärung und `--variablefile variablen/umgebungen.py:dev`.
2. Lies die zehn `output.xml` mit `status_aus` und werte die Liste mit `einordnen` aus.
3. Ist ein Lauf rot, öffne dessen Log und Screenshot und such die Ursache in der Tabelle oben.

```markdown selbstcheck
- Es gibt zehn Ordner `ergebnisse/lauf1` bis `ergebnisse/lauf10`
- Dein Skript zeigt für jeden Test `stabil`, `wackelig` oder `kaputt`
- Für jeden roten Lauf kennst du die Ursache
```

```text tipp
Die Pfade baust du in einer Schleife: `for nummer in range(1, 11):` und darin `f"ergebnisse/lauf{nummer}/output.xml"`.
```

```text tipp
Zehn grüne Läufe auf deinem Rechner sind ein gutes Zeichen. In der Pipeline ist es oft langsamer, darum gehört auch TEST zur Prüfung.
```

```markdown merksatz
Wiederholen deckt auf, was ein einzelner Lauf versteckt.
```

## Unsichtbar, gemischt, auf TEST {id=unsichtbar-gemischt-auf-test typ=lokal}

Mach den Test bereit für die Pipeline:

1. Behebe die Ursachen aus den zehn Läufen.
2. Nimm `headless=False` heraus.
3. Starte zehnmal mit `--variablefile variablen/umgebungen.py:test --randomize tests`.
4. Prüf, dass dein Teardown alles entfernt, was der Test angelegt hat.

```markdown selbstcheck
- Zehn Läufe auf TEST, unsichtbar und in zufälliger Reihenfolge, sind grün
- Kein `Sleep` steht mehr im Test oder in der Resource-Datei
- Nach einem Lauf sind keine Testdaten übrig
- Bei einem absichtlich roten Lauf zeigt das Log einen Screenshot
```

```text tipp
Hat dein Projekt nur einen Test, mischt `--randomize tests` nichts. Dann reicht es, ihn nach den Tests aus früheren Blöcken laufen zu lassen: `robot tests/` startet alle.
```

```text tipp
Ist ein Test nur unsichtbar rot, schau dir den Screenshot im Log an. Er wird auch ohne Fenster aufgenommen und zeigt, was die Seite gerade angezeigt hat.
```

```markdown merksatz
Was unsichtbar, gemischt und auf TEST grün ist, ist reif für die Pipeline.
```
