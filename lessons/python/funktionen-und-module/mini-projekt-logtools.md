---
titel: "Mini-Projekt: Eigenes Modul logtools.py"
art: projekt
dauer_min: 30
version: 1
fuehrt_ein: []
ziele:
  - Ein fremdes Modul über seine Funktionen und Beschreibungen erschließen und seine Ausgabe vorhersagen
  - Einen Fehler in einer Bedingung mit and, or und None finden
  - Das Modul um eine Funktion erweitern, ohne bestehende Aufrufe zu verändern
---

## Ein fremdes Modul übernehmen {id=fremdes-modul-uebernehmen typ=info niveau=einstieg}

Die Auswertung des Nachtlaufs ist gewachsen. Eine Kollegin hat sie deshalb in ein Modul `logtools.py` umgebaut, das mehrere Skripte importieren. Jetzt pflegst du es. So gehst du an ein fremdes Modul heran:

1. **Funktionen überfliegen.** Name, Parameter und die Beschreibung in dreifachen Anführungszeichen sagen, was jede Funktion tut.
2. **Den Startteil lesen.** Er zeigt, wie das Modul gedacht ist, und ist sein kleiner Selbsttest.
3. **Erst vorhersagen, dann ändern.** Sag vorher, was herauskommt, und prüfe es dann.

Alles in diesem Modul kennst du aus den bisherigen Python-Lektionen.

## Das Modul lesen {id=das-modul-lesen typ=info}

Das Modul hat vier Funktionen und einen Startteil.

```python
"""logtools: Hilfsfunktionen für Logs aus dem Nachtlauf."""

STANDARD_LEVEL = "ERROR"


def zerlege(zeile):
    """Zerlegt 'Zeit Level Dienst Text' in ein Dictionary."""
    zeit, level, dienst, text = zeile.split(" ", 3)
    return {"zeit": zeit, "level": level, "dienst": dienst, "text": text}


def lade(zeilen):
    """Zerlegt alle nicht leeren Zeilen."""
    ergebnis = []
    for z in zeilen:
        if z.strip():
            ergebnis.append(zerlege(z))
    return ergebnis


def filtere(eintraege, level=STANDARD_LEVEL, dienst=None):
    """Einträge mit diesem Level, auf Wunsch nur von einem Dienst."""
    treffer = []
    for e in eintraege:
        if e["level"] == level and (dienst is None or e["dienst"] == dienst):
            treffer.append(e)
    return treffer


def pro_dienst(eintraege):
    """Zählt die Einträge pro Dienst."""
    zaehler = {}
    for e in eintraege:
        zaehler[e["dienst"]] = zaehler.get(e["dienst"], 0) + 1
    return zaehler


if __name__ == "__main__":
    beispiel = lade([
        "08:00:04 ERROR login Timeout nach 30 s",
        "08:00:09 WARN suche langsam",
        "",
        "08:00:12 ERROR suche HTTP 500",
        "08:00:19 ERROR login Timeout nach 30 s",
    ])
    fehler = filtere(beispiel)
    print("Einträge:", len(beispiel), "Fehler:", len(fehler))
    for dienst, anzahl in pro_dienst(fehler).items():
        print(f"{dienst}: {anzahl}")
    print("WARN:", len(filtere(beispiel, "WARN")))
```

- `zerlege` macht aus einer Logzeile ein Dictionary mit den Schlüsseln `zeit`, `level`, `dienst` und `text`.
- `lade` zerlegt eine ganze Liste von Zeilen und lässt leere aus.
- `filtere` behält Einträge eines Levels. Ist `dienst` angegeben, nur die dieses Dienstes; `None` heißt: alle Dienste.
- `pro_dienst` zählt mit einem Dictionary und `.get()`, wie viele Einträge jeder Dienst hat, wie im Block „Ablaufsteuerung“.
- Der **Startteil** lädt Beispielzeilen, filtert die Fehler und gibt einen kurzen Bericht aus.

```markdown hintergrund
Warum hier Dictionaries statt Tupel wie im Mini-Projekt aus dem Block „Ablaufsteuerung“? Ein Modul wird von vielen genutzt. `e["dienst"]` versteht jeder, `e[2]` nur, wer die Reihenfolge kennt. Und kommt später ein fünfter Teil dazu, bleiben alle bisherigen Zugriffe gültig.
```

## Was gibt das Modul aus? {id=was-gibt-das-modul-aus typ=vorhersage}

Direkt gestartet läuft der Startteil. Tippe die komplette Ausgabe ein.

```python code
"""logtools: Hilfsfunktionen für Logs aus dem Nachtlauf."""

STANDARD_LEVEL = "ERROR"


def zerlege(zeile):
    """Zerlegt 'Zeit Level Dienst Text' in ein Dictionary."""
    zeit, level, dienst, text = zeile.split(" ", 3)
    return {"zeit": zeit, "level": level, "dienst": dienst, "text": text}


def lade(zeilen):
    """Zerlegt alle nicht leeren Zeilen."""
    ergebnis = []
    for z in zeilen:
        if z.strip():
            ergebnis.append(zerlege(z))
    return ergebnis


def filtere(eintraege, level=STANDARD_LEVEL, dienst=None):
    """Einträge mit diesem Level, auf Wunsch nur von einem Dienst."""
    treffer = []
    for e in eintraege:
        if e["level"] == level and (dienst is None or e["dienst"] == dienst):
            treffer.append(e)
    return treffer


def pro_dienst(eintraege):
    """Zählt die Einträge pro Dienst."""
    zaehler = {}
    for e in eintraege:
        zaehler[e["dienst"]] = zaehler.get(e["dienst"], 0) + 1
    return zaehler


if __name__ == "__main__":
    beispiel = lade([
        "08:00:04 ERROR login Timeout nach 30 s",
        "08:00:09 WARN suche langsam",
        "",
        "08:00:12 ERROR suche HTTP 500",
        "08:00:19 ERROR login Timeout nach 30 s",
    ])
    fehler = filtere(beispiel)
    print("Einträge:", len(beispiel), "Fehler:", len(fehler))
    for dienst, anzahl in pro_dienst(fehler).items():
        print(f"{dienst}: {anzahl}")
    print("WARN:", len(filtere(beispiel, "WARN")))
```

```text denkfehler
Einträge: 5 Fehler: 3
login: 2
suche: 1
WARN: 1
---
`lade` lässt die leere Zeile aus. Es bleiben 4 Einträge.
```

```text denkfehler
Einträge: 4 Fehler: 3
login: 2
suche: 1
WARN: 0
---
`filtere(beispiel, "WARN")` übergibt `"WARN"` als Level. Die Zeile `suche langsam` passt.
```

```markdown erklaerung
4 Einträge, davon 3 mit ERROR: login zweimal, suche einmal, sortiert nach Häufigkeit. Eine Warnung gibt es auch.
```

## Ein Eintrag als Dictionary {id=eintrag-als-dictionary typ=vorhersage niveau=einstieg}

Was gibt dieser Ausschnitt aus?

```python code
def zerlege(zeile):
    zeit, level, dienst, text = zeile.split(" ", 3)
    return {"zeit": zeit, "level": level, "dienst": dienst, "text": text}

e = zerlege("08:00:12 ERROR suche HTTP 500")
print(e["dienst"], e["text"])
print(len(e))
```

```text denkfehler
suche HTTP
4
---
`split(" ", 3)` trennt höchstens dreimal. Der Text bleibt `HTTP 500`.
```

```text denkfehler
suche HTTP 500
5
---
Das Dictionary hat vier Schlüssel: zeit, level, dienst und text. `len` zählt die Schlüssel.
```

```markdown erklaerung
`e["dienst"]` ist `suche`, `e["text"]` der Rest der Zeile. Das Dictionary hat vier Einträge.
```

## Fehler finden: Filter findet nichts {id=fehler-finden-filter typ=bug}

Nach einer „Vereinfachung“ meldet der Startteil plötzlich `Fehler: 0`, obwohl im Log drei Fehler stehen.

**Aufgabe:** Führe den Code aus. Der Fehler steckt in der Bedingung von `filtere`. Überlege, was passiert, wenn `dienst` `None` ist, und repariere die Bedingung.

```python start
"""logtools: Hilfsfunktionen für Logs aus dem Nachtlauf."""

STANDARD_LEVEL = "ERROR"


def zerlege(zeile):
    """Zerlegt 'Zeit Level Dienst Text' in ein Dictionary."""
    zeit, level, dienst, text = zeile.split(" ", 3)
    return {"zeit": zeit, "level": level, "dienst": dienst, "text": text}


def lade(zeilen):
    """Zerlegt alle nicht leeren Zeilen."""
    ergebnis = []
    for z in zeilen:
        if z.strip():
            ergebnis.append(zerlege(z))
    return ergebnis


def filtere(eintraege, level=STANDARD_LEVEL, dienst=None):
    """Einträge mit diesem Level, auf Wunsch nur von einem Dienst."""
    treffer = []
    for e in eintraege:
        if e["level"] == level and e["dienst"] == dienst:
            treffer.append(e)
    return treffer


def pro_dienst(eintraege):
    """Zählt die Einträge pro Dienst."""
    zaehler = {}
    for e in eintraege:
        zaehler[e["dienst"]] = zaehler.get(e["dienst"], 0) + 1
    return zaehler


if __name__ == "__main__":
    beispiel = lade([
        "08:00:04 ERROR login Timeout nach 30 s",
        "08:00:09 WARN suche langsam",
        "",
        "08:00:12 ERROR suche HTTP 500",
        "08:00:19 ERROR login Timeout nach 30 s",
    ])
    fehler = filtere(beispiel)
    print("Einträge:", len(beispiel), "Fehler:", len(fehler))
    for dienst, anzahl in pro_dienst(fehler).items():
        print(f"{dienst}: {anzahl}")
    print("WARN:", len(filtere(beispiel, "WARN")))
```

```text tipp
Der Startteil ruft `filtere(beispiel)` ohne Dienst auf. Dann ist `dienst` `None`, und `e["dienst"] == None` stimmt nie.
```

```text tipp
Ohne Dienst soll jeder Dienst passen: `(dienst is None or e["dienst"] == dienst)`. Die Klammern sind wichtig, weil `and` vor `or` gilt.
```

```python check
zeilen = zeilen_von(ausgabe)
pruefe(zeilen == ['Einträge: 4 Fehler: 3', 'login: 2', 'suche: 1', 'WARN: 1'], f"Die Ausgabe passt noch nicht: {zeilen}")
probe = lade(["1 ERROR a x", "2 WARN a y", "3 ERROR b z", "4 ERROR a w"])
pruefe(len(filtere(probe)) == 3, "filtere ohne Dienst soll alle ERROR-Einträge liefern.")
auswahl = []
for e in filtere(probe, dienst="a"):
    auswahl.append(e["zeit"])
pruefe(auswahl == ["1", "4"], "filtere mit dienst=\"a\" soll nur die ERROR-Einträge von a liefern, nicht die Warnung.")
```

```python loesung
"""logtools: Hilfsfunktionen für Logs aus dem Nachtlauf."""

STANDARD_LEVEL = "ERROR"


def zerlege(zeile):
    """Zerlegt 'Zeit Level Dienst Text' in ein Dictionary."""
    zeit, level, dienst, text = zeile.split(" ", 3)
    return {"zeit": zeit, "level": level, "dienst": dienst, "text": text}


def lade(zeilen):
    """Zerlegt alle nicht leeren Zeilen."""
    ergebnis = []
    for z in zeilen:
        if z.strip():
            ergebnis.append(zerlege(z))
    return ergebnis


def filtere(eintraege, level=STANDARD_LEVEL, dienst=None):
    """Einträge mit diesem Level, auf Wunsch nur von einem Dienst."""
    treffer = []
    for e in eintraege:
        if e["level"] == level and (dienst is None or e["dienst"] == dienst):
            treffer.append(e)
    return treffer


def pro_dienst(eintraege):
    """Zählt die Einträge pro Dienst."""
    zaehler = {}
    for e in eintraege:
        zaehler[e["dienst"]] = zaehler.get(e["dienst"], 0) + 1
    return zaehler


if __name__ == "__main__":
    beispiel = lade([
        "08:00:04 ERROR login Timeout nach 30 s",
        "08:00:09 WARN suche langsam",
        "",
        "08:00:12 ERROR suche HTTP 500",
        "08:00:19 ERROR login Timeout nach 30 s",
    ])
    fehler = filtere(beispiel)
    print("Einträge:", len(beispiel), "Fehler:", len(fehler))
    for dienst, anzahl in pro_dienst(fehler).items():
        print(f"{dienst}: {anzahl}")
    print("WARN:", len(filtere(beispiel, "WARN")))
```

```python falsch
"""logtools: Hilfsfunktionen für Logs aus dem Nachtlauf."""

STANDARD_LEVEL = "ERROR"


def zerlege(zeile):
    """Zerlegt 'Zeit Level Dienst Text' in ein Dictionary."""
    zeit, level, dienst, text = zeile.split(" ", 3)
    return {"zeit": zeit, "level": level, "dienst": dienst, "text": text}


def lade(zeilen):
    """Zerlegt alle nicht leeren Zeilen."""
    ergebnis = []
    for z in zeilen:
        if z.strip():
            ergebnis.append(zerlege(z))
    return ergebnis


def filtere(eintraege, level=STANDARD_LEVEL, dienst=None):
    """Einträge mit diesem Level, auf Wunsch nur von einem Dienst."""
    treffer = []
    for e in eintraege:
        if e["level"] == level and dienst is None or e["dienst"] == dienst:
            treffer.append(e)
    return treffer


def pro_dienst(eintraege):
    """Zählt die Einträge pro Dienst."""
    zaehler = {}
    for e in eintraege:
        zaehler[e["dienst"]] = zaehler.get(e["dienst"], 0) + 1
    return zaehler


if __name__ == "__main__":
    beispiel = lade([
        "08:00:04 ERROR login Timeout nach 30 s",
        "08:00:09 WARN suche langsam",
        "",
        "08:00:12 ERROR suche HTTP 500",
        "08:00:19 ERROR login Timeout nach 30 s",
    ])
    fehler = filtere(beispiel)
    print("Einträge:", len(beispiel), "Fehler:", len(fehler))
    for dienst, anzahl in pro_dienst(fehler).items():
        print(f"{dienst}: {anzahl}")
    print("WARN:", len(filtere(beispiel, "WARN")))
```

```python falsch
"""logtools: Hilfsfunktionen für Logs aus dem Nachtlauf."""

STANDARD_LEVEL = "ERROR"


def zerlege(zeile):
    """Zerlegt 'Zeit Level Dienst Text' in ein Dictionary."""
    zeit, level, dienst, text = zeile.split(" ", 3)
    return {"zeit": zeit, "level": level, "dienst": dienst, "text": text}


def lade(zeilen):
    """Zerlegt alle nicht leeren Zeilen."""
    ergebnis = []
    for z in zeilen:
        if z.strip():
            ergebnis.append(zerlege(z))
    return ergebnis


def filtere(eintraege, level=STANDARD_LEVEL, dienst=None):
    """Einträge mit diesem Level, auf Wunsch nur von einem Dienst."""
    treffer = []
    for e in eintraege:
        if e["level"] == level or dienst is None:
            treffer.append(e)
    return treffer


def pro_dienst(eintraege):
    """Zählt die Einträge pro Dienst."""
    zaehler = {}
    for e in eintraege:
        zaehler[e["dienst"]] = zaehler.get(e["dienst"], 0) + 1
    return zaehler


if __name__ == "__main__":
    beispiel = lade([
        "08:00:04 ERROR login Timeout nach 30 s",
        "08:00:09 WARN suche langsam",
        "",
        "08:00:12 ERROR suche HTTP 500",
        "08:00:19 ERROR login Timeout nach 30 s",
    ])
    fehler = filtere(beispiel)
    print("Einträge:", len(beispiel), "Fehler:", len(fehler))
    for dienst, anzahl in pro_dienst(fehler).items():
        print(f"{dienst}: {anzahl}")
    print("WARN:", len(filtere(beispiel, "WARN")))
```

```markdown merksatz
`None` als Standardwert muss in der Bedingung ausdrücklich behandelt werden: `dienst is None or ...`. Klammern machen klar, was zu `and` gehört.
```

## Kommentare im Log überspringen {id=kommentare-ueberspringen typ=aendern}

Neuere Logdateien enthalten Kommentarzeilen, die mit `#` beginnen. `lade` bricht daran ab.

**Aufgabe:** Ändere `lade` so, dass sie neben leeren Zeilen auch Zeilen überspringt, die mit `#` beginnen. Alles andere bleibt, wie es ist.

```python start
"""logtools: Hilfsfunktionen für Logs aus dem Nachtlauf."""

STANDARD_LEVEL = "ERROR"


def zerlege(zeile):
    """Zerlegt 'Zeit Level Dienst Text' in ein Dictionary."""
    zeit, level, dienst, text = zeile.split(" ", 3)
    return {"zeit": zeit, "level": level, "dienst": dienst, "text": text}


def lade(zeilen):
    """Zerlegt alle nicht leeren Zeilen."""
    ergebnis = []
    for z in zeilen:
        if z.strip():
            ergebnis.append(zerlege(z))
    return ergebnis


def filtere(eintraege, level=STANDARD_LEVEL, dienst=None):
    """Einträge mit diesem Level, auf Wunsch nur von einem Dienst."""
    treffer = []
    for e in eintraege:
        if e["level"] == level and (dienst is None or e["dienst"] == dienst):
            treffer.append(e)
    return treffer


def pro_dienst(eintraege):
    """Zählt die Einträge pro Dienst."""
    zaehler = {}
    for e in eintraege:
        zaehler[e["dienst"]] = zaehler.get(e["dienst"], 0) + 1
    return zaehler


if __name__ == "__main__":
    beispiel = lade([
        "08:00:04 ERROR login Timeout nach 30 s",
        "08:00:09 WARN suche langsam",
        "",
        "08:00:12 ERROR suche HTTP 500",
        "08:00:19 ERROR login Timeout nach 30 s",
    ])
    fehler = filtere(beispiel)
    print("Einträge:", len(beispiel), "Fehler:", len(fehler))
    for dienst, anzahl in pro_dienst(fehler).items():
        print(f"{dienst}: {anzahl}")
    print("WARN:", len(filtere(beispiel, "WARN")))
```

```text tipp
Es ändert sich nur die Bedingung im `if` von `lade`.
```

```text tipp
`if z.strip() and not z.startswith("#")`
```

```python check
zeilen = zeilen_von(ausgabe)
pruefe(zeilen == ['Einträge: 4 Fehler: 3', 'login: 2', 'suche: 1', 'WARN: 1'], "Die Ausgabe des Startteils soll gleich bleiben.")
probe = lade(["# Nachtlauf 11.01.", "08:00:01 INFO a x", "", "# Ende"])
pruefe(len(probe) == 1 and probe[0]["dienst"] == "a", f"lade soll Kommentare und leere Zeilen überspringen, liefert aber {len(probe)} Einträge.")
```

```python loesung
"""logtools: Hilfsfunktionen für Logs aus dem Nachtlauf."""

STANDARD_LEVEL = "ERROR"


def zerlege(zeile):
    """Zerlegt 'Zeit Level Dienst Text' in ein Dictionary."""
    zeit, level, dienst, text = zeile.split(" ", 3)
    return {"zeit": zeit, "level": level, "dienst": dienst, "text": text}


def lade(zeilen):
    """Zerlegt alle nicht leeren Zeilen."""
    ergebnis = []
    for z in zeilen:
        if z.strip() and not z.startswith("#"):
            ergebnis.append(zerlege(z))
    return ergebnis


def filtere(eintraege, level=STANDARD_LEVEL, dienst=None):
    """Einträge mit diesem Level, auf Wunsch nur von einem Dienst."""
    treffer = []
    for e in eintraege:
        if e["level"] == level and (dienst is None or e["dienst"] == dienst):
            treffer.append(e)
    return treffer


def pro_dienst(eintraege):
    """Zählt die Einträge pro Dienst."""
    zaehler = {}
    for e in eintraege:
        zaehler[e["dienst"]] = zaehler.get(e["dienst"], 0) + 1
    return zaehler


if __name__ == "__main__":
    beispiel = lade([
        "08:00:04 ERROR login Timeout nach 30 s",
        "08:00:09 WARN suche langsam",
        "",
        "08:00:12 ERROR suche HTTP 500",
        "08:00:19 ERROR login Timeout nach 30 s",
    ])
    fehler = filtere(beispiel)
    print("Einträge:", len(beispiel), "Fehler:", len(fehler))
    for dienst, anzahl in pro_dienst(fehler).items():
        print(f"{dienst}: {anzahl}")
    print("WARN:", len(filtere(beispiel, "WARN")))
```

```python falsch
"""logtools: Hilfsfunktionen für Logs aus dem Nachtlauf."""

STANDARD_LEVEL = "ERROR"


def zerlege(zeile):
    """Zerlegt 'Zeit Level Dienst Text' in ein Dictionary."""
    zeit, level, dienst, text = zeile.split(" ", 3)
    return {"zeit": zeit, "level": level, "dienst": dienst, "text": text}


def lade(zeilen):
    """Zerlegt alle nicht leeren Zeilen."""
    ergebnis = []
    for z in zeilen:
        if not z.startswith("#"):
            ergebnis.append(zerlege(z))
    return ergebnis


def filtere(eintraege, level=STANDARD_LEVEL, dienst=None):
    """Einträge mit diesem Level, auf Wunsch nur von einem Dienst."""
    treffer = []
    for e in eintraege:
        if e["level"] == level and (dienst is None or e["dienst"] == dienst):
            treffer.append(e)
    return treffer


def pro_dienst(eintraege):
    """Zählt die Einträge pro Dienst."""
    zaehler = {}
    for e in eintraege:
        zaehler[e["dienst"]] = zaehler.get(e["dienst"], 0) + 1
    return zaehler


if __name__ == "__main__":
    beispiel = lade([
        "08:00:04 ERROR login Timeout nach 30 s",
        "08:00:09 WARN suche langsam",
        "",
        "08:00:12 ERROR suche HTTP 500",
        "08:00:19 ERROR login Timeout nach 30 s",
    ])
    fehler = filtere(beispiel)
    print("Einträge:", len(beispiel), "Fehler:", len(fehler))
    for dienst, anzahl in pro_dienst(fehler).items():
        print(f"{dienst}: {anzahl}")
    print("WARN:", len(filtere(beispiel, "WARN")))
```

```python falsch
"""logtools: Hilfsfunktionen für Logs aus dem Nachtlauf."""

STANDARD_LEVEL = "ERROR"


def zerlege(zeile):
    """Zerlegt 'Zeit Level Dienst Text' in ein Dictionary."""
    zeit, level, dienst, text = zeile.split(" ", 3)
    return {"zeit": zeit, "level": level, "dienst": dienst, "text": text}


def lade(zeilen):
    """Zerlegt alle nicht leeren Zeilen."""
    ergebnis = []
    for z in zeilen:
        if z.strip() or not z.startswith("#"):
            ergebnis.append(zerlege(z))
    return ergebnis


def filtere(eintraege, level=STANDARD_LEVEL, dienst=None):
    """Einträge mit diesem Level, auf Wunsch nur von einem Dienst."""
    treffer = []
    for e in eintraege:
        if e["level"] == level and (dienst is None or e["dienst"] == dienst):
            treffer.append(e)
    return treffer


def pro_dienst(eintraege):
    """Zählt die Einträge pro Dienst."""
    zaehler = {}
    for e in eintraege:
        zaehler[e["dienst"]] = zaehler.get(e["dienst"], 0) + 1
    return zaehler


if __name__ == "__main__":
    beispiel = lade([
        "08:00:04 ERROR login Timeout nach 30 s",
        "08:00:09 WARN suche langsam",
        "",
        "08:00:12 ERROR suche HTTP 500",
        "08:00:19 ERROR login Timeout nach 30 s",
    ])
    fehler = filtere(beispiel)
    print("Einträge:", len(beispiel), "Fehler:", len(fehler))
    for dienst, anzahl in pro_dienst(fehler).items():
        print(f"{dienst}: {anzahl}")
    print("WARN:", len(filtere(beispiel, "WARN")))
```

```markdown merksatz
Eine Änderung an einer Stelle im Modul wirkt in jedem Skript, das es importiert. Darum: klein ändern und den Startteil danach laufen lassen.
```

## Neue Funktion: Zeitraum {id=neue-funktion-zeitraum typ=schreiben}

Für Tickets will das Team wissen, wann der erste und der letzte Fehler auftrat.

**Aufgabe:** Ergänze vor dem Startteil die Funktion `zeitraum(eintraege)`.

- Sie gibt ein Tupel aus erster und letzter Zeit zurück, bei einer leeren Liste `None`.
- Im Startteil kommt als letzte Zeile der Zeitraum der Fehler aus `fehler` dazu.
- Die ganze Ausgabe sieht dann so aus:

```text
Einträge: 4 Fehler: 3
login: 2
suche: 1
WARN: 1
Zeitraum: 08:00:04 bis 08:00:19
```

```python start-einstieg
"""logtools: Hilfsfunktionen für Logs aus dem Nachtlauf."""

STANDARD_LEVEL = "ERROR"


def zerlege(zeile):
    """Zerlegt 'Zeit Level Dienst Text' in ein Dictionary."""
    zeit, level, dienst, text = zeile.split(" ", 3)
    return {"zeit": zeit, "level": level, "dienst": dienst, "text": text}


def lade(zeilen):
    """Zerlegt alle nicht leeren Zeilen."""
    ergebnis = []
    for z in zeilen:
        if z.strip():
            ergebnis.append(zerlege(z))
    return ergebnis


def filtere(eintraege, level=STANDARD_LEVEL, dienst=None):
    """Einträge mit diesem Level, auf Wunsch nur von einem Dienst."""
    treffer = []
    for e in eintraege:
        if e["level"] == level and (dienst is None or e["dienst"] == dienst):
            treffer.append(e)
    return treffer


def pro_dienst(eintraege):
    """Zählt die Einträge pro Dienst."""
    zaehler = {}
    for e in eintraege:
        zaehler[e["dienst"]] = zaehler.get(e["dienst"], 0) + 1
    return zaehler


def zeitraum(eintraege):
    """Erste und letzte Zeit, None ohne Einträge."""
    if len(eintraege) == 0:
        return ___
    return eintraege[0]["zeit"], eintraege[___]["zeit"]


if __name__ == "__main__":
    beispiel = lade([
        "08:00:04 ERROR login Timeout nach 30 s",
        "08:00:09 WARN suche langsam",
        "",
        "08:00:12 ERROR suche HTTP 500",
        "08:00:19 ERROR login Timeout nach 30 s",
    ])
    fehler = filtere(beispiel)
    print("Einträge:", len(beispiel), "Fehler:", len(fehler))
    for dienst, anzahl in pro_dienst(fehler).items():
        print(f"{dienst}: {anzahl}")
    print("WARN:", len(filtere(beispiel, "WARN")))
    erste, letzte = zeitraum(fehler)
    print("Zeitraum:", erste, "bis", letzte)
```

```python start
"""logtools: Hilfsfunktionen für Logs aus dem Nachtlauf."""

STANDARD_LEVEL = "ERROR"


def zerlege(zeile):
    """Zerlegt 'Zeit Level Dienst Text' in ein Dictionary."""
    zeit, level, dienst, text = zeile.split(" ", 3)
    return {"zeit": zeit, "level": level, "dienst": dienst, "text": text}


def lade(zeilen):
    """Zerlegt alle nicht leeren Zeilen."""
    ergebnis = []
    for z in zeilen:
        if z.strip():
            ergebnis.append(zerlege(z))
    return ergebnis


def filtere(eintraege, level=STANDARD_LEVEL, dienst=None):
    """Einträge mit diesem Level, auf Wunsch nur von einem Dienst."""
    treffer = []
    for e in eintraege:
        if e["level"] == level and (dienst is None or e["dienst"] == dienst):
            treffer.append(e)
    return treffer


def pro_dienst(eintraege):
    """Zählt die Einträge pro Dienst."""
    zaehler = {}
    for e in eintraege:
        zaehler[e["dienst"]] = zaehler.get(e["dienst"], 0) + 1
    return zaehler


# Ergänze: zeitraum(eintraege)


if __name__ == "__main__":
    beispiel = lade([
        "08:00:04 ERROR login Timeout nach 30 s",
        "08:00:09 WARN suche langsam",
        "",
        "08:00:12 ERROR suche HTTP 500",
        "08:00:19 ERROR login Timeout nach 30 s",
    ])
    fehler = filtere(beispiel)
    print("Einträge:", len(beispiel), "Fehler:", len(fehler))
    for dienst, anzahl in pro_dienst(fehler).items():
        print(f"{dienst}: {anzahl}")
    print("WARN:", len(filtere(beispiel, "WARN")))
    # Ergänze: Zeitraum: <erste> bis <letzte>
```

```python start-sicher
"""logtools: Hilfsfunktionen für Logs aus dem Nachtlauf."""

STANDARD_LEVEL = "ERROR"


def zerlege(zeile):
    """Zerlegt 'Zeit Level Dienst Text' in ein Dictionary."""
    zeit, level, dienst, text = zeile.split(" ", 3)
    return {"zeit": zeit, "level": level, "dienst": dienst, "text": text}


def lade(zeilen):
    """Zerlegt alle nicht leeren Zeilen."""
    ergebnis = []
    for z in zeilen:
        if z.strip():
            ergebnis.append(zerlege(z))
    return ergebnis


def filtere(eintraege, level=STANDARD_LEVEL, dienst=None):
    """Einträge mit diesem Level, auf Wunsch nur von einem Dienst."""
    treffer = []
    for e in eintraege:
        if e["level"] == level and (dienst is None or e["dienst"] == dienst):
            treffer.append(e)
    return treffer


def pro_dienst(eintraege):
    """Zählt die Einträge pro Dienst."""
    zaehler = {}
    for e in eintraege:
        zaehler[e["dienst"]] = zaehler.get(e["dienst"], 0) + 1
    return zaehler


# Ergänze: zeitraum(eintraege)


if __name__ == "__main__":
    beispiel = lade([
        "08:00:04 ERROR login Timeout nach 30 s",
        "08:00:09 WARN suche langsam",
        "",
        "08:00:12 ERROR suche HTTP 500",
        "08:00:19 ERROR login Timeout nach 30 s",
    ])
    fehler = filtere(beispiel)
    # Ergänze: alle Ausgaben, siehe Aufgabe
```

```text tipp
`eintraege[0]` ist der erste Eintrag, `eintraege[-1]` der letzte. Die Zeit steht unter dem Schlüssel `"zeit"`.
```

```text tipp
Zwei Werte gibst du als Tupel zurück: `return erste, letzte`. Im Startteil packst du sie wieder aus: `erste, letzte = zeitraum(fehler)`.
```

```python check
zeilen = zeilen_von(ausgabe)
pruefe(zeilen == ['Einträge: 4 Fehler: 3', 'login: 2', 'suche: 1', 'WARN: 1', 'Zeitraum: 08:00:04 bis 08:00:19'], f"Die Ausgabe passt noch nicht: {zeilen}")
pruefe(zeitraum([]) is None, "zeitraum([]) soll None liefern.")
probe = lade(["1 ERROR a x", "2 WARN a y", "3 ERROR b z", "4 ERROR a w"])
pruefe(zeitraum(probe) == ("1", "4"), f"zeitraum(...) soll ('1', '4') liefern, nicht {zeitraum(probe)!r}.")
pruefe(zeitraum(filtere(probe, "WARN")) == ("2", "2"), "Bei einem einzigen Eintrag sind erste und letzte Zeit gleich.")
```

```python loesung
"""logtools: Hilfsfunktionen für Logs aus dem Nachtlauf."""

STANDARD_LEVEL = "ERROR"


def zerlege(zeile):
    """Zerlegt 'Zeit Level Dienst Text' in ein Dictionary."""
    zeit, level, dienst, text = zeile.split(" ", 3)
    return {"zeit": zeit, "level": level, "dienst": dienst, "text": text}


def lade(zeilen):
    """Zerlegt alle nicht leeren Zeilen."""
    ergebnis = []
    for z in zeilen:
        if z.strip():
            ergebnis.append(zerlege(z))
    return ergebnis


def filtere(eintraege, level=STANDARD_LEVEL, dienst=None):
    """Einträge mit diesem Level, auf Wunsch nur von einem Dienst."""
    treffer = []
    for e in eintraege:
        if e["level"] == level and (dienst is None or e["dienst"] == dienst):
            treffer.append(e)
    return treffer


def pro_dienst(eintraege):
    """Zählt die Einträge pro Dienst."""
    zaehler = {}
    for e in eintraege:
        zaehler[e["dienst"]] = zaehler.get(e["dienst"], 0) + 1
    return zaehler


def zeitraum(eintraege):
    """Erste und letzte Zeit, None ohne Einträge."""
    if len(eintraege) == 0:
        return None
    return eintraege[0]["zeit"], eintraege[-1]["zeit"]


if __name__ == "__main__":
    beispiel = lade([
        "08:00:04 ERROR login Timeout nach 30 s",
        "08:00:09 WARN suche langsam",
        "",
        "08:00:12 ERROR suche HTTP 500",
        "08:00:19 ERROR login Timeout nach 30 s",
    ])
    fehler = filtere(beispiel)
    print("Einträge:", len(beispiel), "Fehler:", len(fehler))
    for dienst, anzahl in pro_dienst(fehler).items():
        print(f"{dienst}: {anzahl}")
    print("WARN:", len(filtere(beispiel, "WARN")))
    erste, letzte = zeitraum(fehler)
    print("Zeitraum:", erste, "bis", letzte)
```

```python falsch
"""logtools: Hilfsfunktionen für Logs aus dem Nachtlauf."""

STANDARD_LEVEL = "ERROR"


def zerlege(zeile):
    """Zerlegt 'Zeit Level Dienst Text' in ein Dictionary."""
    zeit, level, dienst, text = zeile.split(" ", 3)
    return {"zeit": zeit, "level": level, "dienst": dienst, "text": text}


def lade(zeilen):
    """Zerlegt alle nicht leeren Zeilen."""
    ergebnis = []
    for z in zeilen:
        if z.strip():
            ergebnis.append(zerlege(z))
    return ergebnis


def filtere(eintraege, level=STANDARD_LEVEL, dienst=None):
    """Einträge mit diesem Level, auf Wunsch nur von einem Dienst."""
    treffer = []
    for e in eintraege:
        if e["level"] == level and (dienst is None or e["dienst"] == dienst):
            treffer.append(e)
    return treffer


def pro_dienst(eintraege):
    """Zählt die Einträge pro Dienst."""
    zaehler = {}
    for e in eintraege:
        zaehler[e["dienst"]] = zaehler.get(e["dienst"], 0) + 1
    return zaehler


def zeitraum(eintraege):
    """Erste und letzte Zeit, None ohne Einträge."""
    return eintraege[0]["zeit"], eintraege[-1]["zeit"]


if __name__ == "__main__":
    beispiel = lade([
        "08:00:04 ERROR login Timeout nach 30 s",
        "08:00:09 WARN suche langsam",
        "",
        "08:00:12 ERROR suche HTTP 500",
        "08:00:19 ERROR login Timeout nach 30 s",
    ])
    fehler = filtere(beispiel)
    print("Einträge:", len(beispiel), "Fehler:", len(fehler))
    for dienst, anzahl in pro_dienst(fehler).items():
        print(f"{dienst}: {anzahl}")
    print("WARN:", len(filtere(beispiel, "WARN")))
    erste, letzte = zeitraum(fehler)
    print("Zeitraum:", erste, "bis", letzte)
```

```python falsch
"""logtools: Hilfsfunktionen für Logs aus dem Nachtlauf."""

STANDARD_LEVEL = "ERROR"


def zerlege(zeile):
    """Zerlegt 'Zeit Level Dienst Text' in ein Dictionary."""
    zeit, level, dienst, text = zeile.split(" ", 3)
    return {"zeit": zeit, "level": level, "dienst": dienst, "text": text}


def lade(zeilen):
    """Zerlegt alle nicht leeren Zeilen."""
    ergebnis = []
    for z in zeilen:
        if z.strip():
            ergebnis.append(zerlege(z))
    return ergebnis


def filtere(eintraege, level=STANDARD_LEVEL, dienst=None):
    """Einträge mit diesem Level, auf Wunsch nur von einem Dienst."""
    treffer = []
    for e in eintraege:
        if e["level"] == level and (dienst is None or e["dienst"] == dienst):
            treffer.append(e)
    return treffer


def pro_dienst(eintraege):
    """Zählt die Einträge pro Dienst."""
    zaehler = {}
    for e in eintraege:
        zaehler[e["dienst"]] = zaehler.get(e["dienst"], 0) + 1
    return zaehler


def zeitraum(eintraege):
    """Erste und letzte Zeit, None ohne Einträge."""
    if len(eintraege) == 0:
        return None
    return eintraege[0]["zeit"], eintraege[1]["zeit"]


if __name__ == "__main__":
    beispiel = lade([
        "08:00:04 ERROR login Timeout nach 30 s",
        "08:00:09 WARN suche langsam",
        "",
        "08:00:12 ERROR suche HTTP 500",
        "08:00:19 ERROR login Timeout nach 30 s",
    ])
    fehler = filtere(beispiel)
    print("Einträge:", len(beispiel), "Fehler:", len(fehler))
    for dienst, anzahl in pro_dienst(fehler).items():
        print(f"{dienst}: {anzahl}")
    print("WARN:", len(filtere(beispiel, "WARN")))
    erste, letzte = zeitraum(fehler)
    print("Zeitraum:", erste, "bis", letzte)
```

```python falsch
"""logtools: Hilfsfunktionen für Logs aus dem Nachtlauf."""

STANDARD_LEVEL = "ERROR"


def zerlege(zeile):
    """Zerlegt 'Zeit Level Dienst Text' in ein Dictionary."""
    zeit, level, dienst, text = zeile.split(" ", 3)
    return {"zeit": zeit, "level": level, "dienst": dienst, "text": text}


def lade(zeilen):
    """Zerlegt alle nicht leeren Zeilen."""
    ergebnis = []
    for z in zeilen:
        if z.strip():
            ergebnis.append(zerlege(z))
    return ergebnis


def filtere(eintraege, level=STANDARD_LEVEL, dienst=None):
    """Einträge mit diesem Level, auf Wunsch nur von einem Dienst."""
    treffer = []
    for e in eintraege:
        if e["level"] == level and (dienst is None or e["dienst"] == dienst):
            treffer.append(e)
    return treffer


def pro_dienst(eintraege):
    """Zählt die Einträge pro Dienst."""
    zaehler = {}
    for e in eintraege:
        zaehler[e["dienst"]] = zaehler.get(e["dienst"], 0) + 1
    return zaehler


def zeitraum(eintraege):
    """Erste und letzte Zeit, None ohne Einträge."""
    if len(eintraege) == 0:
        return None
    print(eintraege[0]["zeit"], eintraege[-1]["zeit"])


if __name__ == "__main__":
    beispiel = lade([
        "08:00:04 ERROR login Timeout nach 30 s",
        "08:00:09 WARN suche langsam",
        "",
        "08:00:12 ERROR suche HTTP 500",
        "08:00:19 ERROR login Timeout nach 30 s",
    ])
    fehler = filtere(beispiel)
    print("Einträge:", len(beispiel), "Fehler:", len(fehler))
    for dienst, anzahl in pro_dienst(fehler).items():
        print(f"{dienst}: {anzahl}")
    print("WARN:", len(filtere(beispiel, "WARN")))
    print("Zeitraum: 08:00:04 bis 08:00:19")
```

```python richtig
"""logtools: Hilfsfunktionen für Logs aus dem Nachtlauf."""

STANDARD_LEVEL = "ERROR"


def zerlege(zeile):
    """Zerlegt 'Zeit Level Dienst Text' in ein Dictionary."""
    zeit, level, dienst, text = zeile.split(" ", 3)
    return {"zeit": zeit, "level": level, "dienst": dienst, "text": text}


def lade(zeilen):
    """Zerlegt alle nicht leeren Zeilen."""
    ergebnis = []
    for z in zeilen:
        if z.strip():
            ergebnis.append(zerlege(z))
    return ergebnis


def filtere(eintraege, level=STANDARD_LEVEL, dienst=None):
    """Einträge mit diesem Level, auf Wunsch nur von einem Dienst."""
    treffer = []
    for e in eintraege:
        if e["level"] == level and (dienst is None or e["dienst"] == dienst):
            treffer.append(e)
    return treffer


def pro_dienst(eintraege):
    """Zählt die Einträge pro Dienst."""
    zaehler = {}
    for e in eintraege:
        zaehler[e["dienst"]] = zaehler.get(e["dienst"], 0) + 1
    return zaehler


def zeitraum(eintraege):
    if not eintraege:
        return None
    zeiten = []
    for e in eintraege:
        zeiten.append(e["zeit"])
    return (zeiten[0], zeiten[-1])


if __name__ == "__main__":
    beispiel = lade([
        "08:00:04 ERROR login Timeout nach 30 s",
        "08:00:09 WARN suche langsam",
        "",
        "08:00:12 ERROR suche HTTP 500",
        "08:00:19 ERROR login Timeout nach 30 s",
    ])
    fehler = filtere(beispiel)
    print("Einträge:", len(beispiel), "Fehler:", len(fehler))
    for dienst, anzahl in pro_dienst(fehler).items():
        print(f"{dienst}: {anzahl}")
    print("WARN:", len(filtere(beispiel, "WARN")))
    von, bis = zeitraum(fehler)
    print(f"Zeitraum: {von} bis {bis}")
```

```markdown merksatz
Ein Modul wächst um neue Funktionen, bestehende bleiben unverändert. Was die neue Funktion bei leeren Daten liefert, legst du von Anfang an fest.
```

## Herausforderung: Bericht als Text {id=herausforderung-bericht-als-text typ=schreiben niveau=sicher}

Andere Skripte wollen den Bericht als Text bekommen, etwa für eine E-Mail, statt ihn selbst zusammenzubauen.

**Aufgabe:** Ergänze vor dem Startteil `bericht(eintraege, level=STANDARD_LEVEL)`. Sie gibt einen mehrzeiligen Text zurück, zum Beispiel für die Beispieldaten:

```text
ERROR: 3 von 4 Einträgen
- login: 2
- suche: 1
```

Die Dienste stehen nach Häufigkeit sortiert. Ohne Treffer bleibt nur die erste Zeile. Gib im Startteil als letztes `print(bericht(beispiel))` aus. Nutze die vorhandenen Funktionen.

```python start
"""logtools: Hilfsfunktionen für Logs aus dem Nachtlauf."""

STANDARD_LEVEL = "ERROR"


def zerlege(zeile):
    """Zerlegt 'Zeit Level Dienst Text' in ein Dictionary."""
    zeit, level, dienst, text = zeile.split(" ", 3)
    return {"zeit": zeit, "level": level, "dienst": dienst, "text": text}


def lade(zeilen):
    """Zerlegt alle nicht leeren Zeilen."""
    ergebnis = []
    for z in zeilen:
        if z.strip():
            ergebnis.append(zerlege(z))
    return ergebnis


def filtere(eintraege, level=STANDARD_LEVEL, dienst=None):
    """Einträge mit diesem Level, auf Wunsch nur von einem Dienst."""
    treffer = []
    for e in eintraege:
        if e["level"] == level and (dienst is None or e["dienst"] == dienst):
            treffer.append(e)
    return treffer


def pro_dienst(eintraege):
    """Zählt die Einträge pro Dienst."""
    zaehler = {}
    for e in eintraege:
        zaehler[e["dienst"]] = zaehler.get(e["dienst"], 0) + 1
    return zaehler


# Ergänze: bericht(eintraege, level=STANDARD_LEVEL)


if __name__ == "__main__":
    beispiel = lade([
        "08:00:04 ERROR login Timeout nach 30 s",
        "08:00:09 WARN suche langsam",
        "",
        "08:00:12 ERROR suche HTTP 500",
        "08:00:19 ERROR login Timeout nach 30 s",
    ])
    fehler = filtere(beispiel)
    print("Einträge:", len(beispiel), "Fehler:", len(fehler))
    for dienst, anzahl in pro_dienst(fehler).items():
        print(f"{dienst}: {anzahl}")
    print("WARN:", len(filtere(beispiel, "WARN")))
```

```text tipp
Sammle die Zeilen in einer Liste und verbinde sie am Ende mit `"\n".join(zeilen)` zu einem Text mit Zeilenumbrüchen.
```

```text tipp
`filtere(eintraege, level)` liefert die Treffer, `pro_dienst(treffer).items()` die Dienste mit ihrer Anzahl.
```

```python check
zeilen = zeilen_von(ausgabe)
pruefe(zeilen == ['Einträge: 4 Fehler: 3', 'login: 2', 'suche: 1', 'WARN: 1', 'ERROR: 3 von 4 Einträgen', '- login: 2', '- suche: 1'], f"Die Ausgabe passt noch nicht: {zeilen}")
probe = lade(["1 ERROR a x", "2 WARN a y", "3 ERROR b z", "4 ERROR a w"])
pruefe(bericht(probe) == "ERROR: 3 von 4 Einträgen\n- a: 2\n- b: 1", f"bericht(...) liefert {bericht(probe)!r}.")
pruefe(bericht(probe, "WARN") == "WARN: 1 von 4 Einträgen\n- a: 1", "Mit level=\"WARN\" soll der Bericht die Warnungen zeigen.")
pruefe(bericht(probe, "DEBUG") == "DEBUG: 0 von 4 Einträgen", "Ohne Treffer soll nur die erste Zeile bleiben.")
```

```python loesung
"""logtools: Hilfsfunktionen für Logs aus dem Nachtlauf."""

STANDARD_LEVEL = "ERROR"


def zerlege(zeile):
    """Zerlegt 'Zeit Level Dienst Text' in ein Dictionary."""
    zeit, level, dienst, text = zeile.split(" ", 3)
    return {"zeit": zeit, "level": level, "dienst": dienst, "text": text}


def lade(zeilen):
    """Zerlegt alle nicht leeren Zeilen."""
    ergebnis = []
    for z in zeilen:
        if z.strip():
            ergebnis.append(zerlege(z))
    return ergebnis


def filtere(eintraege, level=STANDARD_LEVEL, dienst=None):
    """Einträge mit diesem Level, auf Wunsch nur von einem Dienst."""
    treffer = []
    for e in eintraege:
        if e["level"] == level and (dienst is None or e["dienst"] == dienst):
            treffer.append(e)
    return treffer


def pro_dienst(eintraege):
    """Zählt die Einträge pro Dienst."""
    zaehler = {}
    for e in eintraege:
        zaehler[e["dienst"]] = zaehler.get(e["dienst"], 0) + 1
    return zaehler


def bericht(eintraege, level=STANDARD_LEVEL):
    """Kurzer Bericht für ein Level als Text."""
    treffer = filtere(eintraege, level)
    zeilen = [f"{level}: {len(treffer)} von {len(eintraege)} Einträgen"]
    for dienst, anzahl in pro_dienst(treffer).items():
        zeilen.append(f"- {dienst}: {anzahl}")
    return "\n".join(zeilen)


if __name__ == "__main__":
    beispiel = lade([
        "08:00:04 ERROR login Timeout nach 30 s",
        "08:00:09 WARN suche langsam",
        "",
        "08:00:12 ERROR suche HTTP 500",
        "08:00:19 ERROR login Timeout nach 30 s",
    ])
    fehler = filtere(beispiel)
    print("Einträge:", len(beispiel), "Fehler:", len(fehler))
    for dienst, anzahl in pro_dienst(fehler).items():
        print(f"{dienst}: {anzahl}")
    print("WARN:", len(filtere(beispiel, "WARN")))
    print(bericht(beispiel))
```

```python falsch
"""logtools: Hilfsfunktionen für Logs aus dem Nachtlauf."""

STANDARD_LEVEL = "ERROR"


def zerlege(zeile):
    """Zerlegt 'Zeit Level Dienst Text' in ein Dictionary."""
    zeit, level, dienst, text = zeile.split(" ", 3)
    return {"zeit": zeit, "level": level, "dienst": dienst, "text": text}


def lade(zeilen):
    """Zerlegt alle nicht leeren Zeilen."""
    ergebnis = []
    for z in zeilen:
        if z.strip():
            ergebnis.append(zerlege(z))
    return ergebnis


def filtere(eintraege, level=STANDARD_LEVEL, dienst=None):
    """Einträge mit diesem Level, auf Wunsch nur von einem Dienst."""
    treffer = []
    for e in eintraege:
        if e["level"] == level and (dienst is None or e["dienst"] == dienst):
            treffer.append(e)
    return treffer


def pro_dienst(eintraege):
    """Zählt die Einträge pro Dienst."""
    zaehler = {}
    for e in eintraege:
        zaehler[e["dienst"]] = zaehler.get(e["dienst"], 0) + 1
    return zaehler


def bericht(eintraege, level=STANDARD_LEVEL):
    """Kurzer Bericht für ein Level als Text."""
    treffer = filtere(eintraege)
    zeilen = [f"{level}: {len(treffer)} von {len(eintraege)} Einträgen"]
    for dienst, anzahl in pro_dienst(treffer).items():
        zeilen.append(f"- {dienst}: {anzahl}")
    return "\n".join(zeilen)


if __name__ == "__main__":
    beispiel = lade([
        "08:00:04 ERROR login Timeout nach 30 s",
        "08:00:09 WARN suche langsam",
        "",
        "08:00:12 ERROR suche HTTP 500",
        "08:00:19 ERROR login Timeout nach 30 s",
    ])
    fehler = filtere(beispiel)
    print("Einträge:", len(beispiel), "Fehler:", len(fehler))
    for dienst, anzahl in pro_dienst(fehler).items():
        print(f"{dienst}: {anzahl}")
    print("WARN:", len(filtere(beispiel, "WARN")))
    print(bericht(beispiel))
```

```python falsch
"""logtools: Hilfsfunktionen für Logs aus dem Nachtlauf."""

STANDARD_LEVEL = "ERROR"


def zerlege(zeile):
    """Zerlegt 'Zeit Level Dienst Text' in ein Dictionary."""
    zeit, level, dienst, text = zeile.split(" ", 3)
    return {"zeit": zeit, "level": level, "dienst": dienst, "text": text}


def lade(zeilen):
    """Zerlegt alle nicht leeren Zeilen."""
    ergebnis = []
    for z in zeilen:
        if z.strip():
            ergebnis.append(zerlege(z))
    return ergebnis


def filtere(eintraege, level=STANDARD_LEVEL, dienst=None):
    """Einträge mit diesem Level, auf Wunsch nur von einem Dienst."""
    treffer = []
    for e in eintraege:
        if e["level"] == level and (dienst is None or e["dienst"] == dienst):
            treffer.append(e)
    return treffer


def pro_dienst(eintraege):
    """Zählt die Einträge pro Dienst."""
    zaehler = {}
    for e in eintraege:
        zaehler[e["dienst"]] = zaehler.get(e["dienst"], 0) + 1
    return zaehler


def bericht(eintraege, level=STANDARD_LEVEL):
    """Kurzer Bericht für ein Level als Text."""
    treffer = filtere(eintraege, level)
    zeilen = [f"{level}: {len(treffer)} von {len(eintraege)} Einträgen"]
    for dienst, anzahl in pro_dienst(treffer).items():
        zeilen.append(f"- {dienst}: {anzahl}")
    print("\n".join(zeilen))


if __name__ == "__main__":
    beispiel = lade([
        "08:00:04 ERROR login Timeout nach 30 s",
        "08:00:09 WARN suche langsam",
        "",
        "08:00:12 ERROR suche HTTP 500",
        "08:00:19 ERROR login Timeout nach 30 s",
    ])
    fehler = filtere(beispiel)
    print("Einträge:", len(beispiel), "Fehler:", len(fehler))
    for dienst, anzahl in pro_dienst(fehler).items():
        print(f"{dienst}: {anzahl}")
    print("WARN:", len(filtere(beispiel, "WARN")))
    bericht(beispiel)
```

```python falsch
"""logtools: Hilfsfunktionen für Logs aus dem Nachtlauf."""

STANDARD_LEVEL = "ERROR"


def zerlege(zeile):
    """Zerlegt 'Zeit Level Dienst Text' in ein Dictionary."""
    zeit, level, dienst, text = zeile.split(" ", 3)
    return {"zeit": zeit, "level": level, "dienst": dienst, "text": text}


def lade(zeilen):
    """Zerlegt alle nicht leeren Zeilen."""
    ergebnis = []
    for z in zeilen:
        if z.strip():
            ergebnis.append(zerlege(z))
    return ergebnis


def filtere(eintraege, level=STANDARD_LEVEL, dienst=None):
    """Einträge mit diesem Level, auf Wunsch nur von einem Dienst."""
    treffer = []
    for e in eintraege:
        if e["level"] == level and (dienst is None or e["dienst"] == dienst):
            treffer.append(e)
    return treffer


def pro_dienst(eintraege):
    """Zählt die Einträge pro Dienst."""
    zaehler = {}
    for e in eintraege:
        zaehler[e["dienst"]] = zaehler.get(e["dienst"], 0) + 1
    return zaehler


def bericht(eintraege, level=STANDARD_LEVEL):
    """Kurzer Bericht für ein Level als Text."""
    treffer = filtere(eintraege, level)
    zeilen = [f"{level}: {len(treffer)} von {len(treffer)} Einträgen"]
    for dienst, anzahl in pro_dienst(treffer).items():
        zeilen.append(f"- {dienst}: {anzahl}")
    return "\n".join(zeilen)


if __name__ == "__main__":
    beispiel = lade([
        "08:00:04 ERROR login Timeout nach 30 s",
        "08:00:09 WARN suche langsam",
        "",
        "08:00:12 ERROR suche HTTP 500",
        "08:00:19 ERROR login Timeout nach 30 s",
    ])
    fehler = filtere(beispiel)
    print("Einträge:", len(beispiel), "Fehler:", len(fehler))
    for dienst, anzahl in pro_dienst(fehler).items():
        print(f"{dienst}: {anzahl}")
    print("WARN:", len(filtere(beispiel, "WARN")))
    print(bericht(beispiel))
```

```python richtig
"""logtools: Hilfsfunktionen für Logs aus dem Nachtlauf."""

STANDARD_LEVEL = "ERROR"


def zerlege(zeile):
    """Zerlegt 'Zeit Level Dienst Text' in ein Dictionary."""
    zeit, level, dienst, text = zeile.split(" ", 3)
    return {"zeit": zeit, "level": level, "dienst": dienst, "text": text}


def lade(zeilen):
    """Zerlegt alle nicht leeren Zeilen."""
    ergebnis = []
    for z in zeilen:
        if z.strip():
            ergebnis.append(zerlege(z))
    return ergebnis


def filtere(eintraege, level=STANDARD_LEVEL, dienst=None):
    """Einträge mit diesem Level, auf Wunsch nur von einem Dienst."""
    treffer = []
    for e in eintraege:
        if e["level"] == level and (dienst is None or e["dienst"] == dienst):
            treffer.append(e)
    return treffer


def pro_dienst(eintraege):
    """Zählt die Einträge pro Dienst."""
    zaehler = {}
    for e in eintraege:
        zaehler[e["dienst"]] = zaehler.get(e["dienst"], 0) + 1
    return zaehler


def bericht(eintraege, level=STANDARD_LEVEL):
    treffer = filtere(eintraege, level)
    text = f"{level}: {len(treffer)} von {len(eintraege)} Einträgen"
    for dienst, anzahl in pro_dienst(treffer).items():
        text += f"\n- {dienst}: {anzahl}"
    return text


if __name__ == "__main__":
    beispiel = lade([
        "08:00:04 ERROR login Timeout nach 30 s",
        "08:00:09 WARN suche langsam",
        "",
        "08:00:12 ERROR suche HTTP 500",
        "08:00:19 ERROR login Timeout nach 30 s",
    ])
    fehler = filtere(beispiel)
    print("Einträge:", len(beispiel), "Fehler:", len(fehler))
    for dienst, anzahl in pro_dienst(fehler).items():
        print(f"{dienst}: {anzahl}")
    print("WARN:", len(filtere(beispiel, "WARN")))
    print(bericht(beispiel))
```

```markdown merksatz
Eine Funktion, die Text zurückgibt statt ihn auszugeben, lässt dem Aufrufer die Wahl: drucken, in eine Datei schreiben oder per E-Mail schicken.
```

## Wofür in Robot Framework? {id=wofuer-in-robot-framework typ=robot}

Genau so ein Modul bindest du in Robot Framework als Library ein. Jede Funktion wird ein Keyword:

```robot
*** Settings ***
Library    logtools.py

*** Test Cases ***
Nachtlauf hat höchstens zwei Login-Fehler
    ${eintraege}=    Lade    ${LOGZEILEN}
    ${login}=    Filtere    ${eintraege}    dienst=login
    ${anzahl}=    Get Length    ${login}
    Should Be True    ${anzahl} <= 2
```

`dienst=login` ist ein Argument mit Namen wie in Python, der Standardwert `level="ERROR"` greift von selbst. Die Beschreibungen in dreifachen Anführungszeichen erscheinen in der Keyword-Dokumentation, die `libdoc` aus dem Modul erzeugt. Ein gut geschriebenes Modul ist damit schon eine fertige Robot-Library.

## Wiederholung {typ=karten}

```python karte
def f(werte, grenze=2):
    ergebnis = []
    for w in werte:
        if w > grenze:
            ergebnis.append(w)
    return ergebnis
print(f([1, 3, 5]), f([1, 3, 5], 4))
```

```python karte
zaehler = {}
for d in ["a", "b", "a"]:
    zaehler[d] = zaehler.get(d, 0) + 1
print(zaehler)
```
