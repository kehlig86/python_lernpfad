---
titel: Fehler beschreiben – vom roten Test zur Meldung
dauer_min: 35
version: 2
fuehrt_ein: [rf-fehlerbericht]
ziele:
  - Einen gefundenen Fehler so beschreiben, dass jemand anderes ihn nachstellen kann
  - Aus einem roten Log die Teile für die Beschreibung holen
  - Unterscheiden, ob der Test oder die Anwendung falsch liegt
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

## Test oder Anwendung? {id=test-oder-anwendung typ=frage}

Die Vorgabe lautet: **Unter 30,00 EUR Warenwert kostet der Versand 4,90 EUR.** Der Test liest den Versand auf der Seite unten und ist rot:

```ausgabe
Text '0,00 EUR' (str) should be '4,90 EUR' (str)
```

Wo liegt der Fehler?

```text wahl-richtig
In der Anwendung: Bei 25,00 EUR müsste sie 4,90 EUR Versand berechnen.
```

```text wahl
Im Test: Er erwartet den falschen Betrag.
---
Der Test erwartet 4,90 EUR, und genau das sagt die Vorgabe. Er macht seine Arbeit.
```

```text wahl
Im Selektor: Der Test liest das falsche Feld.
---
Schau auf die Seite: Neben „Versand“ steht wirklich 0,00 EUR. Der Test hat richtig gelesen.
```

```robot beilage kasse.html
<html><head><title>Shop - Kasse</title></head><body>
<h1>Kasse</h1>
<p>Warenwert: <strong id="warenwert">25,00 EUR</strong></p>
<p>Versand: <strong id="versand">0,00 EUR</strong></p>
<p>Gesamt: <strong id="gesamt">25,00 EUR</strong></p>
<p id="version">Shop 2.4.0</p>
</body></html>
```

```markdown erklaerung
Drei Fragen helfen: Was sagt die Vorgabe? Was zeigt die Seite? Was erwartet der Test? Hier passen Vorgabe und Test zusammen, nur die Seite nicht. Also liegt der Fehler in der Anwendung. Dann bleibt der Test rot, und du schreibst eine Fehlerbeschreibung.
```

## Umgebung und Version ins Log {id=umgebung-und-version-ins-log typ=aendern sprache=robot}

Der Test ist zu Recht rot. Du machst ihn *nicht* grün. Für die Fehlerbeschreibung fehlen im Log aber noch Umgebung und Version.

**Aufgabe:** Schreib als ersten Schritt `Umgebung: INT, Shop 2.4.0` mit `Log` ins Log. Alles andere bleibt, der Test bleibt rot.

```robot start
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Versand unter 30 EUR
    New Page    kasse.html
    Get Text    id=warenwert    ==    25,00 EUR
    Get Text    id=versand    ==    4,90 EUR
```

```robot beilage kasse.html
<html><head><title>Shop - Kasse</title></head><body>
<h1>Kasse</h1>
<p>Warenwert: <strong id="warenwert">25,00 EUR</strong></p>
<p>Versand: <strong id="versand">0,00 EUR</strong></p>
<p>Gesamt: <strong id="gesamt">25,00 EUR</strong></p>
<p id="version">Shop 2.4.0</p>
</body></html>
```

```text tipp
`Log    Umgebung: INT, Shop 2.4.0` schreibt die Zeile ins Log. Setz sie als ersten Schritt in den Test, noch vor `New Page`.
```

```python check
t = test("Versand unter 30 EUR")
pruefe(t is not None, f"Der Test soll weiter „Versand unter 30 EUR“ heißen. Gefunden: {namen()}")
pruefe(t["status"] == "FAIL", "Der Test ist grün geworden. Der Fehler liegt aber in der Anwendung, also muss der Test rot bleiben: Erwarte weiter 4,90 EUR.")
pruefe("4,90 EUR" in t["message"] and "0,00 EUR" in t["message"], f"Der Test ist aus einem anderen Grund rot: {t['message']}")
texte_im_log = texte(t)
pruefe("Umgebung: INT, Shop 2.4.0" in texte_im_log, "Im Log fehlt noch die Zeile Umgebung: INT, Shop 2.4.0.")
pruefe(texte_im_log[0] == "Umgebung: INT, Shop 2.4.0", "Schreib Umgebung und Version als Erstes ins Log, vor allen anderen Schritten.")
```

```robot loesung
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Versand unter 30 EUR
    Log    Umgebung: INT, Shop 2.4.0
    New Page    kasse.html
    Get Text    id=warenwert    ==    25,00 EUR
    Get Text    id=versand    ==    4,90 EUR
```

```robot richtig
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Versand unter 30 EUR
    Log    Umgebung: INT, Shop 2.4.0    level=INFO
    New Page    kasse.html
    Get Text    id=warenwert    ==    25,00 EUR
    Get Text    id=versand    ==    4,90 EUR
```

```robot falsch
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Versand unter 30 EUR
    Log    Umgebung: INT, Shop 2.4.0
    New Page    kasse.html
    Get Text    id=warenwert    ==    25,00 EUR
    Get Text    id=versand    ==    0,00 EUR
```

```robot falsch
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Versand unter 30 EUR
    New Page    kasse.html
    Get Text    id=warenwert    ==    25,00 EUR
    Log    Umgebung: INT, Shop 2.4.0
    Get Text    id=versand    ==    4,90 EUR
```

```robot falsch
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Versand unter 30 EUR
    Log    Umgebung: INT
    New Page    kasse.html
    Get Text    id=warenwert    ==    25,00 EUR
    Get Text    id=versand    ==    4,90 EUR
```

```markdown merksatz
Hat der Test recht, bleibt er rot. Grün machst du nur einen Test, der selbst falsch ist.
```

## Deine Fehlerbeschreibung {id=deine-fehlerbeschreibung typ=bericht}

Jetzt schreibst du die Meldung selbst, für jemanden, der den Test nicht gesehen hat. Das weißt du:

- Vorgabe: Unter 30,00 EUR Warenwert kostet der Versand 4,90 EUR.
- Der Test lief auf INT mit Shop 2.4.0.
- Im Log steht `Text '0,00 EUR' (str) should be '4,90 EUR' (str)`.

**Aufgabe:** Füll die fünf Felder aus. Danach siehst du ein Beispiel zum Vergleichen.

```robot beilage kasse.html
<html><head><title>Shop - Kasse</title></head><body>
<h1>Kasse</h1>
<p>Warenwert: <strong id="warenwert">25,00 EUR</strong></p>
<p>Versand: <strong id="versand">0,00 EUR</strong></p>
<p>Gesamt: <strong id="gesamt">25,00 EUR</strong></p>
<p id="version">Shop 2.4.0</p>
</body></html>
```

```text felder
- Titel: Was ist kaputt, kurz und eindeutig?
- Schritte zum Nachstellen: Was muss jemand tun, um den Fehler selbst zu sehen?
- Erwartet und tatsächlich: Was sollte passieren, was passiert?
- Umgebung und Version: Wo und mit welchem Stand lief der Test?
- Anhang: Welchen Beleg legst du dazu?
```

```text loesung
- Titel: Versand kostenlos schon unter 30,00 EUR Warenwert
- Schritte zum Nachstellen: 1. Artikel für 25,00 EUR in den Warenkorb legen. 2. Zur Kasse gehen. 3. Zeile „Versand“ ansehen.
- Erwartet und tatsächlich: Erwartet 4,90 EUR Versand, tatsächlich 0,00 EUR.
- Umgebung und Version: INT, Shop 2.4.0
- Anhang: Logzeile `Text '0,00 EUR' (str) should be '4,90 EUR' (str)`, dazu ein Screenshot der Kasse
```

```text selbstcheck
- Der Titel sagt, was falsch ist, und nicht nur, dass ein Test rot ist.
- Jemand, der nicht dabei war, kann den Fehler mit meinen Schritten nachstellen.
- Erwartet und tatsächlich sind nicht vertauscht.
- Ich beschreibe, was ich sehe, und rate keine Ursache.
```

```text tipp
Fang mit dem Feld an, das dir am leichtesten fällt, meist „Umgebung und Version“. Für die Schritte stell dir vor, du erklärst sie am Telefon.
```

```markdown merksatz
Eine gute Fehlerbeschreibung spart eine Rückfrage: Titel, Schritte, erwartet und tatsächlich, Umgebung, Beleg.
```

## Ein Test, der die Meldung vorbereitet {id=test-der-die-meldung-vorbereitet typ=schreiben sprache=robot}

Zur Vorgabe gehört noch der andere Fall: Ab 30,00 EUR ist der Versand kostenlos.

**Aufgabe:** Schreib den Test `Versand ab 30 EUR ist kostenlos` für die Seite unten:

- Als Erstes `Umgebung: INT, Shop 2.4.0` ins Log schreiben.
- Seite `kasse-ab-30.html` öffnen.
- Prüfen, dass der Warenwert `40,00 EUR` und der Versand `0,00 EUR` ist.

```robot start-einstieg
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Versand ab 30 EUR ist kostenlos
    ___    Umgebung: INT, Shop 2.4.0
    New Page    kasse-ab-30.html
    Get Text    id=warenwert    ==    ___
    Get Text    id=versand    ==    ___
```

```robot start
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Versand ab 30 EUR ist kostenlos
    # Umgebung ins Log, Seite öffnen, Warenwert und Versand prüfen
```

```robot start-sicher
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
```

```robot beilage kasse-ab-30.html
<html><head><title>Shop - Kasse</title></head><body>
<h1>Kasse</h1>
<p>Warenwert: <strong id="warenwert">40,00 EUR</strong></p>
<p>Versand: <strong id="versand">0,00 EUR</strong></p>
<p>Gesamt: <strong id="gesamt">40,00 EUR</strong></p>
<p id="version">Shop 2.4.0</p>
</body></html>
```

```text tipp
Die Selektoren stehen im HTML der Seite: `id="warenwert"` wird im Test zu `id=warenwert`.
```

```text tipp
Vier Schritte: `Log`, `New Page`, zweimal `Get Text`. Das Muster für die Prüfung: `Get Text    id=versand    ==    0,00 EUR`.
```

```python check
t = test("Versand ab 30 EUR ist kostenlos")
pruefe(t is not None, f"Der Test soll „Versand ab 30 EUR ist kostenlos“ heißen. Gefunden: {namen()}")
pruefe(t["status"] == "PASS", f"Der Test ist rot: {t['message']}")
pruefe(texte(t) and texte(t)[0] == "Umgebung: INT, Shop 2.4.0", "Schreib Umgebung und Version als Erstes ins Log.")
pruefe(rote_auf("kasse-ab-30.html", {'id="versand">0,00': 'id="versand">4,90'}), "Berechnet die Seite 4,90 EUR Versand, wäre dein Test trotzdem grün. Prüf id=versand mit ==    0,00 EUR.")
pruefe(rote_auf("kasse-ab-30.html", {'id="warenwert">40,00': 'id="warenwert">25,00'}), "Prüf auch den Warenwert mit id=warenwert. Sonst weiß niemand, für welchen Fall der Test gilt.")
```

```robot loesung
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Versand ab 30 EUR ist kostenlos
    Log    Umgebung: INT, Shop 2.4.0
    New Page    kasse-ab-30.html
    Get Text    id=warenwert    ==    40,00 EUR
    Get Text    id=versand    ==    0,00 EUR
```

```robot richtig
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Versand ab 30 EUR ist kostenlos
    Log    Umgebung: INT, Shop 2.4.0
    New Page    kasse-ab-30.html
    Get Text    id=versand    ==    0,00 EUR
    Get Text    id=warenwert    ==    40,00 EUR
```

```robot richtig
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Versand ab 30 EUR ist kostenlos
    Log    Umgebung: INT, Shop 2.4.0
    New Page    kasse-ab-30.html
    ${wert}=    Get Text    id=warenwert
    Should Be Equal    ${wert}    40,00 EUR
    Get Text    id=versand    ==    0,00 EUR
```

```robot falsch
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Versand ab 30 EUR ist kostenlos
    New Page    kasse-ab-30.html
    Get Text    id=warenwert    ==    40,00 EUR
    Get Text    id=versand    ==    0,00 EUR
```

```robot falsch
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Versand ab 30 EUR ist kostenlos
    Log    Umgebung: INT, Shop 2.4.0
    New Page    kasse-ab-30.html
    Get Text    id=warenwert    ==    40,00 EUR
```

```robot falsch
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Versand ab 30 EUR ist kostenlos
    Log    Umgebung: INT, Shop 2.4.0
    New Page    kasse-ab-30.html
    Get Text    id=versand    ==    0,00 EUR
```

```robot falsch
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Versand ab 30 EUR ist kostenlos
    Log    Umgebung: INT, Shop 2.4.0
    New Page    kasse-ab-30.html
    Get Text    id=warenwert
    Get Text    id=versand
```

```markdown hintergrund
Bei `Get Text … == …` steht in der Meldung von selbst zuerst das Tatsächliche. Bei `Should Be Equal` bestimmst du die Reihenfolge: Setz das Tatsächliche an die erste Stelle, dann liest sich `12,00 EUR != 10,80 EUR` immer gleich.
```

```markdown merksatz
Umgebung zuerst ins Log, dann prüfen: So liefert ein roter Test die halbe Fehlerbeschreibung von selbst.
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
