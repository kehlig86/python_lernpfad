---
titel: Parameter und Standardwerte
dauer_min: 25
version: 1
fuehrt_ein: [parameter]
ziele:
  - Parametern einen Standardwert geben
  - Beim Aufruf Argumente mit Namen übergeben
  - Mit None als Standardwert „egal“ ausdrücken
---

## Meistens gleich, manchmal anders {id=meistens-gleich typ=info niveau=einstieg}

Fast jeder Test wartet 30 Sekunden auf eine Seite, nur der Export braucht länger. Musst du die 30 trotzdem jedes Mal mitgeben? Nein: Ein Parameter kann einen **Standardwert** haben.

```python
def warte_auf(dienst, sekunden=30):
    return f"warte bis zu {sekunden} s auf {dienst}"

print(warte_auf("login"))          # 30 s
print(warte_auf("export", 120))    # 120 s
```

Wer nichts angibt, bekommt den Standardwert. Wer etwas angibt, überschreibt ihn.

## Standardwerte und Argumente mit Namen {id=standardwerte-und-namen typ=info}

Den Wert, den du beim Aufruf mitgibst, nennt man **Argument**. Argumente kannst du der Reihe nach übergeben oder **mit Namen**:

```python
def url_fuer(host, port=443, schema="https"):
    return f"{schema}://{host}:{port}"

print(url_fuer("int.example.com"))
print(url_fuer("dev.example.com", 8080))
print(url_fuer("dev.example.com", schema="http", port=8080))
```

- Parameter mit Standardwert stehen **nach** denen ohne.
- Argumente mit Namen stehen nach denen ohne Namen, untereinander in beliebiger Reihenfolge.
- Namen machen Aufrufe lesbar: `schema="http"` sagt mehr als ein einzelnes `"http"` an dritter Stelle.

Soll ein Parameter „egal“ bedeuten können, ist `None` der übliche Standardwert. In der Funktion prüfst du dann `if dienst is None:`.

```markdown hintergrund
Ein Standardwert wird **einmal** beim Anlegen der Funktion berechnet, nicht bei jedem Aufruf. Bei Zahlen und Texten merkst du davon nichts. Bei einer Liste schon: `def sammle(wert, liste=[])` teilt sich dieselbe Liste über alle Aufrufe, und sie wächst mit. Darum nimmt man `liste=None` und legt in der Funktion eine neue an.

`is None` statt `== None`: `is` prüft, ob es genau dieses eine `None` ist. Das ist die übliche Schreibweise.
```

## Was gibt der Code aus? {id=was-gibt-der-code-aus typ=vorhersage}

Welche Werte bekommen `level` und `prefix` bei jedem Aufruf?

```python code
def meldung(text, level="INFO", prefix=">"):
    return f"{prefix} [{level}] {text}"

print(meldung("Start"))
print(meldung("Timeout", "ERROR"))
print(meldung("Ende", prefix="#"))
```

```text denkfehler
> [INFO] Start
> [ERROR] Timeout
> [#] Ende
---
`prefix="#"` übergibt den Wert mit Namen. Er landet in `prefix`, nicht im nächsten freien Parameter. `level` behält `INFO`.
```

```text denkfehler
> [INFO] Start
> [INFO] ERROR
# [INFO] Ende
---
Das zweite Argument ohne Namen landet im zweiten Parameter, `level`. Der Text bleibt `Timeout`.
```

```text tipp
Ordne bei jedem Aufruf die Argumente den Parametern zu. Was nicht übergeben wird, bekommt den Standardwert.
```

```text tipp
Argumente ohne Namen landen der Reihe nach in den Parametern, `prefix="#"` landet genau in `prefix`.
```

```markdown erklaerung
Ohne Angabe gelten die Standardwerte. `"ERROR"` füllt der Reihe nach `level`, `prefix="#"` geht gezielt an `prefix`.
```

## Standardwert für eine Anzahl {id=standardwert-anzahl typ=vorhersage niveau=einstieg}

Was gibt der Code aus?

```python code
def versuche(anzahl=3):
    return list(range(1, anzahl + 1))

print(versuche())
print(versuche(5))
print(versuche(anzahl=1))
```

```text denkfehler
[0, 1, 2]
[0, 1, 2, 3, 4]
[0]
---
`range(1, anzahl + 1)` beginnt bei 1 und schließt `anzahl` mit ein.
```

```text denkfehler
[1, 2, 3]
[1, 2, 3]
[1, 2, 3]
---
Wer ein Argument angibt, ob mit oder ohne Namen, überschreibt den Standardwert.
```

```text tipp
Welchen Wert hat `anzahl` bei jedem der drei Aufrufe?
```

```text tipp
`range(1, anzahl + 1)` beginnt bei 1 und endet mit `anzahl`. `list()` zeigt die Zahlen als Liste.
```

```markdown erklaerung
Ohne Argument gilt `anzahl=3`. Mit 5 oder `anzahl=1` gilt der übergebene Wert.
```

## Fehler finden: falscher Name {id=fehler-finden-falscher-name typ=bug}

Der zweite Aufruf soll eine Adresse mit Port 8080 bauen. Stattdessen bricht das Skript ab.

**Aufgabe:** Führe den Code aus und lies die Meldung genau. Repariere den Aufruf, sodass `https://dev.example.com:8080` erscheint.

```python start
def url_fuer(host, port=443):
    return f"https://{host}:{port}"

print(url_fuer("int.example.com"))
print(url_fuer("dev.example.com", prot=8080))
```

```text tipp
Die Meldung sagt `unexpected keyword argument 'prot'`: Die Funktion kennt keinen Parameter mit diesem Namen.
```

```text tipp
Der Parameter heißt `port`. Ein Buchstabendreher genügt für den Abbruch.
```

```python check
zeilen = alle_zeilen_von(ausgabe)
pruefe(zeilen == ["https://int.example.com:443", "https://dev.example.com:8080"], f"Erwartet sind https://int.example.com:443 und https://dev.example.com:8080, nicht {zeilen}.")
pruefe(url_fuer("x") == "https://x:443", "Der Standardwert 443 soll bleiben.")
```

```python loesung
def url_fuer(host, port=443):
    return f"https://{host}:{port}"

print(url_fuer("int.example.com"))
print(url_fuer("dev.example.com", port=8080))
```

```python falsch
def url_fuer(host, port=443):
    return f"https://{host}:{port}"

print(url_fuer("int.example.com"))
print(url_fuer("dev.example.com"))
```

```python falsch
def url_fuer(host, port=8080):
    return f"https://{host}:{port}"

print(url_fuer("int.example.com"))
print(url_fuer("dev.example.com"))
```

```python richtig
def url_fuer(host, port=443):
    return f"https://{host}:{port}"

print(url_fuer("int.example.com"))
print(url_fuer("dev.example.com", 8080))
```

```markdown merksatz
Ein Argument mit Namen muss genau so heißen wie der Parameter. Die Meldung nennt den falschen Namen.
```

## Standardwert ergänzen {id=standardwert-ergaenzen typ=aendern}

Zwei von drei Aufrufen geben dieselben 30 Sekunden mit. Das soll der Standard werden.

**Aufgabe:** Gib `sekunden` den Standardwert 30 und lass die überflüssige `30` in den ersten beiden Aufrufen weg. Die Ausgabe bleibt gleich.

```python start
def warte_auf(dienst, sekunden):
    return f"warte bis zu {sekunden} s auf {dienst}"

print(warte_auf("login", 30))
print(warte_auf("suche", 30))
print(warte_auf("export", 120))
```

```text tipp
In der ersten Zeile: `sekunden=30` statt `sekunden`.
```

```text tipp
Danach heißen die ersten beiden Aufrufe nur noch `warte_auf("login")` und `warte_auf("suche")`.
```

```python check
pruefe(warte_auf("x") == "warte bis zu 30 s auf x", "warte_auf(\"x\") soll ohne Angabe 30 Sekunden nehmen.")
zeilen = alle_zeilen_von(ausgabe)
pruefe(zeilen == ["warte bis zu 30 s auf login", "warte bis zu 30 s auf suche", "warte bis zu 120 s auf export"], "Die Ausgabe soll gleich bleiben.")
treffer = []
for pos, wort in argumente("warte_auf"):
    treffer.append(30 in pos[1:] or wort.get("sekunden") == 30)
pruefe(not any(treffer), "Lass die 30 in den Aufrufen weg, jetzt, wo es der Standardwert ist.")
```

```python loesung
def warte_auf(dienst, sekunden=30):
    return f"warte bis zu {sekunden} s auf {dienst}"

print(warte_auf("login"))
print(warte_auf("suche"))
print(warte_auf("export", 120))
```

```python falsch
def warte_auf(dienst, sekunden=120):
    return f"warte bis zu {sekunden} s auf {dienst}"

print(warte_auf("login", 30))
print(warte_auf("suche", 30))
print(warte_auf("export"))
```

```python falsch
def warte_auf(dienst, sekunden=30):
    return f"warte bis zu {sekunden} s auf {dienst}"

print(warte_auf("login", 30))
print(warte_auf("suche", 30))
print(warte_auf("export", 120))
```

```python falsch
def warte_auf(dienst, sekunden=30):
    return f"warte bis zu {sekunden} s auf {dienst}"

print(warte_auf("login", sekunden=30))
print(warte_auf("suche", sekunden=30))
print(warte_auf("export", 120))
```

```markdown merksatz
Ein Standardwert gehört zum häufigsten Fall. Aufrufe geben dann nur noch an, was davon abweicht.
```

## Testnutzer mit Standardwerten {id=testnutzer-mit-standardwerten typ=schreiben}

Testnutzer heißen meist `testuser<Nummer>@example.com`. Manchmal braucht es aber einen anderen Präfix oder eine andere Domain.

**Aufgabe:** Schreib die Funktion `testnutzer(nummer, praefix="testuser", domain="example.com")`, die die Adresse zurückgibt. Gib danach diese drei Aufrufe aus:

```python
print(testnutzer(1))
print(testnutzer(2, "admin"))
print(testnutzer(3, domain="int.example.com"))
```

Erwartet: `testuser1@example.com`, `admin2@example.com`, `testuser3@int.example.com`.

```python start-einstieg
def testnutzer(nummer, praefix=___, domain="example.com"):
    return f"{praefix}{nummer}@{domain}"

print(testnutzer(1))
print(testnutzer(2, "admin"))
print(testnutzer(3, domain=___))
```

```python start
# Funktion testnutzer(nummer, praefix="testuser", domain="example.com")

print(testnutzer(1))
print(testnutzer(2, "admin"))
print(testnutzer(3, domain="int.example.com"))
```

```python start-sicher
# Dein Code
```

```text tipp
Die Standardwerte stehen direkt in der Parameterliste, mit Anführungszeichen, weil es Texte sind.
```

```text tipp
Im f-String folgen Präfix, Nummer, `@` und Domain direkt aufeinander: `f"{praefix}{nummer}@{domain}"`.
```

```text tipp
Beim dritten Aufruf überspringst du `praefix`, indem du `domain` mit Namen angibst.
```

```python check
pruefe(testnutzer(1) == "testuser1@example.com", f"testnutzer(1) liefert {testnutzer(1)!r}.")
pruefe(testnutzer(7, "qa") == "qa7@example.com", "testnutzer(7, \"qa\") soll qa7@example.com liefern.")
pruefe(testnutzer(2, domain="x.de") == "testuser2@x.de", "testnutzer(2, domain=\"x.de\") soll testuser2@x.de liefern.")
zeilen = zeilen_von(ausgabe)
pruefe(zeilen == ["testuser1@example.com", "admin2@example.com", "testuser3@int.example.com"], f"Die Ausgabe passt noch nicht: {zeilen}")
```

```python loesung
def testnutzer(nummer, praefix="testuser", domain="example.com"):
    return f"{praefix}{nummer}@{domain}"

print(testnutzer(1))
print(testnutzer(2, "admin"))
print(testnutzer(3, domain="int.example.com"))
```

```python falsch
def testnutzer(nummer, praefix="test", domain="example.com"):
    return f"{praefix}{nummer}@{domain}"

print(testnutzer(1))
print(testnutzer(2, "admin"))
print(testnutzer(3, domain="int.example.com"))
```

```python falsch
def testnutzer(nummer, praefix="testuser", domain="example.com"):
    print(f"{praefix}{nummer}@{domain}")

testnutzer(1)
testnutzer(2, "admin")
testnutzer(3, domain="int.example.com")
```

```python falsch
def testnutzer(nummer, praefix="testuser", domain="example.com"):
    return f"{praefix}{nummer}@example.com"

print(testnutzer(1))
print(testnutzer(2, "admin"))
print(testnutzer(3, domain="int.example.com"))
```

```python richtig
def testnutzer(nummer, praefix="testuser", domain="example.com"):
    return praefix + str(nummer) + "@" + domain

print(testnutzer(1))
print(testnutzer(2, "admin"))
print(testnutzer(3, domain="int.example.com"))
```

```markdown merksatz
Standardwerte für den Normalfall, Namen beim Aufruf für die Ausnahme: So bleiben Aufrufe kurz und trotzdem eindeutig.
```

## Herausforderung: Log filtern mit Optionen {id=herausforderung-log-filtern typ=schreiben niveau=sicher}

Logzeilen haben die Form `LEVEL dienst text`.

**Aufgabe:** Schreib `filtere(log, level="ERROR", dienst=None)`.

- Sie gibt die Liste der Zeilen mit diesem Level zurück.
- Ist `dienst` angegeben, nur die Zeilen dieses Dienstes; bei `None` alle Dienste.
- Gib danach aus:

```python
print(filtere(log))
print(filtere(log, dienst="login"))
print(filtere(log, "WARN"))
```

```python start
log = ["ERROR login Timeout", "WARN suche langsam", "ERROR suche 500", "INFO login ok", "ERROR login 401"]
# Deine Funktion filtere(log, level="ERROR", dienst=None)
```

```text tipp
`dienst is None` heißt: keine Einschränkung. Nur wenn er nicht `None` ist, vergleichst du ihn mit dem Dienst der Zeile.
```

```text tipp
Zwei Bedingungen ineinander: Erst muss das Level passen. Dann muss `dienst` `None` sein oder zum zweiten Wort der Zeile passen. Trifft beides zu, hängst du die Zeile an die Trefferliste.
```

```python check
pruefe(filtere(log) == ["ERROR login Timeout", "ERROR suche 500", "ERROR login 401"], f"filtere(log) liefert {filtere(log)!r}.")
pruefe(filtere(log, dienst="login") == ["ERROR login Timeout", "ERROR login 401"], f"filtere(log, dienst=\"login\") liefert {filtere(log, dienst='login')!r}.")
pruefe(filtere(log, "WARN") == ["WARN suche langsam"], "filtere(log, \"WARN\") soll nur die WARN-Zeile liefern.")
pruefe(filtere(log, level="INFO", dienst="suche") == [], "filtere(log, level=\"INFO\", dienst=\"suche\") soll eine leere Liste liefern.")
pruefe(filtere([], dienst="x") == [], "Eine leere Liste soll eine leere Liste ergeben.")
pruefe(filtere(["ERROR loginservice x"], dienst="login") == [], "Der Dienst muss genau passen: loginservice ist nicht login.")
```

```python loesung
log = ["ERROR login Timeout", "WARN suche langsam", "ERROR suche 500", "INFO login ok", "ERROR login 401"]

def filtere(log, level="ERROR", dienst=None):
    treffer = []
    for zeile in log:
        teile = zeile.split()
        if teile[0] == level:
            if dienst is None or teile[1] == dienst:
                treffer.append(zeile)
    return treffer

print(filtere(log))
print(filtere(log, dienst="login"))
print(filtere(log, "WARN"))
```

```python falsch
log = ["ERROR login Timeout", "WARN suche langsam", "ERROR suche 500", "INFO login ok", "ERROR login 401"]

def filtere(log, level="ERROR", dienst=None):
    treffer = []
    for zeile in log:
        teile = zeile.split()
        if teile[0] == level and teile[1] == dienst:
            treffer.append(zeile)
    return treffer

print(filtere(log))
print(filtere(log, dienst="login"))
print(filtere(log, "WARN"))
```

```python falsch
log = ["ERROR login Timeout", "WARN suche langsam", "ERROR suche 500", "INFO login ok", "ERROR login 401"]

def filtere(log, level="ERROR", dienst=None):
    treffer = []
    for zeile in log:
        if zeile.startswith(level):
            if dienst is None or dienst in zeile:
                treffer.append(zeile)
    return treffer

print(filtere(log))
print(filtere(log, dienst="login"))
print(filtere(log, "WARN"))
```

```python falsch
log = ["ERROR login Timeout", "WARN suche langsam", "ERROR suche 500", "INFO login ok", "ERROR login 401"]

def filtere(log, level="ERROR", dienst=None):
    treffer = []
    for zeile in log:
        teile = zeile.split()
        if teile[0] != level:
            continue
        treffer.append(zeile)
    return treffer

print(filtere(log))
print(filtere(log, dienst="login"))
print(filtere(log, "WARN"))
```

```python richtig
log = ["ERROR login Timeout", "WARN suche langsam", "ERROR suche 500", "INFO login ok", "ERROR login 401"]

def filtere(log, level="ERROR", dienst=None):
    ergebnis = []
    for z in log:
        if z.split()[0] == level and (dienst is None or z.split()[1] == dienst):
            ergebnis.append(z)
    return ergebnis

print(filtere(log))
print(filtere(log, dienst="login"))
print(filtere(log, "WARN"))
```

```markdown merksatz
`None` als Standardwert heißt „nicht angegeben“. Die Funktion prüft das mit `is None` und schränkt nur ein, wenn wirklich etwas übergeben wurde.
```

## Wofür in Robot Framework? {id=wofuer-in-robot-framework typ=robot}

Auch Robot-Keywords haben Standardwerte und Argumente mit Namen:

```robot
*** Keywords ***
URL Für
    [Arguments]    ${host}    ${port}=443
    RETURN    https://${host}:${port}

*** Test Cases ***
Browser starten
    New Browser    chromium    headless=False
    ${url}=    URL Für    dev.example.com    port=8080
```

`New Browser` aus der Browser Library hat Dutzende Parameter mit Standardwerten. Du gibst nur an, was du anders willst, hier `headless=False`: Der Browser ist dann sichtbar. Wenn du die Doku einer Library liest, steht bei jedem Keyword genau diese Liste aus Parametern und Standardwerten.

## Wiederholung {typ=karten}

```python karte
def f(a, b=2):
    return a * b
print(f(3), f(3, 4), f(b=1, a=5))
```

```python karte
def gruss(name, text="Hallo"):
    return f"{text}, {name}"
print(gruss("Team"))
print(gruss("Anna", text="Moin"))
```

```python karte
def finde(liste, wert=None):
    if wert is None:
        return len(liste)
    return liste.count(wert)
print(finde([1, 2, 2]), finde([1, 2, 2], 2))
```

## Einstufung: Standardwerte lesen {id=einstufung-standardwerte-lesen typ=vorhersage zweck=einstufung}

Was gibt der Code aus?

```python code
def bereich(start=0, ende=3):
    return list(range(start, ende))

print(bereich())
print(bereich(2))
print(bereich(ende=2))
```

```text denkfehler
[0, 1, 2]
[0, 1]
[0, 1]
---
Das erste Argument ohne Namen landet in `start`, nicht in `ende`: `bereich(2)` ist `range(2, 3)`.
```

```text denkfehler
[0, 1, 2, 3]
[2, 3]
[0, 1, 2]
---
`range()` schließt das Ende aus.
```

## Einstufung: Standardwert setzen {id=einstufung-standardwert-setzen typ=luecke zweck=einstufung}

**Aufgabe:** `timeout` soll ohne Angabe 30 sein. Ersetze die Lücke.

```python start
def warte(timeout=___):
    return f"{timeout} s"

print(warte(), warte(5))
```

```python check
pruefe(warte() == "30 s", "warte() soll 30 s liefern.")
pruefe(warte(5) == "5 s", "warte(5) soll 5 s liefern.")
```

```python loesung
def warte(timeout=30):
    return f"{timeout} s"

print(warte(), warte(5))
```

```python falsch
def warte(timeout=3):
    return f"{timeout} s"

print(warte(), warte(5))
```

```python falsch
def warte(timeout="30 s"):
    return f"{timeout} s"

print(warte(), warte(5))
```
