---
id: e-l03
titel: Fehler sind normal
stufe: 0
block: 0
block_titel: Einführung
nummer: 3
dauer_min: 15
version: 1
art: einfuehrung
fuehrt_ein: []
braucht: []
ziele:
  - Eine Fehlermeldung lesen: Hinweis, markierte Zeile und Fehlerart
  - Syntaxfehler und Tippfehler finden und reparieren
  - Die Sonderzeichen für Code auf der Tastatur finden
---

## Eine Fehlermeldung lesen {id=fehlermeldung-lesen typ=info}

Wer programmiert, sieht ständig Fehlermeldungen, auch nach Jahren. Eine Fehlermeldung ist kein Urteil, sondern ein Hinweis, wo es hakt. In der Werkbank liest du sie in drei Schritten:

1. **Hinweis auf Deutsch:** Das Protokoll sagt in einem Satz, was los ist, und nennt die Zeile.
2. **Markierte Zeile:** Im Editor ist die Zeile rot unterschlängelt. Zeigst du mit der Maus darauf, steht der Hinweis dort noch einmal.
3. **Meldung von Python:** Unter „Traceback“ steht die Originalmeldung auf Englisch. Die wichtigste Zeile ist die letzte: vorn die **Fehlerart**, dahinter die Beschreibung.

So sieht die Meldung von Python aus, wenn in Zeile 2 ein Anführungszeichen fehlt:

```text
  File "<dein_code>", line 2
    print("Test fertig)
          ^
SyntaxError: unterminated string literal (detected at line 2)
```

`SyntaxError` ist die Fehlerart, `line 2` die Zeile. Das Englisch musst du nicht ganz verstehen: Fehlerart und Zeile reichen meist.

## Abbruch mitten im Programm {id=abbruch typ=bug}

Läuft ein Programm los und stößt auf einen Fehler, **bricht es ab**. Was vor der Zeile mit dem Fehler stand, ist schon erledigt und steht in der Ausgabe. Was danach kommt, läuft nicht mehr.

**Aufgabe:** Führe den Code aus. Schau, welche Zeile noch in der Ausgabe steht und welche Zeile markiert ist. Repariere den Fehler, sodass alle drei Zeilen erscheinen.

```python start
print("Seite öffnen")
Print("Anmelden")
print("Abmelden")
```

```text tipp
Die erste Zeile steht schon in der Ausgabe, die zweite ist markiert. Der Fehler steckt also in Zeile 2. Die Fehlerart ist `NameError`: Python kennt einen Namen nicht.
```

```text tipp
Python unterscheidet Groß- und Kleinschreibung. Die Funktion heißt `print`, klein geschrieben.
```

```python check
zeilen = [z.strip() for z in ausgabe.splitlines() if z.strip()]
pruefe("Anmelden" in zeilen, "Die Zeile Anmelden fehlt noch. Was ist in Zeile 2 anders als in den anderen Zeilen?")
pruefe(zeilen == ["Seite öffnen", "Anmelden", "Abmelden"], "Alle drei Zeilen sollen erscheinen, in dieser Reihenfolge.")
```

```python loesung
print("Seite öffnen")
print("Anmelden")
print("Abmelden")
```

```python falsch
print("Seite öffnen")
print("Abmelden")
```

```python falsch
print("Seite öffnen")
Print("Anmelden")
```

```markdown merksatz
Ein Abbruch passiert mitten im Lauf: Alles vor der markierten Zeile ist schon gelaufen. Der Fehler steckt in der markierten Zeile.
```

## Syntaxfehler: Es läuft gar nichts {id=syntaxfehler typ=bug}

Ein **Syntaxfehler** heißt: Python versteht die Schreibweise nicht. Dann startet das Programm gar nicht erst, auch die Zeilen davor laufen nicht. Das Protokoll zeigt „Der Code startet nicht“.

**Aufgabe:** Führe den Code aus. Diesmal ist die Ausgabe leer, obwohl Zeile 1 in Ordnung ist. Repariere den Fehler, sodass beide Zeilen erscheinen.

```python start
print("Test gestartet")
print("Test bestanden"
```

```text tipp
Die Meldung nennt Zeile 2. Zähl dort die Klammern: Jede öffnende `(` braucht eine schließende `)`.
```

```text tipp
Am Ende von Zeile 2 fehlt die schließende Klammer: `print("Test bestanden")`
```

```python check
zeilen = [z.strip() for z in ausgabe.splitlines() if z.strip()]
pruefe(zeilen == ["Test gestartet", "Test bestanden"], "Beide Zeilen sollen erscheinen: erst Test gestartet, dann Test bestanden.")
```

```python loesung
print("Test gestartet")
print("Test bestanden")
```

```python falsch
print("Test gestartet")
```

```python falsch
print("Test gestartet")
print("Test bestanden"))
```

```markdown merksatz
Syntaxfehler: Nichts läuft, die Ausgabe bleibt leer. Abbruch: Alles bis zur markierten Zeile ist gelaufen.
```

## Typische Tippfehler {id=typische-tippfehler typ=info}

Die meisten Fehler am Anfang sind kleine Tippfehler. Diese fünf kommen am häufigsten vor:

| So nicht | So richtig | Was passiert |
| --- | --- | --- |
| `Print("Hallo")` | `print("Hallo")` | Groß und klein sind für Python verschieden: `NameError` |
| `prnt("Hallo")` | `print("Hallo")` | Ein Buchstabe fehlt: `NameError` |
| `print("Hallo)` | `print("Hallo")` | Das Anführungszeichen am Ende fehlt: `SyntaxError` |
| `print(„Hallo“)` | `print("Hallo")` | Schräge Anführungszeichen aus Word oder Teams kennt Python nicht: `SyntaxError` |
| `print("Hallo")` mit Leerzeichen davor | `print("Hallo")` ganz links | Ein Leerzeichen am Zeilenanfang: Python meldet eine falsche Einrückung, `IndentationError` |

Code, den du aus einem Chat oder einer E-Mail kopierst, bringt oft schräge Anführungszeichen mit. Tippe sie im Editor dann neu.

## Sonderzeichen auf der Tastatur {id=sonderzeichen typ=info}

Code braucht Zeichen, die man sonst selten tippt. So findest du sie auf einer deutschen Tastatur:

| Zeichen | Windows | Mac |
| --- | --- | --- |
| `"` gerades Anführungszeichen | Umschalt + 2 | Umschalt + 2 |
| `'` einfaches Anführungszeichen | Umschalt + # | Umschalt + # |
| `(` und `)` runde Klammern | Umschalt + 8 und 9 | Umschalt + 8 und 9 |
| `[` und `]` eckige Klammern | AltGr + 8 und 9 | Option + 5 und 6 |
| `{` und `}` geschweifte Klammern | AltGr + 7 und 0 | Option + 8 und 9 |
| `#` Raute | Taste # links neben Enter | Taste # links neben Enter |
| `_` Unterstrich | Umschalt + Minus | Umschalt + Minus |
| `=` Gleichheitszeichen | Umschalt + 0 | Umschalt + 0 |
| `%` Prozent | Umschalt + 5 | Umschalt + 5 |
| `\` Backslash | AltGr + ß | Option + Umschalt + 7 |

Unter Windows geht statt `AltGr` auch `Strg` + `Alt`. Die Option-Taste auf dem Mac trägt auch die Aufschrift `alt` oder `⌥`. Eckige und geschweifte Klammern brauchst du ab Lektion 4, du musst sie dir jetzt nicht merken.

## Drei Fehler nacheinander {id=drei-fehler typ=bug}

In diesem Programm stecken drei Fehler. Python meldet immer nur einen auf einmal: zuerst Syntaxfehler, danach Abbrüche. Du reparierst also einen, führst aus und liest die nächste Meldung.

**Aufgabe:** Repariere das Programm, sodass alle vier Zeilen erscheinen.

```python start
print("Testlauf startet")
Print("Seite öffnen")
print(„Anmelden“)
print("Testlauf fertig"
```

```text tipp
Fang mit der Zeile an, die die Meldung nennt. Nach jeder Reparatur führst du neu aus.
```

```text tipp
Zeile 3 hat schräge Anführungszeichen, Zeile 4 eine fehlende Klammer, Zeile 2 ein großes P.
```

```python check
zeilen = [z.strip() for z in ausgabe.splitlines() if z.strip()]
erwartet = ["Testlauf startet", "Seite öffnen", "Anmelden", "Testlauf fertig"]
for soll in erwartet:
    pruefe(soll in zeilen, f"Die Zeile {soll} fehlt noch.")
pruefe(zeilen == erwartet, "Alle vier Zeilen sollen erscheinen, in dieser Reihenfolge.")
```

```python loesung
print("Testlauf startet")
print("Seite öffnen")
print("Anmelden")
print("Testlauf fertig")
```

```python falsch
print("Testlauf startet")
Print("Seite öffnen")
print("Anmelden")
print("Testlauf fertig")
```

```python falsch
print("Testlauf startet")
print("Seite öffnen")
print("Testlauf fertig")
```

```markdown merksatz
Ein Fehler nach dem anderen: Meldung lesen, Zeile reparieren, neu ausführen. Mehrere Anläufe sind ganz normal.
```

## Wenn ein Robot-Test rot wird {id=robot-framework typ=robot}

Auch Robot-Tests scheitern, und auch dort liest du zuerst die Meldung. In der Konsole steht hinter dem Test **FAIL**, darunter eine kurze Meldung:

```text
Anmeldung prüfen                                    | FAIL |
No keyword with name 'Melde Benutzr An' found.
```

Das ist ein Tippfehler im Namen eines Keywords, genau wie `Print` statt `print`. Im Testprotokoll `log.html` ist das Keyword, das gescheitert ist, rot markiert, mit derselben Meldung. Der Weg ist immer gleich: Meldung lesen, Stelle finden, reparieren, neu starten.

## Wiederholung {typ=karten}

```python karte
print("Seite öffnen")
print("Anmelden")
```

```python karte
print("Testlauf startet")
print("Testlauf fertig")
```
