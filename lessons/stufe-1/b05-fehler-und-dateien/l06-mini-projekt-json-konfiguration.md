---
id: s1-b05-l06
titel: "Mini-Projekt: JSON-Konfiguration prüfen"
art: projekt
stufe: 1
block: 5
block_titel: Fehler und Dateien
nummer: 6
dauer_min: 30
version: 1
fuehrt_ein: []
braucht: [print, strings, kommentare, variablen, zahlen, rechnen, bool, type, typumwandlung, objekte, methoden, f-strings, listen, index, len, in, listen-aendern, slicing, dict, get, tupel, sets, verschachtelt, vergleiche, bool-logik, if, einrueckung, for, range, while, schleifen-steuerung, zaehlmuster, assert, comprehensions, funktionen, return, parameter, scope, module, eigene-module, exceptions, raise, dateien, with, dateien-schreiben, json]
ziele:
  - Ein Prüfwerkzeug für JSON-Dateien lesen und seine Ausgabe vorhersagen
  - Fehlende Dateien und kaputtes JSON gezielt unterscheiden
  - Das Werkzeug um Regeln und einen JSON-Bericht erweitern
---

## Ein Prüfwerkzeug übernehmen {id=pruefwerkzeug-uebernehmen typ=info niveau=einstieg}

Vor jedem Nachtlauf soll ein kleines Werkzeug prüfen, ob die Konfigurationsdateien der Umgebungen in Ordnung sind. Lieber eine klare Meldung vor dem Lauf als hundert rote Tests danach. So gehst du vor:

1. **Funktionen überfliegen.** Was liest, was prüft, was fängt Fehler ab?
2. **Den Startteil lesen.** Er legt drei Beispieldateien an und prüft sie, dazu eine, die fehlt.
3. **Erst vorhersagen, dann ändern.**

Alles in diesem Werkzeug kennst du aus den bisherigen Python-Lektionen.

## Das Werkzeug lesen {id=das-werkzeug-lesen typ=info}

Das Werkzeug hat drei Funktionen mit klar getrennten Aufgaben.

```python
"""konfigpruefer: prüft Testkonfigurationen im JSON-Format."""
import json

PFLICHT = ["umgebung", "url", "timeout"]
UMGEBUNGEN = ["dev", "test", "prod"]


def lade(pfad):
    """Liest eine JSON-Datei. Kaputtes JSON wird zum ValueError."""
    try:
        with open(pfad, encoding="utf-8") as datei:
            return json.load(datei)
    except json.JSONDecodeError:
        raise ValueError("kein gültiges JSON")


def probleme(konfig):
    """Liste aller Probleme einer Konfiguration, leer wenn alles stimmt."""
    gefunden = []
    for feld in PFLICHT:
        if feld not in konfig:
            gefunden.append(f"{feld} fehlt")
    if konfig.get("umgebung", "test") not in UMGEBUNGEN:
        gefunden.append(f"umgebung unbekannt: {konfig['umgebung']}")
    if type(konfig.get("timeout", 1)) != int:
        gefunden.append("timeout ist keine ganze Zahl")
    return gefunden


def pruefe_datei(pfad):
    """Probleme einer Datei, auch wenn sie fehlt oder kaputt ist."""
    try:
        return probleme(lade(pfad))
    except FileNotFoundError:
        return ["Datei fehlt"]
    except ValueError as fehler:
        return [str(fehler)]


if __name__ == "__main__":
    dateien = {
        "test.json": '{"umgebung": "test", "url": "https://test.example.com", "timeout": 30}',
        "stage.json": '{"umgebung": "stage", "timeout": "30"}',
        "kaputt.json": '{"umgebung": "dev",}',
    }
    for pfad, inhalt in dateien.items():
        with open(pfad, "w", encoding="utf-8") as datei:
            datei.write(inhalt)

    for pfad in ["test.json", "stage.json", "kaputt.json", "fehlt.json"]:
        liste = pruefe_datei(pfad)
        if liste:
            print(f"{pfad}: {'; '.join(liste)}")
        else:
            print(f"{pfad}: OK")
```

- `lade` liest eine Datei mit `json.load`. Kaputtes JSON übersetzt es in einen `ValueError` mit kurzer Meldung.
- `probleme` prüft ein Dictionary gegen die Regeln und **sammelt** alle Probleme in einer Liste, statt beim ersten abzubrechen.
- `pruefe_datei` verbindet beides und macht aus einer fehlenden Datei und aus kaputtem JSON je einen Eintrag in der Liste.
- Der **Startteil** schreibt Beispieldateien und gibt pro Datei `OK` oder die Probleme aus. `"; ".join(liste)` verbindet die Texte mit `; ` dazwischen.

```markdown hintergrund
Warum drei Funktionen statt einer? `probleme` arbeitet nur mit einem Dictionary. Du kannst es testen, ganz ohne Dateien: `probleme({"umgebung": "dev"})`. Die Dateiarbeit steckt in `lade`, die Fehlerbehandlung in `pruefe_datei`.

`konfig.get("umgebung", "test")` setzt für eine fehlende Umgebung einen erlaubten Wert ein. So meldet die zweite Prüfung nichts doppelt, was die Pflichtfeld-Prüfung schon gemeldet hat.
```

## Was gibt das Werkzeug aus? {id=was-gibt-das-werkzeug-aus typ=vorhersage}

Tippe die komplette Ausgabe des Startteils ein.

```python code
"""konfigpruefer: prüft Testkonfigurationen im JSON-Format."""
import json

PFLICHT = ["umgebung", "url", "timeout"]
UMGEBUNGEN = ["dev", "test", "prod"]


def lade(pfad):
    """Liest eine JSON-Datei. Kaputtes JSON wird zum ValueError."""
    try:
        with open(pfad, encoding="utf-8") as datei:
            return json.load(datei)
    except json.JSONDecodeError:
        raise ValueError("kein gültiges JSON")


def probleme(konfig):
    """Liste aller Probleme einer Konfiguration, leer wenn alles stimmt."""
    gefunden = []
    for feld in PFLICHT:
        if feld not in konfig:
            gefunden.append(f"{feld} fehlt")
    if konfig.get("umgebung", "test") not in UMGEBUNGEN:
        gefunden.append(f"umgebung unbekannt: {konfig['umgebung']}")
    if type(konfig.get("timeout", 1)) != int:
        gefunden.append("timeout ist keine ganze Zahl")
    return gefunden


def pruefe_datei(pfad):
    """Probleme einer Datei, auch wenn sie fehlt oder kaputt ist."""
    try:
        return probleme(lade(pfad))
    except FileNotFoundError:
        return ["Datei fehlt"]
    except ValueError as fehler:
        return [str(fehler)]


if __name__ == "__main__":
    dateien = {
        "test.json": '{"umgebung": "test", "url": "https://test.example.com", "timeout": 30}',
        "stage.json": '{"umgebung": "stage", "timeout": "30"}',
        "kaputt.json": '{"umgebung": "dev",}',
    }
    for pfad, inhalt in dateien.items():
        with open(pfad, "w", encoding="utf-8") as datei:
            datei.write(inhalt)

    for pfad in ["test.json", "stage.json", "kaputt.json", "fehlt.json"]:
        liste = pruefe_datei(pfad)
        if liste:
            print(f"{pfad}: {'; '.join(liste)}")
        else:
            print(f"{pfad}: OK")
```

```text denkfehler
test.json: OK
stage.json: url fehlt
kaputt.json: kein gültiges JSON
fehlt.json: Datei fehlt
---
`probleme` sammelt alle Probleme. Bei `stage.json` sind es drei: die fehlende URL, die unbekannte Umgebung und der Timeout als Text.
```

```text denkfehler
test.json: OK
stage.json: url fehlt; umgebung unbekannt: stage; timeout ist keine ganze Zahl
kaputt.json: kein gültiges JSON
---
Auch `fehlt.json` wird geprüft. `pruefe_datei` fängt den `FileNotFoundError` ab und meldet `Datei fehlt`.
```

```markdown erklaerung
`test.json` erfüllt alle Regeln. `stage.json` hat drei Probleme, `"30"` in Anführungszeichen ist Text. `kaputt.json` hat ein Komma zu viel, und `fehlt.json` gibt es nicht.
```

## Welche Felder fehlen? {id=welche-felder-fehlen typ=vorhersage niveau=einstieg}

Was gibt dieser Ausschnitt aus?

```python code
PFLICHT = ["umgebung", "url", "timeout"]

def fehlende(konfig):
    return [feld for feld in PFLICHT if feld not in konfig]

print(fehlende({"umgebung": "prod", "timeout": 5}))
print(fehlende({}))
```

```text denkfehler
['umgebung', 'timeout']
[]
---
Die Comprehension behält die Felder, die **nicht** in der Konfiguration stehen.
```

```text denkfehler
['url']
[]
---
In einem leeren Dictionary fehlen alle drei Pflichtfelder.
```

```markdown erklaerung
Bei der ersten Konfiguration fehlt nur `url`. Im leeren Dictionary fehlt alles, in der Reihenfolge von `PFLICHT`.
```

## Fehler finden: Absturz bei fehlender Datei {id=fehler-finden-absturz typ=bug}

In einer älteren Fassung bricht das Werkzeug bei `fehlt.json` mit einer Fehlermeldung ab. Die Prüfung soll aber weiterlaufen und `Datei fehlt` melden.

**Aufgabe:** Führe den Code aus und lies die letzte Zeile der Fehlermeldung. Ergänze in `pruefe_datei` die fehlende Fehlerbehandlung, ohne die für kaputtes JSON zu verändern.

```python start
"""konfigpruefer: prüft Testkonfigurationen im JSON-Format."""
import json

PFLICHT = ["umgebung", "url", "timeout"]
UMGEBUNGEN = ["dev", "test", "prod"]


def lade(pfad):
    """Liest eine JSON-Datei. Kaputtes JSON wird zum ValueError."""
    try:
        with open(pfad, encoding="utf-8") as datei:
            return json.load(datei)
    except json.JSONDecodeError:
        raise ValueError("kein gültiges JSON")


def probleme(konfig):
    """Liste aller Probleme einer Konfiguration, leer wenn alles stimmt."""
    gefunden = []
    for feld in PFLICHT:
        if feld not in konfig:
            gefunden.append(f"{feld} fehlt")
    if konfig.get("umgebung", "test") not in UMGEBUNGEN:
        gefunden.append(f"umgebung unbekannt: {konfig['umgebung']}")
    if type(konfig.get("timeout", 1)) != int:
        gefunden.append("timeout ist keine ganze Zahl")
    return gefunden


def pruefe_datei(pfad):
    """Probleme einer Datei, auch wenn sie fehlt oder kaputt ist."""
    try:
        return probleme(lade(pfad))
    except ValueError as fehler:
        return [str(fehler)]


if __name__ == "__main__":
    dateien = {
        "test.json": '{"umgebung": "test", "url": "https://test.example.com", "timeout": 30}',
        "stage.json": '{"umgebung": "stage", "timeout": "30"}',
        "kaputt.json": '{"umgebung": "dev",}',
    }
    for pfad, inhalt in dateien.items():
        with open(pfad, "w", encoding="utf-8") as datei:
            datei.write(inhalt)

    for pfad in ["test.json", "stage.json", "kaputt.json", "fehlt.json"]:
        liste = pruefe_datei(pfad)
        if liste:
            print(f"{pfad}: {'; '.join(liste)}")
        else:
            print(f"{pfad}: OK")
```

```text tipp
Die Meldung endet mit `FileNotFoundError`. `except ValueError` fängt diesen Fehler nicht.
```

```text tipp
Ein zweiter `except`-Zweig mit `FileNotFoundError` gibt `["Datei fehlt"]` zurück. Nimm nicht `except Exception`: Dann sähe auch kaputtes JSON aus wie eine fehlende Datei.
```

```python check
zeilen = [z.strip() for z in ausgabe.splitlines() if z.strip()]
pruefe(zeilen == ['test.json: OK', 'stage.json: url fehlt; umgebung unbekannt: stage; timeout ist keine ganze Zahl', 'kaputt.json: kein gültiges JSON', 'fehlt.json: Datei fehlt'], f"Die Ausgabe passt noch nicht: {zeilen}")
pruefe(pruefe_datei("auch-nicht-da.json") == ["Datei fehlt"], "Jede fehlende Datei soll als 'Datei fehlt' gemeldet werden.")
```

```python loesung
"""konfigpruefer: prüft Testkonfigurationen im JSON-Format."""
import json

PFLICHT = ["umgebung", "url", "timeout"]
UMGEBUNGEN = ["dev", "test", "prod"]


def lade(pfad):
    """Liest eine JSON-Datei. Kaputtes JSON wird zum ValueError."""
    try:
        with open(pfad, encoding="utf-8") as datei:
            return json.load(datei)
    except json.JSONDecodeError:
        raise ValueError("kein gültiges JSON")


def probleme(konfig):
    """Liste aller Probleme einer Konfiguration, leer wenn alles stimmt."""
    gefunden = []
    for feld in PFLICHT:
        if feld not in konfig:
            gefunden.append(f"{feld} fehlt")
    if konfig.get("umgebung", "test") not in UMGEBUNGEN:
        gefunden.append(f"umgebung unbekannt: {konfig['umgebung']}")
    if type(konfig.get("timeout", 1)) != int:
        gefunden.append("timeout ist keine ganze Zahl")
    return gefunden


def pruefe_datei(pfad):
    """Probleme einer Datei, auch wenn sie fehlt oder kaputt ist."""
    try:
        return probleme(lade(pfad))
    except FileNotFoundError:
        return ["Datei fehlt"]
    except ValueError as fehler:
        return [str(fehler)]


if __name__ == "__main__":
    dateien = {
        "test.json": '{"umgebung": "test", "url": "https://test.example.com", "timeout": 30}',
        "stage.json": '{"umgebung": "stage", "timeout": "30"}',
        "kaputt.json": '{"umgebung": "dev",}',
    }
    for pfad, inhalt in dateien.items():
        with open(pfad, "w", encoding="utf-8") as datei:
            datei.write(inhalt)

    for pfad in ["test.json", "stage.json", "kaputt.json", "fehlt.json"]:
        liste = pruefe_datei(pfad)
        if liste:
            print(f"{pfad}: {'; '.join(liste)}")
        else:
            print(f"{pfad}: OK")
```

```python falsch
"""konfigpruefer: prüft Testkonfigurationen im JSON-Format."""
import json

PFLICHT = ["umgebung", "url", "timeout"]
UMGEBUNGEN = ["dev", "test", "prod"]


def lade(pfad):
    """Liest eine JSON-Datei. Kaputtes JSON wird zum ValueError."""
    try:
        with open(pfad, encoding="utf-8") as datei:
            return json.load(datei)
    except json.JSONDecodeError:
        raise ValueError("kein gültiges JSON")


def probleme(konfig):
    """Liste aller Probleme einer Konfiguration, leer wenn alles stimmt."""
    gefunden = []
    for feld in PFLICHT:
        if feld not in konfig:
            gefunden.append(f"{feld} fehlt")
    if konfig.get("umgebung", "test") not in UMGEBUNGEN:
        gefunden.append(f"umgebung unbekannt: {konfig['umgebung']}")
    if type(konfig.get("timeout", 1)) != int:
        gefunden.append("timeout ist keine ganze Zahl")
    return gefunden


def pruefe_datei(pfad):
    """Probleme einer Datei, auch wenn sie fehlt oder kaputt ist."""
    try:
        return probleme(lade(pfad))
    except Exception:
        return ["Datei fehlt"]


if __name__ == "__main__":
    dateien = {
        "test.json": '{"umgebung": "test", "url": "https://test.example.com", "timeout": 30}',
        "stage.json": '{"umgebung": "stage", "timeout": "30"}',
        "kaputt.json": '{"umgebung": "dev",}',
    }
    for pfad, inhalt in dateien.items():
        with open(pfad, "w", encoding="utf-8") as datei:
            datei.write(inhalt)

    for pfad in ["test.json", "stage.json", "kaputt.json", "fehlt.json"]:
        liste = pruefe_datei(pfad)
        if liste:
            print(f"{pfad}: {'; '.join(liste)}")
        else:
            print(f"{pfad}: OK")
```

```python falsch
"""konfigpruefer: prüft Testkonfigurationen im JSON-Format."""
import json

PFLICHT = ["umgebung", "url", "timeout"]
UMGEBUNGEN = ["dev", "test", "prod"]


def lade(pfad):
    """Liest eine JSON-Datei. Kaputtes JSON wird zum ValueError."""
    try:
        with open(pfad, encoding="utf-8") as datei:
            return json.load(datei)
    except json.JSONDecodeError:
        raise ValueError("kein gültiges JSON")


def probleme(konfig):
    """Liste aller Probleme einer Konfiguration, leer wenn alles stimmt."""
    gefunden = []
    for feld in PFLICHT:
        if feld not in konfig:
            gefunden.append(f"{feld} fehlt")
    if konfig.get("umgebung", "test") not in UMGEBUNGEN:
        gefunden.append(f"umgebung unbekannt: {konfig['umgebung']}")
    if type(konfig.get("timeout", 1)) != int:
        gefunden.append("timeout ist keine ganze Zahl")
    return gefunden


def pruefe_datei(pfad):
    """Probleme einer Datei, auch wenn sie fehlt oder kaputt ist."""
    try:
        return probleme(lade(pfad))
    except (FileNotFoundError, ValueError) as fehler:
        return [str(fehler)]


if __name__ == "__main__":
    dateien = {
        "test.json": '{"umgebung": "test", "url": "https://test.example.com", "timeout": 30}',
        "stage.json": '{"umgebung": "stage", "timeout": "30"}',
        "kaputt.json": '{"umgebung": "dev",}',
    }
    for pfad, inhalt in dateien.items():
        with open(pfad, "w", encoding="utf-8") as datei:
            datei.write(inhalt)

    for pfad in ["test.json", "stage.json", "kaputt.json", "fehlt.json"]:
        liste = pruefe_datei(pfad)
        if liste:
            print(f"{pfad}: {'; '.join(liste)}")
        else:
            print(f"{pfad}: OK")
```

```markdown merksatz
Jede erwartete Fehlerart bekommt ihren eigenen `except`-Zweig mit eigener Antwort. `except Exception` wirft verschiedene Probleme in einen Topf.
```

## Neue Regel: nur https {id=neue-regel-https typ=aendern}

Testumgebungen sollen nur noch über `https://` angesprochen werden.

**Aufgabe:** Ergänze in `probleme` eine Regel: Steht eine `url` in der Konfiguration, die nicht mit `https://` beginnt, kommt `url ohne https` in die Liste. Fehlt die `url`, bleibt es bei `url fehlt`. Die Ausgabe des Startteils ändert sich nicht.

```python start
"""konfigpruefer: prüft Testkonfigurationen im JSON-Format."""
import json

PFLICHT = ["umgebung", "url", "timeout"]
UMGEBUNGEN = ["dev", "test", "prod"]


def lade(pfad):
    """Liest eine JSON-Datei. Kaputtes JSON wird zum ValueError."""
    try:
        with open(pfad, encoding="utf-8") as datei:
            return json.load(datei)
    except json.JSONDecodeError:
        raise ValueError("kein gültiges JSON")


def probleme(konfig):
    """Liste aller Probleme einer Konfiguration, leer wenn alles stimmt."""
    gefunden = []
    for feld in PFLICHT:
        if feld not in konfig:
            gefunden.append(f"{feld} fehlt")
    if konfig.get("umgebung", "test") not in UMGEBUNGEN:
        gefunden.append(f"umgebung unbekannt: {konfig['umgebung']}")
    if type(konfig.get("timeout", 1)) != int:
        gefunden.append("timeout ist keine ganze Zahl")
    return gefunden


def pruefe_datei(pfad):
    """Probleme einer Datei, auch wenn sie fehlt oder kaputt ist."""
    try:
        return probleme(lade(pfad))
    except FileNotFoundError:
        return ["Datei fehlt"]
    except ValueError as fehler:
        return [str(fehler)]


if __name__ == "__main__":
    dateien = {
        "test.json": '{"umgebung": "test", "url": "https://test.example.com", "timeout": 30}',
        "stage.json": '{"umgebung": "stage", "timeout": "30"}',
        "kaputt.json": '{"umgebung": "dev",}',
    }
    for pfad, inhalt in dateien.items():
        with open(pfad, "w", encoding="utf-8") as datei:
            datei.write(inhalt)

    for pfad in ["test.json", "stage.json", "kaputt.json", "fehlt.json"]:
        liste = pruefe_datei(pfad)
        if liste:
            print(f"{pfad}: {'; '.join(liste)}")
        else:
            print(f"{pfad}: OK")
```

```text tipp
`"url" in konfig and not konfig["url"].startswith("https://")`. Die erste Hälfte verhindert einen `KeyError`, wenn die URL fehlt.
```

```text tipp
Die neue Regel gehört vor `return gefunden`, wie die anderen Regeln auch.
```

```python check
zeilen = [z.strip() for z in ausgabe.splitlines() if z.strip()]
pruefe(zeilen == ['test.json: OK', 'stage.json: url fehlt; umgebung unbekannt: stage; timeout ist keine ganze Zahl', 'kaputt.json: kein gültiges JSON', 'fehlt.json: Datei fehlt'], "Die Ausgabe des Startteils soll gleich bleiben.")
pruefe(probleme({"umgebung": "dev", "url": "http://dev.example.com", "timeout": 5}) == ["url ohne https"], "Eine URL mit http:// soll 'url ohne https' ergeben.")
pruefe(probleme({"umgebung": "dev", "timeout": 5}) == ["url fehlt"], "Ohne URL soll nur 'url fehlt' gemeldet werden.")
pruefe(probleme({"umgebung": "dev", "url": "https://dev.example.com", "timeout": 5}) == [], "Mit https:// soll alles stimmen.")
```

```python loesung
"""konfigpruefer: prüft Testkonfigurationen im JSON-Format."""
import json

PFLICHT = ["umgebung", "url", "timeout"]
UMGEBUNGEN = ["dev", "test", "prod"]


def lade(pfad):
    """Liest eine JSON-Datei. Kaputtes JSON wird zum ValueError."""
    try:
        with open(pfad, encoding="utf-8") as datei:
            return json.load(datei)
    except json.JSONDecodeError:
        raise ValueError("kein gültiges JSON")


def probleme(konfig):
    """Liste aller Probleme einer Konfiguration, leer wenn alles stimmt."""
    gefunden = []
    for feld in PFLICHT:
        if feld not in konfig:
            gefunden.append(f"{feld} fehlt")
    if konfig.get("umgebung", "test") not in UMGEBUNGEN:
        gefunden.append(f"umgebung unbekannt: {konfig['umgebung']}")
    if type(konfig.get("timeout", 1)) != int:
        gefunden.append("timeout ist keine ganze Zahl")
    if "url" in konfig and not konfig["url"].startswith("https://"):
        gefunden.append("url ohne https")
    return gefunden


def pruefe_datei(pfad):
    """Probleme einer Datei, auch wenn sie fehlt oder kaputt ist."""
    try:
        return probleme(lade(pfad))
    except FileNotFoundError:
        return ["Datei fehlt"]
    except ValueError as fehler:
        return [str(fehler)]


if __name__ == "__main__":
    dateien = {
        "test.json": '{"umgebung": "test", "url": "https://test.example.com", "timeout": 30}',
        "stage.json": '{"umgebung": "stage", "timeout": "30"}',
        "kaputt.json": '{"umgebung": "dev",}',
    }
    for pfad, inhalt in dateien.items():
        with open(pfad, "w", encoding="utf-8") as datei:
            datei.write(inhalt)

    for pfad in ["test.json", "stage.json", "kaputt.json", "fehlt.json"]:
        liste = pruefe_datei(pfad)
        if liste:
            print(f"{pfad}: {'; '.join(liste)}")
        else:
            print(f"{pfad}: OK")
```

```python falsch
"""konfigpruefer: prüft Testkonfigurationen im JSON-Format."""
import json

PFLICHT = ["umgebung", "url", "timeout"]
UMGEBUNGEN = ["dev", "test", "prod"]


def lade(pfad):
    """Liest eine JSON-Datei. Kaputtes JSON wird zum ValueError."""
    try:
        with open(pfad, encoding="utf-8") as datei:
            return json.load(datei)
    except json.JSONDecodeError:
        raise ValueError("kein gültiges JSON")


def probleme(konfig):
    """Liste aller Probleme einer Konfiguration, leer wenn alles stimmt."""
    gefunden = []
    for feld in PFLICHT:
        if feld not in konfig:
            gefunden.append(f"{feld} fehlt")
    if konfig.get("umgebung", "test") not in UMGEBUNGEN:
        gefunden.append(f"umgebung unbekannt: {konfig['umgebung']}")
    if type(konfig.get("timeout", 1)) != int:
        gefunden.append("timeout ist keine ganze Zahl")
    if not konfig["url"].startswith("https://"):
        gefunden.append("url ohne https")
    return gefunden


def pruefe_datei(pfad):
    """Probleme einer Datei, auch wenn sie fehlt oder kaputt ist."""
    try:
        return probleme(lade(pfad))
    except FileNotFoundError:
        return ["Datei fehlt"]
    except ValueError as fehler:
        return [str(fehler)]


if __name__ == "__main__":
    dateien = {
        "test.json": '{"umgebung": "test", "url": "https://test.example.com", "timeout": 30}',
        "stage.json": '{"umgebung": "stage", "timeout": "30"}',
        "kaputt.json": '{"umgebung": "dev",}',
    }
    for pfad, inhalt in dateien.items():
        with open(pfad, "w", encoding="utf-8") as datei:
            datei.write(inhalt)

    for pfad in ["test.json", "stage.json", "kaputt.json", "fehlt.json"]:
        liste = pruefe_datei(pfad)
        if liste:
            print(f"{pfad}: {'; '.join(liste)}")
        else:
            print(f"{pfad}: OK")
```

```python falsch
"""konfigpruefer: prüft Testkonfigurationen im JSON-Format."""
import json

PFLICHT = ["umgebung", "url", "timeout"]
UMGEBUNGEN = ["dev", "test", "prod"]


def lade(pfad):
    """Liest eine JSON-Datei. Kaputtes JSON wird zum ValueError."""
    try:
        with open(pfad, encoding="utf-8") as datei:
            return json.load(datei)
    except json.JSONDecodeError:
        raise ValueError("kein gültiges JSON")


def probleme(konfig):
    """Liste aller Probleme einer Konfiguration, leer wenn alles stimmt."""
    gefunden = []
    for feld in PFLICHT:
        if feld not in konfig:
            gefunden.append(f"{feld} fehlt")
    if konfig.get("umgebung", "test") not in UMGEBUNGEN:
        gefunden.append(f"umgebung unbekannt: {konfig['umgebung']}")
    if type(konfig.get("timeout", 1)) != int:
        gefunden.append("timeout ist keine ganze Zahl")
    if "url" in konfig and not konfig["url"].startswith("http"):
        gefunden.append("url ohne https")
    return gefunden


def pruefe_datei(pfad):
    """Probleme einer Datei, auch wenn sie fehlt oder kaputt ist."""
    try:
        return probleme(lade(pfad))
    except FileNotFoundError:
        return ["Datei fehlt"]
    except ValueError as fehler:
        return [str(fehler)]


if __name__ == "__main__":
    dateien = {
        "test.json": '{"umgebung": "test", "url": "https://test.example.com", "timeout": 30}',
        "stage.json": '{"umgebung": "stage", "timeout": "30"}',
        "kaputt.json": '{"umgebung": "dev",}',
    }
    for pfad, inhalt in dateien.items():
        with open(pfad, "w", encoding="utf-8") as datei:
            datei.write(inhalt)

    for pfad in ["test.json", "stage.json", "kaputt.json", "fehlt.json"]:
        liste = pruefe_datei(pfad)
        if liste:
            print(f"{pfad}: {'; '.join(liste)}")
        else:
            print(f"{pfad}: OK")
```

```markdown merksatz
Eine neue Regel ist eine neue Bedingung in `probleme`. Sie muss auch mit unvollständigen Konfigurationen zurechtkommen.
```

## Bericht als JSON-Datei {id=bericht-als-json typ=schreiben}

Die Pipeline soll das Ergebnis der Prüfung als Datei aufbewahren, damit man es auch später noch nachlesen kann.

**Aufgabe:** Ergänze vor dem Startteil `bericht(pfade, ziel)`. Sie prüft jede Datei aus `pfade` und schreibt ein Dictionary von Pfad auf Problemliste als JSON nach `ziel`, mit `indent=2` und `ensure_ascii=False`, bei jedem Aufruf frisch. Sie gibt zurück, wie viele Dateien Probleme haben. Im Startteil kommt am Ende die Zahl für dieselben vier Pfade und die Zieldatei `pruefbericht.json` dazu. Die ganze Ausgabe sieht dann so aus:

```text
test.json: OK
stage.json: url fehlt; umgebung unbekannt: stage; timeout ist keine ganze Zahl
kaputt.json: kein gültiges JSON
fehlt.json: Datei fehlt
Mit Problemen: 3
```

```python start-einstieg
"""konfigpruefer: prüft Testkonfigurationen im JSON-Format."""
import json

PFLICHT = ["umgebung", "url", "timeout"]
UMGEBUNGEN = ["dev", "test", "prod"]


def lade(pfad):
    """Liest eine JSON-Datei. Kaputtes JSON wird zum ValueError."""
    try:
        with open(pfad, encoding="utf-8") as datei:
            return json.load(datei)
    except json.JSONDecodeError:
        raise ValueError("kein gültiges JSON")


def probleme(konfig):
    """Liste aller Probleme einer Konfiguration, leer wenn alles stimmt."""
    gefunden = []
    for feld in PFLICHT:
        if feld not in konfig:
            gefunden.append(f"{feld} fehlt")
    if konfig.get("umgebung", "test") not in UMGEBUNGEN:
        gefunden.append(f"umgebung unbekannt: {konfig['umgebung']}")
    if type(konfig.get("timeout", 1)) != int:
        gefunden.append("timeout ist keine ganze Zahl")
    return gefunden


def pruefe_datei(pfad):
    """Probleme einer Datei, auch wenn sie fehlt oder kaputt ist."""
    try:
        return probleme(lade(pfad))
    except FileNotFoundError:
        return ["Datei fehlt"]
    except ValueError as fehler:
        return [str(fehler)]


def bericht(pfade, ziel):
    """Schreibt alle Probleme als JSON und zählt die Dateien mit Problemen."""
    ergebnis = {pfad: pruefe_datei(pfad) for pfad in pfade}
    with open(ziel, ___, encoding="utf-8") as datei:
        json.dump(ergebnis, datei, indent=___, ensure_ascii=False)
    return len([p for p in ergebnis if ergebnis[p]])


if __name__ == "__main__":
    dateien = {
        "test.json": '{"umgebung": "test", "url": "https://test.example.com", "timeout": 30}',
        "stage.json": '{"umgebung": "stage", "timeout": "30"}',
        "kaputt.json": '{"umgebung": "dev",}',
    }
    for pfad, inhalt in dateien.items():
        with open(pfad, "w", encoding="utf-8") as datei:
            datei.write(inhalt)

    for pfad in ["test.json", "stage.json", "kaputt.json", "fehlt.json"]:
        liste = pruefe_datei(pfad)
        if liste:
            print(f"{pfad}: {'; '.join(liste)}")
        else:
            print(f"{pfad}: OK")
    anzahl = bericht(["test.json", "stage.json", "kaputt.json", "fehlt.json"], "pruefbericht.json")
    print("Mit Problemen:", anzahl)
```

```python start
"""konfigpruefer: prüft Testkonfigurationen im JSON-Format."""
import json

PFLICHT = ["umgebung", "url", "timeout"]
UMGEBUNGEN = ["dev", "test", "prod"]


def lade(pfad):
    """Liest eine JSON-Datei. Kaputtes JSON wird zum ValueError."""
    try:
        with open(pfad, encoding="utf-8") as datei:
            return json.load(datei)
    except json.JSONDecodeError:
        raise ValueError("kein gültiges JSON")


def probleme(konfig):
    """Liste aller Probleme einer Konfiguration, leer wenn alles stimmt."""
    gefunden = []
    for feld in PFLICHT:
        if feld not in konfig:
            gefunden.append(f"{feld} fehlt")
    if konfig.get("umgebung", "test") not in UMGEBUNGEN:
        gefunden.append(f"umgebung unbekannt: {konfig['umgebung']}")
    if type(konfig.get("timeout", 1)) != int:
        gefunden.append("timeout ist keine ganze Zahl")
    return gefunden


def pruefe_datei(pfad):
    """Probleme einer Datei, auch wenn sie fehlt oder kaputt ist."""
    try:
        return probleme(lade(pfad))
    except FileNotFoundError:
        return ["Datei fehlt"]
    except ValueError as fehler:
        return [str(fehler)]


# Ergänze: bericht(pfade, ziel)


if __name__ == "__main__":
    dateien = {
        "test.json": '{"umgebung": "test", "url": "https://test.example.com", "timeout": 30}',
        "stage.json": '{"umgebung": "stage", "timeout": "30"}',
        "kaputt.json": '{"umgebung": "dev",}',
    }
    for pfad, inhalt in dateien.items():
        with open(pfad, "w", encoding="utf-8") as datei:
            datei.write(inhalt)

    for pfad in ["test.json", "stage.json", "kaputt.json", "fehlt.json"]:
        liste = pruefe_datei(pfad)
        if liste:
            print(f"{pfad}: {'; '.join(liste)}")
        else:
            print(f"{pfad}: OK")
    # Ergänze: Mit Problemen: <anzahl>
```

```python start-sicher
"""konfigpruefer: prüft Testkonfigurationen im JSON-Format."""
import json

PFLICHT = ["umgebung", "url", "timeout"]
UMGEBUNGEN = ["dev", "test", "prod"]


def lade(pfad):
    """Liest eine JSON-Datei. Kaputtes JSON wird zum ValueError."""
    try:
        with open(pfad, encoding="utf-8") as datei:
            return json.load(datei)
    except json.JSONDecodeError:
        raise ValueError("kein gültiges JSON")


def probleme(konfig):
    """Liste aller Probleme einer Konfiguration, leer wenn alles stimmt."""
    gefunden = []
    for feld in PFLICHT:
        if feld not in konfig:
            gefunden.append(f"{feld} fehlt")
    if konfig.get("umgebung", "test") not in UMGEBUNGEN:
        gefunden.append(f"umgebung unbekannt: {konfig['umgebung']}")
    if type(konfig.get("timeout", 1)) != int:
        gefunden.append("timeout ist keine ganze Zahl")
    return gefunden


def pruefe_datei(pfad):
    """Probleme einer Datei, auch wenn sie fehlt oder kaputt ist."""
    try:
        return probleme(lade(pfad))
    except FileNotFoundError:
        return ["Datei fehlt"]
    except ValueError as fehler:
        return [str(fehler)]


# Ergänze: bericht(pfade, ziel)


if __name__ == "__main__":
    dateien = {
        "test.json": '{"umgebung": "test", "url": "https://test.example.com", "timeout": 30}',
        "stage.json": '{"umgebung": "stage", "timeout": "30"}',
        "kaputt.json": '{"umgebung": "dev",}',
    }
    for pfad, inhalt in dateien.items():
        with open(pfad, "w", encoding="utf-8") as datei:
            datei.write(inhalt)


    # Ergänze: Prüfung aller vier Dateien und alle Ausgaben, siehe Aufgabe
```

```text tipp
Eine Dictionary-Comprehension sammelt die Ergebnisse: `{pfad: pruefe_datei(pfad) for pfad in pfade}`.
```

```text tipp
Frisch schreiben heißt Modus `"w"`. Dateien mit Problemen sind die, deren Liste nicht leer ist.
```

```python check
import json
zeilen = [z.strip() for z in ausgabe.splitlines() if z.strip()]
pruefe(zeilen == ['test.json: OK', 'stage.json: url fehlt; umgebung unbekannt: stage; timeout ist keine ganze Zahl', 'kaputt.json: kein gültiges JSON', 'fehlt.json: Datei fehlt', 'Mit Problemen: 3'], f"Die Ausgabe passt noch nicht: {zeilen}")
with open("pruefbericht.json", "w", encoding="utf-8") as datei:
    datei.write("ALT")
nochmal()
with open("pruefbericht.json", encoding="utf-8") as datei:
    text = datei.read()
erwartet = {'test.json': [], 'stage.json': ['url fehlt', 'umgebung unbekannt: stage', 'timeout ist keine ganze Zahl'], 'kaputt.json': ['kein gültiges JSON'], 'fehlt.json': ['Datei fehlt']}
pruefe(text == json.dumps(erwartet, indent=2, ensure_ascii=False), "pruefbericht.json soll bei jedem Lauf frisch geschrieben werden, eingerückt mit indent=2 und mit lesbaren Umlauten.")
pruefe(bericht(["test.json"], "nur-test.json") == 0, "Ohne Probleme soll bericht 0 zurückgeben.")
with open("nur-test.json", encoding="utf-8") as datei:
    pruefe(json.load(datei) == {"test.json": []}, "In der Zieldatei soll für jede Datei ihre Problemliste stehen.")
```

```python loesung
"""konfigpruefer: prüft Testkonfigurationen im JSON-Format."""
import json

PFLICHT = ["umgebung", "url", "timeout"]
UMGEBUNGEN = ["dev", "test", "prod"]


def lade(pfad):
    """Liest eine JSON-Datei. Kaputtes JSON wird zum ValueError."""
    try:
        with open(pfad, encoding="utf-8") as datei:
            return json.load(datei)
    except json.JSONDecodeError:
        raise ValueError("kein gültiges JSON")


def probleme(konfig):
    """Liste aller Probleme einer Konfiguration, leer wenn alles stimmt."""
    gefunden = []
    for feld in PFLICHT:
        if feld not in konfig:
            gefunden.append(f"{feld} fehlt")
    if konfig.get("umgebung", "test") not in UMGEBUNGEN:
        gefunden.append(f"umgebung unbekannt: {konfig['umgebung']}")
    if type(konfig.get("timeout", 1)) != int:
        gefunden.append("timeout ist keine ganze Zahl")
    return gefunden


def pruefe_datei(pfad):
    """Probleme einer Datei, auch wenn sie fehlt oder kaputt ist."""
    try:
        return probleme(lade(pfad))
    except FileNotFoundError:
        return ["Datei fehlt"]
    except ValueError as fehler:
        return [str(fehler)]


def bericht(pfade, ziel):
    """Schreibt alle Probleme als JSON und zählt die Dateien mit Problemen."""
    ergebnis = {pfad: pruefe_datei(pfad) for pfad in pfade}
    with open(ziel, "w", encoding="utf-8") as datei:
        json.dump(ergebnis, datei, indent=2, ensure_ascii=False)
    return len([p for p in ergebnis if ergebnis[p]])


if __name__ == "__main__":
    dateien = {
        "test.json": '{"umgebung": "test", "url": "https://test.example.com", "timeout": 30}',
        "stage.json": '{"umgebung": "stage", "timeout": "30"}',
        "kaputt.json": '{"umgebung": "dev",}',
    }
    for pfad, inhalt in dateien.items():
        with open(pfad, "w", encoding="utf-8") as datei:
            datei.write(inhalt)

    for pfad in ["test.json", "stage.json", "kaputt.json", "fehlt.json"]:
        liste = pruefe_datei(pfad)
        if liste:
            print(f"{pfad}: {'; '.join(liste)}")
        else:
            print(f"{pfad}: OK")
    anzahl = bericht(["test.json", "stage.json", "kaputt.json", "fehlt.json"], "pruefbericht.json")
    print("Mit Problemen:", anzahl)
```

```python falsch
"""konfigpruefer: prüft Testkonfigurationen im JSON-Format."""
import json

PFLICHT = ["umgebung", "url", "timeout"]
UMGEBUNGEN = ["dev", "test", "prod"]


def lade(pfad):
    """Liest eine JSON-Datei. Kaputtes JSON wird zum ValueError."""
    try:
        with open(pfad, encoding="utf-8") as datei:
            return json.load(datei)
    except json.JSONDecodeError:
        raise ValueError("kein gültiges JSON")


def probleme(konfig):
    """Liste aller Probleme einer Konfiguration, leer wenn alles stimmt."""
    gefunden = []
    for feld in PFLICHT:
        if feld not in konfig:
            gefunden.append(f"{feld} fehlt")
    if konfig.get("umgebung", "test") not in UMGEBUNGEN:
        gefunden.append(f"umgebung unbekannt: {konfig['umgebung']}")
    if type(konfig.get("timeout", 1)) != int:
        gefunden.append("timeout ist keine ganze Zahl")
    return gefunden


def pruefe_datei(pfad):
    """Probleme einer Datei, auch wenn sie fehlt oder kaputt ist."""
    try:
        return probleme(lade(pfad))
    except FileNotFoundError:
        return ["Datei fehlt"]
    except ValueError as fehler:
        return [str(fehler)]


def bericht(pfade, ziel):
    """Schreibt alle Probleme als JSON und zählt die Dateien mit Problemen."""
    ergebnis = {pfad: pruefe_datei(pfad) for pfad in pfade}
    with open(ziel, "a", encoding="utf-8") as datei:
        json.dump(ergebnis, datei, indent=2, ensure_ascii=False)
    return len([p for p in ergebnis if ergebnis[p]])


if __name__ == "__main__":
    dateien = {
        "test.json": '{"umgebung": "test", "url": "https://test.example.com", "timeout": 30}',
        "stage.json": '{"umgebung": "stage", "timeout": "30"}',
        "kaputt.json": '{"umgebung": "dev",}',
    }
    for pfad, inhalt in dateien.items():
        with open(pfad, "w", encoding="utf-8") as datei:
            datei.write(inhalt)

    for pfad in ["test.json", "stage.json", "kaputt.json", "fehlt.json"]:
        liste = pruefe_datei(pfad)
        if liste:
            print(f"{pfad}: {'; '.join(liste)}")
        else:
            print(f"{pfad}: OK")
    anzahl = bericht(["test.json", "stage.json", "kaputt.json", "fehlt.json"], "pruefbericht.json")
    print("Mit Problemen:", anzahl)
```

```python falsch
"""konfigpruefer: prüft Testkonfigurationen im JSON-Format."""
import json

PFLICHT = ["umgebung", "url", "timeout"]
UMGEBUNGEN = ["dev", "test", "prod"]


def lade(pfad):
    """Liest eine JSON-Datei. Kaputtes JSON wird zum ValueError."""
    try:
        with open(pfad, encoding="utf-8") as datei:
            return json.load(datei)
    except json.JSONDecodeError:
        raise ValueError("kein gültiges JSON")


def probleme(konfig):
    """Liste aller Probleme einer Konfiguration, leer wenn alles stimmt."""
    gefunden = []
    for feld in PFLICHT:
        if feld not in konfig:
            gefunden.append(f"{feld} fehlt")
    if konfig.get("umgebung", "test") not in UMGEBUNGEN:
        gefunden.append(f"umgebung unbekannt: {konfig['umgebung']}")
    if type(konfig.get("timeout", 1)) != int:
        gefunden.append("timeout ist keine ganze Zahl")
    return gefunden


def pruefe_datei(pfad):
    """Probleme einer Datei, auch wenn sie fehlt oder kaputt ist."""
    try:
        return probleme(lade(pfad))
    except FileNotFoundError:
        return ["Datei fehlt"]
    except ValueError as fehler:
        return [str(fehler)]


def bericht(pfade, ziel):
    """Schreibt alle Probleme als JSON und zählt die Dateien mit Problemen."""
    ergebnis = {pfad: pruefe_datei(pfad) for pfad in pfade}
    with open(ziel, "w", encoding="utf-8") as datei:
        json.dump(ergebnis, datei, indent=2, ensure_ascii=False)
    return len(ergebnis)


if __name__ == "__main__":
    dateien = {
        "test.json": '{"umgebung": "test", "url": "https://test.example.com", "timeout": 30}',
        "stage.json": '{"umgebung": "stage", "timeout": "30"}',
        "kaputt.json": '{"umgebung": "dev",}',
    }
    for pfad, inhalt in dateien.items():
        with open(pfad, "w", encoding="utf-8") as datei:
            datei.write(inhalt)

    for pfad in ["test.json", "stage.json", "kaputt.json", "fehlt.json"]:
        liste = pruefe_datei(pfad)
        if liste:
            print(f"{pfad}: {'; '.join(liste)}")
        else:
            print(f"{pfad}: OK")
    anzahl = bericht(["test.json", "stage.json", "kaputt.json", "fehlt.json"], "pruefbericht.json")
    print("Mit Problemen:", anzahl)
```

```python falsch
"""konfigpruefer: prüft Testkonfigurationen im JSON-Format."""
import json

PFLICHT = ["umgebung", "url", "timeout"]
UMGEBUNGEN = ["dev", "test", "prod"]


def lade(pfad):
    """Liest eine JSON-Datei. Kaputtes JSON wird zum ValueError."""
    try:
        with open(pfad, encoding="utf-8") as datei:
            return json.load(datei)
    except json.JSONDecodeError:
        raise ValueError("kein gültiges JSON")


def probleme(konfig):
    """Liste aller Probleme einer Konfiguration, leer wenn alles stimmt."""
    gefunden = []
    for feld in PFLICHT:
        if feld not in konfig:
            gefunden.append(f"{feld} fehlt")
    if konfig.get("umgebung", "test") not in UMGEBUNGEN:
        gefunden.append(f"umgebung unbekannt: {konfig['umgebung']}")
    if type(konfig.get("timeout", 1)) != int:
        gefunden.append("timeout ist keine ganze Zahl")
    return gefunden


def pruefe_datei(pfad):
    """Probleme einer Datei, auch wenn sie fehlt oder kaputt ist."""
    try:
        return probleme(lade(pfad))
    except FileNotFoundError:
        return ["Datei fehlt"]
    except ValueError as fehler:
        return [str(fehler)]


def bericht(pfade, ziel):
    """Schreibt alle Probleme als JSON und zählt die Dateien mit Problemen."""
    ergebnis = {pfad: pruefe_datei(pfad) for pfad in pfade}
    with open(ziel, "w", encoding="utf-8") as datei:
        json.dump(ergebnis, datei)
    return len([p for p in ergebnis if ergebnis[p]])


if __name__ == "__main__":
    dateien = {
        "test.json": '{"umgebung": "test", "url": "https://test.example.com", "timeout": 30}',
        "stage.json": '{"umgebung": "stage", "timeout": "30"}',
        "kaputt.json": '{"umgebung": "dev",}',
    }
    for pfad, inhalt in dateien.items():
        with open(pfad, "w", encoding="utf-8") as datei:
            datei.write(inhalt)

    for pfad in ["test.json", "stage.json", "kaputt.json", "fehlt.json"]:
        liste = pruefe_datei(pfad)
        if liste:
            print(f"{pfad}: {'; '.join(liste)}")
        else:
            print(f"{pfad}: OK")
    anzahl = bericht(["test.json", "stage.json", "kaputt.json", "fehlt.json"], "pruefbericht.json")
    print("Mit Problemen:", anzahl)
```

```python richtig
"""konfigpruefer: prüft Testkonfigurationen im JSON-Format."""
import json

PFLICHT = ["umgebung", "url", "timeout"]
UMGEBUNGEN = ["dev", "test", "prod"]


def lade(pfad):
    """Liest eine JSON-Datei. Kaputtes JSON wird zum ValueError."""
    try:
        with open(pfad, encoding="utf-8") as datei:
            return json.load(datei)
    except json.JSONDecodeError:
        raise ValueError("kein gültiges JSON")


def probleme(konfig):
    """Liste aller Probleme einer Konfiguration, leer wenn alles stimmt."""
    gefunden = []
    for feld in PFLICHT:
        if feld not in konfig:
            gefunden.append(f"{feld} fehlt")
    if konfig.get("umgebung", "test") not in UMGEBUNGEN:
        gefunden.append(f"umgebung unbekannt: {konfig['umgebung']}")
    if type(konfig.get("timeout", 1)) != int:
        gefunden.append("timeout ist keine ganze Zahl")
    return gefunden


def pruefe_datei(pfad):
    """Probleme einer Datei, auch wenn sie fehlt oder kaputt ist."""
    try:
        return probleme(lade(pfad))
    except FileNotFoundError:
        return ["Datei fehlt"]
    except ValueError as fehler:
        return [str(fehler)]


def bericht(pfade, ziel):
    ergebnis = {}
    mit_problemen = 0
    for pfad in pfade:
        ergebnis[pfad] = pruefe_datei(pfad)
        if ergebnis[pfad]:
            mit_problemen += 1
    with open(ziel, "w", encoding="utf-8") as datei:
        datei.write(json.dumps(ergebnis, indent=2, ensure_ascii=False))
    return mit_problemen


if __name__ == "__main__":
    dateien = {
        "test.json": '{"umgebung": "test", "url": "https://test.example.com", "timeout": 30}',
        "stage.json": '{"umgebung": "stage", "timeout": "30"}',
        "kaputt.json": '{"umgebung": "dev",}',
    }
    for pfad, inhalt in dateien.items():
        with open(pfad, "w", encoding="utf-8") as datei:
            datei.write(inhalt)

    for pfad in ["test.json", "stage.json", "kaputt.json", "fehlt.json"]:
        liste = pruefe_datei(pfad)
        if liste:
            print(f"{pfad}: {'; '.join(liste)}")
        else:
            print(f"{pfad}: OK")
    anzahl = bericht(["test.json", "stage.json", "kaputt.json", "fehlt.json"], "pruefbericht.json")
    print("Mit Problemen:", anzahl)
```

```markdown merksatz
Ein Bericht als JSON lässt sich von Menschen lesen und von der nächsten Maschine weiterverarbeiten. `json.dump` mit `indent=2` dient beiden.
```

## Herausforderung: Timeout-Grenzen pro Umgebung {id=herausforderung-timeout-grenzen typ=schreiben niveau=sicher}

In Produktion darf ein Test nicht minutenlang hängen. Jede Umgebung bekommt eine Obergrenze für den Timeout.

**Aufgabe:** Ergänze unter `UMGEBUNGEN` die Konstante `MAX_TIMEOUT = {"dev": 300, "test": 120, "prod": 60}`. Erweitere `probleme` um zwei Regeln, die nur greifen, wenn `timeout` eine ganze Zahl ist:

- Ist der Timeout 0 oder kleiner: `timeout muss positiv sein`.
- Sonst, wenn die Umgebung bekannt ist und der Timeout über ihrer Grenze liegt: `timeout 90 über Maximum 60 für prod` (mit den echten Werten).

Fehlt die Umgebung oder ist sie unbekannt, gibt es keine Grenzprüfung. Die Ausgabe des Startteils bleibt gleich.

```python start
"""konfigpruefer: prüft Testkonfigurationen im JSON-Format."""
import json

PFLICHT = ["umgebung", "url", "timeout"]
UMGEBUNGEN = ["dev", "test", "prod"]


def lade(pfad):
    """Liest eine JSON-Datei. Kaputtes JSON wird zum ValueError."""
    try:
        with open(pfad, encoding="utf-8") as datei:
            return json.load(datei)
    except json.JSONDecodeError:
        raise ValueError("kein gültiges JSON")


def probleme(konfig):
    """Liste aller Probleme einer Konfiguration, leer wenn alles stimmt."""
    gefunden = []
    for feld in PFLICHT:
        if feld not in konfig:
            gefunden.append(f"{feld} fehlt")
    if konfig.get("umgebung", "test") not in UMGEBUNGEN:
        gefunden.append(f"umgebung unbekannt: {konfig['umgebung']}")
    if type(konfig.get("timeout", 1)) != int:
        gefunden.append("timeout ist keine ganze Zahl")
    return gefunden


def pruefe_datei(pfad):
    """Probleme einer Datei, auch wenn sie fehlt oder kaputt ist."""
    try:
        return probleme(lade(pfad))
    except FileNotFoundError:
        return ["Datei fehlt"]
    except ValueError as fehler:
        return [str(fehler)]


if __name__ == "__main__":
    dateien = {
        "test.json": '{"umgebung": "test", "url": "https://test.example.com", "timeout": 30}',
        "stage.json": '{"umgebung": "stage", "timeout": "30"}',
        "kaputt.json": '{"umgebung": "dev",}',
    }
    for pfad, inhalt in dateien.items():
        with open(pfad, "w", encoding="utf-8") as datei:
            datei.write(inhalt)

    for pfad in ["test.json", "stage.json", "kaputt.json", "fehlt.json"]:
        liste = pruefe_datei(pfad)
        if liste:
            print(f"{pfad}: {'; '.join(liste)}")
        else:
            print(f"{pfad}: OK")
```

```text tipp
Merk dir den Timeout zuerst in einer Variablen: `timeout = konfig.get("timeout", 1)`. Fehlt er, meldet das schon die Pflichtprüfung, und 1 ist harmlos. Hänge die neuen Regeln mit `elif` an die Typprüfung an, dann kann kein Vergleich mit Text abstürzen.
```

```text tipp
`konfig.get("umgebung") in MAX_TIMEOUT` ist nur wahr für eine bekannte Umgebung. Erst danach ist `MAX_TIMEOUT[konfig["umgebung"]]` sicher.
```

```python check
zeilen = [z.strip() for z in ausgabe.splitlines() if z.strip()]
pruefe(zeilen == ['test.json: OK', 'stage.json: url fehlt; umgebung unbekannt: stage; timeout ist keine ganze Zahl', 'kaputt.json: kein gültiges JSON', 'fehlt.json: Datei fehlt'], "Die Ausgabe des Startteils soll gleich bleiben.")
faelle = [
    ({"umgebung": "prod", "url": "https://p", "timeout": 90}, ["timeout 90 über Maximum 60 für prod"]),
    ({"umgebung": "prod", "url": "https://p", "timeout": 0}, ["timeout muss positiv sein"]),
    ({"umgebung": "test", "url": "https://p", "timeout": 120}, []),
    ({"umgebung": "stage", "url": "https://p", "timeout": 500}, ["umgebung unbekannt: stage"]),
    ({"url": "https://p", "timeout": 500}, ["umgebung fehlt"]),
    ({"umgebung": "dev", "url": "https://p", "timeout": "500"}, ["timeout ist keine ganze Zahl"]),
    ({"umgebung": "dev", "url": "https://p"}, ["timeout fehlt"]),
]
for konfig, soll in faelle:
    ist = probleme(konfig)
    pruefe(ist == soll, f"probleme({konfig!r}) soll {soll!r} liefern, nicht {ist!r}.")
```

```python loesung
"""konfigpruefer: prüft Testkonfigurationen im JSON-Format."""
import json

PFLICHT = ["umgebung", "url", "timeout"]
UMGEBUNGEN = ["dev", "test", "prod"]
MAX_TIMEOUT = {"dev": 300, "test": 120, "prod": 60}


def lade(pfad):
    """Liest eine JSON-Datei. Kaputtes JSON wird zum ValueError."""
    try:
        with open(pfad, encoding="utf-8") as datei:
            return json.load(datei)
    except json.JSONDecodeError:
        raise ValueError("kein gültiges JSON")


def probleme(konfig):
    """Liste aller Probleme einer Konfiguration, leer wenn alles stimmt."""
    gefunden = []
    for feld in PFLICHT:
        if feld not in konfig:
            gefunden.append(f"{feld} fehlt")
    if konfig.get("umgebung", "test") not in UMGEBUNGEN:
        gefunden.append(f"umgebung unbekannt: {konfig['umgebung']}")
    timeout = konfig.get("timeout", 1)
    if type(timeout) != int:
        gefunden.append("timeout ist keine ganze Zahl")
    elif timeout <= 0:
        gefunden.append("timeout muss positiv sein")
    elif konfig.get("umgebung") in MAX_TIMEOUT and timeout > MAX_TIMEOUT[konfig["umgebung"]]:
        grenze = MAX_TIMEOUT[konfig["umgebung"]]
        gefunden.append(f"timeout {timeout} über Maximum {grenze} für {konfig['umgebung']}")
    return gefunden


def pruefe_datei(pfad):
    """Probleme einer Datei, auch wenn sie fehlt oder kaputt ist."""
    try:
        return probleme(lade(pfad))
    except FileNotFoundError:
        return ["Datei fehlt"]
    except ValueError as fehler:
        return [str(fehler)]


if __name__ == "__main__":
    dateien = {
        "test.json": '{"umgebung": "test", "url": "https://test.example.com", "timeout": 30}',
        "stage.json": '{"umgebung": "stage", "timeout": "30"}',
        "kaputt.json": '{"umgebung": "dev",}',
    }
    for pfad, inhalt in dateien.items():
        with open(pfad, "w", encoding="utf-8") as datei:
            datei.write(inhalt)

    for pfad in ["test.json", "stage.json", "kaputt.json", "fehlt.json"]:
        liste = pruefe_datei(pfad)
        if liste:
            print(f"{pfad}: {'; '.join(liste)}")
        else:
            print(f"{pfad}: OK")
```

```python falsch
"""konfigpruefer: prüft Testkonfigurationen im JSON-Format."""
import json

PFLICHT = ["umgebung", "url", "timeout"]
UMGEBUNGEN = ["dev", "test", "prod"]
MAX_TIMEOUT = {"dev": 300, "test": 120, "prod": 60}


def lade(pfad):
    """Liest eine JSON-Datei. Kaputtes JSON wird zum ValueError."""
    try:
        with open(pfad, encoding="utf-8") as datei:
            return json.load(datei)
    except json.JSONDecodeError:
        raise ValueError("kein gültiges JSON")


def probleme(konfig):
    """Liste aller Probleme einer Konfiguration, leer wenn alles stimmt."""
    gefunden = []
    for feld in PFLICHT:
        if feld not in konfig:
            gefunden.append(f"{feld} fehlt")
    if konfig.get("umgebung", "test") not in UMGEBUNGEN:
        gefunden.append(f"umgebung unbekannt: {konfig['umgebung']}")
    timeout = konfig.get("timeout", 1)
    if type(timeout) != int:
        gefunden.append("timeout ist keine ganze Zahl")
    elif timeout <= 0:
        gefunden.append("timeout muss positiv sein")
    elif "umgebung" in konfig and timeout > MAX_TIMEOUT[konfig["umgebung"]]:
        grenze = MAX_TIMEOUT[konfig["umgebung"]]
        gefunden.append(f"timeout {timeout} über Maximum {grenze} für {konfig['umgebung']}")
    return gefunden


def pruefe_datei(pfad):
    """Probleme einer Datei, auch wenn sie fehlt oder kaputt ist."""
    try:
        return probleme(lade(pfad))
    except FileNotFoundError:
        return ["Datei fehlt"]
    except ValueError as fehler:
        return [str(fehler)]


if __name__ == "__main__":
    dateien = {
        "test.json": '{"umgebung": "test", "url": "https://test.example.com", "timeout": 30}',
        "stage.json": '{"umgebung": "stage", "timeout": "30"}',
        "kaputt.json": '{"umgebung": "dev",}',
    }
    for pfad, inhalt in dateien.items():
        with open(pfad, "w", encoding="utf-8") as datei:
            datei.write(inhalt)

    for pfad in ["test.json", "stage.json", "kaputt.json", "fehlt.json"]:
        liste = pruefe_datei(pfad)
        if liste:
            print(f"{pfad}: {'; '.join(liste)}")
        else:
            print(f"{pfad}: OK")
```

```python falsch
"""konfigpruefer: prüft Testkonfigurationen im JSON-Format."""
import json

PFLICHT = ["umgebung", "url", "timeout"]
UMGEBUNGEN = ["dev", "test", "prod"]
MAX_TIMEOUT = {"dev": 300, "test": 120, "prod": 60}


def lade(pfad):
    """Liest eine JSON-Datei. Kaputtes JSON wird zum ValueError."""
    try:
        with open(pfad, encoding="utf-8") as datei:
            return json.load(datei)
    except json.JSONDecodeError:
        raise ValueError("kein gültiges JSON")


def probleme(konfig):
    """Liste aller Probleme einer Konfiguration, leer wenn alles stimmt."""
    gefunden = []
    for feld in PFLICHT:
        if feld not in konfig:
            gefunden.append(f"{feld} fehlt")
    if konfig.get("umgebung", "test") not in UMGEBUNGEN:
        gefunden.append(f"umgebung unbekannt: {konfig['umgebung']}")
    timeout = konfig.get("timeout", 1)
    if type(timeout) != int:
        gefunden.append("timeout ist keine ganze Zahl")
    elif timeout <= 0:
        gefunden.append("timeout muss positiv sein")
    elif konfig.get("umgebung") in MAX_TIMEOUT and timeout >= MAX_TIMEOUT[konfig["umgebung"]]:
        grenze = MAX_TIMEOUT[konfig["umgebung"]]
        gefunden.append(f"timeout {timeout} über Maximum {grenze} für {konfig['umgebung']}")
    return gefunden


def pruefe_datei(pfad):
    """Probleme einer Datei, auch wenn sie fehlt oder kaputt ist."""
    try:
        return probleme(lade(pfad))
    except FileNotFoundError:
        return ["Datei fehlt"]
    except ValueError as fehler:
        return [str(fehler)]


if __name__ == "__main__":
    dateien = {
        "test.json": '{"umgebung": "test", "url": "https://test.example.com", "timeout": 30}',
        "stage.json": '{"umgebung": "stage", "timeout": "30"}',
        "kaputt.json": '{"umgebung": "dev",}',
    }
    for pfad, inhalt in dateien.items():
        with open(pfad, "w", encoding="utf-8") as datei:
            datei.write(inhalt)

    for pfad in ["test.json", "stage.json", "kaputt.json", "fehlt.json"]:
        liste = pruefe_datei(pfad)
        if liste:
            print(f"{pfad}: {'; '.join(liste)}")
        else:
            print(f"{pfad}: OK")
```

```python falsch
"""konfigpruefer: prüft Testkonfigurationen im JSON-Format."""
import json

PFLICHT = ["umgebung", "url", "timeout"]
UMGEBUNGEN = ["dev", "test", "prod"]
MAX_TIMEOUT = {"dev": 300, "test": 120, "prod": 60}


def lade(pfad):
    """Liest eine JSON-Datei. Kaputtes JSON wird zum ValueError."""
    try:
        with open(pfad, encoding="utf-8") as datei:
            return json.load(datei)
    except json.JSONDecodeError:
        raise ValueError("kein gültiges JSON")


def probleme(konfig):
    """Liste aller Probleme einer Konfiguration, leer wenn alles stimmt."""
    gefunden = []
    for feld in PFLICHT:
        if feld not in konfig:
            gefunden.append(f"{feld} fehlt")
    if konfig.get("umgebung", "test") not in UMGEBUNGEN:
        gefunden.append(f"umgebung unbekannt: {konfig['umgebung']}")
    timeout = konfig.get("timeout", 1)
    if type(timeout) != int:
        gefunden.append("timeout ist keine ganze Zahl")
    if timeout <= 0:
        gefunden.append("timeout muss positiv sein")
    elif konfig.get("umgebung") in MAX_TIMEOUT and timeout > MAX_TIMEOUT[konfig["umgebung"]]:
        grenze = MAX_TIMEOUT[konfig["umgebung"]]
        gefunden.append(f"timeout {timeout} über Maximum {grenze} für {konfig['umgebung']}")
    return gefunden


def pruefe_datei(pfad):
    """Probleme einer Datei, auch wenn sie fehlt oder kaputt ist."""
    try:
        return probleme(lade(pfad))
    except FileNotFoundError:
        return ["Datei fehlt"]
    except ValueError as fehler:
        return [str(fehler)]


if __name__ == "__main__":
    dateien = {
        "test.json": '{"umgebung": "test", "url": "https://test.example.com", "timeout": 30}',
        "stage.json": '{"umgebung": "stage", "timeout": "30"}',
        "kaputt.json": '{"umgebung": "dev",}',
    }
    for pfad, inhalt in dateien.items():
        with open(pfad, "w", encoding="utf-8") as datei:
            datei.write(inhalt)

    for pfad in ["test.json", "stage.json", "kaputt.json", "fehlt.json"]:
        liste = pruefe_datei(pfad)
        if liste:
            print(f"{pfad}: {'; '.join(liste)}")
        else:
            print(f"{pfad}: OK")
```

```python richtig
"""konfigpruefer: prüft Testkonfigurationen im JSON-Format."""
import json

PFLICHT = ["umgebung", "url", "timeout"]
UMGEBUNGEN = ["dev", "test", "prod"]
MAX_TIMEOUT = {"dev": 300, "test": 120, "prod": 60}


def lade(pfad):
    """Liest eine JSON-Datei. Kaputtes JSON wird zum ValueError."""
    try:
        with open(pfad, encoding="utf-8") as datei:
            return json.load(datei)
    except json.JSONDecodeError:
        raise ValueError("kein gültiges JSON")


def probleme(konfig):
    """Liste aller Probleme einer Konfiguration, leer wenn alles stimmt."""
    gefunden = []
    for feld in PFLICHT:
        if feld not in konfig:
            gefunden.append(f"{feld} fehlt")
    if konfig.get("umgebung", "test") not in UMGEBUNGEN:
        gefunden.append(f"umgebung unbekannt: {konfig['umgebung']}")
    if type(konfig.get("timeout", 1)) != int:
        gefunden.append("timeout ist keine ganze Zahl")
    elif "timeout" in konfig:
        timeout = konfig["timeout"]
        grenze = MAX_TIMEOUT.get(konfig.get("umgebung"))
        if timeout <= 0:
            gefunden.append("timeout muss positiv sein")
        elif grenze is not None and timeout > grenze:
            gefunden.append(f"timeout {timeout} über Maximum {grenze} für {konfig['umgebung']}")
    return gefunden


def pruefe_datei(pfad):
    """Probleme einer Datei, auch wenn sie fehlt oder kaputt ist."""
    try:
        return probleme(lade(pfad))
    except FileNotFoundError:
        return ["Datei fehlt"]
    except ValueError as fehler:
        return [str(fehler)]


if __name__ == "__main__":
    dateien = {
        "test.json": '{"umgebung": "test", "url": "https://test.example.com", "timeout": 30}',
        "stage.json": '{"umgebung": "stage", "timeout": "30"}',
        "kaputt.json": '{"umgebung": "dev",}',
    }
    for pfad, inhalt in dateien.items():
        with open(pfad, "w", encoding="utf-8") as datei:
            datei.write(inhalt)

    for pfad in ["test.json", "stage.json", "kaputt.json", "fehlt.json"]:
        liste = pruefe_datei(pfad)
        if liste:
            print(f"{pfad}: {'; '.join(liste)}")
        else:
            print(f"{pfad}: OK")
```

```markdown merksatz
Regeln, die aufeinander aufbauen, verkettest du mit `elif`: Die spätere Regel läuft nur, wenn die frühere ihren Wert schon als brauchbar erkannt hat.
```

## Wofür in Robot Framework? {id=wofuer-in-robot-framework typ=robot}

Das Werkzeug wird unverändert zur Library. Ein `Suite Setup` prüft die Konfiguration, bevor der erste Test startet:

```robot
*** Settings ***
Library        konfigpruefer.py
Suite Setup    Konfiguration Muss Stimmen    ${CURDIR}/test.json

*** Keywords ***
Konfiguration Muss Stimmen
    [Arguments]    ${pfad}
    ${probleme}=    Pruefe Datei    ${pfad}
    Should Be Empty    ${probleme}    msg=Konfiguration ungültig: ${probleme}
```

Scheitert das Setup, markiert Robot Framework alle Tests der Suite als fehlgeschlagen, mit genau dieser einen Meldung. Das spart die Suche in hundert Folgefehlern. Dass `pruefe_datei` eine Liste zurückgibt, statt auszugeben, macht es als Keyword erst brauchbar.

## Wiederholung {typ=karten}

```python karte
gefunden = []
konfig = {"timeout": "30"}
if type(konfig.get("timeout", 1)) != int:
    gefunden.append("kein int")
print(gefunden)
```

```python karte
liste = ["url fehlt", "timeout falsch"]
print("; ".join(liste))
```
