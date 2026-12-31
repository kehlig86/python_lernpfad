---
titel: "Abschluss: Sitzen die Grundlagen?"
dauer_min: 20
version: 2
art: abschluss
ziele:
  - Werte aus einer Konfiguration umwandeln und damit rechnen
  - Entscheiden, ob der Test oder die Anwendung falsch liegt, und den Test reparieren
  - Einen IndexError deuten und die Ursache reparieren
  - Einen roten Test so beschreiben, dass andere ihn nachstellen können
---

## Vier Aufgaben, eine Empfehlung {id=vier-aufgaben typ=info}

Hier prüfst du, ob die Grundlagen sitzen, bevor es mit eigenen Web-Tests weitergeht. Jede der vier Aufgaben gehört zu einem Block: „Wie Python tickt“, „Dein erster Robot-Test“, „Datenstrukturen“ und „Tests starten und Fehler finden“.

Tipps gibt es wie immer, sie kosten nichts. Nur mit der Musterlösung zählt eine Aufgabe als nicht gelöst. Am Ende siehst du pro Block, was gesessen hat. Sonst empfiehlt der Abschluss, einen Block zu wiederholen. Gesperrt wird nichts, du entscheidest.

## Wartezeit aus der Konfiguration {id=wartezeit-aus-der-konfiguration typ=schreiben block=wie-python-tickt}

Ein Testskript liest Timeout und Anzahl der Versuche aus einer Konfiguration. Beide Werte kommen als Text an, der Timeout mit Leerzeichen.

**Aufgabe:** Berechne die gesamte Wartezeit als Timeout mal Versuche und gib sie aus:

- Ausgabe genau `Wartezeit: 90 Sekunden` für die Werte unten
- rechne mit den Variablen, damit es auch mit anderen Werten stimmt

```python start-einstieg
timeout_text = " 30 "
versuche_text = "3"
timeout = ___(timeout_text)
versuche = ___(versuche_text)
print(f"Wartezeit: {___} Sekunden")
```

```python start
timeout_text = " 30 "
versuche_text = "3"
```

```text tipp
Beide Werte sind Text. Erst wenn sie Zahlen sind, kann Python damit rechnen. Welche Funktion macht aus Text eine ganze Zahl?
```

```text tipp
`int(" 30 ")` ergibt 30, die Leerzeichen stören dabei nicht. In die geschweiften Klammern gehört die Rechnung: `timeout * versuche`.
```

```python check
pruefe("Wartezeit: 90 Sekunden" in ausgabe.splitlines(), f"Erwartet ist die Zeile Wartezeit: 90 Sekunden. Ausgegeben: {ausgabe.strip() or '(nichts)'}")
anders = nochmal(timeout_text=" 10 ", versuche_text="4")
pruefe("Wartezeit: 40 Sekunden" in anders.ausgabe.splitlines(), "Mit Timeout 10 und 4 Versuchen müsste Wartezeit: 40 Sekunden erscheinen. Rechne mit den Variablen statt mit festen Zahlen.")
```

```python loesung
timeout_text = " 30 "
versuche_text = "3"
timeout = int(timeout_text)
versuche = int(versuche_text)
print(f"Wartezeit: {timeout * versuche} Sekunden")
```

```python richtig
timeout_text = " 30 "
versuche_text = "3"
wartezeit = int(timeout_text) * int(versuche_text)
print(f"Wartezeit: {wartezeit} Sekunden")
```

```python richtig
timeout_text = " 30 "
versuche_text = "3"
print("Wartezeit:", int(timeout_text) * int(versuche_text), "Sekunden")
```

```markdown merksatz
Werte aus Konfigurationen kommen als Text. Erst umwandeln, dann rechnen: `int(" 30 ")` ist 30, `" 30 " * 3` ist dreimal der Text.
```

```python falsch
timeout_text = " 30 "
versuche_text = "3"
print("Wartezeit: 90 Sekunden")
```

```python falsch
timeout_text = " 30 "
versuche_text = "3"
print(f"Wartezeit: {timeout_text.strip() * 3} Sekunden")
```

## Der rote Warenkorb {id=der-rote-warenkorb typ=bug sprache=robot block=dein-erster-robot-test}

Der Test prüft die Summe im Warenkorb und ist rot. Entscheide zuerst, wer recht hat: Rechne die Preise auf der Seite nach und vergleiche mit der Meldung.

**Aufgabe:** Liegt der Fehler im Test, repariere ihn. Er soll weiter Titel und Summe prüfen.

```robot start
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Summe im Warenkorb stimmt
    New Page     warenkorb.html
    Get Title    ==    Shop - Warenkorb
    Get Text     id=summe    ==    54 EUR
```

```robot beilage warenkorb.html
<html><head><title>Shop - Warenkorb</title></head><body>
<h1>Warenkorb</h1>
<ul id="artikel">
  <li class="artikel" data-testid="artikel">Buch <span class="preis">12 EUR</span></li>
  <li class="artikel" data-testid="artikel">Stift <span class="preis">3 EUR</span></li>
  <li class="artikel" data-testid="artikel">Lampe <span class="preis">40 EUR</span></li>
</ul>
<p>Summe: <strong id="summe" data-testid="summe">55 EUR</strong></p>
<button class="btn" data-testid="gutschein">Gutschein einlösen</button>
<button class="btn btn-primary" data-testid="kasse">Zur Kasse</button>
</body></html>
```

```text tipp
Auf der Seite stehen drei Artikel: 12 EUR, 3 EUR und 40 EUR. Welche Summe ist richtig, die auf der Seite oder die im Test?
```

```text tipp
Die Seite rechnet richtig: 12 + 3 + 40 sind 55. Also erwartet der Test den falschen Wert. Ändere nur, was hinter `==` steht.
```

```python check
pruefe(len(tests) == 1, f"Es soll bei einem Test bleiben. Gefunden: {namen()}")
pruefe(alle_gruen(), f"Der Test ist noch rot: {tests[0]['message']}")
pruefe(rote_auf("warenkorb.html", {">55 EUR<": ">54 EUR<"}), "Rechnet die Seite falsch, wäre dein Test trotzdem grün. Prüf die ganze Summe mit ==.")
pruefe(rote_auf("warenkorb.html", {"<title>Shop - Warenkorb": "<title>Wartung"}), "Der Test soll weiter den Titel prüfen.")
```

```robot loesung
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Summe im Warenkorb stimmt
    New Page     warenkorb.html
    Get Title    ==    Shop - Warenkorb
    Get Text     id=summe    ==    55 EUR
```

```robot richtig
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Summe im Warenkorb stimmt
    New Page     warenkorb.html
    Get Text     id=summe    ==    55 EUR
    Get Title    ==    Shop - Warenkorb
```

```robot falsch
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Summe im Warenkorb stimmt
    New Page     warenkorb.html
    Get Title    ==    Shop - Warenkorb
```

```robot falsch
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Summe im Warenkorb stimmt
    New Page     warenkorb.html
    Get Title    ==    Shop - Warenkorb
    Get Text     id=summe    contains    EUR
```

```robot falsch
*** Settings ***
Library    Uebungsbrowser    timeout=2s

*** Test Cases ***
Summe im Warenkorb stimmt
    New Page     warenkorb.html
    Get Text     id=summe    ==    55 EUR
```

```markdown merksatz
Erst entscheiden, dann ändern: Stimmt die Anwendung, reparierst du den Test. Stimmt der Test, meldest du den Fehler.
```

## Die letzte Umgebung {id=die-letzte-umgebung typ=bug block=datenstrukturen}

Das Skript soll die letzte Umgebung aus der Liste nehmen und ihre Adresse ausgeben. Es stürzt ab.

**Aufgabe:** Führe den Code aus und lies die Fehlermeldung. Repariere ihn dann:

- Ausgabe `PROD https://shop.test` für die Daten unten
- es soll immer die letzte Umgebung der Liste sein, auch wenn die Liste kürzer oder länger wird

```text tipp
Die Meldung heißt `IndexError: list index out of range`: Diese Position gibt es nicht. Python zählt ab 0.
```

```text tipp
Mit einem negativen Index zählst du von hinten: `-1` ist das letzte Element.
```

```python start
umgebungen = ["DEV", "QA", "PROD"]
adressen = {"DEV": "https://dev.shop.test", "QA": "https://qa.shop.test", "PROD": "https://shop.test"}
letzte = umgebungen[3]
print(letzte, adressen[letzte])
```

```python check
pruefe("PROD https://shop.test" in ausgabe.splitlines(), f"Erwartet ist PROD https://shop.test. Ausgegeben: {ausgabe.strip() or '(nichts)'}")
kuerzer = nochmal(umgebungen=["DEV", "QA"])
pruefe("QA https://qa.shop.test" in kuerzer.ausgabe.splitlines(), "Mit nur DEV und QA in der Liste müsste QA erscheinen. Nimm das letzte Element, egal wie lang die Liste ist.")
```

```python loesung
umgebungen = ["DEV", "QA", "PROD"]
adressen = {"DEV": "https://dev.shop.test", "QA": "https://qa.shop.test", "PROD": "https://shop.test"}
letzte = umgebungen[-1]
print(letzte, adressen[letzte])
```

```python richtig
umgebungen = ["DEV", "QA", "PROD"]
adressen = {"DEV": "https://dev.shop.test", "QA": "https://qa.shop.test", "PROD": "https://shop.test"}
letzte = umgebungen[len(umgebungen) - 1]
print(letzte, adressen[letzte])
```

```markdown merksatz
Eine Liste mit drei Elementen hat die Indizes 0 bis 2. Das letzte Element ist immer `liste[-1]`, egal wie lang die Liste ist.
```

```python falsch
umgebungen = ["DEV", "QA", "PROD"]
adressen = {"DEV": "https://dev.shop.test", "QA": "https://qa.shop.test", "PROD": "https://shop.test"}
letzte = umgebungen[2]
print(letzte, adressen[letzte])
```

```python falsch
umgebungen = ["DEV", "QA", "PROD"]
adressen = {"DEV": "https://dev.shop.test", "QA": "https://qa.shop.test", "PROD": "https://shop.test"}
print("PROD", adressen["PROD"])
```

## Die Meldung an die Entwicklung {id=die-meldung-an-die-entwicklung typ=frage block=erste-tests}

Der Test `Versandkosten berechnen` ist auf INT rot, Shop-Version 2.4.0. Im Log steht am roten Schritt `Should Be Equal` mit der Meldung `0,00 EUR != 4,90 EUR`. Der Test hat ein Buch für 25,00 EUR in den Warenkorb gelegt. Ab 30,00 EUR soll der Versand kostenlos sein. Welche Meldung schickst du?

```text wahl-richtig
Versand kostenlos schon ab 25,00 EUR statt ab 30,00 EUR. Schritte: Buch für 25,00 EUR in den Warenkorb, zur Kasse. Erwartet 4,90 EUR Versand, tatsächlich 0,00 EUR. INT, Shop 2.4.0. Log angehängt.
```

```text wahl
Versandkosten-Test auf INT rot, Log angehängt.
---
Wer das liest, weiß weder, was falsch ist, noch, wie er es nachstellt. Es fehlen Schritte und erwartet gegen tatsächlich.
```

```text wahl
Versand kostenlos schon ab 25,00 EUR. Erwartet 0,00 EUR, tatsächlich 4,90 EUR. INT, Shop 2.4.0.
---
Erwartet und tatsächlich sind vertauscht: In der Meldung steht links, was herauskam, rechts, was der Test wollte. Außerdem fehlen die Schritte zum Nachstellen.
```

```markdown erklaerung
Die erste Meldung hat alle fünf Teile: was falsch ist, Schritte zum Nachstellen, erwartet gegen tatsächlich, Umgebung mit Version und den Beleg. Die Meldung `0,00 EUR != 4,90 EUR` liest du als tatsächlich gegen erwartet: 0,00 EUR kam heraus, 4,90 EUR wollte der Test.
```
