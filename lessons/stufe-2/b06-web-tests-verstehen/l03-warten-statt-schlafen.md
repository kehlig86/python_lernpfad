---
id: s2-b06-l03
titel: Warten statt schlafen
stufe: 2
block: 6
block_titel: Web-Tests verstehen
nummer: 3
dauer_min: 30
version: 1
fuehrt_ein: [rf-warten]
braucht: [print, strings, kommentare, variablen, zahlen, rechnen, bool, type, typumwandlung, objekte, methoden, f-strings, listen, index, len, in, listen-aendern, slicing, dict, get, tupel, sets, verschachtelt, vergleiche, bool-logik, if, einrueckung, for, range, while, schleifen-steuerung, zaehlmuster, assert, comprehensions, funktionen, return, parameter, scope, module, eigene-module, exceptions, raise, dateien, with, dateien-schreiben, json, klassen, self, zustand, klassen-design, debugging, venv, pip, rf-testfall, rf-libraries, rf-ausfuehren, rf-log, rf-variablen, rf-listen-dicts, rf-gueltigkeit, rf-umgebungen, rf-keywords, rf-argumente, rf-resources, rf-projekt, rf-kontrollfluss, rf-setup, rf-tags, rf-daten, rf-python-library, rf-library-meldungen, rf-library-klasse, rf-devtools, rf-selektoren]
ziele:
  - Erklären, warum feste Pausen mit Sleep Tests langsam und unzuverlässig machen
  - Das eingebaute Warten der Browser Library nutzen und seine Zeiten einstellen
  - Auf einen Zustand warten statt auf eine feste Zeit
---

## Warum Sleep keine Lösung ist {id=warum-sleep-keine-loesung typ=info}

Moderne Seiten laden Inhalte nach. Ein Test, der zu früh prüft, wird rot, obwohl die Anwendung in Ordnung ist. Die naheliegende Abhilfe ist eine Pause:

```robot
*** Test Cases ***
Mit fester Pause
    Click    id=starten
    Sleep    5s
    Get Text    id=status    ==    Fertig
```

Das ist doppelt schlecht: Meist ist die Seite nach einer Sekunde fertig, der Test wartet trotzdem fünf. Und an einem langsamen Tag reichen fünf Sekunden nicht. Hundert solcher Pausen machen eine Suite langsam **und** wackelig.

Die Browser Library wartet von selbst:

- **Aktionen** wie `Click` und `Fill Text` warten, bis das Element da, sichtbar und bedienbar ist, höchstens bis zum Timeout. Standard sind 10 Sekunden, einstellbar mit `Set Browser Timeout`.
- **Prüfungen** mit Operator, etwa `Get Text    id=status    ==    Fertig`, wiederholen sich bis zu einer Sekunde lang, bevor sie scheitern. Einstellbar beim Einbinden: `Library    Browser    retry_assertions_for=5s`.
- Für alles andere gibt es `Wait For Elements State`: Es wartet auf einen Zustand wie `visible`, `hidden` oder `enabled`.

```robot
*** Settings ***
Library    Browser    retry_assertions_for=5s

*** Test Cases ***
Mit Warten auf den Zustand
    Click    id=starten
    Wait For Elements State    "Fertig"    visible    timeout=10s
    Get Text    id=status    ==    Fertig
```

```markdown hintergrund
Für Prüfungen außerhalb des Browsers, etwa ob eine Datei angekommen ist, gibt es in BuiltIn `Wait Until Keyword Succeeds    30s    2s    Datei Sollte Da Sein`: Es versucht ein Keyword alle zwei Sekunden, höchstens dreißig Sekunden lang.

Ein höherer Timeout macht einen kaputten Test nur langsamer rot. Wartet ein Test regelmäßig lange, steckt meist ein Problem in der Anwendung oder in der Testumgebung dahinter, das man melden sollte.
```

## Zu kurz wiederholt {id=zu-kurz-wiederholt typ=frage}

Nach dem Klick auf „Starten“ wechselt der Status nach drei Sekunden von „Läuft“ auf „Fertig“. Die Library ist ohne Einstellungen eingebunden. Was passiert?

```robot
*** Settings ***
Library    Browser

*** Test Cases ***
Status prüfen
    Click    id=starten
    Get Text    id=status    ==    Fertig
```

```text wahl-richtig
`Get Text` wiederholt seine Prüfung eine Sekunde lang und scheitert dann mit „Läuft“ statt „Fertig“.
```

```text wahl
`Get Text` wartet bis zu 10 Sekunden, der Test ist grün.
---
Die 10 Sekunden gelten für Aktionen und das Finden des Elements. Das Element `id=status` ist sofort da. Die Prüfung seines Textes wiederholt sich standardmäßig nur eine Sekunde.
```

```text wahl
`Get Text` prüft genau einmal sofort nach dem Klick.
---
Prüfungen mit Operator wiederholt die Browser Library, aber nur bis `retry_assertions_for`, standardmäßig eine Sekunde.
```

```markdown erklaerung
Die Meldung lautet `Text 'Läuft' (str) should be 'Fertig' (str)`. Zwei Zeiten, zwei Zwecke: Der Timeout (10 Sekunden) gilt fürs Finden und Bedienen von Elementen, `retry_assertions_for` (1 Sekunde) für Prüfungen. Hier hilft `retry_assertions_for=5s` beim Einbinden oder ein `Wait For Elements State` vor der Prüfung.
```

## Sleep im Review {id=sleep-im-review typ=frage}

Im Merge Request einer Kollegin steht `Sleep    3s` vor jeder Prüfung. Ihr Argument: „Damit ist der Test stabil.“ Was antwortest du?

```text wahl-richtig
Feste Pausen machen den Test langsam und nur scheinbar stabil. Besser auf den Zustand warten, den der Test braucht.
```

```text wahl
Das ist in Ordnung, drei Sekunden fallen nicht ins Gewicht.
---
Bei hundert Prüfungen sind es fünf Minuten pro Lauf. Und an einem langsamen Tag reichen drei Sekunden trotzdem nicht.
```

```text wahl
Sie soll stattdessen `Sleep    10s` nehmen, dann ist es sicher.
---
Damit wird der Test noch langsamer, und sicher ist er immer noch nicht. Es bleibt eine geratene Zeit.
```

```markdown erklaerung
Gewartet wird auf einen Zustand, nicht auf eine Uhrzeit: „bis der Text Fertig erscheint“ statt „drei Sekunden“. Dann ist der Test so schnell wie die Anwendung und wartet nur, wenn es nötig ist.
```

## Wiederholen bis zum Timeout {id=wiederholen-bis-zum-timeout typ=schreiben}

Du baust das Wiederholen einer Prüfung in Python nach. Statt echter Zeit gibt es eine gedachte Uhr in Sekunden.

**Aufgabe:** Schreib `warte_auf(abfrage, erwartet, timeout, intervall)`. `abfrage(t)` liefert den Wert zur Zeit `t`. Die Funktion fragt bei `t = 0`, dann alle `intervall` Sekunden, auch noch genau bei `t = timeout`. Stimmt der Wert, gibt sie `t` zurück. Ist danach keine Zeit mehr, löst sie `AssertionError("'<letzter Wert>' != '<erwartet>' nach <timeout> s")` aus. Prüfe damit `status` und gib aus:

```text
Fertig nach 3.0 s
Fehler: 'Läuft' != 'Fertig' nach 1 s
```

```python start
def status(t):
    """Der Status wechselt drei Sekunden nach dem Klick."""
    if t >= 3:
        return "Fertig"
    return "Läuft"

# Dein Code
```

```text tipp
Eine `while True`-Schleife: Wert holen, bei Treffer `return t`. Sonst prüfen, ob `t + intervall` über dem Timeout liegt, dann Fehler. Sonst `t += intervall`.
```

```text tipp
Damit `3.0` ausgegeben wird, startet `t` bei `0.0`. Mit dem Intervall `0.5` bleiben die Werte genau, ohne Rundungsfehler.
```

```python check
zeilen = [z.strip() for z in ausgabe.splitlines() if z.strip()]
pruefe(zeilen == ["Fertig nach 3.0 s", "Fehler: 'Läuft' != 'Fertig' nach 1 s"], f"Die Ausgabe passt noch nicht: {zeilen}")
pruefe(warte_auf(status, "Fertig", 3, 1) == 3, "Auch genau beim Timeout soll noch einmal gefragt werden.")
pruefe(warte_auf(lambda t: "da", "da", 5, 1) == 0, "Stimmt der Wert sofort, ist die Antwort 0.")
gefragt = []
def zaehlend(t):
    gefragt.append(t)
    return "nie"
try:
    warte_auf(zaehlend, "Fertig", 2, 0.5)
except AssertionError:
    pass
pruefe(gefragt == [0, 0.5, 1.0, 1.5, 2.0], f"Bei Timeout 2 und Intervall 0.5 soll fünfmal gefragt werden, nicht zu den Zeiten {gefragt}.")
```

```python loesung
def status(t):
    """Der Status wechselt drei Sekunden nach dem Klick."""
    if t >= 3:
        return "Fertig"
    return "Läuft"

def warte_auf(abfrage, erwartet, timeout, intervall):
    t = 0.0
    while True:
        wert = abfrage(t)
        if wert == erwartet:
            return t
        if t + intervall > timeout:
            raise AssertionError(f"'{wert}' != '{erwartet}' nach {timeout} s")
        t += intervall

print(f"Fertig nach {warte_auf(status, 'Fertig', 10, 0.5)} s")
try:
    warte_auf(status, "Fertig", 1, 0.5)
except AssertionError as fehler:
    print("Fehler:", fehler)
```

```python falsch
def status(t):
    """Der Status wechselt drei Sekunden nach dem Klick."""
    if t >= 3:
        return "Fertig"
    return "Läuft"

def warte_auf(abfrage, erwartet, timeout, intervall):
    t = 0.0
    while t < timeout:
        wert = abfrage(t)
        if wert == erwartet:
            return t
        t += intervall
    raise AssertionError(f"'{wert}' != '{erwartet}' nach {timeout} s")

print(f"Fertig nach {warte_auf(status, 'Fertig', 10, 0.5)} s")
try:
    warte_auf(status, "Fertig", 1, 0.5)
except AssertionError as fehler:
    print("Fehler:", fehler)
```

```python falsch
def status(t):
    """Der Status wechselt drei Sekunden nach dem Klick."""
    if t >= 3:
        return "Fertig"
    return "Läuft"

def warte_auf(abfrage, erwartet, timeout, intervall):
    wert = abfrage(timeout)
    if wert == erwartet:
        return timeout
    raise AssertionError(f"'{wert}' != '{erwartet}' nach {timeout} s")

print(f"Fertig nach {warte_auf(status, 'Fertig', 10, 0.5)} s")
try:
    warte_auf(status, "Fertig", 1, 0.5)
except AssertionError as fehler:
    print("Fehler:", fehler)
```

```python richtig
def status(t):
    """Der Status wechselt drei Sekunden nach dem Klick."""
    if t >= 3:
        return "Fertig"
    return "Läuft"

def warte_auf(abfrage, erwartet, timeout, intervall):
    zeitpunkte = []
    t = 0.0
    while t <= timeout:
        zeitpunkte.append(t)
        t += intervall
    for t in zeitpunkte:
        wert = abfrage(t)
        if wert == erwartet:
            return t
    raise AssertionError(f"'{wert}' != '{erwartet}' nach {timeout} s")

print(f"Fertig nach {warte_auf(status, 'Fertig', 10, 0.5)} s")
try:
    warte_auf(status, "Fertig", 1, 0.5)
except AssertionError as fehler:
    print("Fehler:", fehler)
```

```markdown merksatz
Gute Wartelogik fragt immer wieder nach dem Zustand und gibt erst am Timeout auf. Sie ist so schnell wie die Anwendung und so geduldig wie nötig.
```

## Warten auf deinem Rechner {id=warten-auf-deinem-rechner typ=lokal}

Bau dir eine kleine Seite, die sich verzögert ändert. Leg `tests/03__browser/verzoegert.html` an:

```text
<!doctype html>
<html><body>
  <button id="starten" onclick="setTimeout(() => document.getElementById('status').textContent = 'Fertig', 3000)">Starten</button>
  <p id="status">Läuft</p>
</body></html>
```

Und daneben `tests/03__browser/warten.robot`:

```robot
*** Settings ***
Library    Browser

*** Test Cases ***
Status wird fertig
    New Page    file://${CURDIR}/verzoegert.html
    Click    id=starten
    Get Text    id=status    ==    Fertig
```

1. Starte den Test. Er scheitert nach etwa einer Sekunde.
2. Füge vor der Prüfung `Wait For Elements State    "Fertig"    visible    timeout=10s` ein. Jetzt ist er grün.
3. Entferne die Zeile wieder und stell stattdessen beim Einbinden `retry_assertions_for=5s` ein. Auch so ist er grün.
4. Vergleiche im Log die Dauer des Tests mit einer Variante mit `Sleep    5s`.

```markdown selbstcheck
- Ohne Warten scheitert der Test mit `Text 'Läuft' (str) should be 'Fertig' (str)`
- Mit `Wait For Elements State` ist der Test grün und dauert gut drei Sekunden
- Mit `retry_assertions_for=5s` ist der Test ebenfalls grün
- Die Variante mit `Sleep    5s` dauert im Log merklich länger
```

```text tipp
Unter Windows enthält `${CURDIR}` Backslashes. Schreib dann `file:///${CURDIR}/verzoegert.html` mit drei Schrägstrichen. Chromium kommt mit beiden Schreibweisen zurecht.
```

```text tipp
Die Dauer jedes Tests steht im Log rechts neben dem Namen, und im Report in einer eigenen Spalte.
```

```markdown merksatz
Warte auf den Zustand, den der Test braucht, nicht auf eine Zeit. `Sleep` gehört höchstens in einen Versuch, nie in einen fertigen Test.
```
