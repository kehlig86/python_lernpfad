---
id: s2-b03-l01
titel: Eigene Keywords
stufe: 2
block: 3
block_titel: Eigene Keywords und Struktur
nummer: 1
dauer_min: 30
version: 1
fuehrt_ein: [rf-keywords]
braucht: [print, strings, kommentare, variablen, zahlen, rechnen, bool, type, typumwandlung, objekte, methoden, f-strings, listen, index, len, in, listen-aendern, slicing, dict, get, tupel, sets, verschachtelt, vergleiche, bool-logik, if, einrueckung, for, range, while, schleifen-steuerung, zaehlmuster, assert, comprehensions, funktionen, return, parameter, scope, module, eigene-module, exceptions, raise, dateien, with, dateien-schreiben, json, klassen, self, zustand, klassen-design, debugging, venv, pip, rf-testfall, rf-libraries, rf-ausfuehren, rf-log, rf-variablen, rf-listen-dicts, rf-gueltigkeit, rf-umgebungen]
ziele:
  - Eigene Keywords mit Dokumentation, Argumenten und Rückgabewert schreiben
  - Keywords so benennen, dass ein Test sich liest wie eine fachliche Beschreibung
  - Fehlermeldungen zu falschen Argumenten verstehen
---

## Keywords selbst bauen {id=keywords-selbst-bauen typ=info}

Eigene Keywords stehen im Abschnitt `*** Keywords ***`. Sie fassen Schritte unter einem fachlichen Namen zusammen:

```robot
*** Keywords ***
Melde Benutzer An
    [Documentation]    Meldet einen Benutzer an und gibt die Begrüßung zurück.
    [Arguments]    ${name}    ${passwort}=geheim
    Log    Anmeldung als ${name}
    RETURN    Willkommen ${name}

*** Test Cases ***
Anmeldung begrüßt mit Namen
    ${gruss}=    Melde Benutzer An    anna
    Should Be Equal    ${gruss}    Willkommen anna
```

- `[Documentation]` erscheint im Editor und im Log. Ein Satz reicht.
- `[Arguments]` legt die Argumente fest. `${passwort}=geheim` hat einen Standardwert und darf fehlen.
- `RETURN` gibt einen Wert zurück und beendet das Keyword. Ohne `RETURN` liefert es `None`.

Der eigentliche Gewinn ist die Sprache: Ein Test aus fachlichen Keywords wie `Melde Benutzer An` und `Dashboard Sollte Sichtbar Sein` versteht auch jemand, der den Code dahinter nie gesehen hat. Die technischen Details stecken in den Keywords.

```markdown hintergrund
Argumente lassen sich auch in den Namen einbetten: Ein Keyword `Benutzer ${name} Meldet Sich An` ruft man als `Benutzer anna Meldet Sich An` auf. Das liest sich flüssig, wird bei vielen Varianten aber schnell unübersichtlich.

Vor Robot Framework 5 schrieb man `[Return]` statt `RETURN`. In älteren Suiten triffst du das noch an.

Faustregel für gute Keywords: Der Name sagt, **was** passiert, nicht **wie**. `Melde Benutzer An` statt `Klicke Auf Login Und Tippe Daten`.
```

## Ein Argument fehlt {id=ein-argument-fehlt typ=frage}

Was meldet Robot Framework beim zweiten Schritt?

```robot
*** Keywords ***
Lege Bestellung An
    [Arguments]    ${artikel}    ${menge}=1
    Log    ${menge} x ${artikel}

*** Test Cases ***
Bestellung
    Lege Bestellung An    Kabel
    Lege Bestellung An
```

```text wahl-richtig
`Keyword 'Lege Bestellung An' expected 1 to 2 arguments, got 0.`
```

```text wahl
Nichts, `${artikel}` ist dann einfach leer.
---
Nur Argumente mit Standardwert dürfen fehlen. `${artikel}` hat keinen, also braucht das Keyword mindestens ein Argument.
```

```text wahl
`Variable '${artikel}' not found.`
---
So weit kommt es nicht: Robot Framework prüft die Zahl der Argumente, bevor das Keyword läuft.
```

```markdown erklaerung
Ein Argument ist Pflicht, eins optional: 1 bis 2 Argumente. Der erste Aufruf mit `Kabel` ist in Ordnung und loggt `1 x Kabel`, der zweite scheitert, bevor ein Schritt im Keyword läuft.
```

## Wo bleibt der Rückgabewert? {id=wo-bleibt-der-rueckgabewert typ=frage}

Was meldet dieser Test?

```robot
*** Keywords ***
Hole Begrüßung
    [Arguments]    ${name}
    Log    Willkommen ${name}

*** Test Cases ***
Begrüßung
    ${gruss}=    Hole Begrüßung    anna
    Should Be Equal    ${gruss}    Willkommen anna
```

```text wahl-richtig
`None != Willkommen anna`
```

```text wahl
Nichts, der Test ist grün, weil `Log` den Text liefert.
---
`Log` schreibt nur ins Log und gibt nichts zurück. Das Keyword selbst hat kein `RETURN`.
```

```text wahl
`Variable '${gruss}' not found.`
---
`${gruss}` wird angelegt, nur eben mit dem Wert `None`, weil das Keyword nichts zurückgibt.
```

```markdown erklaerung
Ein Keyword ohne `RETURN` liefert `None`, genau wie eine Python-Funktion ohne `return`. Richtig wäre `RETURN    Willkommen ${name}` als letzte Zeile.
```

## Argumente prüfen wie Robot {id=argumente-pruefen-wie-robot typ=schreiben}

Du baust in Python nach, wie Robot Framework die Zahl der Argumente prüft.

**Aufgabe:** Schreib `pruefe_aufruf(name, argumente_zeile, anzahl)`. `argumente_zeile` ist eine Zeile wie `[Arguments]    ${artikel}    ${menge}=1`. Die Funktion zählt Pflicht-Argumente (ohne `=`) und alle Argumente und gibt `None` zurück, wenn `anzahl` passt. Sonst gibt sie die Meldung zurück, genau wie Robot Framework:

- gleich viele Pflicht- wie Argumente insgesamt: `Keyword '<name>' expected 2 arguments, got 3.`, bei genau einem `expected 1 argument, got 0.`
- sonst: `Keyword '<name>' expected 1 to 2 arguments, got 0.`

Gib für jeden Fall in `FAELLE` das Ergebnis aus.

```text
None
Keyword 'Lege Bestellung An' expected 1 to 2 arguments, got 0.
Keyword 'Melde Benutzer An' expected 2 arguments, got 3.
Keyword 'Prüfe Titel' expected 1 argument, got 0.
```

```python start
FAELLE = [
    ("Lege Bestellung An", "[Arguments]    ${artikel}    ${menge}=1", 1),
    ("Lege Bestellung An", "[Arguments]    ${artikel}    ${menge}=1", 0),
    ("Melde Benutzer An", "[Arguments]    ${name}    ${passwort}", 3),
    ("Prüfe Titel", "[Arguments]    ${titel}", 0),
]
# Dein Code
```

```text tipp
Zerleg die Zeile wie Robot Framework an zwei Leerzeichen (Block 1, Lektion 2) und lass den ersten Teil `[Arguments]` weg. Pflicht ist jedes Argument ohne `=`.
```

```text tipp
Für die Meldung unterscheidest du drei Fälle: `mindestens == hoechstens == 1`, `mindestens == hoechstens` und den Rest.
```

```python check
zeilen = [z.strip() for z in ausgabe.splitlines() if z.strip()]
pruefe(zeilen == ["None", "Keyword 'Lege Bestellung An' expected 1 to 2 arguments, got 0.", "Keyword 'Melde Benutzer An' expected 2 arguments, got 3.", "Keyword 'Prüfe Titel' expected 1 argument, got 0."], f"Die Ausgabe passt noch nicht: {zeilen}")
pruefe(pruefe_aufruf("K", "[Arguments]    ${a}=1    ${b}=2", 0) is None, "Lauter optionale Argumente: auch 0 passt.")
pruefe(pruefe_aufruf("K", "[Arguments]    ${a}=1    ${b}=2", 3) == "Keyword 'K' expected 0 to 2 arguments, got 3.", "Bei 0 bis 2 Argumenten soll die Meldung 0 to 2 nennen.")
pruefe(pruefe_aufruf("K", "[Arguments]    ${a}    ${b}=x    ${c}=y", 2) is None, "2 liegt zwischen 1 und 3.")
```

```python loesung
FAELLE = [
    ("Lege Bestellung An", "[Arguments]    ${artikel}    ${menge}=1", 1),
    ("Lege Bestellung An", "[Arguments]    ${artikel}    ${menge}=1", 0),
    ("Melde Benutzer An", "[Arguments]    ${name}    ${passwort}", 3),
    ("Prüfe Titel", "[Arguments]    ${titel}", 0),
]

def pruefe_aufruf(name, argumente_zeile, anzahl):
    teile = [teil.strip() for teil in argumente_zeile.split("  ") if teil.strip()]
    argumente = teile[1:]
    mindestens = len([a for a in argumente if "=" not in a])
    hoechstens = len(argumente)
    if mindestens <= anzahl <= hoechstens:
        return None
    if mindestens == hoechstens == 1:
        erwartet = "1 argument"
    elif mindestens == hoechstens:
        erwartet = f"{mindestens} arguments"
    else:
        erwartet = f"{mindestens} to {hoechstens} arguments"
    return f"Keyword '{name}' expected {erwartet}, got {anzahl}."

for name, zeile, anzahl in FAELLE:
    print(pruefe_aufruf(name, zeile, anzahl))
```

```python falsch
FAELLE = [
    ("Lege Bestellung An", "[Arguments]    ${artikel}    ${menge}=1", 1),
    ("Lege Bestellung An", "[Arguments]    ${artikel}    ${menge}=1", 0),
    ("Melde Benutzer An", "[Arguments]    ${name}    ${passwort}", 3),
    ("Prüfe Titel", "[Arguments]    ${titel}", 0),
]

def pruefe_aufruf(name, argumente_zeile, anzahl):
    teile = [teil.strip() for teil in argumente_zeile.split("  ") if teil.strip()]
    argumente = teile[1:]
    if anzahl == len(argumente):
        return None
    return f"Keyword '{name}' expected {len(argumente)} arguments, got {anzahl}."

for name, zeile, anzahl in FAELLE:
    print(pruefe_aufruf(name, zeile, anzahl))
```

```python falsch
FAELLE = [
    ("Lege Bestellung An", "[Arguments]    ${artikel}    ${menge}=1", 1),
    ("Lege Bestellung An", "[Arguments]    ${artikel}    ${menge}=1", 0),
    ("Melde Benutzer An", "[Arguments]    ${name}    ${passwort}", 3),
    ("Prüfe Titel", "[Arguments]    ${titel}", 0),
]

def pruefe_aufruf(name, argumente_zeile, anzahl):
    teile = [teil.strip() for teil in argumente_zeile.split("  ") if teil.strip()]
    mindestens = len([a for a in teile if "=" not in a])
    hoechstens = len(teile)
    if mindestens <= anzahl <= hoechstens:
        return None
    if mindestens == hoechstens == 1:
        erwartet = "1 argument"
    elif mindestens == hoechstens:
        erwartet = f"{mindestens} arguments"
    else:
        erwartet = f"{mindestens} to {hoechstens} arguments"
    return f"Keyword '{name}' expected {erwartet}, got {anzahl}."

for name, zeile, anzahl in FAELLE:
    print(pruefe_aufruf(name, zeile, anzahl))
```

```python richtig
FAELLE = [
    ("Lege Bestellung An", "[Arguments]    ${artikel}    ${menge}=1", 1),
    ("Lege Bestellung An", "[Arguments]    ${artikel}    ${menge}=1", 0),
    ("Melde Benutzer An", "[Arguments]    ${name}    ${passwort}", 3),
    ("Prüfe Titel", "[Arguments]    ${titel}", 0),
]

def pruefe_aufruf(name, argumente_zeile, anzahl):
    argumente = argumente_zeile.split()[1:]
    pflicht = 0
    for argument in argumente:
        if "=" not in argument:
            pflicht += 1
    alle = len(argumente)
    if pflicht <= anzahl <= alle:
        return None
    if pflicht != alle:
        return f"Keyword '{name}' expected {pflicht} to {alle} arguments, got {anzahl}."
    wort = "arguments"
    if alle == 1:
        wort = "argument"
    return f"Keyword '{name}' expected {alle} {wort}, got {anzahl}."

for name, zeile, anzahl in FAELLE:
    print(pruefe_aufruf(name, zeile, anzahl))
```

```markdown merksatz
Argumente ohne Standardwert sind Pflicht. Robot Framework prüft die Zahl, bevor ein Keyword läuft, und nennt in der Meldung, wie viele es erwartet.
```

## Eigene Keywords auf deinem Rechner {id=eigene-keywords-auf-deinem-rechner typ=lokal}

Leg `tests/02__grundlagen/keywords.robot` an. Der Test soll sich wie eine fachliche Beschreibung lesen, die Details stehen in den Keywords:

```robot
*** Test Cases ***
Bestellung mit Standardmenge
    ${bestellung}=    Lege Bestellung An    Kabel
    Bestellung Sollte Enthalten    ${bestellung}    1 x Kabel

*** Keywords ***
Lege Bestellung An
    [Documentation]    Legt eine Bestellung an und gibt ihren Text zurück.
    [Arguments]    ${artikel}    ${menge}=1
    RETURN    ${menge} x ${artikel}

Bestellung Sollte Enthalten
    [Arguments]    ${bestellung}    ${erwartet}
    Should Be Equal    ${bestellung}    ${erwartet}    msg=Bestellung stimmt nicht
```

Starte die Datei. Ergänze dann einen zweiten Test `Bestellung mit drei Stück`, der `Lege Bestellung An` mit `menge=3` aufruft und `3 x Kabel` erwartet. Fahr im Editor mit der Maus über `Lege Bestellung An`.

```markdown selbstcheck
- Beide Tests sind grün
- Der zweite Test übergibt die Menge mit Namen: `menge=3`
- Der Editor zeigt beim Darüberfahren die Dokumentation deines Keywords
- Im Log siehst du beim Aufklappen von `Lege Bestellung An` den Rückgabewert
```

```text tipp
Rot mit `3 x Kabel != 1 x Kabel`? Dann kommt die Menge nicht an. Steht `menge=3` mit mindestens zwei Leerzeichen hinter `Kabel`?
```

```text tipp
Die Reihenfolge der Abschnitte ist egal. Viele Teams setzen die Testfälle nach oben, damit man zuerst sieht, was geprüft wird.
```

```markdown merksatz
Ein guter Test liest sich wie eine Beschreibung des Verhaltens. Alles Technische gehört in Keywords mit sprechenden Namen.
```
