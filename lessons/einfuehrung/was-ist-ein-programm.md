---
titel: Was ist ein Programm?
dauer_min: 15
version: 2
art: einfuehrung
fuehrt_ein: []
ziele:
  - Erklären, was Code, Programm, Skript und Anweisung sind
  - Mit der Funktion print() eine Ausgabe erzeugen
  - In einem Robot-Test die Keywords erkennen
---

## Ein Programm ist eine Liste von Aufträgen {id=programm typ=info}

Ein **Programm** ist eine Liste von Aufträgen an den Computer. Jeder Auftrag heißt **Anweisung**, meist steht eine pro Zeile. Den Text, aus dem ein Programm besteht, nennt man **Code**.

```python
print("Testlauf startet")
print("Anmeldung prüfen")
print("Testlauf fertig")
```

```markdown hintergrund
Python ist eine **Programmiersprache**: eine Schreibweise, die Menschen lesen und der Computer ausführen kann. Robot Framework, mit dem Tests geschrieben werden, ist selbst in Python gebaut. Darum lernst du zuerst Python.
```

## Was gibt der Code aus? {id=was-gibt-der-code-aus typ=vorhersage}

**Ausführen** heißt: Der Computer arbeitet die Anweisungen ab, von oben nach unten, eine nach der anderen. Was das Programm dabei anzeigt, heißt **Ausgabe**.

Lies den Code und tippe ins Feld „Deine Vorhersage“, was er ausgibt: eine Zeile pro Anweisung. Klick dann auf „Ausführen und vergleichen“.

```python code
print("Browser öffnen")
print("Benutzer anmelden")
print("Abmelden")
```

```text denkfehler
print("Browser öffnen")
print("Benutzer anmelden")
print("Abmelden")
---
Die Ausgabe zeigt nur, was zwischen den Anführungszeichen steht. `print`, Klammern und Anführungszeichen erscheinen nicht.
```

```text denkfehler
Abmelden
Benutzer anmelden
Browser öffnen
---
Python arbeitet von oben nach unten. Die erste Zeile im Code ist auch die erste Zeile der Ausgabe.
```

```text tipp
Jede `print`-Zeile schreibt eine Zeile, von oben nach unten. Drei Zeilen Code ergeben drei Zeilen Ausgabe.
```

```text tipp
In die Ausgabe kommt nur der Text zwischen den Anführungszeichen, ohne `print`, Klammern und Anführungszeichen.
```

```markdown erklaerung
Python führt die drei Anweisungen von oben nach unten aus. Jede zeigt eine Zeile an, ohne `print` und ohne Anführungszeichen.
```

## Funktionen: Befehle mit Klammern {id=funktionen typ=info}

`print` ist eine **Funktion**: ein fertiger Befehl, den Python mitbringt. Du erkennst eine Funktion an den runden Klammern hinter dem Namen. Was in den Klammern steht, gibst du ihr mit, und `print()` zeigt es an.

```python
print("Hallo Team")
```

Die ganze Zeile ist eine Anweisung: Sie ruft die Funktion `print()` auf. Text steht in **Anführungszeichen**. So weiß Python, dass `Hallo Team` kein Befehl ist, sondern einfach Text, der genau so erscheinen soll.

Der Computer nimmt alles wörtlich. Er rät nicht, was du meinst: Schon ein falscher Buchstabe, und er versteht die Anweisung nicht. Wie du solche Fehler schnell findest, zeigt die dritte Lektion der Einführung.

```markdown hintergrund
Python bringt viele Funktionen mit, `print()` ist nur die erste. Später schreibst du auch eigene Funktionen. Robot Framework kennt dasselbe Prinzip, dort heißen die Befehle **Keywords**. Mehr dazu im letzten Schritt.
```

## Lücke füllen: dein erster Code {id=erste-luecke typ=luecke}

Rechts steht jetzt ein Editor. Über ihm steht `dein_code.py`: Ein Programm in einer eigenen Datei heißt **Skript**, Python-Skripte enden auf `.py`.

**Aufgabe:**

1. Ersetze die drei Unterstriche `___` durch `Hallo Team`.
2. Klick auf „Ausführen“.
3. Steht im Protokoll unter dem Code **PASS**, ist die Aufgabe gelöst.

```python start
print("___")
```

```text tipp
Markier die drei Unterstriche und tippe an ihrer Stelle `Hallo Team`. Die Anführungszeichen bleiben stehen.
```

```text tipp
So sieht die fertige Zeile aus: `print("Hallo Team")`
```

```python check
pruefe(ausgabe.strip() != "", "Es erscheint noch keine Ausgabe. Steht print noch da?")
pruefe(ausgabe.strip() == "Hallo Team", f"Die Ausgabe ist {ausgabe.strip()}. Sie soll genau Hallo Team sein, mit großem H und großem T.")
```

```python loesung
print("Hallo Team")
```

```python falsch
print("hallo team")
```

```python falsch
print("Hallo")
```

```markdown merksatz
`print()` zeigt genau den Text zwischen den Anführungszeichen, Buchstabe für Buchstabe.
```

## Selbst schreiben: eine zweite Anweisung {id=zweite-anweisung typ=schreiben}

**Aufgabe:** Das Programm gibt schon `Test gestartet` aus. Schreib in die Zeile darunter eine zweite Anweisung, die `Test bestanden` ausgibt.

```python start
print("Test gestartet")
```

```text tipp
Die neue Zeile sieht aus wie die erste, nur mit anderem Text.
```

```text tipp
Klick ans Ende der ersten Zeile, drück `Enter` und tippe: `print("Test bestanden")`
```

```python check
zeilen = zeilen_von(ausgabe)
pruefe("Test gestartet" in zeilen, "Die Zeile Test gestartet soll stehen bleiben.")
pruefe("Test bestanden" in zeilen, "Die Zeile Test bestanden fehlt noch oder ist anders geschrieben.")
pruefe(zeilen == ["Test gestartet", "Test bestanden"], "Erst Test gestartet, dann Test bestanden: Python arbeitet von oben nach unten.")
```

```python loesung
print("Test gestartet")
print("Test bestanden")
```

```python falsch
print("Test bestanden")
```

```python falsch
print("Test bestanden")
print("Test gestartet")
```

```python falsch
print("Test gestartet")
print("Test Bestanden")
```

```python richtig
print("Test gestartet")
print('Test bestanden')
```

```markdown merksatz
Eine Anweisung pro Zeile. Die Reihenfolge der Zeilen ist die Reihenfolge der Ausgabe.
```

## Und in Robot Framework? {id=robot-framework typ=robot}

So sieht ein Robot-Test aus. Tests wie diesen schreibst du am Ende des Wegs selbst:

```robot
*** Test Cases ***
Anmeldung prüfen
    Log To Console    Testlauf startet
    Öffne Stage Client
    Melde Benutzer An
    Log    Anmeldung erfolgreich
```

Auch ein Robot-Test ist eine Liste von Anweisungen, die von oben nach unten ablaufen. Jede Zeile beginnt mit einem **Keyword**: einem Befehl, so wie eine Funktion in Python.

- `Log To Console` zeigt Text in der **Konsole** an, dem Fenster, in dem der Testlauf seine Meldungen zeigt. Es tut also dasselbe wie `print()`.
- `Log` schreibt Text ins **Testprotokoll**, die Seite `log.html`, die du nach dem Lauf im Browser öffnest.
- Keywords wie `Melde Benutzer An` baut sich das Team selbst, oft in Python. Genau dahin führt dieser Weg.

**Was nimmt dir so ein Test ab?** Von Hand heißt der Test oben: Stage Client starten, Benutzer eintippen, nachsehen, ob die Anmeldung klappt. Das dauert ein paar Minuten, und zwar nach jedem Release und auf jeder Umgebung.

Als Robot-Test stehen dieselben Schritte einmal aufgeschrieben da. Ein Rechner führt sie automatisch aus, etwa jede Nacht, ohne dass jemand zusieht. Das Testprotokoll zeigt danach, was passiert ist; scheitert ein Schritt, steht dort, welcher.

Ein Test prüft nur, was in ihm steht. Neues und Unerwartetes findet weiterhin ein Mensch, der sich die Anwendung ansieht.

## Wiederholung {typ=karten}

```python karte
print("Eins")
print("Zwei")
```

```python karte
print("Login")
print("Suche")
print("Logout")
```
