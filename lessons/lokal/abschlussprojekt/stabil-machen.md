---
titel: "Abschlussprojekt: Stabil machen"
dauer_min: 40
version: 2
art: projekt
fuehrt_ein: []
ziele:
  - Einen Test wiederholt laufen lassen und Wackler erkennen
  - Ursachen für wackelige Tests finden: Warten, Selektoren, Testdaten, Reihenfolge
  - Den Test unsichtbar, in zufälliger Reihenfolge und auf TEST zuverlässig grün bekommen
---

## Einmal grün reicht nicht {id=einmal-gruen-reicht-nicht typ=info}

Ein Test, der manchmal rot ist, ohne dass sich etwas geändert hat, heißt **wackelig**. Er ist schlimmer als gar kein Test: Nach dem dritten Fehlalarm schaut niemand mehr hin, auch nicht beim echten Fehler. Darum lässt du deinen Test vor der Pipeline mehrmals laufen (unter Windows in PowerShell):

```windows
1..10 | ForEach-Object { robot --outputdir "ergebnisse/lauf$_" tests/06__abschluss/ }
```

```unix
for i in $(seq 1 10); do robot --outputdir ergebnisse/lauf$i tests/06__abschluss/; done
```

Typische Ursachen und was hilft:

| Ursache | Erkennst du an | Abhilfe |
|---|---|---|
| Zu frühes Prüfen | `TimeoutError` oder ein alter Wert in der Meldung | Auf einen Zustand warten, nie `Sleep` („Warten statt Schlafen“) |
| Wackeliger Selektor | `strict mode violation` oder falsches Element | Stabiles Attribut wie `data-testid` („Web-Grundlagen“) |
| Geteilte Testdaten | Rot nur nach einem bestimmten anderen Test | Eigene Daten anlegen und im Teardown entfernen („Ablauf und Organisation“) |
| Langsame Umgebung | Rot nur auf TEST oder in der Pipeline | Zeitlimit aus der Variablendatei („Umgebungen und Projektaufbau“) |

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

## Unabhängige Tests {id=unabhaengige-tests typ=aendern sprache=robot}

Diese Suite ist grün, aber nur in dieser Reihenfolge: `Bestellung stornieren` nutzt die Bestellnummer, die der erste Test mit `Set Suite Variable` ablegt. Läuft der zweite Test allein oder zuerst, ist er rot.

**Aufgabe:** Mach `Bestellung stornieren` unabhängig vom ersten Test.

1. Lass `Bestellung stornieren` seine Bestellung selbst mit `Lege Bestellung An` anlegen.
2. Lösch `Set Suite Variable` aus dem ersten Test.

```robot start
*** Test Cases ***
Bestellung anlegen
    ${nummer}=    Lege Bestellung An
    Set Suite Variable    ${BESTELLNUMMER}    ${nummer}
    Should Start With    ${nummer}    B-

Bestellung stornieren
    ${status}=    Storniere    ${BESTELLNUMMER}
    Should Be Equal    ${status}    storniert

*** Keywords ***
Lege Bestellung An
    RETURN    B-1001

Storniere
    [Arguments]    ${nummer}
    Should Start With    ${nummer}    B-
    RETURN    storniert
```

```text tipp
Wie im ersten Test: `${nummer}=    Lege Bestellung An`, dann `Storniere    ${nummer}`.
```

```text tipp
Ohne `Set Suite Variable` gibt es `${BESTELLNUMMER}` nicht mehr. Im zweiten Test steht danach nur noch `${nummer}`.
```

```python check
pruefe(namen() == ["Bestellung anlegen", "Bestellung stornieren"], f"Beide Tests sollen bleiben. Gefunden: {namen()}")
pruefe(alle_gruen(), f"Ein Test ist rot: {rote()}")
pruefe(benutzt(test("Bestellung stornieren"), "Lege Bestellung An"), "Bestellung stornieren soll seine Bestellung selbst mit Lege Bestellung An anlegen.")
pruefe(not steht_im_code("Set Suite Variable"), "Set Suite Variable macht die Tests voneinander abhängig. Lösch es.")
pruefe(not ungeprueft(), f"Diese Tests prüfen nichts mehr: {ungeprueft()}. Lass die Prüfungen stehen.")
```

```robot loesung
*** Test Cases ***
Bestellung anlegen
    ${nummer}=    Lege Bestellung An
    Should Start With    ${nummer}    B-

Bestellung stornieren
    ${nummer}=    Lege Bestellung An
    ${status}=    Storniere    ${nummer}
    Should Be Equal    ${status}    storniert

*** Keywords ***
Lege Bestellung An
    RETURN    B-1001

Storniere
    [Arguments]    ${nummer}
    Should Start With    ${nummer}    B-
    RETURN    storniert
```

```robot falsch
*** Test Cases ***
Bestellung anlegen
    ${nummer}=    Lege Bestellung An
    Set Suite Variable    ${BESTELLNUMMER}    ${nummer}
    Should Start With    ${nummer}    B-

Bestellung stornieren
    ${nummer}=    Lege Bestellung An
    ${status}=    Storniere    ${nummer}
    Should Be Equal    ${status}    storniert

*** Keywords ***
Lege Bestellung An
    RETURN    B-1001

Storniere
    [Arguments]    ${nummer}
    Should Start With    ${nummer}    B-
    RETURN    storniert
```

```robot falsch
*** Test Cases ***
Bestellung anlegen
    ${nummer}=    Lege Bestellung An
    Should Start With    ${nummer}    B-

Bestellung stornieren
    ${status}=    Storniere    ${BESTELLNUMMER}
    Should Be Equal    ${status}    storniert

*** Keywords ***
Lege Bestellung An
    RETURN    B-1001

Storniere
    [Arguments]    ${nummer}
    Should Start With    ${nummer}    B-
    RETURN    storniert
```

```markdown merksatz
Jeder Test legt seine Daten selbst an. Dann ist er in jeder Reihenfolge grün, auch allein.
```

## Zehn Läufe {id=zehn-laeufe typ=lokal}

Prüf, wie stabil dein Test ist:

1. Lass deinen Test zehnmal laufen, mit der Schleife aus der Erklärung und `--variablefile variablen/umgebungen.py:dev`.
2. Öffne den Report jedes Laufs und notier pro Test: zehnmal grün heißt `stabil`, mal grün und mal rot `wackelig`, immer rot `kaputt`.
3. Ist ein Lauf rot, öffne dessen Log und Screenshot und such die Ursache in der Tabelle oben.

```markdown selbstcheck
- Es gibt zehn Ordner `ergebnisse/lauf1` bis `ergebnisse/lauf10`
- Du hast für jeden Test notiert: `stabil`, `wackelig` oder `kaputt`
- Für jeden roten Lauf kennst du die Ursache
```

```text tipp
Schneller als zehn Reports: `rebot --outputdir ergebnisse/gesamt ergebnisse/lauf*/output.xml` fasst alle Läufe in einem Report zusammen.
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
