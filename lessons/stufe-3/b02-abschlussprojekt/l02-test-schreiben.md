---
id: s3-b02-l02
titel: "Abschlussprojekt: Test schreiben"
stufe: 3
block: 2
block_titel: Abschlussprojekt
nummer: 2
dauer_min: 40
version: 1
art: projekt
fuehrt_ein: []
braucht: [print, strings, kommentare, variablen, zahlen, rechnen, bool, type, typumwandlung, objekte, methoden, f-strings, listen, index, len, in, listen-aendern, slicing, dict, get, tupel, sets, verschachtelt, vergleiche, bool-logik, if, einrueckung, for, range, while, schleifen-steuerung, zaehlmuster, assert, comprehensions, funktionen, return, parameter, scope, module, eigene-module, exceptions, raise, dateien, with, dateien-schreiben, json, klassen, self, zustand, klassen-design, debugging, venv, pip, rf-testfall, rf-libraries, rf-ausfuehren, rf-log, rf-variablen, rf-listen-dicts, rf-gueltigkeit, rf-umgebungen, rf-keywords, rf-argumente, rf-resources, rf-projekt, rf-kontrollfluss, rf-setup, rf-tags, rf-daten, rf-python-library, rf-library-meldungen, rf-library-klasse, rf-browser, rf-devtools, rf-selektoren, rf-warten, rf-installation, rf-vscode, rf-lokaler-lauf, rf-browser-einrichten, rf-pytest]
ziele:
  - Die Keywords des Gerüsts eins nach dem anderen umsetzen, bis der Test grün ist
  - Test, Resource-Datei, Variablen und Selektoren sauber trennen
  - Den eigenen Fortschritt mit einem kleinen Skript sichtbar machen
---

## Vom Gerüst zum grünen Test {id=vom-geruest-zum-gruenen-test typ=info}

Jetzt füllst du das Gerüst. Dabei hilft eine klare Aufteilung:

- Die **Testdatei** in `tests/06__abschluss/` enthält nur fachliche Schritte, so wie im Plan.
- Die **Resource-Datei** in `resources/` enthält die Keywords und oben die Selektoren als Variablen.
- **Adressen und Zeitlimits** kommen aus der Variablendatei aus „Variablen und Daten“, das **Passwort** aus einer Umgebungsvariable.

So sieht das für die Anmeldung auf der Übungsseite aus:

```robot
*** Settings ***
Library    Browser

*** Variables ***
${FELD_BENUTZER}     css=[data-testid="benutzername"]
${FELD_PASSWORT}     css=[data-testid="passwort"]
${KNOPF_ANMELDEN}    css=[data-testid="login-absenden"]

*** Keywords ***
Öffne Anmeldeseite
    New Page    ${BASIS_URL}
    Get Element States    ${KNOPF_ANMELDEN}    contains    visible

Melde An
    [Arguments]    ${benutzer}    ${passwort}
    Fill Text      ${FELD_BENUTZER}    ${benutzer}
    Fill Secret    ${FELD_PASSWORT}    ${passwort}
    Click          ${KNOPF_ANMELDEN}
```

Die Übungsseite nennt ihr Testattribut `data-testid`. In der Anwendung deines Teams kann es anders heißen, etwa `data-test` oder `data-qa`: Das legt das Entwicklungsteam fest, der Selektor ist gleich gebaut.

Das Gerüst verschiebst du Keyword für Keyword aus der Testdatei in die Resource-Datei. Aus `${wert1}` werden dabei sprechende Namen wie `${benutzer}`. Nach jedem Keyword startest du den Test:

```text
robot --outputdir ergebnisse --variablefile variablen/umgebungen.py:dev --test "Anmelden und Startseite prüfen" tests/
```

Die Meldung zeigt jedes Mal das nächste `Noch nicht umgesetzt`, bis der Test grün ist.

```markdown hintergrund
Jedes Keyword endet am besten mit einer Prüfung, dass es seine Arbeit getan hat, wie `Get Element States … contains visible` oben. Scheitert der Test später, zeigt das Log dann genau, in welchem Schritt es klemmt.

Brauchst du Logik, die in Robot-Code umständlich wäre, etwa eine Nummer aus einem Text holen, schreib sie in eine Library wie in „Eigene Python-Libraries“ und teste sie mit pytest wie in „Auf dem eigenen Rechner“.
```

## Wohin gehört der Selektor? {id=wohin-gehoert-der-selektor typ=frage}

Der Knopf „Speichern“ bekommt in der nächsten Version der Anwendung ein neues Attribut. Wo sollte sein Selektor stehen, damit die Änderung wenig Arbeit macht?

```text wahl-richtig
Einmal als Variable oben in der Resource-Datei, etwa `${KNOPF_SPEICHERN}`.
```

```text wahl
Direkt in jedem Test, der speichert, damit man ihn beim Lesen sofort sieht.
---
Dann änderst du ihn in jedem dieser Tests. Übersieht man einen, ist genau dieser Test rot.
```

```text wahl
In der Variablendatei für die Umgebungen.
---
Die Variablendatei enthält, was sich zwischen DEV und TEST unterscheidet. Ein Selektor ist in allen Umgebungen gleich und gehört zu den Keywords, die ihn nutzen.
```

```markdown erklaerung
An einer Stelle geändert, überall wirksam: Das ist der Grund für Variablen in der Resource-Datei. Der Test selbst bleibt frei von technischen Details und liest sich wie der Testfall.
```

## Was ist noch offen? {id=was-ist-noch-offen typ=schreiben}

Bei mehreren Keywords verliert man leicht den Überblick. Ein kleines Skript zeigt, welche noch nicht umgesetzt sind.

**Aufgabe:** Schreib `keyword_stand(text)`. Die Funktion liest den Text einer `.robot`-Datei und gibt ein Dictionary zurück: für jedes Keyword aus dem Abschnitt `*** Keywords ***` den Namen und `True`, wenn in seinen Zeilen `Noch nicht umgesetzt` vorkommt, sonst `False`.

- Ein Abschnitt beginnt mit einer Zeile, die mit `***` anfängt, und endet mit dem nächsten.
- Im Abschnitt Keywords ist jede nicht leere Zeile ohne Einrückung ein neuer Keyword-Name. Eingerückte Zeilen gehören zum Keyword davor.

Die Ausgabe:

```text
2 von 3 Keywords offen: Melde An, Startseite Sollte Begrüßen
```

```python start
SUITE = """*** Test Cases ***
Anmelden und Startseite prüfen
    Öffne Anmeldeseite
    Melde An    anna    ${PASSWORT}
    Startseite Sollte Begrüßen    anna

*** Keywords ***
Öffne Anmeldeseite
    New Page    ${BASIS_URL}
    Get Element States    ${KNOPF_ANMELDEN}    contains    visible
Melde An
    [Arguments]    ${wert1}    ${wert2}
    Fail    Noch nicht umgesetzt: Startseite wird geladen
Startseite Sollte Begrüßen
    [Arguments]    ${wert1}
    Fail    Noch nicht umgesetzt: Willkommen anna
"""

# Dein Code: keyword_stand(text)

stand = keyword_stand(SUITE)
offen = [name for name in stand if stand[name]]
print(f"{len(offen)} von {len(stand)} Keywords offen: {', '.join(offen)}")
```

```text tipp
Merk dir zwei Dinge, während du `text.splitlines()` durchgehst: ob du gerade im Abschnitt Keywords bist und wie das aktuelle Keyword heißt. Bei einer Zeile mit `***` am Anfang prüfst du mit `"Keywords" in zeile`, welcher Abschnitt beginnt.
```

```text tipp
Eine eingerückte Zeile erkennst du an `zeile.startswith(" ")`. Steht darin `Noch nicht umgesetzt`, setzt du für das aktuelle Keyword `True`.
```

```python check
zeilen = [z.strip() for z in ausgabe.splitlines() if z.strip()]
pruefe(zeilen == ["2 von 3 Keywords offen: Melde An, Startseite Sollte Begrüßen"], f"Die Ausgabe passt noch nicht: {zeilen}")
probe = """*** Test Cases ***
Offener Test
    # Noch nicht umgesetzt
    Melde An

*** Keywords ***
Melde An

    Fill Text    a    b
*** Variables ***
${X}    Noch nicht umgesetzt
"""
pruefe(keyword_stand(probe) == {"Melde An": False}, f"Nur der Abschnitt Keywords zählt, und er endet beim nächsten ***. Ergebnis: {keyword_stand(probe)}")
pruefe(keyword_stand("*** Test Cases ***\nT\n    Log    x\n") == {}, "Ohne Abschnitt Keywords gibt es ein leeres Dictionary.")
```

```python loesung
SUITE = """*** Test Cases ***
Anmelden und Startseite prüfen
    Öffne Anmeldeseite
    Melde An    anna    ${PASSWORT}
    Startseite Sollte Begrüßen    anna

*** Keywords ***
Öffne Anmeldeseite
    New Page    ${BASIS_URL}
    Get Element States    ${KNOPF_ANMELDEN}    contains    visible
Melde An
    [Arguments]    ${wert1}    ${wert2}
    Fail    Noch nicht umgesetzt: Startseite wird geladen
Startseite Sollte Begrüßen
    [Arguments]    ${wert1}
    Fail    Noch nicht umgesetzt: Willkommen anna
"""

def keyword_stand(text):
    stand = {}
    im_abschnitt = False
    aktuell = None
    for zeile in text.splitlines():
        if zeile.startswith("***"):
            im_abschnitt = "Keywords" in zeile
            aktuell = None
        elif not im_abschnitt or zeile.strip() == "":
            continue
        elif not zeile.startswith(" "):
            aktuell = zeile.strip()
            stand[aktuell] = False
        elif aktuell is not None and "Noch nicht umgesetzt" in zeile:
            stand[aktuell] = True
    return stand

stand = keyword_stand(SUITE)
offen = [name for name in stand if stand[name]]
print(f"{len(offen)} von {len(stand)} Keywords offen: {', '.join(offen)}")
```

```python falsch
SUITE = """*** Test Cases ***
Anmelden und Startseite prüfen
    Öffne Anmeldeseite
    Melde An    anna    ${PASSWORT}
    Startseite Sollte Begrüßen    anna

*** Keywords ***
Öffne Anmeldeseite
    New Page    ${BASIS_URL}
    Get Element States    ${KNOPF_ANMELDEN}    contains    visible
Melde An
    [Arguments]    ${wert1}    ${wert2}
    Fail    Noch nicht umgesetzt: Startseite wird geladen
Startseite Sollte Begrüßen
    [Arguments]    ${wert1}
    Fail    Noch nicht umgesetzt: Willkommen anna
"""

def keyword_stand(text):
    stand = {}
    aktuell = None
    for zeile in text.splitlines():
        if zeile.startswith("***") or zeile.strip() == "":
            continue
        if not zeile.startswith(" "):
            aktuell = zeile.strip()
            stand[aktuell] = False
        elif "Noch nicht umgesetzt" in zeile:
            stand[aktuell] = True
    return stand

stand = keyword_stand(SUITE)
offen = [name for name in stand if stand[name]]
print(f"{len(offen)} von {len(stand)} Keywords offen: {', '.join(offen)}")
```

```python falsch
SUITE = """*** Test Cases ***
Anmelden und Startseite prüfen
    Öffne Anmeldeseite
    Melde An    anna    ${PASSWORT}
    Startseite Sollte Begrüßen    anna

*** Keywords ***
Öffne Anmeldeseite
    New Page    ${BASIS_URL}
    Get Element States    ${KNOPF_ANMELDEN}    contains    visible
Melde An
    [Arguments]    ${wert1}    ${wert2}
    Fail    Noch nicht umgesetzt: Startseite wird geladen
Startseite Sollte Begrüßen
    [Arguments]    ${wert1}
    Fail    Noch nicht umgesetzt: Willkommen anna
"""

def keyword_stand(text):
    stand = {}
    im_abschnitt = False
    aktuell = None
    for zeile in text.splitlines():
        if zeile.startswith("*** Keywords"):
            im_abschnitt = True
        elif not im_abschnitt or zeile.strip() == "":
            continue
        elif not zeile.startswith(" "):
            aktuell = zeile.strip()
            stand[aktuell] = False
        elif "Noch nicht umgesetzt" in zeile:
            stand[aktuell] = True
    return stand

stand = keyword_stand(SUITE)
offen = [name for name in stand if stand[name]]
print(f"{len(offen)} von {len(stand)} Keywords offen: {', '.join(offen)}")
```

```python richtig
SUITE = """*** Test Cases ***
Anmelden und Startseite prüfen
    Öffne Anmeldeseite
    Melde An    anna    ${PASSWORT}
    Startseite Sollte Begrüßen    anna

*** Keywords ***
Öffne Anmeldeseite
    New Page    ${BASIS_URL}
    Get Element States    ${KNOPF_ANMELDEN}    contains    visible
Melde An
    [Arguments]    ${wert1}    ${wert2}
    Fail    Noch nicht umgesetzt: Startseite wird geladen
Startseite Sollte Begrüßen
    [Arguments]    ${wert1}
    Fail    Noch nicht umgesetzt: Willkommen anna
"""

def keyword_stand(text):
    abschnitt = ""
    zeilen_pro_keyword = {}
    name = ""
    for zeile in text.splitlines():
        if zeile.startswith("***"):
            abschnitt = zeile
            continue
        if "Keywords" not in abschnitt or not zeile.strip():
            continue
        if zeile[0] != " ":
            name = zeile.strip()
            zeilen_pro_keyword[name] = []
        else:
            zeilen_pro_keyword[name].append(zeile)
    stand = {}
    for name, inhalt in zeilen_pro_keyword.items():
        stand[name] = "Noch nicht umgesetzt" in "\n".join(inhalt)
    return stand

stand = keyword_stand(SUITE)
offen = [name for name in stand if stand[name]]
print(f"{len(offen)} von {len(stand)} Keywords offen: {', '.join(offen)}")
```

```markdown merksatz
Der Test erzählt den Ablauf, die Resource-Datei weiß, wie es technisch geht. Setz ein Keyword nach dem anderen um und starte nach jedem.
```

## Keywords umsetzen {id=keywords-umsetzen typ=lokal}

Füll dein Gerüst aus der ersten Lektion des Abschlussprojekts:

1. Leg `resources/<fachgebiet>.resource` an, mit `Library    Browser` und den Selektoren aus deinem Plan als Variablen.
2. Verschieb das erste Keyword aus der Testdatei dorthin, setz es um und binde die Resource-Datei im Test ein.
3. Starte nur deinen Test mit `--test`. Ist das Keyword grün, nimm das nächste.
4. Lass dein Skript aus der Aufgabe zwischendurch über Testdatei und Resource-Datei laufen.

```markdown selbstcheck
- Die Testdatei enthält keine Selektoren und keine Adressen
- Kein Keyword enthält noch `Noch nicht umgesetzt`, dein Skript meldet `0 von …`
- Die Argumente haben sprechende Namen statt `${wert1}`
- Jedes Keyword endet mit einer Prüfung
```

```text tipp
Arbeite mit `headless=False` in `New Browser`, solange du schreibst. So siehst du, wo der Test hängt. Vor der Pipeline nimmst du es wieder heraus.
```

```text tipp
Klemmt ein Schritt, öffne `ergebnisse/log.html` und klapp das rote Keyword auf. Der Screenshot im Teardown („Ablauf und Organisation“) zeigt, was die Seite in dem Moment angezeigt hat.
```

```markdown merksatz
Kleine Schritte, jedes Mal ein Lauf: So weißt du immer, welche Änderung einen Fehler gebracht hat.
```

## Grün auf DEV {id=gruen-auf-dev typ=lokal}

Bring den ganzen Test auf DEV zum Laufen:

1. Setz die Umgebungsvariable für das Passwort und starte mit `--variablefile variablen/umgebungen.py:dev`.
2. Öffne das Log und geh den Test Schritt für Schritt durch.
3. Speichere deinen Stand in Git, auf einem eigenen Branch, wenn euer Team so arbeitet.

```markdown selbstcheck
- Der Test ist auf DEV grün
- Im Log steht beim Passwort `<secret>` und nicht der Wert
- Ein Kollege versteht den Test, ohne die Resource-Datei zu öffnen
- Dein Stand ist in Git gespeichert
```

```text tipp
Wie ihr Branches, Merge Requests und Reviews organisiert, klärt ihr im Team. Diese Lektion setzt nur voraus, dass dein Projekt in Git liegt.
```

```text tipp
Grün beim ersten Lauf ist schön, aber noch kein Beweis. Ob der Test zuverlässig ist, prüfst du in der nächsten Lektion.
```

```markdown merksatz
Ein grüner Test, den das Team lesen kann, ist mehr wert als ein cleverer, den nur du verstehst.
```
