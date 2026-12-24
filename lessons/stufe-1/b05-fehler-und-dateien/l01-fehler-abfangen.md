---
id: s1-b05-l01
titel: Fehler abfangen
stufe: 1
block: 5
block_titel: Fehler und Dateien
nummer: 1
dauer_min: 25
version: 1
fuehrt_ein: [exceptions]
braucht: [print, strings, kommentare, variablen, zahlen, rechnen, bool, type, typumwandlung, objekte, methoden, f-strings, listen, index, len, in, listen-aendern, slicing, dict, get, tupel, sets, verschachtelt, vergleiche, bool-logik, if, einrueckung, for, range, while, schleifen-steuerung, zaehlmuster, assert, comprehensions, funktionen, return, parameter, scope, module, eigene-module]
ziele:
  - Mit try und except auf einen Fehler reagieren, statt abzubrechen
  - Bestimmte Fehlerarten gezielt abfangen und ihre Meldung nutzen
  - Entscheiden, wann ein Fehler abgefangen werden sollte und wann nicht
---

## Ein Fehler muss nicht das Ende sein {id=fehler-nicht-das-ende typ=info niveau=einstieg}

Bisher hat jeder Fehler das Programm beendet. Oft ist das richtig: Lieber ein klarer Abbruch als ein falsches Ergebnis. Manchmal weißt du aber vorher, dass etwas schiefgehen kann, etwa wenn ein Wert aus einer Konfiguration keine Zahl ist. Dann kannst du den Fehler **abfangen** und gezielt reagieren.

```python
try:
    timeout = int("30s")
except ValueError:
    timeout = 30
print("Timeout:", timeout)   # Timeout: 30
```

Python probiert den Block unter `try`. Geht dort etwas schief, springt es in den passenden `except`-Block, statt abzubrechen.

## try, except und Fehlerarten {id=try-except-fehlerarten typ=info}

Hinter `except` steht die **Fehlerart**, die du abfangen willst. Sie steht in der letzten Zeile jeder Fehlermeldung:

| Fehlerart | Typischer Auslöser |
| --- | --- |
| `ValueError` | `int("abc")`: falscher Wert |
| `KeyError` | `konfig["fehlt"]`: Schlüssel gibt es nicht |
| `IndexError` | `liste[10]`: Position gibt es nicht |
| `TypeError` | `"a" + 1`: falscher Typ |
| `ZeroDivisionError` | `10 / 0` |

Mit `as` bekommst du den Fehler selbst und damit seine Meldung. Mehrere Arten fängst du mit einem Tupel ab:

```python
try:
    port = int(text)
except (ValueError, TypeError) as fehler:
    print("Ungültiger Port:", fehler)
```

Fang nur ab, was du erwartest und sinnvoll behandeln kannst. Ein nacktes `except:` ohne Fehlerart verschluckt auch Tippfehler im eigenen Code, und niemand merkt es.

```markdown hintergrund
Zu `try` gehören noch zwei optionale Blöcke: `else:` läuft, wenn **kein** Fehler auftrat, `finally:` läuft **immer**, auch nach einem Fehler. `finally` nutzt man zum Aufräumen, etwa um eine Verbindung zu schließen.

Fehlerarten bilden eine Familie: `KeyError` und `IndexError` sind beide eine Art `LookupError`, und fast alle sind eine Art `Exception`. Ein `except Exception` fängt darum fast alles. Das ist selten das, was du willst.
```

## Was gibt der Code aus? {id=was-gibt-der-code-aus typ=vorhersage}

Ein ungültiger Wert steckt in der Liste. Was passiert?

```python code
werte = ["10", "x", "30"]
summe = 0
for w in werte:
    try:
        summe = summe + int(w)
        print("ok:", w)
    except ValueError:
        print("übersprungen:", w)
print("Summe:", summe)
```

```text denkfehler
ok: 10
übersprungen: x
---
Der Fehler ist abgefangen, die Schleife macht mit dem nächsten Wert weiter. Danach kommt noch `ok: 30` und die Summe.
```

```text denkfehler
ok: 10
ok: x
übersprungen: x
ok: 30
Summe: 40
---
`int("x")` scheitert, bevor `print("ok:", w)` drankommt. Der Rest des `try`-Blocks wird übersprungen.
```

```markdown erklaerung
Bei `x` springt Python mitten aus dem `try`-Block in den `except`-Block. Die Schleife läuft weiter, die Summe ist 10 + 30.
```

## Wo es weitergeht {id=wo-es-weitergeht typ=vorhersage niveau=einstieg}

Was gibt der Code aus?

```python code
try:
    print("A")
    zahl = int("abc")
    print("B")
except ValueError:
    print("C")
print("D")
```

```text denkfehler
A
B
C
D
---
Nach dem Fehler in `int("abc")` läuft der Rest des `try`-Blocks nicht mehr. `B` erscheint nie.
```

```text denkfehler
C
D
---
`print("A")` läuft noch, bevor der Fehler passiert.
```

```markdown erklaerung
`A` erscheint, dann scheitert `int`. Python springt zu `except` (`C`) und danach hinter den ganzen Block (`D`).
```

## Fehler finden: falsche Fehlerart {id=fehler-finden-falsche-fehlerart typ=bug}

Fehlt `retries` in der Konfiguration, soll das Skript 3 nehmen. Stattdessen bricht es ab.

**Aufgabe:** Führe den Code aus und lies die letzte Zeile der Meldung. Fang gezielt die Fehlerart ab, die wirklich auftritt.

```python start
konfig = {"timeout": 30}
try:
    retries = konfig["retries"]
except ValueError:
    retries = 3
print("Retries:", retries)
```

```text tipp
Die Meldung endet mit `KeyError: 'retries'`. Ein `except ValueError` passt nicht dazu.
```

```text tipp
`except KeyError:`
```

```python check
pruefe("Retries: 3" in ausgabe, "Fehlt retries, soll Retries: 3 erscheinen.")
pruefe(nochmal(konfig={"retries": 5}).retries == 5, "Steht retries in der Konfiguration, soll der Wert genommen werden.")
pruefe("except:" not in code.replace(" ", ""), "Fang gezielt KeyError ab, nicht jeden beliebigen Fehler.")
```

```python loesung
konfig = {"timeout": 30}
try:
    retries = konfig["retries"]
except KeyError:
    retries = 3
print("Retries:", retries)
```

```python falsch
konfig = {"timeout": 30}
try:
    retries = konfig["retries"]
except IndexError:
    retries = 3
print("Retries:", retries)
```

```python falsch
konfig = {"timeout": 30}
try:
    retries = konfig["retries"]
except:
    retries = 3
print("Retries:", retries)
```

```markdown merksatz
Hinter `except` gehört die Fehlerart aus der letzten Zeile der Meldung. Passt sie nicht, wird der Fehler nicht abgefangen.
```

## Auch None abfangen {id=auch-none-abfangen typ=aendern}

`lese_port` kommt mit Text klar, der keine Zahl ist. Fehlt der Wert aber ganz, kommt `None` an, und dann bricht die Funktion ab.

**Aufgabe:** Ändere das `except` so, dass es `ValueError` **und** `TypeError` abfängt. Dann liefert auch `lese_port(None)` `None` und gibt `Ungültiger Port: None` aus.

```python start
def lese_port(text):
    try:
        return int(text)
    except ValueError:
        print("Ungültiger Port:", text)
        return None

print(lese_port("8443"))
print(lese_port("84a3"))
print(lese_port(None))
```

```text tipp
`int(None)` löst einen `TypeError` aus, keinen `ValueError`.
```

```text tipp
Mehrere Fehlerarten stehen als Tupel in Klammern: `except (ValueError, TypeError):`.
```

```python check
zeilen = [z.strip() for z in ausgabe.splitlines()]
pruefe(zeilen == ["8443", "Ungültiger Port: 84a3", "None", "Ungültiger Port: None", "None"], f"Die Ausgabe passt noch nicht: {zeilen}")
pruefe(lese_port("1") == 1, "Gültige Ports sollen weiter als Zahl zurückkommen.")
```

```python loesung
def lese_port(text):
    try:
        return int(text)
    except (ValueError, TypeError):
        print("Ungültiger Port:", text)
        return None

print(lese_port("8443"))
print(lese_port("84a3"))
print(lese_port(None))
```

```python falsch
def lese_port(text):
    try:
        return int(text)
    except TypeError:
        print("Ungültiger Port:", text)
        return None

print(lese_port("8443"))
print(lese_port("84a3"))
print(lese_port(None))
```

```python falsch
def lese_port(text):
    try:
        return int(text)
    except ValueError:
        print("Ungültiger Port:", text)
        return None

print(lese_port("8443"))
print(lese_port("84a3"))
```

```markdown merksatz
Mehrere erwartete Fehlerarten fängst du mit einem Tupel ab: `except (ValueError, TypeError):`. Jede einzeln zu nennen hält unerwartete Fehler sichtbar.
```

## Sicher in eine Zahl umwandeln {id=sicher-in-zahl typ=schreiben}

Werte aus Konfigurationen und Logs sind Text. Nicht jeder lässt sich in eine Zahl umwandeln.

**Aufgabe:** Schreib `als_zahl(text, standard=0)`. Sie gibt `int(text)` zurück, und wenn das mit einem `ValueError` scheitert, den Standardwert. Gib danach aus:

```python
print(als_zahl("42"))
print(als_zahl("4,2"))
print(als_zahl("", 5))
```

Erwartet: `42`, `0` und `5`.

```python start-einstieg
def als_zahl(text, standard=0):
    try:
        return int(text)
    except ___:
        return ___

print(als_zahl("42"))
print(als_zahl("4,2"))
print(als_zahl("", 5))
```

```python start
# Funktion als_zahl(text, standard=0)

print(als_zahl("42"))
print(als_zahl("4,2"))
print(als_zahl("", 5))
```

```python start-sicher
# Dein Code
```

```text tipp
Im `try`-Block steht nur der Versuch: `return int(text)`. Klappt er, ist die Funktion damit fertig.
```

```text tipp
Im `except`-Block gibst du den Parameter `standard` zurück, nicht fest 0.
```

```text tipp
`int("-3")` klappt übrigens. Eine Prüfung mit `.isdigit()` würde das fälschlich ablehnen; `try` versucht es einfach.
```

```python check
for text, standard, soll in [("42", 0, 42), ("4,2", 0, 0), ("", 5, 5), ("-3", 9, -3), ("abc", -1, -1)]:
    pruefe(als_zahl(text, standard) == soll, f"als_zahl({text!r}, {standard}) soll {soll} liefern, nicht {als_zahl(text, standard)!r}.")
pruefe(als_zahl("x") == 0, "Ohne Angabe soll der Standardwert 0 sein.")
zeilen = [z.strip() for z in ausgabe.splitlines() if z.strip()]
pruefe(zeilen == ["42", "0", "5"], f"Die Ausgabe soll 42, 0 und 5 zeigen, nicht {zeilen}.")
```

```python loesung
def als_zahl(text, standard=0):
    try:
        return int(text)
    except ValueError:
        return standard

print(als_zahl("42"))
print(als_zahl("4,2"))
print(als_zahl("", 5))
```

```python falsch
def als_zahl(text, standard=0):
    try:
        return int(text)
    except ValueError:
        return 0

print(als_zahl("42"))
print(als_zahl("4,2"))
print(als_zahl("", 5))
```

```python falsch
def als_zahl(text, standard=0):
    if text.isdigit():
        return int(text)
    return standard

print(als_zahl("42"))
print(als_zahl("4,2"))
print(als_zahl("", 5))
```

```python falsch
def als_zahl(text, standard=0):
    try:
        return int(text)
    except TypeError:
        return standard

print(als_zahl("42"))
print(als_zahl("4,2"))
print(als_zahl("", 5))
```

```python richtig
def als_zahl(text, standard=0):
    try:
        zahl = int(text)
    except ValueError as fehler:
        zahl = standard
    return zahl

print(als_zahl("42"))
print(als_zahl("4,2"))
print(als_zahl("", 5))
```

```markdown merksatz
Erst versuchen, dann reagieren: `try` mit genau dem Schritt, der scheitern kann, und im `except` ein sinnvoller Ersatzwert.
```

## Herausforderung: Messwerte robust einlesen {id=herausforderung-messwerte typ=schreiben niveau=sicher}

Messwerte kommen als Text der Form `name=millisekunden`. Manche Einträge sind kaputt.

**Aufgabe:** Lies alle Einträge ein. Gültige landen in einem Dictionary von Name auf Zahl. Für kaputte merkst du dir einen Grund: `export: kein =`, wenn das Gleichheitszeichen fehlt, und `suche: keine Zahl`, wenn der Wert keine ganze Zahl ist. Gib zum Schluss aus:

```text
Gültig: {'login': 850, 'logout': 1200}
Fehler: ['suche: keine Zahl', 'export: kein =']
```

```python start
messwerte = ["login=850", "suche=abc", "export", "logout=1200"]
# Dein Code
```

```text tipp
Ob ein `=` fehlt, prüfst du vorher mit `if "=" not in eintrag:`. Den Namen für die Meldung liefert dann der ganze Eintrag.
```

```text tipp
Für die Zahl nimmst du `try` mit `int(...)` und `except ValueError`. `continue` hilft, kaputte Einträge zu überspringen.
```

```python check
def zeilen_von(text):
    return [z.strip() for z in text.splitlines() if z.strip()]
pruefe(zeilen_von(ausgabe) == ["Gültig: {'login': 850, 'logout': 1200}", "Fehler: ['suche: keine Zahl', 'export: kein =']"], f"Die Ausgabe passt noch nicht: {zeilen_von(ausgabe)}")
fall = zeilen_von(nochmal(messwerte=["a=1", "b=2.5", "c=", "d"]).ausgabe)
pruefe(fall == ["Gültig: {'a': 1}", "Fehler: ['b: keine Zahl', 'c: keine Zahl', 'd: kein =']"], f"Mit anderen Messwerten passt es nicht: {fall}")
pruefe(zeilen_von(nochmal(messwerte=[]).ausgabe) == ["Gültig: {}", "Fehler: []"], "Ohne Messwerte sollen beide Zeilen leer sein.")
```

```python loesung
messwerte = ["login=850", "suche=abc", "export", "logout=1200"]
gueltig = {}
fehler = []
for eintrag in messwerte:
    if "=" not in eintrag:
        fehler.append(f"{eintrag}: kein =")
        continue
    name, text = eintrag.split("=", 1)
    try:
        gueltig[name] = int(text)
    except ValueError:
        fehler.append(f"{name}: keine Zahl")
print("Gültig:", gueltig)
print("Fehler:", fehler)
```

```python falsch
messwerte = ["login=850", "suche=abc", "export", "logout=1200"]
gueltig = {}
fehler = []
for eintrag in messwerte:
    try:
        name, text = eintrag.split("=", 1)
        gueltig[name] = int(text)
    except ValueError:
        fehler.append(f"{eintrag}: keine Zahl")
print("Gültig:", gueltig)
print("Fehler:", fehler)
```

```python falsch
messwerte = ["login=850", "suche=abc", "export", "logout=1200"]
gueltig = {}
fehler = []
for eintrag in messwerte:
    if "=" not in eintrag:
        fehler.append(f"{eintrag}: kein =")
        continue
    name, text = eintrag.split("=", 1)
    if text.isdigit():
        gueltig[name] = int(text)
print("Gültig:", gueltig)
print("Fehler:", fehler)
```

```python falsch
messwerte = ["login=850", "suche=abc", "export", "logout=1200"]
gueltig = {}
fehler = []
for eintrag in messwerte:
    if "=" not in eintrag:
        fehler.append(f"{eintrag}: kein =")
    name, text = eintrag.split("=", 1)
    try:
        gueltig[name] = int(text)
    except ValueError:
        fehler.append(f"{name}: keine Zahl")
print("Gültig:", gueltig)
print("Fehler:", fehler)
```

```python richtig
messwerte = ["login=850", "suche=abc", "export", "logout=1200"]
gueltig = {}
fehler = []
for eintrag in messwerte:
    teile = eintrag.split("=", 1)
    if len(teile) < 2:
        fehler.append(eintrag + ": kein =")
    else:
        try:
            gueltig[teile[0]] = int(teile[1])
        except ValueError:
            fehler.append(teile[0] + ": keine Zahl")
print("Gültig:", gueltig)
print("Fehler:", fehler)
```

```markdown merksatz
Erwartbare Fälle prüfst du mit `if`, unerwartbare fängst du mit `try` ab. Wer kaputte Daten nicht verschweigt, sondern sammelt, kann später zeigen, was fehlte.
```

## Wofür in Robot Framework? {id=wofuer-in-robot-framework typ=robot}

Seit Version 5 hat Robot Framework `TRY` und `EXCEPT`. Für die häufigsten Fälle gibt es außerdem fertige Keywords:

```robot
*** Test Cases ***
Ungültige Eingabe wird abgelehnt
    Run Keyword And Expect Error    *cannot be converted*    Convert To Integer    abc

Aufräumen trotz Fehler
    TRY
        Melde Benutzer An
    EXCEPT    Timeout*    type=GLOB
        Log    Login hing, starte Browser neu    level=WARN
    FINALLY
        Close Browser
    END
```

`Run Keyword And Expect Error` ist nur grün, wenn der Fehler wirklich kommt: genau richtig, um zu prüfen, dass ungültige Eingaben abgelehnt werden. Fehler bloß zu ignorieren, macht Tests dagegen gefährlich: Sie bleiben grün, obwohl etwas kaputt ist.

## Wiederholung {typ=karten}

```python karte
try:
    print(10 // 0)
except ZeroDivisionError:
    print("geteilt durch 0")
```

```python karte
d = {"a": 1}
try:
    print(d["b"])
except KeyError as fehler:
    print("fehlt:", fehler)
```

```python karte
for t in ["1", "zwei", "3"]:
    try:
        print(int(t) * 2)
    except ValueError:
        print("?")
```

## Einstufung: Ablauf mit try {id=einstufung-ablauf-mit-try typ=vorhersage zweck=einstufung}

Was gibt der Code aus?

```python code
werte = ["5", "0", "x"]
for w in werte:
    try:
        print(10 // int(w))
    except ZeroDivisionError:
        print("durch null")
    except ValueError:
        print("keine Zahl")
print("fertig")
```

```text denkfehler
2
durch null
---
Auch `x` wird abgefangen, mit dem zweiten `except`. Danach erscheint noch `fertig`.
```

```text denkfehler
2
0
keine Zahl
fertig
---
`10 // 0` ist nicht 0, sondern ein `ZeroDivisionError`.
```

## Einstufung: Division absichern {id=einstufung-division-absichern typ=luecke zweck=einstufung}

**Aufgabe:** Bei 0 Tests soll die Quote 0 sein, statt dass das Skript abbricht. Ersetze die Lücke durch die richtige Fehlerart.

```python start
bestanden = 0
gesamt = 0
try:
    quote = bestanden * 100 // gesamt
except ___:
    quote = 0
print("Quote:", quote)
```

```python check
pruefe("Quote: 0" in ausgabe, "Bei 0 Tests soll Quote: 0 erscheinen.")
pruefe(nochmal(bestanden=3, gesamt=4).quote == 75, "Bei 3 von 4 soll die Quote 75 sein.")
```

```python loesung
bestanden = 0
gesamt = 0
try:
    quote = bestanden * 100 // gesamt
except ZeroDivisionError:
    quote = 0
print("Quote:", quote)
```

```python falsch
bestanden = 0
gesamt = 0
try:
    quote = bestanden * 100 // gesamt
except ValueError:
    quote = 0
print("Quote:", quote)
```

```python falsch
bestanden = 0
gesamt = 0
try:
    quote = bestanden * 100 // gesamt
except TypeError:
    quote = 0
print("Quote:", quote)
```
