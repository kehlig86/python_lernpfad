---
titel: Strings – Text bearbeiten
dauer_min: 25
version: 1
fuehrt_ein: [methoden, f-strings]
ziele:
  - Text mit Methoden wie .strip(), .lower() und .replace() aufbereiten
  - Werte mit f-Strings in Text einsetzen
  - Erklären, warum eine Methode das Original nicht verändert
---

## Werkzeuge am Text {id=werkzeuge-am-text typ=info niveau=einstieg}

Ein Text bringt Werkzeuge mit, die **Methoden**. Du rufst sie mit einem Punkt auf, gefolgt vom Namen und Klammern:

```python
umgebung = "  INT "
print(umgebung.strip())          # INT, ohne Leerzeichen am Rand
print(umgebung.strip().lower())  # int
```

Lies `umgebung.strip()` als: „Nimm `umgebung` und entferne die Leerzeichen am Rand.“ Hängst du `.lower()` dran, wird das Ergebnis danach kleingeschrieben.

Solche Aufräumarbeiten brauchst du ständig: Werte aus Dateien oder Formularen haben oft Leerzeichen oder die falsche Schreibweise.

## Methoden und f-Strings {id=methoden-und-f-strings typ=info}

Häufige Methoden für Text:

| Methode | Ergebnis für `" Login Test "` |
| --- | --- |
| `.strip()` | `"Login Test"` |
| `.lower()` / `.upper()` | `" login test "` / `" LOGIN TEST "` |
| `.replace(" ", "_")` | `"_Login_Test_"` |
| `.startswith(" L")` | `True` |

Mit einem **f-String** setzt du Werte direkt in Text ein. Vor das Anführungszeichen kommt ein `f`, die Werte stehen in `{ }`:

```python
host = "int.example.com"
port = 8443
print(f"https://{host}:{port}/login")
print(f"Quote: {37 / 40 * 100:.1f} %")   # Quote: 92.5 %
```

Zahlen brauchen im f-String kein `str()`. Hinter einem Doppelpunkt steht das Format: `:.1f` heißt eine Nachkommastelle.

```markdown hintergrund
Texte sind in Python **unveränderlich**. Eine Methode wie `.upper()` ändert den Text nicht, sie liefert einen neuen. Wer das Ergebnis behalten will, muss es ablegen: `name = name.upper()`.

Hier zeigt sich, dass alles ein Objekt ist: Der Text bringt die Methode mit, die eine Fassung in Großbuchstaben liefert. Darum steht die Methode am Wert, `name.upper()`, und nicht als eigene Funktion davor.
```

## Was gibt der Code aus? {id=was-gibt-der-code-aus typ=vorhersage}

Was gibt der Code aus? Achte darauf, welches Ergebnis wo abgelegt wird.

```python code
name = "login-test"
name.upper()
print(name)
gross = name.upper()
print(gross.replace("-", " "))
```

```text denkfehler
LOGIN-TEST
LOGIN TEST
---
`name.upper()` in Zeile 2 liefert einen neuen Text. Ohne Zuweisung geht er verloren, `name` bleibt klein.
```

```text denkfehler
login-test
LOGIN-TEST
---
`.replace("-", " ")` ersetzt den Bindestrich durch ein Leerzeichen.
```

```text tipp
Achte auf Zeile 2: Wird das Ergebnis von `name.upper()` irgendwo gespeichert?
```

```text tipp
Methoden wie `.upper()` ändern den Text nicht, sie liefern einen neuen. Ohne `=` geht das Ergebnis verloren.
```

```markdown erklaerung
Zeile 2 erzeugt `LOGIN-TEST`, legt es aber nirgends ab. Erst `gross = name.upper()` behält das Ergebnis. `replace` macht daraus `LOGIN TEST`.
```

## Mit und ohne f {id=mit-und-ohne-f typ=vorhersage niveau=einstieg}

Was gibt der Code aus?

```python code
host = "int.example.com"
port = 8443
print(f"https://{host}:{port}/login")
print("https://{host}:{port}/login")
```

```text denkfehler
https://int.example.com:8443/login
https://int.example.com:8443/login
---
Ohne das `f` vor dem Anführungszeichen setzt Python nichts ein. Die geschweiften Klammern bleiben stehen.
```

```text tipp
Die beiden `print()`-Zeilen unterscheiden sich nur in einem Zeichen. Such es.
```

```text tipp
Nur mit `f` vor dem Anführungszeichen setzt Python Werte in `{…}` ein. Ohne `f` bleiben die Klammern einfach stehen.
```

```markdown erklaerung
Nur der f-String setzt die Werte ein. Die zweite Zeile ist ein normaler Text, `{host}` erscheint so, wie es dasteht.
```

## Fehler finden: Methode ohne Klammern {id=fehler-finden-methode typ=bug}

Der Code soll `Umgebung: prod` ausgeben, klein und ohne Leerzeichen. Stattdessen erscheint etwas Seltsames.

**Aufgabe:** Führe den Code aus und repariere ihn.

```python start
eingabe = "  PROD  "
umgebung = eingabe.lower
print(f"Umgebung: {umgebung}")
```

```text tipp
Eine Methode läuft erst mit Klammern. `eingabe.lower` ohne `()` ist die Methode selbst, nicht ihr Ergebnis.
```

```text tipp
Die Leerzeichen am Rand entfernt `.strip()`. Beides lässt sich verketten: `eingabe.strip().lower()`.
```

```python check
pruefe("Umgebung: prod" in ausgabe.splitlines(), "Die Zeile Umgebung: prod fehlt noch, klein und ohne Leerzeichen.")
fall = nochmal(eingabe=" INT ")
pruefe("Umgebung: int" in fall.ausgabe.splitlines(), "Mit eingabe = \" INT \" soll Umgebung: int erscheinen. Bereite die Variable auf, statt prod fest hinzuschreiben.")
```

```python loesung
eingabe = "  PROD  "
umgebung = eingabe.strip().lower()
print(f"Umgebung: {umgebung}")
```

```python falsch
eingabe = "  PROD  "
umgebung = eingabe.lower()
print(f"Umgebung: {umgebung}")
```

```python falsch
eingabe = "  PROD  "
umgebung = eingabe.strip().lower
print(f"Umgebung: {umgebung}")
```

```python falsch
eingabe = "  PROD  "
print("Umgebung: prod")
```

```python richtig
eingabe = "  PROD  "
eingabe = eingabe.strip()
umgebung = eingabe.lower()
print(f"Umgebung: {umgebung}")
```

```markdown merksatz
Eine Methode läuft erst mit Klammern: `.lower()`. Ohne Klammern bekommst du die Methode selbst. Methoden lassen sich verketten: `.strip().lower()`.
```

## Adresse als f-String {id=adresse-als-f-string typ=aendern}

Die Adresse wird mit vielen `+` zusammengesetzt. Das ist schwer zu lesen.

**Aufgabe:** Schreib die `url`-Zeile als f-String. Die Ausgabe bleibt gleich: `https://int.example.com/api/status`.

```python start
umgebung = "int"
pfad = "/api/status"
url = "https://" + umgebung + ".example.com" + pfad
print(url)
```

```text tipp
Ein f-String beginnt mit `f"` und setzt Werte in `{ }` ein.
```

```text tipp
`url = f"https://{umgebung}.example.com{pfad}"`
```

```python check
pruefe("https://int.example.com/api/status" in ausgabe.splitlines(), "Die Ausgabe soll https://int.example.com/api/status bleiben.")
fall = nochmal(umgebung="qa", pfad="/health")
pruefe("https://qa.example.com/health" in fall.ausgabe.splitlines(), "Umgebung und Pfad sollen aus den Variablen kommen, nicht fest im Text stehen.")
url_zeile = []
for z in code.splitlines():
    if z.strip().startswith("url"):
        url_zeile.append(z)
pruefe(url_zeile and ('f"' in url_zeile[0] or "f'" in url_zeile[0]) and "+" not in url_zeile[0], "Schreib die url-Zeile als f-String ohne +.")
```

```python loesung
umgebung = "int"
pfad = "/api/status"
url = f"https://{umgebung}.example.com{pfad}"
print(url)
```

```python falsch
umgebung = "int"
pfad = "/api/status"
url = "https://{umgebung}.example.com{pfad}"
print(url)
```

```python falsch
umgebung = "int"
pfad = "/api/status"
url = f"https://umgebung.example.com{pfad}"
print(url)
```

```python falsch
umgebung = "int"
pfad = "/api/status"
url = f"https://{umgebung}.example.com/api/status"
print(url)
```

```python falsch
umgebung = "int"
pfad = "/api/status"
url = "https://" + umgebung + ".example.com" + pfad
print(url)
```

```python richtig
umgebung = "int"
pfad = "/api/status"
url = f'https://{umgebung}.example.com{pfad}'
print(url)
```

```markdown merksatz
f-Strings sind lesbarer als viele `+`: `f"https://{umgebung}.example.com{pfad}"`. Ohne das `f` davor wird nichts eingesetzt.
```

## Testname aufbereiten {id=testname-aufbereiten typ=schreiben}

Aus einem Titel mit Leerzeichen und Großbuchstaben soll ein Testname werden, wie ihn Skripte gern haben: ohne Leerzeichen am Rand, Leerzeichen durch `_` ersetzt, alles klein.

**Aufgabe:** Bereite `titel` auf und gib aus:

```ausgabe
Testname: login_mit_falschem_passwort
```

```python start-einstieg
titel = "  Login mit falschem Passwort  "
name = titel.strip().lower().replace(" ", ___)
print(f"Testname: {___}")
```

```python start
titel = "  Login mit falschem Passwort  "
# Ausgabe: Testname: login_mit_falschem_passwort
```

```python start-sicher
# Dein Code. Leg den Titel in der Variable titel ab: "  Login mit falschem Passwort  "
```

```text tipp
Drei Schritte: `.strip()` für den Rand, `.lower()` für klein, `.replace(" ", "_")` für die Leerzeichen dazwischen.
```

```text tipp
Die Reihenfolge zählt: erst `.strip()`, sonst werden die Randleerzeichen auch zu `_`.
```

```python check
pruefe("Testname: login_mit_falschem_passwort" in ausgabe.splitlines(), "Die Zeile Testname: login_mit_falschem_passwort fehlt noch oder ist anders geschrieben.")
fall = nochmal(titel=" Abmelden ok ")
pruefe("Testname: abmelden_ok" in fall.ausgabe.splitlines(), "Mit titel = \" Abmelden ok \" soll Testname: abmelden_ok erscheinen. Bereite die Variable auf, statt den Namen fest hinzuschreiben.")
```

```python loesung
titel = "  Login mit falschem Passwort  "
name = titel.strip().lower().replace(" ", "_")
print(f"Testname: {name}")
```

```python falsch
titel = "  Login mit falschem Passwort  "
name = titel.replace(" ", "_").strip().lower()
print(f"Testname: {name}")
```

```python falsch
titel = "  Login mit falschem Passwort  "
print("Testname: login_mit_falschem_passwort")
```

```python richtig
titel = "  Login mit falschem Passwort  "
titel = titel.strip()
titel = titel.lower()
titel = titel.replace(" ", "_")
print("Testname: " + titel)
```

```markdown merksatz
Methoden lassen sich verketten und laufen von links nach rechts. Erst den Rand mit `.strip()` säubern, dann ersetzen.
```

## Herausforderung: Berichtszeile formatieren {id=herausforderung-berichtszeile typ=schreiben niveau=sicher}

Für einen Testbericht soll eine einheitliche Zeile entstehen: Name in Großbuchstaben, Dauer mit zwei Nachkommastellen, Quote mit einer.

**Aufgabe:** Gib genau aus:

```ausgabe
LOGIN: 2.35 s, 37/40 bestanden (92.5 %)
```

```python start
name = "login"
dauer = 2.3456
bestanden = 37
gesamt = 40
# Dein Code
```

```text tipp
Im f-String formatiert `{dauer:.2f}` auf zwei Nachkommastellen.
```

```text tipp
Rechnen geht direkt im f-String: `{bestanden / gesamt * 100:.1f}`.
```

```python check
pruefe("LOGIN: 2.35 s, 37/40 bestanden (92.5 %)" in ausgabe.splitlines(), "Die Zeile soll genau LOGIN: 2.35 s, 37/40 bestanden (92.5 %) lauten.")
fall = nochmal(name="abmelden", dauer=1.0, bestanden=40, gesamt=50)
pruefe("ABMELDEN: 1.00 s, 40/50 bestanden (80.0 %)" in fall.ausgabe.splitlines(), "Mit anderen Werten stimmt die Zeile nicht. Setze alle Werte aus den Variablen ein und formatiere sie im f-String.")
```

```python loesung
name = "login"
dauer = 2.3456
bestanden = 37
gesamt = 40
print(f"{name.upper()}: {dauer:.2f} s, {bestanden}/{gesamt} bestanden ({bestanden / gesamt * 100:.1f} %)")
```

```python falsch
name = "login"
dauer = 2.3456
bestanden = 37
gesamt = 40
print(f"{name.upper()}: {dauer} s, {bestanden}/{gesamt} bestanden ({bestanden / gesamt * 100} %)")
```

```python falsch
name = "login"
dauer = 2.3456
bestanden = 37
gesamt = 40
print(f"LOGIN: {dauer:.2f} s, {bestanden}/{gesamt} bestanden ({bestanden / gesamt * 100:.1f} %)")
```

```python falsch
name = "login"
dauer = 2.3456
bestanden = 37
gesamt = 40
print(f"{name.upper()}: {dauer:.2f} s, {bestanden}/40 bestanden ({bestanden / 40 * 100:.1f} %)")
```

```python richtig
name = "login"
dauer = 2.3456
bestanden = 37
gesamt = 40
name = name.upper()
quote = bestanden / gesamt * 100
print(f"{name}: {dauer:.2f} s, {bestanden}/{gesamt} bestanden ({quote:.1f} %)")
```

```markdown merksatz
Im f-String formatiert `{wert:.2f}` auf zwei Nachkommastellen, und Rechnungen und Methoden dürfen direkt in den `{ }` stehen.
```

## Wofür in Robot Framework? {id=wofuer-in-robot-framework typ=robot}

Robot Framework setzt Variablen mitten in Text ein, wie ein f-String, nur ohne `f`. Und weil die Werte Python-Objekte sind, kannst du ihre Methoden direkt in der Variable aufrufen:

```robot
*** Variables ***
${UMGEBUNG}    int
${PORT}        8443

*** Test Cases ***
Adresse zusammensetzen
    ${url}=    Set Variable    https://${UMGEBUNG}.example.com:${PORT}/login
    Log To Console    ${url}
    Log To Console    ${UMGEBUNG.upper()}
```

`${UMGEBUNG.upper()}` ergibt `INT`. Das ist die erweiterte Variablensyntax: Hinter dem Punkt steht eine ganz normale Python-Methode.

## Wiederholung {typ=karten}

```python karte
wort = "test"
wort.upper()
print(wort)
```

```python karte
x = 3
print(f"{x} + {x} = {x + x}")
```

```python karte
print("a-b-c".replace("-", ""))
```

## Einstufung: Methode ohne Zuweisung {id=einstufung-methode-ohne-zuweisung typ=vorhersage zweck=einstufung}

Was gibt der Code aus?

```python code
name = "Login Test"
name.lower()
print(name.replace(" ", "_"))
```

```text denkfehler
login_test
---
`name.lower()` liefert einen neuen Text, legt ihn aber nirgends ab. `name` bleibt `Login Test`.
```

## Einstufung: Serverzeile bauen {id=einstufung-serverzeile typ=schreiben zweck=einstufung}

**Aufgabe:** Gib `Server qa:8080 (QA)` aus. Setze alle Teile aus den Variablen ein.

```python start
host = "qa"
port = 8080
# Ausgabe: Server qa:8080 (QA)
```

```python check
pruefe("Server qa:8080 (QA)" in ausgabe.splitlines(), "Die Zeile Server qa:8080 (QA) fehlt noch.")
fall = nochmal(host="dev", port=9000)
pruefe("Server dev:9000 (DEV)" in fall.ausgabe.splitlines(), "Setze host und port aus den Variablen ein, auch in Großbuchstaben.")
```

```python loesung
host = "qa"
port = 8080
print(f"Server {host}:{port} ({host.upper()})")
```

```python falsch
host = "qa"
port = 8080
print("Server qa:8080 (QA)")
```

```python falsch
host = "qa"
port = 8080
print(f"Server {host}:{port} ({host})")
```

```python richtig
host = "qa"
port = 8080
gross = host.upper()
print(f"Server {host}:{port} ({gross})")
```
