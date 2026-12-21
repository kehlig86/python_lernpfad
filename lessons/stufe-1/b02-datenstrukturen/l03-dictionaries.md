---
id: s1-b02-l03
titel: Dictionaries – nachschlagen statt zählen
stufe: 1
block: 2
block_titel: Datenstrukturen
nummer: 3
dauer_min: 25
fuehrt_ein: [dict, get]
braucht: [print, strings, kommentare, variablen, zahlen, bool, methoden, f-strings, listen, index, len]
---

## Zwei Listen, ein Problem {typ=info niveau=einstieg}

Aus der letzten Lektion kennst du Listen. Hier stehen Umgebungen und ihr Status in zwei Listen:

```python
umgebungen = ["DEV", "INT", "PROD"]
status = ["gruen", "gelb", "gruen"]
print(status[1])   # gelb, der Status von INT
```

Um den Status von INT zu finden, musst du wissen: INT steht an Position 1. Kommt eine Umgebung dazu, musst du beide Listen gleich ändern. Vergisst du eine, passt nichts mehr zusammen.

Ein **Dictionary** löst das. Es speichert Paare: Zu jedem Namen gehört direkt sein Wert.

## Schlüssel und Wert {typ=info}

Ein Dictionary steht in geschweiften Klammern `{ }`. Jeder Eintrag ist ein Paar aus **Schlüssel** und **Wert**, getrennt durch einen Doppelpunkt.

```python
status = {"DEV": "gruen", "INT": "gelb", "PROD": "gruen"}
print(status["INT"])   # gelb
```

- `"INT"` ist der Schlüssel. Mit ihm schlägst du nach.
- `"gelb"` ist der Wert, der zu INT gehört.
- `status["INT"]` heißt: Gib mir den Wert zum Schlüssel INT.

Du zählst keine Positionen mehr. Du fragst direkt nach dem Namen.

```markdown hintergrund
Python berechnet aus jedem Schlüssel eine Zahl, den **Hashwert**. Diese Zahl sagt, wo der Wert im Speicher liegt. Deshalb ist der Zugriff gleich schnell, egal ob das Dictionary 3 oder 3 Millionen Einträge hat.

Darum dürfen sich Schlüssel nicht verändern: Strings und Zahlen gehen, Listen nicht. Jeder Schlüssel kommt nur einmal vor. Die Einträge bleiben in der Reihenfolge, in der du sie angelegt hast.
```

## Was gibt der Code aus? {typ=vorhersage}

Lies den Code. Tippe ein, was er ausgibt: eine Zeile pro `print()`. Dann führst du ihn aus und vergleichst.

```python code
status = {"DEV": "gruen", "INT": "gelb", "PROD": "gruen"}
print(status["PROD"])
print(len(status))
```

```markdown erklaerung
`len()` zählt die **Einträge**, also die Paare. Hier sind es 3, nicht 6.
```

## Ändern und ergänzen {typ=vorhersage niveau=einstieg,basis}

Mit derselben Schreibweise änderst du einen Wert oder legst einen neuen Eintrag an. Was gibt dieser Code aus?

```python code
status = {"DEV": "gruen", "INT": "gelb"}
status["INT"] = "rot"
status["PROD"] = "gruen"
print(status["INT"])
print(len(status))
```

```markdown erklaerung
`status["INT"] = "rot"` überschreibt den Wert, weil INT schon da ist. `status["PROD"] = "gruen"` legt einen neuen Eintrag an, weil PROD fehlt. Danach gibt es 3 Einträge.
```

## Neue Umgebung QA {typ=aendern}

Der Code funktioniert schon.

**Aufgabe:** Ergänze ihn. Lege QA mit dem Status `gelb` an und gib den Status von QA aus.

```python start
status = {"DEV": "gruen", "INT": "gelb", "PROD": "gruen"}
print(status["PROD"])
```

```python start-einstieg
status = {"DEV": "gruen", "INT": "gelb", "PROD": "gruen"}
print(status["PROD"])

# 1. Lege QA mit dem Status "gelb" an:

# 2. Gib den Status von QA aus:

```

```text tipp
Einen neuen Eintrag legst du genauso an, wie du einen Wert änderst: `status["SCHLUESSEL"] = "WERT"`
```

```text tipp
Zum Ausgeben brauchst du `print()` mit dem neuen Schlüssel: `print(status["QA"])`
```

```python check
pruefe("QA" in status, 'Es gibt noch keinen Eintrag QA. Einen neuen Eintrag legst du mit status["QA"] = ... an.')
pruefe(status["QA"] == "gelb", f"QA hat den Status {status['QA']!r}, erwartet war 'gelb'.")
pruefe("gelb" in ausgabe.splitlines(), "Gib den Status von QA mit print() aus.")
```

```python loesung
status = {"DEV": "gruen", "INT": "gelb", "PROD": "gruen"}
print(status["PROD"])
status["QA"] = "gelb"
print(status["QA"])
```

## Fehler finden: Schlüssel fehlt {typ=bug}

Der Code stürzt ab.

**Aufgabe:** Führe ihn aus und lies die Fehlermeldung. Repariere ihn dann: PROD soll mit dem Status `gruen` im Dictionary stehen und ausgegeben werden.

So liest du die Fehlermeldung: Die **letzte Zeile** sagt, was passiert ist. `KeyError: 'PROD'` heißt: Den Schlüssel PROD gibt es im Dictionary nicht. Darüber steht die Zeile, in der es passiert ist.

```python start
status = {"DEV": "gruen", "INT": "gelb"}
print(status["PROD"])
```

```text tipp
PROD fehlt im Dictionary. Du kannst PROD direkt in die geschweiften Klammern schreiben oder vor dem print() einen Eintrag anlegen.
```

```text tipp
In den Klammern sieht das so aus: `{"DEV": "gruen", "INT": "gelb", "PROD": "gruen"}`
```

```python check
pruefe(status.get("PROD") == "gruen", "Im Dictionary fehlt noch PROD mit dem Status gruen.")
pruefe("gruen" in ausgabe.splitlines(), "Gib den Status von PROD mit print() aus.")
```

```python loesung
status = {"DEV": "gruen", "INT": "gelb", "PROD": "gruen"}
print(status["PROD"])
```

## Sicher nachschlagen mit .get() {typ=luecke}

Manchmal weißt du nicht, ob ein Schlüssel da ist. Dann hilft `.get()`: Fehlt der Schlüssel, stürzt nichts ab. Du bekommst einen Ersatzwert.

```python
status = {"DEV": "gruen"}
print(status.get("DEV", "unbekannt"))    # gruen
print(status.get("PROD", "unbekannt"))   # unbekannt
```

Der zweite Wert in den Klammern ist der Ersatzwert. Er kommt nur, wenn der Schlüssel fehlt.

**Aufgabe:** Gib den Status von PROD aus. Fehlt PROD, soll `unbekannt` erscheinen.

```python start
status = {"DEV": "gruen", "INT": "gelb"}
print(status.get("INT", "unbekannt"))
print(status.get("PROD", ___))
```

```python start-sicher
status = {"DEV": "gruen", "INT": "gelb"}
# Status von PROD ausgeben, ohne Absturz
```

```text tipp
Der Ersatzwert ist Text. Text steht in Anführungszeichen.
```

```python check
pruefe(".get(" in code, "Nutze .get(), damit ein fehlender Schlüssel keinen Absturz auslöst.")
pruefe("unbekannt" in ausgabe.splitlines(), "Für PROD soll unbekannt ausgegeben werden. Welcher Ersatzwert steht in .get()?")
```

```python loesung
status = {"DEV": "gruen", "INT": "gelb"}
print(status.get("INT", "unbekannt"))
print(status.get("PROD", "unbekannt"))
```

## Selbst schreiben: Server-Steckbrief {typ=schreiben}

**Aufgabe:** Lege ein Dictionary `server` mit drei Einträgen an:

| Schlüssel | Wert |
| --- | --- |
| `name` | `"INT"` (Text) |
| `port` | `8443` (Zahl) |
| `aktiv` | `True` |

Gib danach Name und Port im Format `INT:8443` aus.

```python start-einstieg
server = {
    "name": ___,
    "port": ___,
    "aktiv": ___,
}

print(f"{server['name']}:{server[___]}")
```

```python start
# 1. Dictionary server anlegen

# 2. Ausgabe im Format INT:8443
```

```python start-sicher
# Dein Code
```

```text tipp
Mehrere Einträge trennst du mit Komma: `{"a": 1, "b": 2}`
```

```text tipp
Text steht in Anführungszeichen, Zahlen und `True` nicht.
```

```text tipp
Für die Ausgabe passt ein f-String: `print(f"{server['name']}:{server['port']}")`
```

```python check
pruefe(isinstance(server, dict), "server soll ein Dictionary sein, also in geschweiften Klammern { }.")
pruefe(set(server) == {"name", "port", "aktiv"}, f"server hat die Schlüssel {sorted(server)}, erwartet sind name, port und aktiv.")
pruefe(server["port"] != "8443", "port ist gerade Text. Schreib die Zahl ohne Anführungszeichen: 8443")
pruefe(server["aktiv"] is True, "aktiv soll True sein, ohne Anführungszeichen.")
pruefe(server == {"name": "INT", "port": 8443, "aktiv": True}, f"server ist {server!r}. Prüfe die Werte.")
pruefe("INT:8443" in ausgabe.splitlines(), "Die Ausgabe soll genau INT:8443 lauten.")
```

```python loesung
server = {
    "name": "INT",
    "port": 8443,
    "aktiv": True,
}

print(f"{server['name']}:{server['port']}")
```
