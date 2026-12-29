---
titel: "Abschlussprojekt: Review und Übergabe"
dauer_min: 40
version: 2
art: projekt
fuehrt_ein: []
ziele:
  - Den eigenen Test mit einer Checkliste und Werkzeugen prüfen
  - Ein Review so vorbereiten, dass andere schnell gutes Feedback geben können
  - Den Test so übergeben, dass das Team ihn starten und pflegen kann
---

## Fertig heißt: andere kommen damit klar {id=fertig-heisst-andere-kommen-damit-klar typ=info}

Dein Test ist grün und läuft in der Pipeline. Fertig ist er, wenn jemand anderes ihn lesen, starten und reparieren kann. Dafür gehst du vor dem Review diese Liste durch:

- **Lesbar**: Test und Keywords heißen fachlich, wie im Testfall. Jedes Keyword hat eine `[Documentation]`.
- **Herkunft**: Die `Documentation` der Suite nennt die Quelle, etwa den Schlüssel aus dem Testmanagement (zum Beispiel Zephyr).
- **Stabil**: Kein `Sleep`, keine Selektoren mit Positionen oder absolutem Pfad, eigene Testdaten mit Teardown.
- **Sicher**: Kein Passwort im Repository, im Log nur `<secret>`.
- **Auffindbar**: Tags für Fachgebiet und Art, etwa `anmeldung` und `smoke`.
- **Getestet**: Eigene Library-Logik hat pytest-Tests.

Einen Teil davon prüfen Werkzeuge. **Robocop** ist ein Linter für Robot Framework:

```text
pip install robotframework-robocop
robocop check tests/ resources/
robocop format tests/ resources/
```

`robocop check` meldet zum Beispiel fehlende Dokumentation als `DOC02 Missing documentation in 'Abmelden' test case`. `robocop format` vereinheitlicht die Schreibweise, etwa die Abstände, und schreibt die Dateien dabei direkt um. Speichere deinen Stand also vorher in Git.

Teamregeln, die kein Werkzeug kennt, prüft das Review. Zwei typische Funde behebst du gleich selbst.

```markdown hintergrund
Ein gutes Review braucht Kontext. Schreib in den Merge Request, welchen Testfall der Test abdeckt, wie man ihn lokal startet und was du bewusst weggelassen hast. Dann kann sich die Person, die prüft, auf das Wesentliche konzentrieren.

Welche Regeln Robocop anwendet, lässt sich einstellen. Viele Teams legen das in `pyproject.toml` fest, damit alle mit denselben Regeln arbeiten.
```

## Was muss vor dem Merge weg? {id=was-muss-vor-dem-merge-weg typ=frage}

Im Review kommen drei Anmerkungen. Welche muss vor dem Merge auf jeden Fall behoben sein?

```text wahl-richtig
In `variablen/umgebungen.py` steht das Passwort des Testbenutzers.
```

```text wahl
Das Keyword `Melde An` hat noch keine `[Documentation]`.
---
Das sollte nachgeholt werden, schadet aber niemandem. Ein Passwort im Repository dagegen kann man nach dem Merge nicht mehr zurückholen.
```

```text wahl
Die Abstände in der Resource-Datei sind uneinheitlich.
---
Das erledigt `robocop format` in Sekunden, auch nach dem Merge.
```

```markdown erklaerung
Was einmal im Repository war, bleibt in seiner Geschichte. Ein Passwort, das dort gelandet ist, muss geändert werden, auch wenn die Zeile gelöscht wird. Stil und Doku lassen sich jederzeit verbessern.
```

## Review-Funde beheben {id=review-funde-beheben typ=aendern sprache=robot}

Im Review sind zwei Funde aufgefallen: ein festes `Sleep` und ein Test ohne `[Documentation]`. Ohne Schlüssel aus dem Testmanagement weiß später niemand, welchen Testfall der Test abdeckt.

**Aufgabe:** Behebe beide Funde.

1. Lösch das feste `Sleep`.
2. Gib dem Test `Abmelden` eine `[Documentation]` mit dem Schlüssel `Zephyr: PRJ-T124`.

```robot start
*** Test Cases ***
Anmelden
    [Documentation]    Zephyr: PRJ-T123
    ${benutzer}=    Melde An    anna
    Sleep    1s
    Should Be Equal    ${benutzer}    anna

Abmelden
    ${status}=    Melde Ab    anna
    Should Be Equal    ${status}    abgemeldet

*** Keywords ***
Melde An
    [Arguments]    ${name}
    RETURN    ${name}

Melde Ab
    [Arguments]    ${name}
    RETURN    abgemeldet
```

```text tipp
`Sleep` wartet immer gleich lang, egal ob die Seite schon fertig ist. Hier braucht der Test gar keine Pause: Lösch die Zeile.
```

```text tipp
`[Documentation]    Zephyr: PRJ-T124` steht als erste Zeile unter `Abmelden`, wie beim ersten Test.
```

```python check
pruefe(namen() == ["Anmelden", "Abmelden"], f"Beide Tests sollen bleiben. Gefunden: {namen()}")
pruefe(alle_gruen(), f"Ein Test ist rot: {rote()}")
pruefe(not fest_gewartet(), "Im Test steht noch eine feste Pause. Lösch das Sleep.")
doku = {}
for x in ergebnis.suite.all_tests:
    doku[x.name] = x.doc
pruefe("PRJ-T124" in doku.get("Abmelden", ""), "Abmelden braucht eine [Documentation] mit Zephyr: PRJ-T124.")
pruefe("PRJ-T123" in doku.get("Anmelden", ""), "Lass die Documentation von Anmelden stehen.")
pruefe(not ungeprueft(), f"Diese Tests prüfen nichts mehr: {ungeprueft()}. Lass die Prüfungen stehen.")
```

```robot loesung
*** Test Cases ***
Anmelden
    [Documentation]    Zephyr: PRJ-T123
    ${benutzer}=    Melde An    anna
    Should Be Equal    ${benutzer}    anna

Abmelden
    [Documentation]    Zephyr: PRJ-T124
    ${status}=    Melde Ab    anna
    Should Be Equal    ${status}    abgemeldet

*** Keywords ***
Melde An
    [Arguments]    ${name}
    RETURN    ${name}

Melde Ab
    [Arguments]    ${name}
    RETURN    abgemeldet
```

```robot falsch
*** Test Cases ***
Anmelden
    [Documentation]    Zephyr: PRJ-T123
    ${benutzer}=    Melde An    anna
    Sleep    0.1s
    Should Be Equal    ${benutzer}    anna

Abmelden
    [Documentation]    Zephyr: PRJ-T124
    ${status}=    Melde Ab    anna
    Should Be Equal    ${status}    abgemeldet

*** Keywords ***
Melde An
    [Arguments]    ${name}
    RETURN    ${name}

Melde Ab
    [Arguments]    ${name}
    RETURN    abgemeldet
```

```robot falsch
*** Test Cases ***
Anmelden
    [Documentation]    Zephyr: PRJ-T123
    ${benutzer}=    Melde An    anna
    Should Be Equal    ${benutzer}    anna

Abmelden
    [Documentation]    Meldet anna ab
    ${status}=    Melde Ab    anna
    Should Be Equal    ${status}    abgemeldet

*** Keywords ***
Melde An
    [Arguments]    ${name}
    RETURN    ${name}

Melde Ab
    [Arguments]    ${name}
    RETURN    abgemeldet
```

```markdown merksatz
Ein Review-Fund ist erst behoben, wenn der Test danach noch grün ist. Feste Pausen fliegen raus, jeder Test nennt seine Quelle.
```

## Selbst prüfen und Review {id=selbst-pruefen-und-review typ=lokal}

Bereite das Review vor:

1. Geh die Liste aus der Erklärung Punkt für Punkt durch.
2. Lass Robocop laufen und behebe die Funde, die dir sinnvoll vorkommen:

```text
robocop check tests/ resources/
```

3. Bitte jemanden aus dem Team um ein Review, so wie ihr es im Team macht. Schreib dazu, welcher Testfall abgedeckt ist und wie man den Test startet.
4. Arbeite die Anmerkungen ein.

```markdown selbstcheck
- Jeder Punkt der Liste ist erfüllt oder bewusst begründet
- Kein Test wartet mit `Sleep`, jeder hat eine `[Documentation]` mit seiner Quelle
- Jemand aus dem Team hat den Test gelesen und Anmerkungen gegeben
- Die Anmerkungen sind eingearbeitet und die Pipeline ist grün
```

```text tipp
Robocop meldet viel, was Geschmack ist. Fang mit den Meldungen an, die auf echte Probleme zeigen, und sprich im Team ab, welche Regeln ihr abschaltet.
```

```text tipp
Ein Review ist kein Prüfungsgespräch. Wer fragt, warum etwas so gelöst ist, hilft dem Test und oft auch dir.
```

```markdown merksatz
Ein zweiter Blick findet, was man im eigenen Code nicht mehr sieht.
```

## Übergabe an das Team {id=uebergabe-an-das-team typ=lokal}

Mach den Test zu einem Teil der Suite:

1. Ergänz in der `README.md` des Projekts einen Abschnitt: was der Test prüft, woher der Testfall stammt, welche Variablen er braucht und wie man ihn startet.
2. Merge den Test nach den Regeln deines Teams.
3. Zeig den Test im Team: einen grünen Lauf, das Log und wie man einen roten Lauf liest.
4. Überleg, welchen Testfall du als Nächstes automatisierst. Die Strecke dafür steht jetzt.

```markdown selbstcheck
- Die README erklärt, wie man deinen Test lokal und in der Pipeline startet
- Der Test ist gemergt und läuft in der Pipeline des Teams
- Mindestens eine weitere Person weiß, wie man den Test liest und repariert
- Du hast einen nächsten Testfall ausgewählt
```

```text tipp
Ein kurzer Abschnitt in der README reicht: drei Befehle zum Starten und ein Satz zu jeder Variable. Wer mehr wissen will, liest den Test selbst.
```

```text tipp
Bleibt dein Test später rot, weil sich die Anwendung geändert hat, ist das ein gutes Zeichen: Er hat seine Arbeit getan. Repariert wird dann der Test oder die Anwendung, je nachdem, was falsch ist.
```

```markdown merksatz
Du kannst jetzt Python lesen und schreiben, Robot-Tests bauen, eigene Libraries entwickeln und Tests in die Pipeline bringen. Der nächste Test geht schneller.
```
