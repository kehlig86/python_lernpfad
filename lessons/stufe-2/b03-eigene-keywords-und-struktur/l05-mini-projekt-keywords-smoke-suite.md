---
id: s2-b03-l05
titel: "Mini-Projekt: Keywords für die Smoke-Suite"
art: projekt
stufe: 2
block: 3
block_titel: Eigene Keywords und Struktur
nummer: 5
dauer_min: 40
version: 1
fuehrt_ein: []
braucht: [print, strings, kommentare, variablen, zahlen, rechnen, bool, type, typumwandlung, objekte, methoden, f-strings, listen, index, len, in, listen-aendern, slicing, dict, get, tupel, sets, verschachtelt, vergleiche, bool-logik, if, einrueckung, for, range, while, schleifen-steuerung, zaehlmuster, assert, comprehensions, funktionen, return, parameter, scope, module, eigene-module, rf-testfall, rf-libraries, rf-ausfuehren, rf-log, rf-variablen, rf-listen-dicts, rf-gueltigkeit, rf-umgebungen, rf-keywords, rf-argumente, rf-resources, rf-projekt]
ziele:
  - Eine Suite mit eigener Resource-Datei lesen und ihre Ausgabe vorhersagen
  - Einen Fehler in einem fremden Keyword finden
  - Doppelte Schritte durch ein Keyword ersetzen und ein neues Keyword ergänzen
---

## Die Suite mit Keywords {id=die-suite-mit-keywords typ=info niveau=einstieg}

Die Smoke-Suite aus dem Block „Erste Tests“ hat ein Kollege umgebaut: Die Prüfungen stecken jetzt in Keywords in `smoke.resource`, die Tests in `tests.robot` lesen sich wie eine Checkliste. Alles aus diesem Block steckt drin: eigene Keywords mit `[Documentation]`, `[Arguments]` und `RETURN`, Variablen und Libraries in der Resource-Datei.

Lies zuerst die Tests, dann die Keywords. Frag dich bei jedem Aufruf: Welche Werte gehen hinein, was kommt heraus?

## Was zeigt die Konsole? {id=was-zeigt-die-konsole typ=vorhersage sprache=robot}

Alle Tests sind grün. Was schreibt die Suite in die Konsole?

```robot code
*** Settings ***
Resource    smoke.resource

*** Test Cases ***
Startseite erreichbar
    Startseite Sollte Erreichbar Sein

Anmeldung Admin
    ${rolle}=    Rolle Von    admin
    Should Be Equal    ${rolle}    ADMIN
    Log To Console    ${rolle} ok

Umgebungen vollständig
    Umgebung Sollte Bekannt Sein    QA
    Umgebung Sollte Bekannt Sein    PROD
```

```robot beilage smoke.resource
*** Settings ***
Library    Collections
Library    String

*** Variables ***
${TITEL}         Stage Client - Anmeldung
@{UMGEBUNGEN}    INT    QA    PROD

*** Keywords ***
Startseite Sollte Erreichbar Sein
    [Documentation]    Prüft den Titel der Startseite.
    Should Contain    ${TITEL}    Anmeldung
    Log To Console    Startseite ok

Rolle Von
    [Documentation]    Gibt die Rolle in Großbuchstaben zurück.
    [Arguments]    ${benutzer}
    ${rolle}=    Convert To Upper Case    ${benutzer}
    RETURN    ${rolle}

Umgebung Sollte Bekannt Sein
    [Documentation]    Prüft, dass es die Umgebung gibt.
    [Arguments]    ${umgebung}
    List Should Contain Value    ${UMGEBUNGEN}    ${umgebung}
    Log To Console    ${umgebung} bekannt
```

```text denkfehler
Startseite ok
admin ok
QA bekannt
PROD bekannt
---
`Rolle Von` gibt die Rolle in Großbuchstaben zurück: `ADMIN`.
```

```text denkfehler
Startseite ok
ADMIN ok
QA bekannt
---
`Umgebung Sollte Bekannt Sein` läuft zweimal, einmal für `QA` und einmal für `PROD`.
```

```markdown erklaerung
`Startseite Sollte Erreichbar Sein` schreibt `Startseite ok`. `Rolle Von    admin` liefert `ADMIN`, der Test schreibt `ADMIN ok`. Das Prüf-Keyword für Umgebungen läuft zweimal und schreibt `QA bekannt` und `PROD bekannt`.
```

## Was kommt zurück? {id=was-kommt-zurueck typ=frage niveau=einstieg,basis}

Was liefert `Umgebung Sollte Bekannt Sein    QA`, wenn man den Rückgabewert speichert?

```text wahl-richtig
`None`, das Keyword hat kein `RETURN`.
```

```text wahl
`QA`
---
Das Keyword schreibt `QA bekannt` in die Konsole, gibt aber nichts zurück.
```

```text wahl
`True`, weil die Prüfung klappt.
---
Prüf-Keywords scheitern oder laufen durch. Einen Wert geben sie nur mit `RETURN` zurück.
```

```markdown erklaerung
Nur `Rolle Von` hat ein `RETURN`. Prüf-Keywords wie `Umgebung Sollte Bekannt Sein` prüfen und schreiben, geben aber nichts zurück.
```

## Fehler im Keyword {id=fehler-im-keyword typ=bug sprache=robot datei=smoke.resource}

Nach einer Änderung meldet `Anmeldung Admin`: `None != ADMIN`.

**Aufgabe:** Finde den Fehler in `smoke.resource`. Die Tests bleiben.

```robot start
*** Settings ***
Library    Collections
Library    String

*** Variables ***
${TITEL}         Stage Client - Anmeldung
@{UMGEBUNGEN}    INT    QA    PROD

*** Keywords ***
Startseite Sollte Erreichbar Sein
    [Documentation]    Prüft den Titel der Startseite.
    Should Contain    ${TITEL}    Anmeldung
    Log To Console    Startseite ok

Rolle Von
    [Documentation]    Gibt die Rolle in Großbuchstaben zurück.
    [Arguments]    ${benutzer}
    ${rolle}=    Convert To Upper Case    ${benutzer}
    Log    ${rolle}

Umgebung Sollte Bekannt Sein
    [Documentation]    Prüft, dass es die Umgebung gibt.
    [Arguments]    ${umgebung}
    List Should Contain Value    ${UMGEBUNGEN}    ${umgebung}
    Log To Console    ${umgebung} bekannt
```

```robot beilage tests.robot
*** Settings ***
Resource    smoke.resource

*** Test Cases ***
Startseite erreichbar
    Startseite Sollte Erreichbar Sein

Anmeldung Admin
    ${rolle}=    Rolle Von    admin
    Should Be Equal    ${rolle}    ADMIN
    Log To Console    ${rolle} ok

Umgebungen vollständig
    Umgebung Sollte Bekannt Sein    QA
    Umgebung Sollte Bekannt Sein    PROD
```

```text tipp
`None` kommt aus einem Keyword ohne Rückgabe. Welches Keyword soll im Test etwas zurückgeben?
```

```python check
pruefe(len(tests) == 3 and all(t["status"] == "PASS" for t in tests), f"Alle drei Tests sollen grün sein: {[(t['name'], t['message']) for t in tests if t['status'] != 'PASS']}")
pruefe(not ungeprueft(), f"Diese Tests prüfen nichts mehr: {ungeprueft()}. Lass die Prüfungen stehen (Should …, Get … mit ==, Wait For …).")
```

```robot loesung
*** Settings ***
Library    Collections
Library    String

*** Variables ***
${TITEL}         Stage Client - Anmeldung
@{UMGEBUNGEN}    INT    QA    PROD

*** Keywords ***
Startseite Sollte Erreichbar Sein
    [Documentation]    Prüft den Titel der Startseite.
    Should Contain    ${TITEL}    Anmeldung
    Log To Console    Startseite ok

Rolle Von
    [Documentation]    Gibt die Rolle in Großbuchstaben zurück.
    [Arguments]    ${benutzer}
    ${rolle}=    Convert To Upper Case    ${benutzer}
    RETURN    ${rolle}

Umgebung Sollte Bekannt Sein
    [Documentation]    Prüft, dass es die Umgebung gibt.
    [Arguments]    ${umgebung}
    List Should Contain Value    ${UMGEBUNGEN}    ${umgebung}
    Log To Console    ${umgebung} bekannt
```

```robot falsch
*** Settings ***
Library    Collections
Library    String

*** Variables ***
${TITEL}         Stage Client - Anmeldung
@{UMGEBUNGEN}    INT    QA    PROD

*** Keywords ***
Startseite Sollte Erreichbar Sein
    [Documentation]    Prüft den Titel der Startseite.
    Should Contain    ${TITEL}    Anmeldung
    Log To Console    Startseite ok

Rolle Von
    [Documentation]    Gibt die Rolle in Großbuchstaben zurück.
    [Arguments]    ${benutzer}
    ${rolle}=    Convert To Upper Case    ${benutzer}
    RETURN    ${benutzer}

Umgebung Sollte Bekannt Sein
    [Documentation]    Prüft, dass es die Umgebung gibt.
    [Arguments]    ${umgebung}
    List Should Contain Value    ${UMGEBUNGEN}    ${umgebung}
    Log To Console    ${umgebung} bekannt
```

```markdown merksatz
`None` als Wert heißt fast immer: Dem Keyword fehlt `RETURN`. Im Log steht der Rückgabewert jedes Schritts.
```

## Doppelte Schritte ersetzen {id=doppelte-schritte-ersetzen typ=aendern sprache=robot}

Im Test `Umgebungen vollständig` stehen die Schritte doppelt, obwohl es dafür ein Keyword gibt.

**Aufgabe:** Ersetze die vier Schritte durch zwei Aufrufe von `Umgebung Sollte Bekannt Sein`.

```robot start
*** Settings ***
Library     Collections
Resource    smoke.resource

*** Test Cases ***
Startseite erreichbar
    Startseite Sollte Erreichbar Sein

Anmeldung Admin
    ${rolle}=    Rolle Von    admin
    Should Be Equal    ${rolle}    ADMIN
    Log To Console    ${rolle} ok

Umgebungen vollständig
    List Should Contain Value    ${UMGEBUNGEN}    QA
    Log To Console    QA bekannt
    List Should Contain Value    ${UMGEBUNGEN}    PROD
    Log To Console    PROD bekannt
```

```robot beilage smoke.resource
*** Settings ***
Library    Collections
Library    String

*** Variables ***
${TITEL}         Stage Client - Anmeldung
@{UMGEBUNGEN}    INT    QA    PROD

*** Keywords ***
Startseite Sollte Erreichbar Sein
    [Documentation]    Prüft den Titel der Startseite.
    Should Contain    ${TITEL}    Anmeldung
    Log To Console    Startseite ok

Rolle Von
    [Documentation]    Gibt die Rolle in Großbuchstaben zurück.
    [Arguments]    ${benutzer}
    ${rolle}=    Convert To Upper Case    ${benutzer}
    RETURN    ${rolle}

Umgebung Sollte Bekannt Sein
    [Documentation]    Prüft, dass es die Umgebung gibt.
    [Arguments]    ${umgebung}
    List Should Contain Value    ${UMGEBUNGEN}    ${umgebung}
    Log To Console    ${umgebung} bekannt
```

```text tipp
`Umgebung Sollte Bekannt Sein    QA` macht dasselbe wie die zwei Zeilen für `QA`.
```

```python check
t = test("Umgebungen vollständig")
pruefe(all(x["status"] == "PASS" for x in tests), "Alle Tests sollen grün bleiben.")
teil = code.split("Umgebungen vollständig")[1]
pruefe(teil.count("Umgebung Sollte Bekannt Sein") == 2, "Rufe Umgebung Sollte Bekannt Sein zweimal auf, für QA und PROD.")
pruefe("List Should Contain Value" not in teil, "Die doppelten Schritte mit List Should Contain Value sollen weg.")
pruefe(not ungeprueft(), f"Diese Tests prüfen nichts mehr: {ungeprueft()}. Lass die Prüfungen stehen (Should …, Get … mit ==, Wait For …).")
```

```robot loesung
*** Settings ***
Library     Collections
Resource    smoke.resource

*** Test Cases ***
Startseite erreichbar
    Startseite Sollte Erreichbar Sein

Anmeldung Admin
    ${rolle}=    Rolle Von    admin
    Should Be Equal    ${rolle}    ADMIN
    Log To Console    ${rolle} ok

Umgebungen vollständig
    Umgebung Sollte Bekannt Sein    QA
    Umgebung Sollte Bekannt Sein    PROD
```

```robot falsch
*** Settings ***
Library     Collections
Resource    smoke.resource

*** Test Cases ***
Startseite erreichbar
    Startseite Sollte Erreichbar Sein

Anmeldung Admin
    ${rolle}=    Rolle Von    admin
    Should Be Equal    ${rolle}    ADMIN
    Log To Console    ${rolle} ok

Umgebungen vollständig
    Umgebung Sollte Bekannt Sein    QA
    List Should Contain Value    ${UMGEBUNGEN}    PROD
    Log To Console    PROD bekannt
```

```markdown merksatz
Gibt es für Schritte schon ein Keyword, ruf es auf statt sie zu kopieren. Ändert sich die Prüfung, ändert sie sich überall.
```

## Ein neues Prüf-Keyword {id=ein-neues-pruef-keyword typ=schreiben sprache=robot datei=smoke.resource}

Der neue Test `Version prüfen` in `tests.robot` ruft `Version Sollte Beginnen Mit    8.0.1    8.` auf. Das Keyword fehlt noch.

**Aufgabe:** Ergänze in `smoke.resource` das Keyword `Version Sollte Beginnen Mit` mit `[Documentation]` und den Argumenten `${version}` und `${anfang}`. Es prüft mit `Should Start With` und schreibt `Version <version>` in die Konsole.

```robot start-einstieg
*** Settings ***
Library    Collections
Library    String

*** Variables ***
${TITEL}         Stage Client - Anmeldung
@{UMGEBUNGEN}    INT    QA    PROD

*** Keywords ***
Startseite Sollte Erreichbar Sein
    [Documentation]    Prüft den Titel der Startseite.
    Should Contain    ${TITEL}    Anmeldung
    Log To Console    Startseite ok

Rolle Von
    [Documentation]    Gibt die Rolle in Großbuchstaben zurück.
    [Arguments]    ${benutzer}
    ${rolle}=    Convert To Upper Case    ${benutzer}
    RETURN    ${rolle}

Umgebung Sollte Bekannt Sein
    [Documentation]    Prüft, dass es die Umgebung gibt.
    [Arguments]    ${umgebung}
    List Should Contain Value    ${UMGEBUNGEN}    ${umgebung}
    Log To Console    ${umgebung} bekannt

Version Sollte Beginnen Mit
    [Documentation]    Prüft den Anfang der Versionsnummer.
    [Arguments]    ${version}    ___
    Should Start With    ${version}    ___
    Log To Console    Version ${version}
```

```robot start
*** Settings ***
Library    Collections
Library    String

*** Variables ***
${TITEL}         Stage Client - Anmeldung
@{UMGEBUNGEN}    INT    QA    PROD

*** Keywords ***
Startseite Sollte Erreichbar Sein
    [Documentation]    Prüft den Titel der Startseite.
    Should Contain    ${TITEL}    Anmeldung
    Log To Console    Startseite ok

Rolle Von
    [Documentation]    Gibt die Rolle in Großbuchstaben zurück.
    [Arguments]    ${benutzer}
    ${rolle}=    Convert To Upper Case    ${benutzer}
    RETURN    ${rolle}

Umgebung Sollte Bekannt Sein
    [Documentation]    Prüft, dass es die Umgebung gibt.
    [Arguments]    ${umgebung}
    List Should Contain Value    ${UMGEBUNGEN}    ${umgebung}
    Log To Console    ${umgebung} bekannt

# Keyword „Version Sollte Beginnen Mit“ mit zwei Argumenten
```

```robot start-sicher
*** Settings ***
Library    Collections
Library    String

*** Variables ***
${TITEL}         Stage Client - Anmeldung
@{UMGEBUNGEN}    INT    QA    PROD

*** Keywords ***
Startseite Sollte Erreichbar Sein
    [Documentation]    Prüft den Titel der Startseite.
    Should Contain    ${TITEL}    Anmeldung
    Log To Console    Startseite ok

Rolle Von
    [Documentation]    Gibt die Rolle in Großbuchstaben zurück.
    [Arguments]    ${benutzer}
    ${rolle}=    Convert To Upper Case    ${benutzer}
    RETURN    ${rolle}
```

```robot beilage tests.robot
*** Settings ***
Resource    smoke.resource

*** Test Cases ***
Startseite erreichbar
    Startseite Sollte Erreichbar Sein

Anmeldung Admin
    ${rolle}=    Rolle Von    admin
    Should Be Equal    ${rolle}    ADMIN
    Log To Console    ${rolle} ok

Umgebungen vollständig
    Umgebung Sollte Bekannt Sein    QA
    Umgebung Sollte Bekannt Sein    PROD

Version prüfen
    Version Sollte Beginnen Mit    8.0.1    8.
```

```text tipp
`[Arguments]    ${version}    ${anfang}` legt beide Argumente fest, `Should Start With    ${version}    ${anfang}` prüft.
```

```text tipp
Das neue Keyword steht unter den anderen im Abschnitt `*** Keywords ***`.
```

```python check
t = test("Version prüfen")
pruefe(t is not None and t["status"] == "PASS", f"„Version prüfen“ ist rot: {t['message'] if t else ''}")
pruefe(all(x["status"] == "PASS" for x in tests), f"Alle Tests sollen grün sein: {[x['name'] for x in tests if x['status'] != 'PASS']}")
pruefe(benutzt(t, "Should Start With"), "Das Keyword prüft mit Should Start With.")
pruefe("Version 8.0.1" in ausgabe, "Das Keyword schreibt „Version 8.0.1“ in die Konsole.")
teil = code.split("Version Sollte Beginnen Mit")[1]
pruefe("[Documentation]" in teil, "Das neue Keyword bekommt eine [Documentation].")
```

```robot loesung
*** Settings ***
Library    Collections
Library    String

*** Variables ***
${TITEL}         Stage Client - Anmeldung
@{UMGEBUNGEN}    INT    QA    PROD

*** Keywords ***
Startseite Sollte Erreichbar Sein
    [Documentation]    Prüft den Titel der Startseite.
    Should Contain    ${TITEL}    Anmeldung
    Log To Console    Startseite ok

Rolle Von
    [Documentation]    Gibt die Rolle in Großbuchstaben zurück.
    [Arguments]    ${benutzer}
    ${rolle}=    Convert To Upper Case    ${benutzer}
    RETURN    ${rolle}

Umgebung Sollte Bekannt Sein
    [Documentation]    Prüft, dass es die Umgebung gibt.
    [Arguments]    ${umgebung}
    List Should Contain Value    ${UMGEBUNGEN}    ${umgebung}
    Log To Console    ${umgebung} bekannt

Version Sollte Beginnen Mit
    [Documentation]    Prüft den Anfang der Versionsnummer.
    [Arguments]    ${version}    ${anfang}
    Should Start With    ${version}    ${anfang}
    Log To Console    Version ${version}
```

```robot richtig
*** Settings ***
Library    Collections
Library    String

*** Variables ***
${TITEL}         Stage Client - Anmeldung
@{UMGEBUNGEN}    INT    QA    PROD

*** Keywords ***
Startseite Sollte Erreichbar Sein
    [Documentation]    Prüft den Titel der Startseite.
    Should Contain    ${TITEL}    Anmeldung
    Log To Console    Startseite ok

Rolle Von
    [Documentation]    Gibt die Rolle in Großbuchstaben zurück.
    [Arguments]    ${benutzer}
    ${rolle}=    Convert To Upper Case    ${benutzer}
    RETURN    ${rolle}

Umgebung Sollte Bekannt Sein
    [Documentation]    Prüft, dass es die Umgebung gibt.
    [Arguments]    ${umgebung}
    List Should Contain Value    ${UMGEBUNGEN}    ${umgebung}
    Log To Console    ${umgebung} bekannt

Version Sollte Beginnen Mit
    [Documentation]    Prüft den Anfang der Versionsnummer.
    [Arguments]    ${version}    ${anfang}
    Log To Console    Version ${version}
    Should Start With    ${version}    ${anfang}
```

```robot falsch
*** Settings ***
Library    Collections
Library    String

*** Variables ***
${TITEL}         Stage Client - Anmeldung
@{UMGEBUNGEN}    INT    QA    PROD

*** Keywords ***
Startseite Sollte Erreichbar Sein
    [Documentation]    Prüft den Titel der Startseite.
    Should Contain    ${TITEL}    Anmeldung
    Log To Console    Startseite ok

Rolle Von
    [Documentation]    Gibt die Rolle in Großbuchstaben zurück.
    [Arguments]    ${benutzer}
    ${rolle}=    Convert To Upper Case    ${benutzer}
    RETURN    ${rolle}

Umgebung Sollte Bekannt Sein
    [Documentation]    Prüft, dass es die Umgebung gibt.
    [Arguments]    ${umgebung}
    List Should Contain Value    ${UMGEBUNGEN}    ${umgebung}
    Log To Console    ${umgebung} bekannt

Version Sollte Beginnen Mit
    [Documentation]    Prüft den Anfang der Versionsnummer.
    [Arguments]    ${version}    ${anfang}
    Should Start With    ${version}    7.
    Log To Console    Version ${version}
```

```robot falsch
*** Settings ***
Library    Collections
Library    String

*** Variables ***
${TITEL}         Stage Client - Anmeldung
@{UMGEBUNGEN}    INT    QA    PROD

*** Keywords ***
Startseite Sollte Erreichbar Sein
    [Documentation]    Prüft den Titel der Startseite.
    Should Contain    ${TITEL}    Anmeldung
    Log To Console    Startseite ok

Rolle Von
    [Documentation]    Gibt die Rolle in Großbuchstaben zurück.
    [Arguments]    ${benutzer}
    ${rolle}=    Convert To Upper Case    ${benutzer}
    RETURN    ${rolle}

Umgebung Sollte Bekannt Sein
    [Documentation]    Prüft, dass es die Umgebung gibt.
    [Arguments]    ${umgebung}
    List Should Contain Value    ${UMGEBUNGEN}    ${umgebung}
    Log To Console    ${umgebung} bekannt

Version Sollte Beginnen Mit
    [Arguments]    ${version}    ${anfang}
    Should Start With    ${version}    ${anfang}
    Log To Console    Version ${version}
```

```markdown merksatz
Neue Prüfungen kommen als Keyword in die Resource-Datei. Die Tests rufen sie mit fachlichem Namen auf.
```

## Herausforderung: ein Test aus Bausteinen {id=herausforderung-test-aus-bausteinen typ=schreiben sprache=robot niveau=sicher}

**Aufgabe:** Ergänze in `tests.robot` den Test `Gast angemeldet`: Er holt mit `Rolle Von` die Rolle von `gast`, prüft, dass sie `GAST` ist, und prüft mit `Umgebung Sollte Bekannt Sein`, dass es `INT` gibt. Nutze nur Keywords aus `smoke.resource` und `Should Be Equal`.

```robot start
*** Settings ***
Resource    smoke.resource

*** Test Cases ***
Startseite erreichbar
    Startseite Sollte Erreichbar Sein

Anmeldung Admin
    ${rolle}=    Rolle Von    admin
    Should Be Equal    ${rolle}    ADMIN
    Log To Console    ${rolle} ok

Umgebungen vollständig
    Umgebung Sollte Bekannt Sein    QA
    Umgebung Sollte Bekannt Sein    PROD
```

```robot beilage smoke.resource
*** Settings ***
Library    Collections
Library    String

*** Variables ***
${TITEL}         Stage Client - Anmeldung
@{UMGEBUNGEN}    INT    QA    PROD

*** Keywords ***
Startseite Sollte Erreichbar Sein
    [Documentation]    Prüft den Titel der Startseite.
    Should Contain    ${TITEL}    Anmeldung
    Log To Console    Startseite ok

Rolle Von
    [Documentation]    Gibt die Rolle in Großbuchstaben zurück.
    [Arguments]    ${benutzer}
    ${rolle}=    Convert To Upper Case    ${benutzer}
    RETURN    ${rolle}

Umgebung Sollte Bekannt Sein
    [Documentation]    Prüft, dass es die Umgebung gibt.
    [Arguments]    ${umgebung}
    List Should Contain Value    ${UMGEBUNGEN}    ${umgebung}
    Log To Console    ${umgebung} bekannt
```

```text tipp
Die Rolle speicherst du wie in `Anmeldung Admin`: `${rolle}=    Rolle Von    gast`.
```

```python check
t = test("Gast angemeldet")
pruefe(t is not None, f"Es gibt noch keinen Test „Gast angemeldet“. Gefunden: {[x['name'] for x in tests]}")
pruefe(benutzt(t, "Rolle Von") and benutzt(t, "Umgebung Sollte Bekannt Sein"), "Nutze Rolle Von und Umgebung Sollte Bekannt Sein.")
pruefe(t["status"] == "PASS", f"Dein Test ist rot: {t['message']}")
pruefe("INT bekannt" in ausgabe, "Prüfe die Umgebung INT.")
pruefe(not ungeprueft(), f"Diese Tests prüfen nichts mehr: {ungeprueft()}. Lass die Prüfungen stehen (Should …, Get … mit ==, Wait For …).")
```

```robot loesung
*** Settings ***
Resource    smoke.resource

*** Test Cases ***
Startseite erreichbar
    Startseite Sollte Erreichbar Sein

Anmeldung Admin
    ${rolle}=    Rolle Von    admin
    Should Be Equal    ${rolle}    ADMIN
    Log To Console    ${rolle} ok

Umgebungen vollständig
    Umgebung Sollte Bekannt Sein    QA
    Umgebung Sollte Bekannt Sein    PROD

Gast angemeldet
    ${rolle}=    Rolle Von    gast
    Should Be Equal    ${rolle}    GAST
    Umgebung Sollte Bekannt Sein    INT
```

```robot richtig
*** Settings ***
Resource    smoke.resource

*** Test Cases ***
Startseite erreichbar
    Startseite Sollte Erreichbar Sein

Anmeldung Admin
    ${rolle}=    Rolle Von    admin
    Should Be Equal    ${rolle}    ADMIN
    Log To Console    ${rolle} ok

Umgebungen vollständig
    Umgebung Sollte Bekannt Sein    QA
    Umgebung Sollte Bekannt Sein    PROD

Gast angemeldet
    Umgebung Sollte Bekannt Sein    INT
    ${r}    Rolle Von    gast
    Should Be Equal    ${r}    GAST
```

```robot falsch
*** Settings ***
Resource    smoke.resource

*** Test Cases ***
Startseite erreichbar
    Startseite Sollte Erreichbar Sein

Anmeldung Admin
    ${rolle}=    Rolle Von    admin
    Should Be Equal    ${rolle}    ADMIN
    Log To Console    ${rolle} ok

Umgebungen vollständig
    Umgebung Sollte Bekannt Sein    QA
    Umgebung Sollte Bekannt Sein    PROD

Gast angemeldet
    ${rolle}=    Rolle Von    gast
    Should Be Equal    ${rolle}    gast
    Umgebung Sollte Bekannt Sein    INT
```

```markdown merksatz
Ein guter Test besteht fast nur aus fachlichen Keywords. Wer ihn liest, sieht sofort, was geprüft wird.
```

## Wiederholung {typ=karten}

```robot karte
*** Test Cases ***
T
    ${r}=    Groß    qa
    Log To Console    ${r}

*** Keywords ***
Groß
    [Arguments]    ${text}
    ${neu}=    Evaluate    "${text}".upper()
    RETURN    ${neu}
```

```robot karte
*** Test Cases ***
T
    Prüfe    1
    Prüfe    2

*** Keywords ***
Prüfe
    [Arguments]    ${n}
    Log To Console    Prüfung ${n}
```
