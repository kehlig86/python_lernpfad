---
id: s2-b04-l04
titel: Mehrere Umgebungen
stufe: 2
block: 4
block_titel: Testdesign
nummer: 4
dauer_min: 30
version: 1
fuehrt_ein: [rf-umgebungen]
braucht: [print, strings, kommentare, variablen, zahlen, rechnen, bool, type, typumwandlung, objekte, methoden, f-strings, listen, index, len, in, listen-aendern, slicing, dict, get, tupel, sets, verschachtelt, vergleiche, bool-logik, if, einrueckung, for, range, while, schleifen-steuerung, zaehlmuster, assert, comprehensions, funktionen, return, parameter, scope, module, eigene-module, exceptions, raise, dateien, with, dateien-schreiben, json, klassen, self, zustand, klassen-design, debugging, venv, pip, rf-installation, rf-testfall, rf-ausfuehren, rf-projekt, rf-log, rf-libraries, rf-variablen, rf-keywords, rf-resources, rf-kontrollfluss, rf-browser, rf-devtools, rf-selektoren, rf-warten, rf-setup, rf-tags, rf-daten]
ziele:
  - Dieselben Tests mit einer Variablendatei gegen DEV und TEST laufen lassen
  - Erklären, welcher Wert gewinnt, wenn eine Variable an mehreren Stellen steht
  - Passwörter aus Umgebungsvariablen holen, ohne dass sie im Log landen
---

## Eine Datei pro Umgebung {id=eine-datei-pro-umgebung typ=info}

Dieselben Tests sollen gegen DEV, TEST und später vielleicht eine Abnahme-Umgebung laufen. Was sich unterscheidet, sind Adressen, Zeitlimits und Zugangsdaten. Das gehört nicht in die Tests, sondern in eine **Variablendatei**. Eine Python-Datei mit einer Funktion `get_variables` reicht:

```python
# variablen/umgebungen.py
GEMEINSAM = {"BROWSER": "chromium", "TIMEOUT": "10s"}
UMGEBUNGEN = {
    "dev": {"BASIS_URL": "https://dev.example.test"},
    "test": {"BASIS_URL": "https://test.example.test", "TIMEOUT": "20s"},
}

def get_variables(umgebung="dev"):
    werte = dict(GEMEINSAM)
    werte.update(UMGEBUNGEN[umgebung])
    return werte
```

Beim Start gibst du die Datei an, hinter dem Doppelpunkt das Argument für `get_variables`:

```text
robot --variablefile variablen/umgebungen.py:test tests/
robot --variablefile variablen/umgebungen.py:test --variable BROWSER:firefox tests/
```

Im Test stehen dann nur noch Namen wie `${BASIS_URL}` und `${TIMEOUT}`. Einzelne Werte überschreibst du mit `--variable NAME:wert`.

Passwörter gehören in keine Datei im Repository. Sie kommen aus Umgebungsvariablen, die die Pipeline als geheime Variable setzt. Seit Robot Framework 7.4 gibt es dafür den Typ `Secret`:

```robot
*** Variables ***
${PASSWORT: Secret}    %{TESTPASS}

*** Test Cases ***
Anmelden
    Log    ${PASSWORT}
    Fill Secret    id=passwort    ${PASSWORT}
```

`%{TESTPASS}` liest die Umgebungsvariable `TESTPASS`. `Log` schreibt nur `<secret>` ins Log, und `Fill Secret` aus der Browser Library tippt den Wert ins Feld, ohne ihn zu protokollieren.

```markdown hintergrund
Eine Variablendatei darf auch JSON sein: `--variablefile dev.json`. Für eine Datei pro Umgebung ist das oft übersichtlicher, die Python-Variante kann dafür gemeinsame Werte teilen.

`%{TESTPASS=leer}` liefert `leer`, wenn die Umgebungsvariable fehlt. Ohne Vorgabe scheitert der Test mit `Environment variable '%{TESTPASS}' not found.` Bei Passwörtern ist das Scheitern meist besser als ein Ersatzwert.

Einen festen Text nimmt eine `Secret`-Variable nicht an: `${PASSWORT: Secret}    geheim` meldet `Value must have type 'Secret', got string.` So landet ein Passwort gar nicht erst im Klartext in der Suite.
```

## Welcher Wert gewinnt? {id=welcher-wert-gewinnt typ=frage}

In der Suite steht `${BASIS_URL}    http://localhost:8080` unter `*** Variables ***`. Gestartet wird mit `robot --variablefile variablen/umgebungen.py:test --variable BASIS_URL:http://x tests/`. Welchen Wert hat `${BASIS_URL}`?

```text wahl-richtig
`http://x`
```

```text wahl
`http://localhost:8080`
---
Der Wert aus `*** Variables ***` ist nur die Vorgabe. Variablendatei und Kommandozeile überschreiben ihn.
```

```text wahl
`https://test.example.test`
---
Das wäre so ohne `--variable`. Die Kommandozeile hat das letzte Wort.
```

```markdown erklaerung
Die Reihenfolge: `*** Variables ***` in der Suite ist die Vorgabe, eine Variablendatei überschreibt sie, und `--variable` überschreibt beides. So bleibt die Suite allein lauffähig, und die Pipeline bestimmt trotzdem die Umgebung.
```

## Wohin mit dem Passwort? {id=wohin-mit-dem-passwort typ=frage}

Der Test braucht das Passwort eines Testbenutzers. Wo gehört es hin?

```text wahl-richtig
In eine geheime Variable der Pipeline, gelesen mit `${PASSWORT: Secret}    %{TESTPASS}`.
```

```text wahl
In `variablen/umgebungen.py`, gleich neben die Adresse.
---
Dann kann es jeder lesen, der Zugriff auf das Repository hat, auch in jeder alten Version der Datei.
```

```text wahl
Unter `*** Variables ***` als `${PASSWORT}    Geheim123`.
---
Auch das steht im Klartext im Repository. Und `Log    ${PASSWORT}` schreibt es zusätzlich ins Log.
```

```markdown erklaerung
Die Pipeline speichert geheime Variablen verschlüsselt und blendet sie in ihren eigenen Logs aus. Mit dem Typ `Secret` zeigt auch das Robot-Log nur `<secret>`. Robot Framework selbst verschlüsselt nichts: Gibt ein Keyword den Wert weiter, kann er doch noch irgendwo erscheinen.
```

## Variablendatei mit Prüfung {id=variablendatei-mit-pruefung typ=schreiben}

Wer sich bei der Umgebung vertippt, bekommt von Robot Framework nur einen `KeyError` und danach Folgefehler wie `Variable '${TIMEOUT}' not found.` Das geht besser.

**Aufgabe:** Schreib `get_variables(umgebung="dev")`. Die Funktion baut aus `GEMEINSAM` und den Werten der Umgebung ein **neues** Dictionary, die Werte der Umgebung gewinnen. Bei einem unbekannten Namen wirft sie einen `ValueError` mit dem Text `Unbekannte Umgebung 'prod'. Bekannt: dev, test`. `GEMEINSAM` darf sich dabei nicht ändern. Die Ausgabe:

```text
dev: https://dev.example.test chromium 10s
test: https://test.example.test chromium 20s
Unbekannte Umgebung 'prod'. Bekannt: dev, test
```

```python start
GEMEINSAM = {"BROWSER": "chromium", "TIMEOUT": "10s"}
UMGEBUNGEN = {
    "dev": {"BASIS_URL": "https://dev.example.test"},
    "test": {"BASIS_URL": "https://test.example.test", "TIMEOUT": "20s"},
}

# Dein Code: get_variables(umgebung="dev")

for name in ["dev", "test", "prod"]:
    try:
        werte = get_variables(name)
        print(f"{name}: {werte['BASIS_URL']} {werte['BROWSER']} {werte['TIMEOUT']}")
    except ValueError as fehler:
        print(fehler)
```

```text tipp
`dict(GEMEINSAM)` legt eine Kopie an. Auf der Kopie darfst du `update` aufrufen, ohne `GEMEINSAM` zu ändern.
```

```text tipp
Die bekannten Namen bekommst du mit `", ".join(UMGEBUNGEN)`. Prüf mit `if umgebung not in UMGEBUNGEN:`, bevor du auf `UMGEBUNGEN[umgebung]` zugreifst.
```

```python check
zeilen = [z.strip() for z in ausgabe.splitlines() if z.strip()]
pruefe(zeilen == ["dev: https://dev.example.test chromium 10s", "test: https://test.example.test chromium 20s", "Unbekannte Umgebung 'prod'. Bekannt: dev, test"], f"Die Ausgabe passt noch nicht: {zeilen}")
pruefe(GEMEINSAM == {"BROWSER": "chromium", "TIMEOUT": "10s"}, "GEMEINSAM hat sich verändert. Arbeite auf einer Kopie.")
pruefe(get_variables()["BASIS_URL"] == "https://dev.example.test", "Ohne Argument soll dev gelten.")
get_variables("test")
pruefe(get_variables("dev")["TIMEOUT"] == "10s", "Nach einem Aufruf für test hat dev ein falsches Zeitlimit.")
werte = get_variables("dev")
werte["BROWSER"] = "firefox"
pruefe(get_variables("dev")["BROWSER"] == "chromium", "Jeder Aufruf soll ein neues Dictionary liefern.")
```

```python loesung
GEMEINSAM = {"BROWSER": "chromium", "TIMEOUT": "10s"}
UMGEBUNGEN = {
    "dev": {"BASIS_URL": "https://dev.example.test"},
    "test": {"BASIS_URL": "https://test.example.test", "TIMEOUT": "20s"},
}

def get_variables(umgebung="dev"):
    if umgebung not in UMGEBUNGEN:
        bekannt = ", ".join(UMGEBUNGEN)
        raise ValueError(f"Unbekannte Umgebung '{umgebung}'. Bekannt: {bekannt}")
    werte = dict(GEMEINSAM)
    werte.update(UMGEBUNGEN[umgebung])
    return werte

for name in ["dev", "test", "prod"]:
    try:
        werte = get_variables(name)
        print(f"{name}: {werte['BASIS_URL']} {werte['BROWSER']} {werte['TIMEOUT']}")
    except ValueError as fehler:
        print(fehler)
```

```python falsch
GEMEINSAM = {"BROWSER": "chromium", "TIMEOUT": "10s"}
UMGEBUNGEN = {
    "dev": {"BASIS_URL": "https://dev.example.test"},
    "test": {"BASIS_URL": "https://test.example.test", "TIMEOUT": "20s"},
}

def get_variables(umgebung="dev"):
    if umgebung not in UMGEBUNGEN:
        bekannt = ", ".join(UMGEBUNGEN)
        raise ValueError(f"Unbekannte Umgebung '{umgebung}'. Bekannt: {bekannt}")
    werte = GEMEINSAM
    werte.update(UMGEBUNGEN[umgebung])
    return werte

for name in ["dev", "test", "prod"]:
    try:
        werte = get_variables(name)
        print(f"{name}: {werte['BASIS_URL']} {werte['BROWSER']} {werte['TIMEOUT']}")
    except ValueError as fehler:
        print(fehler)
```

```python falsch
GEMEINSAM = {"BROWSER": "chromium", "TIMEOUT": "10s"}
UMGEBUNGEN = {
    "dev": {"BASIS_URL": "https://dev.example.test"},
    "test": {"BASIS_URL": "https://test.example.test", "TIMEOUT": "20s"},
}

def get_variables(umgebung="dev"):
    werte = dict(UMGEBUNGEN[umgebung])
    werte.update(GEMEINSAM)
    return werte

for name in ["dev", "test", "prod"]:
    try:
        werte = get_variables(name)
        print(f"{name}: {werte['BASIS_URL']} {werte['BROWSER']} {werte['TIMEOUT']}")
    except ValueError as fehler:
        print(fehler)
```

```python richtig
GEMEINSAM = {"BROWSER": "chromium", "TIMEOUT": "10s"}
UMGEBUNGEN = {
    "dev": {"BASIS_URL": "https://dev.example.test"},
    "test": {"BASIS_URL": "https://test.example.test", "TIMEOUT": "20s"},
}

def get_variables(umgebung="dev"):
    try:
        eigene = UMGEBUNGEN[umgebung]
    except KeyError:
        bekannt = ", ".join(UMGEBUNGEN)
        raise ValueError(f"Unbekannte Umgebung '{umgebung}'. Bekannt: {bekannt}")
    werte = {}
    werte.update(GEMEINSAM)
    werte.update(eigene)
    return werte

for name in ["dev", "test", "prod"]:
    try:
        werte = get_variables(name)
        print(f"{name}: {werte['BASIS_URL']} {werte['BROWSER']} {werte['TIMEOUT']}")
    except ValueError as fehler:
        print(fehler)
```

```markdown merksatz
Was sich zwischen Umgebungen unterscheidet, steht in einer Variablendatei. Passwörter kommen aus Umgebungsvariablen und werden mit dem Typ `Secret` gelesen.
```

## Umgebungen auf deinem Rechner {id=umgebungen-auf-deinem-rechner typ=lokal}

Bau in `robot-lernen` eine Variablendatei und nutze sie:

1. Leg `variablen/umgebungen.py` mit deiner Lösung an. Trag für `dev` und `test` die Adressen ein, unter denen die Anwendung deines Teams läuft. Ohne Zugang nimmst du für beide die Übungsseite aus Block 3 und unterscheidest nur das Zeitlimit.
2. Ersetz im Anmeldetest aus Block 3 die feste Adresse durch `${BASIS_URL}` und das feste Zeitlimit, falls es eins gibt, durch `${TIMEOUT}`.
3. Starte einmal mit `--variablefile variablen/umgebungen.py:dev` und einmal mit `:test`.
4. Starte mit `:prod` und lies die Meldung.
5. Setz eine Umgebungsvariable und lies sie in einem Test als `Secret`:

```text
# Linux und macOS
export TESTPASS=Uebung123
# Windows PowerShell
$env:TESTPASS = "Uebung123"
```

```robot
*** Variables ***
${PASSWORT: Secret}    %{TESTPASS}

*** Test Cases ***
Geheimnis bleibt geheim
    Log    ${PASSWORT}
```

```markdown selbstcheck
- Derselbe Test läuft ohne Änderung mit `:dev` und mit `:test`
- Bei `:prod` nennt die Meldung die bekannten Umgebungen
- Im Log steht `<secret>` und nicht das Passwort
- In keiner Datei im Projekt steht ein Passwort
```

```text tipp
`Setting variable '${PASSWORT: Secret}' failed: Environment variable '%{TESTPASS}' not found.` heißt: Die Umgebungsvariable fehlt in diesem Terminal. Sie gilt nur dort, wo du sie gesetzt hast, und nur bis zum Schließen.
```

```text tipp
Gibt es mit `Secret` einen anderen Fehler, obwohl `TESTPASS` gesetzt ist, prüf `robot --version`. Der Typ braucht Robot Framework 7.4 oder neuer, `pip install -U robotframework` bringt es auf den Stand.
```

```markdown merksatz
Eine Suite, viele Umgebungen: Die Umgebung wählt der Aufruf, nicht der Test.
```
