---
titel: JSON – strukturierte Daten als Text
dauer_min: 25
version: 1
fuehrt_ein: [json]
ziele:
  - JSON-Text mit json.loads in Dictionaries und Listen umwandeln und darin Werte finden
  - Python-Daten mit json.dumps und json.dump lesbar als JSON ausgeben und speichern
  - Ungültiges JSON erkennen und verständlich melden
---

## JSON: Text, der wie Python aussieht {id=json-text-wie-python typ=info niveau=einstieg}

Fast jede API antwortet mit JSON, und viele Konfigurationen sind JSON-Dateien. JSON sieht aus wie ein Python-Dictionary, ist aber **Text**:

```python
import json

text = '{"dienst": "login", "aktiv": true, "ports": [80, 443]}'
daten = json.loads(text)        # Text → Python
print(daten["ports"][1])        # 443
print(json.dumps(daten))        # Python → Text
```

`json.loads` (load string) macht aus dem Text Dictionaries, Listen, Zahlen und Texte. Damit arbeitest du wie gewohnt. `json.dumps` (dump string) macht daraus wieder Text, etwa um ihn zu speichern oder zu senden.

## Was JSON aus Python macht {id=was-json-aus-python-macht typ=info}

JSON kennt weniger Typen als Python. Beim Umwandeln gilt:

| JSON | Python |
| --- | --- |
| `{"a": 1}` (Objekt) | `dict` |
| `[1, 2]` (Array) | `list`; ein Tupel wird beim Schreiben zur Liste |
| `"text"` | `str`, immer in **doppelten** Anführungszeichen |
| `true`, `false` | `True`, `False` |
| `null` | `None` |

Für Dateien gibt es die Varianten ohne „s“: `json.load(datei)` liest aus einer geöffneten Datei, `json.dump(daten, datei)` schreibt hinein.

```python
with open("konfig.json", "w", encoding="utf-8") as datei:
    json.dump(konfig, datei, indent=2, ensure_ascii=False)
```

`indent=2` rückt ein, damit Menschen es lesen können. `ensure_ascii=False` lässt Umlaute stehen, statt sie als `\u00fc` zu schreiben.

Ist der Text kein gültiges JSON, löst `json.loads` einen `json.JSONDecodeError` aus. Das ist eine Art `ValueError`. Häufige Ursachen: einfache Anführungszeichen, ein Komma nach dem letzten Eintrag, `True` statt `true`.

```markdown hintergrund
Schlüssel sind in JSON immer Texte. `json.dumps({1: "a"})` ergibt `{"1": "a"}`, und nach dem Zurücklesen ist der Schlüssel `"1"`, nicht mehr `1`.

Nicht alles lässt sich in JSON umwandeln: Ein Datum aus `datetime` oder ein Set führt zu einem `TypeError`. Dann wandelst du es vorher selbst in Text oder eine Liste um.

Bibliotheken wie `requests` haben eine Abkürzung: `antwort.json()` ruft für dich `json.loads` auf den Text der Antwort auf.

`dict(standard)` und `standard.copy()` kopieren flach. Stecken in den Standardwerten weitere Dictionaries, teilt die Kopie sie mit dem Original; dann hilft `copy.deepcopy(standard)`.
```

## Was gibt der Code aus? {id=was-gibt-der-code-aus typ=vorhersage}

Eine API-Antwort wird umgewandelt. Was erscheint?

```python code
import json

text = '{"dienst": "login", "aktiv": true, "ports": [80, 443], "notiz": null}'
daten = json.loads(text)
print(daten["aktiv"], daten["notiz"])
print(daten["ports"][1] + 1)
print(type(daten).__name__)
```

```text denkfehler
true null
444
dict
---
Nach `json.loads` sind es Python-Werte: `true` wird zu `True`, `null` zu `None`.
```

```text denkfehler
True None
444
str
---
`json.loads` liefert kein Text mehr, sondern ein Dictionary.
```

```text tipp
Übersetz das JSON in Python-Werte: Was wird aus `true` und `null`?
```

```text tipp
Nach `json.loads` sind es Python-Werte: `True`, `None`, eine Liste mit echten Zahlen und ein Dictionary.
```

```markdown erklaerung
`true` und `null` werden zu `True` und `None`, die Zahlen bleiben Zahlen. Das Ganze ist ein `dict`.
```

## Zurück zu JSON {id=zurueck-zu-json typ=vorhersage niveau=einstieg}

Was gibt der Code aus?

```python code
import json

daten = {"name": "anna", "admin": False, "rollen": ("leser",)}
print(json.dumps(daten))
```

```text denkfehler
{'name': 'anna', 'admin': False, 'rollen': ('leser',)}
---
`json.dumps` liefert JSON-Text: `false` klein geschrieben, das Tupel als Liste in eckigen Klammern.
```

```text denkfehler
{"name": "anna", "admin": False, "rollen": ["leser"]}
---
JSON schreibt Wahrheitswerte klein: `false`.
```

```text tipp
Geh jeden Wert durch: Wie schreibt JSON `False` und ein Tupel?
```

```text tipp
JSON schreibt Wahrheitswerte klein und kennt keine Tupel, nur Listen in eckigen Klammern. Texte stehen in doppelten Anführungszeichen.
```

```markdown erklaerung
Im JSON-Text stehen Texte in doppelten Anführungszeichen, `False` wird zu `false`, und aus dem Tupel wird eine Liste.
```

## Fehler finden: niemand ist aktiv {id=fehler-finden-niemand-aktiv typ=bug}

Das Skript soll aus einer API-Antwort die aktiven Benutzer heraussuchen. Es findet keinen.

**Aufgabe:** Führe den Code aus. Überlege, welchen Wert `b["aktiv"]` nach `json.loads` hat, und repariere die Bedingung.

```python start
import json

antwort = '{"benutzer": [{"name": "anna", "aktiv": true}, {"name": "ben", "aktiv": false}]}'
daten = json.loads(antwort)
aktive = []
for b in daten["benutzer"]:
    if b["aktiv"] == "true":
        aktive.append(b["name"])
print("Aktiv:", aktive)
```

```text tipp
Nach `json.loads` ist `b["aktiv"]` kein Text mehr, sondern `True` oder `False`.
```

```text tipp
Ein Wahrheitswert kann direkt in der Bedingung stehen: `if b["aktiv"]`.
```

```python check
pruefe("Aktiv: ['anna']" in ausgabe, "Nur anna ist aktiv.")
fall = nochmal(antwort='{"benutzer": [{"name": "a", "aktiv": false}, {"name": "b", "aktiv": true}, {"name": "c", "aktiv": true}]}')
pruefe(fall.aktive == ["b", "c"], f"Mit einer anderen Antwort kommt {fall.aktive!r} heraus.")
```

```python loesung
import json

antwort = '{"benutzer": [{"name": "anna", "aktiv": true}, {"name": "ben", "aktiv": false}]}'
daten = json.loads(antwort)
aktive = []
for b in daten["benutzer"]:
    if b["aktiv"]:
        aktive.append(b["name"])
print("Aktiv:", aktive)
```

```python falsch
import json

antwort = '{"benutzer": [{"name": "anna", "aktiv": true}, {"name": "ben", "aktiv": false}]}'
daten = json.loads(antwort)
aktive = []
for b in daten["benutzer"]:
    if b["aktiv"] != "false":
        aktive.append(b["name"])
print("Aktiv:", aktive)
```

```python falsch
import json

antwort = '{"benutzer": [{"name": "anna", "aktiv": true}, {"name": "ben", "aktiv": false}]}'
daten = json.loads(antwort)
aktive = []
for b in daten["benutzer"]:
    if b["aktiv"] == "True":
        aktive.append(b["name"])
print("Aktiv:", aktive)
```

```markdown merksatz
Nach `json.loads` arbeitest du mit Python-Werten: `True`, `False`, `None`, Zahlen. Vergleiche mit `"true"` treffen nie.
```

## Lesbar ausgeben {id=lesbar-ausgeben typ=aendern}

Der Bericht soll im Pipeline-Log lesbar erscheinen. Noch steht alles in einer Zeile, und aus „Prüfung“ wird `Pr\u00fcfung`.

**Aufgabe:** Ändere den Aufruf von `json.dumps` so, dass er mit zwei Leerzeichen einrückt und Umlaute stehen lässt.

```python start
import json

bericht = {"titel": "Prüfung Nachtlauf", "bestanden": 41, "fehlgeschlagen": ["suche"]}
print(json.dumps(bericht))
```

```text tipp
Beides sind Argumente mit Namen: `indent=...` und `ensure_ascii=...`.
```

```text tipp
`json.dumps(bericht, indent=2, ensure_ascii=False)`
```

```python check
import json
pruefe("Prüfung" in ausgabe, "Die Umlaute sollen lesbar bleiben: ensure_ascii=False.")
pruefe(ausgabe.strip() == json.dumps(bericht, indent=2, ensure_ascii=False), "Die Ausgabe soll mit zwei Leerzeichen eingerückt sein: indent=2.")
```

```python loesung
import json

bericht = {"titel": "Prüfung Nachtlauf", "bestanden": 41, "fehlgeschlagen": ["suche"]}
print(json.dumps(bericht, indent=2, ensure_ascii=False))
```

```python falsch
import json

bericht = {"titel": "Prüfung Nachtlauf", "bestanden": 41, "fehlgeschlagen": ["suche"]}
print(json.dumps(bericht, indent=2))
```

```python falsch
import json

bericht = {"titel": "Prüfung Nachtlauf", "bestanden": 41, "fehlgeschlagen": ["suche"]}
print(json.dumps(bericht, ensure_ascii=False))
```

```markdown merksatz
Für Menschen: `indent=2, ensure_ascii=False`. Für Maschinen reicht die kompakte Form.
```

## Fehlgeschlagene Tests aus der Antwort {id=fehlgeschlagene-tests typ=schreiben}

Der Testserver liefert die Ergebnisse eines Laufs als JSON.

**Aufgabe:** Schreib `fehlgeschlagen(text)`. Sie wandelt den JSON-Text um und gibt die Namen aller Tests mit dem Status `FAIL` als Liste zurück, in der Reihenfolge der Antwort. Gib dann aus:

```ausgabe
Fehlgeschlagen: ['suche']
```

```python start-einstieg
import json

ANTWORT = '''{"lauf": "nachtlauf", "tests": [
  {"name": "login", "status": "PASS", "dauer": 1.2},
  {"name": "suche", "status": "FAIL", "dauer": 3.4},
  {"name": "export", "status": "PASS", "dauer": 0.8}
]}'''

def fehlgeschlagen(text):
    daten = json.___(text)
    ergebnis = []
    for t in daten[___]:
        if t["status"] == "FAIL":
            ergebnis.append(t["name"])
    return ergebnis

print("Fehlgeschlagen:", fehlgeschlagen(ANTWORT))
```

```python start
import json

ANTWORT = '''{"lauf": "nachtlauf", "tests": [
  {"name": "login", "status": "PASS", "dauer": 1.2},
  {"name": "suche", "status": "FAIL", "dauer": 3.4},
  {"name": "export", "status": "PASS", "dauer": 0.8}
]}'''

# Funktion fehlgeschlagen(text)

print("Fehlgeschlagen:", fehlgeschlagen(ANTWORT))
```

```python start-sicher
import json

ANTWORT = '''{"lauf": "nachtlauf", "tests": [
  {"name": "login", "status": "PASS", "dauer": 1.2},
  {"name": "suche", "status": "FAIL", "dauer": 3.4},
  {"name": "export", "status": "PASS", "dauer": 0.8}
]}'''
# Dein Code
```

```text tipp
`json.loads(text)` liefert ein Dictionary. Die Tests stehen als Liste unter dem Schlüssel `"tests"`.
```

```text tipp
Jeder Test ist wieder ein Dictionary: `t["name"]`, `t["status"]`.
```

```python check
pruefe("Fehlgeschlagen: ['suche']" in ausgabe, "Ausgegeben werden soll: Fehlgeschlagen: ['suche']")
probe = '{"lauf": "x", "tests": [{"name": "a", "status": "FAIL"}, {"name": "b", "status": "SKIP"}, {"name": "c", "status": "FAIL"}]}'
pruefe(fehlgeschlagen(probe) == ["a", "c"], f"fehlgeschlagen(...) soll ['a', 'c'] liefern, nicht {fehlgeschlagen(probe)!r}.")
pruefe(fehlgeschlagen('{"lauf": "x", "tests": []}') == [], "Ohne Tests soll eine leere Liste zurückkommen.")
```

```python loesung
import json

ANTWORT = '''{"lauf": "nachtlauf", "tests": [
  {"name": "login", "status": "PASS", "dauer": 1.2},
  {"name": "suche", "status": "FAIL", "dauer": 3.4},
  {"name": "export", "status": "PASS", "dauer": 0.8}
]}'''

def fehlgeschlagen(text):
    daten = json.loads(text)
    ergebnis = []
    for t in daten["tests"]:
        if t["status"] == "FAIL":
            ergebnis.append(t["name"])
    return ergebnis

print("Fehlgeschlagen:", fehlgeschlagen(ANTWORT))
```

```python falsch
import json

ANTWORT = '''{"lauf": "nachtlauf", "tests": [
  {"name": "login", "status": "PASS", "dauer": 1.2},
  {"name": "suche", "status": "FAIL", "dauer": 3.4},
  {"name": "export", "status": "PASS", "dauer": 0.8}
]}'''

def fehlgeschlagen(text):
    daten = json.loads(text)
    ergebnis = []
    for t in daten["tests"]:
        if t["status"] != "PASS":
            ergebnis.append(t["name"])
    return ergebnis

print("Fehlgeschlagen:", fehlgeschlagen(ANTWORT))
```

```python falsch
import json

ANTWORT = '''{"lauf": "nachtlauf", "tests": [
  {"name": "login", "status": "PASS", "dauer": 1.2},
  {"name": "suche", "status": "FAIL", "dauer": 3.4},
  {"name": "export", "status": "PASS", "dauer": 0.8}
]}'''

def fehlgeschlagen(text):
    daten = json.loads(text)
    ergebnis = []
    for t in daten["tests"]:
        if t["status"] == "FAIL":
            ergebnis.append(t)
    return ergebnis

print("Fehlgeschlagen:", fehlgeschlagen(ANTWORT))
```

```python falsch
import json

ANTWORT = '''{"lauf": "nachtlauf", "tests": [
  {"name": "login", "status": "PASS", "dauer": 1.2},
  {"name": "suche", "status": "FAIL", "dauer": 3.4},
  {"name": "export", "status": "PASS", "dauer": 0.8}
]}'''

def fehlgeschlagen(text):
    ergebnis = []
    for t in text:
        if "FAIL" in t:
            ergebnis.append(t["name"])
    return ergebnis

print("Fehlgeschlagen:", fehlgeschlagen(ANTWORT))
```

```python richtig
import json

ANTWORT = '''{"lauf": "nachtlauf", "tests": [
  {"name": "login", "status": "PASS", "dauer": 1.2},
  {"name": "suche", "status": "FAIL", "dauer": 3.4},
  {"name": "export", "status": "PASS", "dauer": 0.8}
]}'''

def fehlgeschlagen(text):
    namen = []
    for test in json.loads(text)["tests"]:
        if test["status"] == "FAIL":
            namen.append(test["name"])
    return namen

print("Fehlgeschlagen:", fehlgeschlagen(ANTWORT))
```

```markdown merksatz
Eine API-Antwort liest du in zwei Schritten: `json.loads`, dann mit Schlüsseln und Positionen zu den Werten, wie in jeder verschachtelten Struktur.
```

## Herausforderung: Konfiguration mit Standardwerten {id=herausforderung-konfiguration typ=schreiben niveau=sicher}

Eine Testkonfiguration soll nur die Werte enthalten müssen, die vom Standard abweichen.

**Aufgabe:** Schreib `lade_konfig(pfad, standard)`. Sie gibt ein **neues** Dictionary zurück: die Standardwerte, überschrieben durch die Werte aus der JSON-Datei `pfad`. `standard` selbst bleibt unverändert.

- Fehlt die Datei, legt sie sie mit den Standardwerten an (`json.dump` mit `indent=2`) und gibt eine Kopie der Standardwerte zurück.
- Ist die Datei kein gültiges JSON, löst sie `ValueError("Konfiguration <pfad> ist kein gültiges JSON")` aus.

Für das Beispiel darunter soll erscheinen:

```ausgabe
{'umgebung': 'test', 'timeout': 60, 'browser': 'chromium'}
```

```python start
import json

STANDARD = {"umgebung": "test", "timeout": 30, "browser": "chromium"}
with open("konfig.json", "w", encoding="utf-8") as datei:
    datei.write('{"timeout": 60}')

# Dein Code
```

```text tipp
`konfig = standard.copy()` und danach `konfig.update(gelesen)`: So bleibt `standard` unberührt.
```

```text tipp
Zwei Fehler fängst du getrennt ab: `FileNotFoundError` beim Öffnen und `json.JSONDecodeError` beim Lesen. Nur im zweiten Fall löst du deinen `ValueError` aus.
```

```python check
import json, os
pruefe("{'umgebung': 'test', 'timeout': 60, 'browser': 'chromium'}" in ausgabe, f"Die Ausgabe passt noch nicht: {ausgabe.strip()}")
standard = {"a": 1, "b": 2}
with open("teil.json", "w", encoding="utf-8") as datei:
    datei.write('{"b": 5, "c": 7}')
pruefe(lade_konfig("teil.json", standard) == {"a": 1, "b": 5, "c": 7}, "Werte aus der Datei sollen die Standardwerte überschreiben und ergänzen.")
pruefe(standard == {"a": 1, "b": 2}, "standard darf nicht verändert werden. Arbeite mit einer Kopie.")
if os.path.exists("neu.json"):
    os.remove("neu.json")
pruefe(lade_konfig("neu.json", standard) == {"a": 1, "b": 2}, "Fehlt die Datei, sollen die Standardwerte zurückkommen.")
pruefe(os.path.exists("neu.json"), "Fehlt die Datei, soll lade_konfig sie mit den Standardwerten anlegen.")
with open("neu.json", encoding="utf-8") as datei:
    pruefe(json.load(datei) == standard, "In der neuen Datei sollen die Standardwerte als JSON stehen.")
with open("kaputt.json", "w", encoding="utf-8") as datei:
    datei.write("{'timeout': 60,}")
try:
    lade_konfig("kaputt.json", standard)
    meldung = None
except ValueError as fehler:
    meldung = str(fehler)
pruefe(meldung == "Konfiguration kaputt.json ist kein gültiges JSON", f"Bei ungültigem JSON soll der ValueError 'Konfiguration kaputt.json ist kein gültiges JSON' kommen, nicht {meldung!r}.")
```

```python loesung
import json

STANDARD = {"umgebung": "test", "timeout": 30, "browser": "chromium"}
with open("konfig.json", "w", encoding="utf-8") as datei:
    datei.write('{"timeout": 60}')

def lade_konfig(pfad, standard):
    konfig = standard.copy()
    try:
        with open(pfad, encoding="utf-8") as datei:
            gelesen = json.load(datei)
    except FileNotFoundError:
        with open(pfad, "w", encoding="utf-8") as datei:
            json.dump(standard, datei, indent=2)
        return konfig
    except json.JSONDecodeError:
        raise ValueError(f"Konfiguration {pfad} ist kein gültiges JSON")
    konfig.update(gelesen)
    return konfig

print(lade_konfig("konfig.json", STANDARD))
```

```python falsch
import json

STANDARD = {"umgebung": "test", "timeout": 30, "browser": "chromium"}
with open("konfig.json", "w", encoding="utf-8") as datei:
    datei.write('{"timeout": 60}')

def lade_konfig(pfad, standard):
    try:
        with open(pfad, encoding="utf-8") as datei:
            gelesen = json.load(datei)
    except FileNotFoundError:
        with open(pfad, "w", encoding="utf-8") as datei:
            json.dump(standard, datei, indent=2)
        return standard.copy()
    except json.JSONDecodeError:
        raise ValueError(f"Konfiguration {pfad} ist kein gültiges JSON")
    standard.update(gelesen)
    return standard

print(lade_konfig("konfig.json", STANDARD))
```

```python falsch
import json

STANDARD = {"umgebung": "test", "timeout": 30, "browser": "chromium"}
with open("konfig.json", "w", encoding="utf-8") as datei:
    datei.write('{"timeout": 60}')

def lade_konfig(pfad, standard):
    konfig = standard.copy()
    try:
        with open(pfad, encoding="utf-8") as datei:
            gelesen = json.load(datei)
    except FileNotFoundError:
        return konfig
    except json.JSONDecodeError:
        raise ValueError(f"Konfiguration {pfad} ist kein gültiges JSON")
    konfig.update(gelesen)
    return konfig

print(lade_konfig("konfig.json", STANDARD))
```

```python falsch
import json

STANDARD = {"umgebung": "test", "timeout": 30, "browser": "chromium"}
with open("konfig.json", "w", encoding="utf-8") as datei:
    datei.write('{"timeout": 60}')

def lade_konfig(pfad, standard):
    konfig = standard.copy()
    try:
        with open(pfad, encoding="utf-8") as datei:
            gelesen = json.load(datei)
    except FileNotFoundError:
        with open(pfad, "w", encoding="utf-8") as datei:
            json.dump(standard, datei, indent=2)
        return konfig
    konfig.update(gelesen)
    return konfig

print(lade_konfig("konfig.json", STANDARD))
```

```python falsch
import json

STANDARD = {"umgebung": "test", "timeout": 30, "browser": "chromium"}
with open("konfig.json", "w", encoding="utf-8") as datei:
    datei.write('{"timeout": 60}')

def lade_konfig(pfad, standard):
    try:
        with open(pfad, encoding="utf-8") as datei:
            return json.load(datei)
    except FileNotFoundError:
        with open(pfad, "w", encoding="utf-8") as datei:
            json.dump(standard, datei, indent=2)
        return standard.copy()
    except json.JSONDecodeError:
        raise ValueError(f"Konfiguration {pfad} ist kein gültiges JSON")

print(lade_konfig("konfig.json", STANDARD))
```

```python richtig
import json

STANDARD = {"umgebung": "test", "timeout": 30, "browser": "chromium"}
with open("konfig.json", "w", encoding="utf-8") as datei:
    datei.write('{"timeout": 60}')

def lade_konfig(pfad, standard):
    try:
        with open(pfad, encoding="utf-8") as datei:
            text = datei.read()
    except FileNotFoundError:
        with open(pfad, "w", encoding="utf-8") as datei:
            datei.write(json.dumps(standard, indent=2))
        return dict(standard)
    try:
        gelesen = json.loads(text)
    except ValueError:
        raise ValueError(f"Konfiguration {pfad} ist kein gültiges JSON") from None
    konfig = dict(standard)
    konfig.update(gelesen)
    return konfig

print(lade_konfig("konfig.json", STANDARD))
```

```markdown merksatz
Standardwerte kopieren, dann mit der Datei überschreiben. Fehlende Datei und kaputte Datei sind zwei verschiedene Fälle und verdienen zwei verschiedene Antworten.
```

## Wofür in Robot Framework? {id=wofuer-in-robot-framework typ=robot}

API-Tests in Robot Framework arbeiten fast immer mit JSON. Mit der `RequestsLibrary` liefert `${antwort.json()}` genau das, was in Python `json.loads` liefert:

```robot
*** Settings ***
Library    RequestsLibrary

*** Test Cases ***
Nachtlauf hat keine Fehlschläge
    ${antwort}=    GET    https://test.example.com/api/laeufe/nachtlauf
    ${daten}=    Set Variable    ${antwort.json()}
    Should Be Equal    ${daten}[lauf]    nachtlauf
    Length Should Be    ${daten}[tests]    3
```

`${daten}[lauf]` greift auf den Schlüssel zu wie `daten["lauf"]` in Python. Sobald du in einer Antwort suchen, filtern oder zählen musst, wie bei `fehlgeschlagen`, ist eine kleine Python-Funktion als Keyword meist lesbarer als viele Robot-Zeilen.

## Wiederholung {typ=karten}

```python karte
import json
print(json.loads("[1, 2, 3]")[-1])
```

```python karte
import json
print(json.dumps({"ok": True, "wert": None}))
```

```python karte
import json
try:
    json.loads("{'a': 1}")
except json.JSONDecodeError:
    print("kein gültiges JSON")
```

## Einstufung: JSON hin und zurück {id=einstufung-json-hin-und-zurueck typ=vorhersage zweck=einstufung}

Was gibt der Code aus?

```python code
import json

daten = json.loads('{"a": [1, 2], "b": null}')
daten["a"].append(3)
print(len(daten["a"]), daten["b"] is None)
print(json.dumps(daten))
```

```text denkfehler
3 True
{"a": [1, 2, 3], "b": None}
---
`json.dumps` schreibt `None` wieder als `null`.
```

```text denkfehler
2 True
{"a": [1, 2], "b": null}
---
`daten["a"]` ist nach `json.loads` eine echte Liste. `append` ändert sie.
```

## Einstufung: JSON-Text umwandeln {id=einstufung-json-umwandeln typ=luecke zweck=einstufung}

**Aufgabe:** Ersetze die Lücke durch die Funktion, die JSON-Text in ein Dictionary umwandelt.

```python start
import json

text = '{"umgebung": "test", "timeout": 30}'
konfig = json.___(text)
print(konfig["timeout"] + 5)
```

```python check
pruefe("35" in ausgabe, "30 + 5 ergibt 35.")
pruefe(nochmal(text='{"timeout": 1}').konfig == {"timeout": 1}, "Mit einem anderen Text soll ein anderes Dictionary entstehen.")
```

```python loesung
import json

text = '{"umgebung": "test", "timeout": 30}'
konfig = json.loads(text)
print(konfig["timeout"] + 5)
```

```python falsch
import json

text = '{"umgebung": "test", "timeout": 30}'
konfig = json.dumps(text)
print(konfig["timeout"] + 5)
```

```python falsch
import json

text = '{"umgebung": "test", "timeout": 30}'
konfig = json.load(text)
print(konfig["timeout"] + 5)
```
