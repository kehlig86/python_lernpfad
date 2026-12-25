---
id: s3-b01-l04
titel: Browser Library einrichten
stufe: 3
block: 1
block_titel: Auf dem eigenen Rechner
nummer: 4
dauer_min: 30
version: 1
fuehrt_ein: [rf-browser-einrichten]
braucht: [print, strings, kommentare, variablen, zahlen, rechnen, bool, type, typumwandlung, objekte, methoden, f-strings, listen, index, len, in, listen-aendern, slicing, dict, get, tupel, sets, verschachtelt, vergleiche, bool-logik, if, einrueckung, for, range, while, schleifen-steuerung, zaehlmuster, assert, comprehensions, funktionen, return, parameter, scope, module, eigene-module, exceptions, raise, dateien, with, dateien-schreiben, json, klassen, self, zustand, klassen-design, debugging, venv, pip, rf-testfall, rf-libraries, rf-ausfuehren, rf-log, rf-variablen, rf-listen-dicts, rf-gueltigkeit, rf-umgebungen, rf-keywords, rf-argumente, rf-resources, rf-projekt, rf-kontrollfluss, rf-setup, rf-tags, rf-daten, rf-python-library, rf-library-meldungen, rf-library-klasse, rf-browser, rf-devtools, rf-selektoren, rf-warten, rf-installation, rf-vscode, rf-lokaler-lauf]
ziele:
  - Die Browser Library mit Node.js und rfbrowser init einrichten
  - Browser, Kontext und Seite unterscheiden und einen ersten Browser-Test schreiben
  - Typische Fehler bei der Einrichtung erkennen
---

## Browser, Kontext, Seite {id=browser-kontext-seite typ=info}

Für Tests im Browser nutzt das Team die **Browser Library**. Sie steuert Chromium, Firefox und WebKit über Playwright und braucht dafür **Node.js**. Die Einrichtung hat darum zwei Schritte:

```text
python -m pip install robotframework-browser    # die Library
rfbrowser init                                  # Node-Teile und Browser herunterladen
```

Ein Browser-Test baut drei Ebenen auf:

| Ebene | Keyword | Was es ist |
| --- | --- | --- |
| Browser | `New Browser` | das Programm, etwa Chromium |
| Kontext | `New Context` | eine eigene Sitzung mit eigenen Cookies, wie ein privates Fenster |
| Seite | `New Page` | ein Tab mit einer Adresse |

```robot
*** Settings ***
Library    Browser

*** Test Cases ***
Startseite zeigt Titel
    New Browser    chromium    headless=False
    New Context    viewport={'width': 1280, 'height': 800}
    New Page    https://example.com
    Get Title    ==    Example Domain
    Get Text    h1    ==    Example Domain
```

Das ist derselbe Aufbau wie mit dem Übungsbrowser in Stufe 2. Aus `Library    Uebungsbrowser` wird `Library    Browser`, und hinter `New Page` steht die Adresse einer echten Seite statt einer Übungsdatei. Die Keywords, Selektoren und Prüfoperatoren bleiben gleich, dazu kommen viele weitere.

`headless=False` zeigt das Browserfenster, praktisch beim Schreiben eines Tests. In der Pipeline läuft der Browser unsichtbar, das ist der Standard. `Get Title    ==    Example Domain` holt den Titel und prüft ihn gleich: Das `==` ist ein **Prüfoperator** der Browser Library.

```markdown hintergrund
Mehrere Kontexte in einem Browser sind wie mehrere private Fenster: Ein Test mit Benutzer A und einer mit Benutzer B stören sich nicht, ohne dass der Browser neu startet. Das spart Zeit.

Standardmäßig schließt die Browser Library Seiten und Kontexte, die ein Test geöffnet hat, an seinem Ende. Was im `Suite Setup` geöffnet wurde, bleibt für die ganze Suite.

`Open Browser    https://example.com` erledigt alle drei Ebenen auf einmal. Es ist für schnelle Versuche gedacht. In echten Tests legt man die Ebenen einzeln an, um sie steuern zu können.

`rfbrowser init` lädt mehrere hundert Megabyte. In Firmennetzen braucht es oft einen Proxy, und manchmal stellt die IT die Browser bereit.
```

## Erster Lauf nach der Installation {id=erster-lauf typ=frage}

Ein Kollege hat `robotframework-browser` mit pip installiert und startet sofort einen Test. Robot Framework meldet:

```text
RF-Browser dependencies not found in installation path!
Run `rfbrowser init` to install.
```

Was fehlt?

```text wahl-richtig
Die Node-Teile und Browser: `rfbrowser init` wurde nicht ausgeführt.
```

```text wahl
Die Library ist nicht in `*** Settings ***` eingebunden.
---
Dann hieße die Meldung `No keyword with name 'New Browser' found.` Hier wird die Library gefunden, ihr fehlen aber Teile.
```

```text wahl
Chrome muss auf dem Rechner installiert sein.
---
Die Browser Library bringt eigene Browser mit. Ein installiertes Chrome nutzt sie nicht von selbst.
```

```text wahl
Python ist zu alt für die Browser Library.
---
Dann würde schon `pip install` scheitern. Die Meldung sagt genau, was zu tun ist.
```

```markdown erklaerung
pip installiert nur den Python-Teil. `rfbrowser init` holt Playwright und die Browser dazu, und das braucht Node.js. Nach einem Update der Library gehört `rfbrowser init` erneut dazu.
```

## Wozu ein Kontext? {id=wozu-ein-kontext typ=frage}

Zwei Tests in einer Suite: Der erste meldet sich als Administratorin an, der zweite soll als normaler Benutzer prüfen, dass er die Verwaltung **nicht** sieht. Beide nutzen denselben Browser. Was ist der saubere Weg?

```text wahl-richtig
Jeder Test bekommt mit `New Context` eine eigene Sitzung. Die Anmeldung des ersten wirkt nicht im zweiten.
```

```text wahl
Beide Tests nutzen dieselbe Seite, der zweite meldet sich vorher ab.
---
Das geht, solange das Abmelden klappt. Scheitert es, prüft der zweite Test plötzlich als Administratorin, und das Ergebnis ist falsch grün.
```

```text wahl
Für jeden Test einen neuen Browser starten.
---
Das ist sauber, aber langsam. Ein neuer Kontext trennt die Sitzungen genauso und startet in Sekundenbruchteilen.
```

```markdown erklaerung
Ein Kontext hat eigene Cookies und eigenen Speicher, wie ein privates Fenster. So hängen Tests nicht voneinander ab, und der Browser läuft trotzdem nur einmal.
```

## Browser-Test auf deinem Rechner {id=browser-test-auf-deinem-rechner typ=lokal}

1. Prüf, ob Node.js da ist. Die Antwort sollte eine aktuelle LTS-Version sein; fehlt Node.js, installiere es aus dem Software-Katalog oder von nodejs.org.

```text
node --version
```

2. Installiere die Library in deine venv und richte sie ein:

```text
python -m pip install robotframework-browser
rfbrowser init
```

3. Ergänze `requirements.txt` um `robotframework-browser==` mit der installierten Version. Die zeigt dir:

```text
python -m pip show robotframework-browser
```

4. Leg `tests/erster_browsertest.robot` mit dem Test aus der Erklärung an und starte ihn. Du siehst den Browser kurz aufgehen.

```text
robot -d ergebnisse tests/
```

5. Ergänze am Ende `Take Screenshot` und starte erneut. Im Übungsbrowser war das nur ein Eintrag im Log, jetzt ist es ein Bild.

```markdown selbstcheck
- `rfbrowser init` lief ohne Fehler durch
- Der Test ist grün, und du hast das Browserfenster gesehen
- Im Log ist beim Schritt `Take Screenshot` das Bild der Seite eingebettet
- `requirements.txt` enthält `robotframework` und `robotframework-browser` mit Version
```

```text tipp
`rfbrowser init` scheitert beim Herunterladen? Meist blockiert ein Proxy. Frag, wie euer Team die Browser bereitstellt, oft gibt es dafür eine Einstellung oder ein fertiges Image für die Pipeline.
```

```text tipp
Auf einem Server ohne Bildschirm gibt es kein Fenster. Lass dort `headless=False` weg.
```

```markdown merksatz
Browser Library heißt zwei Installationsschritte: pip für Python, `rfbrowser init` für Node-Teile und Browser. Danach Browser, Kontext, Seite.
```
