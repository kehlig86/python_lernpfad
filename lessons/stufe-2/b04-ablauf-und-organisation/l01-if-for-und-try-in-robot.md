---
id: s2-b04-l01
titel: IF, FOR und TRY in Robot
stufe: 2
block: 4
block_titel: Ablauf und Organisation
nummer: 1
dauer_min: 25
version: 1
fuehrt_ein: [rf-kontrollfluss]
braucht: [print, strings, kommentare, variablen, zahlen, rechnen, bool, type, typumwandlung, objekte, methoden, f-strings, listen, index, len, in, listen-aendern, slicing, dict, get, tupel, sets, verschachtelt, vergleiche, bool-logik, if, einrueckung, for, range, while, schleifen-steuerung, zaehlmuster, assert, comprehensions, funktionen, return, parameter, scope, module, eigene-module, exceptions, raise, dateien, with, dateien-schreiben, json, klassen, self, zustand, klassen-design, debugging, venv, pip, rf-testfall, rf-libraries, rf-ausfuehren, rf-log, rf-variablen, rf-listen-dicts, rf-gueltigkeit, rf-umgebungen, rf-keywords, rf-argumente, rf-resources, rf-projekt]
ziele:
  - Bedingungen und Schleifen in Robot-Syntax lesen und schreiben
  - Bedingungen mit Texten richtig formulieren
  - Entscheiden, welche Logik in Robot bleibt und welche nach Python gehört
---

## Steuerung in Robot {id=steuerung-in-robot typ=info}

Was du aus Python kennst, gibt es in Robot Framework mit eigener Schreibweise. Jeder Block endet mit `END`:

```robot
*** Variables ***
@{BROWSER}    chromium    firefox
${STATUS}     ok

*** Test Cases ***
Steuerung
    IF    '${STATUS}' == 'ok'
        Log    alles gut
    ELSE IF    '${STATUS}' == 'langsam'
        Log    langsam    level=WARN
    ELSE
        Fail    Status ${STATUS}
    END
    FOR    ${browser}    IN    @{BROWSER}
        Log    Teste mit ${browser}
    END
    FOR    ${i}    IN RANGE    3
        IF    ${i} == 1    CONTINUE
        Log    Runde ${i}
    END
```

- Bedingungen sind **Python-Ausdrücke**. Robot Framework setzt vorher die Variablen ein. Bei Texten brauchst du darum Anführungszeichen: `'${STATUS}' == 'ok'`. Alternativ `$STATUS == 'ok'`: Ohne geschweifte Klammern bekommt Python die Variable selbst.
- `FOR … IN` geht eine Liste durch, `IN RANGE` zählt wie `range()`. `BREAK` und `CONTINUE` wirken wie in Python.
- Ein kurzes `IF` passt in eine Zeile: `IF    ${i} == 1    CONTINUE`.

Dazu gibt es `WHILE` und `TRY`/`EXCEPT`/`FINALLY`, die du aus Stufe 1 kennst. Eine Regel spart viel Ärger: **Wenig Logik in Robot.** Ein Test mit verschachtelten Schleifen ist schwer zu lesen. Alles, was rechnet, sucht oder zerlegt, gehört in eine Python-Library (Block 5).

```markdown hintergrund
Vor Robot Framework 4 gab es kein `IF`. In alten Suiten stehen dafür `Run Keyword If` und `Run Keyword Unless`, für Schleifen die Schreibweise `:FOR` mit `\` am Zeilenanfang.

`WHILE` hat eine Obergrenze: Ohne `limit=` bricht Robot Framework nach 10.000 Durchläufen ab, damit ein Test nicht ewig hängt.

Mit `FOR    ${index}    ${wert}    IN ENUMERATE    @{liste}` bekommst du die Position mit, wie `enumerate()` in Python.
```

## Bedingung mit Text {id=bedingung-mit-text typ=frage}

`${STATUS}` hat den Wert `ok`. Was passiert?

```robot
*** Variables ***
${STATUS}    ok

*** Test Cases ***
Status prüfen
    IF    ${STATUS} == ok
        Log    gleich
    END
```

```text wahl-richtig
Der Test scheitert: Python soll `ok == ok` auswerten und kennt keinen Namen `ok`.
```

```text wahl
Der Test ist grün und loggt `gleich`.
---
Robot Framework setzt den Wert ohne Anführungszeichen ein. Für Python steht dann `ok == ok` da, also zwei unbekannte Namen.
```

```text wahl
Der Test ist grün, loggt aber nichts, weil die Bedingung falsch ist.
---
Die Bedingung lässt sich gar nicht auswerten. Robot Framework meldet einen Fehler statt `False`.
```

```markdown erklaerung
Die Meldung beginnt mit `Invalid IF condition: Evaluating expression 'ok == ok' failed: NameError` und schlägt gleich die Lösung vor: `$STATUS == 'ok'`. Ebenso richtig ist `'${STATUS}' == 'ok'`. Bei Zahlen wie `${i} == 1` geht es ohne Anführungszeichen, weil `1 == 1` gültiges Python ist.
```

## Schleife über eine Liste {id=schleife-ueber-eine-liste typ=frage}

Wie oft läuft `Log` in jeder Schleife?

```robot
*** Variables ***
@{BROWSER}    chromium    firefox

*** Test Cases ***
Zwei Schleifen
    FOR    ${b}    IN    ${BROWSER}
        Log    ${b}
    END
    FOR    ${b}    IN    @{BROWSER}
        Log    ${b}
    END
```

```text wahl-richtig
Die erste Schleife einmal mit der ganzen Liste, die zweite zweimal.
```

```text wahl
Beide Schleifen zweimal.
---
`${BROWSER}` ist die Liste als ein einzelner Wert. Die Schleife hat also nur einen Durchlauf, in dem `${b}` die ganze Liste ist.
```

```text wahl
Die erste Schleife scheitert, weil Listen mit `@` angesprochen werden müssen.
---
Eine Liste darf als `${…}` stehen, sie ist dann eben ein Wert. Robot Framework meldet keinen Fehler.
```

```markdown erklaerung
Hinter `IN` stehen die Werte, die die Schleife durchgeht. `@{BROWSER}` packt die Liste in zwei Werte aus, `${BROWSER}` ist ein einziger Wert. Im Log steht im ersten Fall `['chromium', 'firefox']`.
```

## Robot oder Python? {id=robot-oder-python typ=frage}

Ein Test soll aus einer Liste von 200 Bestellungen die heraussuchen, die älter als 30 Tage und noch offen sind, und davon die Summe bilden. Wo gehört diese Logik hin?

```text wahl-richtig
In ein Keyword aus einer Python-Library, etwa `Summe Offener Alter Bestellungen`. Der Test ruft es auf und prüft das Ergebnis.
```

```text wahl
Direkt in den Test, mit `FOR`, `IF` und `Evaluate`.
---
Das geht, wird aber lang und schwer zu lesen. Und die Logik lässt sich in Robot kaum selbst testen.
```

```text wahl
In ein eigenes Keyword in einer Resource-Datei, mit verschachtelten `FOR`- und `IF`-Blöcken.
---
Die Logik ist dann zwar ausgelagert, aber immer noch Robot-Code mit Datumsrechnung und Summen. Python kann das kürzer und klarer.
```

```markdown erklaerung
Robot Framework ist stark darin, Abläufe lesbar zu beschreiben. Rechnen, Filtern und Zerlegen erledigt Python besser, und dort lässt es sich mit pytest prüfen (Block 5). Faustregel: Braucht ein Keyword mehr als ein `IF` oder eine Schleife, denk an Python.
```

## Steuerung auf deinem Rechner {id=steuerung-auf-deinem-rechner typ=lokal}

Leg `tests/02__grundlagen/steuerung.robot` an:

```robot
*** Variables ***
@{UMGEBUNGEN}    dev    test    prod

*** Test Cases ***
Nur Testumgebungen
    FOR    ${umgebung}    IN    @{UMGEBUNGEN}
        IF    $umgebung == 'prod'    CONTINUE
        Log    Prüfe ${umgebung}
    END

Fehler abfangen
    TRY
        Should Be Equal    ${1}    ${2}
    EXCEPT    1 != 2
        Log    Erwarteter Fehler abgefangen
    END
```

Starte die Datei und sieh im Log nach, welche Umgebungen geprüft wurden. Ändere dann die Bedingung in `IF    ${umgebung} == prod    CONTINUE` und starte erneut. Lies die Meldung und stell die richtige Schreibweise wieder her.

```markdown selbstcheck
- Im Log stehen `Prüfe dev` und `Prüfe test`, aber nicht `prod`
- Der Test `Fehler abfangen` ist grün, im Log steht „Erwarteter Fehler abgefangen“
- Mit `${umgebung} == prod` scheitert der Test mit `Invalid IF condition`
- Am Ende sind beide Tests wieder grün
```

```text tipp
`EXCEPT    1 != 2` vergleicht die Fehlermeldung genau. Mit `EXCEPT    *!=*    type=GLOB` passt jede Meldung, die `!=` enthält.
```

```text tipp
Die Einrückung zählt nicht wie in Python, aber sie hilft beim Lesen. Wichtig ist nur, dass jedes `IF`, `FOR` und `TRY` sein `END` hat.
```

```markdown merksatz
In Bedingungen setzt Robot Framework Variablen vor dem Auswerten ein. Texte brauchen darum Anführungszeichen, oder du schreibst `$name` ohne Klammern.
```
