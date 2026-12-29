---
titel: "Abschlussprojekt: In die Pipeline"
dauer_min: 40
version: 2
art: projekt
fuehrt_ein: []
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

So kann ein Job aussehen, hier am Beispiel von GitLab CI; in GitHub Actions oder Jenkins heißen die Teile anders, die Schritte bleiben dieselben. In eurem Team gibt es vielleicht schon eine Vorlage, dann gilt die:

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

Eine nächtliche Pipeline gegen TEST oder INT, wie sie viele Teams haben, braucht keinen anderen Job: Nur der Zeitplan kommt dazu. In GitLab heißt das „Pipeline schedules“, in GitHub Actions `schedule`.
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

## Smoke-Tests für die Pipeline {id=smoke-tests-fuer-die-pipeline typ=aendern sprache=robot}

Die Pipeline startet bei jedem Push zuerst die schnellen, wichtigen Tests. Sie tragen das Tag `smoke`, der Befehl wählt sie mit `--include smoke` aus.

**Aufgabe:** Der Befehl unten startet nur Tests mit dem Tag `smoke`, bisher hat keiner eins.

1. Gib den Tests `Anmeldung` und `Suche` das Tag `smoke` mit `[Tags]`.
2. `Export als PDF` bekommt kein `smoke`: Er ist langsam und läuft nur nachts.

```robot start
*** Test Cases ***
Anmeldung
    ${titel}=    Set Variable    Startseite
    Should Be Equal    ${titel}    Startseite

Suche
    ${treffer}=    Set Variable    3
    Should Be True    ${treffer} > 0

Export als PDF
    ${datei}=    Set Variable    bericht.pdf
    Should End With    ${datei}    .pdf
```

```text befehl
robot --include smoke tests.robot
```

```text tipp
`[Tags]    smoke` steht als erste Zeile unter dem Namen des Tests, eingerückt wie die Schritte.
```

```text tipp
Läuft gar kein Test, passt kein Tag zur Auswahl. Der Befehl bleibt, wie er ist.
```

```python check
pruefe("--include smoke" in befehl or "-i smoke" in befehl, "Lass den Befehl bei robot --include smoke tests.robot.")
pruefe(sorted(namen()) == ["Anmeldung", "Suche"], f"Mit --include smoke sollen genau Anmeldung und Suche laufen. Gelaufen: {namen()}")
pruefe(alle_gruen(), f"Ein Test ist rot: {rote()}")
pruefe(not ungeprueft(), f"Diese Tests prüfen nichts mehr: {ungeprueft()}. Lass die Prüfungen stehen.")
```

```robot loesung
*** Test Cases ***
Anmeldung
    [Tags]    smoke
    ${titel}=    Set Variable    Startseite
    Should Be Equal    ${titel}    Startseite

Suche
    [Tags]    smoke
    ${treffer}=    Set Variable    3
    Should Be True    ${treffer} > 0

Export als PDF
    ${datei}=    Set Variable    bericht.pdf
    Should End With    ${datei}    .pdf
```

```robot falsch
*** Test Cases ***
Anmeldung
    [Tags]    smoke
    ${titel}=    Set Variable    Startseite
    Should Be Equal    ${titel}    Startseite

Suche
    [Tags]    smoke
    ${treffer}=    Set Variable    3
    Should Be True    ${treffer} > 0

Export als PDF
    [Tags]    smoke
    ${datei}=    Set Variable    bericht.pdf
    Should End With    ${datei}    .pdf
```

```robot falsch
*** Test Cases ***
Anmeldung
    [Tags]    smoke
    ${titel}=    Set Variable    Startseite
    Should Be Equal    ${titel}    Startseite

Suche
    ${treffer}=    Set Variable    3
    Should Be True    ${treffer} > 0

Export als PDF
    ${datei}=    Set Variable    bericht.pdf
    Should End With    ${datei}    .pdf
```

```markdown merksatz
Tags wählen aus, was die Pipeline wann startet. Schnelle, wichtige Tests tragen `smoke`.
```

## Bereit für die Pipeline {id=bereit-fuer-die-pipeline typ=lokal}

Bereite dein Projekt vor:

1. Lies die installierten Versionen und leg in `requirements.txt` feste Versionen für Robot Framework, die Browser Library und pytest fest:

```text
pip freeze
```

2. Prüf in `requirements.txt`, dass jede Zeile eine feste Version mit `==` hat.
3. Starte lokal genau den Befehl, den die Pipeline nutzen wird:

```text
robot --outputdir ergebnisse --xunit xunit.xml --variablefile variablen/umgebungen.py:test --exclude wip tests/
```

```markdown selbstcheck
- Jede Zeile in `requirements.txt` hat eine feste Version mit `==`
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
5. Mach auf deinem eigenen Branch einmal absichtlich einen Test rot und push. Nie auf `main`: Dort würde der rote Lauf alle im Team treffen.
6. Sieh dir den roten Job und sein Artefakt an.
7. Mach die Änderung wieder rückgängig und push erneut.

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
