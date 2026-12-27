---
id: s1-b07-l02
titel: Virtuelle Umgebungen – Pakete pro Projekt trennen
stufe: 1
block: 7
block_titel: Brücke zu Robot Framework
nummer: 2
dauer_min: 25
version: 1
fuehrt_ein: [venv]
braucht: [print, strings, kommentare, variablen, zahlen, rechnen, bool, type, typumwandlung, objekte, methoden, f-strings, listen, index, len, in, listen-aendern, slicing, dict, get, tupel, sets, verschachtelt, vergleiche, bool-logik, if, einrueckung, for, range, while, schleifen-steuerung, zaehlmuster, assert, comprehensions, funktionen, return, parameter, scope, module, eigene-module, exceptions, raise, dateien, with, dateien-schreiben, json, klassen, self, zustand, klassen-design, debugging]
ziele:
  - Erklären, warum jedes Projekt eine eigene virtuelle Umgebung bekommt
  - Erklären, wie man eine venv anlegt, aktiviert und ihr Python aufruft, auf Windows und Linux
  - Aus Python heraus prüfen, ob eine venv aktiv ist
---

## Jedes Projekt sein eigenes Python {id=jedes-projekt-eigenes-python typ=info niveau=einstieg}

Projekt A braucht Robot Framework 7, Projekt B noch Version 6. Installierst du beides ins System-Python, überschreibt das eine das andere. Eine **virtuelle Umgebung** (kurz venv) löst das: Jedes Projekt bekommt einen eigenen Ordner mit eigenem Python und eigenen Paketen.

So legst du sie im Terminal an und nutzt sie:

```text
python -m venv .venv              # einmal pro Projekt: Ordner .venv anlegen
source .venv/bin/activate         # Linux und macOS: aktivieren
.venv\Scripts\activate            # Windows: aktivieren
python -m pip install robotframework
deactivate                        # wieder zum System-Python
```

Nach dem Aktivieren steht `(.venv)` vor der Eingabezeile, und `python` meint das Python der venv. In der Werkbank im Browser kannst du keine Befehle im Terminal ausführen. Die Aufgaben üben darum die Logik dahinter in Python. Eingerichtet wird die venv auf deinem Rechner in Etappe 4, in der Lektion „Robot Framework installieren“.

## Was eine venv ist {id=was-eine-venv-ist typ=info}

Eine venv ist nur ein Ordner, meist `.venv` im Projekt. Darin liegen:

| | Linux und macOS | Windows |
| --- | --- | --- |
| Python | `.venv/bin/python` | `.venv\Scripts\python.exe` |
| Aktivieren | `source .venv/bin/activate` | `.venv\Scripts\activate` |
| Pakete | `.venv/lib/python3.x/site-packages` | `.venv\Lib\site-packages` |

Aktivieren ist nur eine Bequemlichkeit: Es stellt den Pfad so um, dass `python` und `pip` aus der venv kommen. In Pipelines ruft man das Python der venv oft direkt auf, etwa `.venv/bin/python -m robot tests/`. Das ist eindeutig und braucht kein Aktivieren.

Aus Python heraus siehst du, ob eine venv läuft: `sys.prefix` ist der Ordner des laufenden Pythons, `sys.base_prefix` der Ordner der Grundinstallation. Sind sie verschieden, läuft eine venv.

```python
import sys

print(sys.prefix != sys.base_prefix)   # True in einer venv
```

Die venv gehört **nicht** ins Git-Repository: Sie ist groß und hängt vom Rechner ab. `.venv/` gehört in die `.gitignore`. Wie andere sie mit denselben Paketen nachbauen, zeigt die nächste Lektion.

```markdown hintergrund
`python -m pip` statt nur `pip` stellt sicher, dass `pip` zu genau diesem Python gehört. Bei mehreren Python-Versionen auf einem Rechner ist das der häufigste Grund für „Ich habe es doch installiert!“.

VS Code fragt nach dem Interpreter. Wähl dort das Python aus `.venv`, dann nutzen Editor, Terminal und Debugger dieselbe Umgebung.

Unter Windows kann PowerShell das Aktivierungsskript blockieren. Die Meldung erwähnt dann „Execution Policies“. Das ist eine Einstellung der IT, keine kaputte venv.
```

## Was gibt der Code aus? {id=was-gibt-der-code-aus typ=vorhersage}

Ein Skript wertet aus, wo welches Python läuft. Was erscheint?

```python code
import sys

umgebungen = {
    "Pipeline": ("/builds/app/.venv", "/usr/local"),
    "Laptop": ("/usr", "/usr"),
}
for name, pfade in umgebungen.items():
    prefix, base = pfade
    if prefix != base:
        print(name, "nutzt eine venv in", prefix)
    else:
        print(name, "nutzt das System-Python")
print("Werkbank in venv:", sys.prefix != sys.base_prefix)
```

```text denkfehler
Pipeline nutzt das System-Python
Laptop nutzt eine venv in /usr
Werkbank in venv: False
---
Verschiedene Ordner bedeuten venv. Bei der Pipeline unterscheiden sich `prefix` und `base`.
```

```text denkfehler
Pipeline nutzt eine venv in /builds/app/.venv
Laptop nutzt das System-Python
Werkbank in venv: True
---
In der Werkbank läuft Python im Browser ohne venv. `sys.prefix` und `sys.base_prefix` sind gleich.
```

```markdown erklaerung
Bei der Pipeline sind die Ordner verschieden: venv. Beim Laptop gleich: System-Python. Die Werkbank hat keine venv.
```

## Pfad zum Python der venv {id=pfad-zum-python typ=vorhersage niveau=einstieg}

Was gibt der Code aus?

```python code
ordner = ".venv"
system = "windows"
if system == "windows":
    python = ordner + "\\Scripts\\python.exe"
else:
    python = ordner + "/bin/python"
print(python)
```

```text denkfehler
.venv\\Scripts\\python.exe
---
`"\\"` im Code ist ein einzelner Backslash im Text. `print` zeigt ihn einfach.
```

```text denkfehler
.venv/bin/python
---
`system` ist `"windows"`, also läuft der `if`-Zweig.
```

```markdown erklaerung
Unter Windows liegt Python in `Scripts`. Im Code schreibt man jeden Backslash doppelt, ausgegeben wird er einfach.
```

## Fehler finden: Windows wird nie erkannt {id=fehler-finden-windows typ=bug}

Ein Einrichtungsskript sucht das Python der venv. Auf Windows-Rechnern liefert es trotzdem immer den Linux-Pfad.

**Aufgabe:** Führe den Code aus. `plattform` hat die Werte von `sys.platform`: `win32` unter Windows, `linux` unter Linux, `darwin` unter macOS. Repariere die Bedingung.

```python start
def venv_python(ordner, plattform):
    """Pfad zum Python der venv, plattform wie sys.platform."""
    if plattform == "windows":
        return ordner + "\\Scripts\\python.exe"
    return ordner + "/bin/python"

for plattform in ["win32", "linux", "darwin"]:
    print(plattform, venv_python(".venv", plattform))
```

```text tipp
`sys.platform` heißt unter Windows `win32`, auch auf 64-Bit-Rechnern.
```

```text tipp
Vorsicht mit `"win" in plattform`: Auch in `darwin` steckt `win`.
```

```python check
zeilen = [z.strip() for z in ausgabe.splitlines() if z.strip()]
pruefe(zeilen == ["win32 .venv\\Scripts\\python.exe", "linux .venv/bin/python", "darwin .venv/bin/python"], f"Die Ausgabe passt noch nicht: {zeilen}")
pruefe(venv_python("env", "win32") == "env\\Scripts\\python.exe", "Auch ein anderer Ordnername soll funktionieren.")
```

```python loesung
def venv_python(ordner, plattform):
    """Pfad zum Python der venv, plattform wie sys.platform."""
    if plattform == "win32":
        return ordner + "\\Scripts\\python.exe"
    return ordner + "/bin/python"

for plattform in ["win32", "linux", "darwin"]:
    print(plattform, venv_python(".venv", plattform))
```

```python falsch
def venv_python(ordner, plattform):
    """Pfad zum Python der venv, plattform wie sys.platform."""
    if "win" in plattform:
        return ordner + "\\Scripts\\python.exe"
    return ordner + "/bin/python"

for plattform in ["win32", "linux", "darwin"]:
    print(plattform, venv_python(".venv", plattform))
```

```python falsch
def venv_python(ordner, plattform):
    """Pfad zum Python der venv, plattform wie sys.platform."""
    if plattform != "linux":
        return ordner + "\\Scripts\\python.exe"
    return ordner + "/bin/python"

for plattform in ["win32", "linux", "darwin"]:
    print(plattform, venv_python(".venv", plattform))
```

```markdown merksatz
Vergleiche mit den echten Werten von `sys.platform`: `win32`, `linux`, `darwin`. Teiltexte wie `"win"` treffen mehr, als man denkt.
```

## Eine hilfreiche Warnung {id=hilfreiche-warnung typ=aendern}

Ein Startskript warnt, wenn keine venv aktiv ist. Die Warnung soll gleich sagen, was zu tun ist, und im guten Fall soll die Funktion zeigen, welche venv läuft.

**Aufgabe:** Ändere `venv_warnung` so, dass sie ohne venv `Keine virtuelle Umgebung aktiv. Anlegen: python -m venv .venv` zurückgibt und mit venv `venv aktiv: <prefix>` statt `None`. Erwartet:

```text
Keine virtuelle Umgebung aktiv. Anlegen: python -m venv .venv
venv aktiv: /projekt/.venv
Keine virtuelle Umgebung aktiv. Anlegen: python -m venv .venv
```

```python start
import sys

def venv_warnung(prefix, base_prefix):
    if prefix == base_prefix:
        return "Keine virtuelle Umgebung aktiv"
    return None

print(venv_warnung("/usr", "/usr"))
print(venv_warnung("/projekt/.venv", "/usr"))
print(venv_warnung(sys.prefix, sys.base_prefix))
```

```text tipp
Zwei Zeilen ändern sich: der Text im `if`-Zweig und das `return None` am Ende.
```

```text tipp
`return f"venv aktiv: {prefix}"`
```

```python check
zeilen = [z.strip() for z in ausgabe.splitlines() if z.strip()]
pruefe(zeilen == ["Keine virtuelle Umgebung aktiv. Anlegen: python -m venv .venv", "venv aktiv: /projekt/.venv", "Keine virtuelle Umgebung aktiv. Anlegen: python -m venv .venv"], f"Die Ausgabe passt noch nicht: {zeilen}")
pruefe(venv_warnung("/a/.venv", "/b") == "venv aktiv: /a/.venv", "Mit venv soll der Ordner der venv genannt werden.")
```

```python loesung
import sys

def venv_warnung(prefix, base_prefix):
    if prefix == base_prefix:
        return "Keine virtuelle Umgebung aktiv. Anlegen: python -m venv .venv"
    return f"venv aktiv: {prefix}"

print(venv_warnung("/usr", "/usr"))
print(venv_warnung("/projekt/.venv", "/usr"))
print(venv_warnung(sys.prefix, sys.base_prefix))
```

```python falsch
import sys

def venv_warnung(prefix, base_prefix):
    if prefix == base_prefix:
        return "Keine virtuelle Umgebung aktiv. Anlegen: python -m venv .venv"
    return None

print(venv_warnung("/usr", "/usr"))
print(venv_warnung("/projekt/.venv", "/usr"))
print(venv_warnung(sys.prefix, sys.base_prefix))
```

```python falsch
import sys

def venv_warnung(prefix, base_prefix):
    if prefix == base_prefix:
        return "Keine virtuelle Umgebung aktiv. Anlegen: python -m venv .venv"
    return f"venv aktiv: {base_prefix}"

print(venv_warnung("/usr", "/usr"))
print(venv_warnung("/projekt/.venv", "/usr"))
print(venv_warnung(sys.prefix, sys.base_prefix))
```

```markdown merksatz
Eine gute Warnung nennt nicht nur das Problem, sondern auch den nächsten Schritt.
```

## Der richtige Aktivierungsbefehl {id=richtiger-aktivierungsbefehl typ=schreiben}

Eine Anleitung für neue Teammitglieder soll den passenden Befehl zum Aktivieren anzeigen, je nach Shell.

**Aufgabe:** Schreib `aktivierung(shell, ordner=".venv")`. Sie gibt den Befehl zurück:

- `"bash"`: `source <ordner>/bin/activate`
- `"powershell"`: `<ordner>\Scripts\Activate.ps1`
- `"cmd"`: `<ordner>\Scripts\activate.bat`

Bei einer anderen Shell löst sie `ValueError("Unbekannte Shell: <shell>")` aus. Das Skript darunter soll ausgeben:

```text
bash: source .venv/bin/activate
powershell: .venv\Scripts\Activate.ps1
cmd: .venv\Scripts\activate.bat
Fehler: Unbekannte Shell: fish
```

```python start-einstieg
def aktivierung(shell, ordner=".venv"):
    if shell == ___:
        return f"source {ordner}/bin/activate"
    if shell == "powershell":
        return f"{ordner}\\Scripts\\Activate.ps1"
    if shell == "cmd":
        return f"{ordner}\\Scripts\\activate.bat"
    raise ___(f"Unbekannte Shell: {shell}")

for shell in ["bash", "powershell", "cmd", "fish"]:
    try:
        print(f"{shell}: {aktivierung(shell)}")
    except ValueError as fehler:
        print("Fehler:", fehler)
```

```python start
# Funktion aktivierung(shell, ordner=".venv")

for shell in ["bash", "powershell", "cmd", "fish"]:
    try:
        print(f"{shell}: {aktivierung(shell)}")
    except ValueError as fehler:
        print("Fehler:", fehler)
```

```python start-sicher
# Dein Code
```

```text tipp
Ein Backslash im Text wird doppelt geschrieben: `f"{ordner}\\Scripts\\Activate.ps1"`.
```

```text tipp
Hat keiner der drei Vergleiche gepasst, bleibt nur noch der Fehler: `raise ValueError(...)` als letzte Zeile.
```

```python check
zeilen = [z.strip() for z in ausgabe.splitlines() if z.strip()]
pruefe(zeilen == ["bash: source .venv/bin/activate", "powershell: .venv\\Scripts\\Activate.ps1", "cmd: .venv\\Scripts\\activate.bat", "Fehler: Unbekannte Shell: fish"], f"Die Ausgabe passt noch nicht: {zeilen}")
pruefe(aktivierung("bash", "env") == "source env/bin/activate", "Der Ordner soll sich angeben lassen.")
pruefe(aktivierung("powershell", "x") == "x\\Scripts\\Activate.ps1", "Der Ordner soll auch bei PowerShell gelten.")
```

```python loesung
def aktivierung(shell, ordner=".venv"):
    if shell == "bash":
        return f"source {ordner}/bin/activate"
    if shell == "powershell":
        return f"{ordner}\\Scripts\\Activate.ps1"
    if shell == "cmd":
        return f"{ordner}\\Scripts\\activate.bat"
    raise ValueError(f"Unbekannte Shell: {shell}")

for shell in ["bash", "powershell", "cmd", "fish"]:
    try:
        print(f"{shell}: {aktivierung(shell)}")
    except ValueError as fehler:
        print("Fehler:", fehler)
```

```python falsch
def aktivierung(shell, ordner=".venv"):
    if shell == "bash":
        return f"source {ordner}/bin/activate"
    if shell == "powershell":
        return f"{ordner}/Scripts/Activate.ps1"
    if shell == "cmd":
        return f"{ordner}/Scripts/activate.bat"
    raise ValueError(f"Unbekannte Shell: {shell}")

for shell in ["bash", "powershell", "cmd", "fish"]:
    try:
        print(f"{shell}: {aktivierung(shell)}")
    except ValueError as fehler:
        print("Fehler:", fehler)
```

```python falsch
def aktivierung(shell, ordner=".venv"):
    if shell == "bash":
        return "source .venv/bin/activate"
    if shell == "powershell":
        return ".venv\\Scripts\\Activate.ps1"
    if shell == "cmd":
        return ".venv\\Scripts\\activate.bat"
    raise ValueError(f"Unbekannte Shell: {shell}")

for shell in ["bash", "powershell", "cmd", "fish"]:
    try:
        print(f"{shell}: {aktivierung(shell)}")
    except ValueError as fehler:
        print("Fehler:", fehler)
```

```python falsch
def aktivierung(shell, ordner=".venv"):
    if shell == "bash":
        return f"source {ordner}/bin/activate"
    if shell == "powershell":
        return f"{ordner}\\Scripts\\Activate.ps1"
    return f"{ordner}\\Scripts\\activate.bat"

for shell in ["bash", "powershell", "cmd", "fish"]:
    try:
        print(f"{shell}: {aktivierung(shell)}")
    except ValueError as fehler:
        print("Fehler:", fehler)
```

```python richtig
BEFEHLE = {
    "bash": "source {}/bin/activate",
    "powershell": "{}\\Scripts\\Activate.ps1",
    "cmd": "{}\\Scripts\\activate.bat",
}

def aktivierung(shell, ordner=".venv"):
    if shell not in BEFEHLE:
        raise ValueError(f"Unbekannte Shell: {shell}")
    return BEFEHLE[shell].replace("{}", ordner)

for shell in ["bash", "powershell", "cmd", "fish"]:
    try:
        print(f"{shell}: {aktivierung(shell)}")
    except ValueError as fehler:
        print("Fehler:", fehler)
```

```markdown merksatz
Unter Linux und macOS heißt der Ordner `bin`, unter Windows `Scripts`. Wer Anleitungen für beide schreibt, nennt beide Befehle.
```

## Herausforderung: Umgebung vor dem Lauf prüfen {id=herausforderung-umgebung-pruefen typ=schreiben niveau=sicher}

Bevor die Tests starten, soll ein Skript prüfen, ob es in einer venv und mit einer ausreichend neuen Python-Version läuft.

**Aufgabe:** Schreib `pruefe_umgebung(prefix, base_prefix, version, mindestens=(3, 10))`. `version` ist ein Tupel wie `(3, 12)`. Sie gibt eine Liste der Probleme zurück, in dieser Reihenfolge:

- `keine virtuelle Umgebung`, wenn beide Ordner gleich sind,
- `Python 3.9 zu alt, mindestens 3.10` (mit den echten Zahlen), wenn die Version kleiner ist als `mindestens`.

Prüfe damit die Fälle in `faelle` und zuletzt die Werkbank selbst mit `sys.prefix`, `sys.base_prefix` und `sys.version_info[:2]`. Erwartet:

```text
Pipeline: OK
Alter Rechner: Python 3.9 zu alt, mindestens 3.10
Laptop: keine virtuelle Umgebung; Python 3.8 zu alt, mindestens 3.10
Werkbank: keine virtuelle Umgebung
```

```python start
import sys

faelle = {
    "Pipeline": ("/builds/.venv", "/usr", (3, 12)),
    "Alter Rechner": ("/opt/.venv", "/usr", (3, 9)),
    "Laptop": ("/usr", "/usr", (3, 8)),
}
# Dein Code
```

```text tipp
Tupel vergleicht Python Stelle für Stelle: `(3, 9) < (3, 10)` ist wahr, `(4, 0) < (3, 10)` nicht. Damit brauchst du keinen eigenen Vergleich der Teile.
```

```text tipp
Für die Ausgabe: `"; ".join(probleme)` oder `OK`, wenn die Liste leer ist.
```

```python check
zeilen = [z.strip() for z in ausgabe.splitlines() if z.strip()]
pruefe(zeilen == ["Pipeline: OK", "Alter Rechner: Python 3.9 zu alt, mindestens 3.10", "Laptop: keine virtuelle Umgebung; Python 3.8 zu alt, mindestens 3.10", "Werkbank: keine virtuelle Umgebung"], f"Die Ausgabe passt noch nicht: {zeilen}")
for argumente, soll in [
    (("/a", "/b", (3, 10)), []),
    (("/a", "/b", (4, 0)), []),
    (("/a", "/a", (3, 10)), ["keine virtuelle Umgebung"]),
    (("/a", "/b", (3, 11), (3, 12)), ["Python 3.11 zu alt, mindestens 3.12"]),
]:
    ist = pruefe_umgebung(*argumente)
    pruefe(ist == soll, f"pruefe_umgebung{argumente} soll {soll!r} liefern, nicht {ist!r}.")
```

```python loesung
import sys

faelle = {
    "Pipeline": ("/builds/.venv", "/usr", (3, 12)),
    "Alter Rechner": ("/opt/.venv", "/usr", (3, 9)),
    "Laptop": ("/usr", "/usr", (3, 8)),
}

def pruefe_umgebung(prefix, base_prefix, version, mindestens=(3, 10)):
    probleme = []
    if prefix == base_prefix:
        probleme.append("keine virtuelle Umgebung")
    if version < mindestens:
        probleme.append(f"Python {version[0]}.{version[1]} zu alt, mindestens {mindestens[0]}.{mindestens[1]}")
    return probleme

def zeige(name, probleme):
    if probleme:
        print(f"{name}: {'; '.join(probleme)}")
    else:
        print(f"{name}: OK")

for name, werte in faelle.items():
    prefix, base, version = werte
    zeige(name, pruefe_umgebung(prefix, base, version))
zeige("Werkbank", pruefe_umgebung(sys.prefix, sys.base_prefix, sys.version_info[:2]))
```

```python falsch
import sys

faelle = {
    "Pipeline": ("/builds/.venv", "/usr", (3, 12)),
    "Alter Rechner": ("/opt/.venv", "/usr", (3, 9)),
    "Laptop": ("/usr", "/usr", (3, 8)),
}

def pruefe_umgebung(prefix, base_prefix, version, mindestens=(3, 10)):
    probleme = []
    if prefix == base_prefix:
        probleme.append("keine virtuelle Umgebung")
    if version[1] < mindestens[1]:
        probleme.append(f"Python {version[0]}.{version[1]} zu alt, mindestens {mindestens[0]}.{mindestens[1]}")
    return probleme

def zeige(name, probleme):
    if probleme:
        print(f"{name}: {'; '.join(probleme)}")
    else:
        print(f"{name}: OK")

for name, werte in faelle.items():
    prefix, base, version = werte
    zeige(name, pruefe_umgebung(prefix, base, version))
zeige("Werkbank", pruefe_umgebung(sys.prefix, sys.base_prefix, sys.version_info[:2]))
```

```python falsch
import sys

faelle = {
    "Pipeline": ("/builds/.venv", "/usr", (3, 12)),
    "Alter Rechner": ("/opt/.venv", "/usr", (3, 9)),
    "Laptop": ("/usr", "/usr", (3, 8)),
}

def pruefe_umgebung(prefix, base_prefix, version, mindestens=(3, 10)):
    probleme = []
    if prefix == base_prefix:
        probleme.append("keine virtuelle Umgebung")
    if version <= mindestens:
        probleme.append(f"Python {version[0]}.{version[1]} zu alt, mindestens {mindestens[0]}.{mindestens[1]}")
    return probleme

def zeige(name, probleme):
    if probleme:
        print(f"{name}: {'; '.join(probleme)}")
    else:
        print(f"{name}: OK")

for name, werte in faelle.items():
    prefix, base, version = werte
    zeige(name, pruefe_umgebung(prefix, base, version))
zeige("Werkbank", pruefe_umgebung(sys.prefix, sys.base_prefix, sys.version_info[:2]))
```

```python falsch
import sys

faelle = {
    "Pipeline": ("/builds/.venv", "/usr", (3, 12)),
    "Alter Rechner": ("/opt/.venv", "/usr", (3, 9)),
    "Laptop": ("/usr", "/usr", (3, 8)),
}

def pruefe_umgebung(prefix, base_prefix, version, mindestens=(3, 10)):
    probleme = []
    if version < mindestens:
        probleme.append(f"Python {version[0]}.{version[1]} zu alt, mindestens {mindestens[0]}.{mindestens[1]}")
    if prefix == base_prefix:
        probleme.append("keine virtuelle Umgebung")
    return probleme

def zeige(name, probleme):
    if probleme:
        print(f"{name}: {'; '.join(probleme)}")
    else:
        print(f"{name}: OK")

for name, werte in faelle.items():
    prefix, base, version = werte
    zeige(name, pruefe_umgebung(prefix, base, version))
zeige("Werkbank", pruefe_umgebung(sys.prefix, sys.base_prefix, sys.version_info[:2]))
```

```python richtig
import sys

faelle = {
    "Pipeline": ("/builds/.venv", "/usr", (3, 12)),
    "Alter Rechner": ("/opt/.venv", "/usr", (3, 9)),
    "Laptop": ("/usr", "/usr", (3, 8)),
}

def pruefe_umgebung(prefix, base_prefix, version, mindestens=(3, 10)):
    probleme = []
    if prefix == base_prefix:
        probleme.append("keine virtuelle Umgebung")
    if version < mindestens:
        major, minor = version
        soll_major, soll_minor = mindestens
        probleme.append(f"Python {major}.{minor} zu alt, mindestens {soll_major}.{soll_minor}")
    return probleme

pruefungen = {}
for name in faelle:
    prefix, base, version = faelle[name]
    pruefungen[name] = pruefe_umgebung(prefix, base, version)
pruefungen["Werkbank"] = pruefe_umgebung(sys.prefix, sys.base_prefix, sys.version_info[:2])
for name, probleme in pruefungen.items():
    text = "OK"
    if probleme:
        text = "; ".join(probleme)
    print(f"{name}: {text}")
```

```markdown merksatz
Ein Skript, das seine Umgebung vor dem Lauf prüft, erspart rätselhafte Fehler mitten im Lauf. Versionen vergleichst du als Tupel.
```

## Wofür in Robot Framework? {id=wofuer-in-robot-framework typ=robot}

Robot Framework und seine Libraries installierst du immer in eine venv. Eine Pipeline-Stufe sieht typischerweise so aus:

```text
python -m venv .venv
.venv/bin/python -m pip install robotframework robotframework-browser
.venv/bin/rfbrowser init
.venv/bin/python -m robot --outputdir ergebnisse tests/
```

`rfbrowser init` lädt die Browser für die Browser-Library herunter, ebenfalls in die venv. Mit einem kleinen Test prüfst du, ob die Suite wirklich darin läuft:

```robot
*** Test Cases ***
Tests laufen in der venv
    ${python}=    Evaluate    sys.executable    modules=sys
    Log    Python: ${python}
    ${in_venv}=    Evaluate    sys.prefix != sys.base_prefix    modules=sys
    Should Be True    ${in_venv}    Robot Framework läuft nicht in einer virtuellen Umgebung
```

`Evaluate` führt einen Python-Ausdruck aus. Hier ist es genau die Prüfung aus dieser Lektion, als Test für die Pipeline.

## Wiederholung {typ=karten}

```python karte
import sys
print(sys.prefix == sys.base_prefix)
```

```python karte
print((3, 9) < (3, 10), (4, 0) < (3, 10))
```

```python karte
ordner = ".venv"
print(ordner + "/bin/python", ordner + "\\Scripts\\python.exe")
```

## Einstufung: venv erkennen {id=einstufung-venv-erkennen typ=vorhersage zweck=einstufung}

Was gibt der Code aus?

```python code
import sys

def beschreibe(prefix, base_prefix):
    if prefix != base_prefix:
        return "venv"
    return "System"

print(beschreibe("/projekt/.venv", "/usr"), beschreibe("/usr", "/usr"))
print(beschreibe(sys.prefix, sys.base_prefix))
```

```text denkfehler
System venv
System
---
Verschiedene Ordner bedeuten venv: `/projekt/.venv` ist nicht `/usr`.
```

```text denkfehler
venv System
venv
---
Die Werkbank läuft ohne venv. Dort sind `sys.prefix` und `sys.base_prefix` gleich.
```

## Einstufung: Prüfung vervollständigen {id=einstufung-pruefung-vervollstaendigen typ=luecke zweck=einstufung}

**Aufgabe:** `in_venv` soll `True` liefern, wenn eine virtuelle Umgebung läuft. Ersetze die Lücke durch das passende Attribut von `sys`.

```python start
import sys

def in_venv():
    return sys.prefix != sys.___

print(in_venv())
```

```python check
import sys
pruefe(ausgabe.strip() == "False", "In der Werkbank läuft keine venv, also False.")
vorher = sys.prefix
sys.prefix = "/projekt/.venv"
try:
    in_einer_venv = in_venv()
finally:
    sys.prefix = vorher
pruefe(in_einer_venv is True, "Läuft eine venv, ist sys.prefix ein anderer Ordner. Dann soll in_venv() True liefern.")
```

```python loesung
import sys

def in_venv():
    return sys.prefix != sys.base_prefix

print(in_venv())
```

```python falsch
import sys

def in_venv():
    return sys.prefix != sys.prefix

print(in_venv())
```

```python falsch
import sys

def in_venv():
    return sys.prefix != sys.platform

print(in_venv())
```
