---
id: s2-b04-l01
titel: IF, FOR und TRY – entscheiden, wiederholen, Fehler abfangen
stufe: 2
block: 4
block_titel: Ablauf und Organisation
nummer: 1
dauer_min: 35
version: 2
fuehrt_ein: [rf-kontrollfluss]
braucht: [print, strings, kommentare, variablen, zahlen, rechnen, bool, type, typumwandlung, objekte, methoden, f-strings, listen, index, len, in, listen-aendern, slicing, dict, get, tupel, sets, verschachtelt, vergleiche, bool-logik, if, einrueckung, for, range, while, schleifen-steuerung, zaehlmuster, assert, comprehensions, funktionen, return, parameter, scope, module, eigene-module, rf-testfall, rf-libraries, rf-ausfuehren, rf-log, rf-variablen, rf-listen-dicts, rf-gueltigkeit, rf-umgebungen, rf-keywords, rf-argumente, rf-resources, rf-projekt]
ziele:
  - Mit FOR über Listen und Zahlenbereiche laufen
  - Mit IF, ELSE IF und ELSE Schritte nur unter Bedingungen ausführen
  - Erwartete Fehler mit TRY und EXCEPT abfangen
---

## Ablauf steuern {id=ablauf-steuern typ=info}

Robot Framework kennt dieselben Bausteine wie Python, nur in großen Buchstaben und mit `END`:

```robot
*** Test Cases ***
Umgebungen prüfen
    FOR    ${umgebung}    IN    DEV    QA    PROD
        Log To Console    prüfe ${umgebung}
    END
    FOR    ${i}    IN RANGE    3
        Log To Console    Versuch ${i}
    END
    VAR    ${treffer}    ${5}
    IF    ${treffer} > 3
        Log To Console    viele Treffer
    ELSE IF    ${treffer} > 0
        Log To Console    wenige Treffer
    ELSE
        Log To Console    keine Treffer
    END
    TRY
        Should Be Equal    1    2
    EXCEPT    1 != 2
        Log To Console    erwarteter Fehler
    END
```

- `FOR … IN …` läuft über die Werte dahinter, `IN RANGE 3` über 0, 1, 2. Mit einer Liste: `FOR    ${u}    IN    @{UMGEBUNGEN}`.
- `IF` wertet seine Bedingung wie Python aus. `ELSE IF` und `ELSE` sind optional. Kurze Fälle passen in eine Zeile: `IF    ${i} == 1    CONTINUE`.
- `TRY` fängt Fehler ab. Hinter `EXCEPT` steht die erwartete Meldung; mit `type=GLOB` darf sie `*` enthalten, mit `AS    ${fehler}` speicherst du sie. `FINALLY` läuft immer.
- Jeder Block endet mit `END`. Die Schritte darin sind eingerückt, damit man es sieht.

```markdown hintergrund
`BREAK` beendet eine Schleife, `CONTINUE` springt zum nächsten Durchlauf. `WHILE    ${bedingung}` wiederholt, solange die Bedingung gilt; nach 10 000 Durchläufen bricht Robot Framework ab.

In Tests sind Schleifen und Bedingungen sparsam am besten. Gehört Logik in die Tests, liegt sie meist besser in einem Keyword oder in einer Python-Library (Block „Eigene Python-Libraries“).
```

## Was zeigt die Konsole? {id=was-zeigt-die-konsole typ=vorhersage sprache=robot}

```robot code
*** Test Cases ***
Schleife mit Bedingung
    FOR    ${i}    IN RANGE    4
        IF    ${i} == 2    CONTINUE
        Log To Console    ${i}
    END
    Log To Console    fertig
```

```text denkfehler
0
1
2
3
fertig
---
`CONTINUE` überspringt den Rest des Durchlaufs für `2`.
```

```text denkfehler
1
3
4
fertig
---
`IN RANGE    4` zählt wie `range(4)` in Python: 0, 1, 2, 3.
```

```markdown erklaerung
`IN RANGE    4` liefert 0 bis 3. Bei 2 springt `CONTINUE` zum nächsten Durchlauf. Nach der Schleife schreibt der Test `fertig`.
```

## Welcher Zweig läuft? {id=welcher-zweig-laeuft typ=frage}

Was schreibt dieser Test, wenn `${status}` den Wert `503` hat?

```robot
*** Test Cases ***
Status bewerten
    VAR    ${status}    ${503}
    IF    ${status} < 300
        Log To Console    ok
    ELSE IF    ${status} < 500
        Log To Console    Fehler im Aufruf
    ELSE
        Log To Console    Server-Fehler
    END
```

```text wahl-richtig
`Server-Fehler`
```

```text wahl
`Fehler im Aufruf`
---
503 ist nicht kleiner als 500. Die Bedingung von `ELSE IF` gilt nicht.
```

```text wahl
`Fehler im Aufruf` und `Server-Fehler`
---
Von `IF`, `ELSE IF` und `ELSE` läuft höchstens ein Zweig.
```

```markdown erklaerung
Robot Framework prüft die Bedingungen von oben nach unten und nimmt den ersten Zweig, der passt. Für 503 passt keine Bedingung, also läuft `ELSE`.
```

## Wann läuft FINALLY? {id=wann-laeuft-finally typ=frage niveau=einstieg,basis}

Ein `TRY` hat einen `EXCEPT`, der zur Meldung nicht passt. Was passiert mit `FINALLY`?

```text wahl-richtig
`FINALLY` läuft trotzdem, danach ist der Test rot.
```

```text wahl
`FINALLY` läuft nur, wenn kein Fehler auftritt.
---
`FINALLY` läuft immer, mit und ohne Fehler. Dafür ist es da: Aufräumen.
```

```text wahl
Der Test ist grün, weil `TRY` den Fehler abfängt.
---
`TRY` fängt nur Fehler, deren Meldung zu einem `EXCEPT` passt. Alle anderen machen den Test weiter rot.
```

```markdown erklaerung
`EXCEPT` fängt nur passende Meldungen. Passt keine, bleibt der Fehler bestehen. `FINALLY` läuft in jedem Fall, zum Beispiel um eine Testsitzung zu schließen.
```

## Die Schleife beenden {id=die-schleife-beenden typ=luecke sprache=robot}

**Aufgabe:** Die Schleife soll jede Umgebung in die Konsole schreiben. Ersetze die Lücke.

```robot start
*** Variables ***
@{UMGEBUNGEN}    DEV    QA    PROD

*** Test Cases ***
Alle Umgebungen
    FOR    ${umgebung}    IN    @{UMGEBUNGEN}
        Log To Console    prüfe ${umgebung}
    ___
```

```text tipp
Jeder Block in Robot Framework endet mit demselben Wort.
```

```python check
t = test("Alle Umgebungen")
pruefe(t is not None and t["status"] == "PASS", f"Der Test ist noch rot: {t['message'] if t else ''}")
pruefe(all(f"prüfe {u}" in ausgabe for u in ["DEV", "QA", "PROD"]), "Jede Umgebung soll in der Konsole stehen.")
```

```robot loesung
*** Variables ***
@{UMGEBUNGEN}    DEV    QA    PROD

*** Test Cases ***
Alle Umgebungen
    FOR    ${umgebung}    IN    @{UMGEBUNGEN}
        Log To Console    prüfe ${umgebung}
    END
```

```robot falsch
*** Variables ***
@{UMGEBUNGEN}    DEV    QA    PROD

*** Test Cases ***
Alle Umgebungen
    FOR    ${umgebung}    IN    @{UMGEBUNGEN}
        Log To Console    prüfe ${umgebung}
    BREAK
```

```markdown merksatz
`FOR`, `IF`, `WHILE` und `TRY` enden mit `END`. Die Schritte dazwischen sind eingerückt.
```

## Fehler finden: die ganze Liste statt einzelner Werte {id=fehler-finden-ganze-liste typ=bug sprache=robot}

Die Schleife soll jede Umgebung einzeln prüfen, läuft aber nur einmal und prüft dabei die ganze Liste.

**Aufgabe:** Mach den Test grün. Die Prüfung in der Schleife bleibt.

```robot start
*** Variables ***
@{UMGEBUNGEN}    DEV    QA    PROD

*** Test Cases ***
Umgebungen sind Großbuchstaben
    FOR    ${umgebung}    IN    ${UMGEBUNGEN}
        Should Match Regexp    ${umgebung}    ^[A-Z]+$
        Log To Console    ${umgebung} ok
    END
```

```text tipp
Mit `${UMGEBUNGEN}` bekommt `FOR` einen einzigen Wert: die Liste. Ausgepackt wird sie mit einem anderen Zeichen.
```

```python check
t = test("Umgebungen sind Großbuchstaben")
pruefe(t is not None and t["status"] == "PASS", f"Der Test ist noch rot: {t['message'] if t else ''}")
pruefe(all(f"{u} ok" in ausgabe for u in ["DEV", "QA", "PROD"]), "Jede Umgebung soll einzeln geprüft werden.")
pruefe(benutzt(t, "Should Match Regexp"), "Die Prüfung mit Should Match Regexp bleibt.")
```

```robot loesung
*** Variables ***
@{UMGEBUNGEN}    DEV    QA    PROD

*** Test Cases ***
Umgebungen sind Großbuchstaben
    FOR    ${umgebung}    IN    @{UMGEBUNGEN}
        Should Match Regexp    ${umgebung}    ^[A-Z]+$
        Log To Console    ${umgebung} ok
    END
```

```robot falsch
*** Variables ***
@{UMGEBUNGEN}    DEV    QA    PROD

*** Test Cases ***
Umgebungen sind Großbuchstaben
    FOR    ${umgebung}    IN    @{UMGEBUNGEN}
        Log To Console    ${umgebung} ok
    END
```

```markdown merksatz
`FOR … IN    @{LISTE}` läuft über jeden Eintrag. Mit `${LISTE}` gibt es nur einen Durchlauf mit der ganzen Liste.
```

## Status-Codes bewerten {id=status-codes-bewerten typ=schreiben sprache=robot}

**Aufgabe:** Schreib den Test `Codes bewerten`. Er läuft mit `FOR` über die Codes `200`, `404` und `503` und schreibt für jeden Code mit `IF`, `ELSE IF` und `ELSE`: `<code> ok` unter 300, `<code> Aufruf` unter 500, sonst `<code> Server`.

```robot start-einstieg
*** Test Cases ***
Codes bewerten
    FOR    ${code}    IN    200    404    503
        IF    ${code} < ___
            Log To Console    ${code} ok
        ELSE IF    ${code} < 500
            Log To Console    ${code} Aufruf
        ELSE
            Log To Console    ${code} ___
        END
    END
```

```robot start
*** Test Cases ***
Codes bewerten
    FOR    ${code}    IN    200    404    503
        # IF, ELSE IF, ELSE
    END
```

```robot start-sicher
*** Test Cases ***
# Test „Codes bewerten“ mit FOR und IF
```

```text tipp
`IF    ${code} < 300` vergleicht wie Python. Jeder `IF`-Block endet mit `END`, die Schleife auch.
```

```text tipp
Zwei `END` am Schluss: das erste schließt `IF`, das zweite `FOR`.
```

```python check
t = test("Codes bewerten")
pruefe(t is not None, "Der Test soll „Codes bewerten“ heißen.")
pruefe(t["status"] == "PASS", f"Dein Test ist rot: {t['message']}")
zeilen = [z.strip() for z in ausgabe.splitlines()]
for erwartet in ["200 ok", "404 Aufruf", "503 Server"]:
    pruefe(any(z.endswith(erwartet) or z.startswith(erwartet) for z in zeilen), f"In der Konsole fehlt „{erwartet}“.")
pruefe("FOR" in code and "ELSE IF" in code and "ELSE" in code, "Nutze FOR mit IF, ELSE IF und ELSE.")
```

```robot loesung
*** Test Cases ***
Codes bewerten
    FOR    ${code}    IN    200    404    503
        IF    ${code} < 300
            Log To Console    ${code} ok
        ELSE IF    ${code} < 500
            Log To Console    ${code} Aufruf
        ELSE
            Log To Console    ${code} Server
        END
    END
```

```robot richtig
*** Variables ***
@{CODES}    200    404    503

*** Test Cases ***
Codes bewerten
    FOR    ${code}    IN    @{CODES}
        IF    ${code} >= 500
            Log To Console    ${code} Server
        ELSE IF    ${code} >= 300
            Log To Console    ${code} Aufruf
        ELSE
            Log To Console    ${code} ok
        END
    END
```

```robot falsch
*** Test Cases ***
Codes bewerten
    FOR    ${code}    IN    200    404    503
        IF    ${code} < 300
            Log To Console    ${code} ok
        ELSE IF    ${code} < 600
            Log To Console    ${code} Aufruf
        ELSE
            Log To Console    ${code} Server
        END
    END
```

```robot falsch
*** Test Cases ***
Codes bewerten
    FOR    ${code}    IN    200    404    503
        IF    ${code} < 300
            Log To Console    ${code} ok
        END
        IF    ${code} < 500
            Log To Console    ${code} Aufruf
        ELSE
            Log To Console    ${code} Server
        END
    END
```

```markdown merksatz
`FOR` wiederholt, `IF` entscheidet. Jeder Block endet mit `END`, verschachtelte Blöcke brauchen je ein eigenes.
```

## Herausforderung: einen erwarteten Fehler abfangen {id=herausforderung-erwarteten-fehler typ=schreiben sprache=robot niveau=sicher}

**Aufgabe:** Schreib den Test `Zeitüberschreitung wird gemeldet`. Im `TRY` scheitert `Fail    Zeitüberschreitung nach 30s`. Der `EXCEPT` fängt alle Meldungen, die mit `Zeitüberschreitung` beginnen (`type=GLOB`), speichert sie in `${fehler}` und schreibt sie in die Konsole. `FINALLY` schreibt `aufgeräumt`.

```robot start
*** Test Cases ***
# Test „Zeitüberschreitung wird gemeldet“ mit TRY, EXCEPT und FINALLY
```

```text tipp
`EXCEPT    Zeitüberschreitung*    type=GLOB    AS    ${fehler}` fängt und speichert.
```

```python check
t = test("Zeitüberschreitung wird gemeldet")
pruefe(t is not None, "Der Test soll „Zeitüberschreitung wird gemeldet“ heißen.")
pruefe(t["status"] == "PASS", f"Der Test ist rot: {t['message']}")
pruefe("Zeitüberschreitung nach 30s" in ausgabe, "Schreibe die abgefangene Meldung in die Konsole.")
pruefe("aufgeräumt" in ausgabe, "FINALLY soll „aufgeräumt“ schreiben.")
pruefe("type=glob" in code.lower() and "AS" in code, "Fange mit type=GLOB und speichere mit AS ${fehler}.")
```

```robot loesung
*** Test Cases ***
Zeitüberschreitung wird gemeldet
    TRY
        Fail    Zeitüberschreitung nach 30s
    EXCEPT    Zeitüberschreitung*    type=GLOB    AS    ${fehler}
        Log To Console    ${fehler}
    FINALLY
        Log To Console    aufgeräumt
    END
```

```robot richtig
*** Test Cases ***
Zeitüberschreitung wird gemeldet
    TRY
        Fail    Zeitüberschreitung nach 30s
    EXCEPT    Zeitüberschreitung nach*    type=glob    AS    ${fehler}
        Log To Console    Abgefangen: ${fehler}
    FINALLY
        Log To Console    aufgeräumt
    END
```

```robot falsch
*** Test Cases ***
Zeitüberschreitung wird gemeldet
    TRY
        Fail    Zeitüberschreitung nach 30s
    EXCEPT    Zeitüberschreitung    AS    ${fehler}
        Log To Console    ${fehler}
    FINALLY
        Log To Console    aufgeräumt
    END
```

```markdown merksatz
`EXCEPT` vergleicht genau. Mit `type=GLOB` passt `*` auf beliebigen Text, mit `AS    ${fehler}` hast du die Meldung in der Hand.
```

## Wiederholung {typ=karten}

```robot karte
*** Test Cases ***
T
    FOR    ${x}    IN    a    b
        Log To Console    ${x}${x}
    END
```

```robot karte
*** Test Cases ***
T
    VAR    ${n}    ${2}
    IF    ${n} > 2
        Log To Console    groß
    ELSE
        Log To Console    klein
    END
```

## Einstufung: Schleife über eine Liste {id=einstufung-schleife-liste typ=bug sprache=robot zweck=einstufung}

**Aufgabe:** Die Schleife soll drei Mal laufen, einmal pro Browser. Mach den Test grün.

```robot start
*** Variables ***
@{BROWSER}    chromium    firefox    webkit

*** Test Cases ***
Browser durchgehen
    FOR    ${b}    IN    ${BROWSER}
        Should Not Contain    ${b}    ,
        Log To Console    ${b}
    END
```

```python check
t = test("Browser durchgehen")
pruefe(t is not None and t["status"] == "PASS", f"Der Test ist noch rot: {t['message'] if t else ''}")
pruefe(all(b in ausgabe for b in ["chromium", "firefox", "webkit"]) and "['chromium'" not in ausgabe, "Jeder Browser soll einzeln in der Konsole stehen.")
pruefe(not ungeprueft(), f"Diese Tests prüfen nichts mehr: {ungeprueft()}. Lass die Prüfungen stehen (Should …, Get … mit ==, Wait For …).")
```

```robot loesung
*** Variables ***
@{BROWSER}    chromium    firefox    webkit

*** Test Cases ***
Browser durchgehen
    FOR    ${b}    IN    @{BROWSER}
        Should Not Contain    ${b}    ,
        Log To Console    ${b}
    END
```

```robot falsch
*** Variables ***
@{BROWSER}    chromium    firefox    webkit

*** Test Cases ***
Browser durchgehen
    FOR    ${b}    IN    ${BROWSER}
        Log To Console    ${b}
    END
```
