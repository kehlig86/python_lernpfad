---
id: s1-b01-l05
titel: "Mini-Projekt: Konfig-Skript lesen und erweitern"
art: projekt
stufe: 1
block: 1
block_titel: Wie Python tickt
nummer: 5
dauer_min: 30
version: 1
fuehrt_ein: []
braucht: [print, strings, kommentare, variablen, zahlen, rechnen, bool, type, typumwandlung, objekte, methoden, f-strings]
ziele:
  - Ein fremdes Skript lesen und seine Ausgabe vorhersagen
  - Einen Fehler in fremdem Code finden, auch wenn er nicht dort steht, wo Python abbricht
  - Ein bestehendes Skript erweitern, ohne es kaputtzumachen
---

## Ein fremdes Skript übernehmen {id=fremdes-skript-uebernehmen typ=info niveau=einstieg}

Ein Kollege hat ein kleines Skript für den nächtlichen Testlauf geschrieben. Er ist im Urlaub, ab heute kümmerst du dich darum. So gehst du an fremden Code heran:

1. **Abschnitte erkennen.** Kommentare und Leerzeilen zeigen, was zusammengehört.
2. **Werte verfolgen.** Wo entsteht eine Variable, wo wird sie benutzt, welchen Typ hat sie?
3. **Erst verstehen, dann ändern.** Sag vorher, was passieren wird, und prüfe es dann.

Alles in diesem Skript kennst du aus diesem Block. Neu ist nur, dass es länger ist.

## Das Skript lesen {id=das-skript-lesen typ=info}

Das Skript hat vier Abschnitte: Konfiguration, Aufbereiten, Ableiten, Bericht.

```python
# Konfiguration: Werte als Text, wie aus der Datei
umgebung_text = "  int "
port_text = "8443"
timeout_text = "2.5"
versuche_text = "3"
gesamt_text = "40"
bestanden_text = "37"

# Aufbereiten: Leerzeichen weg, in Zahlen umwandeln
umgebung = umgebung_text.strip().lower()
port = int(port_text)
timeout_s = float(timeout_text)
versuche = int(versuche_text)
gesamt = int(gesamt_text)
bestanden = int(bestanden_text)

# Ableiten: was der Bericht braucht
host = f"{umgebung}.example.com"
url = f"https://{host}:{port}"
max_wartezeit = timeout_s * versuche
quote = bestanden / gesamt * 100

# Bericht
print(f"Umgebung: {umgebung.upper()}")
print(f"Adresse: {url}")
print(f"Wartezeit: bis {max_wartezeit} s")
print(f"Ergebnis: {bestanden}/{gesamt} bestanden ({quote:.1f} %)")
```

Die Konfiguration kommt als Text an. Darum wandelt der zweite Abschnitt alles in die passenden Typen um, bevor gerechnet wird.

```markdown hintergrund
Die Endung `_text` an den Variablennamen ist eine Abmachung im Team: Hier steht noch der rohe Text aus der Datei. So sieht man sofort, ob man mit einem Wert schon rechnen kann. Python selbst ist das egal, es hilft nur den Menschen, die den Code lesen.
```

## Was gibt das Skript aus? {id=was-gibt-das-skript-aus typ=vorhersage}

Sag die vier Zeilen des Berichts voraus. Geh dafür jede Variable vom Anfang bis zum Bericht durch.

```python code
# Konfiguration: Werte als Text, wie aus der Datei
umgebung_text = "  int "
port_text = "8443"
timeout_text = "2.5"
versuche_text = "3"
gesamt_text = "40"
bestanden_text = "37"

# Aufbereiten: Leerzeichen weg, in Zahlen umwandeln
umgebung = umgebung_text.strip().lower()
port = int(port_text)
timeout_s = float(timeout_text)
versuche = int(versuche_text)
gesamt = int(gesamt_text)
bestanden = int(bestanden_text)

# Ableiten: was der Bericht braucht
host = f"{umgebung}.example.com"
url = f"https://{host}:{port}"
max_wartezeit = timeout_s * versuche
quote = bestanden / gesamt * 100

# Bericht
print(f"Umgebung: {umgebung.upper()}")
print(f"Adresse: {url}")
print(f"Wartezeit: bis {max_wartezeit} s")
print(f"Ergebnis: {bestanden}/{gesamt} bestanden ({quote:.1f} %)")
```

```text denkfehler
Umgebung: int
Adresse: https://int.example.com:8443
Wartezeit: bis 7.5 s
Ergebnis: 37/40 bestanden (92.5 %)
---
Im Bericht steht `umgebung.upper()`, das macht `INT` daraus. `umgebung` selbst bleibt klein, so braucht sie die Adresse.
```

```text denkfehler
Umgebung: INT
Adresse: https://  int .example.com:8443
Wartezeit: bis 7.5 s
Ergebnis: 37/40 bestanden (92.5 %)
---
Beim Aufbereiten entfernt `.strip()` die Leerzeichen am Rand, bevor die Adresse entsteht.
```

```markdown erklaerung
`umgebung` ist nach dem Aufbereiten `int`, der Bericht zeigt sie groß. `2.5 * 3` ergibt `7.5`, `37 / 40 * 100` ergibt `92.5`, mit `:.1f` eine Nachkommastelle.
```

## Werte verfolgen {id=werte-verfolgen typ=vorhersage niveau=einstieg}

Ein Ausschnitt aus dem Skript, einmal ohne und einmal mit Umwandlung. Was gibt er aus?

```python code
versuche_text = "3"
timeout_text = "2.5"
print(versuche_text * 2)
versuche = int(versuche_text)
print(versuche * 2)
print(float(timeout_text) * versuche)
```

```text denkfehler
6
6
7.5
---
`versuche_text` ist noch Text. Text mal 2 wiederholt ihn: `33`.
```

```markdown erklaerung
Erst nach `int()` ist `versuche` eine Zahl, dann rechnet `* 2` wirklich. `float("2.5") * 3` ergibt `7.5`.
```

## Fehler finden: Der Abbruch liegt woanders {id=fehler-finden-abbruch typ=bug}

Der Kollege hat vor dem Urlaub noch „aufgeräumt“. Seitdem bricht das Skript mit einem `TypeError` ab.

**Aufgabe:** Python meldet die Zeile, in der es abbricht. Der Fehler entsteht aber weiter oben. Verfolge die Variable aus der Meldung zurück und repariere das Skript.

```python start
# Konfiguration: Werte als Text, wie aus der Datei
umgebung_text = "  int "
port_text = "8443"
timeout_text = "2.5"
versuche_text = "3"
gesamt_text = "40"
bestanden_text = "37"

# Aufbereiten: Leerzeichen weg, in Zahlen umwandeln
umgebung = umgebung_text.strip().lower()
port = int(port_text)
timeout_s = float(timeout_text)
versuche = versuche_text.strip()
gesamt = int(gesamt_text)
bestanden = int(bestanden_text)

# Ableiten: was der Bericht braucht
host = f"{umgebung}.example.com"
url = f"https://{host}:{port}"
max_wartezeit = timeout_s * versuche
quote = bestanden / gesamt * 100

# Bericht
print(f"Umgebung: {umgebung.upper()}")
print(f"Adresse: {url}")
print(f"Wartezeit: bis {max_wartezeit} s")
print(f"Ergebnis: {bestanden}/{gesamt} bestanden ({quote:.1f} %)")
```

```text tipp
Python bricht bei `max_wartezeit = timeout_s * versuche` ab. Welchen Typ hat `versuche` dort?
```

```text tipp
Beim Aufbereiten wird `versuche` nur von Leerzeichen befreit, aber nicht in eine Zahl umgewandelt: `versuche = int(versuche_text)`.
```

```python check
zeilen = ausgabe.splitlines()
for soll in ["Umgebung: INT", "Adresse: https://int.example.com:8443", "Wartezeit: bis 7.5 s", "Ergebnis: 37/40 bestanden (92.5 %)"]:
    pruefe(soll in zeilen, f"Die Zeile {soll} fehlt noch.")
fall = nochmal(versuche_text="4", timeout_text="1.5")
pruefe("Wartezeit: bis 6.0 s" in fall.ausgabe.splitlines(), "Mit versuche_text = \"4\" und timeout_text = \"1.5\" soll die Wartezeit 6.0 s sein. Die Wartezeit muss weiter aus timeout_s und versuche gerechnet werden.")
pruefe(isinstance(versuche, int), "Das Skript läuft, aber versuche ist weiter Text: Du hast an der Abbruchstelle umgewandelt. Repariere die Stelle, an der versuche entsteht, beim Aufbereiten. Dann ist versuche überall eine Zahl.")
```

```python loesung
# Konfiguration: Werte als Text, wie aus der Datei
umgebung_text = "  int "
port_text = "8443"
timeout_text = "2.5"
versuche_text = "3"
gesamt_text = "40"
bestanden_text = "37"

# Aufbereiten: Leerzeichen weg, in Zahlen umwandeln
umgebung = umgebung_text.strip().lower()
port = int(port_text)
timeout_s = float(timeout_text)
versuche = int(versuche_text)
gesamt = int(gesamt_text)
bestanden = int(bestanden_text)

# Ableiten: was der Bericht braucht
host = f"{umgebung}.example.com"
url = f"https://{host}:{port}"
max_wartezeit = timeout_s * versuche
quote = bestanden / gesamt * 100

# Bericht
print(f"Umgebung: {umgebung.upper()}")
print(f"Adresse: {url}")
print(f"Wartezeit: bis {max_wartezeit} s")
print(f"Ergebnis: {bestanden}/{gesamt} bestanden ({quote:.1f} %)")
```

```python falsch
# Konfiguration: Werte als Text, wie aus der Datei
umgebung_text = "  int "
port_text = "8443"
timeout_text = "2.5"
versuche_text = "3"
gesamt_text = "40"
bestanden_text = "37"

# Aufbereiten: Leerzeichen weg, in Zahlen umwandeln
umgebung = umgebung_text.strip().lower()
port = int(port_text)
timeout_s = float(timeout_text)
versuche = versuche_text.strip()
gesamt = int(gesamt_text)
bestanden = int(bestanden_text)

# Ableiten: was der Bericht braucht
host = f"{umgebung}.example.com"
url = f"https://{host}:{port}"
max_wartezeit = timeout_s * 3
quote = bestanden / gesamt * 100

# Bericht
print(f"Umgebung: {umgebung.upper()}")
print(f"Adresse: {url}")
print(f"Wartezeit: bis {max_wartezeit} s")
print(f"Ergebnis: {bestanden}/{gesamt} bestanden ({quote:.1f} %)")
```

```python falsch
# Konfiguration: Werte als Text, wie aus der Datei
umgebung_text = "  int "
port_text = "8443"
timeout_text = "2.5"
versuche_text = "3"
gesamt_text = "40"
bestanden_text = "37"

# Aufbereiten: Leerzeichen weg, in Zahlen umwandeln
umgebung = umgebung_text.strip().lower()
port = int(port_text)
timeout_s = float(timeout_text)
versuche = versuche_text.strip()
gesamt = int(gesamt_text)
bestanden = int(bestanden_text)

# Ableiten: was der Bericht braucht
host = f"{umgebung}.example.com"
url = f"https://{host}:{port}"
quote = bestanden / gesamt * 100

# Bericht
print(f"Umgebung: {umgebung.upper()}")
print(f"Adresse: {url}")
print("Wartezeit: bis 7.5 s")
print(f"Ergebnis: {bestanden}/{gesamt} bestanden ({quote:.1f} %)")
```

```python falsch
# Konfiguration: Werte als Text, wie aus der Datei
umgebung_text = "  int "
port_text = "8443"
timeout_text = "2.5"
versuche_text = "3"
gesamt_text = "40"
bestanden_text = "37"

# Aufbereiten: Leerzeichen weg, in Zahlen umwandeln
umgebung = umgebung_text.strip().lower()
port = int(port_text)
timeout_s = float(timeout_text)
versuche = versuche_text.strip()
gesamt = int(gesamt_text)
bestanden = int(bestanden_text)

# Ableiten: was der Bericht braucht
host = f"{umgebung}.example.com"
url = f"https://{host}:{port}"
max_wartezeit = timeout_s * int(versuche)
quote = bestanden / gesamt * 100

# Bericht
print(f"Umgebung: {umgebung.upper()}")
print(f"Adresse: {url}")
print(f"Wartezeit: bis {max_wartezeit} s")
print(f"Ergebnis: {bestanden}/{gesamt} bestanden ({quote:.1f} %)")
```

```python richtig
# Konfiguration: Werte als Text, wie aus der Datei
umgebung_text = "  int "
port_text = "8443"
timeout_text = "2.5"
versuche_text = "3"
gesamt_text = "40"
bestanden_text = "37"

# Aufbereiten: Leerzeichen weg, in Zahlen umwandeln
umgebung = umgebung_text.strip().lower()
port = int(port_text)
timeout_s = float(timeout_text)
versuche = int(versuche_text.strip())
gesamt = int(gesamt_text)
bestanden = int(bestanden_text)

# Ableiten: was der Bericht braucht
host = f"{umgebung}.example.com"
url = f"https://{host}:{port}"
max_wartezeit = timeout_s * versuche
quote = bestanden / gesamt * 100

# Bericht
print(f"Umgebung: {umgebung.upper()}")
print(f"Adresse: {url}")
print(f"Wartezeit: bis {max_wartezeit} s")
print(f"Ergebnis: {bestanden}/{gesamt} bestanden ({quote:.1f} %)")
```

```markdown merksatz
Python meldet, wo es nicht weitergeht, nicht, wo der Fehler entstanden ist. Verfolge die Variable aus der Meldung zurück bis zu der Stelle, an der sie ihren Wert bekommt.
```

## Umgebung wechseln {id=umgebung-wechseln typ=aendern}

Heute Nacht soll der Testlauf gegen QA laufen, auf Port 9443.

**Aufgabe:** Ändere nur die Konfiguration oben. Der Bericht zeigt dann `Umgebung: QA` und `Adresse: https://qa.example.com:9443`.

```python start
# Konfiguration: Werte als Text, wie aus der Datei
umgebung_text = "  int "
port_text = "8443"
timeout_text = "2.5"
versuche_text = "3"
gesamt_text = "40"
bestanden_text = "37"

# Aufbereiten: Leerzeichen weg, in Zahlen umwandeln
umgebung = umgebung_text.strip().lower()
port = int(port_text)
timeout_s = float(timeout_text)
versuche = int(versuche_text)
gesamt = int(gesamt_text)
bestanden = int(bestanden_text)

# Ableiten: was der Bericht braucht
host = f"{umgebung}.example.com"
url = f"https://{host}:{port}"
max_wartezeit = timeout_s * versuche
quote = bestanden / gesamt * 100

# Bericht
print(f"Umgebung: {umgebung.upper()}")
print(f"Adresse: {url}")
print(f"Wartezeit: bis {max_wartezeit} s")
print(f"Ergebnis: {bestanden}/{gesamt} bestanden ({quote:.1f} %)")
```

```text tipp
Die Werte stehen ganz oben im Abschnitt Konfiguration. Der Rest rechnet mit.
```

```python check
zeilen = ausgabe.splitlines()
pruefe("Umgebung: QA" in zeilen, "Die Zeile Umgebung: QA fehlt noch.")
pruefe("Adresse: https://qa.example.com:9443" in zeilen, "Die Zeile Adresse: https://qa.example.com:9443 fehlt noch.")
pruefe(umgebung_text.strip().lower() == "qa" and int(port_text) == 9443, "Ändere die Werte oben in der Konfiguration, nicht im Bericht.")
```

```python loesung
# Konfiguration: Werte als Text, wie aus der Datei
umgebung_text = "  qa "
port_text = "9443"
timeout_text = "2.5"
versuche_text = "3"
gesamt_text = "40"
bestanden_text = "37"

# Aufbereiten: Leerzeichen weg, in Zahlen umwandeln
umgebung = umgebung_text.strip().lower()
port = int(port_text)
timeout_s = float(timeout_text)
versuche = int(versuche_text)
gesamt = int(gesamt_text)
bestanden = int(bestanden_text)

# Ableiten: was der Bericht braucht
host = f"{umgebung}.example.com"
url = f"https://{host}:{port}"
max_wartezeit = timeout_s * versuche
quote = bestanden / gesamt * 100

# Bericht
print(f"Umgebung: {umgebung.upper()}")
print(f"Adresse: {url}")
print(f"Wartezeit: bis {max_wartezeit} s")
print(f"Ergebnis: {bestanden}/{gesamt} bestanden ({quote:.1f} %)")
```

```python falsch
# Konfiguration: Werte als Text, wie aus der Datei
umgebung_text = "  int "
port_text = "8443"
timeout_text = "2.5"
versuche_text = "3"
gesamt_text = "40"
bestanden_text = "37"

# Aufbereiten: Leerzeichen weg, in Zahlen umwandeln
umgebung = umgebung_text.strip().lower()
port = int(port_text)
timeout_s = float(timeout_text)
versuche = int(versuche_text)
gesamt = int(gesamt_text)
bestanden = int(bestanden_text)

# Ableiten: was der Bericht braucht
host = f"{umgebung}.example.com"
url = f"https://{host}:{port}"
max_wartezeit = timeout_s * versuche
quote = bestanden / gesamt * 100

# Bericht
print("Umgebung: QA")
print("Adresse: https://qa.example.com:9443")
print(f"Wartezeit: bis {max_wartezeit} s")
print(f"Ergebnis: {bestanden}/{gesamt} bestanden ({quote:.1f} %)")
```

```python falsch
# Konfiguration: Werte als Text, wie aus der Datei
umgebung_text = "QA"
port_text = "8443"
timeout_text = "2.5"
versuche_text = "3"
gesamt_text = "40"
bestanden_text = "37"

# Aufbereiten: Leerzeichen weg, in Zahlen umwandeln
umgebung = umgebung_text.strip().lower()
port = int(port_text)
timeout_s = float(timeout_text)
versuche = int(versuche_text)
gesamt = int(gesamt_text)
bestanden = int(bestanden_text)

# Ableiten: was der Bericht braucht
host = f"{umgebung}.example.com"
url = f"https://{host}:{port}"
max_wartezeit = timeout_s * versuche
quote = bestanden / gesamt * 100

# Bericht
print(f"Umgebung: {umgebung.upper()}")
print(f"Adresse: {url}")
print(f"Wartezeit: bis {max_wartezeit} s")
print(f"Ergebnis: {bestanden}/{gesamt} bestanden ({quote:.1f} %)")
```

```python richtig
# Konfiguration: Werte als Text, wie aus der Datei
umgebung_text = "qa"
port_text = "9443"
timeout_text = "2.5"
versuche_text = "3"
gesamt_text = "40"
bestanden_text = "37"

# Aufbereiten: Leerzeichen weg, in Zahlen umwandeln
umgebung = umgebung_text.strip().lower()
port = int(port_text)
timeout_s = float(timeout_text)
versuche = int(versuche_text)
gesamt = int(gesamt_text)
bestanden = int(bestanden_text)

# Ableiten: was der Bericht braucht
host = f"{umgebung}.example.com"
url = f"https://{host}:{port}"
max_wartezeit = timeout_s * versuche
quote = bestanden / gesamt * 100

# Bericht
print(f"Umgebung: {umgebung.upper()}")
print(f"Adresse: {url}")
print(f"Wartezeit: bis {max_wartezeit} s")
print(f"Ergebnis: {bestanden}/{gesamt} bestanden ({quote:.1f} %)")
```

```markdown merksatz
In einem gut gebauten Skript stehen Werte an genau einer Stelle. Ändern heißt: dort ändern, nicht im Bericht nachbessern.
```

## Bericht erweitern {id=bericht-erweitern typ=schreiben}

Im Team wurde gefragt, wie viele Tests fehlgeschlagen sind.

**Aufgabe:** Erweitere das Skript. Der Bericht soll danach so aussehen:

```text
Umgebung: INT
Adresse: https://int.example.com:8443
Wartezeit: bis 7.5 s
Ergebnis: 37/40 bestanden (92.5 %)
Fehlgeschlagen: 3
```

```python start-einstieg
# Konfiguration: Werte als Text, wie aus der Datei
umgebung_text = "  int "
port_text = "8443"
timeout_text = "2.5"
versuche_text = "3"
gesamt_text = "40"
bestanden_text = "37"

# Aufbereiten: Leerzeichen weg, in Zahlen umwandeln
umgebung = umgebung_text.strip().lower()
port = int(port_text)
timeout_s = float(timeout_text)
versuche = int(versuche_text)
gesamt = int(gesamt_text)
bestanden = int(bestanden_text)

# Ableiten: was der Bericht braucht
host = f"{umgebung}.example.com"
url = f"https://{host}:{port}"
max_wartezeit = timeout_s * versuche
quote = bestanden / gesamt * 100
fehlgeschlagen = gesamt - ___

# Bericht
print(f"Umgebung: {umgebung.upper()}")
print(f"Adresse: {url}")
print(f"Wartezeit: bis {max_wartezeit} s")
print(f"Ergebnis: {bestanden}/{gesamt} bestanden ({quote:.1f} %)")
print(f"Fehlgeschlagen: {___}")
```

```python start
# Konfiguration: Werte als Text, wie aus der Datei
umgebung_text = "  int "
port_text = "8443"
timeout_text = "2.5"
versuche_text = "3"
gesamt_text = "40"
bestanden_text = "37"

# Aufbereiten: Leerzeichen weg, in Zahlen umwandeln
umgebung = umgebung_text.strip().lower()
port = int(port_text)
timeout_s = float(timeout_text)
versuche = int(versuche_text)
gesamt = int(gesamt_text)
bestanden = int(bestanden_text)

# Ableiten: was der Bericht braucht
host = f"{umgebung}.example.com"
url = f"https://{host}:{port}"
max_wartezeit = timeout_s * versuche
quote = bestanden / gesamt * 100

# Bericht
print(f"Umgebung: {umgebung.upper()}")
print(f"Adresse: {url}")
print(f"Wartezeit: bis {max_wartezeit} s")
print(f"Ergebnis: {bestanden}/{gesamt} bestanden ({quote:.1f} %)")

# Ergänze: Fehlgeschlagen: 3
```

```python start-sicher
# Konfiguration: Werte als Text, wie aus der Datei
umgebung_text = "  int "
port_text = "8443"
timeout_text = "2.5"
versuche_text = "3"
gesamt_text = "40"
bestanden_text = "37"

# Aufbereiten: Leerzeichen weg, in Zahlen umwandeln
umgebung = umgebung_text.strip().lower()
port = int(port_text)
timeout_s = float(timeout_text)
versuche = int(versuche_text)
gesamt = int(gesamt_text)
bestanden = int(bestanden_text)

# Ableiten: was der Bericht braucht
host = f"{umgebung}.example.com"
url = f"https://{host}:{port}"
max_wartezeit = timeout_s * versuche
quote = bestanden / gesamt * 100

# Bericht: alle fünf Zeilen ausgeben, siehe Aufgabe
```

```text tipp
Fehlgeschlagen ist, was nicht bestanden ist: `gesamt - bestanden`. Rechne mit den aufbereiteten Zahlen, nicht mit den `_text`-Variablen.
```

```text tipp
Leg das Ergebnis im Abschnitt Ableiten ab und gib es im Bericht aus: `print(f"Fehlgeschlagen: {fehlgeschlagen}")`.
```

```python check
zeilen = [z.strip() for z in ausgabe.splitlines()]
for soll in ["Umgebung: INT", "Adresse: https://int.example.com:8443", "Wartezeit: bis 7.5 s", "Ergebnis: 37/40 bestanden (92.5 %)", "Fehlgeschlagen: 3"]:
    pruefe(soll in zeilen, f"Die Zeile {soll} fehlt noch oder ist anders geschrieben.")
fall = nochmal(gesamt_text="50", bestanden_text="30")
pruefe("Fehlgeschlagen: 20" in fall.ausgabe.splitlines(), "Mit 30 von 50 soll Fehlgeschlagen: 20 erscheinen. Rechne mit gesamt und bestanden.")
```

```python loesung
# Konfiguration: Werte als Text, wie aus der Datei
umgebung_text = "  int "
port_text = "8443"
timeout_text = "2.5"
versuche_text = "3"
gesamt_text = "40"
bestanden_text = "37"

# Aufbereiten: Leerzeichen weg, in Zahlen umwandeln
umgebung = umgebung_text.strip().lower()
port = int(port_text)
timeout_s = float(timeout_text)
versuche = int(versuche_text)
gesamt = int(gesamt_text)
bestanden = int(bestanden_text)

# Ableiten: was der Bericht braucht
host = f"{umgebung}.example.com"
url = f"https://{host}:{port}"
max_wartezeit = timeout_s * versuche
quote = bestanden / gesamt * 100
fehlgeschlagen = gesamt - bestanden

# Bericht
print(f"Umgebung: {umgebung.upper()}")
print(f"Adresse: {url}")
print(f"Wartezeit: bis {max_wartezeit} s")
print(f"Ergebnis: {bestanden}/{gesamt} bestanden ({quote:.1f} %)")
print(f"Fehlgeschlagen: {fehlgeschlagen}")
```

```python falsch
# Konfiguration: Werte als Text, wie aus der Datei
umgebung_text = "  int "
port_text = "8443"
timeout_text = "2.5"
versuche_text = "3"
gesamt_text = "40"
bestanden_text = "37"

# Aufbereiten: Leerzeichen weg, in Zahlen umwandeln
umgebung = umgebung_text.strip().lower()
port = int(port_text)
timeout_s = float(timeout_text)
versuche = int(versuche_text)
gesamt = int(gesamt_text)
bestanden = int(bestanden_text)

# Ableiten: was der Bericht braucht
host = f"{umgebung}.example.com"
url = f"https://{host}:{port}"
max_wartezeit = timeout_s * versuche
quote = bestanden / gesamt * 100

# Bericht
print(f"Umgebung: {umgebung.upper()}")
print(f"Adresse: {url}")
print(f"Wartezeit: bis {max_wartezeit} s")
print(f"Ergebnis: {bestanden}/{gesamt} bestanden ({quote:.1f} %)")

print("Fehlgeschlagen: 3")
```

```python falsch
# Konfiguration: Werte als Text, wie aus der Datei
umgebung_text = "  int "
port_text = "8443"
timeout_text = "2.5"
versuche_text = "3"
gesamt_text = "40"
bestanden_text = "37"

# Aufbereiten: Leerzeichen weg, in Zahlen umwandeln
umgebung = umgebung_text.strip().lower()
port = int(port_text)
timeout_s = float(timeout_text)
versuche = int(versuche_text)
gesamt = int(gesamt_text)
bestanden = int(bestanden_text)

# Ableiten: was der Bericht braucht
host = f"{umgebung}.example.com"
url = f"https://{host}:{port}"
max_wartezeit = timeout_s * versuche
quote = bestanden / gesamt * 100

# Bericht
print(f"Umgebung: {umgebung.upper()}")
print(f"Adresse: {url}")
print(f"Wartezeit: bis {max_wartezeit} s")
print(f"Ergebnis: {bestanden}/{gesamt} bestanden ({quote:.1f} %)")
print(f"Fehlgeschlagen: {gesamt_text - bestanden_text}")
```

```python falsch
# Konfiguration: Werte als Text, wie aus der Datei
umgebung_text = "  int "
port_text = "8443"
timeout_text = "2.5"
versuche_text = "3"
gesamt_text = "40"
bestanden_text = "37"

# Aufbereiten: Leerzeichen weg, in Zahlen umwandeln
umgebung = umgebung_text.strip().lower()
port = int(port_text)
timeout_s = float(timeout_text)
versuche = int(versuche_text)
gesamt = int(gesamt_text)
bestanden = int(bestanden_text)

# Ableiten: was der Bericht braucht
host = f"{umgebung}.example.com"
url = f"https://{host}:{port}"
max_wartezeit = timeout_s * versuche
quote = bestanden / gesamt * 100
fehlgeschlagen = 40 - bestanden

# Bericht
print(f"Umgebung: {umgebung.upper()}")
print(f"Adresse: {url}")
print(f"Wartezeit: bis {max_wartezeit} s")
print(f"Ergebnis: {bestanden}/{gesamt} bestanden ({quote:.1f} %)")
print(f"Fehlgeschlagen: {fehlgeschlagen}")
```

```python richtig
# Konfiguration: Werte als Text, wie aus der Datei
umgebung_text = "  int "
port_text = "8443"
timeout_text = "2.5"
versuche_text = "3"
gesamt_text = "40"
bestanden_text = "37"

# Aufbereiten: Leerzeichen weg, in Zahlen umwandeln
umgebung = umgebung_text.strip().lower()
port = int(port_text)
timeout_s = float(timeout_text)
versuche = int(versuche_text)
gesamt = int(gesamt_text)
bestanden = int(bestanden_text)

# Ableiten: was der Bericht braucht
host = f"{umgebung}.example.com"
url = f"https://{host}:{port}"
max_wartezeit = timeout_s * versuche
quote = bestanden / gesamt * 100

# Bericht
print(f"Umgebung: {umgebung.upper()}")
print(f"Adresse: {url}")
print(f"Wartezeit: bis {max_wartezeit} s")
print(f"Ergebnis: {bestanden}/{gesamt} bestanden ({quote:.1f} %)")
print("Fehlgeschlagen:", gesamt - bestanden)
```

```markdown merksatz
Erweitern heißt: neue Werte dort ableiten, wo die anderen entstehen, und sie im Bericht ausgeben. Rechne immer mit den aufbereiteten Zahlen.
```

## Herausforderung: Status-Adresse und Millisekunden {id=herausforderung-status-adresse typ=schreiben niveau=sicher}

In der Konfiguration ist ein Pfad dazugekommen, leider mit Leerzeichen. Außerdem will das Monitoring die Wartezeit in ganzen Millisekunden.

**Aufgabe:** Ergänze den Bericht um diese zwei Zeilen:

```text
Status-URL: https://int.example.com:8443/api/status
Wartezeit in ms: 7500
```

```python start
# Konfiguration: Werte als Text, wie aus der Datei
umgebung_text = "  int "
port_text = "8443"
timeout_text = "2.5"
versuche_text = "3"
gesamt_text = "40"
bestanden_text = "37"
pfad_text = " /api/status "

# Aufbereiten: Leerzeichen weg, in Zahlen umwandeln
umgebung = umgebung_text.strip().lower()
port = int(port_text)
timeout_s = float(timeout_text)
versuche = int(versuche_text)
gesamt = int(gesamt_text)
bestanden = int(bestanden_text)

# Ableiten: was der Bericht braucht
host = f"{umgebung}.example.com"
url = f"https://{host}:{port}"
max_wartezeit = timeout_s * versuche
quote = bestanden / gesamt * 100

# Bericht
print(f"Umgebung: {umgebung.upper()}")
print(f"Adresse: {url}")
print(f"Wartezeit: bis {max_wartezeit} s")
print(f"Ergebnis: {bestanden}/{gesamt} bestanden ({quote:.1f} %)")
```

```text tipp
Der Pfad hat Leerzeichen am Rand: `pfad_text.strip()`.
```

```text tipp
`max_wartezeit * 1000` ist eine Kommazahl, `7500.0`. Ganze Millisekunden bekommst du mit `round()`: Es rundet auf die nächste ganze Zahl.
```

```python check
zeilen = [z.strip() for z in ausgabe.splitlines()]
pruefe("Status-URL: https://int.example.com:8443/api/status" in zeilen, "Die Zeile Status-URL: https://int.example.com:8443/api/status fehlt noch oder ist anders geschrieben.")
pruefe("Wartezeit in ms: 7500" in zeilen, "Die Zeile Wartezeit in ms: 7500 fehlt noch, als ganze Zahl.")
fall = nochmal(pfad_text=" /health ", umgebung_text="qa", port_text="9443", timeout_text="0.4", versuche_text="5")
neu = [z.strip() for z in fall.ausgabe.splitlines()]
pruefe("Status-URL: https://qa.example.com:9443/health" in neu, "Mit anderer Umgebung, anderem Port und anderem Pfad stimmt die Status-URL nicht. Setze sie aus url und dem bereinigten Pfad zusammen.")
pruefe("Wartezeit in ms: 2000" in neu, "Mit timeout_text = \"0.4\" und versuche_text = \"5\" sollen es 2000 ms sein. Rechne aus max_wartezeit.")
krumm = nochmal(timeout_text="0.7", versuche_text="3")
pruefe("Wartezeit in ms: 2100" in [z.strip() for z in krumm.ausgabe.splitlines()], "Mit timeout_text = \"0.7\" und versuche_text = \"3\" sollen es 2100 ms sein. Kommazahlen sind nicht ganz genau: 0.7 * 3 * 1000 ergibt 2099.9999…, und int() schneidet das auf 2099 ab. Runde mit round().")
```

```python loesung
# Konfiguration: Werte als Text, wie aus der Datei
umgebung_text = "  int "
port_text = "8443"
timeout_text = "2.5"
versuche_text = "3"
gesamt_text = "40"
bestanden_text = "37"
pfad_text = " /api/status "

# Aufbereiten: Leerzeichen weg, in Zahlen umwandeln
umgebung = umgebung_text.strip().lower()
port = int(port_text)
timeout_s = float(timeout_text)
versuche = int(versuche_text)
gesamt = int(gesamt_text)
bestanden = int(bestanden_text)

# Ableiten: was der Bericht braucht
host = f"{umgebung}.example.com"
url = f"https://{host}:{port}"
status_url = f"{url}{pfad_text.strip()}"
max_wartezeit = timeout_s * versuche
quote = bestanden / gesamt * 100

# Bericht
print(f"Umgebung: {umgebung.upper()}")
print(f"Adresse: {url}")
print(f"Wartezeit: bis {max_wartezeit} s")
print(f"Ergebnis: {bestanden}/{gesamt} bestanden ({quote:.1f} %)")
print(f"Status-URL: {status_url}")
print(f"Wartezeit in ms: {round(max_wartezeit * 1000)}")
```

```python falsch
# Konfiguration: Werte als Text, wie aus der Datei
umgebung_text = "  int "
port_text = "8443"
timeout_text = "2.5"
versuche_text = "3"
gesamt_text = "40"
bestanden_text = "37"
pfad_text = " /api/status "

# Aufbereiten: Leerzeichen weg, in Zahlen umwandeln
umgebung = umgebung_text.strip().lower()
port = int(port_text)
timeout_s = float(timeout_text)
versuche = int(versuche_text)
gesamt = int(gesamt_text)
bestanden = int(bestanden_text)

# Ableiten: was der Bericht braucht
host = f"{umgebung}.example.com"
url = f"https://{host}:{port}"
max_wartezeit = timeout_s * versuche
quote = bestanden / gesamt * 100

# Bericht
print(f"Umgebung: {umgebung.upper()}")
print(f"Adresse: {url}")
print(f"Wartezeit: bis {max_wartezeit} s")
print(f"Ergebnis: {bestanden}/{gesamt} bestanden ({quote:.1f} %)")
print(f"Status-URL: {url}{pfad_text}")
print(f"Wartezeit in ms: {round(max_wartezeit * 1000)}")
```

```python falsch
# Konfiguration: Werte als Text, wie aus der Datei
umgebung_text = "  int "
port_text = "8443"
timeout_text = "2.5"
versuche_text = "3"
gesamt_text = "40"
bestanden_text = "37"
pfad_text = " /api/status "

# Aufbereiten: Leerzeichen weg, in Zahlen umwandeln
umgebung = umgebung_text.strip().lower()
port = int(port_text)
timeout_s = float(timeout_text)
versuche = int(versuche_text)
gesamt = int(gesamt_text)
bestanden = int(bestanden_text)

# Ableiten: was der Bericht braucht
host = f"{umgebung}.example.com"
url = f"https://{host}:{port}"
max_wartezeit = timeout_s * versuche
quote = bestanden / gesamt * 100

# Bericht
print(f"Umgebung: {umgebung.upper()}")
print(f"Adresse: {url}")
print(f"Wartezeit: bis {max_wartezeit} s")
print(f"Ergebnis: {bestanden}/{gesamt} bestanden ({quote:.1f} %)")
print(f"Status-URL: {url}{pfad_text.strip()}")
print(f"Wartezeit in ms: {max_wartezeit * 1000}")
```

```python falsch
# Konfiguration: Werte als Text, wie aus der Datei
umgebung_text = "  int "
port_text = "8443"
timeout_text = "2.5"
versuche_text = "3"
gesamt_text = "40"
bestanden_text = "37"
pfad_text = " /api/status "

# Aufbereiten: Leerzeichen weg, in Zahlen umwandeln
umgebung = umgebung_text.strip().lower()
port = int(port_text)
timeout_s = float(timeout_text)
versuche = int(versuche_text)
gesamt = int(gesamt_text)
bestanden = int(bestanden_text)

# Ableiten: was der Bericht braucht
host = f"{umgebung}.example.com"
url = f"https://{host}:{port}"
status_url = f"{url}{pfad_text.strip()}"
max_wartezeit = timeout_s * versuche
quote = bestanden / gesamt * 100

# Bericht
print(f"Umgebung: {umgebung.upper()}")
print(f"Adresse: {url}")
print(f"Wartezeit: bis {max_wartezeit} s")
print(f"Ergebnis: {bestanden}/{gesamt} bestanden ({quote:.1f} %)")
print(f"Status-URL: {status_url}")
print(f"Wartezeit in ms: {int(max_wartezeit * 1000)}")
```

```python falsch
# Konfiguration: Werte als Text, wie aus der Datei
umgebung_text = "  int "
port_text = "8443"
timeout_text = "2.5"
versuche_text = "3"
gesamt_text = "40"
bestanden_text = "37"
pfad_text = " /api/status "

# Aufbereiten: Leerzeichen weg, in Zahlen umwandeln
umgebung = umgebung_text.strip().lower()
port = int(port_text)
timeout_s = float(timeout_text)
versuche = int(versuche_text)
gesamt = int(gesamt_text)
bestanden = int(bestanden_text)

# Ableiten: was der Bericht braucht
host = f"{umgebung}.example.com"
url = f"https://{host}:{port}"
status_url = f"https://int.example.com:8443{pfad_text.strip()}"
max_wartezeit = timeout_s * versuche
quote = bestanden / gesamt * 100

# Bericht
print(f"Umgebung: {umgebung.upper()}")
print(f"Adresse: {url}")
print(f"Wartezeit: bis {max_wartezeit} s")
print(f"Ergebnis: {bestanden}/{gesamt} bestanden ({quote:.1f} %)")
print(f"Status-URL: {status_url}")
print(f"Wartezeit in ms: {round(max_wartezeit * 1000)}")
```

```python richtig
# Konfiguration: Werte als Text, wie aus der Datei
umgebung_text = "  int "
port_text = "8443"
timeout_text = "2.5"
versuche_text = "3"
gesamt_text = "40"
bestanden_text = "37"
pfad_text = " /api/status "

# Aufbereiten: Leerzeichen weg, in Zahlen umwandeln
umgebung = umgebung_text.strip().lower()
port = int(port_text)
timeout_s = float(timeout_text)
versuche = int(versuche_text)
gesamt = int(gesamt_text)
bestanden = int(bestanden_text)

# Ableiten: was der Bericht braucht
host = f"{umgebung}.example.com"
url = f"https://{host}:{port}"
pfad_text = pfad_text.strip()
status_url = url + pfad_text
max_wartezeit = timeout_s * versuche
quote = bestanden / gesamt * 100

# Bericht
print(f"Umgebung: {umgebung.upper()}")
print(f"Adresse: {url}")
print(f"Wartezeit: bis {max_wartezeit} s")
print(f"Ergebnis: {bestanden}/{gesamt} bestanden ({quote:.1f} %)")
print(f"Status-URL: {status_url}")
print(f"Wartezeit in ms: {round(timeout_s * versuche * 1000)}")
```

```markdown merksatz
Auch neue Werte aus der Konfiguration erst aufbereiten, dann benutzen. Für ganze Millisekunden `round()` nehmen: Kommazahlen sind nicht exakt, und `int()` schneidet `2099.9999…` auf `2099` ab.
```

## Wofür in Robot Framework? {id=wofuer-in-robot-framework typ=robot}

Im Team stehen solche Werte in einer **Resource-Datei**, die alle Tests einbinden. Zahlen schreibst du gleich als Zahl, dann entfällt das Umwandeln. Variablen dürfen auf frühere Variablen aufbauen, so wie im Skript `host` auf `umgebung`:

```robot
*** Variables ***
${UMGEBUNG}       int
${PORT}           ${8443}
${TIMEOUT}        ${2.5}
${VERSUCHE}       ${3}
${HOST}           ${UMGEBUNG}.example.com
${URL}            https://${HOST}:${PORT}
```

Ein Test bindet die Datei ein und benutzt die Werte:

```robot
*** Settings ***
Resource    konfiguration.resource

*** Test Cases ***
Konfiguration anzeigen
    ${wartezeit}=    Evaluate    ${TIMEOUT} * ${VERSUCHE}
    Log To Console    ${URL}, Wartezeit bis ${wartezeit} s
```

Wechselt die Umgebung, änderst du eine Zeile in der Resource-Datei, nicht jeden Test. Das ist dieselbe Idee wie im Skript.

## Wiederholung {typ=karten}

```python karte
port = int("8443") + 1
print(f"Port {port}")
```

```python karte
u = "  QA ".strip().lower()
print(f"{u}.example.com")
```

```python karte
t = float("2.5")
print(t * 2, int(t * 2))
```
