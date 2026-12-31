---
titel: Funktionen definieren
dauer_min: 30
version: 1
fuehrt_ein: [funktionen, return]
ziele:
  - Eine eigene Funktion mit def anlegen und aufrufen
  - Mit return ein Ergebnis zurückgeben, statt es nur auszugeben
  - Den Unterschied zwischen print und return erkennen
---

## Eigene Befehle bauen {id=eigene-befehle-bauen typ=info niveau=einstieg}

`print()`, `len()` und `range()` sind Funktionen, die Python mitbringt. Mit `def` baust du eigene. Das lohnt sich, sobald du denselben Ablauf an mehreren Stellen brauchst.

```python
def startmeldung():
    print("Testlauf startet")
    print("Umgebung: INT")

startmeldung()
startmeldung()
```

`def` legt die Funktion nur an, es läuft noch nichts. Erst der **Aufruf** mit Klammern, `startmeldung()`, führt den eingerückten Block aus. Hier also zweimal.

## def, Parameter und return {id=def-parameter-return typ=info}

Eine Funktion kann Werte bekommen und ein Ergebnis zurückgeben:

```python
def url_fuer(host):
    return "https://" + host

adresse = url_fuer("int.example.com")
print(adresse)   # https://int.example.com
```

- `host` ist ein **Parameter**: ein Name, der beim Aufruf den mitgegebenen Wert bekommt, hier `"int.example.com"`. Mehrere Parameter trennst du mit Komma.
- `return` gibt das Ergebnis an die Stelle des Aufrufs zurück und beendet die Funktion sofort.
- Ohne `return` liefert eine Funktion `None`, also „nichts“.

Der wichtigste Unterschied: `print` zeigt einen Wert an, `return` gibt ihn zurück, damit der Code weiterrechnen kann.

```markdown hintergrund
Warum Funktionen? Ein Ablauf, der an einer Stelle steht, wird an einer Stelle repariert. Und eine Funktion lässt sich für sich allein prüfen: `assert url_fuer("x") == "https://x"`. Genau so arbeiten automatische Tests.

Funktionsnamen schreibst du klein, mit Unterstrich zwischen den Wörtern, und als Tätigkeit oder Ergebnis: `url_fuer`, `pruefe_status`. Eine Funktion muss im Code stehen, **bevor** sie aufgerufen wird.
```

## Was gibt der Code aus? {id=was-gibt-der-code-aus typ=vorhersage}

Eine Funktion gibt zurück, die andere gibt aus. Was erscheint?

```python code
def verdoppeln(zahl):
    return zahl * 2

def melde(zahl):
    print("Wert:", zahl)

a = verdoppeln(4)
b = melde(a)
print(a, b)
```

```text denkfehler
Wert: 8
8 8
---
`melde` hat kein `return`. Sie gibt den Wert nur aus und liefert `None` zurück. In `b` steht also `None`.
```

```text denkfehler
8 None
---
Der Aufruf `melde(a)` führt das `print` in der Funktion aus. `Wert: 8` erscheint vor der letzten Zeile.
```

```text tipp
Geh die Aufrufe von oben nach unten durch: Was gibt jede Funktion zurück, und was gibt sie selbst aus?
```

```text tipp
`melde` hat kein `return` und liefert deshalb `None`. Ihr eigenes `print` erscheint schon beim Aufruf.
```

```markdown erklaerung
`verdoppeln(4)` liefert 8. `melde(8)` gibt `Wert: 8` aus und liefert `None`. Die letzte Zeile zeigt beide Werte.
```

## return beendet die Funktion {id=return-beendet typ=vorhersage niveau=einstieg}

Was gibt der Code aus?

```python code
def status(code):
    if code == 200:
        return "OK"
    return "Fehler"
    print("nie erreicht")

print(status(200))
print(status(500))
```

```text denkfehler
OK
Fehler
nie erreicht
---
Nach einem `return` ist die Funktion sofort zu Ende. Die Zeile danach läuft nie.
```

```text denkfehler
OK
Fehler
Fehler
---
Bei 200 endet die Funktion beim ersten `return "OK"`. Das zweite `return` kommt nicht mehr dran.
```

```text tipp
Spiel die Funktion für 200 und für 500 einzeln durch. Wo endet sie jeweils?
```

```text tipp
Nach einem `return` ist die Funktion sofort zu Ende. Die Zeile mit `print` wird nie erreicht.
```

```markdown erklaerung
Bei 200 liefert das erste `return` den Text `OK`, bei 500 das zweite `Fehler`. Die `print`-Zeile in der Funktion wird nie erreicht.
```

## Fehler finden: print statt return {id=fehler-finden-print-statt-return typ=bug}

Die Funktion soll die Gesamtdauer in Sekunden liefern, damit das Skript in Minuten umrechnen kann. Stattdessen bricht es ab.

**Aufgabe:** Führe den Code aus und lies die Meldung. Repariere die Funktion, sodass `Gesamt: 8 Minuten` erscheint.

```python start
def gesamtdauer(dauern):
    summe = 0
    for d in dauern:
        summe = summe + d
    print(summe)

minuten = gesamtdauer([60, 120, 300]) // 60
print("Gesamt:", minuten, "Minuten")
```

```text tipp
Die Meldung sagt, dass auf der linken Seite von `//` `None` steht. Was liefert eine Funktion ohne `return`?
```

```text tipp
Ersetze `print(summe)` durch `return summe`. Achte darauf, dass es nach der Schleife steht, nicht darin.
```

```python check
pruefe("Gesamt: 8 Minuten" in ausgabe, "Es soll Gesamt: 8 Minuten erscheinen.")
pruefe(gesamtdauer([30, 90]) == 120, "gesamtdauer([30, 90]) soll 120 zurückgeben.")
pruefe(gesamtdauer([]) == 0, "gesamtdauer([]) soll 0 zurückgeben.")
```

```python loesung
def gesamtdauer(dauern):
    summe = 0
    for d in dauern:
        summe = summe + d
    return summe

minuten = gesamtdauer([60, 120, 300]) // 60
print("Gesamt:", minuten, "Minuten")
```

```python falsch
def gesamtdauer(dauern):
    summe = 0
    for d in dauern:
        summe = summe + d
        return summe

minuten = gesamtdauer([60, 120, 300]) // 60
print("Gesamt:", minuten, "Minuten")
```

```python falsch
def gesamtdauer(dauern):
    summe = 0
    for d in dauern:
        summe = summe + d
    return print(summe)

minuten = gesamtdauer([60, 120, 300]) // 60
print("Gesamt:", minuten, "Minuten")
```

```markdown merksatz
Soll der Aufrufer mit dem Ergebnis weiterrechnen, braucht die Funktion `return`. `print` zeigt nur an, zurück kommt `None`.
```

## Eine Stelle, alle Aufrufe {id=eine-stelle-alle-aufrufe typ=aendern}

Testnamen sollen künftig klein geschrieben sein und Unterstriche statt Leerzeichen haben, also `login_prüfen`.

**Aufgabe:** Ändere die **Funktion**, nicht die Aufrufe. Dann gilt die neue Regel überall, wo `testname()` benutzt wird.

```python start
def testname(titel):
    return titel.strip()

print(testname("  Login prüfen "))
print(testname(" Suche leer"))
```

```text tipp
Die Aufrufe unten bleiben, wie sie sind. Es ändert sich nur die Zeile mit `return`.
```

```text tipp
Hänge die Methoden hintereinander: `titel.strip().lower().replace(" ", "_")`.
```

```python check
pruefe(testname("  Login prüfen ") == "login_prüfen", f"testname(\"  Login prüfen \") liefert {testname('  Login prüfen ')!r}, erwartet ist 'login_prüfen'.")
pruefe(testname(" A B C ") == "a_b_c", "Auch für andere Titel soll die Funktion klein und mit Unterstrichen liefern. Änderst du die Funktion selbst?")
zeilen = alle_zeilen_von(ausgabe)
pruefe(zeilen == ["login_prüfen", "suche_leer"], "Die Ausgabe soll login_prüfen und suche_leer zeigen.")
```

```python loesung
def testname(titel):
    return titel.strip().lower().replace(" ", "_")

print(testname("  Login prüfen "))
print(testname(" Suche leer"))
```

```python falsch
def testname(titel):
    return titel.strip()

print(testname("  Login prüfen ").lower().replace(" ", "_"))
print(testname(" Suche leer").lower().replace(" ", "_"))
```

```python falsch
def testname(titel):
    return titel.lower().replace(" ", "_")

print(testname("  Login prüfen "))
print(testname(" Suche leer"))
```

```markdown merksatz
Eine Regel gehört in die Funktion. Änderst du sie dort, profitiert jeder Aufruf, und keiner wird vergessen.
```

## Funktion für den Status {id=funktion-fuer-den-status typ=schreiben}

Aus der Lektion „Entscheidungen mit if“ kennst du die Regel für den Status einer Testumgebung: rot bei Fehlern, gelb bei mehr als 600 Sekunden, sonst grün. Jetzt soll sie als Funktion wiederverwendbar sein.

**Aufgabe:** Schreib die Funktion `status_fuer(fehler, laufzeit)`, die `"rot"`, `"gelb"` oder `"grün"` **zurückgibt**.

- Darunter rufst du sie zweimal auf und gibst die Ergebnisse aus: `print(status_fuer(0, 420))` und `print(status_fuer(2, 420))`.

```python start-einstieg
def status_fuer(fehler, laufzeit):
    if fehler > 0:
        return ___
    if laufzeit > 600:
        return "gelb"
    return ___

print(status_fuer(0, 420))
print(status_fuer(2, 420))
```

```python start
# Funktion status_fuer(fehler, laufzeit): rot, gelb oder grün zurückgeben

print(status_fuer(0, 420))
print(status_fuer(2, 420))
```

```python start-sicher
# Dein Code
```

```text tipp
Die Funktion beginnt mit `def status_fuer(fehler, laufzeit):`. Alles darunter ist eingerückt.
```

```text tipp
Jeder Fall endet mit `return`. Weil `return` die Funktion beendet, brauchst du nach einem `return` kein `elif` mehr.
```

```text tipp
Steht das letzte `return` ohne `if`, gilt es für alles, was übrig bleibt: grün.
```

```python check
for f, l, soll in [(0, 420, "grün"), (2, 420, "rot"), (0, 601, "gelb"), (0, 600, "grün"), (3, 900, "rot")]:
    pruefe(status_fuer(f, l) == soll, f"status_fuer({f}, {l}) soll {soll!r} zurückgeben, liefert aber {status_fuer(f, l)!r}.")
zeilen = zeilen_von(ausgabe)
pruefe(zeilen == ["grün", "rot"], f"Die Ausgabe soll grün und rot zeigen, nicht {zeilen}.")
```

```python loesung
def status_fuer(fehler, laufzeit):
    if fehler > 0:
        return "rot"
    if laufzeit > 600:
        return "gelb"
    return "grün"

print(status_fuer(0, 420))
print(status_fuer(2, 420))
```

```python falsch
def status_fuer(fehler, laufzeit):
    if fehler > 0:
        print("rot")
    elif laufzeit > 600:
        print("gelb")
    else:
        print("grün")

print(status_fuer(0, 420))
print(status_fuer(2, 420))
```

```python falsch
def status_fuer(fehler, laufzeit):
    if laufzeit > 600:
        return "gelb"
    if fehler > 0:
        return "rot"
    return "grün"

print(status_fuer(0, 420))
print(status_fuer(2, 420))
```

```python falsch
def status_fuer(fehler, laufzeit):
    if fehler > 0:
        return "rot"
    if laufzeit > 600:
        return "gelb"

print(status_fuer(0, 420))
print(status_fuer(2, 420))
```

```python richtig
def status_fuer(fehler, laufzeit):
    if fehler > 0:
        status = "rot"
    elif laufzeit > 600:
        status = "gelb"
    else:
        status = "grün"
    return status

print(status_fuer(0, 420))
print(status_fuer(2, 420))
```

```markdown merksatz
Eine Funktion mit `return` lässt sich überall wiederverwenden und für sich prüfen. Jeder Weg durch die Funktion braucht ein `return`, sonst kommt `None` heraus.
```

## Herausforderung: Antwortzeiten als Funktion {id=herausforderung-antwortzeiten-funktion typ=schreiben niveau=sicher}

Die Auswertung der Antwortzeiten aus der Lektion „for-Schleifen“ soll in zwei Funktionen wandern.

**Aufgabe:** Schreib zwei Funktionen:

- `kennzahlen(zeiten)` gibt ein Tupel zurück: Anzahl, langsamste Zeit, Durchschnitt (ganzzahlig). Für eine leere Liste ist es `(0, 0, 0)`.
- `bericht(zeiten)` gibt einen Text zurück, etwa `6 Messungen, langsamste 2400 ms, Schnitt 1050 ms`. Für eine leere Liste ist es `keine Messwerte`. `bericht` nutzt `kennzahlen`.

Zum Schluss: `print(bericht([850, 1200, 400, 2400, 990, 460]))`.

```python start
# Deine Funktionen kennzahlen(zeiten) und bericht(zeiten)
```

```text tipp
Mehrere Werte gibst du als Tupel zurück: `return anzahl, langsamste, schnitt`. Beim Aufruf packst du sie aus: `anzahl, langsamste, schnitt = kennzahlen(zeiten)`.
```

```text tipp
Prüf die leere Liste als Erstes und gib sofort zurück. Dann teilst du später nie durch 0.
```

```python check
pruefe(kennzahlen([850, 1200, 400, 2400, 990, 460]) == (6, 2400, 1050), f"kennzahlen(...) liefert {kennzahlen([850, 1200, 400, 2400, 990, 460])!r}, erwartet (6, 2400, 1050).")
pruefe(kennzahlen([]) == (0, 0, 0), "kennzahlen([]) soll (0, 0, 0) liefern.")
pruefe(kennzahlen([3001, 100]) == (2, 3001, 1550), "kennzahlen([3001, 100]) soll (2, 3001, 1550) liefern. Steht die langsamste Zeit vorne, muss sie trotzdem gefunden werden.")
pruefe(bericht([100, 300]) == "2 Messungen, langsamste 300 ms, Schnitt 200 ms", f"bericht([100, 300]) liefert {bericht([100, 300])!r}.")
pruefe(bericht([]) == "keine Messwerte", "bericht([]) soll keine Messwerte liefern.")
pruefe("6 Messungen, langsamste 2400 ms, Schnitt 1050 ms" in ausgabe, "Gib zum Schluss den Bericht für die Beispielzeiten aus.")
```

```python loesung
def kennzahlen(zeiten):
    if len(zeiten) == 0:
        return 0, 0, 0
    langsamste = zeiten[0]
    summe = 0
    for zeit in zeiten:
        summe = summe + zeit
        if zeit > langsamste:
            langsamste = zeit
    return len(zeiten), langsamste, summe // len(zeiten)

def bericht(zeiten):
    anzahl, langsamste, schnitt = kennzahlen(zeiten)
    if anzahl == 0:
        return "keine Messwerte"
    return f"{anzahl} Messungen, langsamste {langsamste} ms, Schnitt {schnitt} ms"

print(bericht([850, 1200, 400, 2400, 990, 460]))
```

```python falsch
def kennzahlen(zeiten):
    langsamste = zeiten[0]
    summe = 0
    for zeit in zeiten:
        summe = summe + zeit
        if zeit > langsamste:
            langsamste = zeit
    return len(zeiten), langsamste, summe // len(zeiten)

def bericht(zeiten):
    anzahl, langsamste, schnitt = kennzahlen(zeiten)
    return f"{anzahl} Messungen, langsamste {langsamste} ms, Schnitt {schnitt} ms"

print(bericht([850, 1200, 400, 2400, 990, 460]))
```

```python falsch
def kennzahlen(zeiten):
    if len(zeiten) == 0:
        return 0, 0, 0
    langsamste = zeiten[0]
    summe = 0
    for zeit in zeiten:
        summe = summe + zeit
        if zeit > langsamste:
            langsamste = zeit
    return len(zeiten), langsamste, summe / len(zeiten)

def bericht(zeiten):
    anzahl, langsamste, schnitt = kennzahlen(zeiten)
    if anzahl == 0:
        return "keine Messwerte"
    return f"{anzahl} Messungen, langsamste {langsamste} ms, Schnitt {schnitt} ms"

print(bericht([850, 1200, 400, 2400, 990, 460]))
```

```python falsch
def kennzahlen(zeiten):
    if len(zeiten) == 0:
        return 0, 0, 0
    langsamste = zeiten[0]
    summe = 0
    for zeit in zeiten:
        summe = summe + zeit
        if zeit > langsamste:
            langsamste = zeit
    print(len(zeiten), langsamste, summe // len(zeiten))

def bericht(zeiten):
    print(kennzahlen(zeiten))

print(bericht([850, 1200, 400, 2400, 990, 460]))
```

```python richtig
def kennzahlen(zeiten):
    if not zeiten:
        return (0, 0, 0)
    sortiert = sorted(zeiten)
    summe = 0
    for zeit in zeiten:
        summe = summe + zeit
    return (len(zeiten), sortiert[-1], summe // len(zeiten))

def bericht(zeiten):
    werte = kennzahlen(zeiten)
    if werte[0] == 0:
        return "keine Messwerte"
    return f"{werte[0]} Messungen, langsamste {werte[1]} ms, Schnitt {werte[2]} ms"

print(bericht([850, 1200, 400, 2400, 990, 460]))
```

```markdown merksatz
Kleine Funktionen, die zusammenarbeiten: Eine rechnet, eine formuliert. Sonderfälle wie die leere Liste behandelst du gleich am Anfang mit einem frühen `return`.
```

## Wofür in Robot Framework? {id=wofuer-in-robot-framework typ=robot}

Eigene Keywords in Robot Framework sind dasselbe wie Funktionen. Sie stehen im Abschnitt `* Keywords *`:

```robot
*** Keywords ***
URL Für
    [Arguments]    ${host}
    RETURN    https://${host}

*** Test Cases ***
Adresse bauen
    ${url}=    URL Für    int.example.com
    Should Be Equal    ${url}    https://int.example.com
```

`[Arguments]` entspricht den Parametern, `RETURN` dem `return`. Und das Wichtigste für später: Jede Python-Funktion in einer Datei, die Robot einbindet, wird automatisch zum Keyword. Aus `def url_fuer(host):` wird in Robot `Url Fuer`. Genau so baust du im Block „Eigene Python-Libraries“ eigene Keywords in Python.

## Wiederholung {typ=karten}

```python karte
def plus_eins(n):
    return n + 1
print(plus_eins(plus_eins(1)))
```

```python karte
def gruss(name):
    print("Hallo", name)
x = gruss("Team")
print(x)
```

```python karte
def erstes(liste):
    for wert in liste:
        return wert
    return "leer"
print(erstes([7, 8]), erstes([]))
```

## Einstufung: return oder print? {id=einstufung-return-oder-print typ=vorhersage zweck=einstufung}

Was gibt der Code aus?

```python code
def quadrat(n):
    return n * n

def zeige(n):
    print(n)

ergebnis = quadrat(3) + quadrat(2)
zeige(ergebnis)
print(zeige(1))
```

```text denkfehler
13
1
---
`zeige(1)` gibt `1` aus und liefert `None`. Das äußere `print` zeigt danach `None`.
```

```text denkfehler
13
None
---
Bevor `None` erscheint, läuft das `print` in `zeige(1)` und gibt `1` aus.
```

## Einstufung: Fehlercode erkennen {id=einstufung-fehlercode-erkennen typ=schreiben zweck=einstufung}

**Aufgabe:** Schreib die Funktion `ist_fehler(code)`, die `True` zurückgibt, wenn der HTTP-Code 400 oder größer ist, sonst `False`.

```python start
# Deine Funktion ist_fehler(code)
```

```python check
for code, soll in [(200, False), (399, False), (400, True), (503, True)]:
    pruefe(ist_fehler(code) == soll, f"ist_fehler({code}) soll {soll} zurückgeben.")
```

```python loesung
def ist_fehler(code):
    return code >= 400
```

```python falsch
def ist_fehler(code):
    return code > 400
```

```python falsch
def ist_fehler(code):
    print(code >= 400)
```

```python richtig
def ist_fehler(code):
    if code >= 400:
        return True
    return False
```
