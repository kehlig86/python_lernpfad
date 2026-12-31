---
titel: Tupel und Sets – feste Reihen und Mengen ohne Doppelte
dauer_min: 25
version: 1
fuehrt_ein: [tupel, sets]
ziele:
  - Feste Wertepaare als Tupel ablegen und auspacken
  - Mit Sets doppelte Einträge entfernen und zwei Mengen vergleichen
  - Wissen, dass Tupel sich nicht ändern lassen und Sets keine Reihenfolge haben
---

## Feste Paare und Mengen {id=feste-paare-und-mengen typ=info niveau=einstieg}

Manche Werte gehören fest zusammen, etwa Host und Port. Dafür gibt es das **Tupel**, in runden Klammern:

```python
ziel = ("int.example.com", 8443)   # Host und Port gehören zusammen
print(ziel[0])                     # int.example.com
host, port = ziel                  # auspacken: jeder Name bekommt einen Wert
print(port)                        # 8443
```

Manchmal zählt nur, *welche* Werte vorkommen, nicht wie oft. Dafür gibt es das **Set**:

```python
laeufe = ["login", "suche", "login"]
einzeln = set(laeufe)              # doppelte fallen weg
print(len(einzeln))                # 2
```

## Liste, Tupel, Set {id=liste-tupel-set typ=info}

| | Liste | Tupel | Set |
| --- | --- | --- | --- |
| Schreibweise | `["a", "b"]` | `("a", "b")` | `{"a", "b"}` |
| Reihenfolge | ja | ja | nein |
| Doppelte Einträge | erlaubt | erlaubt | fallen weg |
| Ändern | ja | nein | ja, mit `.add()` und `.remove()` |
| Zugriff | `[0]` | `[0]` | nur prüfen mit `in` |

Mit zwei Sets vergleichst du Mengen. `sorted()` macht daraus eine sortierte Liste, die sich gut ausgeben lässt:

```python
erwartet = {"login", "suche", "kasse"}
gefunden = {"suche", "login", "hilfe"}
print(sorted(erwartet - gefunden))   # ['kasse']
print(sorted(gefunden - erwartet))   # ['hilfe']
print(sorted(erwartet & gefunden))   # ['login', 'suche']
```

`erwartet - gefunden`: erwartet, aber nicht gefunden. `gefunden - erwartet`: gefunden, aber nicht erwartet. `erwartet & gefunden`: in beiden. `erwartet | gefunden` wären alle, die in mindestens einem der beiden stehen.

```markdown hintergrund
Ein Set merkt sich keine Reihenfolge. `print()` zeigt seine Einträge in irgendeiner Reihenfolge, die sich sogar von Lauf zu Lauf ändern kann. Für Ausgaben und Vergleiche in Tests darum immer `sorted()` nehmen.

Zwei Stolperfallen: `{}` ist ein leeres Dictionary, ein leeres Set schreibst du `set()`. Und ein Tupel mit nur einem Eintrag braucht ein Komma: `("DEV",)`.

Wozu Tupel, wenn es Listen gibt? Ein Tupel sagt: Diese Werte gehören fest zusammen und ändern sich nicht. Im Block „Funktionen und Module“ liefern Funktionen so mehrere Ergebnisse auf einmal zurück.
```

## Was gibt der Code aus? {id=was-gibt-der-code-aus typ=vorhersage}

Was gibt der Code aus?

```python code
ziel = ("int.example.com", 8443)
host, port = ziel
print(port)
laeufe = ["login", "suche", "login", "kasse", "suche"]
print(len(laeufe), len(set(laeufe)))
```

```text denkfehler
int.example.com
5 3
---
Beim Auspacken bekommt jeder Name den Wert an derselben Stelle: `host` den ersten, `port` den zweiten.
```

```text denkfehler
8443
5 5
---
Ein Set behält jeden Wert nur einmal. Aus fünf Läufen bleiben drei verschiedene Tests übrig.
```

```text tipp
Beim Auspacken in Zeile 2 bekommt jeder Name den Wert an seiner Stelle im Tupel.
```

```text tipp
`set()` behält jeden Wert nur einmal. Zähl in `laeufe`, wie viele verschiedene Tests es gibt.
```

```markdown erklaerung
`port` bekommt den zweiten Wert des Tupels. Die Liste hat 5 Einträge, das Set daraus nur 3: login, suche und kasse.
```

## Mengen vergleichen {id=mengen-vergleichen typ=vorhersage niveau=einstieg}

Was gibt der Code aus?

```python code
erwartet = {"login", "suche", "kasse"}
gefunden = {"suche", "login", "hilfe"}
print(sorted(erwartet - gefunden))
print(sorted(gefunden - erwartet))
print(sorted(erwartet & gefunden))
```

```text denkfehler
['hilfe']
['kasse']
['login', 'suche']
---
`erwartet - gefunden` ist, was in `erwartet` steht, aber nicht in `gefunden`. Von links lesen: erwartet minus gefunden.
```

```text denkfehler
['kasse']
['hilfe']
['login', 'suche', 'kasse', 'hilfe']
---
`&` liefert nur, was in beiden Sets steht. Alle zusammen wären `|`.
```

```text tipp
Lies jeden Ausdruck von links: Was steht im linken Set, und was davon auch im rechten?
```

```text tipp
`-` ist, was links steht, aber nicht rechts. `&` ist, was in beiden steht. `sorted()` gibt eine sortierte Liste aus.
```

```markdown erklaerung
`kasse` fehlt im Gefundenen, `hilfe` war nicht erwartet, `login` und `suche` stehen in beiden. `sorted()` ordnet alphabetisch.
```

## Fehler finden: Tupel ändern {id=fehler-finden-tupel-aendern typ=bug}

Laut Ticket läuft INT jetzt auf Port 9443. Der Code soll ausgeben:

```ausgabe
Ziel: int.example.com 9443
```

**Aufgabe:** Führe den Code aus, lies die Meldung und repariere ihn. Lass die erste Zeile stehen: Der Host kommt aus der Konfiguration und bleibt, wie er ist.

```python start
ziel = ("int.example.com", 8443)
# Neuer Port laut Ticket: 9443
ziel[1] = 9443
print("Ziel:", ziel[0], ziel[1])
```

```text tipp
Ein Tupel lässt sich nicht ändern. Du kannst aber ein neues Tupel anlegen und es wieder `ziel` nennen.
```

```text tipp
Den Host nimmst du aus dem alten Tupel: `ziel = (ziel[0], 9443)`.
```

```python check
pruefe(type(ziel) is tuple, "ziel soll ein Tupel bleiben, also in runden Klammern stehen.")
pruefe(ziel == ("int.example.com", 9443), "ziel soll danach ('int.example.com', 9443) sein.")
pruefe("Ziel: int.example.com 9443" in alle_zeilen_von(ausgabe), "Die Zeile Ziel: int.example.com 9443 fehlt noch.")
fall = nochmal(ziel=("qa.example.com", 8000))
pruefe(fall.ziel == ("qa.example.com", 9443), "Übernimm den Host aus dem alten Tupel, etwa mit ziel[0], statt ihn neu zu tippen.")
```

```python loesung
ziel = ("int.example.com", 8443)
# Neuer Port laut Ticket: 9443
ziel = (ziel[0], 9443)
print("Ziel:", ziel[0], ziel[1])
```

```python falsch
ziel = ("int.example.com", 8443)
# Neuer Port laut Ticket: 9443
ziel = ("int.example.com", 9443)
print("Ziel:", ziel[0], ziel[1])
```

```python falsch
ziel = ("int.example.com", 8443)
# Neuer Port laut Ticket: 9443
ziel = [ziel[0], 9443]
print("Ziel:", ziel[0], ziel[1])
```

```python richtig
ziel = ("int.example.com", 8443)
host, port = ziel
ziel = (host, 9443)
print("Ziel:", ziel[0], ziel[1])
```

```markdown merksatz
Ein Tupel bleibt, wie es angelegt wurde. Soll sich etwas ändern, legst du ein neues an, gern aus Teilen des alten: `ziel = (ziel[0], 9443)`.
```

## Betroffene Tests zählen {id=betroffene-tests-zaehlen typ=aendern}

Aus mehreren Testläufen stehen alle Fehlschläge in einer Liste. Manche Tests sind mehrfach gescheitert.

**Aufgabe:** Die zweite Ausgabe soll zählen, wie viele *verschiedene* Tests betroffen sind, hier 3. Ändere nur die letzte Zeile.

```python start
fehlgeschlagen = ["login", "suche", "login", "kasse", "login"]
print("Fehlschläge:", len(fehlgeschlagen))
print("Betroffene Tests:", len(fehlgeschlagen))
```

```text tipp
Ein Set aus der Liste behält jeden Test nur einmal. `len()` zählt dann die verschiedenen.
```

```text tipp
`len(set(fehlgeschlagen))`
```

```python check
zeilen = alle_zeilen_von(ausgabe)
pruefe("Fehlschläge: 5" in zeilen, "Die erste Zeile soll weiter alle Fehlschläge zählen: Fehlschläge: 5.")
pruefe("Betroffene Tests: 3" in zeilen, "Die Zeile Betroffene Tests: 3 fehlt noch.")
fall = nochmal(fehlgeschlagen=["a", "a", "a"])
pruefe("Betroffene Tests: 1" in alle_zeilen_von(fall.ausgabe), "Lass ein Set zählen, statt 3 fest hinzuschreiben.")
```

```python loesung
fehlgeschlagen = ["login", "suche", "login", "kasse", "login"]
print("Fehlschläge:", len(fehlgeschlagen))
print("Betroffene Tests:", len(set(fehlgeschlagen)))
```

```python falsch
fehlgeschlagen = ["login", "suche", "login", "kasse", "login"]
print("Fehlschläge:", len(fehlgeschlagen))
print("Betroffene Tests:", 3)
```

```python falsch
fehlgeschlagen = ["login", "suche", "login", "kasse", "login"]
print("Fehlschläge:", len(set(fehlgeschlagen)))
print("Betroffene Tests:", len(set(fehlgeschlagen)))
```

```python richtig
fehlgeschlagen = ["login", "suche", "login", "kasse", "login"]
print("Fehlschläge:", len(fehlgeschlagen))
betroffen = set(fehlgeschlagen)
print("Betroffene Tests:", len(betroffen))
```

```markdown merksatz
`set(liste)` entfernt doppelte Einträge. `len(set(liste))` zählt, wie viele verschiedene Werte vorkommen.
```

## Abdeckung prüfen {id=abdeckung-pruefen typ=schreiben}

Der Testplan sagt, welche Tests laufen sollen. Der Bericht sagt, welche gelaufen sind, manche doppelt.

**Aufgabe:** Gib aus, was laut Plan fehlt und was ungeplant gelaufen ist, jeweils sortiert:

```ausgabe
Nicht gelaufen: ['kasse', 'logout']
Nicht geplant: ['hilfe']
```

```python start-einstieg
erwartet = ["login", "suche", "kasse", "logout"]
gelaufen = ["suche", "login", "suche", "hilfe"]
plan = set(erwartet)
bericht = set(___)
print("Nicht gelaufen:", sorted(plan - ___))
print("Nicht geplant:", sorted(___ - plan))
```

```python start
erwartet = ["login", "suche", "kasse", "logout"]
gelaufen = ["suche", "login", "suche", "hilfe"]
# Ausgabe: Nicht gelaufen, Nicht geplant, jeweils sortiert
```

```python start-sicher
# Dein Code. erwartet: login, suche, kasse, logout. gelaufen: suche, login, suche, hilfe
```

```text tipp
Mach aus beiden Listen ein Set. Was im Plan steht, aber nicht im Bericht, liefert `plan - bericht`.
```

```text tipp
Ein Set direkt auszugeben zeigt geschweifte Klammern und eine zufällige Reihenfolge. `sorted(...)` macht daraus eine sortierte Liste.
```

```python check
zeilen = alle_zeilen_von(ausgabe)
pruefe("Nicht gelaufen: ['kasse', 'logout']" in zeilen, "Die Zeile Nicht gelaufen: ['kasse', 'logout'] fehlt noch. Sortiert?")
pruefe("Nicht geplant: ['hilfe']" in zeilen, "Die Zeile Nicht geplant: ['hilfe'] fehlt noch.")
fall = nochmal(erwartet=["b", "a"], gelaufen=["b", "c", "c"])
neu = alle_zeilen_von(fall.ausgabe)
pruefe("Nicht gelaufen: ['a']" in neu and "Nicht geplant: ['c']" in neu, "Mit anderen Listen stimmt die Ausgabe nicht. Rechne mit Sets statt mit festen Werten.")
fall = nochmal(erwartet=["a"], gelaufen=["a", "a"])
neu = alle_zeilen_von(fall.ausgabe)
pruefe("Nicht gelaufen: []" in neu and "Nicht geplant: []" in neu, "Ist alles wie geplant gelaufen, sollen beide Listen leer sein: [].")
```

```python loesung
erwartet = ["login", "suche", "kasse", "logout"]
gelaufen = ["suche", "login", "suche", "hilfe"]
plan = set(erwartet)
bericht = set(gelaufen)
print("Nicht gelaufen:", sorted(plan - bericht))
print("Nicht geplant:", sorted(bericht - plan))
```

```python falsch
erwartet = ["login", "suche", "kasse", "logout"]
gelaufen = ["suche", "login", "suche", "hilfe"]
plan = set(erwartet)
bericht = set(gelaufen)
print("Nicht gelaufen:", sorted(bericht - plan))
print("Nicht geplant:", sorted(plan - bericht))
```

```python falsch
erwartet = ["login", "suche", "kasse", "logout"]
gelaufen = ["suche", "login", "suche", "hilfe"]
print("Nicht gelaufen:", set(erwartet) - set(gelaufen))
print("Nicht geplant:", set(gelaufen) - set(erwartet))
```

```python richtig
erwartet = ["login", "suche", "kasse", "logout"]
gelaufen = ["suche", "login", "suche", "hilfe"]
fehlt = set(erwartet).difference(gelaufen)
extra = set(gelaufen).difference(erwartet)
print(f"Nicht gelaufen: {sorted(fehlt)}")
print(f"Nicht geplant: {sorted(extra)}")
```

```markdown merksatz
Mengen vergleichen: `a - b` ist, was nur in `a` steht, `a & b` was in beiden steht. Für die Ausgabe immer `sorted()`, sonst ist die Reihenfolge Zufall.
```

## Herausforderung: Viewport aus der Konfiguration {id=herausforderung-viewport typ=schreiben niveau=sicher}

Die Bildschirmgröße für die Browser-Tests steht als Text in der Konfiguration, etwa `"1366x768"`. Manche Kollegen schreiben ein großes X.

**Aufgabe:** Leg ein Tupel `viewport` aus zwei ganzen Zahlen an und gib genau aus:

```ausgabe
Viewport: (1366, 768)
Fläche: 1049088 Pixel
```

```python start
aufloesung = "1366x768"   # aus der Konfiguration
# Dein Code
```

```text tipp
`.split("x")` liefert eine Liste mit zwei Texten. Die kannst du direkt auspacken: `breite, hoehe = ...`
```

```text tipp
Gegen das große X hilft `.lower()` vor dem `split`. `int()` macht aus den Texten Zahlen, Leerzeichen am Rand stören dabei nicht.
```

```python check
pruefe(type(viewport) is tuple, "viewport soll ein Tupel sein: (breite, hoehe).")
pruefe(viewport == (1366, 768), "viewport soll (1366, 768) sein, zwei ganze Zahlen.")
zeilen = alle_zeilen_von(ausgabe)
pruefe("Viewport: (1366, 768)" in zeilen, "Die Zeile Viewport: (1366, 768) fehlt noch.")
pruefe("Fläche: 1049088 Pixel" in zeilen, "Die Zeile Fläche: 1049088 Pixel fehlt noch.")
fall = nochmal(aufloesung="800X600")
pruefe(fall.viewport == (800, 600), "Mit großem X, etwa 800X600, klappt es noch nicht.")
pruefe("Fläche: 480000 Pixel" in alle_zeilen_von(fall.ausgabe), "Mit 800X600 soll Fläche: 480000 Pixel erscheinen.")
```

```python loesung
aufloesung = "1366x768"   # aus der Konfiguration
breite, hoehe = aufloesung.lower().split("x")
viewport = (int(breite), int(hoehe))
print("Viewport:", viewport)
print("Fläche:", viewport[0] * viewport[1], "Pixel")
```

```python falsch
aufloesung = "1366x768"   # aus der Konfiguration
breite, hoehe = aufloesung.split("x")
viewport = (int(breite), int(hoehe))
print("Viewport:", viewport)
print("Fläche:", viewport[0] * viewport[1], "Pixel")
```

```python falsch
aufloesung = "1366x768"   # aus der Konfiguration
breite, hoehe = aufloesung.lower().split("x")
viewport = (breite, hoehe)
print("Viewport:", viewport)
print("Fläche:", int(breite) * int(hoehe), "Pixel")
```

```python richtig
aufloesung = "1366x768"   # aus der Konfiguration
teile = aufloesung.lower().split("x")
viewport = (int(teile[0]), int(teile[1]))
breite, hoehe = viewport
print(f"Viewport: {viewport}")
print(f"Fläche: {breite * hoehe} Pixel")
```

```markdown merksatz
Auspacken klappt mit jeder Folge fester Länge, auch mit dem Ergebnis von `.split()`. Werte aus Konfigurationen erst vereinheitlichen (`.lower()`), dann umwandeln.
```

## Wofür in Robot Framework? {id=wofuer-in-robot-framework typ=robot}

Tupel schreibst du in Robot Framework nicht selbst. Zusammengehörige Werte stehen einfach nebeneinander, etwa in `Set Viewport Size    1366    768` aus der Browser Library.

Mengen brauchst du dagegen oft, zum Beispiel für die Abdeckung. Die Bibliothek `Collections` hilft, und `Evaluate` rechnet Python direkt im Test:

```robot
*** Settings ***
Library    Collections

*** Variables ***
@{ERWARTET}    login    suche    kasse
@{GELAUFEN}    suche    login    suche

*** Test Cases ***
Abdeckung prüfen
    ${einzeln}=    Remove Duplicates    ${GELAUFEN}
    Length Should Be    ${einzeln}    2
    List Should Contain Sub List    ${ERWARTET}    ${einzeln}
    ${fehlt}=    Evaluate    sorted(set($ERWARTET) - set($GELAUFEN))
    Log To Console    ${fehlt}
```

`Remove Duplicates` ist `set()`, nur mit erhaltener Reihenfolge. Die letzte Zeile gibt `['kasse']` aus.

## Wiederholung {typ=karten}

```python karte
a, b = (1, 2)
print(b, a)
```

```python karte
print(len({"x", "y", "x"}))
```

```python karte
print(sorted({3, 1, 2} - {2}))
```

## Einstufung: Auspacken und Mengen {id=einstufung-auspacken-mengen typ=vorhersage zweck=einstufung}

Was gibt der Code aus?

```python code
ziel = ("qa.example.com", 8000)
host, port = ziel
tests = ["a", "b", "a", "c", "a"]
print(port, len(set(tests)))
print(sorted({"b", "c"} - {"c", "d"}))
```

```text denkfehler
8000 5
['b']
---
Ein Set behält jeden Wert nur einmal: a, b und c, also 3.
```

```text denkfehler
8000 3
['b', 'd']
---
`a - b` behält nur, was links steht und rechts fehlt. `d` steht nur rechts.
```

## Einstufung: In beiden Läufen gescheitert {id=einstufung-in-beiden-laeufen typ=schreiben zweck=einstufung}

**Aufgabe:** Gib sortiert aus, welche Tests in beiden Läufen gescheitert sind: `['suche']`

```python start
lauf_1 = ["login", "suche", "suche"]
lauf_2 = ["suche", "kasse"]
# Ausgabe: in beiden gescheitert, sortiert
```

```python check
pruefe("['suche']" in alle_zeilen_von(ausgabe), "Die Ausgabe ['suche'] fehlt noch.")
fall = nochmal(lauf_1=["b", "a"], lauf_2=["a", "c", "b"])
pruefe("['a', 'b']" in alle_zeilen_von(fall.ausgabe), "Mit anderen Läufen stimmt es nicht. Nimm die Schnittmenge zweier Sets und sorted().")
```

```python loesung
lauf_1 = ["login", "suche", "suche"]
lauf_2 = ["suche", "kasse"]
print(sorted(set(lauf_1) & set(lauf_2)))
```

```python falsch
lauf_1 = ["login", "suche", "suche"]
lauf_2 = ["suche", "kasse"]
print(sorted(set(lauf_1) | set(lauf_2)))
```

```python falsch
lauf_1 = ["login", "suche", "suche"]
lauf_2 = ["suche", "kasse"]
print(["suche"])
```

```python richtig
lauf_1 = ["login", "suche", "suche"]
lauf_2 = ["suche", "kasse"]
beide = set(lauf_1).intersection(lauf_2)
print(sorted(beide))
```
