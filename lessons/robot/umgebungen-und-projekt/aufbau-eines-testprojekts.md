---
titel: Aufbau eines Testprojekts
dauer_min: 30
version: 3
fuehrt_ein: [rf-projekt]
ziele:
  - Ein Testprojekt in Ordner für Tests, Resource-Dateien und Variablen gliedern
  - Pfade zu Resource- und Variablendateien relativ zur einbindenden Datei schreiben
  - Erklären, was ins Repository gehört und was nicht
---

## Ordnung im Projekt {id=ordnung-im-projekt typ=info}

Ein Testprojekt wächst schnell. Bewährt hat sich diese Gliederung:

```text
projekt/
├── tests/          Testdateien (.robot), gern in Unterordnern pro Bereich
├── resources/      Keywords (.resource)
├── variablen/      Variablendateien (.py)
├── libraries/      eigene Python-Libraries (Block „Eigene Python-Libraries“)
└── results/        output.xml, log.html, report.html
```

- Pfade in `Resource` und `Variables` gelten **relativ zu der Datei, die einbindet**. Aus `tests/login.robot` heißt es `../resources/login.resource`, aus `resources/login.resource` heißt es `../variablen/umgebung.py`.
- Jeder Ordner mit Testdateien ist eine **Suite**. `robot tests` startet alle Tests im Ordner `tests`, `robot tests/login.robot` nur eine Datei.
- `results/` gehört nicht ins Repository. Robot Framework schreibt die Dateien bei jedem Lauf neu; mit `robot --outputdir results tests` landen sie dort.

In der App liegt `tests.robot` ganz oben, die anderen Dateien in ihren Ordnern daneben. Darum heißt es hier `resources/login.resource` ohne `../`.

```markdown hintergrund
In der Pipeline (Etappe „Lokal und im Team“) sieht der Start meist so aus: `robot --outputdir results --variablefile variablen/umgebung.py:qa tests`. Den Ordner `results/` lädt die Pipeline danach als Artefakt hoch.

Eine Datei `__init__.robot` in einem Testordner gilt für die ganze Suite dieses Ordners, etwa für ein gemeinsames Setup. Setups kennst du aus dem Block „Eigene Keywords“.
```

## Was zeigt die Konsole? {id=was-zeigt-die-konsole typ=vorhersage sprache=robot}

Neben `tests.robot` liegen `resources/login.resource` und `variablen/umgebung.py`.

```robot code
*** Settings ***
Resource     resources/login.resource
Variables    variablen/umgebung.py

*** Test Cases ***
Anmeldung
    Melde An    ${BENUTZER}
```

```robot beilage resources/login.resource
*** Keywords ***
Melde An
    [Arguments]    ${name}
    Log To Console    ${name} meldet sich an
```

```python beilage variablen/umgebung.py
BENUTZER = "qa-bot"
```

```text denkfehler
${BENUTZER} meldet sich an
---
`BENUTZER` aus der Variablendatei wird `${BENUTZER}`. Robot Framework setzt den Wert ein.
```

```text denkfehler
qa-bot
---
`Melde An` schreibt den Namen und den Text dahinter: `qa-bot meldet sich an`.
```

```text tipp
Such den Wert von `BENUTZER` in `variablen/umgebung.py` und das Keyword `Melde An` in `resources/login.resource`.
```

```text tipp
Robot Framework setzt `${BENUTZER}` ein und ruft dann das Keyword mit diesem Wert auf.
```

```markdown erklaerung
`Variables    variablen/umgebung.py` macht aus `BENUTZER = "qa-bot"` die Variable `${BENUTZER}`. `Melde An` aus der Resource-Datei schreibt `qa-bot meldet sich an`.
```

## Welcher Pfad stimmt? {id=welcher-pfad-stimmt typ=frage datei=tests/login.resource}

Die Testdatei liegt in `tests/login.robot`, die Keywords in `resources/login.resource`. Was steht in der Testdatei?

```text wahl-richtig
`Resource    ../resources/login.resource`
```

```text wahl
`Resource    resources/login.resource`
---
Der Pfad gilt relativ zur Testdatei. Von `tests/` aus geht es erst eine Ebene hoch.
```

```text wahl
`Resource    login.resource`
---
Ohne Ordner sucht Robot Framework die Datei neben der Testdatei, also in `tests/`. Dort liegt sie nicht.
```

```markdown erklaerung
`..` heißt „eine Ebene höher“. Von `tests/login.robot` aus führt `../resources/login.resource` zum Projektordner und von dort in `resources/`.
```

```robot probe
*** Settings ***
{wahl}
```

```robot beilage tests.robot
*** Settings ***
Resource    tests/login.resource

*** Test Cases ***
Probe
    Melde An
```

```robot beilage resources/login.resource
*** Keywords ***
Melde An
    Log    angemeldet
```

## Was gehört ins Repository? {id=was-gehoert-ins-repository typ=frage niveau=einstieg,basis}

Was gehört **nicht** ins Repository?

```text wahl-richtig
`results/` mit `output.xml`, `log.html` und `report.html`
```

```text wahl
`resources/` mit den Keywords
---
Resource-Dateien sind Teil der Tests. Ohne sie läuft keine Testdatei, die sie einbindet.
```

```text wahl
`variablen/umgebung.py`
---
Die Variablendatei gehört dazu, nur Passwörter nicht. Die kommen aus Umgebungsvariablen.
```

```markdown erklaerung
Ergebnisse entstehen bei jedem Lauf neu und sind für jeden Rechner anders. Sie stehen in `.gitignore`. Ins Repository gehören Tests, Resource-Dateien, Variablendateien und Libraries.
```

## Den Ordner ergänzen {id=den-ordner-ergaenzen typ=luecke sprache=robot}

Die Keywords liegen in `resources/login.resource`.

**Aufgabe:** Ersetze die Lücke durch den Ordner.

```robot start
*** Settings ***
Resource    ___/login.resource

*** Test Cases ***
Anmeldung
    Melde An    anna
```

```robot beilage resources/login.resource
*** Keywords ***
Melde An
    [Arguments]    ${name}
    Log To Console    ${name} meldet sich an
```

```text tipp
Der Ordner steht unter dem Editor vor dem Dateinamen.
```

```python check
t = test("Anmeldung")
pruefe(t is not None and t["status"] == "PASS", f"Der Test ist noch rot: {t['message'] if t else ''}")
```

```robot loesung
*** Settings ***
Resource    resources/login.resource

*** Test Cases ***
Anmeldung
    Melde An    anna
```

```robot falsch
*** Settings ***
Resource    resource/login.resource

*** Test Cases ***
Anmeldung
    Melde An    anna
```

```markdown merksatz
Liegt eine Datei in einem Ordner, gehört der Ordner in den Pfad: `resources/login.resource`.
```

## Fehler finden: die Datei liegt woanders {id=fehler-finden-datei-woanders typ=bug sprache=robot}

Der Test meldet `No keyword with name 'Melde An' found.`, und unter den Fehlern steht `Resource file 'login.resource' does not exist.`

**Aufgabe:** Mach den Test grün.

```robot start
*** Settings ***
Resource    login.resource

*** Test Cases ***
Anmeldung
    Melde An    anna
```

```robot beilage resources/login.resource
*** Keywords ***
Melde An
    [Arguments]    ${name}
    Log To Console    ${name} meldet sich an
```

```text tipp
Schau unter den Editor: In welchem Ordner liegt `login.resource`?
```

```python check
t = test("Anmeldung")
pruefe(t is not None and t["status"] == "PASS", f"Der Test ist noch rot: {t['message'] if t else ''}")
pruefe(benutzt(t, "Melde An"), "Der Test ruft weiter Melde An auf.")
```

```robot loesung
*** Settings ***
Resource    resources/login.resource

*** Test Cases ***
Anmeldung
    Melde An    anna
```

```robot falsch
*** Settings ***
Resource    ../resources/login.resource

*** Test Cases ***
Anmeldung
    Melde An    anna
```

```markdown merksatz
`Resource file … does not exist` heißt: Der Pfad stimmt nicht. Er gilt relativ zur Datei, die einbindet.
```

## Tests aus Bausteinen {id=tests-aus-bausteinen typ=schreiben sprache=robot}

Neben `tests.robot` liegen `resources/konto.resource` mit dem Keyword `Melde Kunden An` und `variablen/umgebung.py` mit `KUNDE` und `PUNKTE`.

**Aufgabe:** Binde beide Dateien ein und schreib den Test `Testkunde sieht seine Punkte`:

- Er meldet `${KUNDE}` an.
- Er prüft, dass in `id=punkte` der Text `${PUNKTE}` steht.

```robot start-einstieg
*** Settings ***
Resource     ___/konto.resource
Variables    ___/umgebung.py

*** Test Cases ***
Testkunde sieht seine Punkte
    Melde Kunden An    ${KUNDE}
    ___
```

```robot start
*** Settings ***
Resource     resources/konto.resource
Variables    variablen/umgebung.py

*** Test Cases ***
# Test „Testkunde sieht seine Punkte“
```

```robot start-sicher
*** Test Cases ***
# Einbinden und Test „Testkunde sieht seine Punkte“
```

```robot beilage resources/konto.resource
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Keywords ***
Melde Kunden An
    [Arguments]    ${name}    ${passwort}=geheim
    New Page     konto.html
    Fill Text    id=benutzer    ${name}
    Fill Text    id=passwort    ${passwort}
    Click        id=anmelden
```

```python beilage variablen/umgebung.py
KUNDE = "ben"
PUNKTE = "120 Punkte"
```

```robot beilage konto.html
<html><head><title>Shop - Konto</title></head><body>
<h1>Dein Konto</h1>
<form>
  <label for="benutzer">Benutzer</label>
  <input id="benutzer">
  <label for="passwort">Passwort</label>
  <input id="passwort" type="password">
  <button id="anmelden" type="submit">Anmelden</button>
</form>
<p id="gruss" data-erscheint-nach="id=anmelden" data-nur-wenn="benutzer=*; passwort=geheim">Hallo {benutzer}</p>
<p id="punkte" data-erscheint-nach="id=anmelden" data-nur-wenn="benutzer=*; passwort=geheim">120 Punkte</p>
<p id="fehler" data-erscheint-nach="id=anmelden" data-nur-wenn="passwort!=geheim">Passwort ist falsch</p>
</body></html>
```

```text tipp
Eine Zeile pro Datei unter `*** Settings ***`: `Resource` für Keywords, `Variables` für die Variablendatei. Die Ordner stehen vor den Dateinamen.
```

```text tipp
Der Test hat zwei Schritte. Der erste ruft das Keyword mit `${KUNDE}` auf. Der zweite liest und prüft: `Get Text`, dann der Selektor, `==` und `${PUNKTE}`, immer mit vier Leerzeichen dazwischen.
```

```python check
t = test("Testkunde sieht seine Punkte")
pruefe(t is not None, f"Es gibt noch keinen Test „Testkunde sieht seine Punkte“. Gefunden: {namen()}")
pruefe(benutzt(t, "Melde Kunden An"), "Ruf Melde Kunden An aus der Resource-Datei auf.")
pruefe(t["status"] == "PASS", f"Dein Test ist rot: {t['message']}")
pruefe("${KUNDE}" in code and "${PUNKTE}" in code, "Nimm ${KUNDE} und ${PUNKTE} aus der Variablendatei, keine festen Werte.")
pruefe(rote_auf("konto.html", {"120 Punkte": "0 Punkte"}), "Zeigt die Seite andere Punkte, wäre dein Test trotzdem grün. Prüf id=punkte mit ==.")
```

```robot loesung
*** Settings ***
Resource     resources/konto.resource
Variables    variablen/umgebung.py

*** Test Cases ***
Testkunde sieht seine Punkte
    Melde Kunden An    ${KUNDE}
    Get Text    id=punkte    ==    ${PUNKTE}
```

```robot richtig
*** Settings ***
Resource     resources/konto.resource
Variables    variablen/umgebung.py

*** Test Cases ***
Testkunde sieht seine Punkte
    Melde Kunden An    ${KUNDE}
    ${text}=    Get Text    id=punkte
    Should Be Equal    ${text}    ${PUNKTE}
```

```robot falsch
*** Settings ***
Resource     resources/konto.resource
Variables    variablen/umgebung.py

*** Test Cases ***
Testkunde sieht seine Punkte
    Melde Kunden An    ben
    Get Text    id=punkte    ==    120 Punkte
```

```robot falsch
*** Settings ***
Resource     resources/konto.resource
Variables    variablen/umgebung.py

*** Test Cases ***
Testkunde sieht seine Punkte
    Melde Kunden An    ${KUNDE}
    Get Text    id=punkte
```

```robot falsch
*** Settings ***
Resource     konto.resource
Variables    variablen/umgebung.py

*** Test Cases ***
Testkunde sieht seine Punkte
    Melde Kunden An    ${KUNDE}
    Get Text    id=punkte    ==    ${PUNKTE}
```

```markdown merksatz
Tests bestehen aus Bausteinen: Keywords aus `resources/`, Werte aus `variablen/`. Die Testdatei bindet beide ein und bleibt kurz.
```

## Herausforderung: Pfad aus dem Ordner heraus {id=herausforderung-pfad-aus-ordner typ=schreiben sprache=robot datei=resources/login.resource niveau=sicher}

Diesmal steht `resources/login.resource` im Editor. Die Resource-Datei soll die Variablendatei selbst einbinden, damit jede Testdatei sie automatisch mitbekommt.

**Aufgabe:** Schreib `resources/login.resource`: Sie bindet `variablen/umgebung.py` ein (relativ zu ihrem eigenen Ordner) und hat das Keyword `Melde Standardbenutzer An`, das `${BENUTZER} angemeldet` zurückgibt.

```robot start
# Resource-Datei: Variablendatei einbinden, Keyword „Melde Standardbenutzer An“
```

```robot beilage tests.robot
*** Settings ***
Resource    resources/login.resource

*** Test Cases ***
Standardbenutzer
    ${text}=    Melde Standardbenutzer An
    Should Be Equal    ${text}    qa-bot angemeldet
```

```python beilage variablen/umgebung.py
BENUTZER = "qa-bot"
```

```text tipp
Die Resource-Datei liegt in `resources/`. Von dort führt `../variablen/umgebung.py` zur Variablendatei.
```

```python check
t = test("Standardbenutzer")
pruefe(t is not None and t["status"] == "PASS", f"Der Test ist noch rot: {t['message'] if t else ''}")
pruefe("../variablen/umgebung.py" in code, "Binde die Variablendatei relativ zu resources/ ein: ../variablen/umgebung.py")
```

```robot loesung
*** Settings ***
Variables    ../variablen/umgebung.py

*** Keywords ***
Melde Standardbenutzer An
    RETURN    ${BENUTZER} angemeldet
```

```robot richtig
*** Settings ***
Variables    ../variablen/umgebung.py

*** Keywords ***
Melde Standardbenutzer An
    [Documentation]    Meldet den Benutzer aus der Variablendatei an.
    VAR    ${text}    ${BENUTZER} angemeldet
    RETURN    ${text}
```

```robot falsch
*** Settings ***
Variables    variablen/umgebung.py

*** Keywords ***
Melde Standardbenutzer An
    RETURN    ${BENUTZER} angemeldet
```

```markdown merksatz
Pfade gelten relativ zur Datei, in der sie stehen. Aus `resources/` heraus geht es mit `../` eine Ebene hoch.
```

## Wiederholung {typ=karten}

```robot karte
*** Test Cases ***
Pfad
    VAR    ${ordner}    resources
    Log To Console    ${ordner}/login.resource
```

```robot karte
*** Test Cases ***
Hoch
    VAR    ${pfad}    ../variablen/umgebung.py
    Log To Console    ${pfad}
```

## Einstufung: Pfad korrigieren {id=einstufung-pfad-korrigieren typ=bug sprache=robot zweck=einstufung}

**Aufgabe:** Die Variablendatei liegt in `variablen/umgebung.py`. Mach den Test grün.

```robot start
*** Settings ***
Variables    umgebung.py

*** Test Cases ***
Umgebung
    Should Be Equal    ${UMGEBUNG}    qa
```

```python beilage variablen/umgebung.py
UMGEBUNG = "qa"
```

```python check
t = test("Umgebung")
pruefe(t is not None and t["status"] == "PASS", f"Der Test ist noch rot: {t['message'] if t else ''}")
```

```robot loesung
*** Settings ***
Variables    variablen/umgebung.py

*** Test Cases ***
Umgebung
    Should Be Equal    ${UMGEBUNG}    qa
```

```robot falsch
*** Settings ***
Variables    ../variablen/umgebung.py

*** Test Cases ***
Umgebung
    Should Be Equal    ${UMGEBUNG}    qa
```
