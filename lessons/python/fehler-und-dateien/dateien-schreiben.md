---
titel: Dateien schreiben
dauer_min: 25
version: 1
fuehrt_ein: [dateien-schreiben]
ziele:
  - Mit den Modi w und a eine Datei neu schreiben oder fortsetzen
  - Zeilenumbrüche beim Schreiben selbst setzen
  - Erst lesen, dann schreiben, damit ein Fehler keine alte Datei zerstört
---

## Eine Datei schreiben {id=eine-datei-schreiben typ=info niveau=einstieg}

Zum Schreiben öffnest du die Datei mit einem zweiten Argument, dem **Modus**. `"w"` steht für write:

```python
with open("bericht.txt", "w", encoding="utf-8") as datei:
    datei.write("login: PASS\n")
    datei.write("suche: FAIL\n")
```

`write` schreibt genau den Text, den du übergibst. Einen Zeilenumbruch fügt es **nicht** von selbst an, den setzt du mit `\n`. Am Ende des `with`-Blocks wird alles gespeichert und die Datei geschlossen.

In dieser Lektion schreibst du echte Dateien. Sie liegen im Speicher deines Browsers und verschwinden, wenn du die Seite neu lädst.

## Modi: neu, anhängen, nur wenn neu {id=modi-neu-anhaengen typ=info}

Der Modus entscheidet, was mit einer vorhandenen Datei passiert:

| Modus | Bedeutung | Gibt es die Datei schon … |
| --- | --- | --- |
| `"r"` | lesen (Standard) | … wird gelesen. Fehlt sie: `FileNotFoundError` |
| `"w"` | neu schreiben | … wird ihr Inhalt **sofort beim Öffnen** gelöscht |
| `"a"` | anhängen (append) | … wird hinten weitergeschrieben |
| `"x"` | nur neu anlegen | … gibt es einen `FileExistsError` |

`"w"` für Berichte, die jeder Lauf frisch erzeugt. `"a"` für Protokolle, die wachsen sollen. `"x"`, wenn nichts überschrieben werden darf.

Statt `write` geht auch `print` mit `file=`. Dann kommt der Zeilenumbruch automatisch:

```python
with open("bericht.txt", "a", encoding="utf-8") as datei:
    print("export: PASS", file=datei)
```

Weil `"w"` den alten Inhalt schon beim Öffnen löscht, gilt: Erst alles einlesen und prüfen, dann zum Schreiben öffnen. Sonst ist bei einem Fehler der alte Bericht weg und der neue leer.

```markdown hintergrund
Python sammelt Geschriebenes zuerst im Speicher und schreibt es in größeren Stücken auf die Platte. Erst beim Schließen ist sicher alles angekommen. Ein Skript, das abstürzt, bevor die Datei geschlossen ist, kann eine halbe Datei hinterlassen. `with` schließt auch im Fehlerfall.

Wichtige Dateien schreibt man in Projekten oft erst unter einem anderen Namen und benennt sie danach mit `os.replace` um. Dann sieht niemand je eine halb geschriebene Datei.

`datei.writelines(liste)` schreibt mehrere Texte hintereinander, aber ebenfalls ohne Zeilenumbrüche dazwischen.
```

## Was steht in der Datei? {id=was-steht-in-der-datei typ=vorhersage}

Drei Schreibbefehle, dann wird die Datei wieder gelesen. Was erscheint?

```python code
with open("notiz.txt", "w", encoding="utf-8") as datei:
    datei.write("eins")
    datei.write("zwei\n")
    print("drei", file=datei)

with open("notiz.txt", encoding="utf-8") as datei:
    print(datei.read().splitlines())
```

```text denkfehler
['eins', 'zwei', 'drei']
---
`write("eins")` setzt keinen Zeilenumbruch. `zwei` landet direkt dahinter.
```

```text denkfehler
drei
['einszwei']
---
Mit `file=datei` schreibt `print` in die Datei, nicht auf den Bildschirm.
```

```text tipp
Schreib den Dateiinhalt Zeichen für Zeichen auf, so wie die drei Befehle ihn hinterlassen. Wo entsteht ein Zeilenumbruch?
```

```text tipp
`write()` setzt keinen Umbruch dazu, `print(…, file=datei)` schon. `splitlines()` liefert eine Liste mit einer Zeile pro Eintrag.
```

```markdown erklaerung
`eins` und `zwei` stehen ohne Umbruch zusammen, danach folgt der Umbruch aus `"zwei\n"`. `print(..., file=datei)` schreibt `drei` mit eigenem Umbruch in die zweite Zeile.
```

## w oder a? {id=w-oder-a typ=vorhersage niveau=einstieg}

Was gibt der Code aus?

```python code
with open("lauf.txt", "w", encoding="utf-8") as datei:
    datei.write("Lauf 1\n")
with open("lauf.txt", "a", encoding="utf-8") as datei:
    datei.write("Lauf 2\n")
with open("lauf.txt", "w", encoding="utf-8") as datei:
    datei.write("Lauf 3\n")

with open("lauf.txt", encoding="utf-8") as datei:
    print(datei.read())
```

```text denkfehler
Lauf 1
Lauf 2
Lauf 3
---
Das dritte Öffnen mit `"w"` löscht den bisherigen Inhalt. Nur `Lauf 3` bleibt.
```

```text denkfehler
Lauf 1
Lauf 2
---
Auch das dritte Öffnen schreibt. Mit `"w"` ersetzt es alles, was vorher da war.
```

```text tipp
Verfolge den Inhalt der Datei nach jedem der drei Öffnen.
```

```text tipp
`"a"` hängt an, `"w"` löscht zuerst alles und schreibt neu.
```

```markdown erklaerung
`"a"` hängt `Lauf 2` an, aber das dritte `"w"` leert die Datei sofort und schreibt nur `Lauf 3`.
```

## Fehler finden: Bericht mit nur einer Zeile {id=fehler-finden-eine-zeile typ=bug}

Der Bericht soll für jeden Test eine Zeile enthalten. In der Datei steht aber nur der letzte. Bei jedem Lauf soll ein frischer Bericht entstehen.

**Aufgabe:** Führe den Code aus. Überlege, wie oft die Datei mit `"w"` geöffnet wird, und repariere das Skript.

```python start
ergebnisse = {"login": "PASS", "suche": "FAIL", "export": "PASS"}

for name, status in ergebnisse.items():
    with open("bericht.txt", "w", encoding="utf-8") as datei:
        datei.write(f"{name}: {status}\n")

with open("bericht.txt", encoding="utf-8") as datei:
    print(datei.read())
```

```text tipp
Bei jedem Schleifendurchlauf öffnet `"w"` die Datei neu und löscht dabei, was der vorige Durchlauf geschrieben hat.
```

```text tipp
Öffne die Datei einmal vor der Schleife und schreibe in der Schleife nur noch: Der `for`-Block gehört in den `with`-Block.
```

```text tipp
`"a"` statt `"w"` sieht zuerst richtig aus. Beim nächsten Lauf hängt es den Bericht aber an den alten an.
```

```python check
with open("bericht.txt", "w", encoding="utf-8") as datei:
    datei.write("ALTER BERICHT\n")
neu = nochmal()
with open("bericht.txt", encoding="utf-8") as datei:
    inhalt = datei.read()
pruefe("ALTER BERICHT" not in inhalt, "Jeder Lauf soll einen frischen Bericht schreiben, der alte Inhalt muss verschwinden.")
pruefe(inhalt == "login: PASS\nsuche: FAIL\nexport: PASS\n", f"In bericht.txt steht noch {inhalt!r}.")
```

```python loesung
ergebnisse = {"login": "PASS", "suche": "FAIL", "export": "PASS"}

with open("bericht.txt", "w", encoding="utf-8") as datei:
    for name, status in ergebnisse.items():
        datei.write(f"{name}: {status}\n")

with open("bericht.txt", encoding="utf-8") as datei:
    print(datei.read())
```

```python falsch
ergebnisse = {"login": "PASS", "suche": "FAIL", "export": "PASS"}

for name, status in ergebnisse.items():
    with open("bericht.txt", "a", encoding="utf-8") as datei:
        datei.write(f"{name}: {status}\n")

with open("bericht.txt", encoding="utf-8") as datei:
    print(datei.read())
```

```python falsch
ergebnisse = {"login": "PASS", "suche": "FAIL", "export": "PASS"}

with open("bericht.txt", "w", encoding="utf-8") as datei:
    for name, status in ergebnisse.items():
        datei.write(f"{name}: {status}")

with open("bericht.txt", encoding="utf-8") as datei:
    print(datei.read())
```

```markdown merksatz
Öffne eine Datei einmal und schreibe dann alle Zeilen hinein. `"w"` in einer Schleife löscht bei jedem Durchlauf, was davor geschrieben wurde.
```

## Ein Protokoll, das wächst {id=protokoll-das-waechst typ=aendern}

`protokolliere` soll jede Meldung an das Protokoll anhängen. Noch überschreibt jeder Aufruf alles davor.

**Aufgabe:** Ändere den Modus so, dass jeder Aufruf eine Zeile anhängt. Führst du den Code danach mehrmals aus, wächst das Protokoll mit jedem Lauf: Genau so soll es sein.

```python start
def protokolliere(meldung):
    with open("protokoll.txt", "w", encoding="utf-8") as datei:
        datei.write(meldung + "\n")

protokolliere("Nachtlauf gestartet")
protokolliere("Nachtlauf beendet")

with open("protokoll.txt", encoding="utf-8") as datei:
    print(datei.read())
```

```text tipp
Der Modus zum Anhängen heißt `"a"` wie append.
```

```text tipp
Nur das zweite Argument von `open` in `protokolliere` ändert sich. Der Zeilenumbruch bleibt.
```

```python check
with open("protokoll.txt", "w", encoding="utf-8") as datei:
    datei.write("Gestern: Nachtlauf beendet\n")
nochmal()
with open("protokoll.txt", encoding="utf-8") as datei:
    inhalt = datei.read()
pruefe(inhalt == "Gestern: Nachtlauf beendet\nNachtlauf gestartet\nNachtlauf beendet\n", f"Das Protokoll soll erhalten bleiben und um zwei Zeilen wachsen. Es enthält {inhalt!r}.")
```

```python loesung
def protokolliere(meldung):
    with open("protokoll.txt", "a", encoding="utf-8") as datei:
        datei.write(meldung + "\n")

protokolliere("Nachtlauf gestartet")
protokolliere("Nachtlauf beendet")

with open("protokoll.txt", encoding="utf-8") as datei:
    print(datei.read())
```

```python falsch
def protokolliere(meldung):
    with open("protokoll.txt", "a", encoding="utf-8") as datei:
        datei.write(meldung)

protokolliere("Nachtlauf gestartet")
protokolliere("Nachtlauf beendet")

with open("protokoll.txt", encoding="utf-8") as datei:
    print(datei.read())
```

```python falsch
def protokolliere(meldung):
    with open("protokoll.txt", "x", encoding="utf-8") as datei:
        datei.write(meldung + "\n")

protokolliere("Nachtlauf gestartet")
protokolliere("Nachtlauf beendet")

with open("protokoll.txt", encoding="utf-8") as datei:
    print(datei.read())
```

```markdown merksatz
`"a"` hängt an, `"w"` fängt neu an. Für Protokolle über mehrere Läufe ist `"a"` richtig, für Berichte eines Laufs `"w"`.
```

## Testdaten als Datei {id=testdaten-als-datei typ=schreiben}

Ein anderes Werkzeug erwartet die Testbenutzer als Datei mit einer Kopfzeile und einer Zeile pro Benutzer, getrennt durch `;`.

**Aufgabe:** Schreib `schreibe_benutzer(pfad, benutzer)`.

- Sie schreibt bei jedem Aufruf eine frische Datei: zuerst die Zeile `name;rolle`, dann pro Benutzer `name;rolle` mit seinen Werten.
- Sie gibt die Zahl der Benutzer zurück.
- Das Skript darunter soll ausgeben:

```ausgabe
Geschrieben: 2
name;rolle
anna;admin
ben;leser
```

```python start-einstieg
def schreibe_benutzer(pfad, benutzer):
    with open(pfad, ___, encoding="utf-8") as datei:
        datei.write("name;rolle\n")
        for b in benutzer:
            datei.write(f"{b['name']};{b['rolle']}___")
    return len(benutzer)

benutzer = [{"name": "anna", "rolle": "admin"}, {"name": "ben", "rolle": "leser"}]
anzahl = schreibe_benutzer("benutzer.csv", benutzer)
print("Geschrieben:", anzahl)
with open("benutzer.csv", encoding="utf-8") as datei:
    print(datei.read())
```

```python start
# Funktion schreibe_benutzer(pfad, benutzer)

benutzer = [{"name": "anna", "rolle": "admin"}, {"name": "ben", "rolle": "leser"}]
anzahl = schreibe_benutzer("benutzer.csv", benutzer)
print("Geschrieben:", anzahl)
with open("benutzer.csv", encoding="utf-8") as datei:
    print(datei.read())
```

```python start-sicher
benutzer = [{"name": "anna", "rolle": "admin"}, {"name": "ben", "rolle": "leser"}]
# Dein Code
```

```text tipp
Frische Datei bei jedem Aufruf heißt Modus `"w"`.
```

```text tipp
Jede Zeile braucht am Ende `\n`, sonst kleben die Benutzer aneinander.
```

```python check
zeilen = zeilen_von(ausgabe)
pruefe(zeilen == ["Geschrieben: 2", "name;rolle", "anna;admin", "ben;leser"], f"Die Ausgabe passt noch nicht: {zeilen}")
with open("probe.csv", "w", encoding="utf-8") as datei:
    datei.write("ALT\n")
anzahl_probe = schreibe_benutzer("probe.csv", [{"name": "cem", "rolle": "tester"}])
with open("probe.csv", encoding="utf-8") as datei:
    inhalt = datei.read()
pruefe(inhalt == "name;rolle\ncem;tester\n", f"schreibe_benutzer soll eine frische Datei schreiben. In probe.csv steht {inhalt!r}.")
pruefe(anzahl_probe == 1, "Zurückgegeben wird die Zahl der Benutzer, ohne die Kopfzeile.")
schreibe_benutzer("leer.csv", [])
with open("leer.csv", encoding="utf-8") as datei:
    pruefe(datei.read() == "name;rolle\n", "Ohne Benutzer soll nur die Kopfzeile in der Datei stehen.")
```

```python loesung
def schreibe_benutzer(pfad, benutzer):
    with open(pfad, "w", encoding="utf-8") as datei:
        datei.write("name;rolle\n")
        for b in benutzer:
            datei.write(f"{b['name']};{b['rolle']}\n")
    return len(benutzer)

benutzer = [{"name": "anna", "rolle": "admin"}, {"name": "ben", "rolle": "leser"}]
anzahl = schreibe_benutzer("benutzer.csv", benutzer)
print("Geschrieben:", anzahl)
with open("benutzer.csv", encoding="utf-8") as datei:
    print(datei.read())
```

```python falsch
def schreibe_benutzer(pfad, benutzer):
    with open(pfad, "a", encoding="utf-8") as datei:
        datei.write("name;rolle\n")
        for b in benutzer:
            datei.write(f"{b['name']};{b['rolle']}\n")
    return len(benutzer)

benutzer = [{"name": "anna", "rolle": "admin"}, {"name": "ben", "rolle": "leser"}]
anzahl = schreibe_benutzer("benutzer.csv", benutzer)
print("Geschrieben:", anzahl)
with open("benutzer.csv", encoding="utf-8") as datei:
    print(datei.read())
```

```python falsch
def schreibe_benutzer(pfad, benutzer):
    with open(pfad, "w", encoding="utf-8") as datei:
        datei.write("name;rolle\n")
        for b in benutzer:
            datei.write(f"{b['name']};{b['rolle']}")
    return len(benutzer)

benutzer = [{"name": "anna", "rolle": "admin"}, {"name": "ben", "rolle": "leser"}]
anzahl = schreibe_benutzer("benutzer.csv", benutzer)
print("Geschrieben:", anzahl)
with open("benutzer.csv", encoding="utf-8") as datei:
    print(datei.read())
```

```python falsch
def schreibe_benutzer(pfad, benutzer):
    zeilen = 0
    with open(pfad, "w", encoding="utf-8") as datei:
        datei.write("name;rolle\n")
        zeilen += 1
        for b in benutzer:
            datei.write(f"{b['name']};{b['rolle']}\n")
            zeilen += 1
    return zeilen

benutzer = [{"name": "anna", "rolle": "admin"}, {"name": "ben", "rolle": "leser"}]
anzahl = schreibe_benutzer("benutzer.csv", benutzer)
print("Geschrieben:", anzahl)
with open("benutzer.csv", encoding="utf-8") as datei:
    print(datei.read())
```

```python richtig
def schreibe_benutzer(pfad, benutzer):
    with open(pfad, "w", encoding="utf-8") as datei:
        print("name;rolle", file=datei)
        for b in benutzer:
            print(b["name"], b["rolle"], sep=";", file=datei)
    return len(benutzer)

benutzer = [{"name": "anna", "rolle": "admin"}, {"name": "ben", "rolle": "leser"}]
anzahl = schreibe_benutzer("benutzer.csv", benutzer)
print("Geschrieben:", anzahl)
with open("benutzer.csv", encoding="utf-8") as datei:
    print(datei.read())
```

```markdown merksatz
Beim Schreiben bist du für jedes Zeichen selbst verantwortlich, auch für die Zeilenumbrüche. `print(..., file=datei)` setzt sie für dich.
```

## Herausforderung: Zusammenfassung ohne Datenverlust {id=herausforderung-zusammenfassung typ=schreiben niveau=sicher}

Aus dem Log des Nachtlaufs soll eine Zusammenfassung entstehen. Fehlt das Log einmal, darf die Zusammenfassung vom letzten Mal nicht zerstört werden.

**Aufgabe:** Schreib `fasse_zusammen(quelle, ziel)`. Sie liest die Logdatei `quelle`, zählt die `ERROR`-Zeilen pro Dienst (drittes Wort der Zeile) und schreibt in `ziel`:

```text
Fehler gesamt: 3
login: 2
suche: 1
```

Die Dienste stehen in der Reihenfolge, in der sie zuerst im Log auftauchen. Die Funktion gibt die Zahl der Fehler zurück. Fehlt `quelle`, scheitert sie mit dem `FileNotFoundError` von `open`, und `ziel` bleibt unverändert. Ruf sie für `nachtlauf.log` und `zusammenfassung.txt` auf, gib `Fehler: <anzahl>` und danach den Inhalt von `zusammenfassung.txt` aus.

```python start
LOG = """08:00:04 ERROR login Timeout
08:00:09 WARN suche langsam
08:00:12 ERROR suche HTTP 500
08:00:19 ERROR login Timeout
"""
with open("nachtlauf.log", "w", encoding="utf-8") as datei:
    datei.write(LOG)

# Dein Code
```

```text tipp
Öffne `ziel` erst, wenn `quelle` vollständig gelesen ist: zwei `with`-Blöcke nacheinander, nicht ineinander.
```

```text tipp
Zähl die Dienste in einem Dictionary mit `.get(dienst, 0) + 1`, wie im Block „Schleifen und Auswertung“. Ein Dictionary behält die Reihenfolge, in der die Schlüssel dazukamen.
```

```python check
zeilen = zeilen_von(ausgabe)
pruefe(zeilen == ["Fehler: 3", "Fehler gesamt: 3", "login: 2", "suche: 1"], f"Die Ausgabe passt noch nicht: {zeilen}")
with open("probe.log", "w", encoding="utf-8") as datei:
    datei.write("1 ERROR a x\n2 ERROR b y\n3 INFO a z\n4 ERROR b w\n")
with open("probe.txt", "w", encoding="utf-8") as datei:
    datei.write("ALT\n")
pruefe(fasse_zusammen("probe.log", "probe.txt") == 3, "fasse_zusammen soll die Zahl der Fehler zurückgeben.")
with open("probe.txt", encoding="utf-8") as datei:
    inhalt = datei.read()
pruefe(inhalt == "Fehler gesamt: 3\na: 1\nb: 2\n", f"In probe.txt steht {inhalt!r}.")
try:
    fasse_zusammen("gibt-es-nicht.log", "probe.txt")
    meldung = "kein Fehler"
except FileNotFoundError:
    meldung = "FileNotFoundError"
pruefe(meldung == "FileNotFoundError", "Fehlt die Logdatei, soll der FileNotFoundError von open durchkommen.")
with open("probe.txt", encoding="utf-8") as datei:
    pruefe(datei.read() == inhalt, "Fehlt die Logdatei, muss die alte Zusammenfassung erhalten bleiben. Lies erst, dann öffne das Ziel.")
```

```python loesung
LOG = """08:00:04 ERROR login Timeout
08:00:09 WARN suche langsam
08:00:12 ERROR suche HTTP 500
08:00:19 ERROR login Timeout
"""
with open("nachtlauf.log", "w", encoding="utf-8") as datei:
    datei.write(LOG)

def fasse_zusammen(quelle, ziel):
    with open(quelle, encoding="utf-8") as datei:
        dienste = []
        for z in datei:
            if " ERROR " in z:
                dienste.append(z.split()[2])
    zaehler = {}
    for dienst in dienste:
        zaehler[dienst] = zaehler.get(dienst, 0) + 1
    with open(ziel, "w", encoding="utf-8") as datei:
        datei.write(f"Fehler gesamt: {len(dienste)}\n")
        for dienst, anzahl in zaehler.items():
            datei.write(f"{dienst}: {anzahl}\n")
    return len(dienste)

anzahl = fasse_zusammen("nachtlauf.log", "zusammenfassung.txt")
print("Fehler:", anzahl)
with open("zusammenfassung.txt", encoding="utf-8") as datei:
    print(datei.read())
```

```python falsch
LOG = """08:00:04 ERROR login Timeout
08:00:09 WARN suche langsam
08:00:12 ERROR suche HTTP 500
08:00:19 ERROR login Timeout
"""
with open("nachtlauf.log", "w", encoding="utf-8") as datei:
    datei.write(LOG)

def zaehle(dienste):
    zaehler = {}
    for dienst in dienste:
        zaehler[dienst] = zaehler.get(dienst, 0) + 1
    return zaehler

def fasse_zusammen(quelle, ziel):
    with open(ziel, "w", encoding="utf-8") as aus:
        with open(quelle, encoding="utf-8") as datei:
            dienste = []
            for z in datei:
                if " ERROR " in z:
                    dienste.append(z.split()[2])
        aus.write(f"Fehler gesamt: {len(dienste)}\n")
        for dienst, anzahl in zaehle(dienste).items():
            aus.write(f"{dienst}: {anzahl}\n")
    return len(dienste)

anzahl = fasse_zusammen("nachtlauf.log", "zusammenfassung.txt")
print("Fehler:", anzahl)
with open("zusammenfassung.txt", encoding="utf-8") as datei:
    print(datei.read())
```

```python falsch
LOG = """08:00:04 ERROR login Timeout
08:00:09 WARN suche langsam
08:00:12 ERROR suche HTTP 500
08:00:19 ERROR login Timeout
"""
with open("nachtlauf.log", "w", encoding="utf-8") as datei:
    datei.write(LOG)

def zaehle(dienste):
    zaehler = {}
    for dienst in dienste:
        zaehler[dienst] = zaehler.get(dienst, 0) + 1
    return zaehler

def fasse_zusammen(quelle, ziel):
    try:
        with open(quelle, encoding="utf-8") as datei:
            dienste = []
            for z in datei:
                if " ERROR " in z:
                    dienste.append(z.split()[2])
    except FileNotFoundError:
        dienste = []
    with open(ziel, "w", encoding="utf-8") as datei:
        datei.write(f"Fehler gesamt: {len(dienste)}\n")
        for dienst, anzahl in zaehle(dienste).items():
            datei.write(f"{dienst}: {anzahl}\n")
    return len(dienste)

anzahl = fasse_zusammen("nachtlauf.log", "zusammenfassung.txt")
print("Fehler:", anzahl)
with open("zusammenfassung.txt", encoding="utf-8") as datei:
    print(datei.read())
```

```python falsch
LOG = """08:00:04 ERROR login Timeout
08:00:09 WARN suche langsam
08:00:12 ERROR suche HTTP 500
08:00:19 ERROR login Timeout
"""
with open("nachtlauf.log", "w", encoding="utf-8") as datei:
    datei.write(LOG)

def zaehle(dienste):
    zaehler = {}
    for dienst in dienste:
        zaehler[dienst] = zaehler.get(dienst, 0) + 1
    return zaehler

def fasse_zusammen(quelle, ziel):
    with open(quelle, encoding="utf-8") as datei:
        dienste = []
        for z in datei:
            dienste.append(z.split()[2])
    with open(ziel, "w", encoding="utf-8") as datei:
        datei.write(f"Fehler gesamt: {len(dienste)}\n")
        for dienst, anzahl in zaehle(dienste).items():
            datei.write(f"{dienst}: {anzahl}\n")
    return len(dienste)

anzahl = fasse_zusammen("nachtlauf.log", "zusammenfassung.txt")
print("Fehler:", anzahl)
with open("zusammenfassung.txt", encoding="utf-8") as datei:
    print(datei.read())
```

```python richtig
LOG = """08:00:04 ERROR login Timeout
08:00:09 WARN suche langsam
08:00:12 ERROR suche HTTP 500
08:00:19 ERROR login Timeout
"""
with open("nachtlauf.log", "w", encoding="utf-8") as datei:
    datei.write(LOG)

def fasse_zusammen(quelle, ziel):
    zaehler = {}
    gesamt = 0
    with open(quelle, encoding="utf-8") as datei:
        for zeile in datei:
            teile = zeile.split()
            if len(teile) > 2 and teile[1] == "ERROR":
                zaehler[teile[2]] = zaehler.get(teile[2], 0) + 1
                gesamt += 1
    with open(ziel, "w", encoding="utf-8") as datei:
        print("Fehler gesamt:", gesamt, file=datei)
        for dienst, anzahl in zaehler.items():
            print(f"{dienst}: {anzahl}", file=datei)
    return gesamt

anzahl = fasse_zusammen("nachtlauf.log", "zusammenfassung.txt")
print("Fehler:", anzahl)
with open("zusammenfassung.txt", encoding="utf-8") as datei:
    print(datei.read())
```

```markdown merksatz
Erst lesen und rechnen, dann zum Schreiben öffnen. So zerstört ein Fehler beim Lesen nie die Datei, die schon da war.
```

## Wofür in Robot Framework? {id=wofuer-in-robot-framework typ=robot}

Auch zum Schreiben hat die Library `OperatingSystem` Keywords. `${OUTPUT DIR}` ist der Ordner, in dem auch Log und Report landen. Was dort liegt, sammelt die Pipeline meist gleich mit ein:

```robot
*** Settings ***
Library    OperatingSystem

*** Test Cases ***
Testdaten anlegen
    Create File       ${OUTPUT DIR}/benutzer.csv    name;rolle\n    encoding=UTF-8
    Append To File    ${OUTPUT DIR}/benutzer.csv    anna;admin\n    encoding=UTF-8
    File Should Exist    ${OUTPUT DIR}/benutzer.csv
```

`Create File` entspricht dem Modus `"w"`, `Append To File` dem Modus `"a"`. Robot Framework übersetzt `\n` in den Argumenten in einen Zeilenumbruch. Größere Dateien wie eine Zusammenfassung schreibst du besser mit einer Python-Funktion, die du als Keyword aufrufst.

## Wiederholung {typ=karten}

```python karte
with open("k1.txt", "w", encoding="utf-8") as datei:
    datei.write("a\nb\n")
with open("k1.txt", encoding="utf-8") as datei:
    print(len(datei.readlines()))
```

```python karte
with open("k2.txt", "w", encoding="utf-8") as datei:
    print("x", "y", sep=";", file=datei)
with open("k2.txt", encoding="utf-8") as datei:
    print(datei.read().strip())
```

```python karte
with open("k3.txt", "w", encoding="utf-8") as datei:
    datei.write("1\n")
with open("k3.txt", "a", encoding="utf-8") as datei:
    datei.write("2\n")
with open("k3.txt", encoding="utf-8") as datei:
    print(datei.read().split())
```

## Einstufung: Schreiben und Anhängen {id=einstufung-schreiben-anhaengen typ=vorhersage zweck=einstufung}

Was gibt der Code aus?

```python code
with open("e.txt", "w", encoding="utf-8") as datei:
    datei.write("a\n")
    datei.write("b")
with open("e.txt", "a", encoding="utf-8") as datei:
    datei.write("c\n")
with open("e.txt", encoding="utf-8") as datei:
    print(datei.read().splitlines())
```

```text denkfehler
['a', 'b', 'c']
---
Nach `b` steht kein Zeilenumbruch. `"a"` schreibt `c` direkt dahinter.
```

```text denkfehler
['c']
---
`"a"` hängt an und löscht nichts. Nur `"w"` fängt neu an.
```

## Einstufung: Frische Datei {id=einstufung-frische-datei typ=luecke zweck=einstufung}

**Aufgabe:** Die Statusdatei soll bei jedem Lauf neu geschrieben werden, alter Inhalt verschwindet. Ersetze die Lücke durch den passenden Modus.

```python start
with open("status.txt", ___, encoding="utf-8") as datei:
    datei.write("grün\n")

with open("status.txt", encoding="utf-8") as datei:
    print(datei.read())
```

```python check
with open("status.txt", "w", encoding="utf-8") as datei:
    datei.write("rot\n")
nochmal()
with open("status.txt", encoding="utf-8") as datei:
    inhalt = datei.read()
pruefe(inhalt == "grün\n", f"In status.txt soll nur noch grün stehen, nicht {inhalt!r}.")
```

```python loesung
with open("status.txt", "w", encoding="utf-8") as datei:
    datei.write("grün\n")

with open("status.txt", encoding="utf-8") as datei:
    print(datei.read())
```

```python falsch
with open("status.txt", "a", encoding="utf-8") as datei:
    datei.write("grün\n")

with open("status.txt", encoding="utf-8") as datei:
    print(datei.read())
```

```python falsch
with open("status.txt", "r", encoding="utf-8") as datei:
    datei.write("grün\n")

with open("status.txt", encoding="utf-8") as datei:
    print(datei.read())
```
