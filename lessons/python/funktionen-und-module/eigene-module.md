---
titel: Eigene Module
dauer_min: 25
version: 1
fuehrt_ein: [eigene-module]
ziele:
  - Erklären, wie aus einer eigenen .py-Datei ein Modul wird, das andere Skripte importieren
  - Mit if __name__ == "__main__": Code nur beim direkten Start ausführen
  - Ein Skript in Konstanten, Funktionen und einen Startteil gliedern
---

## Eine Datei, viele Nutzer {id=eine-datei-viele-nutzer typ=info niveau=einstieg}

Jede Python-Datei ist ein Modul. Legst du Funktionen in eine Datei `logtools.py`, kann jedes andere Skript im selben Ordner sie importieren:

```python
# Datei logtools.py
def zaehle(log, level):
    ergebnis = []
    for z in log:
        if z.startswith(level):
            ergebnis.append(z)
    return len(ergebnis)
```

```python
# Datei auswertung.py, im selben Ordner
from logtools import zaehle
print(zaehle(["ERROR a", "INFO b"], "ERROR"))
```

So schreibst du eine Funktion einmal und nutzt sie in vielen Skripten. In der Lern-App gibt es nur eine Datei pro Aufgabe. Darum stehen Modul und Nutzung hier im selben Editor. Auf deinem Rechner wären es zwei Dateien.

## Der Startteil mit __name__ {id=startteil-mit-name typ=info}

Beim Import führt Python das Modul einmal **komplett** aus. Stehen darin Testausgaben, erscheinen sie in jedem Skript, das importiert. Darum bekommt jedes Modul einen **Startteil**, der nur läuft, wenn du die Datei direkt startest:

```python
"""Hilfsfunktionen für Logdateien."""

STANDARD_LEVEL = "ERROR"

def zaehle(log, level=STANDARD_LEVEL):
    """Zählt die Zeilen, die mit level beginnen."""
    ergebnis = []
    for z in log:
        if z.startswith(level):
            ergebnis.append(z)
    return len(ergebnis)

if __name__ == "__main__":
    print(zaehle(["ERROR a", "INFO b"]))
```

`__name__` ist ein Name, den Python selbst setzt: `"__main__"`, wenn die Datei direkt gestartet wird, und `"logtools"`, wenn sie importiert wird. Die Reihenfolge im Modul: Beschreibung, Imports, Konstanten in GROSSBUCHSTABEN, Funktionen, Startteil. Der Text in dreifachen Anführungszeichen direkt unter `def` beschreibt die Funktion; Editoren zeigen ihn als Hilfe an.

```markdown hintergrund
Eigene Module findet Python im Ordner des gestarteten Skripts, danach in der Standardbibliothek und den installierten Paketen. Nenn deine Datei darum nie wie ein Modul der Standardbibliothek: Eine eigene `statistics.py` verdeckt das echte Modul, und plötzlich fehlt `median`.

Beim ersten Import legt Python einen Ordner `__pycache__` mit vorübersetzten Dateien an. Er gehört nicht ins Git-Repository.
```

## Was gibt der Code aus? {id=was-gibt-der-code-aus typ=vorhersage}

In der Lern-App wird der Code immer direkt gestartet. Was erscheint?

```python code
def zaehle(log, level):
    ergebnis = []
    for z in log:
        if z.startswith(level):
            ergebnis.append(z)
    return len(ergebnis)

print("Modul geladen")

if __name__ == "__main__":
    print("Selbsttest:", zaehle(["ERROR a", "INFO b"], "ERROR"))
```

```text denkfehler
Selbsttest: 1
---
`print("Modul geladen")` steht außerhalb jeder Funktion und jedes `if`. Es läuft immer, beim Start und beim Import.
```

```text denkfehler
Modul geladen
---
Hier wird die Datei direkt gestartet, `__name__` ist `"__main__"`. Der Startteil läuft also auch.
```

```text tipp
Welche Zeilen laufen beim Start sofort? `def` legt die Funktion nur an, sie läuft erst beim Aufruf.
```

```text tipp
Beim direkten Start ist `__name__` gleich `"__main__"`, der Startteil läuft also. `print("Modul geladen")` läuft immer.
```

```markdown erklaerung
Beim direkten Start laufen beide Ausgaben. Beim Import liefe nur `Modul geladen`, und genau solche Zeilen gehören deshalb nicht auf die oberste Ebene.
```

## Was steht in __name__? {id=was-steht-in-name typ=vorhersage niveau=einstieg}

Was gibt der Code aus, wenn er direkt gestartet wird?

```python code
print(__name__)
print(__name__ == "__main__")
```

```text denkfehler
main
True
---
Der Wert ist `__main__`, mit je zwei Unterstrichen vorn und hinten.
```

```text denkfehler
dein_code
False
---
Beim direkten Start setzt Python `__name__` immer auf `__main__`, egal wie die Datei heißt. Den Dateinamen bekommt es nur beim Import.
```

```text tipp
Die Datei wird direkt gestartet, nicht importiert.
```

```text tipp
Beim direkten Start ist `__name__` immer `__main__`, mit zwei Unterstrichen vorn und hinten.
```

```markdown erklaerung
Direkt gestartet heißt das Modul `__main__`. Darum ist der Vergleich `True`.
```

## Fehler finden: Import druckt Testausgabe {id=fehler-finden-import-druckt typ=bug}

Ein Kollege importiert dein Modul `urltools` und wundert sich: Bei jedem Start seiner Tests erscheint dein Selbsttest.

**Aufgabe:** Sorg dafür, dass der Selbsttest nur beim direkten Start läuft. Beim Import soll das Modul nichts ausgeben. Die Funktion selbst bleibt.

```python start
def url_fuer(host, port=443):
    return f"https://{host}:{port}"

print("Selbsttest:", url_fuer("int.example.com"))
assert url_fuer("x", 80) == "https://x:80"
```

```text tipp
Beim Import läuft alles auf oberster Ebene. Die beiden letzten Zeilen gehören in einen Startteil.
```

```text tipp
`if __name__ == "__main__":` und darunter, eingerückt, die beiden Zeilen.
```

```python check
import contextlib
import io
pruefe("Selbsttest: https://int.example.com:443" in ausgabe, "Beim direkten Start soll der Selbsttest weiterhin erscheinen.")
puffer = io.StringIO()
modul = {"__name__": "urltools"}
with contextlib.redirect_stdout(puffer):
    exec(code, modul)
pruefe(puffer.getvalue() == "", f"Beim Import erscheint noch: {puffer.getvalue().strip()!r}. Der Selbsttest gehört in den Startteil.")
pruefe(modul["url_fuer"]("y", 8080) == "https://y:8080", "Die Funktion url_fuer soll beim Import verfügbar bleiben.")
```

```python loesung
def url_fuer(host, port=443):
    return f"https://{host}:{port}"

if __name__ == "__main__":
    print("Selbsttest:", url_fuer("int.example.com"))
    assert url_fuer("x", 80) == "https://x:80"
```

```python falsch
def url_fuer(host, port=443):
    return f"https://{host}:{port}"

if __name__ == "main":
    print("Selbsttest:", url_fuer("int.example.com"))
    assert url_fuer("x", 80) == "https://x:80"
```

```python falsch
def url_fuer(host, port=443):
    return f"https://{host}:{port}"

if __name__ == "__main__":
    print("Selbsttest:", url_fuer("int.example.com"))
assert url_fuer("x", 80) == "https://x:80"
print("geladen")
```

```markdown merksatz
Was nur beim direkten Start passieren soll, gehört unter `if __name__ == "__main__":`. Beim Import bleibt das Modul dann still.
```

## Konstante statt fester Zahl {id=konstante-statt-zahl typ=aendern}

Die 30 Sekunden stehen an zwei Stellen. Wer sie ändert, vergisst leicht eine.

**Aufgabe:** Leg oben im Modul die Konstante `STANDARD_TIMEOUT = 45` an und nutze sie in **beiden** Funktionen statt der festen 30.

```python start
def warte_text(dienst):
    return f"warte bis zu 30 s auf {dienst}"

def ist_zu_langsam(sekunden):
    return sekunden > 30

if __name__ == "__main__":
    print(warte_text("login"))
    print(ist_zu_langsam(40))
```

```text tipp
Die Konstante steht ganz oben, vor den Funktionen. Konstanten schreibt man in Großbuchstaben.
```

```text tipp
Im f-String: `{STANDARD_TIMEOUT}`. Im Vergleich: `sekunden > STANDARD_TIMEOUT`.
```

```python check
pruefe(warte_text("x") == "warte bis zu 45 s auf x", f"warte_text(\"x\") liefert {warte_text('x')!r}.")
pruefe(ist_zu_langsam(40) is False and ist_zu_langsam(46) is True, "ist_zu_langsam soll ab mehr als 45 Sekunden True liefern.")
fall = nochmal(STANDARD_TIMEOUT=10)
pruefe(fall.warte_text("y") == "warte bis zu 10 s auf y" and fall.ist_zu_langsam(11), "Beide Funktionen sollen die Konstante nutzen. Steht noch irgendwo eine feste Zahl?")
```

```python loesung
STANDARD_TIMEOUT = 45

def warte_text(dienst):
    return f"warte bis zu {STANDARD_TIMEOUT} s auf {dienst}"

def ist_zu_langsam(sekunden):
    return sekunden > STANDARD_TIMEOUT

if __name__ == "__main__":
    print(warte_text("login"))
    print(ist_zu_langsam(40))
```

```python falsch
def warte_text(dienst):
    return f"warte bis zu 45 s auf {dienst}"

def ist_zu_langsam(sekunden):
    return sekunden > 45

if __name__ == "__main__":
    print(warte_text("login"))
    print(ist_zu_langsam(40))
```

```python falsch
STANDARD_TIMEOUT = 45

def warte_text(dienst):
    return f"warte bis zu {STANDARD_TIMEOUT} s auf {dienst}"

def ist_zu_langsam(sekunden):
    return sekunden > 45

if __name__ == "__main__":
    print(warte_text("login"))
    print(ist_zu_langsam(40))
```

```markdown merksatz
Ein Wert, der an mehreren Stellen gilt, wird eine Konstante oben im Modul. Geändert wird er dann an genau einer Stelle.
```

## Ein kleines Modul {id=ein-kleines-modul typ=schreiben}

Du baust ein Modul, das andere Skripte für Logzeilen importieren können.

**Aufgabe:** Schreib zwei Funktionen und einen Startteil:

- `ist_fehler(zeile)` gibt `True` zurück, wenn die Zeile mit `ERROR` beginnt.
- `fehlerzeilen(log)` gibt die Liste der Fehlerzeilen zurück und nutzt dafür `ist_fehler`.
- Der Startteil gibt für `beispiel = ["ERROR a", "INFO b", "ERROR c"]` die Zeile `2 Fehlerzeilen` aus. Beim Import bleibt das Modul still.

```python start-einstieg
def ist_fehler(zeile):
    return zeile.startswith(___)

def fehlerzeilen(log):
    ergebnis = []
    for z in log:
        if ist_fehler(z):
            ergebnis.append(z)
    return ergebnis

if __name__ == ___:
    beispiel = ["ERROR a", "INFO b", "ERROR c"]
    print(len(fehlerzeilen(beispiel)), "Fehlerzeilen")
```

```python start
# ist_fehler(zeile) und fehlerzeilen(log)

if __name__ == "__main__":
    beispiel = ["ERROR a", "INFO b", "ERROR c"]
    print(len(fehlerzeilen(beispiel)), "Fehlerzeilen")
```

```python start-sicher
# Dein Code
```

```text tipp
`ist_fehler` braucht nur eine Zeile: `return zeile.startswith("ERROR")`.
```

```text tipp
`fehlerzeilen` ruft für jede Zeile `ist_fehler` auf und behält die passenden: Schleife, `if`, `append`.
```

```text tipp
Der Vergleich im Startteil lautet `__name__ == "__main__"`, mit je zwei Unterstrichen.
```

```python check
import contextlib
import io
pruefe(ist_fehler("ERROR x") is True and ist_fehler("INFO ERROR") is False, "ist_fehler soll nur Zeilen erkennen, die mit ERROR beginnen.")
pruefe(fehlerzeilen(["INFO a", "ERROR b", "ERROR c"]) == ["ERROR b", "ERROR c"], "fehlerzeilen soll die Liste der Fehlerzeilen zurückgeben.")
pruefe(fehlerzeilen([]) == [], "fehlerzeilen([]) soll eine leere Liste liefern.")
pruefe("2 Fehlerzeilen" in ausgabe, "Der Startteil soll 2 Fehlerzeilen ausgeben.")
puffer = io.StringIO()
with contextlib.redirect_stdout(puffer):
    exec(code, {"__name__": "logtools"})
pruefe(puffer.getvalue() == "", "Beim Import soll das Modul nichts ausgeben. Steht die Ausgabe im Startteil?")
```

```python loesung
def ist_fehler(zeile):
    return zeile.startswith("ERROR")

def fehlerzeilen(log):
    ergebnis = []
    for z in log:
        if ist_fehler(z):
            ergebnis.append(z)
    return ergebnis

if __name__ == "__main__":
    beispiel = ["ERROR a", "INFO b", "ERROR c"]
    print(len(fehlerzeilen(beispiel)), "Fehlerzeilen")
```

```python falsch
def ist_fehler(zeile):
    return "ERROR" in zeile

def fehlerzeilen(log):
    ergebnis = []
    for z in log:
        if ist_fehler(z):
            ergebnis.append(z)
    return ergebnis

if __name__ == "__main__":
    beispiel = ["ERROR a", "INFO b", "ERROR c"]
    print(len(fehlerzeilen(beispiel)), "Fehlerzeilen")
```

```python falsch
def ist_fehler(zeile):
    return zeile.startswith("ERROR")

def fehlerzeilen(log):
    ergebnis = []
    for z in log:
        if ist_fehler(z):
            ergebnis.append(z)
    return ergebnis

beispiel = ["ERROR a", "INFO b", "ERROR c"]
print(len(fehlerzeilen(beispiel)), "Fehlerzeilen")
```

```python falsch
def ist_fehler(zeile):
    return zeile.startswith("ERROR")

def fehlerzeilen(log):
    auswahl = []
    for z in log:
        if ist_fehler(z):
            auswahl.append(z)
    print(auswahl)

if __name__ == "__main__":
    beispiel = ["ERROR a", "INFO b", "ERROR c"]
    print(2, "Fehlerzeilen")
```

```python richtig
def ist_fehler(zeile):
    """True für Zeilen, die mit ERROR beginnen."""
    return zeile.split(" ")[0] == "ERROR"

def fehlerzeilen(log):
    treffer = []
    for zeile in log:
        if ist_fehler(zeile):
            treffer.append(zeile)
    return treffer

if __name__ == "__main__":
    print(len(fehlerzeilen(["ERROR a", "INFO b", "ERROR c"])), "Fehlerzeilen")
```

```markdown merksatz
Ein gutes Modul besteht aus Funktionen, die zusammenarbeiten, und einem Startteil zum Ausprobieren. Importiert wird es still.
```

## Herausforderung: Konfig-Modul mit Selbsttest {id=herausforderung-konfig-modul typ=schreiben niveau=sicher}

Konfigurationen liegen oft als Zeilen der Form `schluessel=wert` vor.

**Aufgabe:** Schreib ein Modul mit zwei Funktionen und einem Startteil:

- `lade(zeilen)` gibt ein Dictionary zurück. Leere Zeilen und Zeilen mit `#` am Anfang überspringt es; Leerzeichen um Schlüssel und Wert fallen weg. Besteht ein Wert nur aus Ziffern, wird er eine Zahl.
- `wert(konfig, schluessel, standard=None)` gibt den Wert zurück oder den Standardwert.
- Der Startteil prüft beide Funktionen mit mindestens einem `assert` und gibt danach `Selbsttest ok` aus. Beim Import bleibt das Modul still.

```python start
# Dein Modul
```

```text tipp
`zeile.split("=", 1)` trennt nur am ersten Gleichheitszeichen; so darf der Wert selbst ein `=` enthalten. `.isdigit()` prüft, ob ein Text nur aus Ziffern besteht.
```

```text tipp
`wert` ist ein Einzeiler mit `.get()`.
```

```python check
import contextlib
import io
k = lade(["# Kommentar", "timeout = 30", "", "url=https://int.example.com/?a=b", "retries=2"])
pruefe(k == {"timeout": 30, "url": "https://int.example.com/?a=b", "retries": 2}, f"lade(...) liefert {k!r}.")
pruefe(lade([]) == {}, "lade([]) soll ein leeres Dictionary liefern.")
pruefe(wert(k, "timeout") == 30 and wert(k, "fehlt") is None and wert(k, "fehlt", 5) == 5, "wert() soll den Wert oder den Standardwert liefern.")
pruefe("Selbsttest ok" in ausgabe, "Beim direkten Start soll Selbsttest ok erscheinen.")
pruefe("assert" in code, "Prüf im Startteil mit assert.")
puffer = io.StringIO()
with contextlib.redirect_stdout(puffer):
    exec(code, {"__name__": "konfig"})
pruefe(puffer.getvalue() == "", "Beim Import soll das Modul nichts ausgeben.")
```

```python loesung
"""Konfiguration aus Zeilen der Form schluessel=wert lesen."""


def lade(zeilen):
    konfig = {}
    for zeile in zeilen:
        zeile = zeile.strip()
        if zeile == "" or zeile.startswith("#"):
            continue
        schluessel, text = zeile.split("=", 1)
        text = text.strip()
        if text.isdigit():
            konfig[schluessel.strip()] = int(text)
        else:
            konfig[schluessel.strip()] = text
    return konfig


def wert(konfig, schluessel, standard=None):
    return konfig.get(schluessel, standard)


if __name__ == "__main__":
    probe = lade(["a = 1", "# x", "b=zwei"])
    assert probe == {"a": 1, "b": "zwei"}
    assert wert(probe, "c", 3) == 3
    print("Selbsttest ok")
```

```python falsch
def lade(zeilen):
    konfig = {}
    for zeile in zeilen:
        if zeile == "" or zeile.startswith("#"):
            continue
        schluessel, text = zeile.split("=")
        konfig[schluessel.strip()] = text.strip()
    return konfig


def wert(konfig, schluessel, standard=None):
    return konfig.get(schluessel, standard)


if __name__ == "__main__":
    assert wert({}, "a") is None
    print("Selbsttest ok")
```

```python falsch
def lade(zeilen):
    konfig = {}
    for zeile in zeilen:
        zeile = zeile.strip()
        if zeile == "" or zeile.startswith("#"):
            continue
        schluessel, text = zeile.split("=", 1)
        text = text.strip()
        if text.isdigit():
            konfig[schluessel.strip()] = int(text)
        else:
            konfig[schluessel.strip()] = text
    return konfig


def wert(konfig, schluessel, standard=None):
    return konfig[schluessel]


if __name__ == "__main__":
    assert lade(["a=1"]) == {"a": 1}
    print("Selbsttest ok")
```

```python falsch
def lade(zeilen):
    konfig = {}
    for zeile in zeilen:
        zeile = zeile.strip()
        if zeile == "" or zeile.startswith("#"):
            continue
        schluessel, text = zeile.split("=", 1)
        text = text.strip()
        if text.isdigit():
            konfig[schluessel.strip()] = int(text)
        else:
            konfig[schluessel.strip()] = text
    return konfig


def wert(konfig, schluessel, standard=None):
    return konfig.get(schluessel, standard)


assert lade(["a=1"]) == {"a": 1}
print("Selbsttest ok")
```

```python richtig
def lade(zeilen):
    konfig = {}
    for roh in zeilen:
        zeile = roh.strip()
        if not zeile or zeile[0] == "#":
            continue
        teile = zeile.split("=", 1)
        schluessel = teile[0].strip()
        wert_text = teile[1].strip()
        konfig[schluessel] = int(wert_text) if wert_text.isdigit() else wert_text
    return konfig


def wert(konfig, schluessel, standard=None):
    if schluessel in konfig:
        return konfig[schluessel]
    return standard


if __name__ == "__main__":
    assert lade(["x=5"]) == {"x": 5}, "Zahl erwartet"
    assert wert({}, "y", "z") == "z"
    print("Selbsttest ok")
```

```markdown merksatz
Ein Modul mit Selbsttest im Startteil prüft sich bei jedem direkten Start selbst. Wer es importiert, merkt davon nichts.
```

## Wofür in Robot Framework? {id=wofuer-in-robot-framework typ=robot}

Robot Framework kann eigene Python-Module als Library einbinden. Jede Funktion darin wird ein Keyword:

```robot
*** Settings ***
Library    logtools.py
Resource    gemeinsam.resource

*** Test Cases ***
Fehler im Log zählen
    ${anzahl}=    Zaehle    ${LOG}    ERROR
    Should Be Equal As Integers    ${anzahl}    2
```

Robot importiert `logtools.py` wie Python: Alles auf oberster Ebene läuft dabei einmal. Darum gehören Testausgaben in den Startteil. Eine `.resource`-Datei ist das Gegenstück auf Robot-Seite: eigene Keywords und Variablen, die viele Testdateien gemeinsam nutzen.

## Wiederholung {typ=karten}

```python karte
WERT = 5
def doppelt():
    return WERT * 2
print(doppelt())
```

```python karte
if __name__ == "__main__":
    print("direkt gestartet")
else:
    print("importiert")
```

## Einstufung: Startteil lesen {id=einstufung-startteil-lesen typ=vorhersage zweck=einstufung}

Was gibt der Code beim direkten Start aus?

```python code
GRENZE = 3

def zu_viele(fehler):
    return fehler > GRENZE

if __name__ == "__main__":
    print(zu_viele(3), zu_viele(4))
print("Ende")
```

```text denkfehler
True True
Ende
---
`zu_viele(3)` prüft `3 > 3`, und das ist `False`.
```

```text denkfehler
Ende
---
Beim direkten Start ist `__name__` gleich `"__main__"`. Der Startteil läuft.
```

## Einstufung: Startteil anlegen {id=einstufung-startteil-anlegen typ=luecke zweck=einstufung}

**Aufgabe:** Die Ausgabe soll nur beim direkten Start erscheinen. Ersetze die Lücke.

```python start
def gruss():
    return "Hallo"

if __name__ == ___:
    print(gruss())
```

```python check
pruefe("Hallo" in ausgabe, "Beim direkten Start soll Hallo erscheinen.")
```

```python loesung
def gruss():
    return "Hallo"

if __name__ == "__main__":
    print(gruss())
```

```python falsch
def gruss():
    return "Hallo"

if __name__ == "main":
    print(gruss())
```

```python falsch
def gruss():
    return "Hallo"

if __name__ == "gruss":
    print(gruss())
```
