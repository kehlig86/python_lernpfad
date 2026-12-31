---
titel: "Abschlussprojekt: Test schreiben"
dauer_min: 40
version: 2
art: projekt
fuehrt_ein: []
ziele:
  - Die Keywords des Gerüsts eins nach dem anderen umsetzen, bis der Test grün ist
  - Test, Resource-Datei, Variablen und Selektoren sauber trennen
---

## Vom Gerüst zum grünen Test {id=vom-geruest-zum-gruenen-test typ=info}

Jetzt füllst du das Gerüst. Dabei hilft eine klare Aufteilung:

- Die **Testdatei** in `tests/06__abschluss/` enthält nur fachliche Schritte, so wie im Plan.
- Die **Resource-Datei** in `resources/` enthält die Keywords und oben die Selektoren als Variablen.
- **Adressen und Zeitlimits** kommen aus der Variablendatei aus „Umgebungen und Projektaufbau“, das Passwort aus einer Umgebungsvariable.

So sieht das für die Anmeldung auf der Übungsseite aus:

```robot
*** Settings ***
Library    Browser

*** Variables ***
${FELD_BENUTZER}     css=[data-testid="benutzername"]
${FELD_PASSWORT}     css=[data-testid="passwort"]
${KNOPF_ANMELDEN}    css=[data-testid="login-absenden"]

*** Keywords ***
Öffne Anmeldeseite
    New Page    ${BASIS_URL}
    Get Element States    ${KNOPF_ANMELDEN}    contains    visible

Melde An
    [Arguments]    ${benutzer}    ${passwort}
    Fill Text      ${FELD_BENUTZER}    ${benutzer}
    Fill Secret    ${FELD_PASSWORT}    ${passwort}
    Click          ${KNOPF_ANMELDEN}
```

Die Übungsseite nennt ihr Testattribut `data-testid`. In der Anwendung deines Teams kann es anders heißen, etwa `data-test` oder `data-qa`: Das legt das Entwicklungsteam fest, der Selektor ist gleich gebaut.

Das Gerüst verschiebst du Keyword für Keyword aus der Testdatei in die Resource-Datei. Aus `${wert1}` werden dabei sprechende Namen wie `${benutzer}`. Nach jedem Keyword startest du den Test:

```text
robot --outputdir ergebnisse --variablefile variablen/umgebungen.py:dev --test "Anmelden und Startseite prüfen" tests/
```

Die Meldung zeigt jedes Mal das nächste `Noch nicht umgesetzt`, bis der Test grün ist.

```markdown hintergrund
Jedes Keyword endet am besten mit einer Prüfung, dass es seine Arbeit getan hat, wie `Get Element States … contains visible` oben. Scheitert der Test später, zeigt das Log dann genau, in welchem Schritt es klemmt.

Brauchst du Logik, die in Robot-Code umständlich wäre, etwa eine Nummer aus einem Text holen, schreib sie in eine Library wie in „Eigene Python-Libraries“ und teste sie mit pytest wie in „Auf dem eigenen Rechner“.
```

## Wohin gehört der Selektor? {id=wohin-gehoert-der-selektor typ=frage}

Der Knopf „Speichern“ bekommt in der nächsten Version der Anwendung ein neues Attribut. Wo sollte sein Selektor stehen, damit die Änderung wenig Arbeit macht?

```text wahl-richtig
Einmal als Variable oben in der Resource-Datei, etwa `${KNOPF_SPEICHERN}`.
```

```text wahl
Direkt in jedem Test, der speichert, damit man ihn beim Lesen sofort sieht.
---
Dann änderst du ihn in jedem dieser Tests. Übersieht man einen, ist genau dieser Test rot.
```

```text wahl
In der Variablendatei für die Umgebungen.
---
Die Variablendatei enthält, was sich zwischen DEV und TEST unterscheidet. Ein Selektor ist in allen Umgebungen gleich und gehört zu den Keywords, die ihn nutzen.
```

```markdown erklaerung
An einer Stelle geändert, überall wirksam: Das ist der Grund für Variablen in der Resource-Datei. Der Test selbst bleibt frei von technischen Details und liest sich wie der Testfall.
```

## Adressen an eine Stelle {id=adressen-an-eine-stelle typ=aendern sprache=robot}

Im Test und in den Keywords sollen keine festen Adressen stehen. Was sich pro Umgebung ändert, steht einmal als Variable: Für TEST statt DEV änderst du dann nur eine Zeile.

**Aufgabe:** Die Adresse `https://dev.example.test` steht dreimal fest im Code.

1. Leg unter `*** Variables ***` die Variable `${BASIS_URL}` mit `https://dev.example.test` an.
2. Ersetze die Adresse im Test und im Keyword durch `${BASIS_URL}`.

```robot start
*** Variables ***

*** Test Cases ***
Anmeldeseite hat die richtige Adresse
    ${adresse}=    Adresse Der Anmeldeseite
    Should Be Equal    ${adresse}    https://dev.example.test/anmelden

*** Keywords ***
Adresse Der Anmeldeseite
    Log To Console    Öffne https://dev.example.test/anmelden
    RETURN    https://dev.example.test/anmelden
```

```text tipp
Eine Variable legst du so an: `${BASIS_URL}    https://dev.example.test`, ganz links unter `*** Variables ***`.
```

```text tipp
Robot setzt Variablen auch mitten im Text ein: `${BASIS_URL}/anmelden` wird zu `https://dev.example.test/anmelden`.
```

```python check
pruefe(alle_gruen(), f"Ein Test ist rot: {rote()}")
pruefe(not ungeprueft(), f"Diese Tests prüfen nichts mehr: {ungeprueft()}. Lass Should Be Equal stehen.")
variablen = code.split("*** Test Cases ***")[0]
pruefe("${BASIS_URL}" in variablen, "Leg unter *** Variables *** die Variable ${BASIS_URL} an.")
pruefe(code.count("dev.example.test") == 1, "Die Adresse soll nur noch einmal im Code stehen: als Wert von ${BASIS_URL}.")
pruefe("Öffne https://dev.example.test/anmelden" in ausgabe, "Die Konsole soll weiter die volle Adresse zeigen.")
```

```robot loesung
*** Variables ***
${BASIS_URL}    https://dev.example.test

*** Test Cases ***
Anmeldeseite hat die richtige Adresse
    ${adresse}=    Adresse Der Anmeldeseite
    Should Be Equal    ${adresse}    ${BASIS_URL}/anmelden

*** Keywords ***
Adresse Der Anmeldeseite
    Log To Console    Öffne ${BASIS_URL}/anmelden
    RETURN    ${BASIS_URL}/anmelden
```

```robot falsch
*** Variables ***
${BASIS_URL}    https://dev.example.test

*** Test Cases ***
Anmeldeseite hat die richtige Adresse
    ${adresse}=    Adresse Der Anmeldeseite
    Should Be Equal    ${adresse}    ${BASIS_URL}/anmelden

*** Keywords ***
Adresse Der Anmeldeseite
    Log To Console    Öffne https://dev.example.test/anmelden
    RETURN    https://dev.example.test/anmelden
```

```robot falsch
*** Variables ***
${BASIS_URL}    https://dev.example.test

*** Test Cases ***
Anmeldeseite hat die richtige Adresse
    ${adresse}=    Adresse Der Anmeldeseite
    Should Be Equal    ${adresse}    ${BASE_URL}/anmelden

*** Keywords ***
Adresse Der Anmeldeseite
    Log To Console    Öffne ${BASIS_URL}/anmelden
    RETURN    ${BASIS_URL}/anmelden
```

```markdown merksatz
Was sich pro Umgebung ändert, steht einmal als Variable. Test und Keywords benutzen nur ihren Namen.
```

## Keywords umsetzen {id=keywords-umsetzen typ=lokal}

Füll dein Gerüst aus der ersten Lektion des Abschlussprojekts:

1. Leg `resources/<fachgebiet>.resource` an, mit `Library    Browser` und den Selektoren aus deinem Plan als Variablen.
2. Verschieb das erste Keyword aus der Testdatei dorthin, setz es um und binde die Resource-Datei im Test ein.
3. Starte nur deinen Test mit `--test`. Ist das Keyword grün, nimm das nächste.
4. Zieh Adressen und Zeitlimits aus Test und Keywords in Variablen, wie in der Aufgabe.

```markdown selbstcheck
- Die Testdatei enthält keine Selektoren und keine Adressen
- Kein Keyword enthält noch `Noch nicht umgesetzt`
- Die Argumente haben sprechende Namen statt `${wert1}`
- Jedes Keyword endet mit einer Prüfung
```

```text tipp
Arbeite mit `headless=False` in `New Browser`, solange du schreibst. So siehst du, wo der Test hängt. Vor der Pipeline nimmst du es wieder heraus.
```

```text tipp
Klemmt ein Schritt, öffne `ergebnisse/log.html` und klapp das rote Keyword auf. Der Screenshot im Teardown („Ablauf und Organisation“) zeigt, was die Seite in dem Moment angezeigt hat.
```

```markdown merksatz
Kleine Schritte, jedes Mal ein Lauf: So weißt du immer, welche Änderung einen Fehler gebracht hat.
```

## Grün auf DEV {id=gruen-auf-dev typ=lokal}

Bring den ganzen Test auf DEV zum Laufen:

1. Setz die Umgebungsvariable für das Passwort und starte mit `--variablefile variablen/umgebungen.py:dev`.
2. Öffne das Log und geh den Test Schritt für Schritt durch.
3. Speichere deinen Stand in Git, auf einem eigenen Branch, wenn euer Team so arbeitet.

```markdown selbstcheck
- Der Test ist auf DEV grün
- Im Log steht beim Passwort `<secret>` und nicht der Wert
- Ein Kollege versteht den Test, ohne die Resource-Datei zu öffnen
- Dein Stand ist in Git gespeichert
```

```text tipp
Wie ihr Branches, Merge Requests und Reviews organisiert, klärt ihr im Team. Diese Lektion setzt nur voraus, dass dein Projekt in Git liegt.
```

```text tipp
Grün beim ersten Lauf ist schön, aber noch kein Beweis. Ob der Test zuverlässig ist, prüfst du in „Abschlussprojekt: Stabil machen“.
```

```markdown merksatz
Ein grüner Test, den das Team lesen kann, ist mehr wert als ein cleverer, den nur du verstehst.
```
