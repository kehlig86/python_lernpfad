---
id: s2-b01-l05
titel: Log und Report lesen
stufe: 2
block: 1
block_titel: Robot zum Laufen bringen
nummer: 5
dauer_min: 30
version: 1
fuehrt_ein: [rf-log]
braucht: [print, strings, kommentare, variablen, zahlen, rechnen, bool, type, typumwandlung, objekte, methoden, f-strings, listen, index, len, in, listen-aendern, slicing, dict, get, tupel, sets, verschachtelt, vergleiche, bool-logik, if, einrueckung, for, range, while, schleifen-steuerung, zaehlmuster, assert, comprehensions, funktionen, return, parameter, scope, module, eigene-module, exceptions, raise, dateien, with, dateien-schreiben, json, klassen, self, zustand, klassen-design, debugging, venv, pip, rf-installation, rf-testfall, rf-ausfuehren, rf-projekt]
ziele:
  - Wissen, wofür report.html, log.html und output.xml da sind
  - Im Log einen roten Test bis zum scheiternden Keyword aufklappen und die Meldung finden
  - Zahlen und rote Tests aus output.xml mit Python auslesen
---

## Drei Dateien nach jedem Lauf {id=drei-dateien typ=info}

Nach jedem Lauf schreibt Robot Framework drei Dateien:

| Datei | Für wen | Was drinsteht |
| --- | --- | --- |
| `report.html` | alle, auch ohne Testwissen | Überblick: wie viele Tests grün und rot, pro Suite und Tag. Grüner Hintergrund, wenn alles passt, roter sonst |
| `log.html` | wer einen Fehler sucht | jeder Test mit jedem Keyword, seinen Argumenten, Meldungen und Zeiten, zum Aufklappen |
| `output.xml` | Werkzeuge | alles in maschinenlesbarer Form. Aus ihr entstehen die beiden HTML-Dateien |

Der übliche Weg bei einem roten Test: im Report auf den Test klicken, das öffnet das Log an der richtigen Stelle. Dort klappst du den Test auf, bis du beim roten Keyword bist. Daneben stehen seine Argumente und die Fehlermeldung.

Meldungen haben Stufen wie in Python: `TRACE`, `DEBUG`, `INFO`, `WARN`, `ERROR`. Normal zeigt das Log ab `INFO`. Mit `robot --loglevel DEBUG` siehst du mehr. Eine Meldung mit `WARN` oder `ERROR` erscheint zusätzlich ganz oben im Log unter „Test Execution Errors“, der Test bleibt aber grün.

```markdown hintergrund
Mit `rebot` erzeugst du Log und Report neu aus einer `output.xml`, ohne die Tests noch einmal laufen zu lassen. `rebot lauf1/output.xml lauf2/output.xml` fasst mehrere Läufe zu einem Bericht zusammen, etwa Tests aus verschiedenen Pipeline-Stufen.

Das Log kann groß werden. `--removekeywords passed` entfernt die Details grüner Tests und hält es schlank. Für Fehlersuche lässt man es weg.
```

## Wo stehen die Argumente? {id=wo-stehen-die-argumente typ=frage}

Ein Test ist rot mit der Meldung `Anmelden != Dashboard`. Du willst sehen, mit welchen Werten `Should Be Equal` aufgerufen wurde und was die Schritte davor geloggt haben. Wo geht das am bequemsten?

```text wahl-richtig
In `log.html`: den Test aufklappen, dann das rote Keyword.
```

```text wahl
In `report.html`: dort stehen alle Keywords mit Argumenten.
---
Der Report zeigt pro Test nur Ergebnis und Meldung. Für die Schritte führt er dich ins Log.
```

```text wahl
In der Konsole: dort steht jeder Schritt.
---
Die Konsole zeigt pro Test nur PASS oder FAIL und die Fehlermeldung, keine einzelnen Schritte.
```

```text wahl
Nirgends, dafür muss man den Test mit `--loglevel DEBUG` erneut laufen lassen.
---
Argumente und Meldungen ab `INFO` stehen schon im normalen Log. `DEBUG` braucht man nur für zusätzliche Details.
```

```markdown erklaerung
Das Log ist zum Fehlersuchen da: Jedes Keyword lässt sich aufklappen, mit Argumenten, Meldungen und Dauer. Die Werte stehen auch in `output.xml`, aber dort sucht man sie nicht mit den Augen.
```

## Eine Warnung im Test {id=eine-warnung-im-test typ=frage}

Was passiert bei diesem Test?

```robot
*** Test Cases ***
Antwortzeit prüfen
    Log    Antwort brauchte 2300 ms    level=WARN
    Should Be True    ${2300} < ${5000}
```

```text wahl-richtig
Der Test ist grün, die Warnung steht im Log beim Keyword und zusätzlich oben unter „Test Execution Errors“.
```

```text wahl
Der Test ist rot, weil eine Warnung geloggt wurde.
---
Eine Warnung ist nur eine Meldung. Rot wird ein Test erst, wenn ein Keyword scheitert.
```

```text wahl
Der Test ist grün, die Warnung sieht man nur mit `--loglevel DEBUG`.
---
`WARN` liegt über `INFO` und erscheint immer, auch in der Konsole.
```

```markdown erklaerung
`Should Be True` ist erfüllt, der Test also grün. Warnungen sammelt Robot Framework zusätzlich oben im Log und zeigt sie in der Konsole an. So fallen langsame Antworten auf, ohne dass der Test gleich rot wird.
```

## Zahlen aus output.xml {id=zahlen-aus-output-xml typ=schreiben}

Für den Team-Chat soll ein Skript nach dem Lauf eine kurze Zusammenfassung aus `output.xml` erzeugen. So sieht ein gekürztes `output.xml` aus:

```text
<robot>
  <suite name="Tests">
    <test name="Login scheitert">
      <kw name="Log"><status status="PASS"/></kw>
      <kw name="Should Be Equal"><status status="FAIL">Anmelden != Dashboard</status></kw>
      <status status="FAIL">Anmelden != Dashboard</status>
    </test>
    …
  </suite>
  <statistics>
    <total><stat pass="2" fail="1" skip="0">All Tests</stat></total>
  </statistics>
</robot>
```

Jeder Test hat **direkt unter sich** ein `<status>` mit seinem Ergebnis. Die Keywords haben eigene `<status>`-Elemente.

**Aufgabe:** Schreib `zusammenfassung(xml_text)`. Sie liest die Zahlen aus `statistics/total/stat` und gibt eine Liste von Zeilen zurück: zuerst `<pass> grün, <fail> rot, <skip> übersprungen`, dann für jeden roten Test `<name>: <meldung>`. Gib die Zeilen für `OUTPUT` aus:

```text
2 grün, 1 rot, 0 übersprungen
Login scheitert: Anmelden != Dashboard
```

```python start
import xml.etree.ElementTree as ET

OUTPUT = """<robot generator="Robot 7.1.1 (Python 3.12.3 on linux)">
<suite name="Tests">
<test name="Login klappt">
<kw name="Log"><status status="PASS"/></kw>
<status status="PASS"/>
</test>
<test name="Login scheitert">
<kw name="Log"><status status="PASS"/></kw>
<kw name="Should Be Equal"><status status="FAIL">Anmelden != Dashboard</status></kw>
<status status="FAIL">Anmelden != Dashboard</status>
</test>
<test name="Suche findet etwas">
<kw name="Log"><status status="PASS"/></kw>
<status status="PASS"/>
</test>
<status status="FAIL"/>
</suite>
<statistics>
<total>
<stat pass="2" fail="1" skip="0">All Tests</stat>
</total>
</statistics>
</robot>"""
# Dein Code
```

```text tipp
`wurzel = ET.fromstring(xml_text)` macht aus dem Text einen Baum. `wurzel.find("statistics/total/stat").get("pass")` liefert die Zahl als Text.
```

```text tipp
`wurzel.iter("test")` liefert alle Tests, auch in Unter-Suiten. `test.find("status")` sucht nur direkt unter dem Test, nicht in den Keywords. `.get("status")` ist das Ergebnis, `.text` die Meldung.
```

```python check
zeilen = [z.strip() for z in ausgabe.splitlines() if z.strip()]
pruefe(zeilen == ["2 grün, 1 rot, 0 übersprungen", "Login scheitert: Anmelden != Dashboard"], f"Die Ausgabe passt noch nicht: {zeilen}")
probe = """<robot><suite name="A"><suite name="B">
<test name="Erster"><kw name="K"><status status="FAIL">kaputt</status></kw><status status="FAIL">kaputt</status></test>
<test name="Zweiter"><kw name="K"><status status="PASS"/></kw><kw name="L"><status status="FAIL">x != y</status></kw><status status="FAIL">x != y</status></test>
<test name="Dritter"><status status="SKIP">später</status></test>
</suite></suite><statistics><total><stat pass="0" fail="2" skip="1">All Tests</stat></total></statistics></robot>"""
ergebnis = zusammenfassung(probe)
pruefe(ergebnis == ["0 grün, 2 rot, 1 übersprungen", "Erster: kaputt", "Zweiter: x != y"], f"Mit verschachtelten Suiten und einem übersprungenen Test kommt {ergebnis!r} heraus.")
```

```python loesung
import xml.etree.ElementTree as ET

OUTPUT = """<robot generator="Robot 7.1.1 (Python 3.12.3 on linux)">
<suite name="Tests">
<test name="Login klappt">
<kw name="Log"><status status="PASS"/></kw>
<status status="PASS"/>
</test>
<test name="Login scheitert">
<kw name="Log"><status status="PASS"/></kw>
<kw name="Should Be Equal"><status status="FAIL">Anmelden != Dashboard</status></kw>
<status status="FAIL">Anmelden != Dashboard</status>
</test>
<test name="Suche findet etwas">
<kw name="Log"><status status="PASS"/></kw>
<status status="PASS"/>
</test>
<status status="FAIL"/>
</suite>
<statistics>
<total>
<stat pass="2" fail="1" skip="0">All Tests</stat>
</total>
</statistics>
</robot>"""

def zusammenfassung(xml_text):
    wurzel = ET.fromstring(xml_text)
    gesamt = wurzel.find("statistics/total/stat")
    zeilen = [f"{gesamt.get('pass')} grün, {gesamt.get('fail')} rot, {gesamt.get('skip')} übersprungen"]
    for test in wurzel.iter("test"):
        status = test.find("status")
        if status.get("status") == "FAIL":
            zeilen.append(f"{test.get('name')}: {status.text}")
    return zeilen

for zeile in zusammenfassung(OUTPUT):
    print(zeile)
```

```python falsch
import xml.etree.ElementTree as ET

OUTPUT = """<robot generator="Robot 7.1.1 (Python 3.12.3 on linux)">
<suite name="Tests">
<test name="Login klappt">
<kw name="Log"><status status="PASS"/></kw>
<status status="PASS"/>
</test>
<test name="Login scheitert">
<kw name="Log"><status status="PASS"/></kw>
<kw name="Should Be Equal"><status status="FAIL">Anmelden != Dashboard</status></kw>
<status status="FAIL">Anmelden != Dashboard</status>
</test>
<test name="Suche findet etwas">
<kw name="Log"><status status="PASS"/></kw>
<status status="PASS"/>
</test>
<status status="FAIL"/>
</suite>
<statistics>
<total>
<stat pass="2" fail="1" skip="0">All Tests</stat>
</total>
</statistics>
</robot>"""

def zusammenfassung(xml_text):
    wurzel = ET.fromstring(xml_text)
    gesamt = wurzel.find("statistics/total/stat")
    zeilen = [f"{gesamt.get('pass')} grün, {gesamt.get('fail')} rot, {gesamt.get('skip')} übersprungen"]
    for test in wurzel.iter("test"):
        status = test.find(".//status")
        if status.get("status") == "FAIL":
            zeilen.append(f"{test.get('name')}: {status.text}")
    return zeilen

for zeile in zusammenfassung(OUTPUT):
    print(zeile)
```

```python falsch
import xml.etree.ElementTree as ET

OUTPUT = """<robot generator="Robot 7.1.1 (Python 3.12.3 on linux)">
<suite name="Tests">
<test name="Login klappt">
<kw name="Log"><status status="PASS"/></kw>
<status status="PASS"/>
</test>
<test name="Login scheitert">
<kw name="Log"><status status="PASS"/></kw>
<kw name="Should Be Equal"><status status="FAIL">Anmelden != Dashboard</status></kw>
<status status="FAIL">Anmelden != Dashboard</status>
</test>
<test name="Suche findet etwas">
<kw name="Log"><status status="PASS"/></kw>
<status status="PASS"/>
</test>
<status status="FAIL"/>
</suite>
<statistics>
<total>
<stat pass="2" fail="1" skip="0">All Tests</stat>
</total>
</statistics>
</robot>"""

def zusammenfassung(xml_text):
    wurzel = ET.fromstring(xml_text)
    gesamt = wurzel.find("statistics/total/stat")
    zeilen = [f"{gesamt.get('pass')} grün, {gesamt.get('fail')} rot, {gesamt.get('skip')} übersprungen"]
    for test in wurzel.find("suite").findall("test"):
        status = test.find("status")
        if status.get("status") == "FAIL":
            zeilen.append(f"{test.get('name')}: {status.text}")
    return zeilen

for zeile in zusammenfassung(OUTPUT):
    print(zeile)
```

```python richtig
import xml.etree.ElementTree as ET

OUTPUT = """<robot generator="Robot 7.1.1 (Python 3.12.3 on linux)">
<suite name="Tests">
<test name="Login klappt">
<kw name="Log"><status status="PASS"/></kw>
<status status="PASS"/>
</test>
<test name="Login scheitert">
<kw name="Log"><status status="PASS"/></kw>
<kw name="Should Be Equal"><status status="FAIL">Anmelden != Dashboard</status></kw>
<status status="FAIL">Anmelden != Dashboard</status>
</test>
<test name="Suche findet etwas">
<kw name="Log"><status status="PASS"/></kw>
<status status="PASS"/>
</test>
<status status="FAIL"/>
</suite>
<statistics>
<total>
<stat pass="2" fail="1" skip="0">All Tests</stat>
</total>
</statistics>
</robot>"""

def zusammenfassung(xml_text):
    wurzel = ET.fromstring(xml_text)
    stat = wurzel.find("statistics/total/stat").attrib
    rot = [test for test in wurzel.iter("test") if test.find("status").get("status") == "FAIL"]
    kopf = f"{stat['pass']} grün, {stat['fail']} rot, {stat['skip']} übersprungen"
    return [kopf] + [f"{t.get('name')}: {t.find('status').text}" for t in rot]

for zeile in zusammenfassung(OUTPUT):
    print(zeile)
```

```markdown merksatz
`output.xml` ist die Quelle für alles: Log, Report und eigene Auswertungen. Das Ergebnis eines Tests steht im `<status>` direkt unter dem Test.
```

## Log und Report auf deinem Rechner {id=log-und-report typ=lokal}

Ändere in `tests/01__einstieg/erster_test.robot` den Test `Absichtlich rot` wieder so, dass er scheitert (`Should Be Equal    ${1}    ${2}`), und ergänze einen dritten Test mit einer Warnung:

```robot
*** Test Cases ***
Antwortzeit prüfen
    Log    Antwort brauchte 2300 ms    level=WARN
    Should Be True    ${2300} < ${5000}
```

Starte `robot --outputdir ergebnisse tests/` und öffne `ergebnisse/report.html` im Browser. Dann:

1. Klick im Report auf den roten Test. Das Log öffnet sich an seiner Stelle.
2. Klapp ihn auf, bis du das rote `Should Be Equal` siehst, mit Argumenten und Meldung.
3. Scroll im Log nach oben zu „Test Execution Errors“.
4. Starte noch einmal mit `--loglevel DEBUG` und vergleiche, was im Log dazukommt.

```markdown selbstcheck
- Der Report hat einen roten Hintergrund, weil ein Test rot ist
- Im Log siehst du beim roten Keyword seine Argumente und die Meldung `1 != 2`
- Die Warnung steht im Log oben unter „Test Execution Errors“, der Test `Antwortzeit prüfen` ist grün
- Mit `--loglevel DEBUG` zeigt das Log zusätzliche Meldungen
```

```text tipp
Der Browser zeigt `log.html` leer an? Manche Firmenbrowser blockieren Skripte in lokalen Dateien. Probier einen anderen Browser, oder öffne die Datei über die Vorschau in VS Code.
```

```text tipp
Der Abschnitt „Test Execution Errors“ fehlt? Dann gab es keine Warnung: Prüfe, ob vor `level=WARN` mindestens zwei Leerzeichen stehen.
```

```markdown merksatz
Ein roter Test wird so untersucht: Report, Klick auf den Test, im Log bis zum roten Keyword aufklappen, Argumente und Meldung lesen.
```
