---
titel: "Mini-Projekt: Testlauf auswerten"
art: projekt
dauer_min: 30
version: 1
fuehrt_ein: []
ziele:
  - Ein fremdes Skript mit drei Funktionen lesen und seine Ausgabe vorhersagen
  - Einen Fehler finden, bei dem ein return an der falschen Stelle steht
  - Eine eigene Funktion mit Schleife und Bedingung ergänzen
---

## Ein Skript mit drei Funktionen {id=ein-skript-mit-drei-funktionen typ=info niveau=einstieg}

Der Nachtlauf schreibt für jeden Test auf, ob er grün war und wie lange er gedauert hat. Ein Kollege hat dafür ein kleines Auswertungsskript gebaut. So liest du es am schnellsten:

1. **Unten anfangen.** Der Bericht am Ende zeigt, wofür das Skript da ist.
2. **Namen lesen.** `rote_tests`, `bewertung`, `gesamtdauer`: Jede Funktion sagt schon, was sie liefert.
3. **Erst dann hineinschauen.** Pro Funktion eine Frage: Was kommt hinein, was kommt mit `return` heraus?

## Das Skript lesen {id=das-skript-lesen typ=info}

```python name=skript
# Ergebnisse des Nachtlaufs, Dauer in Sekunden
ergebnisse = [
    {"test": "Anmelden", "status": "PASS", "dauer": 12},
    {"test": "Suche", "status": "FAIL", "dauer": 95},
    {"test": "Warenkorb", "status": "PASS", "dauer": 31},
    {"test": "Kasse", "status": "FAIL", "dauer": 8},
    {"test": "Profil", "status": "PASS", "dauer": 64},
]


def rote_tests(liste):
    namen = []
    for e in liste:
        if e["status"] == "FAIL":
            namen.append(e["test"])
    return namen


def bewertung(dauer, grenze=60):
    if dauer > grenze:
        return "langsam"
    return "ok"


def gesamtdauer(liste):
    summe = 0
    for e in liste:
        summe = summe + e["dauer"]
    return summe


# Bericht
rot = rote_tests(ergebnisse)
print(f"Tests: {len(ergebnisse)}, rot: {len(rot)}")
print("Gesamtdauer:", gesamtdauer(ergebnisse), "s")
for e in ergebnisse:
    if bewertung(e["dauer"]) == "langsam":
        print("Langsam:", e["test"])
```

- `ergebnisse` ist eine Liste von Dictionaries, ein Eintrag pro Test.
- `rote_tests` sammelt Namen in einer Liste, `gesamtdauer` zählt eine Summe hoch.
- `bewertung` hat einen Standardwert: Ohne zweite Angabe gilt die Grenze von 60 Sekunden.

```markdown hintergrund
Warum drei kleine Funktionen statt einer langen Schleife? Jede lässt sich für sich prüfen und wiederverwenden. Genau so teilst du später einen langen Robot-Test in eigene Keywords auf.
```

## Was gibt das Skript aus? {id=was-gibt-das-skript-aus typ=vorhersage}

Sag die Ausgabe voraus, es sind vier Zeilen. Fang beim Bericht an und spring in die Funktionen, wenn du sie brauchst.

```python code aus=skript
```

```text denkfehler
Tests: 5, rot: 2
Gesamtdauer: 210 s
Langsam: Suche
---
`Profil` hat 64 Sekunden gebraucht. Die Grenze ist 60, also ist auch dieser Test langsam.
```

```text denkfehler
Tests: 5, rot: 3
Gesamtdauer: 210 s
Langsam: Suche
Langsam: Profil
---
`rote_tests` sammelt nur Einträge mit `FAIL`. Das sind Suche und Kasse, also zwei.
```

```text tipp
Zähl zuerst die Einträge mit `FAIL`. Dann addierst du die fünf Werte bei `dauer`.
```

```text tipp
12 + 95 + 31 + 8 + 64 sind 210. Langsam ist alles über 60 Sekunden.
```

```markdown erklaerung
Zwei Tests sind rot, die fünf Zeiten ergeben 210 Sekunden. In der Schleife am Ende fragt der Bericht jeden Test einzeln: 95 und 64 liegen über der Grenze von 60.
```

## Mit und ohne Grenze {id=mit-und-ohne-grenze typ=vorhersage niveau=einstieg}

Dieselbe Funktion, vier Aufrufe. Was gibt der Code aus?

```python code
def bewertung(dauer, grenze=60):
    if dauer > grenze:
        return "langsam"
    return "ok"

print(bewertung(60))
print(bewertung(61))
print(bewertung(30, 20))
print(bewertung(90, grenze=100))
```

```text denkfehler
langsam
langsam
langsam
ok
---
`>` heißt echt größer. 60 ist nicht größer als 60, darum liefert der erste Aufruf `ok`.
```

```text denkfehler
ok
langsam
ok
langsam
---
Der zweite Wert beim Aufruf ersetzt die 60: 30 ist größer als 20, und 90 ist nicht größer als 100.
```

```text tipp
Schreib dir bei jedem Aufruf auf, welche Grenze gilt: 60, 60, 20 und 100.
```

```text tipp
`>` heißt echt größer: 60 > 60 ist falsch.
```

```markdown erklaerung
Ohne zweiten Wert gilt 60. Mit zweitem Wert gilt der angegebene, egal ob mit oder ohne Namen.
```

## Fehler finden: angeblich alles grün {id=fehler-finden-angeblich-gruen typ=bug}

Nach einer Änderung meldet der Bericht `rot: 0`, obwohl zwei Tests rot sind.

**Aufgabe:** Such den Fehler in `rote_tests` und repariere ihn. Danach steht in der ersten Zeile wieder `rot: 2`.

```python start aus=skript
              namen.append(e["test"])
-     return namen
+         return namen


  def bewertung(dauer, grenze=60):
```

```text tipp
Wann endet die Funktion? Schau, wie weit `return namen` eingerückt ist.
```

```text tipp
`return` steht in der Schleife und beendet die Funktion schon nach dem ersten Test. Es gehört hinter die Schleife, also auf die Höhe von `for`.
```

```python check
zeilen = alle_zeilen_von(ausgabe)
pruefe("Tests: 5, rot: 2" in zeilen, "In der ersten Zeile soll Tests: 5, rot: 2 stehen. Wie oft läuft die Schleife in rote_tests?")
pruefe(rote_tests([{"test": "a", "status": "FAIL"}, {"test": "b", "status": "PASS"}, {"test": "c", "status": "FAIL"}]) == ["a", "c"], "rote_tests soll alle roten Tests einer Liste liefern, nicht nur den ersten.")
pruefe(rote_tests([]) == [], "Ist die Liste leer, soll rote_tests eine leere Liste liefern.")
```

```python loesung aus=skript
```

```python falsch aus=start
          return namen
@@
  rot = rote_tests(ergebnisse)
- print(f"Tests: {len(ergebnisse)}, rot: {len(rot)}")
+ print(f"Tests: {len(ergebnisse)}, rot: 2")
```

```python falsch aus=start
          if e["status"] == "FAIL":
-             namen.append(e["test"])
-         return namen
+             namen.append(e["test"])
+             return namen
```

```python richtig aus=skript
  def rote_tests(liste):
-     namen = []
-     for e in liste:
-         if e["status"] == "FAIL":
-             namen.append(e["test"])
-     return namen
+     treffer = []
+     for eintrag in liste:
+         if eintrag["status"] != "PASS":
+             treffer.append(eintrag["test"])
+     return treffer
```

```markdown merksatz
`return` beendet die Funktion sofort. Sammelst du in einer Schleife, steht es dahinter, auf der Höhe von `for`.
```

## Großzügigere Grenze {id=grosszuegigere-grenze typ=aendern}

Das Team findet: Erst ab mehr als 90 Sekunden ist ein Test langsam.

**Aufgabe:** Ändere das Skript an einer Stelle. Danach meldet der Bericht nur noch `Langsam: Suche`.

```python start aus=skript
```

```text tipp
Es gibt zwei gute Stellen: den Standardwert in der Funktion oder den Aufruf im Bericht.
```

```text tipp
Entweder `def bewertung(dauer, grenze=90):` oder im Bericht `bewertung(e["dauer"], 90)`.
```

```python check
zeilen = alle_zeilen_von(ausgabe)
pruefe("Langsam: Suche" in zeilen, "Suche hat 95 Sekunden gebraucht und bleibt langsam.")
pruefe("Langsam: Profil" not in zeilen, "Profil hat 64 Sekunden gebraucht. Mit der neuen Grenze von 90 ist das in Ordnung.")
pruefe("Gesamtdauer: 210 s" in zeilen, "Die Zeiten in den Testdaten bleiben, wie sie sind. Ändere nur die Grenze.")
fall = nochmal(ergebnisse=[{"test": "Login", "status": "PASS", "dauer": 91}, {"test": "Logout", "status": "PASS", "dauer": 90}])
pruefe("Langsam: Login" in alle_zeilen_von(fall.ausgabe) and "Langsam: Logout" not in alle_zeilen_von(fall.ausgabe), "Mit anderen Testdaten gilt dieselbe Regel: 91 Sekunden sind langsam, 90 noch nicht.")
```

```python loesung aus=start
-
- def bewertung(dauer, grenze=60):
+
+ def bewertung(dauer, grenze=90):
      if dauer > grenze:
```

```python falsch aus=start
-     {"test": "Profil", "status": "PASS", "dauer": 64},
+     {"test": "Profil", "status": "PASS", "dauer": 54},
```

```python falsch aus=start
-
- def bewertung(dauer, grenze=60):
+
+ def bewertung(dauer, grenze=100):
      if dauer > grenze:
```

```python richtig aus=start
- for e in ergebnisse:
-     if bewertung(e["dauer"]) == "langsam":
+ for e in ergebnisse:
+     if bewertung(e["dauer"], grenze=90) == "langsam":
```

```markdown merksatz
Gilt der neue Wert für alle, ändere den Standardwert. Gilt er nur hier, gib ihn beim Aufruf mit.
```

## Eine Funktion zum Zählen {id=eine-funktion-zum-zaehlen typ=schreiben}

Der Bericht soll zusätzlich sagen, wie viele Tests einen bestimmten Status haben.

**Aufgabe:** Schreib die Funktion `zaehle(liste, status)`. Sie gibt zurück, wie viele Einträge diesen Status haben. Gib am Ende diese Zeile aus:

```ausgabe
PASS: 3
```

```python start-einstieg aus=skript
      return summe


+ def zaehle(liste, status):
+     anzahl = 0
+     for e in liste:
+         if e["status"] == ___:
+             anzahl = anzahl + 1
+     return ___
+
+
  # Bericht
@@
          print("Langsam:", e["test"])
+ print("PASS:", zaehle(ergebnisse, "PASS"))
```

```python start aus=skript
      return summe


+ # Deine Funktion zaehle(liste, status)
+
+
  # Bericht
@@
          print("Langsam:", e["test"])
+ # Ergänze: PASS: 3
```

```python start-sicher aus=skript
      return summe


- # Bericht
+ # Deine Funktion zaehle(liste, status)
+
+
+ # Bericht: am Ende die neue Zeile ergänzen
  rot = rote_tests(ergebnisse)
  print(f"Tests: {len(ergebnisse)}, rot: {len(rot)}")
- print("Gesamtdauer:", gesamtdauer(ergebnisse), "s")
- for e in ergebnisse:
-     if bewertung(e["dauer"]) == "langsam":
-         print("Langsam:", e["test"])
```

```text tipp
Das Muster kennst du aus `gesamtdauer`: vor der Schleife 0, in der Schleife hochzählen, danach zurückgeben. Neu ist das `if` dazwischen.
```

```text tipp
Vergleiche mit dem Parameter, nicht mit einem festen Text: `if e["status"] == status:`. Zurück kommt `anzahl`.
```

```python check
zeilen = alle_zeilen_von(ausgabe)
pruefe(zaehle(ergebnisse, "PASS") == 3, f"zaehle(ergebnisse, \"PASS\") liefert {zaehle(ergebnisse, 'PASS')!r}, erwartet ist 3.")
pruefe(zaehle(ergebnisse, "FAIL") == 2, f"zaehle(ergebnisse, \"FAIL\") liefert {zaehle(ergebnisse, 'FAIL')!r}, erwartet ist 2. Vergleiche mit dem Parameter status, nicht mit einem festen Text.")
pruefe(zaehle([], "PASS") == 0, "Für eine leere Liste soll zaehle 0 liefern.")
pruefe("PASS: 3" in zeilen, "Die Zeile PASS: 3 fehlt noch im Bericht.")
```

```python loesung aus=start
- # Deine Funktion zaehle(liste, status)
+ def zaehle(liste, status):
+     anzahl = 0
+     for e in liste:
+         if e["status"] == status:
+             anzahl = anzahl + 1
+     return anzahl

@@
          print("Langsam:", e["test"])
- # Ergänze: PASS: 3
+ print("PASS:", zaehle(ergebnisse, "PASS"))
```

```python falsch aus=loesung
      for e in liste:
-         if e["status"] == status:
+         if e["status"] == "PASS":
              anzahl = anzahl + 1
```

```python falsch aus=loesung
              anzahl = anzahl + 1
-     return anzahl
+     print(anzahl)
```

```python falsch aus=loesung
          print("Langsam:", e["test"])
- print("PASS:", zaehle(ergebnisse, "PASS"))
+ print("PASS: 3")
+
+
+ def zaehle(liste, status):
+     return 3
```

```python richtig aus=start
- # Deine Funktion zaehle(liste, status)
+ def zaehle(liste, status):
+     treffer = []
+     for eintrag in liste:
+         if eintrag["status"] == status:
+             treffer.append(eintrag)
+     return len(treffer)

@@
          print("Langsam:", e["test"])
- # Ergänze: PASS: 3
+ print(f"PASS: {zaehle(ergebnisse, 'PASS')}")
```

```markdown merksatz
Zählen heißt: vor der Schleife 0, bei jedem Treffer eins dazu, hinter der Schleife zurückgeben. Was gezählt wird, sagt ein Parameter.
```

## Herausforderung: der langsamste Test {id=herausforderung-der-langsamste-test typ=schreiben niveau=sicher}

**Aufgabe:** Schreib die Funktion `langsamster(liste)`. Sie gibt den Namen des Tests mit der größten Dauer zurück.

- Für eine leere Liste gibt sie `None` zurück.
- Gib am Ende `Langsamster: Suche` aus.

```python start aus=skript
      return summe


+ # Deine Funktion langsamster(liste)
+
+
  # Bericht
@@
          print("Langsam:", e["test"])
+ # Ergänze: Langsamster: Suche
```

```text tipp
Merk dir vor der Schleife den ersten Eintrag. In der Schleife ersetzt du ihn, sobald ein Eintrag länger gedauert hat.
```

```text tipp
Prüf die leere Liste zuerst: `if len(liste) == 0:` und dann `return None`. Sonst scheitert `liste[0]`.
```

```python check
pruefe(langsamster(ergebnisse) == "Suche", f"langsamster(ergebnisse) liefert {langsamster(ergebnisse)!r}, erwartet ist Suche.")
pruefe(langsamster([{"test": "a", "status": "PASS", "dauer": 9}, {"test": "b", "status": "PASS", "dauer": 3}]) == "a", "Auch wenn der langsamste Test ganz vorne steht, muss er gefunden werden.")
pruefe(langsamster([]) is None, "Für eine leere Liste soll langsamster None liefern.")
pruefe("Langsamster: Suche" in alle_zeilen_von(ausgabe), "Die Zeile Langsamster: Suche fehlt noch im Bericht.")
```

```python loesung aus=start
- # Deine Funktion langsamster(liste)
+ def langsamster(liste):
+     if len(liste) == 0:
+         return None
+     bisher = liste[0]
+     for e in liste:
+         if e["dauer"] > bisher["dauer"]:
+             bisher = e
+     return bisher["test"]

@@
          print("Langsam:", e["test"])
- # Ergänze: Langsamster: Suche
+ print("Langsamster:", langsamster(ergebnisse))
```

```python falsch aus=loesung
  def langsamster(liste):
-     if len(liste) == 0:
-         return None
      bisher = liste[0]
```

```python falsch aus=loesung
          if e["dauer"] > bisher["dauer"]:
              bisher = e
-     return bisher["test"]
+     return bisher
```

```python richtig aus=start
- # Deine Funktion langsamster(liste)
+ def langsamster(liste):
+     name = None
+     laengste = 0
+     for e in liste:
+         if name is None or e["dauer"] > laengste:
+             name = e["test"]
+             laengste = e["dauer"]
+     return name

@@
          print("Langsam:", e["test"])
- # Ergänze: Langsamster: Suche
+ print(f"Langsamster: {langsamster(ergebnisse)}")
```

```markdown merksatz
Den größten Wert finden: den ersten merken, jeden weiteren vergleichen, bei einem größeren ersetzen. Sonderfall leere Liste zuerst.
```

## Wofür in Robot Framework? {id=wofuer-in-robot-framework typ=robot}

Alles aus diesem Skript gibt es auch in Robot Framework. Lies den Test und such die Teile, die du gerade in Python benutzt hast:

```robot
*** Test Cases ***
Keine langsamen Seiten
    FOR    ${dauer}    IN    12    95    31
        ${text}=    Bewertung    ${dauer}
        IF    '${text}' == 'langsam'
            Log To Console    zu langsam: ${dauer} s
        END
    END

*** Keywords ***
Bewertung
    [Arguments]    ${dauer}    ${grenze}=60
    IF    ${dauer} > ${grenze}
        RETURN    langsam
    END
    RETURN    ok
```

| In Python | In Robot Framework |
| --- | --- |
| `def bewertung(dauer, grenze=60):` | `Bewertung` unter `*** Keywords ***`, dazu `[Arguments]` |
| `return "ok"` | `RETURN    ok` |
| `for dauer in [12, 95, 31]:` | `FOR    ${dauer}    IN    12    95    31` |
| Einrückung beendet den Block | `END` beendet den Block |

Eigene Keywords baust du gleich im Block „Eigene Keywords“ selbst.

## Wiederholung {typ=karten}

```python karte
def erste_rote(liste):
    for status in liste:
        if status == "FAIL":
            return "gefunden"
    return "alles grün"

print(erste_rote(["PASS", "FAIL", "FAIL"]))
print(erste_rote(["PASS", "PASS"]))
```

```python karte
def zaehle(liste, gesucht):
    anzahl = 0
    for x in liste:
        if x == gesucht:
            anzahl = anzahl + 1
    return anzahl

print(zaehle(["PASS", "FAIL", "PASS"], "PASS"))
```

```python karte
def bewertung(dauer, grenze=60):
    if dauer > grenze:
        return "langsam"
    return "ok"

print(bewertung(61), bewertung(61, 90))
```
