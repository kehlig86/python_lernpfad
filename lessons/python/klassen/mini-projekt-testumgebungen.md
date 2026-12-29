---
titel: "Mini-Projekt: Klasse für Testumgebungen"
art: projekt
dauer_min: 30
version: 1
fuehrt_ein: []
ziele:
  - Ein Modul mit einer dataclass und einer Verwaltungsklasse lesen und seine Ausgabe vorhersagen
  - Einen Fehler durch vertauschte Argumente finden und mit Namen beheben
  - Die Verwaltungsklasse um Methoden für Übersicht und Speichern erweitern
---

## Ein Klassenmodul übernehmen {id=klassenmodul-uebernehmen typ=info niveau=einstieg}

Das Team pflegt seine Testumgebungen bisher in verstreuten Dictionaries. Ein Kollege hat dafür ein Modul mit zwei Klassen gebaut, das du jetzt übernimmst. So gehst du vor:

1. **Klassen überfliegen.** Welche speichert nur Daten, welche hat Zustand und Methoden?
2. **Den Startteil lesen.** Er lädt drei Umgebungen aus JSON und fragt sie ab.
3. **Erst vorhersagen, dann ändern.**

Alles in diesem Modul kennst du aus den bisherigen Python-Lektionen.

## Das Modul lesen {id=das-modul-lesen typ=info}

Das Modul hat zwei Klassen mit verschiedenen Aufgaben.

```python
"""umgebungen: verwaltet die Testumgebungen des Teams."""
import json
from dataclasses import dataclass, field


@dataclass
class Umgebung:
    name: str
    url: str
    timeout: int = 30
    tags: list = field(default_factory=list)

    def ist_produktion(self):
        return "prod" in self.tags


class Verwaltung:
    """Sammelt Umgebungen und findet sie nach Name oder Tag."""

    def __init__(self):
        self.umgebungen = {}

    def hinzufuegen(self, umgebung):
        if umgebung.name in self.umgebungen:
            raise ValueError(f"Umgebung gibt es schon: {umgebung.name}")
        self.umgebungen[umgebung.name] = umgebung

    def hole(self, name):
        if name not in self.umgebungen:
            raise ValueError(f"Unbekannte Umgebung: {name}")
        return self.umgebungen[name]

    def mit_tag(self, tag):
        ergebnis = []
        for u in self.umgebungen.values():
            if tag in u.tags:
                ergebnis.append(u.name)
        return ergebnis

    def lade_json(self, text):
        for e in json.loads(text):
            umgebung = Umgebung(e["name"], e["url"], e.get("timeout", 30), e.get("tags", []))
            self.hinzufuegen(umgebung)


if __name__ == "__main__":
    DATEN = """[
      {"name": "dev", "url": "https://dev.example.com", "tags": ["intern"]},
      {"name": "test", "url": "https://test.example.com", "timeout": 60, "tags": ["intern", "nachtlauf"]},
      {"name": "prod", "url": "https://example.com", "timeout": 10, "tags": ["prod"]}
    ]"""
    verwaltung = Verwaltung()
    verwaltung.lade_json(DATEN)
    print(len(verwaltung.umgebungen), "Umgebungen")
    print("Intern:", verwaltung.mit_tag("intern"))
    test = verwaltung.hole("test")
    print(test.url, test.timeout, test.ist_produktion())
    try:
        verwaltung.hole("stage")
    except ValueError as fehler:
        print("Fehler:", fehler)
```

- `Umgebung` ist eine **dataclass**: Name, URL, Timeout und Tags, dazu die Methode `ist_produktion`.
- `Verwaltung` ist eine **normale Klasse mit Zustand**: Sie hält ein Dictionary von Name auf `Umgebung`.
- `hinzufuegen` lehnt doppelte Namen ab, `hole` unbekannte. Beide melden das mit `ValueError`.
- `mit_tag` sucht über alle Umgebungen, `lade_json` baut aus einer JSON-Liste die Objekte.

```markdown hintergrund
Warum ein Dictionary von Name auf Objekt statt einer Liste? `hole("test")` findet die Umgebung direkt, ohne alle durchzugehen, und ein doppelter Name fällt mit einem einzigen `in` auf.

Warum zwei Klassen? `Umgebung` beschreibt **eine** Sache und ändert sich kaum: Das ist der Fall für die dataclass. `Verwaltung` hat Regeln und einen Bestand, der wächst: Das ist der Fall für eine Klasse mit Methoden.

`self.umgebungen.values()` liefert die Werte eines Dictionaries, hier die `Umgebung`-Objekte.
```

## Was gibt das Modul aus? {id=was-gibt-das-modul-aus typ=vorhersage}

Tippe die komplette Ausgabe des Startteils ein.

```python code
"""umgebungen: verwaltet die Testumgebungen des Teams."""
import json
from dataclasses import dataclass, field


@dataclass
class Umgebung:
    name: str
    url: str
    timeout: int = 30
    tags: list = field(default_factory=list)

    def ist_produktion(self):
        return "prod" in self.tags


class Verwaltung:
    """Sammelt Umgebungen und findet sie nach Name oder Tag."""

    def __init__(self):
        self.umgebungen = {}

    def hinzufuegen(self, umgebung):
        if umgebung.name in self.umgebungen:
            raise ValueError(f"Umgebung gibt es schon: {umgebung.name}")
        self.umgebungen[umgebung.name] = umgebung

    def hole(self, name):
        if name not in self.umgebungen:
            raise ValueError(f"Unbekannte Umgebung: {name}")
        return self.umgebungen[name]

    def mit_tag(self, tag):
        ergebnis = []
        for u in self.umgebungen.values():
            if tag in u.tags:
                ergebnis.append(u.name)
        return ergebnis

    def lade_json(self, text):
        for e in json.loads(text):
            umgebung = Umgebung(e["name"], e["url"], e.get("timeout", 30), e.get("tags", []))
            self.hinzufuegen(umgebung)


if __name__ == "__main__":
    DATEN = """[
      {"name": "dev", "url": "https://dev.example.com", "tags": ["intern"]},
      {"name": "test", "url": "https://test.example.com", "timeout": 60, "tags": ["intern", "nachtlauf"]},
      {"name": "prod", "url": "https://example.com", "timeout": 10, "tags": ["prod"]}
    ]"""
    verwaltung = Verwaltung()
    verwaltung.lade_json(DATEN)
    print(len(verwaltung.umgebungen), "Umgebungen")
    print("Intern:", verwaltung.mit_tag("intern"))
    test = verwaltung.hole("test")
    print(test.url, test.timeout, test.ist_produktion())
    try:
        verwaltung.hole("stage")
    except ValueError as fehler:
        print("Fehler:", fehler)
```

```text denkfehler
3 Umgebungen
Intern: ['dev', 'test']
https://test.example.com 30 False
Fehler: Unbekannte Umgebung: stage
---
Für `test` steht in den Daten `"timeout": 60`. Der Standardwert 30 greift nur, wenn nichts angegeben ist.
```

```text denkfehler
3 Umgebungen
Intern: ['dev']
https://test.example.com 60 False
Fehler: Unbekannte Umgebung: stage
---
`test` hat zwei Tags, darunter `intern`. `tag in u.tags` findet es in der Liste.
```

```markdown erklaerung
Drei Umgebungen, zwei davon mit dem Tag `intern`. `test` hat den Timeout 60 und kein Tag `prod`. `stage` gibt es nicht, `hole` meldet das.
```

## Eine Umgebung allein {id=eine-umgebung-allein typ=vorhersage niveau=einstieg}

Was gibt dieser Ausschnitt aus?

```python code
from dataclasses import dataclass, field

@dataclass
class Umgebung:
    name: str
    url: str
    timeout: int = 30
    tags: list = field(default_factory=list)

    def ist_produktion(self):
        return "prod" in self.tags

dev = Umgebung("dev", "https://dev.example.com")
prod = Umgebung("prod", "https://example.com", 10, ["prod"])
print(dev.timeout, dev.tags, dev.ist_produktion())
print(prod.ist_produktion())
```

```text denkfehler
30 None False
True
---
`tags` hat als Standard eine neue leere Liste, nicht `None`.
```

```text denkfehler
30 [] False
False
---
`prod` hat das Tag `"prod"` in seiner Liste, also liefert `ist_produktion()` `True`.
```

```markdown erklaerung
`dev` bekommt die Standardwerte 30 und `[]`. Nur `prod` hat das Tag `prod`.
```

## Fehler finden: vertauschte Argumente {id=fehler-finden-vertauscht typ=bug}

In einer älteren Fassung von `lade_json` bricht der Startteil bei `mit_tag` mit einem `TypeError` ab.

**Aufgabe:** Führe den Code aus. Prüfe in `lade_json`, welcher Wert bei welchem Feld von `Umgebung` landet, und repariere die Zeile. Am sichersten sind Argumente mit Namen.

```python start
"""umgebungen: verwaltet die Testumgebungen des Teams."""
import json
from dataclasses import dataclass, field


@dataclass
class Umgebung:
    name: str
    url: str
    timeout: int = 30
    tags: list = field(default_factory=list)

    def ist_produktion(self):
        return "prod" in self.tags


class Verwaltung:
    """Sammelt Umgebungen und findet sie nach Name oder Tag."""

    def __init__(self):
        self.umgebungen = {}

    def hinzufuegen(self, umgebung):
        if umgebung.name in self.umgebungen:
            raise ValueError(f"Umgebung gibt es schon: {umgebung.name}")
        self.umgebungen[umgebung.name] = umgebung

    def hole(self, name):
        if name not in self.umgebungen:
            raise ValueError(f"Unbekannte Umgebung: {name}")
        return self.umgebungen[name]

    def mit_tag(self, tag):
        ergebnis = []
        for u in self.umgebungen.values():
            if tag in u.tags:
                ergebnis.append(u.name)
        return ergebnis

    def lade_json(self, text):
        for e in json.loads(text):
            umgebung = Umgebung(e["name"], e["url"], e.get("tags", []), e.get("timeout", 30))
            self.hinzufuegen(umgebung)


if __name__ == "__main__":
    DATEN = """[
      {"name": "dev", "url": "https://dev.example.com", "tags": ["intern"]},
      {"name": "test", "url": "https://test.example.com", "timeout": 60, "tags": ["intern", "nachtlauf"]},
      {"name": "prod", "url": "https://example.com", "timeout": 10, "tags": ["prod"]}
    ]"""
    verwaltung = Verwaltung()
    verwaltung.lade_json(DATEN)
    print(len(verwaltung.umgebungen), "Umgebungen")
    print("Intern:", verwaltung.mit_tag("intern"))
    test = verwaltung.hole("test")
    print(test.url, test.timeout, test.ist_produktion())
    try:
        verwaltung.hole("stage")
    except ValueError as fehler:
        print("Fehler:", fehler)
```

```text tipp
Die Felder von `Umgebung` stehen in der Reihenfolge `name`, `url`, `timeout`, `tags`. In der Zeile kommen die Tags an dritter Stelle, also im Feld `timeout` an.
```

```text tipp
Mit Namen kann die Reihenfolge nicht mehr verrutschen: `Umgebung(name=e["name"], url=e["url"], timeout=e.get("timeout", 30), tags=e.get("tags", []))`.
```

```python check
zeilen = zeilen_von(ausgabe)
pruefe(zeilen == ['3 Umgebungen', "Intern: ['dev', 'test']", 'https://test.example.com 60 False', 'Fehler: Unbekannte Umgebung: stage'], f"Die Ausgabe passt noch nicht: {zeilen}")
v = Verwaltung()
v.lade_json('[{"name": "a", "url": "u"}, {"name": "b", "url": "w", "timeout": 5, "tags": ["x"]}]')
pruefe(v.hole("a") == Umgebung("a", "u", 30, []), "Ohne Angaben sollen Timeout 30 und keine Tags gelten.")
pruefe(v.hole("b") == Umgebung("b", "w", 5, ["x"]), "Timeout und Tags sollen in den richtigen Feldern landen.")
```

```python loesung
"""umgebungen: verwaltet die Testumgebungen des Teams."""
import json
from dataclasses import dataclass, field


@dataclass
class Umgebung:
    name: str
    url: str
    timeout: int = 30
    tags: list = field(default_factory=list)

    def ist_produktion(self):
        return "prod" in self.tags


class Verwaltung:
    """Sammelt Umgebungen und findet sie nach Name oder Tag."""

    def __init__(self):
        self.umgebungen = {}

    def hinzufuegen(self, umgebung):
        if umgebung.name in self.umgebungen:
            raise ValueError(f"Umgebung gibt es schon: {umgebung.name}")
        self.umgebungen[umgebung.name] = umgebung

    def hole(self, name):
        if name not in self.umgebungen:
            raise ValueError(f"Unbekannte Umgebung: {name}")
        return self.umgebungen[name]

    def mit_tag(self, tag):
        ergebnis = []
        for u in self.umgebungen.values():
            if tag in u.tags:
                ergebnis.append(u.name)
        return ergebnis

    def lade_json(self, text):
        for e in json.loads(text):
            umgebung = Umgebung(name=e["name"], url=e["url"], timeout=e.get("timeout", 30), tags=e.get("tags", []))
            self.hinzufuegen(umgebung)


if __name__ == "__main__":
    DATEN = """[
      {"name": "dev", "url": "https://dev.example.com", "tags": ["intern"]},
      {"name": "test", "url": "https://test.example.com", "timeout": 60, "tags": ["intern", "nachtlauf"]},
      {"name": "prod", "url": "https://example.com", "timeout": 10, "tags": ["prod"]}
    ]"""
    verwaltung = Verwaltung()
    verwaltung.lade_json(DATEN)
    print(len(verwaltung.umgebungen), "Umgebungen")
    print("Intern:", verwaltung.mit_tag("intern"))
    test = verwaltung.hole("test")
    print(test.url, test.timeout, test.ist_produktion())
    try:
        verwaltung.hole("stage")
    except ValueError as fehler:
        print("Fehler:", fehler)
```

```python falsch
"""umgebungen: verwaltet die Testumgebungen des Teams."""
import json
from dataclasses import dataclass, field


@dataclass
class Umgebung:
    name: str
    url: str
    timeout: int = 30
    tags: list = field(default_factory=list)

    def ist_produktion(self):
        return "prod" in self.tags


class Verwaltung:
    """Sammelt Umgebungen und findet sie nach Name oder Tag."""

    def __init__(self):
        self.umgebungen = {}

    def hinzufuegen(self, umgebung):
        if umgebung.name in self.umgebungen:
            raise ValueError(f"Umgebung gibt es schon: {umgebung.name}")
        self.umgebungen[umgebung.name] = umgebung

    def hole(self, name):
        if name not in self.umgebungen:
            raise ValueError(f"Unbekannte Umgebung: {name}")
        return self.umgebungen[name]

    def mit_tag(self, tag):
        ergebnis = []
        for u in self.umgebungen.values():
            if tag in u.tags:
                ergebnis.append(u.name)
        return ergebnis

    def lade_json(self, text):
        for e in json.loads(text):
            umgebung = Umgebung(e["name"], e["url"], e.get("timeout", 30))
            self.hinzufuegen(umgebung)


if __name__ == "__main__":
    DATEN = """[
      {"name": "dev", "url": "https://dev.example.com", "tags": ["intern"]},
      {"name": "test", "url": "https://test.example.com", "timeout": 60, "tags": ["intern", "nachtlauf"]},
      {"name": "prod", "url": "https://example.com", "timeout": 10, "tags": ["prod"]}
    ]"""
    verwaltung = Verwaltung()
    verwaltung.lade_json(DATEN)
    print(len(verwaltung.umgebungen), "Umgebungen")
    print("Intern:", verwaltung.mit_tag("intern"))
    test = verwaltung.hole("test")
    print(test.url, test.timeout, test.ist_produktion())
    try:
        verwaltung.hole("stage")
    except ValueError as fehler:
        print("Fehler:", fehler)
```

```python falsch
"""umgebungen: verwaltet die Testumgebungen des Teams."""
import json
from dataclasses import dataclass, field


@dataclass
class Umgebung:
    name: str
    url: str
    timeout: int = 30
    tags: list = field(default_factory=list)

    def ist_produktion(self):
        return "prod" in self.tags


class Verwaltung:
    """Sammelt Umgebungen und findet sie nach Name oder Tag."""

    def __init__(self):
        self.umgebungen = {}

    def hinzufuegen(self, umgebung):
        if umgebung.name in self.umgebungen:
            raise ValueError(f"Umgebung gibt es schon: {umgebung.name}")
        self.umgebungen[umgebung.name] = umgebung

    def hole(self, name):
        if name not in self.umgebungen:
            raise ValueError(f"Unbekannte Umgebung: {name}")
        return self.umgebungen[name]

    def mit_tag(self, tag):
        ergebnis = []
        for u in self.umgebungen.values():
            if tag in u.tags:
                ergebnis.append(u.name)
        return ergebnis

    def lade_json(self, text):
        for e in json.loads(text):
            umgebung = Umgebung(e["name"], e["url"], timeout=e.get("tags", []), tags=e.get("timeout", 30))
            self.hinzufuegen(umgebung)


if __name__ == "__main__":
    DATEN = """[
      {"name": "dev", "url": "https://dev.example.com", "tags": ["intern"]},
      {"name": "test", "url": "https://test.example.com", "timeout": 60, "tags": ["intern", "nachtlauf"]},
      {"name": "prod", "url": "https://example.com", "timeout": 10, "tags": ["prod"]}
    ]"""
    verwaltung = Verwaltung()
    verwaltung.lade_json(DATEN)
    print(len(verwaltung.umgebungen), "Umgebungen")
    print("Intern:", verwaltung.mit_tag("intern"))
    test = verwaltung.hole("test")
    print(test.url, test.timeout, test.ist_produktion())
    try:
        verwaltung.hole("stage")
    except ValueError as fehler:
        print("Fehler:", fehler)
```

```markdown merksatz
Bei mehr als zwei Argumenten schreibst du die Namen dazu. Dann kann eine Reihenfolge nicht mehr unbemerkt verrutschen.
```

## Timeout prüfen {id=timeout-pruefen typ=aendern}

Eine Umgebung mit Timeout 0 würde jeden Test sofort scheitern lassen. Die Verwaltung soll so etwas gar nicht erst aufnehmen.

**Aufgabe:** Ergänze in `hinzufuegen` eine zweite Prüfung: Ist der Timeout 0 oder kleiner, löst die Methode `ValueError("Timeout muss positiv sein: <name>")` aus. Die Ausgabe des Startteils bleibt gleich.

```python start
"""umgebungen: verwaltet die Testumgebungen des Teams."""
import json
from dataclasses import dataclass, field


@dataclass
class Umgebung:
    name: str
    url: str
    timeout: int = 30
    tags: list = field(default_factory=list)

    def ist_produktion(self):
        return "prod" in self.tags


class Verwaltung:
    """Sammelt Umgebungen und findet sie nach Name oder Tag."""

    def __init__(self):
        self.umgebungen = {}

    def hinzufuegen(self, umgebung):
        if umgebung.name in self.umgebungen:
            raise ValueError(f"Umgebung gibt es schon: {umgebung.name}")
        self.umgebungen[umgebung.name] = umgebung

    def hole(self, name):
        if name not in self.umgebungen:
            raise ValueError(f"Unbekannte Umgebung: {name}")
        return self.umgebungen[name]

    def mit_tag(self, tag):
        ergebnis = []
        for u in self.umgebungen.values():
            if tag in u.tags:
                ergebnis.append(u.name)
        return ergebnis

    def lade_json(self, text):
        for e in json.loads(text):
            umgebung = Umgebung(e["name"], e["url"], e.get("timeout", 30), e.get("tags", []))
            self.hinzufuegen(umgebung)


if __name__ == "__main__":
    DATEN = """[
      {"name": "dev", "url": "https://dev.example.com", "tags": ["intern"]},
      {"name": "test", "url": "https://test.example.com", "timeout": 60, "tags": ["intern", "nachtlauf"]},
      {"name": "prod", "url": "https://example.com", "timeout": 10, "tags": ["prod"]}
    ]"""
    verwaltung = Verwaltung()
    verwaltung.lade_json(DATEN)
    print(len(verwaltung.umgebungen), "Umgebungen")
    print("Intern:", verwaltung.mit_tag("intern"))
    test = verwaltung.hole("test")
    print(test.url, test.timeout, test.ist_produktion())
    try:
        verwaltung.hole("stage")
    except ValueError as fehler:
        print("Fehler:", fehler)
```

```text tipp
Die neue Prüfung steht wie die erste vor der Zeile, die die Umgebung ins Dictionary schreibt.
```

```text tipp
`if umgebung.timeout <= 0:` und danach `raise ValueError(f"Timeout muss positiv sein: {umgebung.name}")`.
```

```python check
zeilen = zeilen_von(ausgabe)
pruefe(zeilen == ['3 Umgebungen', "Intern: ['dev', 'test']", 'https://test.example.com 60 False', 'Fehler: Unbekannte Umgebung: stage'], "Die Ausgabe des Startteils soll gleich bleiben.")
v = Verwaltung()
try:
    v.hinzufuegen(Umgebung("x", "u", 0))
    meldung = None
except ValueError as fehler:
    meldung = str(fehler)
pruefe(meldung == "Timeout muss positiv sein: x", f"Bei Timeout 0 soll 'Timeout muss positiv sein: x' kommen, nicht {meldung!r}.")
pruefe(v.umgebungen == {}, "Eine abgelehnte Umgebung darf nicht in der Verwaltung landen.")
v.hinzufuegen(Umgebung("y", "u", 1))
pruefe(list(v.umgebungen) == ["y"], "Timeout 1 ist erlaubt.")
```

```python loesung
"""umgebungen: verwaltet die Testumgebungen des Teams."""
import json
from dataclasses import dataclass, field


@dataclass
class Umgebung:
    name: str
    url: str
    timeout: int = 30
    tags: list = field(default_factory=list)

    def ist_produktion(self):
        return "prod" in self.tags


class Verwaltung:
    """Sammelt Umgebungen und findet sie nach Name oder Tag."""

    def __init__(self):
        self.umgebungen = {}

    def hinzufuegen(self, umgebung):
        if umgebung.name in self.umgebungen:
            raise ValueError(f"Umgebung gibt es schon: {umgebung.name}")
        if umgebung.timeout <= 0:
            raise ValueError(f"Timeout muss positiv sein: {umgebung.name}")
        self.umgebungen[umgebung.name] = umgebung

    def hole(self, name):
        if name not in self.umgebungen:
            raise ValueError(f"Unbekannte Umgebung: {name}")
        return self.umgebungen[name]

    def mit_tag(self, tag):
        ergebnis = []
        for u in self.umgebungen.values():
            if tag in u.tags:
                ergebnis.append(u.name)
        return ergebnis

    def lade_json(self, text):
        for e in json.loads(text):
            umgebung = Umgebung(e["name"], e["url"], e.get("timeout", 30), e.get("tags", []))
            self.hinzufuegen(umgebung)


if __name__ == "__main__":
    DATEN = """[
      {"name": "dev", "url": "https://dev.example.com", "tags": ["intern"]},
      {"name": "test", "url": "https://test.example.com", "timeout": 60, "tags": ["intern", "nachtlauf"]},
      {"name": "prod", "url": "https://example.com", "timeout": 10, "tags": ["prod"]}
    ]"""
    verwaltung = Verwaltung()
    verwaltung.lade_json(DATEN)
    print(len(verwaltung.umgebungen), "Umgebungen")
    print("Intern:", verwaltung.mit_tag("intern"))
    test = verwaltung.hole("test")
    print(test.url, test.timeout, test.ist_produktion())
    try:
        verwaltung.hole("stage")
    except ValueError as fehler:
        print("Fehler:", fehler)
```

```python falsch
"""umgebungen: verwaltet die Testumgebungen des Teams."""
import json
from dataclasses import dataclass, field


@dataclass
class Umgebung:
    name: str
    url: str
    timeout: int = 30
    tags: list = field(default_factory=list)

    def ist_produktion(self):
        return "prod" in self.tags


class Verwaltung:
    """Sammelt Umgebungen und findet sie nach Name oder Tag."""

    def __init__(self):
        self.umgebungen = {}

    def hinzufuegen(self, umgebung):
        if umgebung.name in self.umgebungen:
            raise ValueError(f"Umgebung gibt es schon: {umgebung.name}")
        self.umgebungen[umgebung.name] = umgebung
        if umgebung.timeout <= 0:
            raise ValueError(f"Timeout muss positiv sein: {umgebung.name}")

    def hole(self, name):
        if name not in self.umgebungen:
            raise ValueError(f"Unbekannte Umgebung: {name}")
        return self.umgebungen[name]

    def mit_tag(self, tag):
        ergebnis = []
        for u in self.umgebungen.values():
            if tag in u.tags:
                ergebnis.append(u.name)
        return ergebnis

    def lade_json(self, text):
        for e in json.loads(text):
            umgebung = Umgebung(e["name"], e["url"], e.get("timeout", 30), e.get("tags", []))
            self.hinzufuegen(umgebung)


if __name__ == "__main__":
    DATEN = """[
      {"name": "dev", "url": "https://dev.example.com", "tags": ["intern"]},
      {"name": "test", "url": "https://test.example.com", "timeout": 60, "tags": ["intern", "nachtlauf"]},
      {"name": "prod", "url": "https://example.com", "timeout": 10, "tags": ["prod"]}
    ]"""
    verwaltung = Verwaltung()
    verwaltung.lade_json(DATEN)
    print(len(verwaltung.umgebungen), "Umgebungen")
    print("Intern:", verwaltung.mit_tag("intern"))
    test = verwaltung.hole("test")
    print(test.url, test.timeout, test.ist_produktion())
    try:
        verwaltung.hole("stage")
    except ValueError as fehler:
        print("Fehler:", fehler)
```

```python falsch
"""umgebungen: verwaltet die Testumgebungen des Teams."""
import json
from dataclasses import dataclass, field


@dataclass
class Umgebung:
    name: str
    url: str
    timeout: int = 30
    tags: list = field(default_factory=list)

    def ist_produktion(self):
        return "prod" in self.tags


class Verwaltung:
    """Sammelt Umgebungen und findet sie nach Name oder Tag."""

    def __init__(self):
        self.umgebungen = {}

    def hinzufuegen(self, umgebung):
        if umgebung.name in self.umgebungen:
            raise ValueError(f"Umgebung gibt es schon: {umgebung.name}")
        if umgebung.timeout < 0:
            raise ValueError(f"Timeout muss positiv sein: {umgebung.name}")
        self.umgebungen[umgebung.name] = umgebung

    def hole(self, name):
        if name not in self.umgebungen:
            raise ValueError(f"Unbekannte Umgebung: {name}")
        return self.umgebungen[name]

    def mit_tag(self, tag):
        ergebnis = []
        for u in self.umgebungen.values():
            if tag in u.tags:
                ergebnis.append(u.name)
        return ergebnis

    def lade_json(self, text):
        for e in json.loads(text):
            umgebung = Umgebung(e["name"], e["url"], e.get("timeout", 30), e.get("tags", []))
            self.hinzufuegen(umgebung)


if __name__ == "__main__":
    DATEN = """[
      {"name": "dev", "url": "https://dev.example.com", "tags": ["intern"]},
      {"name": "test", "url": "https://test.example.com", "timeout": 60, "tags": ["intern", "nachtlauf"]},
      {"name": "prod", "url": "https://example.com", "timeout": 10, "tags": ["prod"]}
    ]"""
    verwaltung = Verwaltung()
    verwaltung.lade_json(DATEN)
    print(len(verwaltung.umgebungen), "Umgebungen")
    print("Intern:", verwaltung.mit_tag("intern"))
    test = verwaltung.hole("test")
    print(test.url, test.timeout, test.ist_produktion())
    try:
        verwaltung.hole("stage")
    except ValueError as fehler:
        print("Fehler:", fehler)
```

```markdown merksatz
Erst alle Prüfungen, dann die Änderung am Zustand. Sonst steht eine ungültige Umgebung schon in der Verwaltung, wenn der Fehler kommt.
```

## Übersicht für das Log {id=uebersicht-fuer-das-log typ=schreiben}

Zu Beginn jedes Laufs soll eine Übersicht aller Umgebungen im Log stehen.

**Aufgabe:** Ergänze in `Verwaltung` die Methode `uebersicht()`.

- Sie gibt eine Liste von Textzeilen zurück, eine pro Umgebung, nach Namen sortiert, in der Form `dev: https://dev.example.com (30 s)`.
- Bei Produktionsumgebungen hängt ` [PROD]` an.
- Im Startteil kommen am Ende die Zeilen der Übersicht dazu.
- Die ganze Ausgabe sieht dann so aus:

```text
3 Umgebungen
Intern: ['dev', 'test']
https://test.example.com 60 False
Fehler: Unbekannte Umgebung: stage
dev: https://dev.example.com (30 s)
prod: https://example.com (10 s) [PROD]
test: https://test.example.com (60 s)
```

```python start-einstieg
"""umgebungen: verwaltet die Testumgebungen des Teams."""
import json
from dataclasses import dataclass, field


@dataclass
class Umgebung:
    name: str
    url: str
    timeout: int = 30
    tags: list = field(default_factory=list)

    def ist_produktion(self):
        return "prod" in self.tags


class Verwaltung:
    """Sammelt Umgebungen und findet sie nach Name oder Tag."""

    def __init__(self):
        self.umgebungen = {}

    def hinzufuegen(self, umgebung):
        if umgebung.name in self.umgebungen:
            raise ValueError(f"Umgebung gibt es schon: {umgebung.name}")
        self.umgebungen[umgebung.name] = umgebung

    def hole(self, name):
        if name not in self.umgebungen:
            raise ValueError(f"Unbekannte Umgebung: {name}")
        return self.umgebungen[name]

    def mit_tag(self, tag):
        ergebnis = []
        for u in self.umgebungen.values():
            if tag in u.tags:
                ergebnis.append(u.name)
        return ergebnis

    def lade_json(self, text):
        for e in json.loads(text):
            umgebung = Umgebung(e["name"], e["url"], e.get("timeout", 30), e.get("tags", []))
            self.hinzufuegen(umgebung)


    def uebersicht(self):
        """Eine Zeile pro Umgebung, nach Namen sortiert."""
        zeilen = []
        for name in sorted(self.umgebungen):
            u = self.umgebungen[name]
            zeile = f"{u.name}: {u.url} ({u.timeout} s)"
            if u.ist_produktion():
                zeile += ___
            zeilen.append(___)
        return zeilen

if __name__ == "__main__":
    DATEN = """[
      {"name": "dev", "url": "https://dev.example.com", "tags": ["intern"]},
      {"name": "test", "url": "https://test.example.com", "timeout": 60, "tags": ["intern", "nachtlauf"]},
      {"name": "prod", "url": "https://example.com", "timeout": 10, "tags": ["prod"]}
    ]"""
    verwaltung = Verwaltung()
    verwaltung.lade_json(DATEN)
    print(len(verwaltung.umgebungen), "Umgebungen")
    print("Intern:", verwaltung.mit_tag("intern"))
    test = verwaltung.hole("test")
    print(test.url, test.timeout, test.ist_produktion())
    try:
        verwaltung.hole("stage")
    except ValueError as fehler:
        print("Fehler:", fehler)
    for zeile in verwaltung.uebersicht():
        print(zeile)
```

```python start
"""umgebungen: verwaltet die Testumgebungen des Teams."""
import json
from dataclasses import dataclass, field


@dataclass
class Umgebung:
    name: str
    url: str
    timeout: int = 30
    tags: list = field(default_factory=list)

    def ist_produktion(self):
        return "prod" in self.tags


class Verwaltung:
    """Sammelt Umgebungen und findet sie nach Name oder Tag."""

    def __init__(self):
        self.umgebungen = {}

    def hinzufuegen(self, umgebung):
        if umgebung.name in self.umgebungen:
            raise ValueError(f"Umgebung gibt es schon: {umgebung.name}")
        self.umgebungen[umgebung.name] = umgebung

    def hole(self, name):
        if name not in self.umgebungen:
            raise ValueError(f"Unbekannte Umgebung: {name}")
        return self.umgebungen[name]

    def mit_tag(self, tag):
        ergebnis = []
        for u in self.umgebungen.values():
            if tag in u.tags:
                ergebnis.append(u.name)
        return ergebnis

    def lade_json(self, text):
        for e in json.loads(text):
            umgebung = Umgebung(e["name"], e["url"], e.get("timeout", 30), e.get("tags", []))
            self.hinzufuegen(umgebung)


    # Ergänze: uebersicht(self)

if __name__ == "__main__":
    DATEN = """[
      {"name": "dev", "url": "https://dev.example.com", "tags": ["intern"]},
      {"name": "test", "url": "https://test.example.com", "timeout": 60, "tags": ["intern", "nachtlauf"]},
      {"name": "prod", "url": "https://example.com", "timeout": 10, "tags": ["prod"]}
    ]"""
    verwaltung = Verwaltung()
    verwaltung.lade_json(DATEN)
    print(len(verwaltung.umgebungen), "Umgebungen")
    print("Intern:", verwaltung.mit_tag("intern"))
    test = verwaltung.hole("test")
    print(test.url, test.timeout, test.ist_produktion())
    try:
        verwaltung.hole("stage")
    except ValueError as fehler:
        print("Fehler:", fehler)
    # Ergänze: jede Zeile der Übersicht ausgeben
```

```python start-sicher
"""umgebungen: verwaltet die Testumgebungen des Teams."""
import json
from dataclasses import dataclass, field


@dataclass
class Umgebung:
    name: str
    url: str
    timeout: int = 30
    tags: list = field(default_factory=list)

    def ist_produktion(self):
        return "prod" in self.tags


class Verwaltung:
    """Sammelt Umgebungen und findet sie nach Name oder Tag."""

    def __init__(self):
        self.umgebungen = {}

    def hinzufuegen(self, umgebung):
        if umgebung.name in self.umgebungen:
            raise ValueError(f"Umgebung gibt es schon: {umgebung.name}")
        self.umgebungen[umgebung.name] = umgebung

    def hole(self, name):
        if name not in self.umgebungen:
            raise ValueError(f"Unbekannte Umgebung: {name}")
        return self.umgebungen[name]

    def mit_tag(self, tag):
        ergebnis = []
        for u in self.umgebungen.values():
            if tag in u.tags:
                ergebnis.append(u.name)
        return ergebnis

    def lade_json(self, text):
        for e in json.loads(text):
            umgebung = Umgebung(e["name"], e["url"], e.get("timeout", 30), e.get("tags", []))
            self.hinzufuegen(umgebung)


    # Ergänze: uebersicht(self)

if __name__ == "__main__":
    DATEN = """[
      {"name": "dev", "url": "https://dev.example.com", "tags": ["intern"]},
      {"name": "test", "url": "https://test.example.com", "timeout": 60, "tags": ["intern", "nachtlauf"]},
      {"name": "prod", "url": "https://example.com", "timeout": 10, "tags": ["prod"]}
    ]"""
    verwaltung = Verwaltung()
    verwaltung.lade_json(DATEN)
    print(len(verwaltung.umgebungen), "Umgebungen")
    print("Intern:", verwaltung.mit_tag("intern"))
    test = verwaltung.hole("test")
    print(test.url, test.timeout, test.ist_produktion())
    # Ergänze: Abfrage von stage und die Übersicht, siehe Aufgabe
```

```text tipp
`sorted(self.umgebungen)` liefert die Namen sortiert. Mit `self.umgebungen[name]` kommst du an das Objekt.
```

```text tipp
Ob es eine Produktionsumgebung ist, weiß das Objekt selbst: `u.ist_produktion()`, mit Klammern.
```

```python check
zeilen = zeilen_von(ausgabe)
pruefe(zeilen == ['3 Umgebungen', "Intern: ['dev', 'test']", 'https://test.example.com 60 False', 'Fehler: Unbekannte Umgebung: stage', 'dev: https://dev.example.com (30 s)', 'prod: https://example.com (10 s) [PROD]', 'test: https://test.example.com (60 s)'], f"Die Ausgabe passt noch nicht: {zeilen}")
v = Verwaltung()
pruefe(v.uebersicht() == [], "Ohne Umgebungen soll die Übersicht leer sein.")
v.hinzufuegen(Umgebung("b", "u2", 5, ["prod"]))
v.hinzufuegen(Umgebung("a", "u1"))
pruefe(v.uebersicht() == ["a: u1 (30 s)", "b: u2 (5 s) [PROD]"], f"uebersicht() liefert {v.uebersicht()!r}.")
```

```python loesung
"""umgebungen: verwaltet die Testumgebungen des Teams."""
import json
from dataclasses import dataclass, field


@dataclass
class Umgebung:
    name: str
    url: str
    timeout: int = 30
    tags: list = field(default_factory=list)

    def ist_produktion(self):
        return "prod" in self.tags


class Verwaltung:
    """Sammelt Umgebungen und findet sie nach Name oder Tag."""

    def __init__(self):
        self.umgebungen = {}

    def hinzufuegen(self, umgebung):
        if umgebung.name in self.umgebungen:
            raise ValueError(f"Umgebung gibt es schon: {umgebung.name}")
        self.umgebungen[umgebung.name] = umgebung

    def hole(self, name):
        if name not in self.umgebungen:
            raise ValueError(f"Unbekannte Umgebung: {name}")
        return self.umgebungen[name]

    def mit_tag(self, tag):
        ergebnis = []
        for u in self.umgebungen.values():
            if tag in u.tags:
                ergebnis.append(u.name)
        return ergebnis

    def lade_json(self, text):
        for e in json.loads(text):
            umgebung = Umgebung(e["name"], e["url"], e.get("timeout", 30), e.get("tags", []))
            self.hinzufuegen(umgebung)


    def uebersicht(self):
        """Eine Zeile pro Umgebung, nach Namen sortiert."""
        zeilen = []
        for name in sorted(self.umgebungen):
            u = self.umgebungen[name]
            zeile = f"{u.name}: {u.url} ({u.timeout} s)"
            if u.ist_produktion():
                zeile += " [PROD]"
            zeilen.append(zeile)
        return zeilen

if __name__ == "__main__":
    DATEN = """[
      {"name": "dev", "url": "https://dev.example.com", "tags": ["intern"]},
      {"name": "test", "url": "https://test.example.com", "timeout": 60, "tags": ["intern", "nachtlauf"]},
      {"name": "prod", "url": "https://example.com", "timeout": 10, "tags": ["prod"]}
    ]"""
    verwaltung = Verwaltung()
    verwaltung.lade_json(DATEN)
    print(len(verwaltung.umgebungen), "Umgebungen")
    print("Intern:", verwaltung.mit_tag("intern"))
    test = verwaltung.hole("test")
    print(test.url, test.timeout, test.ist_produktion())
    try:
        verwaltung.hole("stage")
    except ValueError as fehler:
        print("Fehler:", fehler)
    for zeile in verwaltung.uebersicht():
        print(zeile)
```

```python falsch
"""umgebungen: verwaltet die Testumgebungen des Teams."""
import json
from dataclasses import dataclass, field


@dataclass
class Umgebung:
    name: str
    url: str
    timeout: int = 30
    tags: list = field(default_factory=list)

    def ist_produktion(self):
        return "prod" in self.tags


class Verwaltung:
    """Sammelt Umgebungen und findet sie nach Name oder Tag."""

    def __init__(self):
        self.umgebungen = {}

    def hinzufuegen(self, umgebung):
        if umgebung.name in self.umgebungen:
            raise ValueError(f"Umgebung gibt es schon: {umgebung.name}")
        self.umgebungen[umgebung.name] = umgebung

    def hole(self, name):
        if name not in self.umgebungen:
            raise ValueError(f"Unbekannte Umgebung: {name}")
        return self.umgebungen[name]

    def mit_tag(self, tag):
        ergebnis = []
        for u in self.umgebungen.values():
            if tag in u.tags:
                ergebnis.append(u.name)
        return ergebnis

    def lade_json(self, text):
        for e in json.loads(text):
            umgebung = Umgebung(e["name"], e["url"], e.get("timeout", 30), e.get("tags", []))
            self.hinzufuegen(umgebung)


    def uebersicht(self):
        """Eine Zeile pro Umgebung, nach Namen sortiert."""
        zeilen = []
        for name in sorted(self.umgebungen):
            u = self.umgebungen[name]
            zeile = f"{u.name}: {u.url} ({u.timeout} s)"
            if u.ist_produktion:
                zeile += " [PROD]"
            zeilen.append(zeile)
        return zeilen

if __name__ == "__main__":
    DATEN = """[
      {"name": "dev", "url": "https://dev.example.com", "tags": ["intern"]},
      {"name": "test", "url": "https://test.example.com", "timeout": 60, "tags": ["intern", "nachtlauf"]},
      {"name": "prod", "url": "https://example.com", "timeout": 10, "tags": ["prod"]}
    ]"""
    verwaltung = Verwaltung()
    verwaltung.lade_json(DATEN)
    print(len(verwaltung.umgebungen), "Umgebungen")
    print("Intern:", verwaltung.mit_tag("intern"))
    test = verwaltung.hole("test")
    print(test.url, test.timeout, test.ist_produktion())
    try:
        verwaltung.hole("stage")
    except ValueError as fehler:
        print("Fehler:", fehler)
    for zeile in verwaltung.uebersicht():
        print(zeile)
```

```python falsch
"""umgebungen: verwaltet die Testumgebungen des Teams."""
import json
from dataclasses import dataclass, field


@dataclass
class Umgebung:
    name: str
    url: str
    timeout: int = 30
    tags: list = field(default_factory=list)

    def ist_produktion(self):
        return "prod" in self.tags


class Verwaltung:
    """Sammelt Umgebungen und findet sie nach Name oder Tag."""

    def __init__(self):
        self.umgebungen = {}

    def hinzufuegen(self, umgebung):
        if umgebung.name in self.umgebungen:
            raise ValueError(f"Umgebung gibt es schon: {umgebung.name}")
        self.umgebungen[umgebung.name] = umgebung

    def hole(self, name):
        if name not in self.umgebungen:
            raise ValueError(f"Unbekannte Umgebung: {name}")
        return self.umgebungen[name]

    def mit_tag(self, tag):
        ergebnis = []
        for u in self.umgebungen.values():
            if tag in u.tags:
                ergebnis.append(u.name)
        return ergebnis

    def lade_json(self, text):
        for e in json.loads(text):
            umgebung = Umgebung(e["name"], e["url"], e.get("timeout", 30), e.get("tags", []))
            self.hinzufuegen(umgebung)


    def uebersicht(self):
        """Eine Zeile pro Umgebung, nach Namen sortiert."""
        zeilen = []
        for name in self.umgebungen:
            u = self.umgebungen[name]
            zeile = f"{u.name}: {u.url} ({u.timeout} s)"
            if u.ist_produktion():
                zeile += " [PROD]"
            zeilen.append(zeile)
        return zeilen

if __name__ == "__main__":
    DATEN = """[
      {"name": "dev", "url": "https://dev.example.com", "tags": ["intern"]},
      {"name": "test", "url": "https://test.example.com", "timeout": 60, "tags": ["intern", "nachtlauf"]},
      {"name": "prod", "url": "https://example.com", "timeout": 10, "tags": ["prod"]}
    ]"""
    verwaltung = Verwaltung()
    verwaltung.lade_json(DATEN)
    print(len(verwaltung.umgebungen), "Umgebungen")
    print("Intern:", verwaltung.mit_tag("intern"))
    test = verwaltung.hole("test")
    print(test.url, test.timeout, test.ist_produktion())
    try:
        verwaltung.hole("stage")
    except ValueError as fehler:
        print("Fehler:", fehler)
    for zeile in verwaltung.uebersicht():
        print(zeile)
```

```python falsch
"""umgebungen: verwaltet die Testumgebungen des Teams."""
import json
from dataclasses import dataclass, field


@dataclass
class Umgebung:
    name: str
    url: str
    timeout: int = 30
    tags: list = field(default_factory=list)

    def ist_produktion(self):
        return "prod" in self.tags


class Verwaltung:
    """Sammelt Umgebungen und findet sie nach Name oder Tag."""

    def __init__(self):
        self.umgebungen = {}

    def hinzufuegen(self, umgebung):
        if umgebung.name in self.umgebungen:
            raise ValueError(f"Umgebung gibt es schon: {umgebung.name}")
        self.umgebungen[umgebung.name] = umgebung

    def hole(self, name):
        if name not in self.umgebungen:
            raise ValueError(f"Unbekannte Umgebung: {name}")
        return self.umgebungen[name]

    def mit_tag(self, tag):
        ergebnis = []
        for u in self.umgebungen.values():
            if tag in u.tags:
                ergebnis.append(u.name)
        return ergebnis

    def lade_json(self, text):
        for e in json.loads(text):
            umgebung = Umgebung(e["name"], e["url"], e.get("timeout", 30), e.get("tags", []))
            self.hinzufuegen(umgebung)


    def uebersicht(self):
        """Eine Zeile pro Umgebung, nach Namen sortiert."""
        zeilen = []
        for name in sorted(self.umgebungen):
            u = self.umgebungen[name]
            zeile = f"{u.name}: {u.url} ({u.timeout} s)"
            if u.ist_produktion():
                zeile += " [PROD]"
            print(zeile)
        return []

if __name__ == "__main__":
    DATEN = """[
      {"name": "dev", "url": "https://dev.example.com", "tags": ["intern"]},
      {"name": "test", "url": "https://test.example.com", "timeout": 60, "tags": ["intern", "nachtlauf"]},
      {"name": "prod", "url": "https://example.com", "timeout": 10, "tags": ["prod"]}
    ]"""
    verwaltung = Verwaltung()
    verwaltung.lade_json(DATEN)
    print(len(verwaltung.umgebungen), "Umgebungen")
    print("Intern:", verwaltung.mit_tag("intern"))
    test = verwaltung.hole("test")
    print(test.url, test.timeout, test.ist_produktion())
    try:
        verwaltung.hole("stage")
    except ValueError as fehler:
        print("Fehler:", fehler)
    for zeile in verwaltung.uebersicht():
        print(zeile)
```

```python richtig
"""umgebungen: verwaltet die Testumgebungen des Teams."""
import json
from dataclasses import dataclass, field


@dataclass
class Umgebung:
    name: str
    url: str
    timeout: int = 30
    tags: list = field(default_factory=list)

    def ist_produktion(self):
        return "prod" in self.tags


class Verwaltung:
    """Sammelt Umgebungen und findet sie nach Name oder Tag."""

    def __init__(self):
        self.umgebungen = {}

    def hinzufuegen(self, umgebung):
        if umgebung.name in self.umgebungen:
            raise ValueError(f"Umgebung gibt es schon: {umgebung.name}")
        self.umgebungen[umgebung.name] = umgebung

    def hole(self, name):
        if name not in self.umgebungen:
            raise ValueError(f"Unbekannte Umgebung: {name}")
        return self.umgebungen[name]

    def mit_tag(self, tag):
        ergebnis = []
        for u in self.umgebungen.values():
            if tag in u.tags:
                ergebnis.append(u.name)
        return ergebnis

    def lade_json(self, text):
        for e in json.loads(text):
            umgebung = Umgebung(e["name"], e["url"], e.get("timeout", 30), e.get("tags", []))
            self.hinzufuegen(umgebung)


    def uebersicht(self):
        zeilen = []
        for u in self.umgebungen.values():
            markierung = ""
            if u.ist_produktion():
                markierung = " [PROD]"
            zeilen.append(f"{u.name}: {u.url} ({u.timeout} s){markierung}")
        return sorted(zeilen)

if __name__ == "__main__":
    DATEN = """[
      {"name": "dev", "url": "https://dev.example.com", "tags": ["intern"]},
      {"name": "test", "url": "https://test.example.com", "timeout": 60, "tags": ["intern", "nachtlauf"]},
      {"name": "prod", "url": "https://example.com", "timeout": 10, "tags": ["prod"]}
    ]"""
    verwaltung = Verwaltung()
    verwaltung.lade_json(DATEN)
    print(len(verwaltung.umgebungen), "Umgebungen")
    print("Intern:", verwaltung.mit_tag("intern"))
    test = verwaltung.hole("test")
    print(test.url, test.timeout, test.ist_produktion())
    try:
        verwaltung.hole("stage")
    except ValueError as fehler:
        print("Fehler:", fehler)
    for zeile in verwaltung.uebersicht():
        print(zeile)
```

```markdown merksatz
Eine Methode, die Zeilen zurückgibt statt sie auszugeben, kann das Log, eine Datei oder ein Test gleichermaßen nutzen.
```

## Herausforderung: Speichern und wieder laden {id=herausforderung-speichern typ=schreiben niveau=sicher}

Die Verwaltung soll sich als JSON-Datei speichern lassen, damit eine andere Pipeline-Stufe dieselben Umgebungen lädt.

**Aufgabe:** Ergänze in `Verwaltung` die Methode `als_json()`.

- Sie gibt alle Umgebungen als JSON-Liste zurück, nach Namen sortiert, mit `indent=2`.
- Jede Umgebung erscheint dort als Dictionary mit allen vier Feldern.
- Was `als_json` liefert, muss `lade_json` in einer neuen Verwaltung wieder genauso einlesen.
- Schreib im Startteil den Text in die Datei `umgebungen.json`, lade die Datei in eine neue Verwaltung und gib aus:

```text
Gespeichert und geladen: True
```

```python start
"""umgebungen: verwaltet die Testumgebungen des Teams."""
import json
from dataclasses import dataclass, field


@dataclass
class Umgebung:
    name: str
    url: str
    timeout: int = 30
    tags: list = field(default_factory=list)

    def ist_produktion(self):
        return "prod" in self.tags


class Verwaltung:
    """Sammelt Umgebungen und findet sie nach Name oder Tag."""

    def __init__(self):
        self.umgebungen = {}

    def hinzufuegen(self, umgebung):
        if umgebung.name in self.umgebungen:
            raise ValueError(f"Umgebung gibt es schon: {umgebung.name}")
        self.umgebungen[umgebung.name] = umgebung

    def hole(self, name):
        if name not in self.umgebungen:
            raise ValueError(f"Unbekannte Umgebung: {name}")
        return self.umgebungen[name]

    def mit_tag(self, tag):
        ergebnis = []
        for u in self.umgebungen.values():
            if tag in u.tags:
                ergebnis.append(u.name)
        return ergebnis

    def lade_json(self, text):
        for e in json.loads(text):
            umgebung = Umgebung(e["name"], e["url"], e.get("timeout", 30), e.get("tags", []))
            self.hinzufuegen(umgebung)


if __name__ == "__main__":
    DATEN = """[
      {"name": "dev", "url": "https://dev.example.com", "tags": ["intern"]},
      {"name": "test", "url": "https://test.example.com", "timeout": 60, "tags": ["intern", "nachtlauf"]},
      {"name": "prod", "url": "https://example.com", "timeout": 10, "tags": ["prod"]}
    ]"""
    verwaltung = Verwaltung()
    verwaltung.lade_json(DATEN)
    print(len(verwaltung.umgebungen), "Umgebungen")
    print("Intern:", verwaltung.mit_tag("intern"))
    test = verwaltung.hole("test")
    print(test.url, test.timeout, test.ist_produktion())
    try:
        verwaltung.hole("stage")
    except ValueError as fehler:
        print("Fehler:", fehler)
```

```text tipp
`asdict` aus `dataclasses` macht aus einer `Umgebung` ein Dictionary mit allen Feldern. Ergänze es im Import.
```

```text tipp
In einer Schleife über `sorted(self.umgebungen)` hängst du `asdict(self.umgebungen[name])` an eine Liste an, dann `json.dumps(liste, indent=2)`. Gleiche Verwaltungen erkennst du mit `neu.umgebungen == verwaltung.umgebungen`.
```

```python check
import json
zeilen = zeilen_von(ausgabe)
pruefe(zeilen == ['3 Umgebungen', "Intern: ['dev', 'test']", 'https://test.example.com 60 False', 'Fehler: Unbekannte Umgebung: stage', 'Gespeichert und geladen: True'], f"Die Ausgabe passt noch nicht: {zeilen}")
v = Verwaltung()
v.hinzufuegen(Umgebung("b", "u2", 5, ["prod"]))
v.hinzufuegen(Umgebung("a", "u1"))
erwartet = [{"name": "a", "url": "u1", "timeout": 30, "tags": []}, {"name": "b", "url": "u2", "timeout": 5, "tags": ["prod"]}]
pruefe(v.als_json() == json.dumps(erwartet, indent=2), "als_json() soll die Umgebungen nach Namen sortiert mit indent=2 liefern.")
neu = Verwaltung()
neu.lade_json(v.als_json())
pruefe(neu.umgebungen == v.umgebungen, "Was als_json liefert, soll lade_json genauso wieder einlesen.")
pruefe(Verwaltung().als_json() == "[]", "Eine leere Verwaltung soll [] liefern.")
with open("umgebungen.json", encoding="utf-8") as datei:
    pruefe(len(json.load(datei)) == 3, "In umgebungen.json sollen die drei Umgebungen des Startteils stehen.")
```

```python loesung
"""umgebungen: verwaltet die Testumgebungen des Teams."""
import json
from dataclasses import dataclass, field, asdict


@dataclass
class Umgebung:
    name: str
    url: str
    timeout: int = 30
    tags: list = field(default_factory=list)

    def ist_produktion(self):
        return "prod" in self.tags


class Verwaltung:
    """Sammelt Umgebungen und findet sie nach Name oder Tag."""

    def __init__(self):
        self.umgebungen = {}

    def hinzufuegen(self, umgebung):
        if umgebung.name in self.umgebungen:
            raise ValueError(f"Umgebung gibt es schon: {umgebung.name}")
        self.umgebungen[umgebung.name] = umgebung

    def hole(self, name):
        if name not in self.umgebungen:
            raise ValueError(f"Unbekannte Umgebung: {name}")
        return self.umgebungen[name]

    def mit_tag(self, tag):
        ergebnis = []
        for u in self.umgebungen.values():
            if tag in u.tags:
                ergebnis.append(u.name)
        return ergebnis

    def lade_json(self, text):
        for e in json.loads(text):
            umgebung = Umgebung(e["name"], e["url"], e.get("timeout", 30), e.get("tags", []))
            self.hinzufuegen(umgebung)


    def als_json(self):
        """Alle Umgebungen als JSON-Liste, nach Namen sortiert."""
        liste = []
        for name in sorted(self.umgebungen):
            liste.append(asdict(self.umgebungen[name]))
        return json.dumps(liste, indent=2)

if __name__ == "__main__":
    DATEN = """[
      {"name": "dev", "url": "https://dev.example.com", "tags": ["intern"]},
      {"name": "test", "url": "https://test.example.com", "timeout": 60, "tags": ["intern", "nachtlauf"]},
      {"name": "prod", "url": "https://example.com", "timeout": 10, "tags": ["prod"]}
    ]"""
    verwaltung = Verwaltung()
    verwaltung.lade_json(DATEN)
    print(len(verwaltung.umgebungen), "Umgebungen")
    print("Intern:", verwaltung.mit_tag("intern"))
    test = verwaltung.hole("test")
    print(test.url, test.timeout, test.ist_produktion())
    try:
        verwaltung.hole("stage")
    except ValueError as fehler:
        print("Fehler:", fehler)
    with open("umgebungen.json", "w", encoding="utf-8") as datei:
        datei.write(verwaltung.als_json())
    neu = Verwaltung()
    with open("umgebungen.json", encoding="utf-8") as datei:
        neu.lade_json(datei.read())
    print("Gespeichert und geladen:", neu.umgebungen == verwaltung.umgebungen)
```

```python falsch
"""umgebungen: verwaltet die Testumgebungen des Teams."""
import json
from dataclasses import dataclass, field, asdict


@dataclass
class Umgebung:
    name: str
    url: str
    timeout: int = 30
    tags: list = field(default_factory=list)

    def ist_produktion(self):
        return "prod" in self.tags


class Verwaltung:
    """Sammelt Umgebungen und findet sie nach Name oder Tag."""

    def __init__(self):
        self.umgebungen = {}

    def hinzufuegen(self, umgebung):
        if umgebung.name in self.umgebungen:
            raise ValueError(f"Umgebung gibt es schon: {umgebung.name}")
        self.umgebungen[umgebung.name] = umgebung

    def hole(self, name):
        if name not in self.umgebungen:
            raise ValueError(f"Unbekannte Umgebung: {name}")
        return self.umgebungen[name]

    def mit_tag(self, tag):
        ergebnis = []
        for u in self.umgebungen.values():
            if tag in u.tags:
                ergebnis.append(u.name)
        return ergebnis

    def lade_json(self, text):
        for e in json.loads(text):
            umgebung = Umgebung(e["name"], e["url"], e.get("timeout", 30), e.get("tags", []))
            self.hinzufuegen(umgebung)


    def als_json(self):
        """Alle Umgebungen als JSON-Liste, nach Namen sortiert."""
        liste = []
        for name in self.umgebungen:
            liste.append(asdict(self.umgebungen[name]))
        return json.dumps(liste, indent=2)

if __name__ == "__main__":
    DATEN = """[
      {"name": "dev", "url": "https://dev.example.com", "tags": ["intern"]},
      {"name": "test", "url": "https://test.example.com", "timeout": 60, "tags": ["intern", "nachtlauf"]},
      {"name": "prod", "url": "https://example.com", "timeout": 10, "tags": ["prod"]}
    ]"""
    verwaltung = Verwaltung()
    verwaltung.lade_json(DATEN)
    print(len(verwaltung.umgebungen), "Umgebungen")
    print("Intern:", verwaltung.mit_tag("intern"))
    test = verwaltung.hole("test")
    print(test.url, test.timeout, test.ist_produktion())
    try:
        verwaltung.hole("stage")
    except ValueError as fehler:
        print("Fehler:", fehler)
    with open("umgebungen.json", "w", encoding="utf-8") as datei:
        datei.write(verwaltung.als_json())
    neu = Verwaltung()
    with open("umgebungen.json", encoding="utf-8") as datei:
        neu.lade_json(datei.read())
    print("Gespeichert und geladen:", neu.umgebungen == verwaltung.umgebungen)
```

```python falsch
"""umgebungen: verwaltet die Testumgebungen des Teams."""
import json
from dataclasses import dataclass, field, asdict


@dataclass
class Umgebung:
    name: str
    url: str
    timeout: int = 30
    tags: list = field(default_factory=list)

    def ist_produktion(self):
        return "prod" in self.tags


class Verwaltung:
    """Sammelt Umgebungen und findet sie nach Name oder Tag."""

    def __init__(self):
        self.umgebungen = {}

    def hinzufuegen(self, umgebung):
        if umgebung.name in self.umgebungen:
            raise ValueError(f"Umgebung gibt es schon: {umgebung.name}")
        self.umgebungen[umgebung.name] = umgebung

    def hole(self, name):
        if name not in self.umgebungen:
            raise ValueError(f"Unbekannte Umgebung: {name}")
        return self.umgebungen[name]

    def mit_tag(self, tag):
        ergebnis = []
        for u in self.umgebungen.values():
            if tag in u.tags:
                ergebnis.append(u.name)
        return ergebnis

    def lade_json(self, text):
        for e in json.loads(text):
            umgebung = Umgebung(e["name"], e["url"], e.get("timeout", 30), e.get("tags", []))
            self.hinzufuegen(umgebung)


    def als_json(self):
        """Alle Umgebungen als JSON-Liste, nach Namen sortiert."""
        liste = []
        for name in sorted(self.umgebungen):
            liste.append(asdict(self.umgebungen[name]))
        return json.dumps(liste)

if __name__ == "__main__":
    DATEN = """[
      {"name": "dev", "url": "https://dev.example.com", "tags": ["intern"]},
      {"name": "test", "url": "https://test.example.com", "timeout": 60, "tags": ["intern", "nachtlauf"]},
      {"name": "prod", "url": "https://example.com", "timeout": 10, "tags": ["prod"]}
    ]"""
    verwaltung = Verwaltung()
    verwaltung.lade_json(DATEN)
    print(len(verwaltung.umgebungen), "Umgebungen")
    print("Intern:", verwaltung.mit_tag("intern"))
    test = verwaltung.hole("test")
    print(test.url, test.timeout, test.ist_produktion())
    try:
        verwaltung.hole("stage")
    except ValueError as fehler:
        print("Fehler:", fehler)
    with open("umgebungen.json", "w", encoding="utf-8") as datei:
        datei.write(verwaltung.als_json())
    neu = Verwaltung()
    with open("umgebungen.json", encoding="utf-8") as datei:
        neu.lade_json(datei.read())
    print("Gespeichert und geladen:", neu.umgebungen == verwaltung.umgebungen)
```

```python falsch
"""umgebungen: verwaltet die Testumgebungen des Teams."""
import json
from dataclasses import dataclass, field, asdict


@dataclass
class Umgebung:
    name: str
    url: str
    timeout: int = 30
    tags: list = field(default_factory=list)

    def ist_produktion(self):
        return "prod" in self.tags


class Verwaltung:
    """Sammelt Umgebungen und findet sie nach Name oder Tag."""

    def __init__(self):
        self.umgebungen = {}

    def hinzufuegen(self, umgebung):
        if umgebung.name in self.umgebungen:
            raise ValueError(f"Umgebung gibt es schon: {umgebung.name}")
        self.umgebungen[umgebung.name] = umgebung

    def hole(self, name):
        if name not in self.umgebungen:
            raise ValueError(f"Unbekannte Umgebung: {name}")
        return self.umgebungen[name]

    def mit_tag(self, tag):
        ergebnis = []
        for u in self.umgebungen.values():
            if tag in u.tags:
                ergebnis.append(u.name)
        return ergebnis

    def lade_json(self, text):
        for e in json.loads(text):
            umgebung = Umgebung(e["name"], e["url"], e.get("timeout", 30), e.get("tags", []))
            self.hinzufuegen(umgebung)


    def als_json(self):
        """Alle Umgebungen als JSON-Liste, nach Namen sortiert."""
        liste = []
        for u in self.umgebungen.values():
            liste.append({"name": u.name, "url": u.url})
        return json.dumps(liste, indent=2)

if __name__ == "__main__":
    DATEN = """[
      {"name": "dev", "url": "https://dev.example.com", "tags": ["intern"]},
      {"name": "test", "url": "https://test.example.com", "timeout": 60, "tags": ["intern", "nachtlauf"]},
      {"name": "prod", "url": "https://example.com", "timeout": 10, "tags": ["prod"]}
    ]"""
    verwaltung = Verwaltung()
    verwaltung.lade_json(DATEN)
    print(len(verwaltung.umgebungen), "Umgebungen")
    print("Intern:", verwaltung.mit_tag("intern"))
    test = verwaltung.hole("test")
    print(test.url, test.timeout, test.ist_produktion())
    try:
        verwaltung.hole("stage")
    except ValueError as fehler:
        print("Fehler:", fehler)
    with open("umgebungen.json", "w", encoding="utf-8") as datei:
        datei.write(verwaltung.als_json())
    neu = Verwaltung()
    with open("umgebungen.json", encoding="utf-8") as datei:
        neu.lade_json(datei.read())
    print("Gespeichert und geladen:", neu.umgebungen == verwaltung.umgebungen)
```

```python richtig
"""umgebungen: verwaltet die Testumgebungen des Teams."""
import json
from dataclasses import dataclass, field, asdict


@dataclass
class Umgebung:
    name: str
    url: str
    timeout: int = 30
    tags: list = field(default_factory=list)

    def ist_produktion(self):
        return "prod" in self.tags


class Verwaltung:
    """Sammelt Umgebungen und findet sie nach Name oder Tag."""

    def __init__(self):
        self.umgebungen = {}

    def hinzufuegen(self, umgebung):
        if umgebung.name in self.umgebungen:
            raise ValueError(f"Umgebung gibt es schon: {umgebung.name}")
        self.umgebungen[umgebung.name] = umgebung

    def hole(self, name):
        if name not in self.umgebungen:
            raise ValueError(f"Unbekannte Umgebung: {name}")
        return self.umgebungen[name]

    def mit_tag(self, tag):
        ergebnis = []
        for u in self.umgebungen.values():
            if tag in u.tags:
                ergebnis.append(u.name)
        return ergebnis

    def lade_json(self, text):
        for e in json.loads(text):
            umgebung = Umgebung(e["name"], e["url"], e.get("timeout", 30), e.get("tags", []))
            self.hinzufuegen(umgebung)


    def als_json(self):
        liste = []
        for name in sorted(self.umgebungen):
            liste.append(asdict(self.hole(name)))
        return json.dumps(liste, indent=2)

if __name__ == "__main__":
    DATEN = """[
      {"name": "dev", "url": "https://dev.example.com", "tags": ["intern"]},
      {"name": "test", "url": "https://test.example.com", "timeout": 60, "tags": ["intern", "nachtlauf"]},
      {"name": "prod", "url": "https://example.com", "timeout": 10, "tags": ["prod"]}
    ]"""
    verwaltung = Verwaltung()
    verwaltung.lade_json(DATEN)
    print(len(verwaltung.umgebungen), "Umgebungen")
    print("Intern:", verwaltung.mit_tag("intern"))
    test = verwaltung.hole("test")
    print(test.url, test.timeout, test.ist_produktion())
    try:
        verwaltung.hole("stage")
    except ValueError as fehler:
        print("Fehler:", fehler)
    with open("umgebungen.json", "w", encoding="utf-8") as datei:
        datei.write(verwaltung.als_json())
    neu = Verwaltung()
    with open("umgebungen.json", encoding="utf-8") as datei:
        text = datei.read()
    neu.lade_json(text)
    gleich = neu.umgebungen == verwaltung.umgebungen
    print("Gespeichert und geladen:", gleich)
```

```markdown merksatz
Speichern und Laden gehören zusammen: Prüfe immer, dass aus dem Gespeicherten wieder genau dasselbe wird.
```

## Wofür in Robot Framework? {id=wofuer-in-robot-framework typ=robot}

Auch eine Klasse aus einem Modul mit anderem Namen lässt sich als Library laden: Du schreibst `Modul.Klasse`. Die Methoden der Verwaltung werden zu Keywords:

```robot
*** Settings ***
Library    umgebungen.Verwaltung

*** Variables ***
${UMGEBUNGEN}    [{"name": "test", "url": "https://test.example.com", "tags": ["nachtlauf"]}]

*** Test Cases ***
Nachtlauf läuft nie gegen Produktion
    Lade Json    ${UMGEBUNGEN}
    ${namen}=    Mit Tag    nachtlauf
    Should Not Contain    ${namen}    prod
```

Hier lädt der Test die Umgebungen selbst. Soll das einmal im `Suite Setup` passieren, braucht die Klasse `ROBOT_LIBRARY_SCOPE = "SUITE"` (Lektion „Library als Klasse“ im Block „Eigene Python-Libraries“). Sonst bekommt jeder Test ein frisches, leeres Objekt.

## Wiederholung {typ=karten}

```python karte
bestand = {"dev": 30, "prod": 10}
auswahl = []
for name in sorted(bestand):
    if bestand[name] < 20:
        auswahl.append(name)
print(auswahl)
```

```python karte
from dataclasses import dataclass, asdict

@dataclass
class Host:
    name: str
    port: int = 443

print(asdict(Host("api")))
```
