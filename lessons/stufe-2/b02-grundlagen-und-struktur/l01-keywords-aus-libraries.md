---
id: s2-b02-l01
titel: Keywords aus Libraries
stufe: 2
block: 2
block_titel: Grundlagen und Struktur
nummer: 1
dauer_min: 30
version: 1
fuehrt_ein: [rf-libraries]
braucht: [print, strings, kommentare, variablen, zahlen, rechnen, bool, type, typumwandlung, objekte, methoden, f-strings, listen, index, len, in, listen-aendern, slicing, dict, get, tupel, sets, verschachtelt, vergleiche, bool-logik, if, einrueckung, for, range, while, schleifen-steuerung, zaehlmuster, assert, comprehensions, funktionen, return, parameter, scope, module, eigene-module, exceptions, raise, dateien, with, dateien-schreiben, json, klassen, self, zustand, klassen-design, debugging, venv, pip, rf-installation, rf-testfall, rf-ausfuehren, rf-projekt, rf-log]
ziele:
  - Libraries einbinden und ihre Keywords in der Dokumentation nachschlagen
  - Argumente mit Position und mit Namen übergeben und Rückgabewerte speichern
  - Erklären, wie Robot Framework einen Keyword-Namen auflöst
---

## Woher Keywords kommen {id=woher-keywords-kommen typ=info}

Jedes Keyword stammt aus einer **Library**. Drei Sorten gibt es:

| Sorte | Beispiele | Einbinden |
| --- | --- | --- |
| BuiltIn | `Log`, `Should Be Equal`, `Set Variable` | nie nötig, ist immer da |
| Standard-Libraries, kommen mit Robot Framework | `Collections`, `String`, `OperatingSystem`, `DateTime`, `Process` | `Library    Collections` |
| externe Libraries, per pip | `Browser`, `RequestsLibrary` | erst installieren, dann `Library    Browser` |

```robot
*** Settings ***
Library    Collections

*** Test Cases ***
Umgebungen prüfen
    ${umgebungen}=    Create List    dev    test    prod
    ${anzahl}=    Get Length    ${umgebungen}
    Should Be Equal As Integers    ${anzahl}    3
    List Should Contain Value    ${umgebungen}    test
    Log    Fertig    level=WARN
```

- **Rückgabewerte** speicherst du links mit `${name}=`.
- **Argumente** gibst du der Reihe nach oder mit Namen: `level=WARN` setzt das Argument `level` von `Log`. Mit Namen sind Aufrufe lesbarer, und optionale Argumente kann man überspringen.
- Welche Argumente ein Keyword hat, steht in seiner **Dokumentation**: auf der Website von Robot Framework unter „Keyword Documentation“, im Editor beim Darüberfahren mit der Maus oder mit `libdoc Collections Collections.html`.

```markdown hintergrund
Robot Framework sucht Keywords ohne Rücksicht auf Groß- und Kleinschreibung, Leerzeichen und Unterstriche: `get_from_list` findet `Get From List`. Gibt es denselben Namen in zwei Libraries, schreibst du den Namen der Library davor: `Collections.Get From List`.

Libraries sind Python-Code. `Get From List` ist eine Funktion `get_from_list` in der Library `Collections`. Genau so schreibst du in Block 5 deine eigenen Keywords.
```

## Keyword nicht gefunden {id=keyword-nicht-gefunden typ=frage}

Dieser Test scheitert mit `No keyword with name 'Get From Dictionary' found.` Woran liegt es?

```robot
*** Test Cases ***
Konfiguration lesen
    ${konfig}=    Create Dictionary    timeout=30
    ${timeout}=    Get From Dictionary    ${konfig}    timeout
```

```text wahl-richtig
`Get From Dictionary` gehört zu `Collections`, und die Library ist nicht eingebunden.
```

```text wahl
`Create Dictionary` ist gescheitert, darum fehlt das Dictionary.
---
`Create Dictionary` kommt aus BuiltIn und hat geklappt. Die Meldung nennt ausdrücklich das zweite Keyword.
```

```text wahl
`Collections` muss erst mit pip installiert werden.
---
`Collections` ist eine Standard-Library und kommt mit Robot Framework. Einbinden reicht.
```

```text wahl
Der Schlüssel `timeout` fehlt im Dictionary.
---
Dann hieße die Meldung anders, etwa `Dictionary does not contain key 'timeout'.` So weit kommt es hier nicht.
```

```markdown erklaerung
Nur BuiltIn ist immer da. Für alle anderen Libraries braucht die Datei `Library    Collections` unter `*** Settings ***`. Ein Blick in die Keyword-Dokumentation zeigt, aus welcher Library ein Keyword stammt.
```

## Eine eigene Fehlermeldung {id=eine-eigene-fehlermeldung typ=frage}

`Should Be Equal` hat nach den beiden Werten ein optionales Argument `msg` für eine eigene Meldung. Welche Meldung erscheint hier?

```robot
*** Test Cases ***
Status prüfen
    ${status}=    Set Variable    500
    Should Be Equal    ${status}    200    msg=Unerwarteter HTTP-Status
```

```text wahl-richtig
`Unerwarteter HTTP-Status: 500 != 200`
```

```text wahl
`500 != 200`
---
Mit `msg` setzt du eine eigene Meldung. Die Werte hängt `Should Be Equal` von selbst dahinter.
```

```text wahl
`Unerwarteter HTTP-Status`
---
Ohne weitere Angabe zeigt `Should Be Equal` die Werte zusätzlich zur Meldung. Mit `values=False` ließe es sie weg.
```

```text wahl
Keine, der Test ist grün, weil `msg` nur ins Log geht.
---
`500` und `200` sind verschieden, also scheitert der Test. `msg` ändert nur, was dabei gemeldet wird.
```

```markdown erklaerung
Eigene Meldungen machen rote Tests verständlich: Im Report steht sofort, worum es ging. Den Namen `msg=` musst du nicht schreiben, das dritte Argument ist `msg`. Mit Namen ist der Aufruf aber klarer.
```

## Keyword-Namen auflösen {id=keyword-namen-aufloesen typ=schreiben}

Du baust in Python vereinfacht nach, wie Robot Framework einen Keyword-Aufruf einer Library zuordnet.

**Aufgabe:** Schreib zuerst `normalisiere(name)`: Kleinbuchstaben, ohne Leerzeichen und Unterstriche. Dann `finde(aufruf)` für die Libraries in `BIBLIOTHEKEN`:

- Steht ein Punkt im Aufruf, ist der Teil davor die Library: `Collections.Get From List` sucht nur in `Collections`.
- Sonst sucht sie in allen Libraries.
- Genau ein Treffer: Sie gibt `Library.Keyword` mit der Schreibweise aus der Library zurück.
- Kein Treffer: `ValueError("No keyword with name '<aufruf>' found.")`
- Mehrere Treffer: `ValueError("Multiple keywords with name '<aufruf>' found: <A.Name>, <B.Name>")`, die Treffer alphabetisch.

Gib für jeden Aufruf in `AUFRUFE` eine Zeile `<aufruf> -> <ergebnis>` aus, bei einem Fehler `<aufruf> -> Fehler: <meldung>`.

```text
log -> BuiltIn.Log
get_from_list -> Fehler: Multiple keywords with name 'get_from_list' found: Collections.Get From List, Teamlib.Get From List
Collections.Get From List -> Collections.Get From List
Open Browser -> Fehler: No keyword with name 'Open Browser' found.
```

```python start
BIBLIOTHEKEN = {
    "BuiltIn": ["Log", "Should Be Equal", "Set Variable"],
    "Collections": ["Get From List", "Get From Dictionary", "List Should Contain Value"],
    "Teamlib": ["Melde Benutzer An", "Get From List"],
}
AUFRUFE = ["log", "get_from_list", "Collections.Get From List", "Open Browser"]
# Dein Code
```

```text tipp
Sammle die Treffer in einer Liste von Texten `f"{library}.{keyword}"`. Danach entscheidet `len(treffer)`, ob du zurückgibst oder welchen Fehler du auslöst.
```

```text tipp
Bei einem Punkt hilft `aufruf.split(".", 1)`. Dann durchsuchst du nur `BIBLIOTHEKEN[library]`, und zwar mit dem normalisierten Namen hinter dem Punkt.
```

```python check
zeilen = [z.strip() for z in ausgabe.splitlines() if z.strip()]
pruefe(zeilen == ["log -> BuiltIn.Log", "get_from_list -> Fehler: Multiple keywords with name 'get_from_list' found: Collections.Get From List, Teamlib.Get From List", "Collections.Get From List -> Collections.Get From List", "Open Browser -> Fehler: No keyword with name 'Open Browser' found."], f"Die Ausgabe passt noch nicht: {zeilen}")
pruefe(normalisiere("Should_Be equal") == "shouldbeequal", "normalisiere soll klein schreiben und Leerzeichen und Unterstriche entfernen.")
pruefe(finde("MELDE_BENUTZER_AN") == "Teamlib.Melde Benutzer An", "Groß- und Kleinschreibung und Unterstriche zählen nicht.")
pruefe(finde("Teamlib.get from list") == "Teamlib.Get From List", "Mit Library-Namen soll nur dort gesucht werden.")
try:
    finde("Collections.Log")
    meldung = None
except ValueError as fehler:
    meldung = str(fehler)
pruefe(meldung == "No keyword with name 'Collections.Log' found.", f"Log gibt es nicht in Collections: {meldung!r}")
```

```python loesung
BIBLIOTHEKEN = {
    "BuiltIn": ["Log", "Should Be Equal", "Set Variable"],
    "Collections": ["Get From List", "Get From Dictionary", "List Should Contain Value"],
    "Teamlib": ["Melde Benutzer An", "Get From List"],
}
AUFRUFE = ["log", "get_from_list", "Collections.Get From List", "Open Browser"]

def normalisiere(name):
    return name.lower().replace(" ", "").replace("_", "")

def finde(aufruf):
    if "." in aufruf:
        library, name = aufruf.split(".", 1)
        orte = {library: BIBLIOTHEKEN.get(library, [])}
    else:
        name = aufruf
        orte = BIBLIOTHEKEN
    treffer = []
    for library, keywords in orte.items():
        for keyword in keywords:
            if normalisiere(keyword) == normalisiere(name):
                treffer.append(f"{library}.{keyword}")
    if not treffer:
        raise ValueError(f"No keyword with name '{aufruf}' found.")
    if len(treffer) > 1:
        raise ValueError(f"Multiple keywords with name '{aufruf}' found: " + ", ".join(sorted(treffer)))
    return treffer[0]

for aufruf in AUFRUFE:
    try:
        print(f"{aufruf} -> {finde(aufruf)}")
    except ValueError as fehler:
        print(f"{aufruf} -> Fehler: {fehler}")
```

```python falsch
BIBLIOTHEKEN = {
    "BuiltIn": ["Log", "Should Be Equal", "Set Variable"],
    "Collections": ["Get From List", "Get From Dictionary", "List Should Contain Value"],
    "Teamlib": ["Melde Benutzer An", "Get From List"],
}
AUFRUFE = ["log", "get_from_list", "Collections.Get From List", "Open Browser"]

def normalisiere(name):
    return name.lower().replace(" ", "").replace("_", "")

def finde(aufruf):
    for library, keywords in BIBLIOTHEKEN.items():
        for keyword in keywords:
            if normalisiere(keyword) == normalisiere(aufruf.split(".")[-1]):
                return f"{library}.{keyword}"
    raise ValueError(f"No keyword with name '{aufruf}' found.")

for aufruf in AUFRUFE:
    try:
        print(f"{aufruf} -> {finde(aufruf)}")
    except ValueError as fehler:
        print(f"{aufruf} -> Fehler: {fehler}")
```

```python falsch
BIBLIOTHEKEN = {
    "BuiltIn": ["Log", "Should Be Equal", "Set Variable"],
    "Collections": ["Get From List", "Get From Dictionary", "List Should Contain Value"],
    "Teamlib": ["Melde Benutzer An", "Get From List"],
}
AUFRUFE = ["log", "get_from_list", "Collections.Get From List", "Open Browser"]

def normalisiere(name):
    return name.lower().replace(" ", "")

def finde(aufruf):
    if "." in aufruf:
        library, name = aufruf.split(".", 1)
        orte = {library: BIBLIOTHEKEN.get(library, [])}
    else:
        name = aufruf
        orte = BIBLIOTHEKEN
    treffer = []
    for library, keywords in orte.items():
        for keyword in keywords:
            if normalisiere(keyword) == normalisiere(name):
                treffer.append(f"{library}.{keyword}")
    if not treffer:
        raise ValueError(f"No keyword with name '{aufruf}' found.")
    if len(treffer) > 1:
        raise ValueError(f"Multiple keywords with name '{aufruf}' found: " + ", ".join(sorted(treffer)))
    return treffer[0]

for aufruf in AUFRUFE:
    try:
        print(f"{aufruf} -> {finde(aufruf)}")
    except ValueError as fehler:
        print(f"{aufruf} -> Fehler: {fehler}")
```

```python richtig
BIBLIOTHEKEN = {
    "BuiltIn": ["Log", "Should Be Equal", "Set Variable"],
    "Collections": ["Get From List", "Get From Dictionary", "List Should Contain Value"],
    "Teamlib": ["Melde Benutzer An", "Get From List"],
}
AUFRUFE = ["log", "get_from_list", "Collections.Get From List", "Open Browser"]

def normalisiere(name):
    for zeichen in " _":
        name = name.replace(zeichen, "")
    return name.lower()

def finde(aufruf):
    library, _, name = aufruf.rpartition(".")
    gesucht = normalisiere(name)
    treffer = sorted(
        f"{lib}.{kw}"
        for lib, kws in BIBLIOTHEKEN.items()
        if library in ("", lib)
        for kw in kws
        if normalisiere(kw) == gesucht
    )
    if len(treffer) == 1:
        return treffer[0]
    if treffer:
        raise ValueError(f"Multiple keywords with name '{aufruf}' found: {', '.join(treffer)}")
    raise ValueError(f"No keyword with name '{aufruf}' found.")

for aufruf in AUFRUFE:
    try:
        print(f"{aufruf} -> {finde(aufruf)}")
    except ValueError as fehler:
        print(f"{aufruf} -> Fehler: {fehler}")
```

```markdown merksatz
Robot Framework vergleicht Keyword-Namen ohne Groß- und Kleinschreibung, Leerzeichen und Unterstriche. Bei gleichen Namen in zwei Libraries entscheidet der Library-Name davor.
```

## Libraries auf deinem Rechner {id=libraries-auf-deinem-rechner typ=lokal}

Leg `tests/02__grundlagen/libraries.robot` an und schreib einen Test mit Keywords aus `Collections` und `String`:

```robot
*** Settings ***
Library    Collections
Library    String

*** Test Cases ***
Umgebungen prüfen
    ${umgebungen}=    Create List    dev    test    prod
    ${anzahl}=    Get Length    ${umgebungen}
    Should Be Equal As Integers    ${anzahl}    3
    List Should Contain Value    ${umgebungen}    test
    ${gross}=    Convert To Upper Case    prod
    Should Be Equal    ${gross}    PROD    msg=Umwandlung stimmt nicht
```

Starte ihn. Dann such in der Keyword-Dokumentation (Website von Robot Framework, „Keyword Documentation“) die Library `String` und darin ein Keyword, das einen Text an einem Zeichen zerlegt. Ergänze einen Schritt, der `dev,test,prod` zerlegt und prüft, dass drei Teile herauskommen.

```markdown selbstcheck
- Der Test ist grün
- Du hast in der Dokumentation das Keyword zum Zerlegen gefunden und eingebaut
- Wenn du `Library    String` löschst, scheitert der Test mit `No keyword with name`
- Der Editor zeigt beim Darüberfahren über `Create List` die Dokumentation an
```

```text tipp
Gesucht ist `Split String`. Es gibt eine Liste zurück: `${teile}=    Split String    dev,test,prod    ,`. Danach hilft `Length Should Be    ${teile}    3`.
```

```text tipp
Der Editor zeigt keine Dokumentation? Dann nutzt er nicht das Python aus deiner venv (Lektion 1 von Block 1).
```

```markdown merksatz
Bevor du ein Keyword selbst baust, schau in die Standard-Libraries. Was es dort gibt, ist getestet und dokumentiert.
```
