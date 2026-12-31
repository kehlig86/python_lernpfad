---
titel: Dictionaries – nachschlagen statt zählen
dauer_min: 30
version: 2
fuehrt_ein: [dict, get]
ziele:
  - Werte in einem Dictionary über ihren Schlüssel nachschlagen
  - Einträge ändern und neu anlegen
  - Mit .get() nachschlagen, ohne dass das Programm abstürzt
---

## Zwei Listen, ein Problem {id=zwei-listen-ein-problem typ=info niveau=einstieg}

Aus den letzten beiden Lektionen kennst du Listen. Hier stehen Umgebungen und ihr Status in zwei Listen:

```python
umgebungen = ["DEV", "INT", "PROD"]
status = ["gruen", "gelb", "gruen"]
print(status[1])   # gelb, der Status von INT
```

Um den Status von INT zu finden, musst du wissen: INT steht an Index 1. Kommt eine Umgebung dazu, musst du beide Listen gleich ändern. Vergisst du eine, passt nichts mehr zusammen.

Ein **Dictionary** löst das. Es speichert Paare: Zu jedem Namen gehört direkt sein Wert.

## Schlüssel und Wert {id=schluessel-und-wert typ=info}

Ein Dictionary steht in geschweiften Klammern `{ }`. Jeder Eintrag ist ein Paar aus **Schlüssel** und **Wert**, getrennt durch einen Doppelpunkt.

```python
status = {"DEV": "gruen", "INT": "gelb", "PROD": "gruen"}
print(status["INT"])   # gelb
```

- `"INT"` ist der Schlüssel. Mit ihm schlägst du nach.
- `"gelb"` ist der Wert, der zu INT gehört.
- `status["INT"]` heißt: Gib mir den Wert zum Schlüssel INT.

Du zählst keine Positionen mehr. Du fragst direkt nach dem Namen.

Ob es einen Schlüssel gibt, prüfst du wie bei Listen mit `in`. Gesucht wird nur unter den Schlüsseln, nicht unter den Werten:

```python
print("INT" in status)    # True
print("gelb" in status)   # False, gelb ist ein Wert, kein Schlüssel
```

```markdown hintergrund
Python berechnet aus jedem Schlüssel eine Zahl, den **Hashwert**. Diese Zahl sagt, wo der Wert im Speicher liegt. Deshalb ist der Zugriff gleich schnell, egal ob das Dictionary 3 oder 3 Millionen Einträge hat.

Darum dürfen sich Schlüssel nicht verändern: Strings und Zahlen gehen, Listen nicht. Jeder Schlüssel kommt nur einmal vor. Die Einträge bleiben in der Reihenfolge, in der du sie angelegt hast.
```

## Was gibt der Code aus? {id=was-gibt-der-code-aus typ=vorhersage}

Lies den Code. Tippe ein, was er ausgibt: eine Zeile pro `print()`, so wie es auf dem Bildschirm erscheint. Dann führst du ihn aus und vergleichst.

```python code
status = {"DEV": "gruen", "INT": "gelb", "PROD": "gruen"}
print(status["PROD"])
print(len(status))
```

```text denkfehler
gruen
6
---
`len()` zählt die **Einträge**, also die Paare aus Schlüssel und Wert. Drei Paare ergeben 3, nicht 6.
```

```text denkfehler
PROD
3
---
`status["PROD"]` liefert den **Wert** zum Schlüssel PROD, also `gruen`. Den Schlüssel selbst kennst du ja schon.
```

```text tipp
Links vom Doppelpunkt steht der Schlüssel, rechts der Wert. Such den Eintrag mit dem Schlüssel `PROD`.
```

```text tipp
`status["PROD"]` liefert den Wert, nicht den Schlüssel. `len()` zählt die Paare aus Schlüssel und Wert.
```

```markdown erklaerung
`len()` zählt die **Einträge**, also die Paare. Hier sind es 3, nicht 6.
```

## Ändern und ergänzen {id=aendern-und-ergaenzen typ=vorhersage niveau=einstieg}

Mit derselben Schreibweise änderst du einen Wert oder legst einen neuen Eintrag an. Was gibt dieser Code aus?

```python code
status = {"DEV": "gruen", "INT": "gelb"}
status["INT"] = "rot"
status["PROD"] = "gruen"
print(status["INT"])
print(len(status))
```

```text denkfehler
gelb
3
---
Die Zeile `status["INT"] = "rot"` **überschreibt** den alten Wert. Danach steht bei INT `rot`.
```

```text denkfehler
rot
2
---
PROD gab es vorher nicht. `status["PROD"] = "gruen"` legt deshalb einen **neuen Eintrag** an. Danach sind es 3.
```

```text tipp
Prüf bei jeder Zuweisung: Gibt es den Schlüssel schon?
```

```text tipp
Ein vorhandener Schlüssel bekommt einen neuen Wert, ein neuer Schlüssel einen neuen Eintrag.
```

```markdown erklaerung
`status["INT"] = "rot"` überschreibt den Wert, weil INT schon da ist. `status["PROD"] = "gruen"` legt einen neuen Eintrag an, weil PROD fehlt. Danach gibt es 3 Einträge.
```

## Neue Umgebung QA {id=neue-umgebung-qa typ=aendern}

Der Code funktioniert schon.

**Aufgabe:** Ergänze ihn. Lege QA mit dem Status `wartung` an und gib den Status von QA aus.

```python start
status = {"DEV": "gruen", "INT": "gelb", "PROD": "rot"}
print(status["PROD"])
```

```python start-einstieg
status = {"DEV": "gruen", "INT": "gelb", "PROD": "rot"}
print(status["PROD"])

# Neuer Eintrag für QA, dann den Status von QA ausgeben:
status["QA"] = ___
print(status[___])
```

```text tipp
Einen neuen Eintrag legst du genauso an, wie du einen Wert änderst: `status["SCHLUESSEL"] = "WERT"`
```

```text tipp
Zum Ausgeben brauchst du `print()` mit dem neuen Schlüssel: `print(status["QA"])`
```

```python check
pruefe("QA" in status, 'Es gibt noch keinen Eintrag QA. Einen neuen Eintrag legst du mit status["QA"] = ... an.')
pruefe(status["QA"] == "wartung", f"QA hat den Status {status['QA']!r}, erwartet war 'wartung'.")
pruefe("wartung" in ausgabe.splitlines(), "Gib den Status von QA mit print() aus.")
```

```python loesung
status = {"DEV": "gruen", "INT": "gelb", "PROD": "rot"}
print(status["PROD"])
status["QA"] = "wartung"
print(status["QA"])
```

```python falsch
status = {"DEV": "gruen", "INT": "gelb", "PROD": "rot"}
print(status["PROD"])
status["QA"] = "wartung"
print(status["INT"])
```

```python falsch
status = {"DEV": "gruen", "INT": "gelb", "PROD": "rot"}
print(status["PROD"])
status["QA"] = "gelb"
print(status["QA"])
```

```markdown merksatz
Neuer Eintrag und geänderter Wert sehen gleich aus: `status["QA"] = "wartung"`. Gibt es den Schlüssel noch nicht, legt Python ihn an.
```

## Fehler finden: Schlüssel fehlt {id=fehler-finden-schluessel-fehlt typ=bug}

Der Code stürzt ab.

**Aufgabe:** Führe ihn aus und lies die Fehlermeldung. Repariere ihn dann: PROD soll mit dem Status `rot` im Dictionary stehen und ausgegeben werden.

So liest du die Fehlermeldung: Die **letzte Zeile** sagt, was passiert ist. `KeyError: 'PROD'` heißt: Den Schlüssel PROD gibt es im Dictionary nicht. Darüber steht die Zeile, in der es passiert ist.

```python start
status = {"DEV": "gruen", "INT": "gelb"}
print(status["PROD"])
```

```text tipp
PROD fehlt im Dictionary. Du kannst PROD direkt in die geschweiften Klammern schreiben oder vor dem print() einen Eintrag anlegen.
```

```text tipp
In den Klammern sieht das so aus: `{"DEV": "gruen", "INT": "gelb", "PROD": "rot"}`
```

```python check
pruefe(status.get("PROD") == "rot", "Im Dictionary fehlt noch PROD mit dem Status rot.")
pruefe("rot" in ausgabe.splitlines(), "Gib den Status von PROD mit print() aus.")
```

```python loesung
status = {"DEV": "gruen", "INT": "gelb", "PROD": "rot"}
print(status["PROD"])
```

```python falsch
status = {"DEV": "gruen", "INT": "gelb", "PROD": "rot"}
print(status["DEV"])
```

```python falsch
status = {"DEV": "gruen", "INT": "gelb"}
print(status.get("PROD", "rot"))
```

```markdown merksatz
Fehlermeldungen liest du von unten: Die letzte Zeile sagt, **was** passiert ist, die Zeile darüber, **wo**. `KeyError` heißt: Diesen Schlüssel gibt es nicht.
```

## Sicher nachschlagen mit .get() {id=sicher-nachschlagen-mit-get typ=luecke}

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
pruefe("unbekannt" in ausgabe.splitlines(), "Für PROD soll unbekannt ausgegeben werden. Welcher Ersatzwert steht in .get()?")
mit_prod = nochmal(status={"DEV": "gruen", "INT": "gelb", "PROD": "rot"})
pruefe("rot" in mit_prod.ausgabe.splitlines(),
       "Gibt es PROD doch, soll sein echter Status erscheinen. Schlag PROD mit .get() nach, statt unbekannt fest auszugeben.")
```

```python loesung
status = {"DEV": "gruen", "INT": "gelb"}
print(status.get("INT", "unbekannt"))
print(status.get("PROD", "unbekannt"))
```

```python falsch
status = {"DEV": "gruen", "INT": "gelb"}
print(status.get("INT", "unbekannt"))
print("unbekannt")
```

```python falsch
status = {"DEV": "gruen", "INT": "gelb"}
print(status.get("INT", "unbekannt"))
print(status.get("PROD", "fehlt"))
```

```markdown merksatz
`.get(schluessel, ersatz)` stürzt nie ab: Gibt es den Schlüssel, kommt sein Wert, sonst der Ersatzwert.
```

## Server-Steckbrief {id=server-steckbrief typ=schreiben}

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

# Welcher Schlüssel liefert den Port?
print(f"{server['name']}:{server[___]}")
```

```python start
server = {
    # drei Einträge: name, port, aktiv
}

# Ausgabe im Format INT:8443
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

```python falsch
server = {"name": "INT", "port": "8443", "aktiv": True}
print(f"{server['name']}:{server['port']}")
```

```python falsch
server = {"name": "INT", "port": 8443, "aktiv": True}
print(f"{server['name']}:{server['aktiv']}")
```

```python richtig
server = {"name": "INT", "port": 8443, "aktiv": True}
name = server["name"]
port = server["port"]
print(f"{name}:{port}")
```

```markdown merksatz
Text steht in Anführungszeichen, Zahlen und `True` nicht. Ein Dictionary darf Werte verschiedener Typen mischen.
```

## Herausforderung: Konfiguration pro Umgebung {id=herausforderung-konfiguration-pro-umgebung typ=schreiben niveau=sicher}

In `standard` stehen die Grundeinstellungen. `int_config` überschreibt einige davon für die INT-Umgebung.

**Aufgabe:** Baue das Dictionary `wirksam` mit den Schlüsseln `timeout`, `retries` und `log`.

- Steht ein Wert in `int_config`, gilt er.
- Sonst gilt der Wert aus `standard`.

Gib danach aus:

`timeout=30 retries=0 log=DEBUG`

Schreib keine Werte ab, hol sie aus den beiden Dictionaries. `standard` soll unverändert bleiben.

```python start
standard = {"timeout": 30, "retries": 3, "log": "INFO"}
int_config = {"retries": 0, "log": "DEBUG"}

# Dein Code
```

```text tipp
Für jeden Schlüssel gilt: Wert aus int_config, sonst aus standard. Genau das macht `.get()` mit einem Ersatzwert.
```

```text tipp
Pass auf bei `retries`: 0 ist ein gültiger Wert und muss erhalten bleiben.
```

```python check
pruefe(standard == {"timeout": 30, "retries": 3, "log": "INFO"}, "standard soll unverändert bleiben. Bau ein neues Dictionary wirksam.")
pruefe(isinstance(wirksam, dict), "wirksam soll ein Dictionary sein.")
pruefe(wirksam.get("retries") == 0, "retries soll 0 sein: Der Wert aus int_config gilt, auch wenn er 0 ist.")
pruefe(wirksam == {"timeout": 30, "retries": 0, "log": "DEBUG"}, f"wirksam ist {wirksam!r}. INT-Werte gelten, fehlende kommen aus standard.")
pruefe("timeout=30 retries=0 log=DEBUG" in ausgabe.splitlines(), "Die Ausgabe soll genau so lauten: timeout=30 retries=0 log=DEBUG")
fall = nochmal(standard={"timeout": 60, "retries": 5, "log": "WARN"}, int_config={"timeout": 10})
pruefe(fall.wirksam == {"timeout": 10, "retries": 5, "log": "WARN"},
       "Mit anderen Daten stimmt wirksam nicht. Funktioniert dein Code auch, wenn int_config andere Schlüssel enthält?")
pruefe("timeout=10 retries=5 log=WARN" in fall.ausgabe.splitlines(),
       "Die Ausgabe soll die Werte aus wirksam zeigen, nicht fest geschriebenen Text.")
leer = nochmal(int_config={})
pruefe(leer.wirksam == {"timeout": 30, "retries": 3, "log": "INFO"}, "Ist int_config leer, soll wirksam genau standard entsprechen.")
```

```python loesung
standard = {"timeout": 30, "retries": 3, "log": "INFO"}
int_config = {"retries": 0, "log": "DEBUG"}

wirksam = {
    "timeout": int_config.get("timeout", standard["timeout"]),
    "retries": int_config.get("retries", standard["retries"]),
    "log": int_config.get("log", standard["log"]),
}

print(f"timeout={wirksam['timeout']} retries={wirksam['retries']} log={wirksam['log']}")
```

```python falsch
standard = {"timeout": 30, "retries": 3, "log": "INFO"}
int_config = {"retries": 0, "log": "DEBUG"}
wirksam = {"timeout": standard["timeout"], "retries": int_config["retries"], "log": int_config["log"]}
print(f"timeout={wirksam['timeout']} retries={wirksam['retries']} log={wirksam['log']}")
```

```python falsch
standard = {"timeout": 30, "retries": 3, "log": "INFO"}
int_config = {"retries": 0, "log": "DEBUG"}
wirksam = {
    "timeout": int_config.get("timeout") or standard["timeout"],
    "retries": int_config.get("retries") or standard["retries"],
    "log": int_config.get("log") or standard["log"],
}
print(f"timeout={wirksam['timeout']} retries={wirksam['retries']} log={wirksam['log']}")
```

```python falsch
standard = {"timeout": 30, "retries": 3, "log": "INFO"}
int_config = {"retries": 0, "log": "DEBUG"}
standard.update(int_config)
wirksam = standard
print(f"timeout={wirksam['timeout']} retries={wirksam['retries']} log={wirksam['log']}")
```

```python falsch
standard = {"timeout": 30, "retries": 3, "log": "INFO"}
int_config = {"retries": 0, "log": "DEBUG"}
wirksam = {
    "timeout": int_config.get("timeout", standard["timeout"]),
    "retries": int_config.get("retries", standard["retries"]),
    "log": int_config.get("log", standard["log"]),
}
print("timeout=30 retries=0 log=DEBUG")
```

```python richtig
standard = {"timeout": 30, "retries": 3, "log": "INFO"}
int_config = {"retries": 0, "log": "DEBUG"}
wirksam = {}
wirksam["timeout"] = int_config.get("timeout", standard["timeout"])
wirksam["retries"] = int_config.get("retries", standard["retries"])
wirksam["log"] = int_config.get("log", standard["log"])
print(f"timeout={wirksam['timeout']} retries={wirksam['retries']} log={wirksam['log']}")
```

```markdown merksatz
`.get(schluessel, standardwert)` ist das Werkzeug für Standardwerte mit Überschreibung, genau wie bei Konfiguration pro Umgebung.
```

## Wofür in Robot Framework? {id=wofuer-in-robot-framework typ=robot}

In Robot Framework heißen Dictionaries Dictionary-Variablen. Sie beginnen mit `&` statt `$`. Auf einen Wert greifst du wie in Python mit eckigen Klammern zu.

```robot
*** Variables ***
&{SERVER}    name=INT    port=8443

*** Test Cases ***
Server-Adresse protokollieren
    Log    ${SERVER}[name]:${SERVER}[port]
```

Genau so legst du später die Konfiguration pro Umgebung ab, also DEV, INT und PROD, in Resource-Dateien. Und die Python-Libraries, die du im Block „Eigene Python-Libraries“ schreibst, bekommen solche Dictionaries als Parameter.

## Wiederholung {typ=karten}

```python karte
status = {"DEV": "gruen", "INT": "gelb"}
print(status["INT"])
```

```python karte
status = {"DEV": "gruen"}
status["DEV"] = "rot"
status["QA"] = "gelb"
print(len(status))
```

```python karte
status = {"DEV": "gruen"}
print(status.get("PROD", "fehlt"))
```

```python karte
status = {"DEV": "gruen"}
print("DEV" in status, "gruen" in status)
```

## Einstufung: Dictionary lesen und ändern {id=einstufung-dictionary-lesen typ=vorhersage zweck=einstufung}

Was gibt der Code aus?

```python code
status = {"DEV": "gruen", "INT": "gelb"}
status["INT"] = "rot"
status["QA"] = "gruen"
print(status["INT"], len(status))
```

```text denkfehler
gelb 3
---
`status["INT"] = "rot"` überschreibt den alten Wert.
```

```text denkfehler
rot 2
---
QA gab es vorher nicht, `status["QA"] = "gruen"` legt einen neuen Eintrag an.
```

## Einstufung: Fehlender Schlüssel {id=einstufung-fehlender-schluessel typ=bug zweck=einstufung}

**Aufgabe:** Der Code stürzt ab, weil PROD fehlt. Repariere ihn: Fehlt PROD, soll `unbekannt` erscheinen. Gibt es PROD, soll sein Status erscheinen.

```python start
status = {"DEV": "gruen", "INT": "gelb"}
print(status["PROD"])
```

```python check
pruefe("unbekannt" in ausgabe.splitlines(), "Fehlt PROD, soll unbekannt erscheinen.")
mit_prod = nochmal(status={"DEV": "gruen", "PROD": "rot"})
pruefe(mit_prod.status.get("PROD") == "rot", "Dein Code ändert die Daten: Er schreibt PROD ins Dictionary und überschreibt so einen vorhandenen Status. Lies den Wert, ohne das Dictionary zu ändern.")
pruefe("rot" in mit_prod.ausgabe.splitlines(), "Gibt es PROD, soll sein Status erscheinen, nicht fest unbekannt.")
```

```python loesung
status = {"DEV": "gruen", "INT": "gelb"}
print(status.get("PROD", "unbekannt"))
```

```python falsch
status = {"DEV": "gruen", "INT": "gelb"}
print("unbekannt")
```

```python falsch
status = {"DEV": "gruen", "INT": "gelb"}
status["PROD"] = "unbekannt"
print(status["PROD"])
```
