---
id: s2-b06-l02
titel: Stabile Selektoren
stufe: 2
block: 6
block_titel: Web-Tests verstehen
nummer: 2
dauer_min: 30
version: 1
fuehrt_ein: [rf-selektoren]
braucht: [print, strings, kommentare, variablen, zahlen, rechnen, bool, type, typumwandlung, objekte, methoden, f-strings, listen, index, len, in, listen-aendern, slicing, dict, get, tupel, sets, verschachtelt, vergleiche, bool-logik, if, einrueckung, for, range, while, schleifen-steuerung, zaehlmuster, assert, comprehensions, funktionen, return, parameter, scope, module, eigene-module, exceptions, raise, dateien, with, dateien-schreiben, json, klassen, self, zustand, klassen-design, debugging, venv, pip, rf-testfall, rf-libraries, rf-ausfuehren, rf-log, rf-variablen, rf-listen-dicts, rf-gueltigkeit, rf-umgebungen, rf-keywords, rf-argumente, rf-resources, rf-projekt, rf-kontrollfluss, rf-setup, rf-tags, rf-daten, rf-python-library, rf-library-meldungen, rf-library-klasse, rf-devtools]
ziele:
  - Selektoren in der Browser Library mit css, id, text und xpath schreiben
  - Stabile von fragilen Selektoren unterscheiden und die stabilere Wahl treffen
  - Die Stolperfallen der Robot-Syntax bei Selektoren umgehen
---

## Selektoren in der Browser Library {id=selektoren-in-der-browser-library typ=info}

Die Browser Library versteht mehrere Arten von Selektoren. Die Art steht vorne, getrennt durch `=`:

```robot
*** Settings ***
Library    Browser

*** Test Cases ***
Anmelden
    New Page    https://anwendung.example.com/login
    Fill Text    css=[data-testid="benutzername"]    anna
    Fill Text    id=passwort    geheim
    Click    css=[data-testid="login-absenden"]
    Get Text    "Willkommen, anna"    ==    Willkommen, anna
    Click    id=anmeldung >> "Passwort vergessen"
```

| Art | Beispiel | Bemerkung |
| --- | --- | --- |
| `css` | `css=[data-testid="login-absenden"]` | Standard: Ohne Präfix gilt CSS |
| `id` | `id=passwort` | kurz und stabil, wenn es ids gibt |
| Text | `"Passwort vergessen"` | in Anführungszeichen: genau dieser Text |
| `xpath` | `xpath=//button[@type="submit"]` | beginnt mit `//`, auch ohne Präfix |

Mit `>>` grenzt du ein: `id=anmeldung >> "Passwort vergessen"` sucht den Text nur im Formular `anmeldung`.

Bewährt hat sich diese Reihenfolge: **`data-testid`, `id` oder `name`, sichtbarer Text, zuletzt CSS mit Struktur.** Fragil sind Positionen (`nth-child`), lange Pfade (`/html/body/div[3]/…`) und Klassen, die nur dem Aussehen dienen.

```markdown hintergrund
`#` beginnt in Robot Framework einen Kommentar. Der CSS-Selektor `#login` muss darum als `\#login` geschrieben werden, oder du nimmst gleich `id=login`.

Text ohne Anführungszeichen, also `text=Anmelden`, sucht ohne Rücksicht auf Groß- und Kleinschreibung und trifft auch Teile eines längeren Textes. Das ist bequem, trifft aber leicht zu viel.

Texte ändern sich bei Übersetzungen und Umformulierungen. Für Tests in mehreren Sprachen sind sie darum keine gute Wahl.
```

## Ein verschwundenes Argument {id=ein-verschwundenes-argument typ=frage}

Was meldet Robot Framework bei diesem Schritt?

```robot
*** Settings ***
Library    Browser

*** Test Cases ***
Anmelden
    Click    #login
```

```text wahl-richtig
`Keyword 'Browser.Click' expected 1 to 2 arguments, got 0.`
```

```text wahl
Dass es kein Element mit der id `login` gibt.
---
So weit kommt es nicht. Ab `#` ist für Robot Framework alles Kommentar, `Click` bekommt also gar keinen Selektor.
```

```text wahl
Nichts, die Browser Library klickt auf das Element mit der id `login`.
---
Das wäre so, wenn der Selektor ankäme. Robot Framework entfernt `#login` aber vorher als Kommentar.
```

```markdown erklaerung
`#` ist in Robot Framework das Kommentarzeichen. Schreib `\#login` oder, lesbarer, `id=login`.
```

## Der stabilste Selektor {id=der-stabilste-selektor typ=frage}

Im Bestellformular gibt es einen Knopf, der so aussieht:

```text
<button class="btn btn-lg mt-3" id="bestellen" data-testid="bestellung-absenden">Jetzt kaufen</button>
```

Welcher Selektor übersteht einen Umbau der Seite am ehesten?

```text wahl-richtig
`css=[data-testid="bestellung-absenden"]`
```

```text wahl
`xpath=/html/body/div[2]/main/form/button[3]`
---
Ein absoluter Pfad bricht, sobald irgendwo darüber ein Element dazukommt oder wegfällt.
```

```text wahl
`css=.btn.btn-lg.mt-3`
---
Diese Klassen steuern Größe und Abstand. Beim nächsten Design ändern sie sich, und andere Knöpfe teilen sie.
```

```text wahl
`"Jetzt kaufen"`
---
Ein Text ist schon besser als Klassen oder Pfade, ändert sich aber, sobald jemand den Knopf umbenennt oder übersetzt.
```

```markdown erklaerung
`data-testid` ist eigens für Tests gesetzt und hängt weder an Design noch an Text noch an der Position. `id=bestellen` wäre die zweitbeste Wahl.
```

## Selektoren bewerten {id=selektoren-bewerten typ=schreiben}

Ein Prüfskript soll in einem Merge Request fragile Selektoren anmerken.

**Aufgabe:** Schreib `bewerte(selektor)`. Sie gibt einen Text zurück, geprüft in dieser Reihenfolge:

1. Beginnt der Selektor mit `#`: `Kommentar! \#… oder id=… schreiben`
2. Enthält er `nth-child` oder `nth-of-type`, beginnt er mit `/html` oder `xpath=/html`: `fragil`
3. Enthält er `data-testid` oder beginnt er mit `id=`: `stabil`
4. sonst: `prüfen`

Gib für jeden Selektor in `SELEKTOREN` eine Zeile `<selektor> -> <bewertung>` aus.

```text
css=[data-testid="login-absenden"] -> stabil
id=passwort -> stabil
#login -> Kommentar! \#… oder id=… schreiben
xpath=/html/body/div[2]/form/button -> fragil
css=form > button:nth-child(5) -> fragil
"Anmelden" -> prüfen
```

```python start
SELEKTOREN = [
    'css=[data-testid="login-absenden"]',
    "id=passwort",
    "#login",
    "xpath=/html/body/div[2]/form/button",
    "css=form > button:nth-child(5)",
    '"Anmelden"',
]
# Dein Code
```

```text tipp
Die Reihenfolge der Prüfungen zählt: Ein Selektor mit `data-testid` und `nth-child` ist trotzdem fragil. Darum kommt die Prüfung auf `fragil` vor `stabil`.
```

```text tipp
`startswith` akzeptiert ein Tupel: `selektor.startswith(("/html", "xpath=/html"))`. Der Backslash im Ergebnis wird im Python-Text doppelt geschrieben: `"Kommentar! \\#… oder id=… schreiben"`.
```

```python check
zeilen = [z.strip() for z in ausgabe.splitlines() if z.strip()]
pruefe(zeilen == ['css=[data-testid="login-absenden"] -> stabil', "id=passwort -> stabil", "#login -> Kommentar! \\#… oder id=… schreiben", "xpath=/html/body/div[2]/form/button -> fragil", "css=form > button:nth-child(5) -> fragil", '"Anmelden" -> prüfen'], f"Die Ausgabe passt noch nicht: {zeilen}")
for selektor, soll in [('css=[data-testid="liste"] >> li:nth-of-type(2)', "fragil"), ("/html/body/main", "fragil"), ("css=.btn-primary", "prüfen"), ("text=Login", "prüfen"), ('css=div[data-testid="x"]', "stabil")]:
    pruefe(bewerte(selektor) == soll, f"bewerte({selektor!r}) soll {soll!r} liefern, nicht {bewerte(selektor)!r}.")
```

```python loesung
SELEKTOREN = [
    'css=[data-testid="login-absenden"]',
    "id=passwort",
    "#login",
    "xpath=/html/body/div[2]/form/button",
    "css=form > button:nth-child(5)",
    '"Anmelden"',
]

def bewerte(selektor):
    if selektor.startswith("#"):
        return "Kommentar! \\#… oder id=… schreiben"
    if "nth-child" in selektor or "nth-of-type" in selektor or selektor.startswith(("/html", "xpath=/html")):
        return "fragil"
    if "data-testid" in selektor or selektor.startswith("id="):
        return "stabil"
    return "prüfen"

for selektor in SELEKTOREN:
    print(f"{selektor} -> {bewerte(selektor)}")
```

```python falsch
SELEKTOREN = [
    'css=[data-testid="login-absenden"]',
    "id=passwort",
    "#login",
    "xpath=/html/body/div[2]/form/button",
    "css=form > button:nth-child(5)",
    '"Anmelden"',
]

def bewerte(selektor):
    if selektor.startswith("#"):
        return "Kommentar! \\#… oder id=… schreiben"
    if "data-testid" in selektor or selektor.startswith("id="):
        return "stabil"
    if "nth-child" in selektor or "nth-of-type" in selektor or selektor.startswith(("/html", "xpath=/html")):
        return "fragil"
    return "prüfen"

for selektor in SELEKTOREN:
    print(f"{selektor} -> {bewerte(selektor)}")
```

```python falsch
SELEKTOREN = [
    'css=[data-testid="login-absenden"]',
    "id=passwort",
    "#login",
    "xpath=/html/body/div[2]/form/button",
    "css=form > button:nth-child(5)",
    '"Anmelden"',
]

def bewerte(selektor):
    if selektor.startswith("#"):
        return "Kommentar! \\#… oder id=… schreiben"
    if "nth-child" in selektor or "xpath" in selektor:
        return "fragil"
    if "data-testid" in selektor or selektor.startswith("id="):
        return "stabil"
    return "prüfen"

for selektor in SELEKTOREN:
    print(f"{selektor} -> {bewerte(selektor)}")
```

```python richtig
SELEKTOREN = [
    'css=[data-testid="login-absenden"]',
    "id=passwort",
    "#login",
    "xpath=/html/body/div[2]/form/button",
    "css=form > button:nth-child(5)",
    '"Anmelden"',
]

FRAGIL = ["nth-child", "nth-of-type"]

def bewerte(selektor):
    if selektor[0] == "#":
        return "Kommentar! \\#… oder id=… schreiben"
    if selektor.startswith("/html") or selektor.startswith("xpath=/html"):
        return "fragil"
    for teil in FRAGIL:
        if teil in selektor:
            return "fragil"
    if selektor.startswith("id=") or "data-testid" in selektor:
        return "stabil"
    return "prüfen"

for selektor in SELEKTOREN:
    print(f"{selektor} -> {bewerte(selektor)}")
```

```markdown merksatz
Stabil: `data-testid`, `id`, eindeutige Namen. Fragil: Positionen, absolute Pfade, Design-Klassen. Und in Robot nie ein Selektor, der mit `#` beginnt.
```

## Selektoren auf deinem Rechner {id=selektoren-auf-deinem-rechner typ=lokal}

Schreib mit den Selektoren aus der letzten Lektion einen Anmeldetest für die Anwendung des Teams. Ohne Zugang dazu nimm die öffentliche Übungsseite `https://www.saucedemo.com`: Sie hat Attribute `data-test`, die Zugangsdaten stehen auf der Seite. Übungsseiten können sich ändern, prüf die Selektoren darum in den DevTools nach.

```robot
*** Settings ***
Library    Browser

*** Test Cases ***
Anmelden auf der Übungsseite
    New Browser    chromium    headless=False
    New Page    https://www.saucedemo.com
    Fill Text    css=[data-test="username"]    standard_user
    Fill Text    css=[data-test="password"]    secret_sauce
    Click    css=[data-test="login-button"]
    Get Url    contains    inventory
```

Ändere danach einen Selektor absichtlich in etwas Mehrdeutiges, etwa `css=input`, und starte erneut. Lies die Meldung.

```markdown selbstcheck
- Der Anmeldetest ist grün
- Kein Selektor nutzt Positionen, absolute Pfade oder Design-Klassen
- Mit `css=input` scheitert `Fill Text` mit einem Hinweis auf den strikten Modus (`strict mode violation`)
- Am Ende sind alle Selektoren wieder eindeutig und der Test ist grün
```

```text tipp
`Get Url    contains    inventory` prüft, ob die Adresse nach der Anmeldung `inventory` enthält. Die Prüfoperatoren wie `==` und `contains` erklärt die Dokumentation der Browser Library unter „Assertions“.
```

```text tipp
Hinter einer Firmen-Anmeldung mit Einmal-Code kommt ein Test nicht einfach vorbei. Frag im Team, welche Testbenutzer und welche Umgebung für automatische Tests gedacht sind.
```

```markdown merksatz
Ein stabiler Selektor ist eine Investition: Er überlebt Umbauten und spart später Stunden an Fehlersuche.
```
