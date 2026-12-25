---
id: s2-b04-l02
titel: Setup und Teardown – vorbereiten und aufräumen
stufe: 2
block: 4
block_titel: Ablauf und Organisation
nummer: 2
dauer_min: 30
version: 2
fuehrt_ein: [rf-setup]
braucht: [print, strings, kommentare, variablen, zahlen, rechnen, bool, type, typumwandlung, objekte, methoden, f-strings, listen, index, len, in, listen-aendern, slicing, dict, get, tupel, sets, verschachtelt, vergleiche, bool-logik, if, einrueckung, for, range, while, schleifen-steuerung, zaehlmuster, assert, comprehensions, funktionen, return, parameter, scope, module, eigene-module, exceptions, raise, dateien, with, dateien-schreiben, json, klassen, self, zustand, klassen-design, debugging, venv, pip, rf-testfall, rf-libraries, rf-ausfuehren, rf-log, rf-variablen, rf-listen-dicts, rf-gueltigkeit, rf-umgebungen, rf-keywords, rf-argumente, rf-resources, rf-projekt, rf-kontrollfluss]
ziele:
  - Vorbereitung und Aufräumen mit Suite- und Test-Setup und -Teardown trennen
  - Vorhersagen, in welcher Reihenfolge Setups, Tests und Teardowns laufen
  - Tests so bauen, dass sie auch nach einem Fehler aufräumen
---

## Vorbereiten und aufräumen {id=vorbereiten-und-aufraeumen typ=info}

Viele Tests brauchen dieselbe Vorbereitung: Browser starten, anmelden, Testdaten anlegen. Hinterher soll aufgeräumt werden, auch wenn der Test rot war. Dafür gibt es vier Einstellungen:

```robot
*** Settings ***
Suite Setup       Log To Console    Testumgebung prüfen
Suite Teardown    Log To Console    Testumgebung freigeben
Test Setup        Log To Console    anmelden
Test Teardown     Räume Auf

*** Test Cases ***
Bestellung anlegen
    Log To Console    Bestellung angelegt

Bestellung ohne Anmeldung
    [Setup]    NONE
    Log To Console    ohne Anmeldung

*** Keywords ***
Räume Auf
    Run Keyword If Test Failed    Log To Console    rot: ${TEST NAME}
    Log To Console    abmelden
```

- **Suite Setup** läuft einmal vor allen Tests der Suite, **Suite Teardown** einmal danach.
- **Test Setup** und **Test Teardown** laufen vor und nach **jedem** Test.
- Ein Test kann mit `[Setup]` und `[Teardown]` eigene festlegen. Sie ersetzen die aus den Einstellungen; `NONE` schaltet sie für diesen Test ab.
- Für mehrere Schritte schreibst du ein Keyword wie `Räume Auf`.

Ein Teardown läuft **immer**, auch wenn der Test rot war. Scheitert darin ein Schritt, laufen die übrigen trotzdem weiter. Scheitert dagegen das Suite Setup, laufen die Tests gar nicht erst: Sie sind alle rot mit `Parent suite setup failed`.

```markdown hintergrund
`Run Keyword If Test Failed` gibt es nur im Test Teardown. Ein Bildschirmfoto bei jedem roten Test ist im Log viel wert; bei grünen Tests bläht es das Log nur auf. In Block 6 steht dort `Take Screenshot` aus der Browser Library.

`${TEST NAME}` und `${TEST MESSAGE}` sind eingebaute Variablen: der Name des laufenden Tests und seine Fehlermeldung.

Setup und Teardown in einer `__init__.robot` wirken auf alle Suiten im Ordner darunter, etwa ein Suite Setup, das einmal für alle Tests die Testumgebung prüft.
```

## Was zeigt die Konsole? {id=was-zeigt-die-konsole typ=vorhersage sprache=robot}

```robot code
*** Settings ***
Suite Setup       Log To Console    S-Start
Suite Teardown    Log To Console    S-Ende
Test Setup        Log To Console    T-Start
Test Teardown     Log To Console    T-Ende

*** Test Cases ***
Erster
    Log To Console    erster

Zweiter
    Log To Console    zweiter
```

```text denkfehler
S-Start
T-Start
erster
zweiter
T-Ende
S-Ende
---
Test Setup und Test Teardown laufen um **jeden** Test herum, nicht einmal um alle.
```

```text denkfehler
T-Start
S-Start
erster
T-Ende
T-Start
zweiter
S-Ende
T-Ende
---
Die Suite umschließt die Tests: Ihr Setup kommt zuerst, ihr Teardown zuletzt.
```

```markdown erklaerung
Die Suite rahmt alles ein, jeder Test hat seinen eigenen Rahmen aus Test Setup und Test Teardown. Im Log stehen Setup und Teardown als eigene Zeilen über und unter den Schritten jedes Tests.
```

## Aufräumen nach einem Fehler {id=aufraeumen-nach-einem-fehler typ=frage}

Was schreibt dieser Test in die Konsole, und welches Ergebnis hat er?

```robot
*** Test Cases ***
Bestellung anlegen
    [Teardown]    Räume Auf
    Log To Console    angelegt
    Fail    Preis falsch

*** Keywords ***
Räume Auf
    Log To Console    Testdaten löschen
    Log To Console    abmelden
```

```text wahl-richtig
`angelegt`, `Testdaten löschen`, `abmelden`. Der Test ist rot mit `Preis falsch`.
```

```text wahl
`angelegt`. Nach dem Fehler läuft nichts mehr.
---
Im Test selbst läuft nach dem Fehler nichts mehr, der Teardown aber schon. Dafür ist er da.
```

```text wahl
`angelegt`, `Testdaten löschen`, `abmelden`. Der Test ist grün, weil der Teardown geklappt hat.
---
Ein gelungener Teardown macht einen roten Test nicht grün. Er räumt nur auf.
```

```markdown erklaerung
Der Teardown läuft immer. Er sorgt dafür, dass ein roter Test keine Reste hinterlässt, an denen der nächste Test scheitert. Scheitert ein Schritt im Teardown, laufen die restlichen trotzdem, und der Test meldet zusätzlich `Teardown failed`.
```

## Wenn die Vorbereitung scheitert {id=wenn-die-vorbereitung-scheitert typ=frage niveau=einstieg,basis}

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

## Ein Setup für alle Tests {id=ein-setup-fuer-alle-tests typ=luecke sprache=robot}

**Aufgabe:** Vor jedem Test soll `anmelden` in der Konsole stehen. Ersetze die Lücke.

```robot start
*** Settings ***
___    Log To Console    anmelden

*** Test Cases ***
Startseite
    Log To Console    Startseite ok

Profil
    Log To Console    Profil ok
```

```text tipp
Vor jedem Test, nicht einmal vor der ganzen Suite.
```

```python check
pruefe(all(t["status"] == "PASS" for t in tests), "Beide Tests sollen grün sein.")
pruefe(ausgabe.count("anmelden") == 2, f"„anmelden“ soll vor jedem Test stehen, also zweimal. Gefunden: {ausgabe.count('anmelden')}")
```

```robot loesung
*** Settings ***
Test Setup    Log To Console    anmelden

*** Test Cases ***
Startseite
    Log To Console    Startseite ok

Profil
    Log To Console    Profil ok
```

```robot falsch
*** Settings ***
Suite Setup    Log To Console    anmelden

*** Test Cases ***
Startseite
    Log To Console    Startseite ok

Profil
    Log To Console    Profil ok
```

```markdown merksatz
`Test Setup` läuft vor jedem Test, `Suite Setup` einmal vor allen.
```

## Fehler finden: Aufräumen nur bei Erfolg {id=fehler-finden-aufraeumen typ=bug sprache=robot}

Wenn `Bestellung prüfen` rot ist, bleibt die Testbestellung liegen: `abmelden` erscheint nicht in der Konsole.

**Aufgabe:** Sorge dafür, dass `Räume Auf` auch nach einem Fehler läuft. Die Schritte des Tests und das Keyword bleiben.

```robot start
*** Test Cases ***
Bestellung prüfen
    Log To Console    Bestellung angelegt
    Should Be Equal    19.99    19,99
    Räume Auf

*** Keywords ***
Räume Auf
    Log To Console    Bestellung gelöscht
    Log To Console    abmelden
```

```text tipp
Schritte nach einem Fehler laufen nicht mehr. Welche Einstellung läuft trotzdem?
```

```python check
t = test("Bestellung prüfen")
pruefe(t is not None and t["status"] == "FAIL", "Der Test soll rot bleiben: Der Preisvergleich ist ein echter Fehler.")
pruefe("abmelden" in ausgabe, "„abmelden“ soll auch nach dem Fehler in der Konsole stehen.")
pruefe("Teardown" in code, "Ruf Räume Auf als Teardown auf.")
pruefe("19,99" in code, "Ändere nicht den Vergleich: Der Fehler soll sichtbar bleiben.")
```

```robot loesung
*** Test Cases ***
Bestellung prüfen
    [Teardown]    Räume Auf
    Log To Console    Bestellung angelegt
    Should Be Equal    19.99    19,99

*** Keywords ***
Räume Auf
    Log To Console    Bestellung gelöscht
    Log To Console    abmelden
```

```robot richtig
*** Settings ***
Test Teardown    Räume Auf

*** Test Cases ***
Bestellung prüfen
    Log To Console    Bestellung angelegt
    Should Be Equal    19.99    19,99

*** Keywords ***
Räume Auf
    Log To Console    Bestellung gelöscht
    Log To Console    abmelden
```

```robot falsch
*** Test Cases ***
Bestellung prüfen
    Log To Console    Bestellung angelegt
    Should Be Equal    19.99    19.99
    Räume Auf

*** Keywords ***
Räume Auf
    Log To Console    Bestellung gelöscht
    Log To Console    abmelden
```

```markdown merksatz
Aufräumen gehört in den Teardown, nicht ans Ende des Tests. Nur der Teardown läuft auch nach einem Fehler.
```

## Rahmen für eine Suite {id=rahmen-fuer-eine-suite typ=schreiben sprache=robot}

**Aufgabe:** Ergänze in `*** Settings ***` den Rahmen für die Suite: Ein `Suite Setup` schreibt `Umgebung bereit`, ein `Test Setup` schreibt `anmelden`, ein `Test Teardown` ruft das Keyword `Abmelden` auf.

```robot start-einstieg
*** Settings ***
Suite Setup      Log To Console    Umgebung bereit
Test Setup       Log To Console    ___
Test Teardown    ___

*** Test Cases ***
Startseite
    Log To Console    Startseite ok

Suche
    Log To Console    Suche ok

*** Keywords ***
Abmelden
    Log To Console    abmelden
```

```robot start
*** Settings ***
# Suite Setup, Test Setup, Test Teardown

*** Test Cases ***
Startseite
    Log To Console    Startseite ok

Suche
    Log To Console    Suche ok

*** Keywords ***
Abmelden
    Log To Console    abmelden
```

```robot start-sicher
*** Test Cases ***
Startseite
    Log To Console    Startseite ok

Suche
    Log To Console    Suche ok

*** Keywords ***
Abmelden
    Log To Console    abmelden
```

```text tipp
Jede Einstellung steht in einer eigenen Zeile unter `*** Settings ***`, dahinter das Keyword mit seinen Argumenten.
```

```text tipp
`Test Teardown    Abmelden` ruft dein Keyword nach jedem Test auf.
```

```python check
pruefe(all(t["status"] == "PASS" for t in tests) and len(tests) == 2, "Beide Tests sollen grün bleiben.")
pruefe(ausgabe.count("Umgebung bereit") == 1, "„Umgebung bereit“ soll genau einmal erscheinen, vor allen Tests.")
pruefe(ausgabe.count("anmelden") == 2, "„anmelden“ soll vor jedem Test erscheinen.")
pruefe(ausgabe.count("abmelden") == 2, "„abmelden“ soll nach jedem Test erscheinen.")
reihe = [ausgabe.find(x) for x in ["Umgebung bereit", "anmelden", "Startseite ok", "abmelden"]]
pruefe(reihe == sorted(reihe), "Die Reihenfolge stimmt nicht: erst Umgebung bereit, dann anmelden, der Test, abmelden.")
pruefe("Abmelden" in code.split("*** Test Cases ***")[0], "Der Test Teardown ruft das Keyword Abmelden auf.")
```

```robot loesung
*** Settings ***
Suite Setup      Log To Console    Umgebung bereit
Test Setup       Log To Console    anmelden
Test Teardown    Abmelden

*** Test Cases ***
Startseite
    Log To Console    Startseite ok

Suche
    Log To Console    Suche ok

*** Keywords ***
Abmelden
    Log To Console    abmelden
```

```robot richtig
*** Settings ***
Test Teardown    Abmelden
Test Setup       Log To Console    anmelden
Suite Setup      Log To Console    Umgebung bereit

*** Test Cases ***
Startseite
    Log To Console    Startseite ok

Suche
    Log To Console    Suche ok

*** Keywords ***
Abmelden
    Log To Console    abmelden
```

```robot falsch
*** Settings ***
Suite Setup      Log To Console    Umgebung bereit
Test Setup       Log To Console    anmelden
Suite Teardown   Abmelden

*** Test Cases ***
Startseite
    Log To Console    Startseite ok

Suche
    Log To Console    Suche ok

*** Keywords ***
Abmelden
    Log To Console    abmelden
```

```robot falsch
*** Settings ***
Suite Setup      Log To Console    Umgebung bereit
Test Setup       Log To Console    anmelden
Test Teardown    Log To Console    abmelden

*** Test Cases ***
Startseite
    Log To Console    Startseite ok

Suche
    Log To Console    Suche ok

*** Keywords ***
Abmelden
    Log To Console    abmelden
```

```markdown merksatz
Suite Setup einmal vorher, Test Setup und Test Teardown um jeden Test. Mehrere Schritte packst du in ein Keyword.
```

## Herausforderung: ein Bildschirmfoto nur bei Rot {id=herausforderung-bildschirmfoto typ=schreiben sprache=robot niveau=sicher}

Statt eines echten Bildschirmfotos schreibt das Keyword `Foto Machen` nur eine Zeile in die Konsole.

**Aufgabe:** Ergänze einen `Test Teardown`, der `Foto Machen` nur für rote Tests aufruft und danach bei allen Tests `abmelden` schreibt. Schreib dafür ein Keyword `Nach Dem Test`.

```robot start
*** Settings ***
# Test Teardown

*** Test Cases ***
Startseite
    Should Be Equal    Start    Start

Preis
    Should Be Equal    19.99    19,99

*** Keywords ***
Foto Machen
    Log To Console    Foto von ${TEST NAME}
```

```text tipp
`Run Keyword If Test Failed    Foto Machen` ruft das Keyword nur nach einem roten Test auf.
```

```python check
pruefe(test("Preis")["status"] == "FAIL" and test("Startseite")["status"] == "PASS", "Startseite bleibt grün, Preis bleibt rot.")
pruefe("Foto von Preis" in ausgabe, "Nach dem roten Test „Preis“ soll das Foto kommen.")
pruefe("Foto von Startseite" not in ausgabe, "Nach dem grünen Test „Startseite“ soll kein Foto kommen.")
pruefe(ausgabe.count("abmelden") == 2, "„abmelden“ soll nach jedem Test erscheinen.")
pruefe("Nach Dem Test" in code and "Run Keyword If Test Failed" in code, "Schreib das Keyword Nach Dem Test mit Run Keyword If Test Failed.")
```

```robot loesung
*** Settings ***
Test Teardown    Nach Dem Test

*** Test Cases ***
Startseite
    Should Be Equal    Start    Start

Preis
    Should Be Equal    19.99    19,99

*** Keywords ***
Foto Machen
    Log To Console    Foto von ${TEST NAME}

Nach Dem Test
    Run Keyword If Test Failed    Foto Machen
    Log To Console    abmelden
```

```robot richtig
*** Settings ***
Test Teardown    Nach Dem Test

*** Test Cases ***
Startseite
    Should Be Equal    Start    Start

Preis
    Should Be Equal    19.99    19,99

*** Keywords ***
Foto Machen
    Log To Console    Foto von ${TEST NAME}

Nach Dem Test
    Log To Console    abmelden
    Run Keyword If Test Failed    Foto Machen
```

```robot falsch
*** Settings ***
Test Teardown    Nach Dem Test

*** Test Cases ***
Startseite
    Should Be Equal    Start    Start

Preis
    Should Be Equal    19.99    19,99

*** Keywords ***
Foto Machen
    Log To Console    Foto von ${TEST NAME}

Nach Dem Test
    Foto Machen
    Log To Console    abmelden
```

```markdown merksatz
`Run Keyword If Test Failed` steht im Test Teardown und sammelt Beweise nur dann, wenn sie gebraucht werden.
```

## Wiederholung {typ=karten}

```robot karte
*** Settings ***
Test Setup    Log To Console    vor
*** Test Cases ***
A
    Log To Console    a
B
    Log To Console    b
```

```robot karte
*** Test Cases ***
T
    [Teardown]    Log To Console    weg
    Log To Console    los
```

## Einstufung: Teardown statt letzter Schritt {id=einstufung-teardown typ=bug sprache=robot zweck=einstufung}

**Aufgabe:** Auch wenn der Vergleich scheitert, soll `Sitzung geschlossen` in der Konsole stehen. Der Test bleibt rot.

```robot start
*** Test Cases ***
Titel prüfen
    Log To Console    Sitzung offen
    Should Be Equal    Start    Startseite
    Log To Console    Sitzung geschlossen
```

```python check
t = test("Titel prüfen")
pruefe(t is not None and t["status"] == "FAIL", "Der Test soll rot bleiben.")
pruefe("Sitzung geschlossen" in ausgabe and "Teardown" in code, "Schließe die Sitzung im Teardown.")
```

```robot loesung
*** Test Cases ***
Titel prüfen
    [Teardown]    Log To Console    Sitzung geschlossen
    Log To Console    Sitzung offen
    Should Be Equal    Start    Startseite
```

```robot falsch
*** Test Cases ***
Titel prüfen
    Log To Console    Sitzung offen
    Log To Console    Sitzung geschlossen
    Should Be Equal    Start    Startseite
```
