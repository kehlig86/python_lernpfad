---
titel: "Mini-Projekt: Fremdes Skript debuggen und einrichten"
art: projekt
dauer_min: 30
version: 1
fuehrt_ein: []
ziele:
  - Ein fremdes Prüfskript über seine Log-Ausgabe verstehen und vorhersagen
  - Einen Absturz anhand des Tracebacks finden und beheben
  - Das Skript für die Pipeline erweitern, mit Exit-Code, Versionsprüfung und pip freeze
---

## Ein Skript vom Kollegen {id=skript-vom-kollegen typ=info niveau=einstieg}

Ein Kollege hat ein Skript geschrieben, das vor jedem Testlauf prüft, ob alles bereit ist. Er ist im Urlaub, das Skript hat einen Fehler, und die Pipeline braucht es morgen. Du gehst so vor:

1. **Ausführen und die Log-Zeilen lesen.** Sie erzählen, was das Skript tut.
2. **Bei einem Absturz den Traceback von unten lesen.** Letzte Zeile, dann die Zeile im eigenen Code.
3. **Klein ändern und erneut ausführen.**

Dieses Skript verbindet alles aus diesem Block: Logging, venv-Prüfung und Paketversionen.

## Das Skript lesen {id=das-skript-lesen typ=info}

Das Skript hat drei Funktionen und einen Startteil.

```python
"""vorabcheck: prüft vor dem Testlauf Umgebung, Pakete und den letzten Lauf."""
import json
import logging
import sys

logging.basicConfig(level=logging.INFO, format="%(levelname)s %(message)s")
log = logging.getLogger("vorabcheck")

ANFORDERUNGEN = {"robotframework": "7.5", "robotframework-browser": "21.0"}


def als_zahlen(version):
    ergebnis = []
    for teil in version.split("."):
        ergebnis.append(int(teil))
    return ergebnis


def pruefe_pakete(installiert):
    """Zählt fehlende oder zu alte Pakete und protokolliert jedes."""
    probleme = 0
    for name in sorted(ANFORDERUNGEN):
        mindestens = ANFORDERUNGEN[name]
        if name not in installiert:
            log.error("%s fehlt", name)
            probleme += 1
        elif als_zahlen(installiert[name]) < als_zahlen(mindestens):
            log.warning("%s %s ist älter als %s", name, installiert[name], mindestens)
            probleme += 1
        else:
            log.debug("%s ok", name)
    return probleme


def letzte_fehlschlaege(text):
    """Namen der fehlgeschlagenen Tests aus dem JSON des letzten Laufs."""
    lauf = json.loads(text)
    rote = []
    for t in lauf["tests"]:
        if t["status"] == "FAIL":
            rote.append(t["name"])
    return rote


if __name__ == "__main__":
    if sys.prefix == sys.base_prefix:
        log.warning("keine virtuelle Umgebung aktiv")
    installiert = {"robotframework": "7.5.1", "robotframework-browser": "20.6.0"}
    probleme = pruefe_pakete(installiert)
    letzter_lauf = '{"tests": [{"name": "login", "status": "PASS"}, {"name": "suche", "status": "FAIL"}]}'
    log.info("Zuletzt fehlgeschlagen: %s", letzte_fehlschlaege(letzter_lauf))
    print("Probleme:", probleme)
```

- Ganz oben richtet `basicConfig` das Logging ein: ab `INFO`, Format `STUFE Text`.
- `pruefe_pakete` vergleicht die installierten Versionen mit `ANFORDERUNGEN`, als Zahlen. Jedes Problem kommt ins Log und wird gezählt.
- `letzte_fehlschlaege` liest das JSON des letzten Laufs.
- Der **Startteil** warnt ohne venv, prüft die Pakete und meldet die Fehlschläge vom letzten Mal.

```markdown hintergrund
In der Werkbank läuft keine venv, darum erscheint die Warnung dazu hier immer. In der Pipeline sollte sie nie erscheinen.

`log.debug("%s ok", name)` ist bei `level=logging.INFO` unsichtbar. Für die Fehlersuche stellst du `logging.DEBUG` ein und siehst auch die Pakete, die passen.

Die Log-Meldungen gehen nach stderr, `print` nach stdout. Im Terminal stehen beide untereinander. Eine Pipeline kann sie aber getrennt auffangen.
```

## Was gibt das Skript aus? {id=was-gibt-das-skript-aus typ=vorhersage}

Tippe die komplette Ausgabe des Startteils in der Werkbank ein, Log-Zeilen und `print`.

```python code
"""vorabcheck: prüft vor dem Testlauf Umgebung, Pakete und den letzten Lauf."""
import json
import logging
import sys

logging.basicConfig(level=logging.INFO, format="%(levelname)s %(message)s")
log = logging.getLogger("vorabcheck")

ANFORDERUNGEN = {"robotframework": "7.5", "robotframework-browser": "21.0"}


def als_zahlen(version):
    ergebnis = []
    for teil in version.split("."):
        ergebnis.append(int(teil))
    return ergebnis


def pruefe_pakete(installiert):
    """Zählt fehlende oder zu alte Pakete und protokolliert jedes."""
    probleme = 0
    for name in sorted(ANFORDERUNGEN):
        mindestens = ANFORDERUNGEN[name]
        if name not in installiert:
            log.error("%s fehlt", name)
            probleme += 1
        elif als_zahlen(installiert[name]) < als_zahlen(mindestens):
            log.warning("%s %s ist älter als %s", name, installiert[name], mindestens)
            probleme += 1
        else:
            log.debug("%s ok", name)
    return probleme


def letzte_fehlschlaege(text):
    """Namen der fehlgeschlagenen Tests aus dem JSON des letzten Laufs."""
    lauf = json.loads(text)
    rote = []
    for t in lauf["tests"]:
        if t["status"] == "FAIL":
            rote.append(t["name"])
    return rote


if __name__ == "__main__":
    if sys.prefix == sys.base_prefix:
        log.warning("keine virtuelle Umgebung aktiv")
    installiert = {"robotframework": "7.5.1", "robotframework-browser": "20.6.0"}
    probleme = pruefe_pakete(installiert)
    letzter_lauf = '{"tests": [{"name": "login", "status": "PASS"}, {"name": "suche", "status": "FAIL"}]}'
    log.info("Zuletzt fehlgeschlagen: %s", letzte_fehlschlaege(letzter_lauf))
    print("Probleme:", probleme)
```

```text denkfehler
WARNING keine virtuelle Umgebung aktiv
DEBUG robotframework ok
WARNING robotframework-browser 20.6.0 ist älter als 21.0
INFO Zuletzt fehlgeschlagen: ['suche']
Probleme: 1
---
Das Logging ist ab `INFO` eingestellt. Die `DEBUG`-Meldung für `robotframework` erscheint nicht.
```

```text denkfehler
WARNING robotframework-browser 20.6.0 ist älter als 21.0
INFO Zuletzt fehlgeschlagen: ['suche']
Probleme: 1
---
In der Werkbank sind `sys.prefix` und `sys.base_prefix` gleich. Die Warnung zur venv kommt zuerst.
```

```markdown erklaerung
Erst die venv-Warnung, dann die Pakete in sortierter Reihenfolge: `robotframework` passt (nur `DEBUG`, unsichtbar), die Browser-Library ist zu alt. Danach der letzte Lauf und die Zahl der Probleme.
```

## Versionen als Zahlen {id=versionen-als-zahlen typ=vorhersage niveau=einstieg}

Was gibt dieser Ausschnitt aus?

```python code
def als_zahlen(version):
    ergebnis = []
    for teil in version.split("."):
        ergebnis.append(int(teil))
    return ergebnis

print(als_zahlen("20.6.0") < als_zahlen("21.0"))
print(als_zahlen("7.5.1") < als_zahlen("7.5"))
```

```text denkfehler
True
True
---
`[7, 5, 1]` und `[7, 5]` stimmen in den ersten zwei Zahlen überein. Die längere Liste gilt dann als größer, also ist 7.5.1 nicht älter als 7.5.
```

```text denkfehler
False
False
---
20 ist kleiner als 21. Damit ist `[20, 6, 0]` kleiner als `[21, 0]`, egal was danach kommt.
```

```markdown erklaerung
20.6.0 ist älter als 21.0. 7.5.1 ist neuer als 7.5, weil die Liste bei gleichem Anfang länger ist.
```

## Fehler finden: Absturz beim letzten Lauf {id=fehler-finden-absturz typ=bug}

In der Fassung aus dem Repository stürzt das Skript ab, bevor es die Fehlschläge melden kann.

**Aufgabe:** Führe den Code aus und lies den Traceback von unten: Welche Fehlerart, welcher Text, welche Zeile? Repariere `letzte_fehlschlaege`.

```python start
"""vorabcheck: prüft vor dem Testlauf Umgebung, Pakete und den letzten Lauf."""
import json
import logging
import sys

logging.basicConfig(level=logging.INFO, format="%(levelname)s %(message)s")
log = logging.getLogger("vorabcheck")

ANFORDERUNGEN = {"robotframework": "7.5", "robotframework-browser": "21.0"}


def als_zahlen(version):
    ergebnis = []
    for teil in version.split("."):
        ergebnis.append(int(teil))
    return ergebnis


def pruefe_pakete(installiert):
    """Zählt fehlende oder zu alte Pakete und protokolliert jedes."""
    probleme = 0
    for name in sorted(ANFORDERUNGEN):
        mindestens = ANFORDERUNGEN[name]
        if name not in installiert:
            log.error("%s fehlt", name)
            probleme += 1
        elif als_zahlen(installiert[name]) < als_zahlen(mindestens):
            log.warning("%s %s ist älter als %s", name, installiert[name], mindestens)
            probleme += 1
        else:
            log.debug("%s ok", name)
    return probleme


def letzte_fehlschlaege(text):
    """Namen der fehlgeschlagenen Tests aus dem JSON des letzten Laufs."""
    lauf = json.load(text)
    rote = []
    for t in lauf["tests"]:
        if t["status"] == "FAIL":
            rote.append(t["name"])
    return rote


if __name__ == "__main__":
    if sys.prefix == sys.base_prefix:
        log.warning("keine virtuelle Umgebung aktiv")
    installiert = {"robotframework": "7.5.1", "robotframework-browser": "20.6.0"}
    probleme = pruefe_pakete(installiert)
    letzter_lauf = '{"tests": [{"name": "login", "status": "PASS"}, {"name": "suche", "status": "FAIL"}]}'
    log.info("Zuletzt fehlgeschlagen: %s", letzte_fehlschlaege(letzter_lauf))
    print("Probleme:", probleme)
```

```text tipp
Die letzte Zeile lautet sinngemäß: `'str' object has no attribute 'read'`. Irgendetwas will aus dem Text lesen wie aus einer Datei.
```

```text tipp
`json.load` liest aus einer geöffneten Datei, `json.loads` aus einem Text. Hier kommt ein Text an.
```

```python check
zeilen = zeilen_von(ausgabe)
pruefe(zeilen == ['WARNING keine virtuelle Umgebung aktiv', 'WARNING robotframework-browser 20.6.0 ist älter als 21.0', "INFO Zuletzt fehlgeschlagen: ['suche']", 'Probleme: 1'], f"Die Ausgabe passt noch nicht: {zeilen}")
pruefe(letzte_fehlschlaege('{"tests": []}') == [], "Ohne Tests soll eine leere Liste herauskommen.")
pruefe(letzte_fehlschlaege('{"tests": [{"name": "a", "status": "FAIL"}]}') == ["a"], "Fehlgeschlagene Tests sollen mit Namen erscheinen.")
```

```python loesung
"""vorabcheck: prüft vor dem Testlauf Umgebung, Pakete und den letzten Lauf."""
import json
import logging
import sys

logging.basicConfig(level=logging.INFO, format="%(levelname)s %(message)s")
log = logging.getLogger("vorabcheck")

ANFORDERUNGEN = {"robotframework": "7.5", "robotframework-browser": "21.0"}


def als_zahlen(version):
    ergebnis = []
    for teil in version.split("."):
        ergebnis.append(int(teil))
    return ergebnis


def pruefe_pakete(installiert):
    """Zählt fehlende oder zu alte Pakete und protokolliert jedes."""
    probleme = 0
    for name in sorted(ANFORDERUNGEN):
        mindestens = ANFORDERUNGEN[name]
        if name not in installiert:
            log.error("%s fehlt", name)
            probleme += 1
        elif als_zahlen(installiert[name]) < als_zahlen(mindestens):
            log.warning("%s %s ist älter als %s", name, installiert[name], mindestens)
            probleme += 1
        else:
            log.debug("%s ok", name)
    return probleme


def letzte_fehlschlaege(text):
    """Namen der fehlgeschlagenen Tests aus dem JSON des letzten Laufs."""
    lauf = json.loads(text)
    rote = []
    for t in lauf["tests"]:
        if t["status"] == "FAIL":
            rote.append(t["name"])
    return rote


if __name__ == "__main__":
    if sys.prefix == sys.base_prefix:
        log.warning("keine virtuelle Umgebung aktiv")
    installiert = {"robotframework": "7.5.1", "robotframework-browser": "20.6.0"}
    probleme = pruefe_pakete(installiert)
    letzter_lauf = '{"tests": [{"name": "login", "status": "PASS"}, {"name": "suche", "status": "FAIL"}]}'
    log.info("Zuletzt fehlgeschlagen: %s", letzte_fehlschlaege(letzter_lauf))
    print("Probleme:", probleme)
```

```python falsch
"""vorabcheck: prüft vor dem Testlauf Umgebung, Pakete und den letzten Lauf."""
import json
import logging
import sys

logging.basicConfig(level=logging.INFO, format="%(levelname)s %(message)s")
log = logging.getLogger("vorabcheck")

ANFORDERUNGEN = {"robotframework": "7.5", "robotframework-browser": "21.0"}


def als_zahlen(version):
    ergebnis = []
    for teil in version.split("."):
        ergebnis.append(int(teil))
    return ergebnis


def pruefe_pakete(installiert):
    """Zählt fehlende oder zu alte Pakete und protokolliert jedes."""
    probleme = 0
    for name in sorted(ANFORDERUNGEN):
        mindestens = ANFORDERUNGEN[name]
        if name not in installiert:
            log.error("%s fehlt", name)
            probleme += 1
        elif als_zahlen(installiert[name]) < als_zahlen(mindestens):
            log.warning("%s %s ist älter als %s", name, installiert[name], mindestens)
            probleme += 1
        else:
            log.debug("%s ok", name)
    return probleme


def letzte_fehlschlaege(text):
    """Namen der fehlgeschlagenen Tests aus dem JSON des letzten Laufs."""
    lauf = json.dumps(text)
    rote = []
    for t in lauf["tests"]:
        if t["status"] == "FAIL":
            rote.append(t["name"])
    return rote


if __name__ == "__main__":
    if sys.prefix == sys.base_prefix:
        log.warning("keine virtuelle Umgebung aktiv")
    installiert = {"robotframework": "7.5.1", "robotframework-browser": "20.6.0"}
    probleme = pruefe_pakete(installiert)
    letzter_lauf = '{"tests": [{"name": "login", "status": "PASS"}, {"name": "suche", "status": "FAIL"}]}'
    log.info("Zuletzt fehlgeschlagen: %s", letzte_fehlschlaege(letzter_lauf))
    print("Probleme:", probleme)
```

```python falsch
"""vorabcheck: prüft vor dem Testlauf Umgebung, Pakete und den letzten Lauf."""
import json
import logging
import sys

logging.basicConfig(level=logging.INFO, format="%(levelname)s %(message)s")
log = logging.getLogger("vorabcheck")

ANFORDERUNGEN = {"robotframework": "7.5", "robotframework-browser": "21.0"}


def als_zahlen(version):
    ergebnis = []
    for teil in version.split("."):
        ergebnis.append(int(teil))
    return ergebnis


def pruefe_pakete(installiert):
    """Zählt fehlende oder zu alte Pakete und protokolliert jedes."""
    probleme = 0
    for name in sorted(ANFORDERUNGEN):
        mindestens = ANFORDERUNGEN[name]
        if name not in installiert:
            log.error("%s fehlt", name)
            probleme += 1
        elif als_zahlen(installiert[name]) < als_zahlen(mindestens):
            log.warning("%s %s ist älter als %s", name, installiert[name], mindestens)
            probleme += 1
        else:
            log.debug("%s ok", name)
    return probleme


def letzte_fehlschlaege(text):
    """Namen der fehlgeschlagenen Tests aus dem JSON des letzten Laufs."""
    lauf = json.loads(text)
    rote = []
    for t in json.loads(text)["tests"]:
        rote.append(t["name"])
    return rote


if __name__ == "__main__":
    if sys.prefix == sys.base_prefix:
        log.warning("keine virtuelle Umgebung aktiv")
    installiert = {"robotframework": "7.5.1", "robotframework-browser": "20.6.0"}
    probleme = pruefe_pakete(installiert)
    letzter_lauf = '{"tests": [{"name": "login", "status": "PASS"}, {"name": "suche", "status": "FAIL"}]}'
    log.info("Zuletzt fehlgeschlagen: %s", letzte_fehlschlaege(letzter_lauf))
    print("Probleme:", probleme)
```

```markdown merksatz
Der Traceback sagt fast immer genau, was los ist: Fehlerart und Text in der letzten Zeile, die Stelle darüber. Erst lesen, dann ändern.
```

## Die Pipeline stoppen {id=die-pipeline-stoppen typ=aendern}

Die Pipeline startet den nächsten Schritt nur, wenn ein Skript mit dem **Exit-Code** 0 endet. Bisher endet der Vorabcheck immer mit 0, auch bei Problemen.

**Aufgabe:** Ergänze am Ende des Startteils: Gibt es Probleme, schreibt das Skript `log.error("Vorabcheck fehlgeschlagen")` und beendet sich mit `sys.exit(1)`. Ohne Probleme läuft es normal zu Ende.

```python start
"""vorabcheck: prüft vor dem Testlauf Umgebung, Pakete und den letzten Lauf."""
import json
import logging
import sys

logging.basicConfig(level=logging.INFO, format="%(levelname)s %(message)s")
log = logging.getLogger("vorabcheck")

ANFORDERUNGEN = {"robotframework": "7.5", "robotframework-browser": "21.0"}


def als_zahlen(version):
    ergebnis = []
    for teil in version.split("."):
        ergebnis.append(int(teil))
    return ergebnis


def pruefe_pakete(installiert):
    """Zählt fehlende oder zu alte Pakete und protokolliert jedes."""
    probleme = 0
    for name in sorted(ANFORDERUNGEN):
        mindestens = ANFORDERUNGEN[name]
        if name not in installiert:
            log.error("%s fehlt", name)
            probleme += 1
        elif als_zahlen(installiert[name]) < als_zahlen(mindestens):
            log.warning("%s %s ist älter als %s", name, installiert[name], mindestens)
            probleme += 1
        else:
            log.debug("%s ok", name)
    return probleme


def letzte_fehlschlaege(text):
    """Namen der fehlgeschlagenen Tests aus dem JSON des letzten Laufs."""
    lauf = json.loads(text)
    rote = []
    for t in lauf["tests"]:
        if t["status"] == "FAIL":
            rote.append(t["name"])
    return rote


if __name__ == "__main__":
    if sys.prefix == sys.base_prefix:
        log.warning("keine virtuelle Umgebung aktiv")
    installiert = {"robotframework": "7.5.1", "robotframework-browser": "20.6.0"}
    probleme = pruefe_pakete(installiert)
    letzter_lauf = '{"tests": [{"name": "login", "status": "PASS"}, {"name": "suche", "status": "FAIL"}]}'
    log.info("Zuletzt fehlgeschlagen: %s", letzte_fehlschlaege(letzter_lauf))
    print("Probleme:", probleme)
```

```text tipp
`sys.exit(1)` beendet das Programm sofort mit dem Exit-Code 1. In der Werkbank siehst du davon nur, dass danach nichts mehr kommt.
```

```text tipp
Die neuen Zeilen gehören nach `print("Probleme:", probleme)`, eingerückt im Startteil: `if probleme:` und darunter die beiden Befehle.
```

```python check
zeilen = zeilen_von(ausgabe)
pruefe(zeilen == ['WARNING keine virtuelle Umgebung aktiv', 'WARNING robotframework-browser 20.6.0 ist älter als 21.0', "INFO Zuletzt fehlgeschlagen: ['suche']", 'Probleme: 1', 'ERROR Vorabcheck fehlgeschlagen'], f"Die Ausgabe passt noch nicht: {zeilen}")
try:
    nochmal()
    exit_code = 0
except SystemExit as ende:
    exit_code = ende.code
pruefe(exit_code == 1, f"Bei Problemen soll das Skript mit sys.exit(1) enden, nicht mit {exit_code!r}.")
try:
    gut = nochmal(ANFORDERUNGEN={"robotframework": "7.5"})
    exit_code = 0
except SystemExit as ende:
    exit_code = ende.code
pruefe(exit_code == 0, "Ohne Probleme soll das Skript normal zu Ende laufen.")
pruefe("Vorabcheck fehlgeschlagen" not in gut.ausgabe, "Ohne Probleme soll keine Fehlermeldung erscheinen.")
```

```python loesung
"""vorabcheck: prüft vor dem Testlauf Umgebung, Pakete und den letzten Lauf."""
import json
import logging
import sys

logging.basicConfig(level=logging.INFO, format="%(levelname)s %(message)s")
log = logging.getLogger("vorabcheck")

ANFORDERUNGEN = {"robotframework": "7.5", "robotframework-browser": "21.0"}


def als_zahlen(version):
    ergebnis = []
    for teil in version.split("."):
        ergebnis.append(int(teil))
    return ergebnis


def pruefe_pakete(installiert):
    """Zählt fehlende oder zu alte Pakete und protokolliert jedes."""
    probleme = 0
    for name in sorted(ANFORDERUNGEN):
        mindestens = ANFORDERUNGEN[name]
        if name not in installiert:
            log.error("%s fehlt", name)
            probleme += 1
        elif als_zahlen(installiert[name]) < als_zahlen(mindestens):
            log.warning("%s %s ist älter als %s", name, installiert[name], mindestens)
            probleme += 1
        else:
            log.debug("%s ok", name)
    return probleme


def letzte_fehlschlaege(text):
    """Namen der fehlgeschlagenen Tests aus dem JSON des letzten Laufs."""
    lauf = json.loads(text)
    rote = []
    for t in lauf["tests"]:
        if t["status"] == "FAIL":
            rote.append(t["name"])
    return rote


if __name__ == "__main__":
    if sys.prefix == sys.base_prefix:
        log.warning("keine virtuelle Umgebung aktiv")
    installiert = {"robotframework": "7.5.1", "robotframework-browser": "20.6.0"}
    probleme = pruefe_pakete(installiert)
    letzter_lauf = '{"tests": [{"name": "login", "status": "PASS"}, {"name": "suche", "status": "FAIL"}]}'
    log.info("Zuletzt fehlgeschlagen: %s", letzte_fehlschlaege(letzter_lauf))
    print("Probleme:", probleme)
    if probleme:
        log.error("Vorabcheck fehlgeschlagen")
        sys.exit(1)
```

```python falsch
"""vorabcheck: prüft vor dem Testlauf Umgebung, Pakete und den letzten Lauf."""
import json
import logging
import sys

logging.basicConfig(level=logging.INFO, format="%(levelname)s %(message)s")
log = logging.getLogger("vorabcheck")

ANFORDERUNGEN = {"robotframework": "7.5", "robotframework-browser": "21.0"}


def als_zahlen(version):
    ergebnis = []
    for teil in version.split("."):
        ergebnis.append(int(teil))
    return ergebnis


def pruefe_pakete(installiert):
    """Zählt fehlende oder zu alte Pakete und protokolliert jedes."""
    probleme = 0
    for name in sorted(ANFORDERUNGEN):
        mindestens = ANFORDERUNGEN[name]
        if name not in installiert:
            log.error("%s fehlt", name)
            probleme += 1
        elif als_zahlen(installiert[name]) < als_zahlen(mindestens):
            log.warning("%s %s ist älter als %s", name, installiert[name], mindestens)
            probleme += 1
        else:
            log.debug("%s ok", name)
    return probleme


def letzte_fehlschlaege(text):
    """Namen der fehlgeschlagenen Tests aus dem JSON des letzten Laufs."""
    lauf = json.loads(text)
    rote = []
    for t in lauf["tests"]:
        if t["status"] == "FAIL":
            rote.append(t["name"])
    return rote


if __name__ == "__main__":
    if sys.prefix == sys.base_prefix:
        log.warning("keine virtuelle Umgebung aktiv")
    installiert = {"robotframework": "7.5.1", "robotframework-browser": "20.6.0"}
    probleme = pruefe_pakete(installiert)
    letzter_lauf = '{"tests": [{"name": "login", "status": "PASS"}, {"name": "suche", "status": "FAIL"}]}'
    log.info("Zuletzt fehlgeschlagen: %s", letzte_fehlschlaege(letzter_lauf))
    print("Probleme:", probleme)
    if probleme:
        log.error("Vorabcheck fehlgeschlagen")
```

```python falsch
"""vorabcheck: prüft vor dem Testlauf Umgebung, Pakete und den letzten Lauf."""
import json
import logging
import sys

logging.basicConfig(level=logging.INFO, format="%(levelname)s %(message)s")
log = logging.getLogger("vorabcheck")

ANFORDERUNGEN = {"robotframework": "7.5", "robotframework-browser": "21.0"}


def als_zahlen(version):
    ergebnis = []
    for teil in version.split("."):
        ergebnis.append(int(teil))
    return ergebnis


def pruefe_pakete(installiert):
    """Zählt fehlende oder zu alte Pakete und protokolliert jedes."""
    probleme = 0
    for name in sorted(ANFORDERUNGEN):
        mindestens = ANFORDERUNGEN[name]
        if name not in installiert:
            log.error("%s fehlt", name)
            probleme += 1
        elif als_zahlen(installiert[name]) < als_zahlen(mindestens):
            log.warning("%s %s ist älter als %s", name, installiert[name], mindestens)
            probleme += 1
        else:
            log.debug("%s ok", name)
    return probleme


def letzte_fehlschlaege(text):
    """Namen der fehlgeschlagenen Tests aus dem JSON des letzten Laufs."""
    lauf = json.loads(text)
    rote = []
    for t in lauf["tests"]:
        if t["status"] == "FAIL":
            rote.append(t["name"])
    return rote


if __name__ == "__main__":
    if sys.prefix == sys.base_prefix:
        log.warning("keine virtuelle Umgebung aktiv")
    installiert = {"robotframework": "7.5.1", "robotframework-browser": "20.6.0"}
    probleme = pruefe_pakete(installiert)
    letzter_lauf = '{"tests": [{"name": "login", "status": "PASS"}, {"name": "suche", "status": "FAIL"}]}'
    log.info("Zuletzt fehlgeschlagen: %s", letzte_fehlschlaege(letzter_lauf))
    print("Probleme:", probleme)
    log.error("Vorabcheck fehlgeschlagen")
    sys.exit(1)
```

```markdown merksatz
Ein Prüfskript für Pipelines meldet Probleme nicht nur im Log, sondern auch mit einem Exit-Code ungleich 0. Erst der hält die Pipeline an.
```

## Python-Version prüfen {id=python-version-pruefen typ=schreiben}

Robot Framework 7 braucht ein aktuelles Python. Der Vorabcheck soll auch die Python-Version prüfen.

**Aufgabe:** Ergänze vor dem Startteil `pruefe_python(version, mindestens=(3, 10))`.

- `version` ist ein Tupel wie `(3, 12)`.
- Ist sie kleiner als `mindestens`, schreibt die Funktion `log.error("Python %s.%s zu alt, mindestens %s.%s", ...)` und gibt `False` zurück, sonst `log.info("Python %s.%s ok", ...)` und `True`.
- Ruf sie im Startteil direkt nach der venv-Prüfung mit `sys.version_info[:2]` auf.
- In der Werkbank sieht die Ausgabe dann so aus (die Version kann bei dir anders sein):

```text
WARNING keine virtuelle Umgebung aktiv
INFO Python 3.14 ok
WARNING robotframework-browser 20.6.0 ist älter als 21.0
INFO Zuletzt fehlgeschlagen: ['suche']
Probleme: 1
```

```python start-einstieg
"""vorabcheck: prüft vor dem Testlauf Umgebung, Pakete und den letzten Lauf."""
import json
import logging
import sys

logging.basicConfig(level=logging.INFO, format="%(levelname)s %(message)s")
log = logging.getLogger("vorabcheck")

ANFORDERUNGEN = {"robotframework": "7.5", "robotframework-browser": "21.0"}


def als_zahlen(version):
    ergebnis = []
    for teil in version.split("."):
        ergebnis.append(int(teil))
    return ergebnis


def pruefe_pakete(installiert):
    """Zählt fehlende oder zu alte Pakete und protokolliert jedes."""
    probleme = 0
    for name in sorted(ANFORDERUNGEN):
        mindestens = ANFORDERUNGEN[name]
        if name not in installiert:
            log.error("%s fehlt", name)
            probleme += 1
        elif als_zahlen(installiert[name]) < als_zahlen(mindestens):
            log.warning("%s %s ist älter als %s", name, installiert[name], mindestens)
            probleme += 1
        else:
            log.debug("%s ok", name)
    return probleme


def letzte_fehlschlaege(text):
    """Namen der fehlgeschlagenen Tests aus dem JSON des letzten Laufs."""
    lauf = json.loads(text)
    rote = []
    for t in lauf["tests"]:
        if t["status"] == "FAIL":
            rote.append(t["name"])
    return rote


def pruefe_python(version, mindestens=(3, 10)):
    """Prüft die Python-Version und protokolliert das Ergebnis."""
    if version < ___:
        log.___("Python %s.%s zu alt, mindestens %s.%s", version[0], version[1], mindestens[0], mindestens[1])
        return False
    log.info("Python %s.%s ok", version[0], version[1])
    return True



if __name__ == "__main__":
    if sys.prefix == sys.base_prefix:
        log.warning("keine virtuelle Umgebung aktiv")
    pruefe_python(sys.version_info[:2])
    installiert = {"robotframework": "7.5.1", "robotframework-browser": "20.6.0"}
    probleme = pruefe_pakete(installiert)
    letzter_lauf = '{"tests": [{"name": "login", "status": "PASS"}, {"name": "suche", "status": "FAIL"}]}'
    log.info("Zuletzt fehlgeschlagen: %s", letzte_fehlschlaege(letzter_lauf))
    print("Probleme:", probleme)
```

```python start
"""vorabcheck: prüft vor dem Testlauf Umgebung, Pakete und den letzten Lauf."""
import json
import logging
import sys

logging.basicConfig(level=logging.INFO, format="%(levelname)s %(message)s")
log = logging.getLogger("vorabcheck")

ANFORDERUNGEN = {"robotframework": "7.5", "robotframework-browser": "21.0"}


def als_zahlen(version):
    ergebnis = []
    for teil in version.split("."):
        ergebnis.append(int(teil))
    return ergebnis


def pruefe_pakete(installiert):
    """Zählt fehlende oder zu alte Pakete und protokolliert jedes."""
    probleme = 0
    for name in sorted(ANFORDERUNGEN):
        mindestens = ANFORDERUNGEN[name]
        if name not in installiert:
            log.error("%s fehlt", name)
            probleme += 1
        elif als_zahlen(installiert[name]) < als_zahlen(mindestens):
            log.warning("%s %s ist älter als %s", name, installiert[name], mindestens)
            probleme += 1
        else:
            log.debug("%s ok", name)
    return probleme


def letzte_fehlschlaege(text):
    """Namen der fehlgeschlagenen Tests aus dem JSON des letzten Laufs."""
    lauf = json.loads(text)
    rote = []
    for t in lauf["tests"]:
        if t["status"] == "FAIL":
            rote.append(t["name"])
    return rote


# Ergänze: pruefe_python(version, mindestens=(3, 10))



if __name__ == "__main__":
    if sys.prefix == sys.base_prefix:
        log.warning("keine virtuelle Umgebung aktiv")
    # Ergänze: Aufruf von pruefe_python
    installiert = {"robotframework": "7.5.1", "robotframework-browser": "20.6.0"}
    probleme = pruefe_pakete(installiert)
    letzter_lauf = '{"tests": [{"name": "login", "status": "PASS"}, {"name": "suche", "status": "FAIL"}]}'
    log.info("Zuletzt fehlgeschlagen: %s", letzte_fehlschlaege(letzter_lauf))
    print("Probleme:", probleme)
```

```python start-sicher
"""vorabcheck: prüft vor dem Testlauf Umgebung, Pakete und den letzten Lauf."""
import json
import logging
import sys

logging.basicConfig(level=logging.INFO, format="%(levelname)s %(message)s")
log = logging.getLogger("vorabcheck")

ANFORDERUNGEN = {"robotframework": "7.5", "robotframework-browser": "21.0"}


def als_zahlen(version):
    ergebnis = []
    for teil in version.split("."):
        ergebnis.append(int(teil))
    return ergebnis


def pruefe_pakete(installiert):
    """Zählt fehlende oder zu alte Pakete und protokolliert jedes."""
    probleme = 0
    for name in sorted(ANFORDERUNGEN):
        mindestens = ANFORDERUNGEN[name]
        if name not in installiert:
            log.error("%s fehlt", name)
            probleme += 1
        elif als_zahlen(installiert[name]) < als_zahlen(mindestens):
            log.warning("%s %s ist älter als %s", name, installiert[name], mindestens)
            probleme += 1
        else:
            log.debug("%s ok", name)
    return probleme


def letzte_fehlschlaege(text):
    """Namen der fehlgeschlagenen Tests aus dem JSON des letzten Laufs."""
    lauf = json.loads(text)
    rote = []
    for t in lauf["tests"]:
        if t["status"] == "FAIL":
            rote.append(t["name"])
    return rote


# Ergänze: pruefe_python(version, mindestens=(3, 10)) und den Startteil, siehe Aufgabe
```

```text tipp
Tupel vergleichst du direkt: `version < mindestens`. `version[0]` und `version[1]` sind die beiden Zahlen für die Meldung.
```

```text tipp
Den vollständigen Startteil findest du in der Vorhersage weiter oben. Die neue Zeile `pruefe_python(sys.version_info[:2])` kommt direkt nach der venv-Prüfung.
```

```python check
import sys
zeilen = zeilen_von(ausgabe)
python_zeile = f"INFO Python {sys.version_info[0]}.{sys.version_info[1]} ok"
pruefe(zeilen == ['WARNING keine virtuelle Umgebung aktiv'] + [python_zeile] + ['WARNING robotframework-browser 20.6.0 ist älter als 21.0', "INFO Zuletzt fehlgeschlagen: ['suche']", 'Probleme: 1'], f"Die Ausgabe passt noch nicht: {zeilen}")
import logging
gesammelt = []
class Sammler(logging.Handler):
    def emit(self, record):
        gesammelt.append((record.levelname, record.getMessage()))
logging.getLogger("vorabcheck").addHandler(Sammler())
pruefe(pruefe_python((3, 9)) is False, "Python 3.9 ist zu alt.")
pruefe(pruefe_python((3, 10)) is True, "Python 3.10 reicht.")
pruefe(pruefe_python((3, 11), (3, 12)) is False, "Die Mindestversion soll sich angeben lassen.")
pruefe(pruefe_python((4, 0)) is True, "Python 4.0 ist neuer als 3.10. Vergleiche die ganzen Tupel.")
pruefe(gesammelt == [("ERROR", "Python 3.9 zu alt, mindestens 3.10"), ("INFO", "Python 3.10 ok"), ("ERROR", "Python 3.11 zu alt, mindestens 3.12"), ("INFO", "Python 4.0 ok")], f"Die Meldungen sollen über log gehen, mit passender Stufe. Gesehen: {gesammelt}")
```

```python loesung
"""vorabcheck: prüft vor dem Testlauf Umgebung, Pakete und den letzten Lauf."""
import json
import logging
import sys

logging.basicConfig(level=logging.INFO, format="%(levelname)s %(message)s")
log = logging.getLogger("vorabcheck")

ANFORDERUNGEN = {"robotframework": "7.5", "robotframework-browser": "21.0"}


def als_zahlen(version):
    ergebnis = []
    for teil in version.split("."):
        ergebnis.append(int(teil))
    return ergebnis


def pruefe_pakete(installiert):
    """Zählt fehlende oder zu alte Pakete und protokolliert jedes."""
    probleme = 0
    for name in sorted(ANFORDERUNGEN):
        mindestens = ANFORDERUNGEN[name]
        if name not in installiert:
            log.error("%s fehlt", name)
            probleme += 1
        elif als_zahlen(installiert[name]) < als_zahlen(mindestens):
            log.warning("%s %s ist älter als %s", name, installiert[name], mindestens)
            probleme += 1
        else:
            log.debug("%s ok", name)
    return probleme


def letzte_fehlschlaege(text):
    """Namen der fehlgeschlagenen Tests aus dem JSON des letzten Laufs."""
    lauf = json.loads(text)
    rote = []
    for t in lauf["tests"]:
        if t["status"] == "FAIL":
            rote.append(t["name"])
    return rote


def pruefe_python(version, mindestens=(3, 10)):
    """Prüft die Python-Version und protokolliert das Ergebnis."""
    if version < mindestens:
        log.error("Python %s.%s zu alt, mindestens %s.%s", version[0], version[1], mindestens[0], mindestens[1])
        return False
    log.info("Python %s.%s ok", version[0], version[1])
    return True



if __name__ == "__main__":
    if sys.prefix == sys.base_prefix:
        log.warning("keine virtuelle Umgebung aktiv")
    pruefe_python(sys.version_info[:2])
    installiert = {"robotframework": "7.5.1", "robotframework-browser": "20.6.0"}
    probleme = pruefe_pakete(installiert)
    letzter_lauf = '{"tests": [{"name": "login", "status": "PASS"}, {"name": "suche", "status": "FAIL"}]}'
    log.info("Zuletzt fehlgeschlagen: %s", letzte_fehlschlaege(letzter_lauf))
    print("Probleme:", probleme)
```

```python falsch
"""vorabcheck: prüft vor dem Testlauf Umgebung, Pakete und den letzten Lauf."""
import json
import logging
import sys

logging.basicConfig(level=logging.INFO, format="%(levelname)s %(message)s")
log = logging.getLogger("vorabcheck")

ANFORDERUNGEN = {"robotframework": "7.5", "robotframework-browser": "21.0"}


def als_zahlen(version):
    ergebnis = []
    for teil in version.split("."):
        ergebnis.append(int(teil))
    return ergebnis


def pruefe_pakete(installiert):
    """Zählt fehlende oder zu alte Pakete und protokolliert jedes."""
    probleme = 0
    for name in sorted(ANFORDERUNGEN):
        mindestens = ANFORDERUNGEN[name]
        if name not in installiert:
            log.error("%s fehlt", name)
            probleme += 1
        elif als_zahlen(installiert[name]) < als_zahlen(mindestens):
            log.warning("%s %s ist älter als %s", name, installiert[name], mindestens)
            probleme += 1
        else:
            log.debug("%s ok", name)
    return probleme


def letzte_fehlschlaege(text):
    """Namen der fehlgeschlagenen Tests aus dem JSON des letzten Laufs."""
    lauf = json.loads(text)
    rote = []
    for t in lauf["tests"]:
        if t["status"] == "FAIL":
            rote.append(t["name"])
    return rote


def pruefe_python(version, mindestens=(3, 10)):
    """Prüft die Python-Version und protokolliert das Ergebnis."""
    if version[1] < mindestens[1]:
        log.error("Python %s.%s zu alt, mindestens %s.%s", version[0], version[1], mindestens[0], mindestens[1])
        return False
    log.info("Python %s.%s ok", version[0], version[1])
    return True



if __name__ == "__main__":
    if sys.prefix == sys.base_prefix:
        log.warning("keine virtuelle Umgebung aktiv")
    pruefe_python(sys.version_info[:2])
    installiert = {"robotframework": "7.5.1", "robotframework-browser": "20.6.0"}
    probleme = pruefe_pakete(installiert)
    letzter_lauf = '{"tests": [{"name": "login", "status": "PASS"}, {"name": "suche", "status": "FAIL"}]}'
    log.info("Zuletzt fehlgeschlagen: %s", letzte_fehlschlaege(letzter_lauf))
    print("Probleme:", probleme)
```

```python falsch
"""vorabcheck: prüft vor dem Testlauf Umgebung, Pakete und den letzten Lauf."""
import json
import logging
import sys

logging.basicConfig(level=logging.INFO, format="%(levelname)s %(message)s")
log = logging.getLogger("vorabcheck")

ANFORDERUNGEN = {"robotframework": "7.5", "robotframework-browser": "21.0"}


def als_zahlen(version):
    ergebnis = []
    for teil in version.split("."):
        ergebnis.append(int(teil))
    return ergebnis


def pruefe_pakete(installiert):
    """Zählt fehlende oder zu alte Pakete und protokolliert jedes."""
    probleme = 0
    for name in sorted(ANFORDERUNGEN):
        mindestens = ANFORDERUNGEN[name]
        if name not in installiert:
            log.error("%s fehlt", name)
            probleme += 1
        elif als_zahlen(installiert[name]) < als_zahlen(mindestens):
            log.warning("%s %s ist älter als %s", name, installiert[name], mindestens)
            probleme += 1
        else:
            log.debug("%s ok", name)
    return probleme


def letzte_fehlschlaege(text):
    """Namen der fehlgeschlagenen Tests aus dem JSON des letzten Laufs."""
    lauf = json.loads(text)
    rote = []
    for t in lauf["tests"]:
        if t["status"] == "FAIL":
            rote.append(t["name"])
    return rote


def pruefe_python(version, mindestens=(3, 10)):
    """Prüft die Python-Version und protokolliert das Ergebnis."""
    if version <= mindestens:
        log.error("Python %s.%s zu alt, mindestens %s.%s", version[0], version[1], mindestens[0], mindestens[1])
        return False
    log.info("Python %s.%s ok", version[0], version[1])
    return True



if __name__ == "__main__":
    if sys.prefix == sys.base_prefix:
        log.warning("keine virtuelle Umgebung aktiv")
    pruefe_python(sys.version_info[:2])
    installiert = {"robotframework": "7.5.1", "robotframework-browser": "20.6.0"}
    probleme = pruefe_pakete(installiert)
    letzter_lauf = '{"tests": [{"name": "login", "status": "PASS"}, {"name": "suche", "status": "FAIL"}]}'
    log.info("Zuletzt fehlgeschlagen: %s", letzte_fehlschlaege(letzter_lauf))
    print("Probleme:", probleme)
```

```python falsch
"""vorabcheck: prüft vor dem Testlauf Umgebung, Pakete und den letzten Lauf."""
import json
import logging
import sys

logging.basicConfig(level=logging.INFO, format="%(levelname)s %(message)s")
log = logging.getLogger("vorabcheck")

ANFORDERUNGEN = {"robotframework": "7.5", "robotframework-browser": "21.0"}


def als_zahlen(version):
    ergebnis = []
    for teil in version.split("."):
        ergebnis.append(int(teil))
    return ergebnis


def pruefe_pakete(installiert):
    """Zählt fehlende oder zu alte Pakete und protokolliert jedes."""
    probleme = 0
    for name in sorted(ANFORDERUNGEN):
        mindestens = ANFORDERUNGEN[name]
        if name not in installiert:
            log.error("%s fehlt", name)
            probleme += 1
        elif als_zahlen(installiert[name]) < als_zahlen(mindestens):
            log.warning("%s %s ist älter als %s", name, installiert[name], mindestens)
            probleme += 1
        else:
            log.debug("%s ok", name)
    return probleme


def letzte_fehlschlaege(text):
    """Namen der fehlgeschlagenen Tests aus dem JSON des letzten Laufs."""
    lauf = json.loads(text)
    rote = []
    for t in lauf["tests"]:
        if t["status"] == "FAIL":
            rote.append(t["name"])
    return rote


def pruefe_python(version, mindestens=(3, 10)):
    """Prüft die Python-Version und protokolliert das Ergebnis."""
    if version < mindestens:
        log.warning("Python %s.%s zu alt, mindestens %s.%s", version[0], version[1], mindestens[0], mindestens[1])
        return False
    log.info("Python %s.%s ok", version[0], version[1])
    return True



if __name__ == "__main__":
    if sys.prefix == sys.base_prefix:
        log.warning("keine virtuelle Umgebung aktiv")
    pruefe_python(sys.version_info[:2])
    installiert = {"robotframework": "7.5.1", "robotframework-browser": "20.6.0"}
    probleme = pruefe_pakete(installiert)
    letzter_lauf = '{"tests": [{"name": "login", "status": "PASS"}, {"name": "suche", "status": "FAIL"}]}'
    log.info("Zuletzt fehlgeschlagen: %s", letzte_fehlschlaege(letzter_lauf))
    print("Probleme:", probleme)
```

```python richtig
"""vorabcheck: prüft vor dem Testlauf Umgebung, Pakete und den letzten Lauf."""
import json
import logging
import sys

logging.basicConfig(level=logging.INFO, format="%(levelname)s %(message)s")
log = logging.getLogger("vorabcheck")

ANFORDERUNGEN = {"robotframework": "7.5", "robotframework-browser": "21.0"}


def als_zahlen(version):
    ergebnis = []
    for teil in version.split("."):
        ergebnis.append(int(teil))
    return ergebnis


def pruefe_pakete(installiert):
    """Zählt fehlende oder zu alte Pakete und protokolliert jedes."""
    probleme = 0
    for name in sorted(ANFORDERUNGEN):
        mindestens = ANFORDERUNGEN[name]
        if name not in installiert:
            log.error("%s fehlt", name)
            probleme += 1
        elif als_zahlen(installiert[name]) < als_zahlen(mindestens):
            log.warning("%s %s ist älter als %s", name, installiert[name], mindestens)
            probleme += 1
        else:
            log.debug("%s ok", name)
    return probleme


def letzte_fehlschlaege(text):
    """Namen der fehlgeschlagenen Tests aus dem JSON des letzten Laufs."""
    lauf = json.loads(text)
    rote = []
    for t in lauf["tests"]:
        if t["status"] == "FAIL":
            rote.append(t["name"])
    return rote


def pruefe_python(version, mindestens=(3, 10)):
    ist = f"{version[0]}.{version[1]}"
    ok = version >= mindestens
    if ok:
        log.info("Python %s ok", ist)
    else:
        log.error("Python %s zu alt, mindestens %s.%s", ist, mindestens[0], mindestens[1])
    return ok



if __name__ == "__main__":
    if sys.prefix == sys.base_prefix:
        log.warning("keine virtuelle Umgebung aktiv")
    pruefe_python(sys.version_info[:2])
    installiert = {"robotframework": "7.5.1", "robotframework-browser": "20.6.0"}
    probleme = pruefe_pakete(installiert)
    letzter_lauf = '{"tests": [{"name": "login", "status": "PASS"}, {"name": "suche", "status": "FAIL"}]}'
    log.info("Zuletzt fehlgeschlagen: %s", letzte_fehlschlaege(letzter_lauf))
    print("Probleme:", probleme)
```

```markdown merksatz
Ein Vorabcheck prüft alles, was der Lauf voraussetzt, und sagt im Log klar, was fehlt. Jede Prüfung ist eine kleine Funktion mit eigener Meldung.
```

## Herausforderung: Pakete aus pip freeze {id=herausforderung-pip-freeze typ=schreiben niveau=sicher}

Die installierten Pakete stehen noch fest im Skript. In der Pipeline sollen sie aus der Ausgabe von `pip freeze` kommen.

**Aufgabe:** Ergänze vor dem Startteil `lies_freeze(text)`. Sie gibt ein Dictionary von Paketname auf Version zurück.

- Zeilen haben die Form `name==version`. Leere Zeilen fallen weg.
- Zeilen ohne `==`, etwa `-e git+...`, überspringt sie mit `log.debug("übersprungen: %s", zeile)`.
- pip behandelt Groß- und Kleinschreibung sowie `_` und `-` im Namen gleich. Vereinheitliche darum: Kleinbuchstaben, `_` wird zu `-`.

Ersetze im Startteil das feste Dictionary `installiert` durch `installiert = lies_freeze(FREEZE)` mit diesem Text:

```text
robotframework==7.5.1
RobotFramework_Browser==20.6.0
-e git+https://example.com/libs.git#egg=teamlib
requests==2.32.3
```

Die Ausgabe des Startteils bleibt gleich.

```python start
"""vorabcheck: prüft vor dem Testlauf Umgebung, Pakete und den letzten Lauf."""
import json
import logging
import sys

logging.basicConfig(level=logging.INFO, format="%(levelname)s %(message)s")
log = logging.getLogger("vorabcheck")

ANFORDERUNGEN = {"robotframework": "7.5", "robotframework-browser": "21.0"}


def als_zahlen(version):
    ergebnis = []
    for teil in version.split("."):
        ergebnis.append(int(teil))
    return ergebnis


def pruefe_pakete(installiert):
    """Zählt fehlende oder zu alte Pakete und protokolliert jedes."""
    probleme = 0
    for name in sorted(ANFORDERUNGEN):
        mindestens = ANFORDERUNGEN[name]
        if name not in installiert:
            log.error("%s fehlt", name)
            probleme += 1
        elif als_zahlen(installiert[name]) < als_zahlen(mindestens):
            log.warning("%s %s ist älter als %s", name, installiert[name], mindestens)
            probleme += 1
        else:
            log.debug("%s ok", name)
    return probleme


def letzte_fehlschlaege(text):
    """Namen der fehlgeschlagenen Tests aus dem JSON des letzten Laufs."""
    lauf = json.loads(text)
    rote = []
    for t in lauf["tests"]:
        if t["status"] == "FAIL":
            rote.append(t["name"])
    return rote


if __name__ == "__main__":
    if sys.prefix == sys.base_prefix:
        log.warning("keine virtuelle Umgebung aktiv")
    installiert = {"robotframework": "7.5.1", "robotframework-browser": "20.6.0"}
    probleme = pruefe_pakete(installiert)
    letzter_lauf = '{"tests": [{"name": "login", "status": "PASS"}, {"name": "suche", "status": "FAIL"}]}'
    log.info("Zuletzt fehlgeschlagen: %s", letzte_fehlschlaege(letzter_lauf))
    print("Probleme:", probleme)
```

```text tipp
Vereinheitlichen in einem Zug: `name.lower().replace("_", "-")`.
```

```text tipp
Prüfe `"==" not in zeile` vor dem Zerlegen. Sonst scheitert `name, version = zeile.split("==")` an der Zeile mit `-e`.
```

```python check
zeilen = zeilen_von(ausgabe)
pruefe(zeilen == ['WARNING keine virtuelle Umgebung aktiv', 'WARNING robotframework-browser 20.6.0 ist älter als 21.0', "INFO Zuletzt fehlgeschlagen: ['suche']", 'Probleme: 1'], f"Die Ausgabe des Startteils soll gleich bleiben: {zeilen}")
pruefe(installiert == {"robotframework": "7.5.1", "robotframework-browser": "20.6.0", "requests": "2.32.3"}, f"installiert soll aus FREEZE kommen, ist aber {installiert!r}.")
import logging
gesammelt = []
class Sammler(logging.Handler):
    def emit(self, record):
        gesammelt.append((record.levelname, record.getMessage()))
logging.getLogger("vorabcheck").addHandler(Sammler())
logging.getLogger("vorabcheck").setLevel(logging.DEBUG)
ergebnis = lies_freeze("A_B==1.0\n\nnur-ein-name\nC==2\n")
logging.getLogger("vorabcheck").setLevel(logging.NOTSET)
pruefe(ergebnis == {"a-b": "1.0", "c": "2"}, f"lies_freeze(...) liefert {ergebnis!r}.")
pruefe(gesammelt == [("DEBUG", "übersprungen: nur-ein-name")], f"Übersprungene Zeilen sollen mit log.debug gemeldet werden. Gesehen: {gesammelt}")
```

```python loesung
"""vorabcheck: prüft vor dem Testlauf Umgebung, Pakete und den letzten Lauf."""
import json
import logging
import sys

logging.basicConfig(level=logging.INFO, format="%(levelname)s %(message)s")
log = logging.getLogger("vorabcheck")

ANFORDERUNGEN = {"robotframework": "7.5", "robotframework-browser": "21.0"}


def als_zahlen(version):
    ergebnis = []
    for teil in version.split("."):
        ergebnis.append(int(teil))
    return ergebnis


def pruefe_pakete(installiert):
    """Zählt fehlende oder zu alte Pakete und protokolliert jedes."""
    probleme = 0
    for name in sorted(ANFORDERUNGEN):
        mindestens = ANFORDERUNGEN[name]
        if name not in installiert:
            log.error("%s fehlt", name)
            probleme += 1
        elif als_zahlen(installiert[name]) < als_zahlen(mindestens):
            log.warning("%s %s ist älter als %s", name, installiert[name], mindestens)
            probleme += 1
        else:
            log.debug("%s ok", name)
    return probleme


def letzte_fehlschlaege(text):
    """Namen der fehlgeschlagenen Tests aus dem JSON des letzten Laufs."""
    lauf = json.loads(text)
    rote = []
    for t in lauf["tests"]:
        if t["status"] == "FAIL":
            rote.append(t["name"])
    return rote


def lies_freeze(text):
    """Pakete aus der Ausgabe von pip freeze, Namen vereinheitlicht."""
    pakete = {}
    for zeile in text.splitlines():
        zeile = zeile.strip()
        if not zeile:
            continue
        if "==" not in zeile:
            log.debug("übersprungen: %s", zeile)
            continue
        name, version = zeile.split("==")
        pakete[name.lower().replace("_", "-")] = version
    return pakete



if __name__ == "__main__":
    if sys.prefix == sys.base_prefix:
        log.warning("keine virtuelle Umgebung aktiv")
    FREEZE = """robotframework==7.5.1
RobotFramework_Browser==20.6.0
-e git+https://example.com/libs.git#egg=teamlib
requests==2.32.3
"""
    installiert = lies_freeze(FREEZE)
    probleme = pruefe_pakete(installiert)
    letzter_lauf = '{"tests": [{"name": "login", "status": "PASS"}, {"name": "suche", "status": "FAIL"}]}'
    log.info("Zuletzt fehlgeschlagen: %s", letzte_fehlschlaege(letzter_lauf))
    print("Probleme:", probleme)
```

```python falsch
"""vorabcheck: prüft vor dem Testlauf Umgebung, Pakete und den letzten Lauf."""
import json
import logging
import sys

logging.basicConfig(level=logging.INFO, format="%(levelname)s %(message)s")
log = logging.getLogger("vorabcheck")

ANFORDERUNGEN = {"robotframework": "7.5", "robotframework-browser": "21.0"}


def als_zahlen(version):
    ergebnis = []
    for teil in version.split("."):
        ergebnis.append(int(teil))
    return ergebnis


def pruefe_pakete(installiert):
    """Zählt fehlende oder zu alte Pakete und protokolliert jedes."""
    probleme = 0
    for name in sorted(ANFORDERUNGEN):
        mindestens = ANFORDERUNGEN[name]
        if name not in installiert:
            log.error("%s fehlt", name)
            probleme += 1
        elif als_zahlen(installiert[name]) < als_zahlen(mindestens):
            log.warning("%s %s ist älter als %s", name, installiert[name], mindestens)
            probleme += 1
        else:
            log.debug("%s ok", name)
    return probleme


def letzte_fehlschlaege(text):
    """Namen der fehlgeschlagenen Tests aus dem JSON des letzten Laufs."""
    lauf = json.loads(text)
    rote = []
    for t in lauf["tests"]:
        if t["status"] == "FAIL":
            rote.append(t["name"])
    return rote


def lies_freeze(text):
    """Pakete aus der Ausgabe von pip freeze, Namen vereinheitlicht."""
    pakete = {}
    for zeile in text.splitlines():
        zeile = zeile.strip()
        if not zeile:
            continue
        if "==" not in zeile:
            log.debug("übersprungen: %s", zeile)
            continue
        name, version = zeile.split("==")
        pakete[name] = version
    return pakete



if __name__ == "__main__":
    if sys.prefix == sys.base_prefix:
        log.warning("keine virtuelle Umgebung aktiv")
    FREEZE = """robotframework==7.5.1
RobotFramework_Browser==20.6.0
-e git+https://example.com/libs.git#egg=teamlib
requests==2.32.3
"""
    installiert = lies_freeze(FREEZE)
    probleme = pruefe_pakete(installiert)
    letzter_lauf = '{"tests": [{"name": "login", "status": "PASS"}, {"name": "suche", "status": "FAIL"}]}'
    log.info("Zuletzt fehlgeschlagen: %s", letzte_fehlschlaege(letzter_lauf))
    print("Probleme:", probleme)
```

```python falsch
"""vorabcheck: prüft vor dem Testlauf Umgebung, Pakete und den letzten Lauf."""
import json
import logging
import sys

logging.basicConfig(level=logging.INFO, format="%(levelname)s %(message)s")
log = logging.getLogger("vorabcheck")

ANFORDERUNGEN = {"robotframework": "7.5", "robotframework-browser": "21.0"}


def als_zahlen(version):
    ergebnis = []
    for teil in version.split("."):
        ergebnis.append(int(teil))
    return ergebnis


def pruefe_pakete(installiert):
    """Zählt fehlende oder zu alte Pakete und protokolliert jedes."""
    probleme = 0
    for name in sorted(ANFORDERUNGEN):
        mindestens = ANFORDERUNGEN[name]
        if name not in installiert:
            log.error("%s fehlt", name)
            probleme += 1
        elif als_zahlen(installiert[name]) < als_zahlen(mindestens):
            log.warning("%s %s ist älter als %s", name, installiert[name], mindestens)
            probleme += 1
        else:
            log.debug("%s ok", name)
    return probleme


def letzte_fehlschlaege(text):
    """Namen der fehlgeschlagenen Tests aus dem JSON des letzten Laufs."""
    lauf = json.loads(text)
    rote = []
    for t in lauf["tests"]:
        if t["status"] == "FAIL":
            rote.append(t["name"])
    return rote


def lies_freeze(text):
    """Pakete aus der Ausgabe von pip freeze, Namen vereinheitlicht."""
    pakete = {}
    for zeile in text.splitlines():
        zeile = zeile.strip()
        if not zeile:
            continue
        name, version = zeile.split("==")
        pakete[name.lower().replace("_", "-")] = version
    return pakete



if __name__ == "__main__":
    if sys.prefix == sys.base_prefix:
        log.warning("keine virtuelle Umgebung aktiv")
    FREEZE = """robotframework==7.5.1
RobotFramework_Browser==20.6.0
-e git+https://example.com/libs.git#egg=teamlib
requests==2.32.3
"""
    installiert = lies_freeze(FREEZE)
    probleme = pruefe_pakete(installiert)
    letzter_lauf = '{"tests": [{"name": "login", "status": "PASS"}, {"name": "suche", "status": "FAIL"}]}'
    log.info("Zuletzt fehlgeschlagen: %s", letzte_fehlschlaege(letzter_lauf))
    print("Probleme:", probleme)
```

```python falsch
"""vorabcheck: prüft vor dem Testlauf Umgebung, Pakete und den letzten Lauf."""
import json
import logging
import sys

logging.basicConfig(level=logging.INFO, format="%(levelname)s %(message)s")
log = logging.getLogger("vorabcheck")

ANFORDERUNGEN = {"robotframework": "7.5", "robotframework-browser": "21.0"}


def als_zahlen(version):
    ergebnis = []
    for teil in version.split("."):
        ergebnis.append(int(teil))
    return ergebnis


def pruefe_pakete(installiert):
    """Zählt fehlende oder zu alte Pakete und protokolliert jedes."""
    probleme = 0
    for name in sorted(ANFORDERUNGEN):
        mindestens = ANFORDERUNGEN[name]
        if name not in installiert:
            log.error("%s fehlt", name)
            probleme += 1
        elif als_zahlen(installiert[name]) < als_zahlen(mindestens):
            log.warning("%s %s ist älter als %s", name, installiert[name], mindestens)
            probleme += 1
        else:
            log.debug("%s ok", name)
    return probleme


def letzte_fehlschlaege(text):
    """Namen der fehlgeschlagenen Tests aus dem JSON des letzten Laufs."""
    lauf = json.loads(text)
    rote = []
    for t in lauf["tests"]:
        if t["status"] == "FAIL":
            rote.append(t["name"])
    return rote


def lies_freeze(text):
    """Pakete aus der Ausgabe von pip freeze, Namen vereinheitlicht."""
    pakete = {}
    for zeile in text.splitlines():
        zeile = zeile.strip()
        if not zeile:
            continue
        if "==" not in zeile:
            continue
        name, version = zeile.split("==")
        pakete[name.lower().replace("_", "-")] = version
    return pakete



if __name__ == "__main__":
    if sys.prefix == sys.base_prefix:
        log.warning("keine virtuelle Umgebung aktiv")
    FREEZE = """robotframework==7.5.1
RobotFramework_Browser==20.6.0
-e git+https://example.com/libs.git#egg=teamlib
requests==2.32.3
"""
    installiert = lies_freeze(FREEZE)
    probleme = pruefe_pakete(installiert)
    letzter_lauf = '{"tests": [{"name": "login", "status": "PASS"}, {"name": "suche", "status": "FAIL"}]}'
    log.info("Zuletzt fehlgeschlagen: %s", letzte_fehlschlaege(letzter_lauf))
    print("Probleme:", probleme)
```

```python richtig
"""vorabcheck: prüft vor dem Testlauf Umgebung, Pakete und den letzten Lauf."""
import json
import logging
import sys

logging.basicConfig(level=logging.INFO, format="%(levelname)s %(message)s")
log = logging.getLogger("vorabcheck")

ANFORDERUNGEN = {"robotframework": "7.5", "robotframework-browser": "21.0"}


def als_zahlen(version):
    ergebnis = []
    for teil in version.split("."):
        ergebnis.append(int(teil))
    return ergebnis


def pruefe_pakete(installiert):
    """Zählt fehlende oder zu alte Pakete und protokolliert jedes."""
    probleme = 0
    for name in sorted(ANFORDERUNGEN):
        mindestens = ANFORDERUNGEN[name]
        if name not in installiert:
            log.error("%s fehlt", name)
            probleme += 1
        elif als_zahlen(installiert[name]) < als_zahlen(mindestens):
            log.warning("%s %s ist älter als %s", name, installiert[name], mindestens)
            probleme += 1
        else:
            log.debug("%s ok", name)
    return probleme


def letzte_fehlschlaege(text):
    """Namen der fehlgeschlagenen Tests aus dem JSON des letzten Laufs."""
    lauf = json.loads(text)
    rote = []
    for t in lauf["tests"]:
        if t["status"] == "FAIL":
            rote.append(t["name"])
    return rote


def lies_freeze(text):
    pakete = {}
    for zeile in text.splitlines():
        zeile = zeile.strip()
        if "==" in zeile:
            name, version = zeile.split("==")
            name = name.lower().replace("_", "-")
            pakete[name] = version
        elif zeile:
            log.debug("übersprungen: %s", zeile)
    return pakete



if __name__ == "__main__":
    if sys.prefix == sys.base_prefix:
        log.warning("keine virtuelle Umgebung aktiv")
    FREEZE = """robotframework==7.5.1
RobotFramework_Browser==20.6.0
-e git+https://example.com/libs.git#egg=teamlib
requests==2.32.3
"""
    installiert = lies_freeze(FREEZE)
    probleme = pruefe_pakete(installiert)
    letzter_lauf = '{"tests": [{"name": "login", "status": "PASS"}, {"name": "suche", "status": "FAIL"}]}'
    log.info("Zuletzt fehlgeschlagen: %s", letzte_fehlschlaege(letzter_lauf))
    print("Probleme:", probleme)
```

```markdown merksatz
Daten aus anderen Werkzeugen sind selten ganz sauber. Vereinheitliche sie beim Einlesen und protokolliere, was du überspringst.
```

## Wofür in Robot Framework? {id=wofuer-in-robot-framework typ=robot}

In der Pipeline läuft der Vorabcheck vor Robot Framework. Endet er mit Exit-Code 1, startet der Testlauf gar nicht erst:

```text
.venv/bin/python vorabcheck.py && .venv/bin/python -m robot --outputdir ergebnisse tests/
```

Du kannst ihn auch aus einer Suite heraus starten, etwa für einen Smoke-Test der Umgebung. Die Library `Process` gehört zu Robot Framework:

```robot
*** Settings ***
Library    Process

*** Test Cases ***
Vorabcheck ist grün
    ${ergebnis}=    Run Process    python    vorabcheck.py
    Log    ${ergebnis.stderr}
    Should Be Equal As Integers    ${ergebnis.rc}    0    msg=${ergebnis.stderr}
```

`${ergebnis.rc}` ist der Exit-Code, `${ergebnis.stderr}` enthält die Log-Meldungen des Skripts. Schlägt der Test fehl, steht in der Meldung genau, was der Vorabcheck bemängelt hat. Damit hast du den Bogen von Python zu Robot Framework geschlagen: Im Block „Eigene Python-Libraries“ schreibst du als Nächstes eigene Keywords in Python.

## Wiederholung {typ=karten}

```python karte
print("RobotFramework_Browser".lower().replace("_", "-"))
```

```python karte
import sys
print(sys.version_info[:2] >= (3, 10))
```
