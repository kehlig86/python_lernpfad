---
id: s2-b02-l02
titel: Variablen
stufe: 2
block: 2
block_titel: Grundlagen und Struktur
nummer: 2
dauer_min: 30
version: 1
fuehrt_ein: [rf-variablen]
braucht: [print, strings, kommentare, variablen, zahlen, rechnen, bool, type, typumwandlung, objekte, methoden, f-strings, listen, index, len, in, listen-aendern, slicing, dict, get, tupel, sets, verschachtelt, vergleiche, bool-logik, if, einrueckung, for, range, while, schleifen-steuerung, zaehlmuster, assert, comprehensions, funktionen, return, parameter, scope, module, eigene-module, exceptions, raise, dateien, with, dateien-schreiben, json, klassen, self, zustand, klassen-design, debugging, venv, pip, rf-installation, rf-testfall, rf-ausfuehren, rf-projekt, rf-log, rf-libraries]
ziele:
  - Skalare, Listen und Dictionaries in Robot anlegen und auf einzelne Einträge zugreifen
  - Den Unterschied zwischen ${liste} und @{liste} beim Übergeben erklären
  - Gültigkeitsbereiche von Variablen kennen und Werte von außen setzen
---

## Drei Arten von Variablen {id=drei-arten-von-variablen typ=info}

Robot Framework kennt drei Schreibweisen, je nachdem, was eine Variable enthält:

```robot
*** Variables ***
${UMGEBUNG}       test
${TIMEOUT}        ${30}
@{BROWSER}        chromium    firefox
&{BENUTZER}       name=anna    rolle=admin

*** Test Cases ***
Variablen nutzen
    Log    ${UMGEBUNG}
    Log    ${BROWSER}[1]
    Log    ${BENUTZER}[rolle]
    Log Many    @{BROWSER}
```

- `${…}` ist ein einzelner Wert. Werte sind Text, außer du schreibst die Zahl selbst als Variable: `${30}` ist die Zahl 30, `30` der Text „30“.
- `@{…}` legt eine Liste an, `&{…}` ein Dictionary. Auf Einträge greifst du mit eckigen Klammern zu: `${BROWSER}[1]` ist `firefox`, `${BENUTZER}[rolle]` ist `admin`.
- Beim **Übergeben** entscheidet das Zeichen: `${BROWSER}` gibt die Liste als **ein** Argument weiter, `@{BROWSER}` packt sie aus, jeder Eintrag wird ein eigenes Argument.

Im Test legst du Variablen mit `${name}=` als Rückgabewert an oder seit Robot Framework 7 mit `VAR`:

```robot
*** Test Cases ***
Werte setzen
    VAR    ${zaehler}    ${0}
    VAR    ${token}    abc123    scope=SUITE
```

Eine Variable aus dem Test gilt nur in diesem Test. Mit `scope=SUITE` gilt sie für alle folgenden Tests der Suite, mit `scope=GLOBAL` überall.

```markdown hintergrund
Variablen im Abschnitt `*** Variables ***` schreibt man üblicherweise groß. So sieht man, dass sie für die ganze Datei gelten.

Von außen setzt du sie mit `robot --variable UMGEBUNG:stage tests/`. Das überschreibt den Wert aus der Datei. Umgebungsvariablen des Systems liest du mit `%{NAME}`, etwa `%{HOME}`. Für Passwörter und Tokens ist das der richtige Weg: Sie gehören nie in eine Datei im Repository.

Vor Robot Framework 7 hießen die Keywords dafür `Set Test Variable`, `Set Suite Variable` und `Set Global Variable`. Du triffst sie in älteren Tests noch oft.
```

## Zahl oder Text? {id=zahl-oder-text typ=frage}

Was meldet dieser Test?

```robot
*** Variables ***
${TIMEOUT}    ${30}

*** Test Cases ***
Timeout prüfen
    Should Be Equal    ${TIMEOUT}    30
```

```text wahl-richtig
`30 (integer) != 30 (string)`: Die Zahl 30 ist nicht gleich dem Text „30“.
```

```text wahl
Nichts, der Test ist grün, weil beide 30 sind.
---
`${30}` ist eine Zahl, `30` ein Text. `Should Be Equal` vergleicht wie Python, und da gilt `30 != "30"`.
```

```text wahl
`Variable '${30}' not found.`
---
`${30}` ist eine besondere Schreibweise für die Zahl 30 und keine Variable, die man anlegen muss.
```

```markdown erklaerung
Robot Framework sagt sogar dazu, welche Typen es verglichen hat. Abhilfe: beide als Zahl (`${30}`) oder `Should Be Equal As Integers    ${TIMEOUT}    30`, das beide Seiten vorher in Zahlen umwandelt.
```

## Liste oder ausgepackt? {id=liste-oder-ausgepackt typ=frage}

`Log Many` schreibt jedes Argument in eine eigene Log-Zeile. Was steht im Log?

```robot
*** Variables ***
@{BROWSER}    chromium    firefox

*** Test Cases ***
Browser loggen
    Log Many    @{BROWSER}
    Log Many    ${BROWSER}
```

```text wahl-richtig
`chromium`, `firefox`, dann `['chromium', 'firefox']`
```

```text wahl
Zweimal `chromium` und `firefox`
---
`${BROWSER}` gibt die ganze Liste als ein einziges Argument weiter. `Log Many` bekommt also eine Liste und loggt sie in einer Zeile.
```

```text wahl
Der zweite Schritt scheitert, weil eine Liste mit `@` angesprochen werden muss.
---
Eine Liste darf man mit `${…}` ansprechen. Dann ist sie ein einzelner Wert, eben die Liste.
```

```markdown erklaerung
`@{BROWSER}` packt aus: `Log Many` bekommt zwei Argumente. `${BROWSER}` reicht die Liste als Ganzes weiter: ein Argument. Das ist wie in Python der Unterschied zwischen `f(*liste)` und `f(liste)`.
```

## Variablen einsetzen {id=variablen-einsetzen typ=schreiben}

Robot Framework ersetzt `${name}` in einem Text durch den Wert der Variablen. Du baust das in Python nach.

**Aufgabe:** Schreib `einsetzen(text, variablen)`. Sie ersetzt jedes `${name}` im Text durch `variablen[name]`, umgewandelt in Text. Gibt es eine Variable nicht, löst sie `ValueError("Variable '${name}' not found.")` aus. Prüfe damit die Texte in `TEXTE` und gib aus:

```text
https://test.example.com:8443/login
Benutzer anna (admin)
Fehler: Variable '${PASSWORT}' not found.
```

```python start
VARIABLEN = {"UMGEBUNG": "test", "PORT": 8443, "NAME": "anna", "ROLLE": "admin"}
TEXTE = [
    "https://${UMGEBUNG}.example.com:${PORT}/login",
    "Benutzer ${NAME} (${ROLLE})",
    "Passwort ist ${PASSWORT}",
]
# Dein Code
```

```text tipp
`text.find("${")` liefert die Position des nächsten Anfangs oder -1. Von dort sucht `text.find("}", anfang)` das Ende.
```

```text tipp
Arbeite in einer `while`-Schleife: Name herausschneiden, prüfen, Text neu zusammensetzen aus dem Teil davor, dem Wert und dem Rest. Weiter, bis `find` -1 liefert.
```

```python check
zeilen = [z.strip() for z in ausgabe.splitlines() if z.strip()]
pruefe(zeilen == ["https://test.example.com:8443/login", "Benutzer anna (admin)", "Fehler: Variable '${PASSWORT}' not found."], f"Die Ausgabe passt noch nicht: {zeilen}")
pruefe(einsetzen("ohne Variablen", {}) == "ohne Variablen", "Ein Text ohne ${...} bleibt, wie er ist.")
pruefe(einsetzen("${A}${A}-${B}", {"A": 1, "B": True}) == "11-True", "Mehrere und direkt aufeinanderfolgende Variablen sollen gehen.")
```

```python loesung
VARIABLEN = {"UMGEBUNG": "test", "PORT": 8443, "NAME": "anna", "ROLLE": "admin"}
TEXTE = [
    "https://${UMGEBUNG}.example.com:${PORT}/login",
    "Benutzer ${NAME} (${ROLLE})",
    "Passwort ist ${PASSWORT}",
]

def einsetzen(text, variablen):
    anfang = text.find("${")
    while anfang != -1:
        ende = text.find("}", anfang)
        name = text[anfang + 2:ende]
        if name not in variablen:
            raise ValueError(f"Variable '${{{name}}}' not found.")
        wert = str(variablen[name])
        text = text[:anfang] + wert + text[ende + 1:]
        anfang = text.find("${", anfang + len(wert))
    return text

for text in TEXTE:
    try:
        print(einsetzen(text, VARIABLEN))
    except ValueError as fehler:
        print("Fehler:", fehler)
```

```python falsch
VARIABLEN = {"UMGEBUNG": "test", "PORT": 8443, "NAME": "anna", "ROLLE": "admin"}
TEXTE = [
    "https://${UMGEBUNG}.example.com:${PORT}/login",
    "Benutzer ${NAME} (${ROLLE})",
    "Passwort ist ${PASSWORT}",
]

def einsetzen(text, variablen):
    for name, wert in variablen.items():
        text = text.replace("${" + name + "}", str(wert))
    return text

for text in TEXTE:
    try:
        print(einsetzen(text, VARIABLEN))
    except ValueError as fehler:
        print("Fehler:", fehler)
```

```python falsch
VARIABLEN = {"UMGEBUNG": "test", "PORT": 8443, "NAME": "anna", "ROLLE": "admin"}
TEXTE = [
    "https://${UMGEBUNG}.example.com:${PORT}/login",
    "Benutzer ${NAME} (${ROLLE})",
    "Passwort ist ${PASSWORT}",
]

def einsetzen(text, variablen):
    anfang = text.find("${")
    if anfang != -1:
        ende = text.find("}", anfang)
        name = text[anfang + 2:ende]
        if name not in variablen:
            raise ValueError(f"Variable '${{{name}}}' not found.")
        text = text[:anfang] + str(variablen[name]) + text[ende + 1:]
    return text

for text in TEXTE:
    try:
        print(einsetzen(text, VARIABLEN))
    except ValueError as fehler:
        print("Fehler:", fehler)
```

```python richtig
VARIABLEN = {"UMGEBUNG": "test", "PORT": 8443, "NAME": "anna", "ROLLE": "admin"}
TEXTE = [
    "https://${UMGEBUNG}.example.com:${PORT}/login",
    "Benutzer ${NAME} (${ROLLE})",
    "Passwort ist ${PASSWORT}",
]

def einsetzen(text, variablen):
    ergebnis = ""
    rest = text
    while "${" in rest:
        davor, rest = rest.split("${", 1)
        name, rest = rest.split("}", 1)
        if name not in variablen:
            raise ValueError("Variable '${" + name + "}' not found.")
        ergebnis += davor + str(variablen[name])
    return ergebnis + rest

for text in TEXTE:
    try:
        print(einsetzen(text, VARIABLEN))
    except ValueError as fehler:
        print("Fehler:", fehler)
```

```markdown merksatz
Robot Framework setzt Variablen in jedes Argument ein, bevor ein Keyword es bekommt. Fehlt eine, scheitert der Schritt mit `Variable '${name}' not found.`
```

## Variablen auf deinem Rechner {id=variablen-auf-deinem-rechner typ=lokal}

Leg `tests/02__grundlagen/variablen.robot` an:

```robot
*** Variables ***
${UMGEBUNG}       test
@{BROWSER}        chromium    firefox
&{BENUTZER}       name=anna    rolle=admin

*** Test Cases ***
Werte anzeigen
    Log    URL: https://${UMGEBUNG}.example.com
    Log    Zweiter Browser: ${BROWSER}[1]
    Log    Rolle: ${BENUTZER}[rolle]
    VAR    ${geteilt}    aus dem ersten Test    scope=SUITE

Wert aus dem ersten Test
    Log    ${geteilt}
```

Starte die Datei zweimal und vergleiche im Log:

```text
robot --outputdir ergebnisse tests/02__grundlagen/variablen.robot
robot --outputdir ergebnisse --variable UMGEBUNG:stage tests/02__grundlagen/variablen.robot
```

Entferne zum Schluss `scope=SUITE` aus dem ersten Test und starte erneut.

```markdown selbstcheck
- Im ersten Lauf steht im Log `URL: https://test.example.com`, im zweiten `https://stage.example.com`
- Das Log zeigt `Zweiter Browser: firefox` und `Rolle: admin`
- Ohne `scope=SUITE` scheitert der zweite Test mit `Variable '${geteilt}' not found.`
```

```text tipp
`VAR` kennt Robot Framework erst ab Version 7. Meldet es `No keyword with name 'VAR' found`, ist eine ältere Version installiert: `robot --version`.
```

```text tipp
Hängt der zweite Test vom ersten ab, laufen beide nur zusammen und in dieser Reihenfolge. Das ist hier zur Übung so, für echte Tests ist es eine Falle. Block 4 zeigt, wie man gemeinsame Vorbereitung sauber löst.
```

```markdown merksatz
Werte, die sich je Lauf ändern, wie die Umgebung, kommen von außen mit `--variable`. Geheimnisse kommen aus Umgebungsvariablen mit `%{NAME}`, nie aus dem Repository.
```
