---
titel: Ausgabe und Kommentare
dauer_min: 25
version: 1
fuehrt_ein: [print, strings, kommentare]
ziele:
  - Mit print() Text auf den Bildschirm bringen
  - Text richtig in Anführungszeichen setzen und Syntaxfehler reparieren
  - Mit # Notizen schreiben und Zeilen abschalten
---

## Von oben nach unten {id=von-oben-nach-unten typ=info niveau=einstieg}

Ein Python-Programm ist eine Reihe von **Anweisungen**, meist eine pro Zeile. Python führt sie von oben nach unten aus, eine nach der anderen. Liegt ein Programm in einer eigenen Datei, heißt es auch **Skript**.

Die erste **Funktion**, die du brauchst, ist `print()`. Eine Funktion ist ein fertiger Befehl, erkennbar an den runden Klammern. `print()` zeigt an, was in den Klammern steht:

```python
print("Test startet")
print("Test fertig")
```

Auf dem Bildschirm erscheint:

```ausgabe
Test startet
Test fertig
```

Bei Robot Framework ist es genauso: Ein Test besteht aus Schritten, die nacheinander ablaufen.

## Text und Notizen {id=text-und-notizen typ=info}

Text heißt in Python **String**. Ein String steht immer in Anführungszeichen. Ob doppelte `"…"` oder einfache `'…'`, ist egal. Wichtig ist nur: Anfang und Ende passen zusammen.

`print()` zeigt den Text **ohne** die Anführungszeichen an.

Alles hinter einem `#` ist ein **Kommentar**. Python überspringt ihn. Kommentare sind Notizen für Menschen: Was macht der Code, und warum?

```python
# Prüft, ob die Anmeldung klappt
print('Anmeldung startet')   # einfache Anführungszeichen gehen auch
```

```markdown hintergrund
Warum überhaupt Anführungszeichen? Ohne sie hält Python ein Wort für einen **Namen**, also für etwas, das vorher irgendwo festgelegt sein müsste. `print(Test)` endet deshalb mit der Meldung `NameError: name 'Test' is not defined`. Mit Anführungszeichen ist klar: Das ist einfach Text.
```

## Farben im Editor {id=farben-im-editor typ=info niveau=einstieg,basis}

Der Editor färbt Code ein. So siehst du auf einen Blick, was was ist:

```python
print("Login startet")   # Notiz für Menschen
```

- Grün: Text in Anführungszeichen
- Grau und schräg: ein Kommentar
- Gelb: `print`

Fehlt ein Anführungszeichen, wird der Rest der Zeile grün:

```python
print("Login startet)   # Notiz für Menschen
```

Ist plötzlich viel zu viel grün, fehlt meist ein Anführungszeichen. Jeder Code-Editor färbt so, auch VS Code.

## Was gibt der Code aus? {id=was-gibt-der-code-aus typ=vorhersage}

Lies den Code. Tippe ein, was er ausgibt: eine Zeile pro `print()`, so wie sie auf dem Bildschirm erscheint. Dann führst du ihn aus und vergleichst.

```python code
# Ablauf des Tests
print("Test startet")
print("Seite öffnen")   # Schritt 1
# print("Screenshot speichern")
print("Test fertig")
```

```text denkfehler
Test startet
Seite öffnen
Screenshot speichern
Test fertig
---
Die Zeile mit `Screenshot speichern` beginnt mit `#`. Sie ist ein Kommentar und läuft nicht.
```

```text denkfehler
Ablauf des Tests
Test startet
Seite öffnen
Test fertig
---
`# Ablauf des Tests` ist ein Kommentar. Python überspringt ihn, er erscheint nicht in der Ausgabe.
```

```text denkfehler
Test startet
Seite öffnen   # Schritt 1
Test fertig
---
Ein `#` mitten in der Zeile beendet den Code. Was dahinter steht, ist Kommentar und erscheint nicht.
```

```text tipp
Geh Zeile für Zeile von oben nach unten. Streich zuerst alle Zeilen, die mit `#` beginnen: Sie laufen nicht.
```

```text tipp
Ein `#` mitten in der Zeile beendet den Code. Übrig bleiben die `print()`-Zeilen, jede schreibt eine Zeile ohne Anführungszeichen.
```

```markdown erklaerung
Nur die drei `print()`-Zeilen ohne `#` davor laufen. Kommentare erscheinen nie in der Ausgabe, egal ob sie am Zeilenanfang oder hinter dem Code stehen.
```

## Mehrere Teile in einem print() {id=mehrere-teile typ=vorhersage niveau=einstieg}

In `print()` kannst du mehrere Teile mit Komma trennen. Was gibt dieser Code aus?

```python code
print("Umgebung:", "INT")
print()
print("Status:", "gruen")
```

```text denkfehler
Umgebung:INT

Status:gruen
---
`print()` setzt zwischen die Teile automatisch ein **Leerzeichen**.
```

```text denkfehler
Umgebung: INT
Status: gruen
---
`print()` ohne Inhalt gibt eine **leere Zeile** aus.
```

```text tipp
Drei `print()`-Zeilen ergeben drei Zeilen Ausgabe, auch die mittlere.
```

```text tipp
Stehen mehrere Teile mit Komma in einem `print()`, setzt Python ein Leerzeichen dazwischen. Ein leeres `print()` schreibt eine leere Zeile.
```

```markdown erklaerung
Teile mit Komma erscheinen mit einem Leerzeichen dazwischen. Ein leeres `print()` macht eine Leerzeile.
```

## Fehler finden: Anführungszeichen fehlt {id=fehler-finden-anfuehrungszeichen typ=bug}

Der Code startet nicht. Python meldet einen **Syntaxfehler**: Etwas ist falsch geschrieben. Deshalb läuft nicht einmal die erste Zeile.

**Aufgabe:** Führe den Code aus und lies die Meldung. Sie nennt die Zeile mit dem Fehler. Repariere ihn, sodass beide Zeilen erscheinen.

```python start
print("Test startet")
print("Test fertig)
```

```text tipp
Ein String braucht ein Anführungszeichen am Anfang **und** am Ende.
```

```text tipp
In Zeile 2 fehlt das schließende Anführungszeichen vor der Klammer: `print("Test fertig")`
```

```python check
zeilen = ausgabe.splitlines()
pruefe("Test startet" in zeilen, "Die Zeile Test startet fehlt in der Ausgabe.")
pruefe("Test fertig" in zeilen, "Die Zeile Test fertig fehlt noch oder ist anders geschrieben.")
```

```python loesung
print("Test startet")
print("Test fertig")
```

```python falsch
print("Test startet")
```

```python falsch
print("Test startet")
print("Test fertig')
```

```python falsch
print("Test startet")
print("Test fertig)")
```

```markdown merksatz
Ein Syntaxfehler heißt: Python versteht die Schreibweise nicht und startet gar nicht erst. Die Meldung nennt die Zeile. Der Fehler steckt dort oder kurz davor.
```

## Debug-Ausgabe abschalten {id=debug-ausgabe-abschalten typ=aendern}

Beim Testen hast du eine Zusatzausgabe eingebaut. Jetzt stört sie.

**Aufgabe:** Schalte die Zeile mit `Debug` ab, ohne sie zu löschen: Mach sie zum Kommentar. Danach erscheinen nur noch die beiden anderen Zeilen.

```python start
print("Anmeldung als testuser")
print("Debug: Server antwortet in 230 ms")
print("Anmeldung erfolgreich")
```

```text tipp
Alles hinter einem `#` überspringt Python.
```

```text tipp
Setz das `#` ganz an den Anfang der Zeile, vor `print`, nicht in die Anführungszeichen.
```

```python check
zeilen = ausgabe.splitlines()
treffer = []
for z in zeilen:
    treffer.append("Debug" in z)
pruefe(not any(treffer), "Die Debug-Zeile erscheint noch. Setz ein # an den Anfang der Zeile, vor print.")
pruefe(zeilen == ["Anmeldung als testuser", "Anmeldung erfolgreich"], "Die beiden anderen Zeilen sollen unverändert erscheinen.")
abgeschaltet = []
for z in code.splitlines():
    if z.strip().startswith("#") and "Debug" in z:
        abgeschaltet.append(z)
pruefe(abgeschaltet, "Lösch die Debug-Zeile nicht, mach sie mit # zum Kommentar. Dann kannst du sie später wieder einschalten.")
```

```python loesung
print("Anmeldung als testuser")
# print("Debug: Server antwortet in 230 ms")
print("Anmeldung erfolgreich")
```

```python falsch
print("Anmeldung als testuser")
print("Anmeldung erfolgreich")
```

```python falsch
print("Anmeldung als testuser")
print("# Debug: Server antwortet in 230 ms")
print("Anmeldung erfolgreich")
```

```python falsch
print("Anmeldung als testuser")
print("Debug: Server antwortet in 230 ms")
# print("Anmeldung erfolgreich")
```

```markdown merksatz
Ein `#` am Zeilenanfang schaltet eine Zeile ab, ohne sie zu löschen. Steht das `#` in den Anführungszeichen, ist es nur ein Zeichen im Text.
```

## Testprotokoll ausgeben {id=testprotokoll-ausgeben typ=schreiben}

**Aufgabe:** Gib genau dieses Protokoll aus:

```ausgabe
Test: Anmeldung
Schritt 1: Seite öffnen
Schritt 2: Benutzer anmelden
Ergebnis: PASS
```

```python start-einstieg
# Testprotokoll für die Anmeldung
print("Test: Anmeldung")
print("Schritt 1: ___")
print(___)
print("Ergebnis:", ___)
```

```python start
# Testprotokoll für die Anmeldung
print("Test: Anmeldung")
```

```python start-sicher
# Dein Code
```

```text tipp
Jede Zeile der Ausgabe ist ein eigenes `print()`.
```

```text tipp
Doppelpunkt und Leerzeichen gehören mit in den Text: `print("Schritt 1: Seite öffnen")`
```

```text tipp
Die Reihenfolge der `print()`-Zeilen ist die Reihenfolge der Ausgabe.
```

```python check
erwartet = ["Test: Anmeldung", "Schritt 1: Seite öffnen", "Schritt 2: Benutzer anmelden", "Ergebnis: PASS"]
zeilen = []
for z in ausgabe.splitlines():
    if z.strip():
        zeilen.append(z.rstrip())
for soll in erwartet:
    pruefe(soll in zeilen, f"Die Zeile {soll} fehlt noch oder ist anders geschrieben. Achte auf Doppelpunkt und Leerzeichen.")
pruefe(zeilen == erwartet, "Alle Zeilen sind da, aber Reihenfolge oder Anzahl stimmen nicht. Python arbeitet von oben nach unten.")
```

```python loesung
# Testprotokoll für die Anmeldung
print("Test: Anmeldung")
print("Schritt 1: Seite öffnen")
print("Schritt 2: Benutzer anmelden")
print("Ergebnis:", "PASS")
```

```python falsch
print("Test: Anmeldung")
print("Schritt 1: Seite öffnen")
print("Schritt 2: Benutzer anmelden")
print("Ergebnis:PASS")
```

```python falsch
print("Test: Anmeldung")
print("Schritt 2: Benutzer anmelden")
print("Schritt 1: Seite öffnen")
print("Ergebnis: PASS")
```

```python richtig
print("Test: Anmeldung")
print("Schritt 1: Seite öffnen")
print("Schritt 2: Benutzer anmelden")
print("Ergebnis: PASS")
```

```markdown merksatz
Ein `print()` pro Zeile. Was in den Anführungszeichen steht, erscheint genau so, mit jedem Leerzeichen.
```

## Herausforderung: Anführungszeichen im Text {id=herausforderung-anfuehrungszeichen-im-text typ=schreiben niveau=sicher}

Testprotokolle zeigen oft Text in Anführungszeichen.

**Aufgabe:** Gib genau diese zwei Zeilen aus, mit einem **einzigen** `print()`:

```ausgabe
Klicke auf "Anmelden"
Erwartet: 'Willkommen'
```

```python start
# Dein Code
```

```text tipp
Doppelte Anführungszeichen im Text? Dann setz den Text außen in einfache: `'Klicke auf "Anmelden"'`
```

```text tipp
Einen Zeilenumbruch im Text schreibst du als `\n`. Ein Anführungszeichen, das wie der Rand aussieht, bekommt einen Backslash davor: `\'`
```

```python check
zeilen = ausgabe.splitlines()
pruefe('Klicke auf "Anmelden"' in zeilen, 'Die Zeile Klicke auf "Anmelden" fehlt, mit den doppelten Anführungszeichen.')
pruefe("Erwartet: 'Willkommen'" in zeilen, "Die Zeile Erwartet: 'Willkommen' fehlt, mit den einfachen Anführungszeichen.")
pruefe(zeilen == ['Klicke auf "Anmelden"', "Erwartet: 'Willkommen'"], "Gib genau diese zwei Zeilen aus, in dieser Reihenfolge.")
anzahl = aufrufe("print")
pruefe(anzahl == 1, f"Du nutzt {anzahl}-mal print(). Schaffst du es mit einem einzigen?")
```

```python loesung
print('Klicke auf "Anmelden"\nErwartet: \'Willkommen\'')
```

```python falsch
print('Klicke auf "Anmelden"')
print("Erwartet: 'Willkommen'")
```

```python falsch
print('Klicke auf "Anmelden"', "Erwartet: 'Willkommen'")
```

```python falsch
print("Klicke auf Anmelden\nErwartet: Willkommen")
```

```python richtig
print("Klicke auf \"Anmelden\"\nErwartet: 'Willkommen'")
```

```markdown merksatz
Innen andere Anführungszeichen als außen, oder ein `\` davor. `\n` im Text macht einen Zeilenumbruch.
```

## Wofür in Robot Framework? {id=wofuer-in-robot-framework typ=robot}

Befehle heißen in Robot Framework Keywords. Das `print()` von Robot ist das Keyword Log To Console: Der Text erscheint in der Konsole, dem Fenster, in dem der Test läuft. Log schreibt Text ins Testprotokoll (`log.html`), das du dir nach dem Lauf im Browser ansiehst. Kommentare beginnen auch hier mit `#`.

```robot
*** Test Cases ***
Anmeldung prüfen
    # Schritt 1: Seite öffnen
    Log To Console    Test startet
    Log    Anmeldung erfolgreich
```

Ein großer Unterschied: In Robot Framework steht Text ohne Anführungszeichen. Dafür trennen mindestens zwei Leerzeichen den Befehl vom Text. Hinter dem Keyword `Log To Console` steckt übrigens eine Python-Funktion, die genau das tut, was hier `print()` tut.

## Wiederholung {typ=karten}

```python karte
print("A")
# print("B")
print("C")
```

```python karte
print("Status:", "rot")
print()
print("Ende")
```

```python karte
print('Er sagt "Hallo"')
```

## Einstufung: Ausgabe vorhersagen {id=einstufung-ausgabe-vorhersagen typ=vorhersage zweck=einstufung}

Was gibt der Code aus?

```python code
# print("Start")
print("Schritt", "1")
print('Fertig')   # Ende
```

```text denkfehler
Start
Schritt 1
Fertig
---
Die erste Zeile ist ein Kommentar und läuft nicht.
```

```text denkfehler
Schritt1
Fertig
---
`print()` setzt zwischen Teile mit Komma ein Leerzeichen.
```

## Einstufung: Syntaxfehler reparieren {id=einstufung-syntaxfehler-reparieren typ=bug zweck=einstufung}

**Aufgabe:** Der Code startet nicht. Repariere ihn, sodass beide Zeilen erscheinen.

```python start
print("Test startet')
print("Test fertig")
```

```python check
zeilen = ausgabe.splitlines()
pruefe("Test startet" in zeilen, "Die Zeile Test startet fehlt noch.")
pruefe("Test fertig" in zeilen, "Die Zeile Test fertig fehlt noch.")
```

```python loesung
print("Test startet")
print("Test fertig")
```

```python falsch
print("Test fertig")
```

```python falsch
print('Test startet")
print("Test fertig")
```
