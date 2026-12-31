---
titel: "Abschluss: Sitzen die Grundlagen?"
dauer_min: 20
version: 1
art: abschluss
ziele:
  - Werte aus einer Konfiguration umwandeln und damit rechnen
  - Einen IndexError deuten und die Ursache reparieren
  - Im Log den roten Schritt finden und den Test reparieren
  - Einen roten Test so beschreiben, dass andere ihn nachstellen können
---

## Vier Aufgaben, eine Empfehlung {id=vier-aufgaben typ=info}

Hier prüfst du, ob die Grundlagen sitzen, bevor es mit eigenen Web-Tests weitergeht. Jede der vier Aufgaben gehört zu einem Block: „Wie Python tickt“, „Dein erster Robot-Test“, „Datenstrukturen“ und „Tests starten und Fehler finden“.

Es gibt keine Tipps. Die Musterlösung kannst du dir ansehen, die Aufgabe zählt dann aber als nicht gelöst. Am Ende siehst du pro Block, was gesessen hat. Sitzt alles, geht es mit „Web-Tests schreiben“ weiter. Sonst empfiehlt der Abschluss, einen Block zu wiederholen. Gesperrt wird nichts, du entscheidest.

## Wartezeit aus der Konfiguration {id=wartezeit-aus-der-konfiguration typ=schreiben block=wie-python-tickt}

Ein Testskript liest Timeout und Anzahl der Versuche aus einer Konfiguration. Beide Werte kommen als Text an, der Timeout mit Leerzeichen.

**Aufgabe:** Berechne die gesamte Wartezeit als Timeout mal Versuche und gib sie aus:

- Ausgabe genau `Wartezeit: 90 Sekunden` für die Werte unten
- rechne mit den Variablen, damit es auch mit anderen Werten stimmt

```python start
timeout_text = " 30 "
versuche_text = "3"
```

```python check
pruefe("Wartezeit: 90 Sekunden" in ausgabe.splitlines(), f"Erwartet ist die Zeile Wartezeit: 90 Sekunden. Ausgegeben: {ausgabe.strip() or '(nichts)'}")
anders = nochmal(timeout_text=" 10 ", versuche_text="4")
pruefe("Wartezeit: 40 Sekunden" in anders.ausgabe.splitlines(), "Mit Timeout 10 und 4 Versuchen müsste Wartezeit: 40 Sekunden erscheinen. Rechne mit den Variablen statt mit festen Zahlen.")
```

```python loesung
timeout_text = " 30 "
versuche_text = "3"
timeout = int(timeout_text.strip())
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

## Die letzte Umgebung {id=die-letzte-umgebung typ=bug block=datenstrukturen}

Das Skript soll die letzte Umgebung aus der Liste nehmen und ihre Adresse ausgeben. Es stürzt ab.

**Aufgabe:** Führe den Code aus und lies die Fehlermeldung. Repariere ihn dann:

- Ausgabe `PROD https://shop.test` für die Daten unten
- es soll immer die letzte Umgebung der Liste sein, auch wenn die Liste kürzer oder länger wird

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

## Der rote Warenkorb {id=der-rote-warenkorb typ=bug sprache=robot block=dein-erster-robot-test}

Der Test prüft die Überschrift des Warenkorbs. Die Seite zeigt richtig `Warenkorb (3 Artikel)`, der Test ist trotzdem rot. Der Fehler liegt im Test.

**Aufgabe:** Starte den Test und such im Log den roten Schritt. Repariere ihn:

- der Test wird grün
- er prüft weiter, dass die Überschrift `3 Artikel` enthält

```robot start
*** Test Cases ***
Warenkorb zeigt die Anzahl
    ${ueberschrift}=    Set Variable    Warenkorb (3 Artikel)
    Should Contain    ${ueberschrift}    Warenkorb
    Should Contain    ${ueberschrift}    3 Artikeln
```

```python check
t = test("Warenkorb zeigt die Anzahl")
pruefe(t is not None, f"Der Test soll weiter „Warenkorb zeigt die Anzahl“ heißen. Gefunden: {namen()}")
pruefe(t["status"] == "PASS", f"Der Test ist noch rot: {t['message']}")
erwartet = []
for aufruf in argumente(t, "Should Contain"):
    erwartet.append(aufruf[-1])
pruefe("3 Artikel" in erwartet, f"Der Test soll weiter prüfen, dass die Überschrift 3 Artikel enthält. Er prüft jetzt nur: {erwartet}")
pruefe(not ungeprueft(), f"Diese Tests prüfen nichts mehr: {ungeprueft()}.")
```

```robot loesung
*** Test Cases ***
Warenkorb zeigt die Anzahl
    ${ueberschrift}=    Set Variable    Warenkorb (3 Artikel)
    Should Contain    ${ueberschrift}    Warenkorb
    Should Contain    ${ueberschrift}    3 Artikel
```

```robot falsch
*** Test Cases ***
Warenkorb zeigt die Anzahl
    ${ueberschrift}=    Set Variable    Warenkorb (3 Artikel)
    Should Contain    ${ueberschrift}    Warenkorb
```

```markdown merksatz
Ist ein Test rot, zeigt das Log den Schritt und die Meldung. Repariere die Ursache, nicht die Prüfung: Die Prüfung bleibt stehen.
```

```robot falsch
*** Test Cases ***
Warenkorb zeigt die Anzahl
    ${ueberschrift}=    Set Variable    Warenkorb (3 Artikeln)
    Should Contain    ${ueberschrift}    Warenkorb
    Should Contain    ${ueberschrift}    3 Artikeln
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
