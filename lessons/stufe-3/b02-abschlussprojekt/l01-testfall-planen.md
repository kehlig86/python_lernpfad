---
id: s3-b02-l01
titel: "Abschlussprojekt: Testfall planen"
stufe: 3
block: 2
block_titel: Abschlussprojekt
nummer: 1
dauer_min: 40
version: 1
art: projekt
fuehrt_ein: []
braucht: [print, strings, kommentare, variablen, zahlen, rechnen, bool, type, typumwandlung, objekte, methoden, f-strings, listen, index, len, in, listen-aendern, slicing, dict, get, tupel, sets, verschachtelt, vergleiche, bool-logik, if, einrueckung, for, range, while, schleifen-steuerung, zaehlmuster, assert, comprehensions, funktionen, return, parameter, scope, module, eigene-module, exceptions, raise, dateien, with, dateien-schreiben, json, klassen, self, zustand, klassen-design, debugging, venv, pip, rf-testfall, rf-libraries, rf-ausfuehren, rf-log, rf-variablen, rf-listen-dicts, rf-gueltigkeit, rf-umgebungen, rf-keywords, rf-argumente, rf-resources, rf-projekt, rf-kontrollfluss, rf-setup, rf-tags, rf-daten, rf-python-library, rf-library-meldungen, rf-library-klasse, rf-browser, rf-devtools, rf-selektoren, rf-warten, rf-installation, rf-vscode, rf-lokaler-lauf, rf-browser-einrichten, rf-pytest]
ziele:
  - Einen Testfall auswählen, der sich für die erste Automatisierung eignet
  - Schritte, Testdaten und erwartete Ergebnisse so beschreiben, dass daraus Keywords werden
  - Aus dem Plan ein lauffähiges Testgerüst erzeugen
---

## Dein Abschlussprojekt {id=dein-abschlussprojekt typ=info}

In diesem Block baust du einen echten Test für die Suite deines Teams, Schritt für Schritt:

1. **Planen** (diese Lektion): Testfall auswählen und beschreiben
2. **Schreiben**: Keywords und Test umsetzen
3. **Stabil machen**: Den Test wiederholt laufen lassen und Wackler beseitigen
4. **In die Pipeline**: Der Test läuft automatisch
5. **Review und Übergabe**: Jemand anderes kann den Test lesen, starten und pflegen

Ohne Zugang zur Anwendung des Teams nimmst du die Übungsseiten der Lern-App: dieselben Seiten wie in „Web-Tests verstehen“, jetzt im echten Browser, unter `https://kehlig86.github.io/python_lernpfad/uebung/`. Als `BASIS_URL` trägst du die Anmeldeseite ein, `…/uebung/anmeldung.html`. Dort begrüßt die Seite nach dem Anmelden mit „Willkommen im Shop“ statt mit dem Namen; plane deinen Testfall danach. Alles andere bleibt gleich.

Für den ersten automatisierten Test eignet sich ein Testfall, der

- eine Funktion prüft, die oft gebraucht wird und sich selten ändert,
- ein klares erwartetes Ergebnis hat, das man auf der Seite ablesen kann,
- ohne fremde Hilfe auskommt: kein Einmal-Code per Handy, keine Freigabe durch eine zweite Person, keine E-Mail,
- seine Testdaten selbst anlegen oder fest vorhandene nutzen kann.

Habt ihr Testfälle in Zephyr oder einem anderen Werkzeug, such dort. Jeder Schritt bekommt drei Angaben: was passiert, mit welchen Daten, was danach zu sehen ist.

Aus jedem Schritt wird ein **fachliches Keyword** wie `Melde An` oder `Startseite Sollte Begrüßen`. Wie es technisch funktioniert, steht später in einer Resource-Datei. Der Test selbst liest sich wie der Testfall.

```markdown hintergrund
Der erste Test muss nicht der wichtigste sein. Er soll zeigen, dass der ganze Weg funktioniert: vom Testfall über die Pipeline bis zum Report. Mit dieser Strecke werden die nächsten Tests viel schneller.

Ein Gerüst, in dem jedes Keyword mit `Fail    Noch nicht umgesetzt` scheitert, ist ein bewährter Anfang. Der Test läuft sofort, ist rot und zeigt mit jeder Meldung, was als Nächstes dran ist.
```

## Welcher Testfall zuerst? {id=welcher-testfall-zuerst typ=frage}

Welcher Testfall eignet sich am besten als erster automatisierter Test?

```text wahl-richtig
Anmelden mit einem Testbenutzer, danach zeigt die Startseite „Willkommen“ und den Namen.
```

```text wahl
Monatsabschluss anlegen, eine zweite Person gibt ihn per E-Mail-Link frei.
---
Die Freigabe per E-Mail durch eine zweite Person kann ein Test nicht selbst erledigen. Solche Abläufe brauchen Vorarbeit, etwa einen Testzugang zum Postfach.
```

```text wahl
Prüfen, ob die neue Startseite ansprechend aussieht.
---
„Ansprechend“ ist kein ablesbares Ergebnis. Ein Test braucht etwas, das er mit einem erwarteten Wert vergleichen kann.
```

```markdown erklaerung
Die Anmeldung kommt in fast jedem späteren Test vor, das erwartete Ergebnis steht auf der Seite, und niemand muss helfen. Ihr Keyword `Melde An` wirst du in vielen weiteren Tests wiederverwenden.
```

## Vom Plan zum Gerüst {id=vom-plan-zum-geruest typ=schreiben}

Ein kleines Skript soll aus einem beschriebenen Testfall ein Testgerüst machen, das sofort läuft.

**Aufgabe:** Schreib `als_geruest(testfall)`. Die Funktion gibt eine Liste von Zeilen zurück:

- `*** Test Cases ***`, dann der Name des Testfalls, dann für jeden Schritt eine Zeile mit vier Leerzeichen, dem Keyword und den Daten, alles getrennt durch vier Leerzeichen
- eine leere Zeile und `*** Keywords ***`
- für jedes Keyword **einmal**, in der Reihenfolge des ersten Auftretens: der Name, bei Daten eine Zeile `[Arguments]` mit `${wert1}`, `${wert2}` und so weiter, dann `Fail    Noch nicht umgesetzt: <erwartet>`

Die Ausgabe:

```text
*** Test Cases ***
Anmelden und Startseite prüfen
    Öffne Anmeldeseite
    Melde An    anna    ${PASSWORT}
    Startseite Sollte Begrüßen    anna

*** Keywords ***
Öffne Anmeldeseite
    Fail    Noch nicht umgesetzt: Anmeldemaske ist sichtbar
Melde An
    [Arguments]    ${wert1}    ${wert2}
    Fail    Noch nicht umgesetzt: Startseite wird geladen
Startseite Sollte Begrüßen
    [Arguments]    ${wert1}
    Fail    Noch nicht umgesetzt: Willkommen anna
```

```python start
TESTFALL = {
    "name": "Anmelden und Startseite prüfen",
    "schritte": [
        {"keyword": "Öffne Anmeldeseite", "daten": [], "erwartet": "Anmeldemaske ist sichtbar"},
        {"keyword": "Melde An", "daten": ["anna", "${PASSWORT}"], "erwartet": "Startseite wird geladen"},
        {"keyword": "Startseite Sollte Begrüßen", "daten": ["anna"], "erwartet": "Willkommen anna"},
    ],
}

# Dein Code: als_geruest(testfall)

for zeile in als_geruest(TESTFALL):
    print(zeile)
```

```text tipp
Für die Testzeile setzt `"    " + "    ".join([schritt["keyword"]] + schritt["daten"])` Keyword und Daten zusammen. Für die Argumente baust du mit `range(1, len(schritt["daten"]) + 1)` die Namen `"${wert" + str(nummer) + "}"`.
```

```text tipp
Damit jedes Keyword nur einmal im Abschnitt `*** Keywords ***` steht, merkst du dir die schon geschriebenen Namen in einer Liste und überspringst sie mit `continue`.
```

```python check
pruefe(ausgabe.splitlines() == ["*** Test Cases ***", "Anmelden und Startseite prüfen", "    Öffne Anmeldeseite", "    Melde An    anna    ${PASSWORT}", "    Startseite Sollte Begrüßen    anna", "", "*** Keywords ***", "Öffne Anmeldeseite", "    Fail    Noch nicht umgesetzt: Anmeldemaske ist sichtbar", "Melde An", "    [Arguments]    ${wert1}    ${wert2}", "    Fail    Noch nicht umgesetzt: Startseite wird geladen", "Startseite Sollte Begrüßen", "    [Arguments]    ${wert1}", "    Fail    Noch nicht umgesetzt: Willkommen anna"], "Die Ausgabe passt noch nicht. Achte auf die vier Leerzeichen und die leere Zeile vor *** Keywords ***.")
doppelt = {"name": "Zweimal", "schritte": [{"keyword": "Klicke", "daten": ["a"], "erwartet": "x"}, {"keyword": "Klicke", "daten": ["b"], "erwartet": "y"}]}
ergebnis = als_geruest(doppelt)
pruefe(ergebnis.count("Klicke") == 1, "Ein Keyword, das mehrmals vorkommt, steht nur einmal unter *** Keywords ***.")
pruefe(ergebnis[2:4] == ["    Klicke    a", "    Klicke    b"], "Im Test bleiben aber beide Schritte stehen.")
pruefe("    Fail    Noch nicht umgesetzt: x" in ergebnis and "    Fail    Noch nicht umgesetzt: y" not in ergebnis, "Beim Keyword gilt das erwartete Ergebnis seines ersten Auftretens.")
```

```python loesung
TESTFALL = {
    "name": "Anmelden und Startseite prüfen",
    "schritte": [
        {"keyword": "Öffne Anmeldeseite", "daten": [], "erwartet": "Anmeldemaske ist sichtbar"},
        {"keyword": "Melde An", "daten": ["anna", "${PASSWORT}"], "erwartet": "Startseite wird geladen"},
        {"keyword": "Startseite Sollte Begrüßen", "daten": ["anna"], "erwartet": "Willkommen anna"},
    ],
}

def als_geruest(testfall):
    zeilen = ["*** Test Cases ***", testfall["name"]]
    for schritt in testfall["schritte"]:
        zeilen.append("    " + "    ".join([schritt["keyword"]] + schritt["daten"]))
    zeilen.append("")
    zeilen.append("*** Keywords ***")
    erledigt = []
    for schritt in testfall["schritte"]:
        if schritt["keyword"] in erledigt:
            continue
        erledigt.append(schritt["keyword"])
        zeilen.append(schritt["keyword"])
        if schritt["daten"]:
            namen = []
            for nummer in range(1, len(schritt["daten"]) + 1):
                namen.append("${wert" + str(nummer) + "}")
            zeilen.append("    [Arguments]    " + "    ".join(namen))
        zeilen.append("    Fail    Noch nicht umgesetzt: " + schritt["erwartet"])
    return zeilen

for zeile in als_geruest(TESTFALL):
    print(zeile)
```

```python falsch
TESTFALL = {
    "name": "Anmelden und Startseite prüfen",
    "schritte": [
        {"keyword": "Öffne Anmeldeseite", "daten": [], "erwartet": "Anmeldemaske ist sichtbar"},
        {"keyword": "Melde An", "daten": ["anna", "${PASSWORT}"], "erwartet": "Startseite wird geladen"},
        {"keyword": "Startseite Sollte Begrüßen", "daten": ["anna"], "erwartet": "Willkommen anna"},
    ],
}

def als_geruest(testfall):
    zeilen = ["*** Test Cases ***", testfall["name"]]
    for schritt in testfall["schritte"]:
        zeilen.append("    " + "    ".join([schritt["keyword"]] + schritt["daten"]))
    zeilen.append("")
    zeilen.append("*** Keywords ***")
    for schritt in testfall["schritte"]:
        zeilen.append(schritt["keyword"])
        if schritt["daten"]:
            namen = []
            for nummer in range(1, len(schritt["daten"]) + 1):
                namen.append("${wert" + str(nummer) + "}")
            zeilen.append("    [Arguments]    " + "    ".join(namen))
        zeilen.append("    Fail    Noch nicht umgesetzt: " + schritt["erwartet"])
    return zeilen

for zeile in als_geruest(TESTFALL):
    print(zeile)
```

```python falsch
TESTFALL = {
    "name": "Anmelden und Startseite prüfen",
    "schritte": [
        {"keyword": "Öffne Anmeldeseite", "daten": [], "erwartet": "Anmeldemaske ist sichtbar"},
        {"keyword": "Melde An", "daten": ["anna", "${PASSWORT}"], "erwartet": "Startseite wird geladen"},
        {"keyword": "Startseite Sollte Begrüßen", "daten": ["anna"], "erwartet": "Willkommen anna"},
    ],
}

def als_geruest(testfall):
    zeilen = ["*** Test Cases ***", testfall["name"]]
    for schritt in testfall["schritte"]:
        zeilen.append("    " + " ".join([schritt["keyword"]] + schritt["daten"]))
    zeilen.append("")
    zeilen.append("*** Keywords ***")
    erledigt = []
    for schritt in testfall["schritte"]:
        if schritt["keyword"] in erledigt:
            continue
        erledigt.append(schritt["keyword"])
        zeilen.append(schritt["keyword"])
        if schritt["daten"]:
            namen = []
            for nummer in range(1, len(schritt["daten"]) + 1):
                namen.append("${wert" + str(nummer) + "}")
            zeilen.append("    [Arguments]    " + " ".join(namen))
        zeilen.append("    Fail    Noch nicht umgesetzt: " + schritt["erwartet"])
    return zeilen

for zeile in als_geruest(TESTFALL):
    print(zeile)
```

```python richtig
TESTFALL = {
    "name": "Anmelden und Startseite prüfen",
    "schritte": [
        {"keyword": "Öffne Anmeldeseite", "daten": [], "erwartet": "Anmeldemaske ist sichtbar"},
        {"keyword": "Melde An", "daten": ["anna", "${PASSWORT}"], "erwartet": "Startseite wird geladen"},
        {"keyword": "Startseite Sollte Begrüßen", "daten": ["anna"], "erwartet": "Willkommen anna"},
    ],
}

TRENNER = "    "

def als_geruest(testfall):
    tests = ["*** Test Cases ***", testfall["name"]]
    keywords = ["*** Keywords ***"]
    gesehen = set()
    for schritt in testfall["schritte"]:
        name = schritt["keyword"]
        tests.append(TRENNER + TRENNER.join([name] + schritt["daten"]))
        if name in gesehen:
            continue
        gesehen.add(name)
        keywords.append(name)
        anzahl = len(schritt["daten"])
        if anzahl > 0:
            argumente = ["${wert" + str(i + 1) + "}" for i in range(anzahl)]
            keywords.append(TRENNER + "[Arguments]" + TRENNER + TRENNER.join(argumente))
        keywords.append(TRENNER + "Fail" + TRENNER + "Noch nicht umgesetzt: " + schritt["erwartet"])
    return tests + [""] + keywords

for zeile in als_geruest(TESTFALL):
    print(zeile)
```

```markdown merksatz
Ein guter erster Testfall ist häufig gebraucht, eindeutig prüfbar und braucht keine fremde Hilfe. Jeder Schritt wird ein fachliches Keyword, und das Gerüst läuft rot, bis alles umgesetzt ist.
```

## Testfall beschreiben {id=testfall-beschreiben typ=lokal}

Such dir deinen Testfall aus und beschreib ihn in `robot-lernen/docs/abschlussprojekt.md`:

```text
# Abschlussprojekt: <Name des Testfalls>

Quelle: <Zephyr-Schlüssel oder "eigener Testfall">
Zweck: <was dieser Test absichert, ein Satz>
Vorbedingungen: <Benutzer, Rechte, Daten, die vorher da sein müssen>

| Schritt | Keyword | Daten | Erwartet |
|---|---|---|---|
| 1 | Öffne Anmeldeseite | | Anmeldemaske ist sichtbar |

Aufräumen: <was der Test hinterher entfernen muss>
Selektoren: <welche Elemente du brauchst, mit Selektor aus den DevTools>
```

Sprich den Plan kurz mit jemandem aus dem Team durch, der die Anwendung gut kennt.

```markdown selbstcheck
- Der Testfall braucht keinen Einmal-Code, keine E-Mail und keine zweite Person
- Jeder Schritt hat ein ablesbares erwartetes Ergebnis
- Woher Benutzer und Passwort kommen, ist geklärt, und das Passwort steht nicht in der Datei
- Für jedes Element, das der Test bedient oder prüft, steht ein Selektor in der Liste
- Jemand aus dem Team hat den Plan gesehen
```

```text tipp
Ist ein Testfall in Zephyr sehr lang, nimm für den Anfang nur den ersten sinnvollen Abschnitt, etwa bis zur ersten Prüfung. Den Rest automatisierst du, wenn die Strecke steht.
```

```text tipp
Findest du für ein Element keinen stabilen Selektor, notier es als offene Frage. Oft kann jemand aus der Entwicklung ein Attribut `data-testid` ergänzen.
```

```markdown merksatz
Erst der Plan, dann der Code: Was im Plan fehlt, fehlt später auch im Test.
```

## Gerüst anlegen {id=geruest-anlegen typ=lokal}

Mach aus deinem Plan ein lauffähiges Gerüst:

1. Kopier deine Funktion in ein Skript `werkzeuge/geruest.py` und trag deinen Testfall ein. Statt `print` schreibst du die Zeilen in `tests/06__abschluss/<name>.robot`.
2. Ergänz oben in der Datei `*** Settings ***` mit `Documentation`, der Quelle aus deinem Plan und `Test Tags`.
3. Starte die Suite.

```text
python werkzeuge/geruest.py
robot --outputdir ergebnisse tests/06__abschluss/
```

```markdown selbstcheck
- Die Datei hat Settings, einen Test und einen Abschnitt Keywords
- Der Lauf ist rot mit `Noch nicht umgesetzt: <erstes erwartetes Ergebnis>`
- Der Test liest sich wie der Testfall aus deinem Plan
```

```text tipp
Zum Schreiben der Datei: `with open(pfad, "w", encoding="utf-8") as datei:` und dann `datei.write("\n".join(zeilen) + "\n")`, wie in „Fehler und Dateien“.
```

```text tipp
Der Lauf hält beim ersten roten Keyword an. Meldet er später `Variable '${PASSWORT}' not found.`, leg die Variable wie in „Variablen und Daten“ mit `${PASSWORT: Secret}    %{TESTPASS}` an.
```

```markdown merksatz
Ein rotes Gerüst ist ein guter Anfang: Jede Meldung sagt, welches Keyword als Nächstes dran ist.
```
