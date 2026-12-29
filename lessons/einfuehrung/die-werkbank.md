---
titel: Die Werkbank
dauer_min: 15
version: 1
art: einfuehrung
fuehrt_ein: []
ziele:
  - Code ausführen und im Protokoll ablesen, ob eine Aufgabe gelöst ist
  - Jede Aufgabenart der Lektionen bedienen
  - Tipps, Musterlösung und Wiederholungskarten nutzen
---

## Links lesen, rechts tun {id=links-lesen-rechts-tun typ=info}

Jede Lektion besteht aus kleinen Schritten. Bei einer Aufgabe steht links der Text und rechts die **Werkbank**: oben der **Editor**, in dem du Code schreibst, darunter die Knöpfe und das **Protokoll**.

- **Ausführen** startet deinen Code und prüft ihn gleich. Schneller geht es mit `Strg` + `Enter`, auf dem Mac mit `⌘` + `Enter`. Im Editor rückt `Tab` ein; mit `Esc` kommst du aus dem Editor heraus.
- Im Protokoll steht, was dein Code ausgibt und ob die Aufgabe gelöst ist: **PASS** heißt gelöst, **FAIL** heißt noch nicht.
- Erst nach einem PASS geht es zum nächsten Schritt. Wie oft du vorher ausführst, ist egal.

Alle Schritte der Lektion stehen in der Seitenleiste, auf dem Handy oben unter „Schritte“.

```markdown hintergrund
Tippst du eine öffnende Klammer `(` oder ein Anführungszeichen `"`, setzt der Editor das schließende Zeichen gleich dazu. Tippst du es trotzdem selbst, springt der Cursor nur darüber. Doppelt wird es also nicht.
```

## Erst denken, dann ausführen {id=erst-denken typ=vorhersage}

In vielen Schritten liest du zuerst Code und sagst voraus, was er ausgibt. Genau das brauchst du später beim Lesen von Tests. Tippe deine Vorhersage ins Feld, eine Zeile pro `print()`, und klick auf „Ausführen und vergleichen“.

Dann siehst du deine Vorhersage neben der echten Ausgabe. Gewertet wird die erste Vorhersage, danach darfst du weiter ausprobieren.

```python code
print("Schritt 1: Seite öffnen")
print("Schritt 2: Anmelden")
```

```text denkfehler
Schritt 1
Schritt 2
---
Die Ausgabe zeigt den ganzen Text zwischen den Anführungszeichen, auch alles nach dem Doppelpunkt.
```

```markdown erklaerung
Jedes `print()` zeigt seinen Text als eigene Zeile, genau so, wie er zwischen den Anführungszeichen steht.
```

## Lücken füllen {id=luecken-fuellen typ=luecke}

Drei Unterstriche `___` markieren eine **Lücke**. Solange eine offen ist, meldet das Protokoll **LÜCKE** und nennt die Zeile. Hängst du fest, hilft „Tipp anzeigen“: Die Tipps kommen der Reihe nach, jeder verrät etwas mehr.

**Aufgabe:** Fülle beide Lücken, sodass genau diese zwei Zeilen erscheinen:

```text
Umgebung: INT
Status: bereit
```

```python start
print("Umgebung: ___")
print("Status: ___")
```

```text tipp
In Zeile 1 gehört `INT` in die Lücke, in Zeile 2 `bereit`.
```

```text tipp
Die fertigen Zeilen: `print("Umgebung: INT")` und `print("Status: bereit")`
```

```python check
zeilen = []
for z in ausgabe.splitlines():
    if z.strip():
        zeilen.append(z.rstrip())
pruefe("Umgebung: INT" in zeilen, "Die Zeile Umgebung: INT fehlt noch oder ist anders geschrieben. INT in Großbuchstaben.")
pruefe("Status: bereit" in zeilen, "Die Zeile Status: bereit fehlt noch oder ist anders geschrieben.")
pruefe(zeilen == ["Umgebung: INT", "Status: bereit"], "Gib genau diese zwei Zeilen aus, in dieser Reihenfolge.")
```

```python loesung
print("Umgebung: INT")
print("Status: bereit")
```

```python falsch
print("Umgebung: int")
print("Status: bereit")
```

```python falsch
print("Umgebung:INT")
print("Status:bereit")
```

```markdown merksatz
`___` ist eine Lücke. Du ersetzt nur die Unterstriche, alles drumherum bleibt stehen.
```

## Code ändern {id=code-aendern typ=aendern}

Manchmal passt du fertigen Code an einer Stelle an. Hast du dich verrannt, holt „Code zurücksetzen“ den Code vom Anfang des Schritts zurück.

**Aufgabe:** Der Testlauf läuft jetzt auf QA statt auf INT. Ändere die mittlere Zeile so, dass `Umgebung: QA` erscheint. Die anderen beiden Zeilen bleiben, wie sie sind.

```python start
print("Testlauf startet")
print("Umgebung: INT")
print("Testlauf fertig")
```

```text tipp
Nur in Zeile 2 ändert sich etwas: Aus `INT` wird `QA`.
```

```text tipp
So sieht Zeile 2 danach aus: `print("Umgebung: QA")`
```

```python check
zeilen = []
for z in ausgabe.splitlines():
    if z.strip():
        zeilen.append(z.rstrip())
pruefe("Umgebung: INT" not in zeilen, "Es erscheint noch Umgebung: INT. Ändere diese Zeile, statt eine neue dazuzuschreiben.")
pruefe("Umgebung: QA" in zeilen, "Die Zeile Umgebung: QA fehlt noch oder ist anders geschrieben.")
pruefe(zeilen == ["Testlauf startet", "Umgebung: QA", "Testlauf fertig"], "Die erste und die letzte Zeile sollen bleiben, wie sie sind.")
```

```python loesung
print("Testlauf startet")
print("Umgebung: QA")
print("Testlauf fertig")
```

```python falsch
print("Testlauf startet")
print("Umgebung: INT")
print("Umgebung: QA")
print("Testlauf fertig")
```

```python falsch
print("Umgebung: QA")
```

```markdown merksatz
Ändern heißt: nur die eine Stelle anfassen. Der Rest bleibt, wie er ist.
```

## Selbst schreiben {id=selbst-schreiben typ=schreiben}

Bei „Selbst schreiben“ steht nur wenig Code im Editor, den Rest schreibst du. Klappt es nach zwei Versuchen und allen Tipps nicht, erscheint „Musterlösung laden“. Nutze sie ruhig: Lies die Lösung, bis du sie verstehst, dann geht es weiter.

**Aufgabe:** Gib genau dieses Protokoll aus:

```text
Test: Abmelden
Schritt 1: Menü öffnen
Ergebnis: PASS
```

```python start
print("Test: Abmelden")
```

```text tipp
Jede Zeile der Ausgabe ist ein eigenes `print()`. Doppelpunkt und Leerzeichen gehören mit in den Text.
```

```text tipp
Die zweite Zeile lautet `print("Schritt 1: Menü öffnen")`, die dritte schreibst du genauso.
```

```python check
erwartet = ["Test: Abmelden", "Schritt 1: Menü öffnen", "Ergebnis: PASS"]
zeilen = []
for z in ausgabe.splitlines():
    if z.strip():
        zeilen.append(z.rstrip())
for soll in erwartet:
    pruefe(soll in zeilen, f"Die Zeile {soll} fehlt noch oder ist anders geschrieben. Achte auf Doppelpunkt und Leerzeichen.")
pruefe(zeilen == erwartet, "Alle Zeilen sind da, aber Reihenfolge oder Anzahl stimmen nicht.")
```

```python loesung
print("Test: Abmelden")
print("Schritt 1: Menü öffnen")
print("Ergebnis: PASS")
```

```python falsch
print("Test: Abmelden")
print("Ergebnis: PASS")
```

```python falsch
print("Test: Abmelden")
print("Schritt 1: Menü öffnen")
print("Ergebnis:PASS")
```

```python richtig
print('Test: Abmelden')
print('Schritt 1: Menü öffnen')
print('Ergebnis: PASS')
```

```markdown merksatz
Ein `print()` pro Zeile. Was zwischen den Anführungszeichen steht, erscheint genau so, mit jedem Leerzeichen.
```

## Nach der Lektion {id=nach-der-lektion typ=info}

Nach dem letzten Schritt schließt du die Lektion ab. Dann legt die App **Wiederholungskarten** an: kurze Code-Stücke, deren Ausgabe du vorhersagst. Sie werden nach und nach fällig, die Startseite zeigt sie unter „Wiederholung“. Ein paar Minuten Wiederholung halten das Gelernte frisch.

Ab der ersten Lektion nach der Einführung hat jede Lektion ein **Niveau**: Einstieg, Basis oder Sicher. Alle lernen dasselbe, das Niveau ändert nur, wie viel erklärt wird und wie viel du selbst schreibst. Nach der Einführung startest du auf Einstieg. In der Seitenleiste kannst du unter „Niveau“ jederzeit wechseln.

Dein Fortschritt bleibt in diesem Browser. Unter „Fortschritt“ oben rechts sicherst du ihn als Datei.

## Ausführen und prüfen in Robot Framework {id=robot-framework typ=robot}

Die Werkbank arbeitet wie ein Testlauf: Sie führt deinen Code aus und prüft das Ergebnis gegen eine Erwartung. Robot Framework macht dasselbe mit deinen Tests.

```robot
*** Test Cases ***
Abmelden zeigt Startseite
    Melde Benutzer Ab
    Startseite Sollte Sichtbar Sein
```

Das letzte Keyword ist die Prüfung: Ist die Startseite nicht zu sehen, scheitert der Test. Am Ende des Laufs steht für jeden Test **PASS** oder **FAIL**, wie hier im Protokoll. Den Überblick zeigt der Bericht `report.html`, jeden einzelnen Schritt das Testprotokoll `log.html`.

## Wiederholung {typ=karten}

```python karte
print("Umgebung: QA")
print("Status: bereit")
```

```python karte
print("Test: Abmelden")
print("Ergebnis: PASS")
```
