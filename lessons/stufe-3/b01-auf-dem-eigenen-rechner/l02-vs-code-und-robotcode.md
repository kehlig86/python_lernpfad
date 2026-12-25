---
id: s3-b01-l02
titel: VS Code und RobotCode – der Editor für Robot-Tests
stufe: 3
block: 1
block_titel: Auf dem eigenen Rechner
nummer: 2
dauer_min: 25
version: 1
fuehrt_ein: [rf-vscode]
braucht: [print, strings, kommentare, variablen, zahlen, rechnen, bool, type, typumwandlung, objekte, methoden, f-strings, listen, index, len, in, listen-aendern, slicing, dict, get, tupel, sets, verschachtelt, vergleiche, bool-logik, if, einrueckung, for, range, while, schleifen-steuerung, zaehlmuster, assert, comprehensions, funktionen, return, parameter, scope, module, eigene-module, exceptions, raise, dateien, with, dateien-schreiben, json, klassen, self, zustand, klassen-design, debugging, venv, pip, rf-testfall, rf-libraries, rf-ausfuehren, rf-log, rf-variablen, rf-listen-dicts, rf-gueltigkeit, rf-umgebungen, rf-keywords, rf-argumente, rf-resources, rf-projekt, rf-kontrollfluss, rf-setup, rf-tags, rf-daten, rf-python-library, rf-library-meldungen, rf-library-klasse, rf-browser, rf-devtools, rf-selektoren, rf-warten, rf-installation]
ziele:
  - VS Code mit RobotCode so einrichten, dass es das Python aus der venv nutzt
  - Hilfen des Editors nutzen: Vervollständigung, Doku, Sprung zur Definition, Fehler
  - Einen Test direkt aus dem Editor starten
---

## Der Editor fürs Team {id=der-editor-fuers-team typ=info}

In der App hat der Editor Robot-Code eingefärbt und Fehler nach dem Lauf gezeigt. Auf deinem Rechner übernimmt das **VS Code** mit der Erweiterung **RobotCode**. Sie braucht die Erweiterung **Python** von Microsoft und das Python aus deiner venv, denn nur dort sind Robot Framework und die Libraries installiert.

Einrichten in drei Schritten:

1. In VS Code unter „Erweiterungen“ **Python** und **RobotCode** installieren.
2. Den Ordner `robot-lernen` öffnen („Datei“, „Ordner öffnen“), nicht nur eine einzelne Datei.
3. Mit `Strg+Shift+P` den Befehl „Python: Select Interpreter“ aufrufen und das Python aus `.venv` wählen.

Danach hilft der Editor beim Schreiben:

| Hilfe | So geht es |
| --- | --- |
| Farben für Abschnitte, Keywords, Variablen | sofort beim Öffnen einer `.robot`-Datei |
| Vervollständigung von Keywords und Variablen | tippen oder `Strg+Leertaste` |
| Doku eines Keywords | Maus über den Namen halten |
| Sprung zur Definition | `F12` auf einem eigenen Keyword öffnet die Resource-Datei an der richtigen Stelle |
| Fehler vor dem Lauf | rote Wellenlinie, etwa bei einem unbekannten Keyword |
| Test starten | grünes Dreieck links neben dem Testnamen oder die Ansicht „Testing“ |

```markdown hintergrund
Es gibt mehrere Erweiterungen für Robot Framework. RobotCode ist verbreitet und wird aktiv gepflegt; das Team nutzt sie, damit alle dieselben Hilfen sehen.

Welche Libraries und Keywords der Editor kennt, liest er aus der gewählten Python-Umgebung. Zeigt er nach einem `pip install` noch Fehler, hilft oft ein Neuladen des Fensters (`Strg+Shift+P`, „Developer: Reload Window“).
```

## Rote Wellenlinie trotz Installation {id=rote-wellenlinie-trotz-installation typ=frage}

Ein Kollege hat `robotframework-browser` in seine venv installiert. In VS Code ist `Fill Text` trotzdem rot unterstrichen: Das Keyword sei unbekannt. Im Terminal mit aktiver venv läuft der Test grün. Was ist die wahrscheinlichste Ursache?

```text wahl-richtig
VS Code nutzt ein anderes Python als die venv. Er muss über „Python: Select Interpreter“ das Python aus `.venv` wählen.
```

```text wahl
Die Browser Library ist kaputt und muss neu installiert werden.
---
Im Terminal läuft der Test grün, die Library ist also da. Nur der Editor sucht an der falschen Stelle.
```

```text wahl
`Fill Text` gibt es in der Browser Library nicht.
---
Dann wäre auch der Lauf im Terminal rot. Der Editor kennt die Library schlicht nicht, weil er ein anderes Python fragt.
```

```markdown erklaerung
Editor und Terminal können verschiedene Pythons nutzen. Der Editor kennt nur, was in seinem gewählten Interpreter installiert ist. Nach der Wahl von `.venv` verschwindet die Wellenlinie.
```

## Wohin springt F12? {id=wohin-springt-f12 typ=frage}

In `tests.robot` steht `Anmelden Als    anna    geheim`. Das Keyword ist in `shop.resource` definiert, das `tests.robot` unter `*** Settings ***` einbindet. Was passiert mit dem Cursor auf `Anmelden Als` und `F12`?

```text wahl-richtig
VS Code öffnet `shop.resource` an der Stelle, wo `Anmelden Als` definiert ist.
```

```text wahl
VS Code zeigt die Doku der Browser Library.
---
`Anmelden Als` ist ein eigenes Keyword. `F12` springt zu seiner Definition, nicht in eine fremde Library.
```

```text wahl
Nichts, F12 geht nur in Python-Dateien.
---
RobotCode unterstützt den Sprung zur Definition auch in `.robot`- und `.resource`-Dateien.
```

```markdown erklaerung
Mit `F12` folgst du einem Test bis in seine Keywords. Das hilft beim Lesen fremder Suiten, so wie in den Mini-Projekten von Stufe 2.
```

## VS Code auf deinem Rechner {id=vs-code-auf-deinem-rechner typ=lokal}

1. Richte VS Code ein wie in der Erklärung: Python, RobotCode, Ordner `robot-lernen`, Interpreter aus `.venv`.
2. Schreib in `test.robot` einen Test aus Stufe 2, Block 1, etwa:

```robot
*** Test Cases ***
Erster lokaler Test
    Log To Console    Hallo vom eigenen Rechner
    Should Be Equal    INT    INT
```

3. Tippe in einer neuen Zeile `Should Be` und schau, was die Vervollständigung anbietet. Halte die Maus über `Should Be Equal`.
4. Schreib einmal absichtlich `Shuld Be Equal` und beobachte die Wellenlinie. Korrigier es wieder.
5. Starte den Test mit dem grünen Dreieck neben `Erster lokaler Test`.

```markdown selbstcheck
- Unten rechts in VS Code steht das Python aus `.venv`
- Die Vervollständigung bietet Keywords wie `Should Be Equal` an
- `Shuld Be Equal` war rot unterstrichen
- Der Test lief über das grüne Dreieck und ist grün
```

```text tipp
Kein grünes Dreieck zu sehen? Öffne die Ansicht „Testing“ (Kolben-Symbol links). Findet sie keine Tests, ist oft noch nicht das Python aus `.venv` gewählt.
```

```text tipp
Die Firma erlaubt keine Erweiterungen aus dem Marktplatz? Frag nach dem freigegebenen Weg; oft gibt es einen eigenen Katalog.
```

```markdown merksatz
VS Code kennt nur, was im gewählten Python installiert ist. Ordner öffnen, Interpreter aus `.venv` wählen, dann helfen Vervollständigung, Doku und F12.
```
