---
titel: Fehler beschreiben – vom roten Test zur Meldung
dauer_min: 30
version: 1
fuehrt_ein: [rf-fehlerbericht]
ziele:
  - Einen gefundenen Fehler so beschreiben, dass jemand anderes ihn nachstellen kann
  - Aus einem roten Log die Teile für die Beschreibung holen
  - Einen Test die Umgebung und die Version ins Log schreiben lassen
---

## Wer liest deine Meldung? {id=wer-liest-deine-meldung typ=info niveau=einstieg}

Ein roter Test ist erst der Anfang. Den Fehler beheben meist andere: die Entwicklung, ein Kollege, manchmal du selbst in drei Wochen. Wer die Meldung liest, war beim Lauf nicht dabei. Er kennt weder deinen Rechner noch die Daten noch den Moment, in dem es schiefging.

Eine gute Fehlerbeschreibung beantwortet darum fünf Fragen, bevor jemand sie stellen muss. Wo du sie aufschreibst, ist egal: Ticket-System, Chat, E-Mail oder Testmanagement. Die Gliederung bleibt dieselbe.

## Fünf Teile einer Fehlerbeschreibung {id=fuenf-teile typ=info}

| Teil | Frage | Beispiel |
| --- | --- | --- |
| **Titel** | Was ist kaputt, kurz und eindeutig? | Gutschein ändert die Summe nicht |
| **Schritte zum Nachstellen** | Was muss ich tun, um es selbst zu sehen? | 1. Als anna anmelden 2. Buch in den Warenkorb 3. Gutschein SOMMER10 einlösen |
| **Erwartet gegen tatsächlich** | Was sollte passieren, was passiert? | erwartet: Summe 10,80 EUR, tatsächlich: 12,00 EUR |
| **Umgebung und Version** | Wo und mit welchem Stand? | QA, Shop 2.3.1, Chrome 131 |
| **Anhang** | Welcher Beleg gehört dazu? | Logzeile `12,00 EUR != 10,80 EUR`, Log als Datei, Screenshot |

Vieles davon liefert dir der rote Test schon. Die Meldung `12,00 EUR != 10,80 EUR` ist „tatsächlich gegen erwartet“: links steht, was auf der Seite war, rechts, was der Test wollte. Die Schritte zum Nachstellen sind die Schritte des Tests, in Alltagssprache. Umgebung und Version schreibt ein guter Test selbst ins Log.

```markdown hintergrund
Ein Titel wie „Test kaputt“ oder „Fehler im Shop“ hilft niemandem. Ein guter Titel nennt **was** und **wo**, ohne Ursache zu raten: „Gutschein ändert die Summe nicht“ statt „Rabattberechnung falsch programmiert“.

Lässt sich der Fehler nicht immer nachstellen, gehört das in die Beschreibung: „tritt bei 3 von 10 Läufen auf“. Sonst sucht jemand stundenlang nach einem Fehler, den er nie sieht.
```

## Welche Beschreibung schickst du? {id=welche-beschreibung typ=frage}

Der Test `Gutschein einlösen` ist auf QA rot. Welche Beschreibung hilft der Entwicklung am meisten?

```text wahl-richtig
Gutschein ändert die Summe nicht. Schritte: als anna anmelden, Buch in den Warenkorb, Gutschein SOMMER10 einlösen. Erwartet 10,80 EUR, tatsächlich 12,00 EUR. QA, Shop 2.3.1. Log angehängt.
```

```text wahl
Der Gutschein-Test ist rot, bitte mal anschauen.
---
Hier fehlt alles: Was ist kaputt, wie stellt man es nach, wo lief der Test? Die Entwicklung muss erst nachfragen.
```

```text wahl
Die Rabattberechnung im Warenkorb ist falsch programmiert, der Prozentwert wird wohl nicht abgezogen.
---
Das ist eine Vermutung über die Ursache, keine Beschreibung. Es fehlen Schritte, erwartet gegen tatsächlich und die Umgebung.
```

```markdown erklaerung
Die erste Beschreibung beantwortet alle fünf Fragen: Titel, Schritte, erwartet gegen tatsächlich, Umgebung mit Version und ein Beleg. Damit kann jemand den Fehler nachstellen, ohne dich zu fragen.
```

## Was fehlt hier? {id=was-fehlt-hier typ=frage niveau=einstieg,basis}

„Anmelden scheitert. Schritte: Anmeldeseite öffnen, anna und geheim eintragen, Anmelden klicken. Erwartet: Willkommen im Shop. Tatsächlich: Benutzer unbekannt. Logzeile angehängt.“

Welcher der fünf Teile fehlt?

```text wahl-richtig
Umgebung und Version
```

```text wahl
Erwartet gegen tatsächlich
---
Steht da: erwartet „Willkommen im Shop“, tatsächlich „Benutzer unbekannt“.
```

```text wahl
Schritte zum Nachstellen
---
Die drei Schritte stehen da und lassen sich nachmachen.
```

```markdown erklaerung
Auf DEV gibt es anna vielleicht gar nicht, auf QA schon. Ohne Umgebung und Version sucht die Entwicklung im falschen System.
```

## Welche Zeile gehört in den Anhang? {id=welche-zeile-anhang typ=frage}

Ein Ausschnitt aus dem Log des roten Tests:

```ausgabe
INFO  Umgebung: QA, Shop 2.3.1
INFO  ${summe} = 12,00 EUR
FAIL  12,00 EUR != 10,80 EUR
INFO  Teardown: Browser geschlossen
```

Welche Zeile kopierst du als Beleg in die Beschreibung, wenn du nur eine nehmen kannst?

```text wahl-richtig
`FAIL  12,00 EUR != 10,80 EUR`
```

```text wahl
`INFO  Teardown: Browser geschlossen`
---
Das passiert nach jedem Test, rot oder grün. Es sagt nichts über den Fehler.
```

```text wahl
`INFO  ${summe} = 12,00 EUR`
---
Die Zeile zeigt nur den tatsächlichen Wert. Die FAIL-Zeile zeigt tatsächlich **und** erwartet.
```

```markdown erklaerung
Die FAIL-Zeile ist der Kern des Belegs: tatsächlich gegen erwartet in einer Zeile. Das ganze Log hängst du zusätzlich als Datei an, wenn das Werkzeug es erlaubt.
```

## Umgebung und Version ins Log {id=umgebung-und-version-ins-log typ=aendern sprache=robot}

Der Test prüft den Gutschein. Für eine Fehlerbeschreibung fehlen im Log aber Umgebung und Version.

**Aufgabe:** Ergänze am Anfang des Tests eine Zeile mit `Log`, die `Umgebung: QA, Shop 2.3.1` ins Log schreibt. Die Prüfung am Ende bleibt.

```robot start
*** Test Cases ***
Gutschein einlösen
    ${summe}=    Set Variable    10,80 EUR
    Should Be Equal    ${summe}    10,80 EUR
```

```text tipp
`Log    Umgebung: QA, Shop 2.3.1` schreibt die Zeile ins Log. Setz sie als ersten Schritt in den Test.
```

```python check
t = test("Gutschein einlösen")
pruefe(t is not None, f"Der Test soll weiter „Gutschein einlösen“ heißen. Gefunden: {namen()}")
pruefe(t["status"] == "PASS", f"Der Test ist rot: {t['message']}")
texte_im_log = texte(t)
pruefe("Umgebung: QA, Shop 2.3.1" in texte_im_log, f"Im Log fehlt noch die Zeile Umgebung: QA, Shop 2.3.1. Im Log steht: {texte_im_log}")
pruefe(texte_im_log and texte_im_log[0] == "Umgebung: QA, Shop 2.3.1", "Schreib Umgebung und Version als Erstes ins Log, vor allen anderen Schritten.")
pruefe(not ungeprueft(), f"Diese Tests prüfen nichts mehr: {ungeprueft()}. Lass Should Be Equal stehen.")
```

```robot loesung
*** Test Cases ***
Gutschein einlösen
    Log    Umgebung: QA, Shop 2.3.1
    ${summe}=    Set Variable    10,80 EUR
    Should Be Equal    ${summe}    10,80 EUR
```

```robot richtig
*** Test Cases ***
Gutschein einlösen
    Log    Umgebung: QA, Shop 2.3.1    level=INFO
    ${summe}=    Set Variable    10,80 EUR
    Should Be Equal    ${summe}    10,80 EUR
```

```robot falsch
*** Test Cases ***
Gutschein einlösen
    ${summe}=    Set Variable    10,80 EUR
    Should Be Equal    ${summe}    10,80 EUR
    Log    Umgebung: QA, Shop 2.3.1
```

```robot falsch
*** Test Cases ***
Gutschein einlösen
    Log    Umgebung: QA
    ${summe}=    Set Variable    10,80 EUR
    Should Be Equal    ${summe}    10,80 EUR
```

```robot falsch
*** Test Cases ***
Gutschein einlösen
    Log    Umgebung: QA, Shop 2.3.1
    ${summe}=    Set Variable    10,80 EUR
```

```markdown merksatz
Ein Test, der Umgebung und Version als Erstes ins Log schreibt, liefert die Hälfte der Fehlerbeschreibung gleich mit.
```

## Erwartet gegen tatsächlich {id=erwartet-gegen-tatsaechlich typ=frage}

Der Test ist rot. Welche Meldung steht im Log beim Schritt `Should Be Equal`?

```robot
*** Test Cases ***
Summe nach Gutschein
    ${summe}=    Set Variable    12,00 EUR
    Should Be Equal    ${summe}    10,80 EUR
```

```text wahl-richtig
`12,00 EUR != 10,80 EUR`
```

```text wahl
`10,80 EUR != 12,00 EUR`
---
Links steht der erste Wert, hier `${summe}`, also das Tatsächliche. Rechts steht, was der Test erwartet.
```

```text wahl
`Summe nach Gutschein`
---
Der Name des Tests steht in der Zeile mit FAIL; die Meldung nennt die beiden Werte.
```

```markdown erklaerung
`Should Be Equal` meldet `erster Wert != zweiter Wert`. Steht das Tatsächliche zuerst und das Erwartete danach, liest sich die Meldung direkt als „tatsächlich gegen erwartet“, genau der Teil für die Fehlerbeschreibung.
```

## Ein Test, der die Meldung vorbereitet {id=test-der-die-meldung-vorbereitet typ=schreiben sprache=robot}

**Aufgabe:** Schreib den Test `Versand prüfen`.

- Er schreibt als Erstes `Umgebung: QA, Shop 2.3.1` ins Log, setzt `${status}` mit `Set Variable` auf `versendet` und prüft mit `Should Be Equal`, dass `${status}` gleich `versendet` ist.
- Das Tatsächliche steht zuerst, das Erwartete danach.

```robot start-einstieg
*** Test Cases ***
Versand prüfen
    ___    Umgebung: QA, Shop 2.3.1
    ${status}=    Set Variable    versendet
    Should Be Equal    ___    versendet
```

```robot start
*** Test Cases ***
Versand prüfen
    # Umgebung ins Log, ${status} setzen, prüfen
```

```robot start-sicher
*** Test Cases ***
```

```text tipp
`Log    Umgebung: QA, Shop 2.3.1` ist der erste Schritt, `${status}=    Set Variable    versendet` der zweite.
```

```text tipp
`Should Be Equal    ${status}    versendet`: tatsächlich zuerst, erwartet danach.
```

```python check
t = test("Versand prüfen")
pruefe(t is not None, f"Der Test soll „Versand prüfen“ heißen. Gefunden: {namen()}")
pruefe(t["status"] == "PASS", f"Der Test ist rot: {t['message']}")
pruefe(texte(t) and texte(t)[0] == "Umgebung: QA, Shop 2.3.1", "Schreib Umgebung und Version als Erstes ins Log.")
pruefe(benutzt(t, "Should Be Equal"), "Prüf den Status mit Should Be Equal.")
pruefe(argumente(t, "Should Be Equal") and argumente(t, "Should Be Equal")[0][0] == "${status}", "Setz das Tatsächliche zuerst: Should Be Equal    ${status}    versendet.")
pruefe(not ungeprueft(), f"Diese Tests prüfen nichts mehr: {ungeprueft()}.")
```

```robot loesung
*** Test Cases ***
Versand prüfen
    Log    Umgebung: QA, Shop 2.3.1
    ${status}=    Set Variable    versendet
    Should Be Equal    ${status}    versendet
```

```robot richtig
*** Test Cases ***
Versand prüfen
    Log    Umgebung: QA, Shop 2.3.1    level=INFO
    ${status}=    Set Variable    versendet
    Should Be Equal    ${status}    versendet
```

```robot falsch
*** Test Cases ***
Versand prüfen
    ${status}=    Set Variable    versendet
    Should Be Equal    ${status}    versendet
```

```robot falsch
*** Test Cases ***
Versand prüfen
    Log    Umgebung: QA, Shop 2.3.1
    ${status}=    Set Variable    versendet
    Should Be Equal    versendet    ${status}
```

```robot falsch
*** Test Cases ***
Versand prüfen
    Log    Umgebung: QA, Shop 2.3.1
    ${status}=    Set Variable    versendet
```

```markdown merksatz
Umgebung zuerst ins Log, das Tatsächliche zuerst in die Prüfung: Dann liefert ein roter Test die Zeilen für die Fehlerbeschreibung von selbst.
```

## Herausforderung: zwei Prüfungen, eine Meldung {id=herausforderung-zwei-pruefungen typ=schreiben sprache=robot niveau=sicher}

**Aufgabe:** Schreib den Test `Bestellung prüfen`.

- Er schreibt als Erstes `Umgebung: QA, Shop 2.3.1` ins Log.
- Dann setzt er `${summe}` auf `10,80 EUR` und `${status}` auf `bezahlt` und prüft beide mit `Should Be Equal`, jeweils das Tatsächliche zuerst.
- Zum Schluss setzt er mit `Set Test Message` die Meldung `Summe und Status geprüft`.

```robot start
*** Test Cases ***
```

```text tipp
`Set Test Message    Summe und Status geprüft` setzt die Meldung, die im Report beim Test steht.
```

```python check
t = test("Bestellung prüfen")
pruefe(t is not None, f"Der Test soll „Bestellung prüfen“ heißen. Gefunden: {namen()}")
pruefe(t["status"] == "PASS", f"Der Test ist rot: {t['message']}")
pruefe(texte(t) and texte(t)[0] == "Umgebung: QA, Shop 2.3.1", "Schreib Umgebung und Version als Erstes ins Log.")
pruefe(len(argumente(t, "Should Be Equal")) == 2, "Prüf Summe und Status, jeweils mit Should Be Equal.")
erste = []
for a in argumente(t, "Should Be Equal"):
    erste.append(a[0])
pruefe(sorted(erste) == ["${status}", "${summe}"], "Setz in beiden Prüfungen das Tatsächliche zuerst: ${summe} und ${status}.")
pruefe(t["message"] == "Summe und Status geprüft", "Setz am Ende mit Set Test Message die Meldung Summe und Status geprüft.")
pruefe(not ungeprueft(), f"Diese Tests prüfen nichts mehr: {ungeprueft()}.")
```

```robot loesung
*** Test Cases ***
Bestellung prüfen
    Log    Umgebung: QA, Shop 2.3.1
    ${summe}=    Set Variable    10,80 EUR
    ${status}=    Set Variable    bezahlt
    Should Be Equal    ${summe}    10,80 EUR
    Should Be Equal    ${status}    bezahlt
    Set Test Message    Summe und Status geprüft
```

```robot richtig
*** Test Cases ***
Bestellung prüfen
    Log    Umgebung: QA, Shop 2.3.1
    ${status}=    Set Variable    bezahlt
    Should Be Equal    ${status}    bezahlt
    ${summe}=    Set Variable    10,80 EUR
    Should Be Equal    ${summe}    10,80 EUR
    Set Test Message    Summe und Status geprüft
```

```robot falsch
*** Test Cases ***
Bestellung prüfen
    Log    Umgebung: QA, Shop 2.3.1
    ${summe}=    Set Variable    10,80 EUR
    ${status}=    Set Variable    bezahlt
    Should Be Equal    10,80 EUR    ${summe}
    Should Be Equal    bezahlt    ${status}
    Set Test Message    Summe und Status geprüft
```

```robot falsch
*** Test Cases ***
Bestellung prüfen
    Log    Umgebung: QA, Shop 2.3.1
    ${summe}=    Set Variable    10,80 EUR
    ${status}=    Set Variable    bezahlt
    Should Be Equal    ${summe}    10,80 EUR
    Should Be Equal    ${status}    bezahlt
```

```markdown merksatz
Jede Prüfung mit dem Tatsächlichen zuerst, dazu Umgebung im Log und eine Meldung im Report: So erklärt sich ein Test selbst.
```

## Wiederholung {typ=karten}

```robot karte
*** Test Cases ***
T
    Log To Console    Umgebung: QA, Shop 2.3.1
```

```robot karte
*** Test Cases ***
T
    ${teile}=    Create List    Titel    Schritte    erwartet gegen tatsächlich    Umgebung    Anhang
    ${n}=    Get Length    ${teile}
    Log To Console    ${n} Teile
```

## Einstufung: die Version im Log {id=einstufung-version-im-log typ=luecke sprache=robot zweck=einstufung}

**Aufgabe:** Für eine Fehlerbeschreibung soll das Log die Version `2.3.1` nennen. Ersetze die Lücke.

```robot start
*** Test Cases ***
Bestellung anlegen
    Log    Umgebung: QA, Shop ___
    Should Be Equal    angelegt    angelegt
```

```python check
t = test("Bestellung anlegen")
pruefe(t is not None and t["status"] == "PASS", "Der Test soll grün sein.")
pruefe("Umgebung: QA, Shop 2.3.1" in texte(t), "Im Log soll Umgebung: QA, Shop 2.3.1 stehen.")
```

```robot loesung
*** Test Cases ***
Bestellung anlegen
    Log    Umgebung: QA, Shop 2.3.1
    Should Be Equal    angelegt    angelegt
```

```robot falsch
*** Test Cases ***
Bestellung anlegen
    Log    Umgebung: QA, Shop 2.3
    Should Be Equal    angelegt    angelegt
```
