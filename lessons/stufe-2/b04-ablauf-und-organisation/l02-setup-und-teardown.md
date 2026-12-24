---
id: s2-b04-l02
titel: Setup und Teardown
stufe: 2
block: 4
block_titel: Ablauf und Organisation
nummer: 2
dauer_min: 25
version: 1
fuehrt_ein: [rf-setup]
braucht: [print, strings, kommentare, variablen, zahlen, rechnen, bool, type, typumwandlung, objekte, methoden, f-strings, listen, index, len, in, listen-aendern, slicing, dict, get, tupel, sets, verschachtelt, vergleiche, bool-logik, if, einrueckung, for, range, while, schleifen-steuerung, zaehlmuster, assert, comprehensions, funktionen, return, parameter, scope, module, eigene-module, exceptions, raise, dateien, with, dateien-schreiben, json, klassen, self, zustand, klassen-design, debugging, venv, pip, rf-testfall, rf-libraries, rf-ausfuehren, rf-log, rf-variablen, rf-listen-dicts, rf-gueltigkeit, rf-umgebungen, rf-keywords, rf-argumente, rf-resources, rf-projekt, rf-kontrollfluss]
ziele:
  - Vorbereitung und Aufräumen mit Suite- und Test-Setup und -Teardown trennen
  - Vorhersagen, in welcher Reihenfolge Setups, Tests und Teardowns laufen
  - Tests so bauen, dass sie auch nach einem Fehler aufräumen
---

## Vorbereiten und aufräumen {id=vorbereiten-und-aufraeumen typ=info}

Viele Tests brauchen dieselbe Vorbereitung: Browser starten, anmelden, Testdaten anlegen. Und hinterher soll aufgeräumt werden, auch wenn der Test rot war. Dafür gibt es vier Einstellungen:

```robot
*** Settings ***
Library           Browser
Suite Setup       New Browser    chromium
Suite Teardown    Close Browser
Test Setup        New Page    https://anwendung.example.com
Test Teardown     Run Keyword If Test Failed    Take Screenshot

*** Test Cases ***
Startseite zeigt Titel
    Get Title    ==    Anwendung

Anmeldung ohne Passwort scheitert
    [Setup]    Öffne Anmeldung
    Click    css=[data-testid="login-absenden"]
    Get Text    css=[data-testid="fehler"]    ==    Passwort fehlt

*** Keywords ***
Öffne Anmeldung
    New Page    https://anwendung.example.com/login
```

- **Suite Setup** läuft einmal vor allen Tests der Suite, **Suite Teardown** einmal danach.
- **Test Setup** und **Test Teardown** laufen vor und nach **jedem** Test.
- Ein Test kann mit `[Setup]` und `[Teardown]` eigene festlegen. Sie ersetzen die aus den Einstellungen.

Ein Teardown läuft **immer**, auch wenn der Test rot war. Scheitert darin ein Schritt, laufen die übrigen trotzdem weiter. Scheitert dagegen das Suite Setup, laufen die Tests gar nicht erst: Sie sind alle rot mit `Parent suite setup failed`.

```markdown hintergrund
`Run Keyword If Test Failed` gibt es nur im Teardown. Ein Bildschirmfoto bei jedem roten Test ist im Log Gold wert, bei grünen Tests bläht es das Log nur auf.

Für mehrere Schritte im Setup schreibst du ein eigenes Keyword, etwa `Bereite Testdaten Vor`. Das liest sich besser als `Run Keywords    A    AND    B`.

Setup und Teardown in einer `__init__.robot` (Block 1) wirken auf alle Suiten darunter, etwa ein Suite Setup, das einmal für alle Tests die Testumgebung prüft.
```

## In welcher Reihenfolge? {id=in-welcher-reihenfolge typ=frage}

In welcher Reihenfolge stehen die `Log`-Meldungen im Log?

```robot
*** Settings ***
Suite Setup       Log    Suite Setup
Suite Teardown    Log    Suite Teardown
Test Setup        Log    Test Setup
Test Teardown     Log    Test Teardown

*** Test Cases ***
Erster
    Log    Erster läuft

Zweiter
    Log    Zweiter läuft
```

```text wahl-richtig
Suite Setup, Test Setup, Erster läuft, Test Teardown, Test Setup, Zweiter läuft, Test Teardown, Suite Teardown
```

```text wahl
Suite Setup, Test Setup, Erster läuft, Zweiter läuft, Test Teardown, Suite Teardown
---
Test Setup und Test Teardown laufen um **jeden** Test herum, nicht einmal um alle.
```

```text wahl
Test Setup, Suite Setup, Erster läuft, Zweiter läuft, Suite Teardown, Test Teardown
---
Die Suite umschließt die Tests: Ihr Setup kommt zuerst, ihr Teardown zuletzt.
```

```markdown erklaerung
Die Suite rahmt alles ein, jeder Test hat seinen eigenen Rahmen aus Test Setup und Test Teardown. Im Log findest du Setup und Teardown als eigene Zeilen über und unter den Schritten jedes Tests.
```

## Aufräumen nach einem Fehler {id=aufraeumen-nach-einem-fehler typ=frage}

Was steht im Log, und welches Ergebnis hat der Test?

```robot
*** Test Cases ***
Bestellung anlegen
    [Teardown]    Räume Auf
    Log    Bestellung angelegt
    Fail    Preis falsch

*** Keywords ***
Räume Auf
    Log    Lösche Testdaten
    Log    Melde ab
```

```text wahl-richtig
`Bestellung angelegt`, `Lösche Testdaten`, `Melde ab`. Der Test ist rot mit `Preis falsch`.
```

```text wahl
`Bestellung angelegt`. Nach dem Fehler läuft nichts mehr.
---
Im Test selbst läuft nach dem Fehler nichts mehr, der Teardown aber schon. Dafür ist er da.
```

```text wahl
`Bestellung angelegt`, `Lösche Testdaten`, `Melde ab`. Der Test ist grün, weil der Teardown geklappt hat.
---
Ein gelungener Teardown macht einen roten Test nicht grün. Er räumt nur auf.
```

```markdown erklaerung
Der Teardown läuft immer. Er sorgt dafür, dass ein roter Test keine Reste hinterlässt, an denen der nächste Test scheitert. Scheitert ein Schritt im Teardown, laufen die restlichen trotzdem, und der Test meldet zusätzlich `Teardown failed`.
```

## Wenn die Vorbereitung scheitert {id=wenn-die-vorbereitung-scheitert typ=frage}

Das Suite Setup einer Suite mit zwanzig Tests scheitert mit `Datenbank nicht erreichbar`. Was zeigt der Report?

```text wahl-richtig
Alle zwanzig Tests rot, jeder mit `Parent suite setup failed:` und der Meldung. Keiner ist gelaufen.
```

```text wahl
Die Tests laufen trotzdem, und die, die die Datenbank nicht brauchen, werden grün.
---
Robot Framework startet keinen Test, wenn das Suite Setup gescheitert ist. Die Vorbereitung gilt als Voraussetzung für alle.
```

```text wahl
Gar nichts, die Suite wird übersprungen und taucht im Report nicht auf.
---
Die Tests erscheinen im Report, alle rot und mit dem Grund. So sieht man sofort, dass die Vorbereitung das Problem war.
```

```markdown erklaerung
Ein gescheitertes Suite Setup erspart zwanzig verwirrende Folgefehler: Statt zwanzig verschiedener Meldungen steht überall derselbe Grund. Darum gehört eine Prüfung der Testumgebung gern ins Suite Setup.
```

## Setup und Teardown auf deinem Rechner {id=setup-auf-deinem-rechner typ=lokal}

Bau die Browser-Tests aus Block 3 um: Leg `tests/03__browser/__init__.robot` an, die einmal den Browser startet und am Ende schließt:

```robot
*** Settings ***
Library           Browser
Suite Setup       New Browser    chromium
Suite Teardown    Close Browser
```

Ergänze in `warten.robot` einen Test Teardown, der bei roten Tests ein Bildschirmfoto macht:

```robot
*** Settings ***
Library          Browser
Test Teardown    Run Keyword If Test Failed    Take Screenshot
```

Entferne `New Browser` aus den einzelnen Tests. Lass einen Test absichtlich scheitern, etwa mit einem falschen erwarteten Text, und starte den Ordner.

```markdown selbstcheck
- Der Browser startet nur einmal für alle Tests des Ordners (siehe Log der obersten Suite)
- Beim roten Test ist im Log ein Bildschirmfoto eingebettet, bei grünen nicht
- Nach dem Lauf ist kein Browserfenster mehr offen
- Am Ende sind alle Tests wieder grün
```

```text tipp
`No keyword with name 'Take Screenshot' found` im Teardown? Die Library muss in jeder Datei eingebunden sein, die ihre Keywords nutzt, auch wenn die `__init__.robot` sie schon einbindet.
```

```text tipp
Seiten, die ein Test öffnet, schließt die Browser Library an seinem Ende von selbst. Der Browser aus dem Suite Setup bleibt für die ganze Suite offen.
```

```markdown merksatz
Setup bereitet vor, Teardown räumt auf, auch nach einem Fehler. Was alle Tests einer Suite brauchen, kommt ins Suite Setup.
```
