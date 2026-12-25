---
id: s1-b07-l01
titel: Debugging – Fehlern auf die Spur kommen
stufe: 1
block: 7
block_titel: Brücke zu Robot Framework
nummer: 1
dauer_min: 25
version: 1
fuehrt_ein: [debugging]
braucht: [print, strings, kommentare, variablen, zahlen, rechnen, bool, type, typumwandlung, objekte, methoden, f-strings, listen, index, len, in, listen-aendern, slicing, dict, get, tupel, sets, verschachtelt, vergleiche, bool-logik, if, einrueckung, for, range, while, schleifen-steuerung, zaehlmuster, assert, comprehensions, funktionen, return, parameter, scope, module, eigene-module, exceptions, raise, dateien, with, dateien-schreiben, json, klassen, self, zustand, klassen-design]
ziele:
  - Fehler systematisch eingrenzen, statt zu raten
  - Mit logging Meldungen in Stufen ausgeben und gezielt ein- und ausschalten
  - Den Ablauf eines Programms über Log-Meldungen nachvollziehen
---

## Fehler systematisch finden {id=fehler-systematisch-finden typ=info niveau=einstieg}

Debugging heißt: einen Fehler gezielt einkreisen. Das geht fast immer in vier Schritten:

1. **Meldung von unten lesen.** Die letzte Zeile nennt Fehlerart und Grund. Darüber steht, in welcher Zeile es passiert ist, noch weiter oben, wer diese Stelle aufgerufen hat.
2. **Eine Vermutung aufstellen.** „`dauer` ist wohl Text statt Zahl.“
3. **Die Vermutung prüfen.** Gib den Wert aus, der verdächtig ist, am schnellsten mit `print(f"{dauer=}")`. Das zeigt Name und Wert: `dauer='850'`.
4. **Den kleinsten Fall suchen,** der den Fehler noch zeigt. Je kleiner, desto offensichtlicher die Ursache.

Kein Fehler im Ergebnis heißt nicht, dass alles stimmt. Auch ein falsches Ergebnis ohne Meldung debuggst du so.

## logging statt print {id=logging-statt-print typ=info}

Für mehr als eine schnelle Prüfung nimmt man das Modul `logging`. Jede Meldung hat eine Stufe, und du stellst ein, ab welcher Stufe sie erscheinen:

```python
import logging

logging.basicConfig(level=logging.INFO, format="%(levelname)s %(message)s")
log = logging.getLogger("nachtlauf")

log.debug("Antwort: %s", antwort)        # nur bei level=logging.DEBUG
log.info("Lauf startet")
log.warning("Antwort langsam: %s ms", 2300)
log.error("Suche liefert HTTP %s", 500)
```

| Stufe | Wofür |
| --- | --- |
| `DEBUG` | Details für die Fehlersuche |
| `INFO` | normaler Ablauf |
| `WARNING` | auffällig, läuft aber weiter |
| `ERROR` | etwas ist schiefgegangen |

`basicConfig` richtet die Ausgabe einmal am Anfang ein: `level` legt die niedrigste Stufe fest, `format` das Aussehen. `%(levelname)s` steht für die Stufe, `%(message)s` für den Text, `%(name)s` für den Namen des Loggers. Die Werte hinter dem Text setzt `logging` an den Stellen mit `%s` ein.

Der Vorteil gegenüber `print`: Die Debug-Zeilen bleiben im Code. Für die Fehlersuche stellst du `level=logging.DEBUG` ein, im Alltag `INFO`, ohne eine Zeile zu löschen.

```markdown hintergrund
Ohne `basicConfig` zeigt `logging` nur `WARNING` und `ERROR`. Darum siehst du `log.info` erst, wenn du die Stufe einstellst.

`log.exception("...")` im `except`-Block schreibt die Meldung samt Traceback ins Log, und das Programm läuft weiter.

Im Terminal hält `breakpoint()` das Programm an der Stelle an, und du kannst Variablen ansehen und Zeile für Zeile weitergehen. Editoren wie VS Code bieten dasselbe mit Haltepunkten per Klick. In der Werkbank im Browser geht das nicht, `logging` aber schon.
```

## Was gibt der Code aus? {id=was-gibt-der-code-aus typ=vorhersage}

Die Stufe ist auf `WARNING` eingestellt. Was erscheint?

```python code
import logging

logging.basicConfig(level=logging.WARNING, format="%(levelname)s: %(message)s")
log = logging.getLogger("lauf")

log.debug("Verbindung wird aufgebaut")
log.info("Login ok")
log.warning("Antwort langsam: %s ms", 2300)
log.error("Suche liefert HTTP %s", 500)
print("fertig")
```

```text denkfehler
DEBUG: Verbindung wird aufgebaut
INFO: Login ok
WARNING: Antwort langsam: 2300 ms
ERROR: Suche liefert HTTP 500
fertig
---
`level=logging.WARNING` blendet alles darunter aus, also `DEBUG` und `INFO`.
```

```text denkfehler
ERROR: Suche liefert HTTP 500
fertig
---
Die eingestellte Stufe selbst gehört dazu. `WARNING` erscheint, und alles darüber auch.
```

```markdown erklaerung
Ab `WARNING` aufwärts erscheint alles: die Warnung und der Fehler, mit den eingesetzten Werten. `print` hat keine Stufe und erscheint immer.
```

## Was steckt in der Variablen? {id=was-steckt-in-der-variablen typ=vorhersage niveau=einstieg}

`print(f"{name=}")` ist die schnellste Prüfung einer Vermutung. Was gibt der Code aus?

```python code
antwort = {"status": 200, "dauer": "850"}
dauer = antwort["dauer"]
print(f"{dauer=}")
print(type(dauer).__name__)
```

```text denkfehler
dauer=850
int
---
`"850"` steht in Anführungszeichen, ist also Text. Genau das zeigt `{dauer=}`: `dauer='850'`.
```

```text denkfehler
850
str
---
Mit `=` in den geschweiften Klammern zeigt der f-String den Namen und den Wert: `dauer='850'`.
```

```markdown erklaerung
`{dauer=}` gibt Name und Wert aus, Texte in Anführungszeichen. So fällt sofort auf, dass die Dauer Text ist und nicht Zahl.
```

## Fehler finden: Quote stimmt nicht {id=fehler-finden-quote typ=bug}

Drei von vier Tests sind fehlgeschlagen, die Quote müsste 75 % sein. Das Skript meldet 25 %. Zum Glück hat es Debug-Meldungen.

**Aufgabe:** Führe den Code aus und lies die `DEBUG`-Zeilen. Wie entwickelt sich `fehler`? Repariere die Funktion.

```python start
import logging

logging.basicConfig(level=logging.DEBUG, format="%(levelname)s %(message)s")
log = logging.getLogger("auswertung")

def fehlerquote(ergebnisse):
    fehler = 0
    for name, status in ergebnisse.items():
        fehler = 0
        if status == "FAIL":
            fehler += 1
        log.debug("%s: %s, Fehler bisher %s", name, status, fehler)
    return fehler * 100 // len(ergebnisse)

print("Quote:", fehlerquote({"login": "FAIL", "suche": "FAIL", "export": "PASS", "logout": "FAIL"}), "%")
```

```text tipp
Laut den Debug-Zeilen ist `fehler` nie größer als 1. Irgendetwas setzt den Zähler in jeder Runde zurück.
```

```text tipp
`fehler = 0` gehört nur einmal vor die Schleife. In der Schleife löscht es den bisherigen Stand.
```

```python check
pruefe("Quote: 75 %" in ausgabe, "Drei von vier fehlgeschlagen: Quote: 75 %")
pruefe(fehlerquote({"a": "FAIL", "b": "PASS"}) == 50, "Bei einem von zwei soll 50 herauskommen.")
pruefe(fehlerquote({"a": "PASS", "b": "FAIL", "c": "PASS", "d": "PASS"}) == 25, "Bei einem von vier soll 25 herauskommen.")
pruefe(fehlerquote({"a": "FAIL", "b": "FAIL"}) == 100, "Bei zwei von zwei soll 100 herauskommen.")
```

```python loesung
import logging

logging.basicConfig(level=logging.DEBUG, format="%(levelname)s %(message)s")
log = logging.getLogger("auswertung")

def fehlerquote(ergebnisse):
    fehler = 0
    for name, status in ergebnisse.items():
        if status == "FAIL":
            fehler += 1
        log.debug("%s: %s, Fehler bisher %s", name, status, fehler)
    return fehler * 100 // len(ergebnisse)

print("Quote:", fehlerquote({"login": "FAIL", "suche": "FAIL", "export": "PASS", "logout": "FAIL"}), "%")
```

```python falsch
import logging

logging.basicConfig(level=logging.DEBUG, format="%(levelname)s %(message)s")
log = logging.getLogger("auswertung")

def fehlerquote(ergebnisse):
    for name, status in ergebnisse.items():
        fehler = 0
        if status == "FAIL":
            fehler += 1
        log.debug("%s: %s, Fehler bisher %s", name, status, fehler)
    return fehler * 100 // len(ergebnisse)

print("Quote:", fehlerquote({"login": "FAIL", "suche": "FAIL", "export": "PASS", "logout": "FAIL"}), "%")
```

```python falsch
import logging

logging.basicConfig(level=logging.DEBUG, format="%(levelname)s %(message)s")
log = logging.getLogger("auswertung")

def fehlerquote(ergebnisse):
    fehler = 0
    for name, status in ergebnisse.items():
        fehler = 0
        if status == "FAIL":
            fehler += 3
        log.debug("%s: %s, Fehler bisher %s", name, status, fehler)
    return fehler * 100 // len(ergebnisse)

print("Quote:", fehlerquote({"login": "FAIL", "suche": "FAIL", "export": "PASS", "logout": "FAIL"}), "%")
```

```markdown merksatz
Debug-Meldungen in einer Schleife zeigen, wie sich ein Wert Runde für Runde entwickelt. Springt er dort zurück, wo er wachsen sollte, steht eine Zuweisung an der falschen Stelle.
```

## Weniger Rauschen {id=weniger-rauschen typ=aendern}

Die Fehlersuche ist vorbei. Im Pipeline-Log sollen nur noch Info-Meldungen und höher erscheinen, in einem besser lesbaren Format.

**Aufgabe:** Ändere nur die Zeile mit `basicConfig`: Debug-Meldungen sollen verschwinden, Info-Meldungen bleiben. Das Format soll `INFO | Nachtlauf startet` sein. Erwartet:

```text
INFO | Nachtlauf startet
INFO | login fertig
INFO | suche fertig
WARNING | 1 Test langsam
```

```python start
import logging

logging.basicConfig(level=logging.DEBUG, format="%(levelname)s %(message)s")
log = logging.getLogger("nachtlauf")

log.info("Nachtlauf startet")
for test in ["login", "suche"]:
    log.debug("Starte %s", test)
    log.info("%s fertig", test)
log.warning("1 Test langsam")
```

```text tipp
Die niedrigste Stufe, die noch erscheinen soll, ist `logging.INFO`.
```

```text tipp
Im Format steht zwischen Stufe und Text `" | "`: `format="%(levelname)s | %(message)s"`.
```

```python check
zeilen = [z.strip() for z in ausgabe.splitlines() if z.strip()]
pruefe(zeilen == ["INFO | Nachtlauf startet", "INFO | login fertig", "INFO | suche fertig", "WARNING | 1 Test langsam"], f"Die Ausgabe passt noch nicht: {zeilen}")
pruefe(aufrufe("print") == 0 and aufrufe("debug") >= 1, "Lass die Meldungen bei logging, auch log.debug: Stell nur Level und Format in basicConfig um.")
```

```python loesung
import logging

logging.basicConfig(level=logging.INFO, format="%(levelname)s | %(message)s")
log = logging.getLogger("nachtlauf")

log.info("Nachtlauf startet")
for test in ["login", "suche"]:
    log.debug("Starte %s", test)
    log.info("%s fertig", test)
log.warning("1 Test langsam")
```

```python falsch
import logging

logging.basicConfig(level=logging.WARNING, format="%(levelname)s | %(message)s")
log = logging.getLogger("nachtlauf")

log.info("Nachtlauf startet")
for test in ["login", "suche"]:
    log.debug("Starte %s", test)
    log.info("%s fertig", test)
log.warning("1 Test langsam")
```

```python falsch
import logging

logging.basicConfig(level=logging.INFO, format="%(levelname)s %(message)s")
log = logging.getLogger("nachtlauf")

log.info("Nachtlauf startet")
for test in ["login", "suche"]:
    log.debug("Starte %s", test)
    log.info("%s fertig", test)
log.warning("1 Test langsam")
```

```markdown merksatz
Die Stufe stellst du an einer einzigen Stelle ein. Die Meldungen im Code bleiben, wie sie sind.
```

## Antworten protokollieren {id=antworten-protokollieren typ=schreiben}

Ein Monitoring-Skript prüft API-Antworten. Statt nur `True` und `False` soll es ins Log schreiben, was es gesehen hat.

**Aufgabe:** Schreib `pruefe_antwort(antwort)`. Die Antwort ist ein Dictionary mit `status` und `dauer` in Millisekunden.

- Ist der Status nicht 200: `log.error("Antwort fehlerhaft: HTTP %s", ...)`, Rückgabe `False`.
- Sonst, bei einer Dauer über 1000: `log.warning("Antwort langsam: %s ms", ...)`, Rückgabe `True`.
- Sonst: `log.info("Antwort ok: %s ms", ...)`, Rückgabe `True`.

Das Skript darunter soll ausgeben:

```text
INFO Antwort ok: 850 ms
WARNING Antwort langsam: 2300 ms
ERROR Antwort fehlerhaft: HTTP 500
[True, True, False]
```

```python start-einstieg
import logging

logging.basicConfig(level=logging.INFO, format="%(levelname)s %(message)s")
log = logging.getLogger("monitor")

def pruefe_antwort(antwort):
    if antwort["status"] != 200:
        log.___("Antwort fehlerhaft: HTTP %s", antwort["status"])
        return False
    if antwort["dauer"] > 1000:
        log.warning("Antwort langsam: %s ms", ___)
    else:
        log.info("Antwort ok: %s ms", antwort["dauer"])
    return True

antworten = [{"status": 200, "dauer": 850}, {"status": 200, "dauer": 2300}, {"status": 500, "dauer": 120}]
ergebnisse = [pruefe_antwort(a) for a in antworten]
print(ergebnisse)
```

```python start
import logging

logging.basicConfig(level=logging.INFO, format="%(levelname)s %(message)s")
log = logging.getLogger("monitor")

# Funktion pruefe_antwort(antwort)

antworten = [{"status": 200, "dauer": 850}, {"status": 200, "dauer": 2300}, {"status": 500, "dauer": 120}]
ergebnisse = [pruefe_antwort(a) for a in antworten]
print(ergebnisse)
```

```python start-sicher
import logging

logging.basicConfig(level=logging.INFO, format="%(levelname)s %(message)s")
log = logging.getLogger("monitor")

antworten = [{"status": 200, "dauer": 850}, {"status": 200, "dauer": 2300}, {"status": 500, "dauer": 120}]
# Dein Code
```

```text tipp
Erst den Status prüfen und bei einem Fehler sofort mit `return False` aufhören. Danach bleibt nur noch die Frage: langsam oder ok?
```

```text tipp
Der Wert für `%s` kommt als zweites Argument: `log.warning("Antwort langsam: %s ms", antwort["dauer"])`.
```

```python check
zeilen = [z.strip() for z in ausgabe.splitlines() if z.strip()]
pruefe(zeilen == ["INFO Antwort ok: 850 ms", "WARNING Antwort langsam: 2300 ms", "ERROR Antwort fehlerhaft: HTTP 500", "[True, True, False]"], f"Die Ausgabe passt noch nicht: {zeilen}")
grenze = [z.strip() for z in nochmal(antworten=[{"status": 200, "dauer": 1000}, {"status": 404, "dauer": 5000}]).ausgabe.splitlines() if z.strip()]
pruefe(grenze == ["INFO Antwort ok: 1000 ms", "ERROR Antwort fehlerhaft: HTTP 404", "[True, False]"], f"Genau 1000 ms gilt noch als ok, und ein Fehlerstatus wird nur als Fehler gemeldet. Ausgabe: {grenze}")
import logging
gesammelt = []
class Sammler(logging.Handler):
    def emit(self, record):
        gesammelt.append((record.levelname, record.getMessage()))
logging.getLogger("monitor").addHandler(Sammler())
pruefe_antwort({"status": 200, "dauer": 1500})
pruefe(gesammelt == [("WARNING", "Antwort langsam: 1500 ms")], "Die Meldungen sollen über den Logger log gehen, etwa mit log.warning(...), nicht über print.")
```

```python loesung
import logging

logging.basicConfig(level=logging.INFO, format="%(levelname)s %(message)s")
log = logging.getLogger("monitor")

def pruefe_antwort(antwort):
    if antwort["status"] != 200:
        log.error("Antwort fehlerhaft: HTTP %s", antwort["status"])
        return False
    if antwort["dauer"] > 1000:
        log.warning("Antwort langsam: %s ms", antwort["dauer"])
    else:
        log.info("Antwort ok: %s ms", antwort["dauer"])
    return True

antworten = [{"status": 200, "dauer": 850}, {"status": 200, "dauer": 2300}, {"status": 500, "dauer": 120}]
ergebnisse = [pruefe_antwort(a) for a in antworten]
print(ergebnisse)
```

```python falsch
import logging

logging.basicConfig(level=logging.INFO, format="%(levelname)s %(message)s")
log = logging.getLogger("monitor")

def pruefe_antwort(antwort):
    if antwort["status"] != 200:
        print("ERROR Antwort fehlerhaft: HTTP", antwort["status"])
        return False
    if antwort["dauer"] > 1000:
        print("WARNING Antwort langsam:", antwort["dauer"], "ms")
    else:
        print("INFO Antwort ok:", antwort["dauer"], "ms")
    return True

antworten = [{"status": 200, "dauer": 850}, {"status": 200, "dauer": 2300}, {"status": 500, "dauer": 120}]
ergebnisse = [pruefe_antwort(a) for a in antworten]
print(ergebnisse)
```

```python falsch
import logging

logging.basicConfig(level=logging.INFO, format="%(levelname)s %(message)s")
log = logging.getLogger("monitor")

def pruefe_antwort(antwort):
    if antwort["status"] != 200:
        log.error("Antwort fehlerhaft: HTTP %s", antwort["status"])
        return False
    if antwort["dauer"] >= 1000:
        log.warning("Antwort langsam: %s ms", antwort["dauer"])
    else:
        log.info("Antwort ok: %s ms", antwort["dauer"])
    return True

antworten = [{"status": 200, "dauer": 850}, {"status": 200, "dauer": 2300}, {"status": 500, "dauer": 120}]
ergebnisse = [pruefe_antwort(a) for a in antworten]
print(ergebnisse)
```

```python falsch
import logging

logging.basicConfig(level=logging.INFO, format="%(levelname)s %(message)s")
log = logging.getLogger("monitor")

def pruefe_antwort(antwort):
    if antwort["dauer"] > 1000:
        log.warning("Antwort langsam: %s ms", antwort["dauer"])
    if antwort["status"] != 200:
        log.error("Antwort fehlerhaft: HTTP %s", antwort["status"])
        return False
    log.info("Antwort ok: %s ms", antwort["dauer"])
    return True

antworten = [{"status": 200, "dauer": 850}, {"status": 200, "dauer": 2300}, {"status": 500, "dauer": 120}]
ergebnisse = [pruefe_antwort(a) for a in antworten]
print(ergebnisse)
```

```python richtig
import logging

logging.basicConfig(level=logging.INFO, format="%(levelname)s %(message)s")
log = logging.getLogger("monitor")

def pruefe_antwort(antwort):
    status = antwort["status"]
    dauer = antwort["dauer"]
    if status == 200 and dauer <= 1000:
        log.info("Antwort ok: %s ms", dauer)
    elif status == 200:
        log.warning("Antwort langsam: %s ms", dauer)
    else:
        log.error("Antwort fehlerhaft: HTTP %s", status)
    return status == 200

antworten = [{"status": 200, "dauer": 850}, {"status": 200, "dauer": 2300}, {"status": 500, "dauer": 120}]
ergebnisse = [pruefe_antwort(a) for a in antworten]
print(ergebnisse)
```

```markdown merksatz
Jede Meldung bekommt die Stufe, die zu ihr passt. Dann zeigt ein Blick auf `WARNING` und `ERROR`, wo es hakt.
```

## Herausforderung: Weiterlaufen und protokollieren {id=herausforderung-weiterlaufen typ=schreiben niveau=sicher}

Ein Lader bekommt viele JSON-Einträge. Ein kaputter Eintrag soll nicht den ganzen Lauf abbrechen, aber auch nicht still verschwinden.

**Aufgabe:** Schreib `lade_alle(texte)`. Sie wandelt jeden Text mit `json.loads` um und gibt die Liste der gelungenen Ergebnisse zurück.

- Scheitert ein Eintrag, schreibt sie `log.error("Eintrag %s ist kein JSON: %s", nummer, fehler.msg)` und macht mit dem nächsten weiter. `nummer` zählt ab 1, `fehler.msg` ist die kurze Meldung des `json.JSONDecodeError`.
- Am Ende schreibt sie `log.info("%s von %s Einträgen geladen", ...)`.
- Ist kein einziger Eintrag gelungen, löst sie danach `ValueError("Keine gültigen Einträge")` aus.

Für das Beispiel soll erscheinen:

```text
lader ERROR Eintrag 2 ist kein JSON: Expecting property name enclosed in double quotes
lader INFO 2 von 3 Einträgen geladen
[{'a': 1}, [1, 2]]
```

```python start
import json
import logging

logging.basicConfig(level=logging.INFO, format="%(name)s %(levelname)s %(message)s")
log = logging.getLogger("lader")

texte = ['{"a": 1}', '{kaputt', '[1, 2]']
# Dein Code
```

```text tipp
`try` steht in der Schleife um `json.loads`. Im `except json.JSONDecodeError as fehler:` protokollierst du und machst mit `continue` weiter.
```

```text tipp
Die Nummer zählst du selbst mit, in jeder Runde um 1, auch bei kaputten Einträgen.
```

```python check
zeilen = [z.strip() for z in ausgabe.splitlines() if z.strip()]
pruefe(zeilen == ["lader ERROR Eintrag 2 ist kein JSON: Expecting property name enclosed in double quotes", "lader INFO 2 von 3 Einträgen geladen", "[{'a': 1}, [1, 2]]"], f"Die Ausgabe passt noch nicht: {zeilen}")
fall = [z.strip() for z in nochmal(texte=["[", "2", "{}"]).ausgabe.splitlines() if z.strip()]
pruefe(fall == ["lader ERROR Eintrag 1 ist kein JSON: Expecting value", "lader INFO 2 von 3 Einträgen geladen", "[2, {}]"], f"Mit anderen Texten passt es nicht: {fall}")
try:
    lade_alle(["x", "y"])
    meldung = None
except ValueError as fehler:
    meldung = str(fehler)
pruefe(meldung == "Keine gültigen Einträge", f"Ohne gültigen Eintrag soll ValueError('Keine gültigen Einträge') kommen, nicht {meldung!r}.")
```

```python loesung
import json
import logging

logging.basicConfig(level=logging.INFO, format="%(name)s %(levelname)s %(message)s")
log = logging.getLogger("lader")

texte = ['{"a": 1}', '{kaputt', '[1, 2]']

def lade_alle(texte):
    ergebnisse = []
    nummer = 0
    for text in texte:
        nummer += 1
        try:
            ergebnisse.append(json.loads(text))
        except json.JSONDecodeError as fehler:
            log.error("Eintrag %s ist kein JSON: %s", nummer, fehler.msg)
            continue
    log.info("%s von %s Einträgen geladen", len(ergebnisse), len(texte))
    if not ergebnisse:
        raise ValueError("Keine gültigen Einträge")
    return ergebnisse

print(lade_alle(texte))
```

```python falsch
import json
import logging

logging.basicConfig(level=logging.INFO, format="%(name)s %(levelname)s %(message)s")
log = logging.getLogger("lader")

texte = ['{"a": 1}', '{kaputt', '[1, 2]']

def lade_alle(texte):
    ergebnisse = []
    nummer = 0
    for text in texte:
        try:
            ergebnisse.append(json.loads(text))
        except json.JSONDecodeError as fehler:
            log.error("Eintrag %s ist kein JSON: %s", nummer, fehler.msg)
            continue
        nummer += 1
    log.info("%s von %s Einträgen geladen", len(ergebnisse), len(texte))
    if not ergebnisse:
        raise ValueError("Keine gültigen Einträge")
    return ergebnisse

print(lade_alle(texte))
```

```python falsch
import json
import logging

logging.basicConfig(level=logging.INFO, format="%(name)s %(levelname)s %(message)s")
log = logging.getLogger("lader")

texte = ['{"a": 1}', '{kaputt', '[1, 2]']

def lade_alle(texte):
    ergebnisse = []
    nummer = 0
    for text in texte:
        nummer += 1
        try:
            ergebnisse.append(json.loads(text))
        except json.JSONDecodeError as fehler:
            log.error("Eintrag %s ist kein JSON: %s", nummer, fehler)
            continue
    log.info("%s von %s Einträgen geladen", len(ergebnisse), len(texte))
    if not ergebnisse:
        raise ValueError("Keine gültigen Einträge")
    return ergebnisse

print(lade_alle(texte))
```

```python falsch
import json
import logging

logging.basicConfig(level=logging.INFO, format="%(name)s %(levelname)s %(message)s")
log = logging.getLogger("lader")

texte = ['{"a": 1}', '{kaputt', '[1, 2]']

def lade_alle(texte):
    ergebnisse = []
    nummer = 0
    for text in texte:
        nummer += 1
        try:
            ergebnisse.append(json.loads(text))
        except json.JSONDecodeError as fehler:
            log.error("Eintrag %s ist kein JSON: %s", nummer, fehler.msg)
            continue
    log.info("%s von %s Einträgen geladen", len(ergebnisse), len(texte))
    return ergebnisse

print(lade_alle(texte))
```

```python richtig
import json
import logging

logging.basicConfig(level=logging.INFO, format="%(name)s %(levelname)s %(message)s")
log = logging.getLogger("lader")

texte = ['{"a": 1}', '{kaputt', '[1, 2]']

def lade_alle(texte):
    ergebnisse = []
    for nummer in range(1, len(texte) + 1):
        try:
            daten = json.loads(texte[nummer - 1])
        except json.JSONDecodeError as fehler:
            log.error("Eintrag %s ist kein JSON: %s", nummer, fehler.msg)
        else:
            ergebnisse.append(daten)
    log.info("%s von %s Einträgen geladen", len(ergebnisse), len(texte))
    if len(ergebnisse) == 0:
        raise ValueError("Keine gültigen Einträge")
    return ergebnisse

print(lade_alle(texte))
```

```markdown merksatz
Ein Fehler, den du abfängst, gehört ins Log. Sonst merkt niemand, dass etwas fehlt, und das Debugging beginnt beim nächsten Mal von vorn.
```

## Wofür in Robot Framework? {id=wofuer-in-robot-framework typ=robot}

Robot Framework fängt alles ein, was eine Python-Library über `logging` schreibt, und zeigt es in `log.html` beim passenden Keyword:

```python
# auswertung.py
import logging

def pruefe_antwortzeit(ms):
    ms = int(ms)
    logging.info("Antwortzeit: %s ms", ms)
    if ms > 1000:
        logging.warning("Antwort langsam: %s ms", ms)
```

```robot
*** Settings ***
Library    auswertung.py

*** Test Cases ***
Antwortzeit protokollieren
    Pruefe Antwortzeit    2300
```

`INFO`-Meldungen stehen unter dem Keyword im Log. `WARNING` erscheint zusätzlich oben im Log als Warnung, damit sie niemand übersieht. `DEBUG`-Meldungen zeigt Robot Framework erst mit `robot --loglevel DEBUG`. Das ist dasselbe Prinzip wie `level` in `basicConfig`: Die Meldungen bleiben im Code, und du entscheidest beim Start, wie viel du sehen willst.

## Wiederholung {typ=karten}

```python karte
x = [1, 2]
print(f"{x=}", f"{len(x)=}")
```

```python karte
import logging
logging.basicConfig(level=logging.INFO, format="%(levelname)s %(message)s")
logging.getLogger("k").info("Wert: %s", 42)
```

```python karte
import logging
logging.basicConfig(level=logging.ERROR, format="%(message)s")
log = logging.getLogger("k")
log.warning("leise")
log.error("laut")
```

## Einstufung: Stufen filtern {id=einstufung-stufen-filtern typ=vorhersage zweck=einstufung}

Was gibt der Code aus?

```python code
import logging

logging.basicConfig(level=logging.INFO, format="%(levelname)s %(message)s")
log = logging.getLogger("x")
for n in [1, 2, 3]:
    if n == 2:
        log.debug("zwei")
    else:
        log.info("Zahl %s", n)
```

```text denkfehler
INFO Zahl 1
DEBUG zwei
INFO Zahl 3
---
`level=logging.INFO` blendet `DEBUG` aus.
```

```text denkfehler
INFO Zahl 1
INFO Zahl 2
INFO Zahl 3
---
Bei `n == 2` läuft der `if`-Zweig mit `log.debug`, nicht `log.info`.
```

## Einstufung: Debug einschalten {id=einstufung-debug-einschalten typ=luecke zweck=einstufung}

**Aufgabe:** Für die Fehlersuche sollen auch die Debug-Meldungen erscheinen. Ersetze die Lücke durch die passende Stufe.

```python start
import logging

logging.basicConfig(level=logging.___, format="%(levelname)s %(message)s")
log = logging.getLogger("lauf")
log.debug("Details")
log.info("Start")
```

```python check
zeilen = [z.strip() for z in ausgabe.splitlines() if z.strip()]
pruefe(zeilen == ["DEBUG Details", "INFO Start"], f"Beide Meldungen sollen erscheinen, nicht {zeilen}.")
```

```python loesung
import logging

logging.basicConfig(level=logging.DEBUG, format="%(levelname)s %(message)s")
log = logging.getLogger("lauf")
log.debug("Details")
log.info("Start")
```

```python falsch
import logging

logging.basicConfig(level=logging.INFO, format="%(levelname)s %(message)s")
log = logging.getLogger("lauf")
log.debug("Details")
log.info("Start")
```

```python falsch
import logging

logging.basicConfig(level=logging.WARNING, format="%(levelname)s %(message)s")
log = logging.getLogger("lauf")
log.debug("Details")
log.info("Start")
```
