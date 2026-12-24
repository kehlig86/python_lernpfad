---
id: s2-b06-l01
titel: Elemente untersuchen mit den DevTools
stufe: 2
block: 6
block_titel: Web-Tests verstehen
nummer: 1
dauer_min: 30
version: 1
fuehrt_ein: [rf-devtools]
braucht: [print, strings, kommentare, variablen, zahlen, rechnen, bool, type, typumwandlung, objekte, methoden, f-strings, listen, index, len, in, listen-aendern, slicing, dict, get, tupel, sets, verschachtelt, vergleiche, bool-logik, if, einrueckung, for, range, while, schleifen-steuerung, zaehlmuster, assert, comprehensions, funktionen, return, parameter, scope, module, eigene-module, exceptions, raise, dateien, with, dateien-schreiben, json, klassen, self, zustand, klassen-design, debugging, venv, pip, rf-testfall, rf-libraries, rf-ausfuehren, rf-log, rf-variablen, rf-listen-dicts, rf-gueltigkeit, rf-umgebungen, rf-keywords, rf-argumente, rf-resources, rf-projekt, rf-kontrollfluss, rf-setup, rf-tags, rf-daten, rf-python-library, rf-library-meldungen, rf-library-klasse]
ziele:
  - Mit den Entwicklerwerkzeugen des Browsers Elemente und ihre Attribute finden
  - Einen Selektor im Browser ausprobieren, bevor er in den Test kommt
  - Erkennen, wann ein Selektor mehrere Elemente trifft, und warum das ein Problem ist
---

## Die Seite von innen {id=die-seite-von-innen typ=info}

Ein **Selektor** sagt der Browser Library, welches Element gemeint ist. Um einen guten zu finden, schaust du dir die Seite von innen an, mit den **Entwicklerwerkzeugen** (DevTools) des Browsers:

| Was | Wie |
| --- | --- |
| DevTools öffnen | `F12`, unter macOS `Cmd+Option+I` |
| Element anklicken und im HTML zeigen | Rechtsklick auf das Element, „Untersuchen“ |
| Selektor ausprobieren | im Reiter „Elements“ mit `Strg+F` suchen, unten steht „1 of 1“ |
| alle Treffer als Liste | im Reiter „Console“: `$$('button')` |

Ein Anmeldeformular sieht im Reiter „Elements“ etwa so aus:

```text
<form id="anmeldung">
  <h2>Anmelden</h2>
  <input name="benutzer" data-testid="benutzername">
  <input name="passwort" type="password" data-testid="passwort">
  <button type="submit" class="btn btn-primary" data-testid="login-absenden">Anmelden</button>
  <button type="button" class="btn">Passwort vergessen</button>
</form>
```

Achte auf die **Attribute**: `id`, `name`, `data-testid`, `type`, `class`. Sie sind das Material für Selektoren. Die Suche im Reiter „Elements“ zeigt, wie viele Elemente ein Selektor trifft. Für einen Test brauchst du **genau einen** Treffer: Die Browser Library arbeitet im strikten Modus und lässt ein Keyword scheitern, wenn sein Selektor mehrere Elemente findet.

```markdown hintergrund
Die DevTools bieten „Copy selector“ und Playwright hat einen Rekorder, der beim Klicken Selektoren erzeugt. Das Team nutzt beides nicht: Heraus kommen Pfade wie `#root > div:nth-child(3) > form > button:nth-child(5)`, die beim nächsten Umbau der Seite brechen. Wer selbst sucht, lernt die Seite kennen und wählt stabile Merkmale.

`data-testid` ist ein Attribut, das Entwicklerinnen eigens für Tests setzen. Es ändert sich nicht, wenn sich Text oder Aussehen ändern. Fehlt es an wichtigen Stellen, lohnt sich die Bitte ans Entwicklungsteam.
```

## Wie viele Treffer? {id=wie-viele-treffer typ=frage}

Im Formular oben sucht jemand im Reiter „Elements“ nach dem CSS-Selektor `button`. Unten steht „1 of 2“. Was passiert mit `Click    button` im Test?

```text wahl-richtig
Der Schritt scheitert, weil der Selektor im strikten Modus zwei Elemente findet.
```

```text wahl
Die Browser Library klickt auf den ersten Knopf.
---
Im strikten Modus nimmt sie nicht einfach den ersten Treffer. Sie meldet, dass der Selektor mehrdeutig ist.
```

```text wahl
Die Browser Library klickt auf beide Knöpfe nacheinander.
---
`Click` klickt immer genau ein Element. Bei mehreren Treffern bricht es ab.
```

```markdown erklaerung
Mehrdeutige Selektoren sind eine häufige Quelle für zufällig grüne oder rote Tests. Der strikte Modus macht sie sofort sichtbar. Eindeutig ist hier etwa `css=[data-testid="login-absenden"]`.
```

## Welches Merkmal taugt? {id=welches-merkmal-taugt typ=frage}

Welches Merkmal des Knopfs „Anmelden“ eignet sich am besten für einen Selektor?

```text wahl-richtig
`data-testid="login-absenden"`
```

```text wahl
`class="btn btn-primary"`
---
Klassen dienen dem Aussehen. Sie ändern sich bei jedem neuen Design, und viele Knöpfe teilen sie.
```

```text wahl
Der Text „Anmelden“
---
Der Text kommt hier zweimal vor (Überschrift und Knopf) und ändert sich bei einer Übersetzung.
```

```text wahl
Die Position: der dritte Eintrag im Formular
---
Kommt ein Feld dazu, verschiebt sich alles, und der Test klickt auf etwas anderes.
```

```markdown erklaerung
`data-testid` ist für Tests gemacht: eindeutig, unabhängig von Text und Design. Danach kommen `id` und `name`. Klassen, Positionen und lange Pfade brechen am leichtesten.
```

## Treffer zählen {id=treffer-zaehlen typ=schreiben}

Du baust die Suche der DevTools vereinfacht nach. Die Elemente des Formulars stehen als Dictionaries in `ELEMENTE`.

**Aufgabe:** Schreib `passt(element, selektor)` für diese Formen von Selektoren:

- `button`: das Element hat diesen Tag
- `#anmeldung`: die `id` ist `anmeldung`
- `.btn`: `btn` steht in den Klassen
- `[data-testid="passwort"]`: das Attribut hat genau diesen Wert

Dann `zaehle(elemente, selektor)`, die zurückgibt, wie viele Elemente passen. Gib für jeden Selektor in `SELEKTOREN` eine Zeile `<selektor>: <anzahl>` aus, bei genau einem Treffer dahinter ` (eindeutig)`.

```text
button: 2
.btn: 2
#anmeldung: 1 (eindeutig)
[data-testid="passwort"]: 1 (eindeutig)
[type="text"]: 0
```

```python start
ELEMENTE = [
    {"tag": "form", "id": "anmeldung", "klassen": [], "attribute": {}},
    {"tag": "h2", "id": "", "klassen": [], "attribute": {}},
    {"tag": "input", "id": "", "klassen": [], "attribute": {"name": "benutzer", "data-testid": "benutzername"}},
    {"tag": "input", "id": "", "klassen": [], "attribute": {"name": "passwort", "type": "password", "data-testid": "passwort"}},
    {"tag": "button", "id": "", "klassen": ["btn", "btn-primary"], "attribute": {"type": "submit", "data-testid": "login-absenden"}},
    {"tag": "button", "id": "", "klassen": ["btn"], "attribute": {"type": "button"}},
]
SELEKTOREN = ["button", ".btn", "#anmeldung", '[data-testid="passwort"]', '[type="text"]']
# Dein Code
```

```text tipp
Entscheide am ersten Zeichen: `#`, `.`, `[` oder sonst ein Tag. `selektor[1:]` schneidet das Zeichen ab.
```

```text tipp
Beim Attribut-Selektor `[name="wert"]` hilft `selektor[1:-1].split("=", 1)`. Vom Wert entfernst du die Anführungszeichen mit `.strip('"')`. Fehlt das Attribut, liefert `element["attribute"].get(name)` `None`.
```

```python check
zeilen = [z.strip() for z in ausgabe.splitlines() if z.strip()]
pruefe(zeilen == ["button: 2", ".btn: 2", "#anmeldung: 1 (eindeutig)", '[data-testid="passwort"]: 1 (eindeutig)', '[type="text"]: 0'], f"Die Ausgabe passt noch nicht: {zeilen}")
for selektor, soll in [(".btn-primary", 1), ("input", 2), ('[name="benutzer"]', 1), ("#login", 0), ("h2", 1), ('[data-testid="login"]', 0), (".primary", 0), ('[type="passwort"]', 0)]:
    pruefe(zaehle(ELEMENTE, selektor) == soll, f"zaehle(ELEMENTE, {selektor!r}) soll {soll} liefern, nicht {zaehle(ELEMENTE, selektor)}.")
```

```python loesung
ELEMENTE = [
    {"tag": "form", "id": "anmeldung", "klassen": [], "attribute": {}},
    {"tag": "h2", "id": "", "klassen": [], "attribute": {}},
    {"tag": "input", "id": "", "klassen": [], "attribute": {"name": "benutzer", "data-testid": "benutzername"}},
    {"tag": "input", "id": "", "klassen": [], "attribute": {"name": "passwort", "type": "password", "data-testid": "passwort"}},
    {"tag": "button", "id": "", "klassen": ["btn", "btn-primary"], "attribute": {"type": "submit", "data-testid": "login-absenden"}},
    {"tag": "button", "id": "", "klassen": ["btn"], "attribute": {"type": "button"}},
]
SELEKTOREN = ["button", ".btn", "#anmeldung", '[data-testid="passwort"]', '[type="text"]']

def passt(element, selektor):
    if selektor.startswith("#"):
        return element["id"] == selektor[1:]
    if selektor.startswith("."):
        return selektor[1:] in element["klassen"]
    if selektor.startswith("["):
        name, wert = selektor[1:-1].split("=", 1)
        return element["attribute"].get(name) == wert.strip('"')
    return element["tag"] == selektor

def zaehle(elemente, selektor):
    return len([e for e in elemente if passt(e, selektor)])

for selektor in SELEKTOREN:
    anzahl = zaehle(ELEMENTE, selektor)
    zusatz = ""
    if anzahl == 1:
        zusatz = " (eindeutig)"
    print(f"{selektor}: {anzahl}{zusatz}")
```

```python falsch
ELEMENTE = [
    {"tag": "form", "id": "anmeldung", "klassen": [], "attribute": {}},
    {"tag": "h2", "id": "", "klassen": [], "attribute": {}},
    {"tag": "input", "id": "", "klassen": [], "attribute": {"name": "benutzer", "data-testid": "benutzername"}},
    {"tag": "input", "id": "", "klassen": [], "attribute": {"name": "passwort", "type": "password", "data-testid": "passwort"}},
    {"tag": "button", "id": "", "klassen": ["btn", "btn-primary"], "attribute": {"type": "submit", "data-testid": "login-absenden"}},
    {"tag": "button", "id": "", "klassen": ["btn"], "attribute": {"type": "button"}},
]
SELEKTOREN = ["button", ".btn", "#anmeldung", '[data-testid="passwort"]', '[type="text"]']

def passt(element, selektor):
    if selektor.startswith("#"):
        return element["id"] == selektor[1:]
    if selektor.startswith("."):
        return selektor[1:] in " ".join(element["klassen"])
    if selektor.startswith("["):
        name, wert = selektor[1:-1].split("=", 1)
        return element["attribute"].get(name) == wert.strip('"')
    return element["tag"] == selektor

def zaehle(elemente, selektor):
    return len([e for e in elemente if passt(e, selektor)])

for selektor in SELEKTOREN:
    anzahl = zaehle(ELEMENTE, selektor)
    zusatz = ""
    if anzahl == 1:
        zusatz = " (eindeutig)"
    print(f"{selektor}: {anzahl}{zusatz}")
```

```python falsch
ELEMENTE = [
    {"tag": "form", "id": "anmeldung", "klassen": [], "attribute": {}},
    {"tag": "h2", "id": "", "klassen": [], "attribute": {}},
    {"tag": "input", "id": "", "klassen": [], "attribute": {"name": "benutzer", "data-testid": "benutzername"}},
    {"tag": "input", "id": "", "klassen": [], "attribute": {"name": "passwort", "type": "password", "data-testid": "passwort"}},
    {"tag": "button", "id": "", "klassen": ["btn", "btn-primary"], "attribute": {"type": "submit", "data-testid": "login-absenden"}},
    {"tag": "button", "id": "", "klassen": ["btn"], "attribute": {"type": "button"}},
]
SELEKTOREN = ["button", ".btn", "#anmeldung", '[data-testid="passwort"]', '[type="text"]']

def passt(element, selektor):
    if selektor.startswith("#"):
        return element["id"] == selektor[1:]
    if selektor.startswith("."):
        return selektor[1:] in element["klassen"]
    if selektor.startswith("["):
        name, wert = selektor[1:-1].split("=", 1)
        return wert.strip('"') in element["attribute"].values()
    return element["tag"] == selektor

def zaehle(elemente, selektor):
    return len([e for e in elemente if passt(e, selektor)])

for selektor in SELEKTOREN:
    anzahl = zaehle(ELEMENTE, selektor)
    zusatz = ""
    if anzahl == 1:
        zusatz = " (eindeutig)"
    print(f"{selektor}: {anzahl}{zusatz}")
```

```python richtig
ELEMENTE = [
    {"tag": "form", "id": "anmeldung", "klassen": [], "attribute": {}},
    {"tag": "h2", "id": "", "klassen": [], "attribute": {}},
    {"tag": "input", "id": "", "klassen": [], "attribute": {"name": "benutzer", "data-testid": "benutzername"}},
    {"tag": "input", "id": "", "klassen": [], "attribute": {"name": "passwort", "type": "password", "data-testid": "passwort"}},
    {"tag": "button", "id": "", "klassen": ["btn", "btn-primary"], "attribute": {"type": "submit", "data-testid": "login-absenden"}},
    {"tag": "button", "id": "", "klassen": ["btn"], "attribute": {"type": "button"}},
]
SELEKTOREN = ["button", ".btn", "#anmeldung", '[data-testid="passwort"]', '[type="text"]']

def passt(element, selektor):
    zeichen, rest = selektor[0], selektor[1:]
    if zeichen == "#":
        return rest == element["id"]
    if zeichen == ".":
        return rest in element["klassen"]
    if zeichen == "[":
        name, wert = rest.rstrip("]").split("=")
        return element["attribute"].get(name, None) == wert.replace('"', "")
    return selektor == element["tag"]

def zaehle(elemente, selektor):
    anzahl = 0
    for element in elemente:
        if passt(element, selektor):
            anzahl += 1
    return anzahl

for selektor in SELEKTOREN:
    anzahl = zaehle(ELEMENTE, selektor)
    if anzahl == 1:
        print(f"{selektor}: 1 (eindeutig)")
    else:
        print(f"{selektor}: {anzahl}")
```

```markdown merksatz
Ein Selektor für einen Test trifft genau ein Element. Probier ihn in den DevTools aus, bevor er in den Test kommt.
```

## Untersuchen auf deinem Rechner {id=untersuchen-auf-deinem-rechner typ=lokal}

Nimm eine Seite der Anwendung, die das Team testet, am besten die Anmeldung. Ohne Zugang geht auch jede andere Seite mit einem Formular.

1. Öffne die DevTools mit `F12` und klick mit Rechtsklick und „Untersuchen“ auf das Feld für den Benutzernamen.
2. Notiere seine Attribute: Gibt es `id`, `name` oder `data-testid`?
3. Such im Reiter „Elements“ mit `Strg+F` nach deinem Kandidaten, etwa `[data-testid="benutzername"]`. Unten muss „1 of 1“ stehen.
4. Probier im Reiter „Console“ `$$('button')` aus. Wie viele Knöpfe hat die Seite?
5. Schreib für Benutzername, Passwort und den Anmelde-Knopf je einen Selektor auf, der genau ein Element trifft.

```markdown selbstcheck
- Du kannst die DevTools öffnen und ein Element im HTML finden
- Für drei Elemente hast du je einen Selektor notiert, der im Reiter „Elements“ „1 of 1“ zeigt
- Keiner deiner Selektoren nutzt Positionen wie `nth-child` oder lange Pfade
- Du weißt, ob die Anwendung `data-testid` setzt
```

```text tipp
Die Suche im Reiter „Elements“ versteht CSS-Selektoren, XPath und einfachen Text. Zeigt sie „1 of 3“, kombiniere Merkmale: `button[type="submit"]` statt `button`.
```

```text tipp
Die Seite ändert sich nach dem Laden, und dein Element ist weg? Manche Anwendungen bauen Teile erst später auf. Untersuch die Seite, wenn sie ganz geladen ist.
```

```markdown merksatz
Gute Selektoren findest du selbst in den DevTools: Merkmal suchen, Treffer zählen, erst dann in den Test übernehmen.
```
