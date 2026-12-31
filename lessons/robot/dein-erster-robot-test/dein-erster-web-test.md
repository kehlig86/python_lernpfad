---
titel: Dein erster Web-Test
dauer_min: 25
version: 1
fuehrt_ein: [rf-browser]
ziele:
  - Einen Web-Test Zeile für Zeile lesen und sagen, was er auf der Seite tut
  - Einen Test starten und an der Meldung ablesen, warum er rot ist
  - Eine Prüfung ergänzen
---

## Ein Test macht, was du von Hand machst {id=was-du-von-hand-machst typ=info}

Du testest eine Anmeldung. Von Hand gehst du so vor: Seite öffnen, Benutzer eintragen, Passwort eintragen, auf „Anmelden“ klicken, nachsehen, ob der Gruß erscheint. Ein Robot-Test macht genau das, eine Zeile pro Handgriff:

```robot
*** Test Cases ***
Anmelden zeigt den Gruß
    New Page     login.html
    Fill Text    id=benutzer    anna
    Fill Text    id=passwort    geheim
    Click        id=anmelden
    Get Text     id=gruss    ==    Hallo anna
```

| Zeile | Handgriff |
| --- | --- |
| `New Page` | die Seite öffnen |
| `Fill Text` | in ein Feld schreiben |
| `Click` | klicken |
| `Get Text … == …` | Text lesen und prüfen, ob er genau so lautet |

`id=benutzer` sagt, *welches* Feld gemeint ist. So eine Angabe heißt **Selektor**. Jedes Element einer Seite kann einen solchen Namen haben. `==` heißt „ist genau gleich“, wie beim Vergleichen in Python.

Du musst dir davon nichts merken. Jede Zeile kommt später noch einmal in Ruhe.

## Erst von Hand {id=erst-von-hand typ=frage}

Melde dich auf der Seite unten selbst an: Benutzer `anna`, Passwort `geheim`. Welcher Text erscheint?

```text wahl-richtig
Hallo anna
```

```text wahl
Willkommen zurück
---
Das ist die Überschrift. Sie steht schon vor der Anmeldung da.
```

```text wahl
Passwort ist falsch
---
Das erscheint, wenn im Feld Passwort etwas anderes als `geheim` steht. Achte auf Kleinschreibung.
```

```robot beilage login.html
<html><head><title>Shop - Login</title></head><body>
<h1>Willkommen zurück</h1>
<form>
  <label for="benutzer">Benutzer</label>
  <input id="benutzer">
  <label for="passwort">Passwort</label>
  <input id="passwort" type="password">
  <button id="anmelden" type="submit">Anmelden</button>
</form>
<p id="gruss" data-erscheint-nach="id=anmelden" data-nur-wenn="benutzer=anna; passwort=geheim">Hallo anna</p>
<p id="fehler" data-erscheint-nach="id=anmelden" data-nur-wenn="passwort!=geheim">Passwort ist falsch</p>
</body></html>
```

```markdown erklaerung
Nach dem Klick erscheint `Hallo anna`. Das ist das **erwartete Ergebnis**: Genau das soll gleich der Test prüfen. Wer testet, weiß vorher, was herauskommen soll.
```

## Jetzt macht es der Test {id=jetzt-macht-es-der-test typ=luecke sprache=robot}

Der Test meldet sich an wie du gerade. Es fehlt nur, welchen Text er erwartet.

**Aufgabe:** Ersetze `___` durch den Text, der nach der Anmeldung erscheint. Klick dann auf „Ausführen“.

```robot start
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Anmelden zeigt den Gruß
    New Page     login.html
    Fill Text    id=benutzer    anna
    Fill Text    id=passwort    geheim
    Click        id=anmelden
    Get Text     id=gruss    ==    ___
```

```robot beilage login.html
<html><head><title>Shop - Login</title></head><body>
<h1>Willkommen zurück</h1>
<form>
  <label for="benutzer">Benutzer</label>
  <input id="benutzer">
  <label for="passwort">Passwort</label>
  <input id="passwort" type="password">
  <button id="anmelden" type="submit">Anmelden</button>
</form>
<p id="gruss" data-erscheint-nach="id=anmelden" data-nur-wenn="benutzer=anna; passwort=geheim">Hallo anna</p>
<p id="fehler" data-erscheint-nach="id=anmelden" data-nur-wenn="passwort!=geheim">Passwort ist falsch</p>
</body></html>
```

```text tipp
Schau auf die Seite daneben oder melde dich dort noch einmal an: Der Text erscheint unter dem Knopf.
```

```text tipp
Schreib `Hallo anna` an die Stelle von `___`, ohne Anführungszeichen. Groß- und Kleinschreibung zählt.
```

```python check
pruefe(len(tests) == 1, f"Es soll bei einem Test bleiben. Gefunden: {namen()}")
pruefe(alle_gruen(), f"Der Test ist noch rot: {tests[0]['message']}")
pruefe(not ungeprueft(), "Der Test prüft nichts mehr. Lass die Zeile mit Get Text stehen.")
```

```robot loesung
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Anmelden zeigt den Gruß
    New Page     login.html
    Fill Text    id=benutzer    anna
    Fill Text    id=passwort    geheim
    Click        id=anmelden
    Get Text     id=gruss    ==    Hallo anna
```

```robot falsch
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Anmelden zeigt den Gruß
    New Page     login.html
    Fill Text    id=benutzer    anna
    Fill Text    id=passwort    geheim
    Click        id=anmelden
    Get Text     id=gruss    ==    hallo anna
```

```robot falsch
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Anmelden zeigt den Gruß
    New Page     login.html
    Fill Text    id=benutzer    anna
    Fill Text    id=passwort    geheim
    Click        id=anmelden
    Get Text     id=gruss    ==    Willkommen zurück
```

```robot falsch
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Anmelden zeigt den Gruß
    New Page     login.html
    Fill Text    id=benutzer    anna
    Fill Text    id=passwort    geheim
    Click        id=anmelden
```

```markdown hintergrund
In der App läuft echtes Robot Framework. Einen richtigen Browser kann es hier aber nicht steuern. Darum steht oben `Library    Uebungsbrowser`: Er spielt die Übungsseite nach und versteht dieselben Befehle wie die Browser Library, die das Team für Web-Tests nutzt. `timeout=2s` heißt: höchstens zwei Sekunden auf ein Element warten.
```

```markdown merksatz
Grün heißt: Jeder Schritt hat geklappt, und die Prüfung am Ende stimmt.
```

## Mach den Test rot {id=mach-den-test-rot typ=aendern sprache=robot}

Ein Test ist nur nützlich, wenn er auch rot werden kann. Probier es aus, bevor es im Ernstfall passiert.

**Aufgabe:** Ändere in der letzten Zeile den erwarteten Text zu `Hallo ben` und starte den Test. Lies die Meldung unter dem Code.

```robot start
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Anmelden zeigt den Gruß
    New Page     login.html
    Fill Text    id=benutzer    anna
    Fill Text    id=passwort    geheim
    Click        id=anmelden
    Get Text     id=gruss    ==    Hallo anna
```

```robot beilage login.html
<html><head><title>Shop - Login</title></head><body>
<h1>Willkommen zurück</h1>
<form>
  <label for="benutzer">Benutzer</label>
  <input id="benutzer">
  <label for="passwort">Passwort</label>
  <input id="passwort" type="password">
  <button id="anmelden" type="submit">Anmelden</button>
</form>
<p id="gruss" data-erscheint-nach="id=anmelden" data-nur-wenn="benutzer=anna; passwort=geheim">Hallo anna</p>
<p id="fehler" data-erscheint-nach="id=anmelden" data-nur-wenn="passwort!=geheim">Passwort ist falsch</p>
</body></html>
```

```text tipp
Nur die letzte Zeile ändert sich: `Get Text     id=gruss    ==    Hallo ben`. Hier *soll* der Test rot werden.
```

```python check
pruefe(len(tests) == 1, f"Es soll bei einem Test bleiben. Gefunden: {namen()}")
t = tests[0]
pruefe(t["status"] == "FAIL", "Der Test ist noch grün. Erwarte in der letzten Zeile Hallo ben statt Hallo anna.")
pruefe("Hallo anna" in t["message"] and "Hallo ben" in t["message"], f"Der Test ist aus einem anderen Grund rot: {t['message']}. Ändere nur den erwarteten Text in der letzten Zeile zu Hallo ben.")
```

```robot loesung
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Anmelden zeigt den Gruß
    New Page     login.html
    Fill Text    id=benutzer    anna
    Fill Text    id=passwort    geheim
    Click        id=anmelden
    Get Text     id=gruss    ==    Hallo ben
```

```robot falsch
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Anmelden zeigt den Gruß
    New Page     login.html
    Fill Text    id=benutzer    ben
    Fill Text    id=passwort    geheim
    Click        id=anmelden
    Get Text     id=gruss    ==    Hallo anna
```

```robot falsch
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Anmelden zeigt den Gruß
    New Page     login.html
    Fill Text    id=benutzer    anna
    Fill Text    id=passwort    falsch
    Click        id=anmelden
    Get Text     id=gruss    ==    Hallo anna
```

```markdown merksatz
Rot heißt: Etwas ist anders als erwartet. Ob die Anwendung oder der Test falsch liegt, entscheidest du.
```

## Was sagt die Meldung? {id=was-sagt-die-meldung typ=frage}

Unter dem roten Test steht:

```ausgabe
Text 'Hallo anna' (str) should be 'Hallo ben' (str)
```

Was heißt das?

```text wahl-richtig
Auf der Seite stand `Hallo anna`, erwartet war `Hallo ben`.
```

```text wahl
Auf der Seite stand `Hallo ben`, erwartet war `Hallo anna`.
---
Andersherum: Zuerst steht, was wirklich da war. Nach „should be“ (sollte sein) steht, was der Test erwartet.
```

```text wahl
Das Feld für den Gruß wurde nicht gefunden.
---
Dann gäbe es keinen gelesenen Text. Die Meldung nennt ihn aber: `Hallo anna`.
```

```markdown erklaerung
„should be“ heißt „sollte sein“. Links steht das Tatsächliche, rechts das Erwartete. `(str)` bedeutet, dass es Text ist, wie der Typ `str` in Python. Die meisten Meldungen sind englisch und folgen diesem Muster.
```

## Fehler finden: zu wenig Abstand {id=fehler-finden-zu-wenig-abstand typ=bug sprache=robot}

Der häufigste Fehler am Anfang: Robot Framework trennt die Teile einer Zeile erst ab zwei Leerzeichen. Fehlen sie, hält es die ganze Zeile für einen einzigen Befehl.

**Aufgabe:** Starte den Test, lies die Meldung und repariere die Zeile.

```robot start
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Anmelden zeigt den Gruß
    New Page     login.html
    Fill Text id=benutzer anna
    Fill Text    id=passwort    geheim
    Click        id=anmelden
    Get Text     id=gruss    ==    Hallo anna
```

```robot beilage login.html
<html><head><title>Shop - Login</title></head><body>
<h1>Willkommen zurück</h1>
<form>
  <label for="benutzer">Benutzer</label>
  <input id="benutzer">
  <label for="passwort">Passwort</label>
  <input id="passwort" type="password">
  <button id="anmelden" type="submit">Anmelden</button>
</form>
<p id="gruss" data-erscheint-nach="id=anmelden" data-nur-wenn="benutzer=anna; passwort=geheim">Hallo anna</p>
<p id="fehler" data-erscheint-nach="id=anmelden" data-nur-wenn="passwort!=geheim">Passwort ist falsch</p>
</body></html>
```

```text tipp
Die Meldung nennt die Zeile: `No keyword with name 'Fill Text id=benutzer anna' found.` Vergleich sie mit der Zeile darunter.
```

```text tipp
Zwischen `Fill Text`, `id=benutzer` und `anna` gehören je mindestens zwei Leerzeichen, üblich sind vier.
```

```python check
pruefe(len(tests) == 1, f"Es soll bei einem Test bleiben. Gefunden: {namen()}")
pruefe(alle_gruen(), f"Der Test ist noch rot: {tests[0]['message']}")
pruefe(not ungeprueft(), "Der Test prüft nichts mehr. Lass die Zeile mit Get Text stehen.")
```

```robot loesung
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Anmelden zeigt den Gruß
    New Page     login.html
    Fill Text    id=benutzer    anna
    Fill Text    id=passwort    geheim
    Click        id=anmelden
    Get Text     id=gruss    ==    Hallo anna
```

```robot richtig
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Anmelden zeigt den Gruß
    New Page     login.html
    Fill Text  id=benutzer  anna
    Fill Text    id=passwort    geheim
    Click        id=anmelden
    Get Text     id=gruss    ==    Hallo anna
```

```robot falsch
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Anmelden zeigt den Gruß
    New Page     login.html
    Fill Text    id=benutzer anna
    Fill Text    id=passwort    geheim
    Click        id=anmelden
    Get Text     id=gruss    ==    Hallo anna
```

```robot falsch
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Anmelden zeigt den Gruß
    New Page     login.html
    Fill Text    id=passwort    geheim
    Click        id=anmelden
    Get Text     id=gruss    ==    Hallo anna
```

```markdown merksatz
Steht in der Meldung eine ganze Zeile als Name („No keyword with name …“), fehlen Leerzeichen.
```

## Noch eine Prüfung {id=noch-eine-pruefung typ=schreiben sprache=robot}

Der Test soll zusätzlich prüfen, dass er auf der richtigen Seite ist. Den Titel der Seite, wie er im Browser-Tab steht, liest `Get Title`. Einen Selektor braucht es dafür nicht:

```robot
    Get Title    ==    Der erwartete Titel
```

**Aufgabe:** Prüf gleich nach dem Öffnen der Seite, dass ihr Titel `Shop - Login` ist.

```robot start-einstieg
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Anmelden zeigt den Gruß
    New Page     login.html
    Get Title    ==    ___
    Fill Text    id=benutzer    anna
    Fill Text    id=passwort    geheim
    Click        id=anmelden
    Get Text     id=gruss    ==    Hallo anna
```

```robot start
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Anmelden zeigt den Gruß
    New Page     login.html
    # Hier den Titel prüfen
    Fill Text    id=benutzer    anna
    Fill Text    id=passwort    geheim
    Click        id=anmelden
    Get Text     id=gruss    ==    Hallo anna
```

```robot start-sicher
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Anmelden zeigt den Gruß
    # Seite öffnen, Titel prüfen, anmelden, Gruß prüfen
```

```robot beilage login.html
<html><head><title>Shop - Login</title></head><body>
<h1>Willkommen zurück</h1>
<form>
  <label for="benutzer">Benutzer</label>
  <input id="benutzer">
  <label for="passwort">Passwort</label>
  <input id="passwort" type="password">
  <button id="anmelden" type="submit">Anmelden</button>
</form>
<p id="gruss" data-erscheint-nach="id=anmelden" data-nur-wenn="benutzer=anna; passwort=geheim">Hallo anna</p>
<p id="fehler" data-erscheint-nach="id=anmelden" data-nur-wenn="passwort!=geheim">Passwort ist falsch</p>
</body></html>
```

```text tipp
Der Titel steht über der Seite in der Leiste, wie im Tab eines Browsers.
```

```text tipp
Die neue Zeile kommt direkt unter `New Page` und ist eingerückt: `Get Title    ==    Shop - Login`.
```

```python check
pruefe(len(tests) == 1, f"Es soll bei einem Test bleiben. Gefunden: {namen()}")
pruefe(alle_gruen(), f"Der Test ist noch rot: {tests[0]['message']}")
pruefe(rote_auf("login.html", {"<title>Shop - Login</title>": "<title>Wartung</title>"}), "Auf einer Seite mit falschem Titel wäre dein Test trotzdem grün. Prüf den Titel mit Get Title    ==    Shop - Login.")
pruefe(rote_auf("login.html", {">Hallo anna<": ">Fehler 500<"}), "Erscheint nach der Anmeldung ein anderer Text, wäre dein Test trotzdem grün. Prüf auch den Gruß mit Get Text.")
```

```robot loesung
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Anmelden zeigt den Gruß
    New Page     login.html
    Get Title    ==    Shop - Login
    Fill Text    id=benutzer    anna
    Fill Text    id=passwort    geheim
    Click        id=anmelden
    Get Text     id=gruss    ==    Hallo anna
```

```robot richtig
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Anmelden zeigt den Gruß
    New Page     login.html
    Fill Text    id=benutzer    anna
    Fill Text    id=passwort    geheim
    Click        id=anmelden
    Get Text     id=gruss    ==    Hallo anna
    Get Title    ==    Shop - Login
```

```robot richtig
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Anmelden zeigt den Gruß
    New Page     login.html
    Get Title    contains    Login
    Fill Text    id=benutzer    anna
    Fill Text    id=passwort    geheim
    Click        id=anmelden
    Get Text     id=gruss    ==    Hallo anna
```

```robot falsch
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Anmelden zeigt den Gruß
    New Page     login.html
    Get Title    ==    Login
    Fill Text    id=benutzer    anna
    Fill Text    id=passwort    geheim
    Click        id=anmelden
    Get Text     id=gruss    ==    Hallo anna
```

```robot falsch
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Anmelden zeigt den Gruß
    New Page     login.html
    Get Title
    Fill Text    id=benutzer    anna
    Fill Text    id=passwort    geheim
    Click        id=anmelden
    Get Text     id=gruss    ==    Hallo anna
```

```robot falsch
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Anmelden zeigt den Gruß
    New Page     login.html
    Get Title    ==    Shop - Login
```

```markdown merksatz
Ein Test darf mehrere Dinge prüfen, solange sie zusammengehören: richtige Seite, richtiges Ergebnis.
```

## Herausforderung: das falsche Passwort {id=herausforderung-das-falsche-passwort typ=schreiben sprache=robot niveau=sicher}

Auch der Fehlerfall gehört getestet.

**Aufgabe:** Schreib einen zweiten Test `Falsches Passwort wird abgelehnt`:

- Er meldet sich als `anna` mit einem falschen Passwort an.
- Er prüft, dass in `id=fehler` der Text `Passwort ist falsch` steht.

```robot start
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Anmelden zeigt den Gruß
    New Page     login.html
    Fill Text    id=benutzer    anna
    Fill Text    id=passwort    geheim
    Click        id=anmelden
    Get Text     id=gruss    ==    Hallo anna

# Dein zweiter Test
```

```robot beilage login.html
<html><head><title>Shop - Login</title></head><body>
<h1>Willkommen zurück</h1>
<form>
  <label for="benutzer">Benutzer</label>
  <input id="benutzer">
  <label for="passwort">Passwort</label>
  <input id="passwort" type="password">
  <button id="anmelden" type="submit">Anmelden</button>
</form>
<p id="gruss" data-erscheint-nach="id=anmelden" data-nur-wenn="benutzer=anna; passwort=geheim">Hallo anna</p>
<p id="fehler" data-erscheint-nach="id=anmelden" data-nur-wenn="passwort!=geheim">Passwort ist falsch</p>
</body></html>
```

```text tipp
Der Name des zweiten Tests steht wieder ganz links, seine Schritte sind eingerückt. Kopier die Zeilen des ersten Tests und ändere, was anders ist.
```

```python check
t = test("Falsches Passwort wird abgelehnt")
pruefe(t is not None, f"Es fehlt ein Test mit dem Namen Falsches Passwort wird abgelehnt. Gefunden: {namen()}")
pruefe(len(tests) == 2, f"Es sollen zwei Tests sein. Gefunden: {namen()}")
pruefe(alle_gruen(), f"Noch rot: {rote()}")
pruefe("Falsches Passwort wird abgelehnt" in rote_auf("login.html", {">Passwort ist falsch<": "><"}), "Zeigt die Seite keine Fehlermeldung, wäre dein Test trotzdem grün. Prüf den Text in id=fehler.")
```

```robot loesung
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Anmelden zeigt den Gruß
    New Page     login.html
    Fill Text    id=benutzer    anna
    Fill Text    id=passwort    geheim
    Click        id=anmelden
    Get Text     id=gruss    ==    Hallo anna

Falsches Passwort wird abgelehnt
    New Page     login.html
    Fill Text    id=benutzer    anna
    Fill Text    id=passwort    falsch
    Click        id=anmelden
    Get Text     id=fehler    ==    Passwort ist falsch
```

```robot richtig
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Anmelden zeigt den Gruß
    New Page     login.html
    Fill Text    id=benutzer    anna
    Fill Text    id=passwort    geheim
    Click        id=anmelden
    Get Text     id=gruss    ==    Hallo anna

Falsches Passwort wird abgelehnt
    New Page     login.html
    Fill Text    id=benutzer    anna
    Click        id=anmelden
    Get Text     id=fehler    contains    falsch
```

```robot falsch
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Anmelden zeigt den Gruß
    New Page     login.html
    Fill Text    id=benutzer    anna
    Fill Text    id=passwort    geheim
    Click        id=anmelden
    Get Text     id=gruss    ==    Hallo anna

Falsches Passwort wird abgelehnt
    New Page     login.html
    Fill Text    id=benutzer    anna
    Fill Text    id=passwort    falsch
    Click        id=anmelden
```

```robot falsch
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Anmelden zeigt den Gruß
    New Page     login.html
    Fill Text    id=benutzer    anna
    Fill Text    id=passwort    geheim
    Click        id=anmelden
    Get Text     id=gruss    ==    Hallo anna

Falsches Passwort wird abgelehnt
    New Page     login.html
    Fill Text    id=benutzer    anna
    Fill Text    id=passwort    geheim
    Click        id=anmelden
    Get Text     id=gruss    ==    Hallo anna
```

```markdown merksatz
Zu jedem guten Fall gehört ein schlechter: Was soll passieren, wenn etwas nicht stimmt?
```

## Wiederholung {typ=karten}

```robot karte
*** Test Cases ***
Zwei Schritte
    Log To Console    Seite öffnen
    Log To Console    Anmelden
```

```robot karte
*** Test Cases ***
Erster Test
    Log To Console    A

Zweiter Test
    Log To Console    B
```

## Einstufung: der rote Gruß {id=einstufung-der-rote-gruss typ=bug sprache=robot zweck=einstufung}

**Aufgabe:** Der Test ist rot, die Seite ist in Ordnung. Mach ihn grün, ohne die Prüfung wegzulassen.

```robot start
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Anmelden zeigt den Gruß
    New Page     login.html
    Fill Text    id=benutzer    anna
    Fill Text    id=passwort    geheim
    Click id=anmelden
    Get Text     id=gruss    ==    Hallo
```

```robot beilage login.html
<html><head><title>Shop - Login</title></head><body>
<h1>Willkommen zurück</h1>
<form>
  <label for="benutzer">Benutzer</label>
  <input id="benutzer">
  <label for="passwort">Passwort</label>
  <input id="passwort" type="password">
  <button id="anmelden" type="submit">Anmelden</button>
</form>
<p id="gruss" data-erscheint-nach="id=anmelden" data-nur-wenn="benutzer=anna; passwort=geheim">Hallo anna</p>
<p id="fehler" data-erscheint-nach="id=anmelden" data-nur-wenn="passwort!=geheim">Passwort ist falsch</p>
</body></html>
```

```python check
pruefe(len(tests) == 1 and alle_gruen(), f"Noch rot: {rote()}")
pruefe(rote_auf("login.html", {">Hallo anna<": ">Fehler 500<"}), "Der Test prüft den Gruß nicht mehr.")
```

```robot loesung
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Anmelden zeigt den Gruß
    New Page     login.html
    Fill Text    id=benutzer    anna
    Fill Text    id=passwort    geheim
    Click        id=anmelden
    Get Text     id=gruss    ==    Hallo anna
```

```robot falsch
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Anmelden zeigt den Gruß
    New Page     login.html
    Fill Text    id=benutzer    anna
    Fill Text    id=passwort    geheim
    Click        id=anmelden
```

```robot falsch
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Anmelden zeigt den Gruß
    New Page     login.html
    Fill Text    id=benutzer    anna
    Fill Text    id=passwort    geheim
    Click        id=anmelden
    Get Text     id=gruss    ==    Hallo
```
