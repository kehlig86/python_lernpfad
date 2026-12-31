---
titel: Eingebaute Helfer – sum, max, sorted und join
dauer_min: 25
version: 1
fuehrt_ein: [eingebaute-helfer]
ziele:
  - Mit sum(), min() und max() Zahlen aus einer Liste auswerten
  - Mit any() und all() prüfen, ob eins oder alle Ergebnisse stimmen
  - Mit sorted() und join() eine Liste lesbar ausgeben
---

## Die Schleife, die du nicht schreiben musst {id=schleife-die-du-nicht-schreiben-musst typ=info niveau=einstieg}

Aus „Zählen und Sammeln“ kennst du das Muster: Variable vor der Schleife anlegen, in der Schleife fortschreiben, danach ausgeben. Für die häufigsten Fälle hat Python fertige Funktionen. Sie heißen **eingebaute Funktionen**, weil sie ohne `import` immer da sind.

```python
zeiten = [850, 1200, 400]

# mit Schleife
summe = 0
for z in zeiten:
    summe += z
print(summe)          # 2450

# mit eingebauter Funktion, gleiches Ergebnis
print(sum(zeiten))    # 2450
```

Die Schleife bleibt wichtig: Sobald es mehr als „alles zusammenrechnen“ ist, schreibst du sie selbst.

## Sechs Helfer für Listen {id=sechs-helfer typ=info}

| Funktion | Liefert | Beispiel mit `[850, 1200, 400]` |
| --- | --- | --- |
| `sum(liste)` | die Summe | `2450` |
| `min(liste)` | den kleinsten Wert | `400` |
| `max(liste)` | den größten Wert | `1200` |
| `sorted(liste)` | eine **neue**, sortierte Liste | `[400, 850, 1200]` |
| `any(liste)` | `True`, wenn **mindestens ein** Wert wahr ist | |
| `all(liste)` | `True`, wenn **alle** Werte wahr sind | |

Dazu eine Methode von Strings: `", ".join(liste)` klebt eine Liste von Strings zu einem Text zusammen, mit `", "` dazwischen.

```python
umgebungen = ["QA", "DEV", "INT"]
print(sorted(umgebungen))         # ['DEV', 'INT', 'QA']
print(", ".join(umgebungen))      # QA, DEV, INT

gruen = [True, False, True]
print(any(gruen), all(gruen))     # True False
```

```markdown hintergrund
`sorted()` lässt die Originalliste unverändert. `liste.sort()` aus dem Block „Datenstrukturen“ sortiert dagegen die Liste selbst und liefert `None`.

`join()` nimmt nur Strings. Für Zahlen baust du zuerst eine Liste von Strings, etwa mit einer Schleife und `str(zahl)`.

`any([])` ist `False`, `all([])` ist `True`: In einer leeren Liste gibt es keinen wahren Wert, aber auch keinen falschen. Prüfst du mit `all()`, ob alle Tests grün sind, prüf darum auch, ob es überhaupt Tests gibt.
```

## Was gibt der Code aus? {id=was-gibt-der-code-aus typ=vorhersage}

Drei Helfer auf dieselbe Liste.

```python code
zeiten = [850, 1200, 400, 2400]
print(sum(zeiten), max(zeiten))
print(sorted(zeiten))
print(zeiten)
```

```text denkfehler
4850 2400
[400, 850, 1200, 2400]
[400, 850, 1200, 2400]
---
`sorted()` baut eine neue Liste. `zeiten` selbst bleibt in der alten Reihenfolge.
```

```text denkfehler
4850 400
[400, 850, 1200, 2400]
[850, 1200, 400, 2400]
---
`max()` liefert den größten Wert, `min()` den kleinsten.
```

```text tipp
Rechne `sum()` und `max()` von Hand aus und schreib die Liste einmal sortiert auf.
```

```text tipp
`sorted()` baut eine neue Liste. Die letzte Zeile zeigt `zeiten` selbst, also in der alten Reihenfolge.
```

```markdown erklaerung
Die Summe ist 4850, der größte Wert 2400. `sorted()` gibt eine neue, sortierte Liste zurück; die Originalliste ändert sich nicht.
```

## Grün oder nicht? {id=gruen-oder-nicht typ=vorhersage niveau=einstieg}

Was gibt der Code aus?

```python code
ergebnisse = ["PASS", "FAIL", "PASS"]
gruen = []
for e in ergebnisse:
    gruen.append(e == "PASS")
print(gruen)
print(any(gruen), all(gruen))
```

```text denkfehler
[True, False, True]
False True
---
`any()` fragt: Ist **mindestens einer** wahr? `all()` fragt: Sind **alle** wahr?
```

```text denkfehler
['PASS', 'FAIL', 'PASS']
True False
---
In die Liste kommt `e == "PASS"`, also ein Wahrheitswert, nicht der Text.
```

```text tipp
Was kommt bei jedem Durchlauf in die Liste: der Text oder das Ergebnis des Vergleichs?
```

```text tipp
`e == "PASS"` liefert `True` oder `False`. `any()` braucht mindestens ein `True`, `all()` nur `True`.
```

```markdown erklaerung
Die Schleife sammelt drei Wahrheitswerte. Mindestens einer ist wahr, also liefert `any()` `True`; einer ist falsch, also liefert `all()` `False`.
```

## Fehler finden: join an der falschen Stelle {id=fehler-finden-join typ=bug}

Die Umgebungen sollen in einer Zeile erscheinen: `Umgebungen: DEV, INT, QA`. Der Code bricht aber ab.

**Aufgabe:** Führe den Code aus und lies die Meldung. Repariere die Zeile mit `join`.

```python start
umgebungen = ["DEV", "INT", "QA"]
print("Umgebungen:", umgebungen.join(", "))
```

```text tipp
`join` gehört zum **Trennzeichen**, nicht zur Liste: erst der Text, der dazwischen steht, dann `.join(liste)`.
```

```text tipp
Richtig ist `", ".join(umgebungen)`.
```

```python check
pruefe(zeilen_von(ausgabe) == ["Umgebungen: DEV, INT, QA"], f"Erwartet ist Umgebungen: DEV, INT, QA, nicht {zeilen_von(ausgabe)}.")
pruefe(zeilen_von(nochmal(umgebungen=["A", "B"]).ausgabe) == ["Umgebungen: A, B"], "Mit anderen Umgebungen passt es nicht.")
```

```python loesung
umgebungen = ["DEV", "INT", "QA"]
print("Umgebungen:", ", ".join(umgebungen))
```

```python falsch
umgebungen = ["DEV", "INT", "QA"]
print("Umgebungen:", " ".join(umgebungen))
```

```python falsch
umgebungen = ["DEV", "INT", "QA"]
print("Umgebungen:", umgebungen)
```

```markdown merksatz
Erst das Trennzeichen, dann `.join(liste)`: `", ".join(umgebungen)`.
```

## Durchschnitt ohne Zählschleife {id=durchschnitt-ohne-zaehlschleife typ=aendern}

Der Code rechnet die durchschnittliche Antwortzeit mit einer Schleife aus.

**Aufgabe:** Ersetze die Schleife durch `sum()` und `len()`. Die Ausgabe bleibt `Durchschnitt: 1050.0 ms`.

```python start
zeiten = [850, 1200, 400, 1750]
summe = 0
for z in zeiten:
    summe += z
print("Durchschnitt:", summe / len(zeiten), "ms")
```

```text tipp
`sum(zeiten)` liefert dieselbe Summe wie die Schleife.
```

```text tipp
Eine Zeile reicht: `print("Durchschnitt:", sum(zeiten) / len(zeiten), "ms")`.
```

```python check
pruefe(zeilen_von(ausgabe) == ["Durchschnitt: 1050.0 ms"], f"Erwartet ist Durchschnitt: 1050.0 ms, nicht {zeilen_von(ausgabe)}.")
pruefe(zeilen_von(nochmal(zeiten=[100, 300]).ausgabe) == ["Durchschnitt: 200.0 ms"], "Mit anderen Zeiten passt es nicht.")
pruefe(aufrufe("sum") >= 1, "Nimm sum() statt der Schleife.")
pruefe("for " not in code, "Die Schleife wird nicht mehr gebraucht: sum() rechnet die Summe.")
```

```python loesung
zeiten = [850, 1200, 400, 1750]
print("Durchschnitt:", sum(zeiten) / len(zeiten), "ms")
```

```python falsch
zeiten = [850, 1200, 400, 1750]
print("Durchschnitt:", sum(zeiten) // len(zeiten), "ms")
```

```python falsch
zeiten = [850, 1200, 400, 1750]
summe = 0
for z in zeiten:
    summe += z
print("Durchschnitt:", summe / len(zeiten), "ms")
```

```python richtig
zeiten = [850, 1200, 400, 1750]
durchschnitt = sum(zeiten) / len(zeiten)
print("Durchschnitt:", durchschnitt, "ms")
```

```markdown merksatz
Summe durch Anzahl: `sum(liste) / len(liste)`. Die Zählschleife brauchst du dafür nicht mehr.
```

## Bericht über einen Testlauf {id=bericht-testlauf typ=schreiben}

Nach einem Lauf liegen die Dauern aller Tests in Sekunden vor.

**Aufgabe:** Gib zwei Zeilen aus:

- `Langsamster Test: 30 s`
- `Alle unter 60 s: True`

Die Daten: `dauern = [12, 30, 8, 5]`.

```python start-einstieg
dauern = [12, 30, 8, 5]
print("Langsamster Test:", ___(dauern), "s")
unter_60 = []
for d in dauern:
    unter_60.append(d < 60)
print("Alle unter 60 s:", ___(unter_60))
```

```python start
dauern = [12, 30, 8, 5]
# langsamster Test, dann: sind alle unter 60 s?
```

```python start-sicher
# Dein Code
```

```text tipp
Der langsamste Test ist der mit der größten Dauer: `max(dauern)`.
```

```text tipp
Für die zweite Zeile sammelst du pro Test `d < 60` in einer Liste. `all()` sagt dann, ob alle wahr sind.
```

```python check
pruefe(zeilen_von(ausgabe) == ["Langsamster Test: 30 s", "Alle unter 60 s: True"], f"Die Ausgabe passt noch nicht: {zeilen_von(ausgabe)}")
fall = zeilen_von(nochmal(dauern=[5, 75, 20]).ausgabe)
pruefe(fall == ["Langsamster Test: 75 s", "Alle unter 60 s: False"], f"Mit anderen Dauern passt es nicht: {fall}")
```

```python loesung
dauern = [12, 30, 8, 5]
print("Langsamster Test:", max(dauern), "s")
unter_60 = []
for d in dauern:
    unter_60.append(d < 60)
print("Alle unter 60 s:", all(unter_60))
```

```python falsch
dauern = [12, 30, 8, 5]
print("Langsamster Test:", min(dauern), "s")
unter_60 = []
for d in dauern:
    unter_60.append(d < 60)
print("Alle unter 60 s:", all(unter_60))
```

```python falsch
dauern = [12, 30, 8, 5]
print("Langsamster Test:", max(dauern), "s")
unter_60 = []
for d in dauern:
    unter_60.append(d < 60)
print("Alle unter 60 s:", any(unter_60))
```

```python falsch
dauern = [12, 30, 8, 5]
print("Langsamster Test: 30 s")
print("Alle unter 60 s: True")
```

```python richtig
dauern = [12, 30, 8, 5]
print(f"Langsamster Test: {max(dauern)} s")
print(f"Alle unter 60 s: {max(dauern) < 60}")
```

```markdown merksatz
`max()` findet den größten Wert, `all()` prüft eine Liste von Wahrheitswerten: Erst sammeln, dann fragen.
```

## Herausforderung: Zusammenfassung eines Laufs {id=herausforderung-zusammenfassung typ=schreiben niveau=sicher}

Jedes Ergebnis ist ein Paar aus Testname und Status.

**Aufgabe:** Gib genau diese drei Zeilen aus:

```ausgabe
Rot: export, suche
Grün: 2 von 4
Alles grün: False
```

Die roten Tests stehen alphabetisch sortiert und mit Komma getrennt. Die Daten: `ergebnisse = [("suche", "FAIL"), ("login", "PASS"), ("export", "FAIL"), ("logout", "PASS")]`.

```python start
ergebnisse = [("suche", "FAIL"), ("login", "PASS"), ("export", "FAIL"), ("logout", "PASS")]
# Dein Code
```

```text tipp
Sammle in einer Schleife die Namen der roten Tests und, für alle Tests, ob sie grün sind. Danach helfen `sorted()`, `", ".join()`, `sum()` und `all()`.
```

```text tipp
`True` zählt bei `sum()` als 1: `sum(gruen)` ist die Zahl der grünen Tests.
```

```python check
pruefe(zeilen_von(ausgabe) == ["Rot: export, suche", "Grün: 2 von 4", "Alles grün: False"], f"Die Ausgabe passt noch nicht: {zeilen_von(ausgabe)}")
fall = zeilen_von(nochmal(ergebnisse=[("b", "FAIL"), ("a", "FAIL"), ("c", "PASS")]).ausgabe)
pruefe(fall == ["Rot: a, b", "Grün: 1 von 3", "Alles grün: False"], f"Mit anderen Ergebnissen passt es nicht: {fall}")
fall = zeilen_von(nochmal(ergebnisse=[("x", "PASS")]).ausgabe)
pruefe(fall == ["Rot:", "Grün: 1 von 1", "Alles grün: True"], f"Wenn alles grün ist, passt es nicht: {fall}")
```

```python loesung
ergebnisse = [("suche", "FAIL"), ("login", "PASS"), ("export", "FAIL"), ("logout", "PASS")]
rot = []
gruen = []
for name, status in ergebnisse:
    if status != "PASS":
        rot.append(name)
    gruen.append(status == "PASS")
print("Rot:", ", ".join(sorted(rot)))
print("Grün:", sum(gruen), "von", len(ergebnisse))
print("Alles grün:", all(gruen))
```

```python falsch
ergebnisse = [("suche", "FAIL"), ("login", "PASS"), ("export", "FAIL"), ("logout", "PASS")]
rot = []
gruen = []
for name, status in ergebnisse:
    if status != "PASS":
        rot.append(name)
    gruen.append(status == "PASS")
print("Rot:", ", ".join(rot))
print("Grün:", sum(gruen), "von", len(ergebnisse))
print("Alles grün:", all(gruen))
```

```python falsch
ergebnisse = [("suche", "FAIL"), ("login", "PASS"), ("export", "FAIL"), ("logout", "PASS")]
rot = []
gruen = []
for name, status in ergebnisse:
    if status != "PASS":
        rot.append(name)
    gruen.append(status == "PASS")
print("Rot:", ", ".join(sorted(rot)))
print("Grün:", sum(gruen), "von", len(ergebnisse))
print("Alles grün:", any(gruen))
```

```python falsch
ergebnisse = [("suche", "FAIL"), ("login", "PASS"), ("export", "FAIL"), ("logout", "PASS")]
rot = []
for name, status in ergebnisse:
    if status != "PASS":
        rot.append(name)
print("Rot:", ", ".join(sorted(rot)))
print("Grün:", len(ergebnisse) - len(rot), "von", len(ergebnisse))
print("Alles grün:", False)
```

```python richtig
ergebnisse = [("suche", "FAIL"), ("login", "PASS"), ("export", "FAIL"), ("logout", "PASS")]
rot = []
for name, status in ergebnisse:
    if status != "PASS":
        rot.append(name)
anzahl_gruen = len(ergebnisse) - len(rot)
print("Rot: " + ", ".join(sorted(rot)))
print(f"Grün: {anzahl_gruen} von {len(ergebnisse)}")
print(f"Alles grün: {len(rot) == 0}")
```

```markdown merksatz
Erst in einer Schleife sammeln, dann mit den Helfern auswerten: `sorted()`, `join()`, `sum()` und `all()` machen aus Listen eine lesbare Zusammenfassung.
```

## Wofür in Robot Framework? {id=wofuer-in-robot-framework typ=robot}

Für Listen hat Robot Framework eigene Keywords, etwa `Get Length` aus BuiltIn oder `Sort List` aus der Library Collections. Für eine schnelle Rechnung kannst du mit `Evaluate` auch einen Python-Ausdruck auswerten lassen:

```robot
*** Test Cases ***
Antwortzeiten im Rahmen
    ${zeiten}=    Create List    ${850}    ${1200}    ${400}
    ${langsamste}=    Evaluate    max($zeiten)
    Should Be True    ${langsamste} < 3000
```

Wird so ein Ausdruck länger, schreibst du ihn besser als eigenes Keyword in Python. Das lernst du im Block „Eigene Python-Libraries“.

## Wiederholung {typ=karten}

```python karte
print(sum([10, 20, 5]), max([10, 20, 5]))
```

```python karte
namen = ["qa", "dev", "int"]
print(sorted(namen))
print(namen)
```

```python karte
print("-".join(["a", "b", "c"]))
print(any([False, False]), all([True, True]))
```

## Einstufung: Helfer lesen {id=einstufung-helfer-lesen typ=vorhersage zweck=einstufung}

Was gibt der Code aus?

```python code
codes = [200, 404, 500, 201]
print(min(codes), sorted(codes)[-1])
```

```text denkfehler
200 201
---
`sorted()` sortiert aufsteigend, `[-1]` ist der letzte und damit größte Wert.
```

```text denkfehler
201 500
---
`min()` liefert den kleinsten Wert: 200.
```

## Einstufung: Alle grün? {id=einstufung-alle-gruen typ=luecke zweck=einstufung}

**Aufgabe:** Gib `True` aus, wenn **alle** Werte in `gruen` wahr sind. Ersetze die Lücke durch den passenden Helfer.

```python start
gruen = [True, True, False]
print(___(gruen))
```

```python check
pruefe(zeilen_von(ausgabe) == ["False"], "Nicht alle Werte sind wahr: Erwartet ist False.")
pruefe(zeilen_von(nochmal(gruen=[True, True]).ausgabe) == ["True"], "Sind alle Werte wahr, soll True erscheinen.")
```

```python loesung
gruen = [True, True, False]
print(all(gruen))
```

```python falsch
gruen = [True, True, False]
print(any(gruen))
```

```python falsch
gruen = [True, True, False]
print(len(gruen))
```
