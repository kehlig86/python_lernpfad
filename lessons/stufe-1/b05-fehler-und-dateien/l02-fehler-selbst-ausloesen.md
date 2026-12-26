---
id: s1-b05-l02
titel: Fehler selbst auslösen
stufe: 1
block: 5
block_titel: Fehler und Dateien
nummer: 2
dauer_min: 25
version: 1
fuehrt_ein: [raise]
braucht: [print, strings, kommentare, variablen, zahlen, rechnen, bool, type, typumwandlung, objekte, methoden, f-strings, listen, index, len, in, listen-aendern, slicing, dict, get, tupel, sets, verschachtelt, vergleiche, bool-logik, if, einrueckung, for, range, while, schleifen-steuerung, zaehlmuster, assert, comprehensions, funktionen, return, parameter, scope, module, eigene-module, exceptions]
ziele:
  - Mit raise einen Fehler mit passender Art und klarer Meldung auslösen
  - Eingaben in Funktionen prüfen und ungültige Werte laut ablehnen
  - Einen technischen Fehler abfangen und als verständlichen Fehler weitergeben
---

## Laut statt still {id=laut-statt-still typ=info niveau=einstieg}

Bisher kamen Fehler von Python selbst. Du kannst sie aber auch selbst auslösen. Das lohnt sich, wenn deine Funktion einen Wert bekommt, mit dem sie nicht sinnvoll arbeiten kann.

```python
def setze_timeout(sekunden):
    if sekunden <= 0:
        raise ValueError(f"Timeout muss positiv sein, nicht {sekunden}")
    return sekunden
```

`raise` beendet die Funktion sofort mit diesem Fehler. Wer sie aufruft, sieht die Meldung oder fängt den Fehler mit `try` ab. Ein lauter Fehler an der richtigen Stelle ist viel besser als ein Test, der Stunden später mit einem rätselhaften Wert scheitert.

## raise, Fehlerart und Meldung {id=raise-fehlerart-meldung typ=info}

`raise` braucht eine Fehlerart mit einer Meldung in Klammern. Wähle die Art, die das Problem beschreibt:

| Fehlerart | Wann |
| --- | --- |
| `ValueError` | Der Typ stimmt, der Wert nicht: `-5` als Timeout |
| `TypeError` | Der Typ stimmt nicht: Text statt Zahl |
| `KeyError` | Ein Schlüssel fehlt |
| `RuntimeError` | Etwas ist im Ablauf schiefgegangen, keine andere Art passt |

Eine gute Meldung nennt, **was** falsch ist, und den **Wert**, der es war. `"Ungültiger Wert"` hilft niemandem, `"Port muss zwischen 1 und 65535 liegen, nicht 70000"` sofort.

Im `except`-Block kannst du einen technischen Fehler in einen verständlichen übersetzen:

```python
try:
    port = int(text)
except ValueError:
    raise ValueError(f"Port ist keine Zahl: {text}")
```

`raise` oder `assert`? Mit `assert` prüfst du in Tests, ob ein Ergebnis stimmt. Mit `raise` lehnst du in deinem Code ungültige Eingaben ab. Python kann `assert` mit einer Option abschalten, `raise` nicht.

```markdown hintergrund
Wer im `except`-Block einen neuen Fehler auslöst, sieht in der Meldung beide Fehler, verbunden mit dem Satz „During handling of the above exception, another exception occurred“. Mit `raise ... from None` blendest du den alten aus, wenn er nur verwirren würde.

Ein `raise` ganz ohne Fehlerart im `except`-Block reicht den gefangenen Fehler unverändert weiter. Das nutzt man, um etwas zu protokollieren und den Fehler trotzdem nicht zu verschlucken.

Größere Projekte definieren eigene Fehlerarten wie `KonfigFehler`. Dafür braucht es Klassen, die im Block „Klassen“ kommen.
```

## Was gibt der Code aus? {id=was-gibt-der-code-aus typ=vorhersage}

Drei Ports werden geprüft. Was erscheint?

```python code
def pruefe_port(port):
    if port < 1 or port > 65535:
        raise ValueError(f"Port außerhalb 1..65535: {port}")
    return port

for p in [443, 0, 8080]:
    try:
        print("ok:", pruefe_port(p))
    except ValueError as fehler:
        print("abgelehnt:", fehler)
print("fertig")
```

```text denkfehler
ok: 443
abgelehnt: Port außerhalb 1..65535: 0
fertig
---
Das `try` steht in der Schleife. Nach dem abgefangenen Fehler kommt noch Port 8080 dran.
```

```text denkfehler
ok: 443
ok: 0
abgelehnt: Port außerhalb 1..65535: 0
ok: 8080
fertig
---
`pruefe_port(0)` läuft, bevor `print` etwas ausgeben kann. Der Fehler kommt vorher.
```

```markdown erklaerung
443 und 8080 sind gültig. Bei 0 löst `pruefe_port` den Fehler aus, `except` gibt seine Meldung aus, und die Schleife läuft weiter.
```

## Nach raise ist Schluss {id=nach-raise-ist-schluss typ=vorhersage niveau=einstieg}

Was gibt der Code aus?

```python code
def lade(name):
    print("lade", name)
    if name == "":
        raise ValueError("Name fehlt")
    print("geladen")
    return name

try:
    lade("")
except ValueError as fehler:
    print("Fehler:", fehler)
```

```text denkfehler
lade
geladen
Fehler: Name fehlt
---
`raise` beendet die Funktion sofort. `print("geladen")` läuft nicht mehr.
```

```text denkfehler
Fehler: Name fehlt
---
Die erste Zeile der Funktion läuft noch vor der Prüfung. `print("lade", name)` gibt `lade` und den leeren Namen aus.
```

```markdown erklaerung
Erst erscheint `lade`, dahinter der leere Name. Dann löst `raise` den Fehler aus, die Funktion endet, und `except` gibt die Meldung aus.
```

## Fehler finden: Prüfung schlägt nie an {id=fehler-finden-pruefung typ=bug}

`lese_umgebung` soll unbekannte Umgebungen ablehnen. Trotzdem läuft `staging` einfach durch.

**Aufgabe:** Führe den Code aus. In der Funktion fehlt ein einziges Wort. Ergänze es, sodass `staging` abgelehnt wird.

```python start
ERLAUBT = ["dev", "test", "prod"]

def lese_umgebung(name):
    if name not in ERLAUBT:
        ValueError(f"Unbekannte Umgebung: {name}")
    return name

for name in ["test", "staging"]:
    try:
        print("Umgebung:", lese_umgebung(name))
    except ValueError as fehler:
        print("Abgelehnt:", fehler)
```

```text tipp
`ValueError(...)` allein erzeugt den Fehler nur und wirft ihn gleich wieder weg. Python löst ihn dadurch nicht aus.
```

```text tipp
Vor `ValueError` gehört `raise`.
```

```python check
zeilen = [z.strip() for z in ausgabe.splitlines() if z.strip()]
pruefe(zeilen == ["Umgebung: test", "Abgelehnt: Unbekannte Umgebung: staging"], f"Die Ausgabe passt noch nicht: {zeilen}")
pruefe(lese_umgebung("prod") == "prod", "Erlaubte Umgebungen sollen zurückkommen.")
```

```python loesung
ERLAUBT = ["dev", "test", "prod"]

def lese_umgebung(name):
    if name not in ERLAUBT:
        raise ValueError(f"Unbekannte Umgebung: {name}")
    return name

for name in ["test", "staging"]:
    try:
        print("Umgebung:", lese_umgebung(name))
    except ValueError as fehler:
        print("Abgelehnt:", fehler)
```

```python falsch
ERLAUBT = ["dev", "test", "prod"]

def lese_umgebung(name):
    if name not in ERLAUBT:
        return ValueError(f"Unbekannte Umgebung: {name}")
    return name

for name in ["test", "staging"]:
    try:
        print("Umgebung:", lese_umgebung(name))
    except ValueError as fehler:
        print("Abgelehnt:", fehler)
```

```python falsch
ERLAUBT = ["dev", "test", "prod"]

def lese_umgebung(name):
    if name not in ERLAUBT:
        print(f"Unbekannte Umgebung: {name}")
    return name

for name in ["test", "staging"]:
    try:
        print("Umgebung:", lese_umgebung(name))
    except ValueError as fehler:
        print("Abgelehnt:", fehler)
```

```markdown merksatz
Erst `raise` löst einen Fehler aus. `return ValueError(...)` gibt ihn nur als Wert zurück, und niemand merkt etwas.
```

## Auch den Typ prüfen {id=auch-den-typ-pruefen typ=aendern}

`pruefe_port` lehnt Zahlen außerhalb des Bereichs ab. Kommt aber Text an, scheitert schon der Vergleich mit einer Meldung, die niemand versteht.

**Aufgabe:** Ergänze am Anfang der Funktion eine Prüfung: Ist `port` keine ganze Zahl (`type(port) != int`), löse einen `TypeError` mit der Meldung `Port muss eine ganze Zahl sein, nicht str` aus. Statt `str` steht dort der Name des Typs, den du mit `type(port).__name__` bekommst.

```python start
def pruefe_port(port):
    if port < 1 or port > 65535:
        raise ValueError(f"Port außerhalb 1..65535: {port}")
    return port

for p in [8443, 70000, "8443"]:
    try:
        print("ok:", pruefe_port(p))
    except (ValueError, TypeError) as fehler:
        print("abgelehnt:", fehler)
```

```text tipp
Die neue Prüfung muss **vor** dem Vergleich stehen, sonst kommt der Vergleich mit Text zuerst und scheitert mit Pythons eigener Meldung.
```

```text tipp
`raise TypeError(f"Port muss eine ganze Zahl sein, nicht {type(port).__name__}")`
```

```python check
zeilen = [z.strip() for z in ausgabe.splitlines() if z.strip()]
pruefe(zeilen == ["ok: 8443", "abgelehnt: Port außerhalb 1..65535: 70000", "abgelehnt: Port muss eine ganze Zahl sein, nicht str"], f"Die Ausgabe passt noch nicht: {zeilen}")
try:
    pruefe_port(4.5)
    meldung = None
except TypeError as fehler:
    meldung = str(fehler)
pruefe(meldung == "Port muss eine ganze Zahl sein, nicht float", f"Bei 4.5 soll ein TypeError mit 'nicht float' kommen, nicht {meldung!r}.")
```

```python loesung
def pruefe_port(port):
    if type(port) != int:
        raise TypeError(f"Port muss eine ganze Zahl sein, nicht {type(port).__name__}")
    if port < 1 or port > 65535:
        raise ValueError(f"Port außerhalb 1..65535: {port}")
    return port

for p in [8443, 70000, "8443"]:
    try:
        print("ok:", pruefe_port(p))
    except (ValueError, TypeError) as fehler:
        print("abgelehnt:", fehler)
```

```python falsch
def pruefe_port(port):
    if port < 1 or port > 65535:
        raise ValueError(f"Port außerhalb 1..65535: {port}")
    if type(port) != int:
        raise TypeError(f"Port muss eine ganze Zahl sein, nicht {type(port).__name__}")
    return port

for p in [8443, 70000, "8443"]:
    try:
        print("ok:", pruefe_port(p))
    except (ValueError, TypeError) as fehler:
        print("abgelehnt:", fehler)
```

```python falsch
def pruefe_port(port):
    if type(port) != int:
        raise TypeError("Port muss eine ganze Zahl sein, nicht str")
    if port < 1 or port > 65535:
        raise ValueError(f"Port außerhalb 1..65535: {port}")
    return port

for p in [8443, 70000, "8443"]:
    try:
        print("ok:", pruefe_port(p))
    except (ValueError, TypeError) as fehler:
        print("abgelehnt:", fehler)
```

```markdown merksatz
Prüfungen stehen am Anfang der Funktion, die strengste zuerst. Danach kann der Rest sich auf gültige Werte verlassen.
```

## Pflichtfelder prüfen {id=pflichtfelder-pruefen typ=schreiben}

In einer Testkonfiguration dürfen manche Felder nicht fehlen oder leer sein.

**Aufgabe:** Schreib `pflichtfeld(konfig, name)`. Fehlt der Schlüssel oder ist sein Wert ein leerer Text, löst sie `ValueError` mit der Meldung `Pflichtfeld fehlt: <name>` aus. Sonst gibt sie den Wert zurück. Das Skript darunter soll ausgeben:

```text
url: https://test.example.com
Fehler: Pflichtfeld fehlt: token
```

```python start-einstieg
konfig = {"url": "https://test.example.com", "token": ""}

def pflichtfeld(konfig, name):
    if name not in konfig or konfig[name] == "":
        raise ___(f"Pflichtfeld fehlt: {name}")
    return ___

print("url:", pflichtfeld(konfig, "url"))
try:
    print("token:", pflichtfeld(konfig, "token"))
except ValueError as fehler:
    print("Fehler:", fehler)
```

```python start
konfig = {"url": "https://test.example.com", "token": ""}

# Funktion pflichtfeld(konfig, name)

print("url:", pflichtfeld(konfig, "url"))
try:
    print("token:", pflichtfeld(konfig, "token"))
except ValueError as fehler:
    print("Fehler:", fehler)
```

```python start-sicher
konfig = {"url": "https://test.example.com", "token": ""}
# Dein Code
```

```text tipp
Zwei Fälle führen zum Fehler: Der Schlüssel fehlt (`name not in konfig`), oder der Wert ist `""`. Verbinde sie mit `or`.
```

```text tipp
Prüfe zuerst, ob der Schlüssel da ist. `konfig[name]` bei fehlendem Schlüssel wäre sonst selbst ein `KeyError`.
```

```python check
zeilen = [z.strip() for z in ausgabe.splitlines() if z.strip()]
pruefe(zeilen == ["url: https://test.example.com", "Fehler: Pflichtfeld fehlt: token"], f"Die Ausgabe passt noch nicht: {zeilen}")
def meldung(k, n):
    try:
        pflichtfeld(k, n)
    except ValueError as fehler:
        return str(fehler)
    return None
pruefe(pflichtfeld({"a": "1"}, "a") == "1", "Vorhandene Werte sollen zurückkommen.")
pruefe(meldung({"a": "1"}, "b") == "Pflichtfeld fehlt: b", "Fehlt der Schlüssel, soll ein ValueError 'Pflichtfeld fehlt: b' kommen.")
pruefe(meldung({"b": ""}, "b") == "Pflichtfeld fehlt: b", "Ist der Wert leer, soll ebenfalls ein ValueError kommen.")
```

```python loesung
konfig = {"url": "https://test.example.com", "token": ""}

def pflichtfeld(konfig, name):
    if name not in konfig or konfig[name] == "":
        raise ValueError(f"Pflichtfeld fehlt: {name}")
    return konfig[name]

print("url:", pflichtfeld(konfig, "url"))
try:
    print("token:", pflichtfeld(konfig, "token"))
except ValueError as fehler:
    print("Fehler:", fehler)
```

```python falsch
konfig = {"url": "https://test.example.com", "token": ""}

def pflichtfeld(konfig, name):
    if name not in konfig:
        raise ValueError(f"Pflichtfeld fehlt: {name}")
    return konfig[name]

print("url:", pflichtfeld(konfig, "url"))
try:
    print("token:", pflichtfeld(konfig, "token"))
except ValueError as fehler:
    print("Fehler:", fehler)
```

```python falsch
konfig = {"url": "https://test.example.com", "token": ""}

def pflichtfeld(konfig, name):
    if name not in konfig or konfig[name] == "":
        print(f"Pflichtfeld fehlt: {name}")
        return None
    return konfig[name]

print("url:", pflichtfeld(konfig, "url"))
try:
    print("token:", pflichtfeld(konfig, "token"))
except ValueError as fehler:
    print("Fehler:", fehler)
```

```python falsch
konfig = {"url": "https://test.example.com", "token": ""}

def pflichtfeld(konfig, name):
    if konfig[name] == "" or name not in konfig:
        raise ValueError(f"Pflichtfeld fehlt: {name}")
    return konfig[name]

print("url:", pflichtfeld(konfig, "url"))
try:
    print("token:", pflichtfeld(konfig, "token"))
except ValueError as fehler:
    print("Fehler:", fehler)
```

```python richtig
konfig = {"url": "https://test.example.com", "token": ""}

def pflichtfeld(konfig, name):
    wert = konfig.get(name, "")
    if not wert:
        raise ValueError(f"Pflichtfeld fehlt: {name}")
    return wert

print("url:", pflichtfeld(konfig, "url"))
try:
    print("token:", pflichtfeld(konfig, "token"))
except ValueError as fehler:
    print("Fehler:", fehler)
```

```markdown merksatz
Eine Funktion, die nur gültige Werte zurückgibt und sonst laut scheitert, erspart allen Aufrufern die eigene Prüfung.
```

## Herausforderung: Timeout verständlich ablehnen {id=herausforderung-timeout typ=schreiben niveau=sicher}

Timeouts kommen als Text aus der Konfiguration. Pythons eigene Meldung `invalid literal for int() with base 10` versteht im Team kaum jemand.

**Aufgabe:** Schreib `lese_timeout(text)`. Sie wandelt den Text in eine ganze Zahl um und gibt sie zurück. Scheitert die Umwandlung, löst sie `ValueError("timeout ist keine Zahl: <text>")` aus. Liegt die Zahl nicht zwischen 1 und 300, `ValueError("timeout außerhalb 1..300: <zahl>")`. Prüfe damit alle Werte aus `werte` und gib aus:

```text
ok: 30
Fehler: timeout ist keine Zahl: 30s
Fehler: timeout außerhalb 1..300: 0
```

```python start
werte = ["30", "30s", "0"]
# Dein Code
```

```text tipp
Fang in der Funktion den `ValueError` von `int` ab und löse im `except`-Block deinen eigenen `ValueError` mit der besseren Meldung aus.
```

```text tipp
Die Bereichsprüfung kommt nach dem `try`-Block: `if wert < 1 or wert > 300:`. 1 und 300 sind erlaubt.
```

```python check
zeilen = [z.strip() for z in ausgabe.splitlines() if z.strip()]
pruefe(zeilen == ["ok: 30", "Fehler: timeout ist keine Zahl: 30s", "Fehler: timeout außerhalb 1..300: 0"], f"Die Ausgabe passt noch nicht: {zeilen}")
def meldung(text):
    try:
        return lese_timeout(text)
    except ValueError as fehler:
        return str(fehler)
for text, soll in [("300", 300), ("1", 1), ("301", "timeout außerhalb 1..300: 301"), ("abc", "timeout ist keine Zahl: abc"), ("-5", "timeout außerhalb 1..300: -5")]:
    pruefe(meldung(text) == soll, f"lese_timeout({text!r}) soll {soll!r} ergeben, nicht {meldung(text)!r}.")
fall = [z.strip() for z in nochmal(werte=["12", "x"]).ausgabe.splitlines() if z.strip()]
pruefe(fall == ["ok: 12", "Fehler: timeout ist keine Zahl: x"], f"Mit anderen Werten passt es nicht: {fall}")
```

```python loesung
werte = ["30", "30s", "0"]

def lese_timeout(text):
    try:
        wert = int(text)
    except ValueError:
        raise ValueError(f"timeout ist keine Zahl: {text}")
    if wert < 1 or wert > 300:
        raise ValueError(f"timeout außerhalb 1..300: {wert}")
    return wert

for text in werte:
    try:
        print("ok:", lese_timeout(text))
    except ValueError as fehler:
        print("Fehler:", fehler)
```

```python falsch
werte = ["30", "30s", "0"]

def lese_timeout(text):
    wert = int(text)
    if wert < 1 or wert > 300:
        raise ValueError(f"timeout außerhalb 1..300: {wert}")
    return wert

for text in werte:
    try:
        print("ok:", lese_timeout(text))
    except ValueError as fehler:
        print("Fehler:", fehler)
```

```python falsch
werte = ["30", "30s", "0"]

def lese_timeout(text):
    try:
        wert = int(text)
    except ValueError:
        raise ValueError(f"timeout ist keine Zahl: {text}")
    if wert < 1 or wert >= 300:
        raise ValueError(f"timeout außerhalb 1..300: {wert}")
    return wert

for text in werte:
    try:
        print("ok:", lese_timeout(text))
    except ValueError as fehler:
        print("Fehler:", fehler)
```

```python falsch
werte = ["30", "30s", "0"]

def lese_timeout(text):
    try:
        wert = int(text)
    except ValueError:
        print(f"Fehler: timeout ist keine Zahl: {text}")
        return None
    if wert < 1 or wert > 300:
        raise ValueError(f"timeout außerhalb 1..300: {wert}")
    return wert

for text in werte:
    try:
        print("ok:", lese_timeout(text))
    except ValueError as fehler:
        print("Fehler:", fehler)
```

```python richtig
werte = ["30", "30s", "0"]

def lese_timeout(text):
    try:
        wert = int(text)
    except ValueError:
        raise ValueError(f"timeout ist keine Zahl: {text}") from None
    if not 1 <= wert <= 300:
        raise ValueError(f"timeout außerhalb 1..300: {wert}")
    return wert

for text in werte:
    try:
        print("ok:", lese_timeout(text))
    except ValueError as fehler:
        print("Fehler:", fehler)
```

```markdown merksatz
Fang technische Fehler dort ab, wo du weißt, was sie bedeuten, und gib sie mit einer Meldung weiter, die der Leser versteht.
```

## Wofür in Robot Framework? {id=wofuer-in-robot-framework typ=robot}

In einer eigenen Python-Library für Robot Framework ist `raise` der Weg, ein Keyword scheitern zu lassen. Die Meldung erscheint im Log:

```python
# umgebungen.py
def basis_url(umgebung):
    urls = {"dev": "https://dev.example.com", "test": "https://test.example.com"}
    if umgebung not in urls:
        raise ValueError(f"Unbekannte Umgebung: {umgebung}")
    return urls[umgebung]
```

```robot
*** Settings ***
Library    umgebungen.py

*** Test Cases ***
Unbekannte Umgebung wird abgelehnt
    Run Keyword And Expect Error    ValueError: Unbekannte Umgebung: staging
    ...    Basis Url    staging
```

Robot Framework stellt die Fehlerart vor die Meldung, also `ValueError: Unbekannte Umgebung: staging`. Nur bei `AssertionError`, `RuntimeError` und `Exception` lässt es sie weg. Für einen fehlgeschlagenen Prüfschritt nimmt man darum meist `AssertionError`: Dann steht im Report nur deine Meldung.

## Wiederholung {typ=karten}

```python karte
try:
    raise ValueError("kaputt")
except ValueError as fehler:
    print("gefangen:", fehler)
```

```python karte
def halbiere(n):
    if n % 2 != 0:
        raise ValueError(f"{n} ist ungerade")
    return n // 2
print(halbiere(8))
```

```python karte
for n in [4, 7]:
    try:
        if n > 5:
            raise ValueError("zu groß")
        print(n, "ok")
    except ValueError as fehler:
        print(n, fehler)
```

## Einstufung: raise im Ablauf {id=einstufung-raise-im-ablauf typ=vorhersage zweck=einstufung}

Was gibt der Code aus?

```python code
def pruefe_status(code):
    if code >= 500:
        raise RuntimeError(f"Serverfehler {code}")
    return "ok"

for c in [200, 503, 404]:
    try:
        print(c, pruefe_status(c))
    except RuntimeError as fehler:
        print(c, "->", fehler)
```

```text denkfehler
200 ok
503 -> Serverfehler 503
---
Das `try` steht in der Schleife. Nach dem abgefangenen Fehler kommt 404 noch dran.
```

```text denkfehler
200 ok
503
503 -> Serverfehler 503
404 ok
---
`pruefe_status(c)` läuft, bevor `print` etwas ausgibt. Bei 503 erscheint darum nur die Zeile aus `except`.
```

## Einstufung: Ungültigen Wert ablehnen {id=einstufung-ungueltigen-wert typ=luecke zweck=einstufung}

**Aufgabe:** Negative Wiederholungen sollen mit einem `ValueError` abgelehnt werden. Ersetze die Lücke.

```python start
def setze_retries(n):
    if n < 0:
        ___ ValueError(f"retries darf nicht negativ sein: {n}")
    return n

try:
    setze_retries(-1)
except ValueError as fehler:
    print("Fehler:", fehler)
```

```python check
pruefe("Fehler: retries darf nicht negativ sein: -1" in ausgabe, "Bei -1 soll der ValueError abgefangen und ausgegeben werden.")
pruefe(setze_retries(2) == 2, "Gültige Werte sollen zurückkommen.")
```

```python loesung
def setze_retries(n):
    if n < 0:
        raise ValueError(f"retries darf nicht negativ sein: {n}")
    return n

try:
    setze_retries(-1)
except ValueError as fehler:
    print("Fehler:", fehler)
```

```python falsch
def setze_retries(n):
    if n < 0:
        return ValueError(f"retries darf nicht negativ sein: {n}")
    return n

try:
    setze_retries(-1)
except ValueError as fehler:
    print("Fehler:", fehler)
```

```python falsch
def setze_retries(n):
    if n < 0:
        print(ValueError(f"retries darf nicht negativ sein: {n}"))
    return n

try:
    setze_retries(-1)
except ValueError as fehler:
    print("Fehler:", fehler)
```
