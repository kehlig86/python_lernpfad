# Lektionen schreiben

Eine Lektion ist eine Markdown-Datei mit Frontmatter. Schritte sind Abschnitte, Code und Prüfungen stehen in Code-Blöcken mit Rollen. Wie die App Lernende damit führt, steht in [lernkonzept.md](lernkonzept.md); wie man lokal testet, in [dev-setup.md](dev-setup.md).

## Ablauf

1. Lektion in `lessons/lehrplan.json` an der Stelle eintragen, an der sie gelernt wird: Etappe → Block → Lektion. Die Reihenfolge in der Datei ist die Lernreihenfolge; Nummern gibt es nur in der Anzeige. `id` ist ein sprechender Slug (`dictionaries`), `dauer_min` wie im Frontmatter. Ein neuer Block braucht `warum` (warum er jetzt dran ist, höchstens 140 Zeichen) und `kannst`, ein Python-Block des Pflichtwegs dazu `frage`.
2. Datei als `lessons/<fach>/<block-id>/<id>.md` anlegen (`fach`: `python`, `robot` oder `lokal`; Einführung: `lessons/einfuehrung/<id>.md`). Die ID ist der Dateiname. Die App findet die Datei automatisch; `npm test` meldet jede Datei, die nicht im Lehrplan steht, und jede Lehrplan-Lektion ohne Datei.
3. `npm test` laufen lassen (lokal oder im Pull Request). Was ein Mensch zusätzlich prüft, steht unter „Definition of Done“.

## Beispiel

````markdown
---
titel: Dictionaries – nachschlagen statt zählen
dauer_min: 30
version: 2
fuehrt_ein: [dict, get]
ziele:
  - Werte in einem Dictionary über ihren Schlüssel nachschlagen
  - Mit .get() nachschlagen, ohne dass das Programm abstürzt
---

## Zwei Listen, ein Problem {id=zwei-listen typ=info niveau=einstieg}

Nur für Einstieg sichtbar.

## Was gibt der Code aus? {id=len-vorhersagen typ=vorhersage}

```python code
status = {"DEV": "gruen", "INT": "gelb"}
print(len(status))
```

```text denkfehler
4
---
`len()` zählt die Paare, nicht die einzelnen Werte.
```

## Server-Steckbrief {id=server-steckbrief typ=schreiben}

**Aufgabe:** …

```python start-einstieg
server = {"name": ___, "port": ___}
print(server[___])
```

```python start
server = {
    # Einträge name und port
}
# Port ausgeben
```

```python start-sicher
# Dein Code
```

```text tipp
Erster Tipp. Beliebig viele, sie werden der Reihe nach aufgedeckt.
```

```python check
pruefe(server.get("port") == 8443, "Verständliche Meldung, was noch fehlt.")
```

```python loesung
server = {"name": "INT", "port": 8443}
print(server["port"])
```

```python falsch
server = {"name": "INT", "port": "8443"}
print(server["port"])
```

```markdown merksatz
Text steht in Anführungszeichen, Zahlen nicht.
```

## Herausforderung: … {id=herausforderung typ=schreiben niveau=sicher}

…

## Wofür in Robot Framework? {id=robot typ=robot}

```robot
&{SERVER}    name=INT    port=8443
```

## Wiederholung {typ=karten}

```python karte
status = {"DEV": "gruen"}
print(status.get("PROD", "fehlt"))
```
````

## Schritt-Typen

In PRIMM-Reihenfolge (vorhersagen, ausführen, untersuchen, ändern, selbst schreiben):

| typ | Pflicht-Blöcke | Ablauf |
| --- | --- | --- |
| `info` | – | lesen, weiter |
| `vorhersage` | `code` (optional `erklaerung`, `denkfehler`) | Ausgabe tippen, ausführen, vergleichen; die erste Vorhersage zählt |
| `aendern` | `start`, `check`, `loesung` | funktionierenden Code an einer Stelle anpassen |
| `luecke` | `start`, `check`, `loesung` | `___` ersetzen |
| `bug` | `start`, `check`, `loesung` | Fehler finden und beheben |
| `schreiben` | `start`, `check`, `loesung` | selbst schreiben |
| `robot` | – | „Wofür in Robot Framework?“, immer der letzte Schritt. In Python-Lektionen zeigt die App ihn nicht als Schritt, sondern als eingeklappten, freiwilligen Ausblick am Lektionsende: nur zum Wiedererkennen, Fachwörter darin nicht fett |
| `frage` | mindestens drei `wahl`/`wahl-richtig`, `erklaerung` | Antwort wählen (etwa Robot-Code lesen); die erste Antwort zählt |
| `lokal` | `selbstcheck`, `merksatz` | Übung auf dem eigenen Rechner, mit Selbstcheck abhaken (nur `lessons/lokal/`) |
| `bericht` | `felder`, `loesung`, `selbstcheck`, `merksatz` | Text in Feldern schreiben, etwa eine Fehlerbeschreibung; das Beispiel erscheint erst danach zum Vergleichen, dazu ein Selbstcheck |
| `selektor` | `seite`, `loesung`, `falsch`, `merksatz` | Selektor für eine Übungsseite finden, siehe „Web-Tests“ unten |

## Code-Blöcke

Verlangt eine Aufgabe mehrere Dinge, steht nach „**Aufgabe:**“ nur der Auftrag in einem Satz, die Bedingungen folgen als Liste. Ein Absatz mit allen Anforderungen liest sich als langer Text, und Lernende übersehen eine davon. In allen Lektionen prüft `npm test`: höchstens 200 Zeichen in der Zeile mit „**Aufgabe:**“.

Neben den Pflicht-Blöcken aus der Tabelle braucht jede Aufgabe mindestens ein `falsch` (typische falsche Lösung, die die Prüfung ablehnen muss) und ein `merksatz` (erscheint nach dem PASS). Schreibaufgaben brauchen zusätzlich mindestens ein `richtig`: eine andere richtige Lösung, so wie Lernende sie schreiben (neu zuweisen wie `name = name.upper()`, Zwischenvariable, andere Schreibweise). Die Prüfung muss sie annehmen; Lernende sehen sie nie. Optional: `start-einstieg`, `start-sicher`, beliebig viele `tipp`. Bei allen Typen außer `robot`: `hintergrund`.

Bilder sind selten und nur dort, wo Lernende etwas sonst nicht sehen können, etwa einen Ausschnitt aus einem echten `log.html`. Sie liegen unter `static/bilder/` und stehen im Text als Bild-Markdown mit Alternativtext und dem Pfad `bilder/name.png`. Der Alternativtext beschreibt, was zu sehen ist (mehr als 30 Zeichen); `npm test` prüft Pfad, Datei und Text. Bilder klein halten (PNG mit wenigen Farben, unter 100 KB).

## Mini-Projekte

Mini-Projekte am Blockende tragen `art: projekt` im Frontmatter (und im Lehrplan); der Titel beginnt mit „Mini-Projekt:“, entscheidend ist aber `art`.

### Abschluss einer Etappe

Nach dem Mini-Projekt des letzten Blocks einer Etappe kann ein Etappen-Abschluss stehen (`art: abschluss`, Titel „Abschluss: …“, im Lehrplan `"art": "abschluss"`). Er prüft jeden Block der Etappe mit mindestens einer Aufgabe und ist die Weiche zur nächsten Etappe:

- Jede Aufgabe trägt `block=<block-id>` in der Überschrift, etwa `{id=die-letzte-umgebung typ=bug block=datenstrukturen}`.
- Keine Einstufungsaufgaben, keine Karten, keine neuen Konzepte. Alle Niveaus sehen dieselben Aufgaben; `start-einstieg` mit Lücken und Tipps sind erlaubt, denn auf Einstieg wird im Kurs sonst auch nicht frei geschrieben.
- Gelöst ist eine Aufgabe ohne Musterlösung und mit höchstens zwei Fehlversuchen (bei `typ=bug` zählt der erste Lauf nicht, bei `typ=schreiben` sind acht erlaubt: Wer Zeile für Zeile ausführt, arbeitet richtig), eine Frage oder Vorhersage beim ersten Mal richtig (`src/lib/weiche.ts`).
- Am Ende zeigt der Abschluss pro Block „x von y gelöst“. Alles gelöst: „Bereit für Etappe N“, nach dem Pflichtteil „Alles sitzt“. Sonst „Wiederhole zuerst: <Block>“ als Hauptknopf, „Trotzdem weiter“ daneben. Gesperrt wird nichts.

Es gibt ihn am Ende von Etappe 1 (`lessons/robot/erste-tests/abschluss-etappe-1.md`) und Etappe 2 (`lessons/robot/warten-und-abschluss/abschluss-etappe-2.md`). Der zweite endet mit zwei eigenen Web-Tests ohne Lücken.

### Quelle statt ausgeschriebener Kopien

Ein Mini-Projekt zeigt ein fremdes Skript und lässt es mehrfach bearbeiten. Ausgeschrieben stünde es 10- bis 20-mal in der Datei. Darum steht im Repo nur die Quelle `mini-projekt-<id>.quelle.md`; `scripts/mini-projekte.mjs` erzeugt daraus `mini-projekt-<id>.md` daneben. Die erzeugte Datei steht in `.gitignore`, Vite (App, Build, Vitest) und Playwright erzeugen sie beim Start, der Dev-Server bei jeder Änderung. Von Hand: `npm run mini-projekte`. **Immer die Quelle bearbeiten**, die erzeugte Datei wird überschrieben.

In der Quelle stehen Code-Blöcke wie sonst, mit zwei zusätzlichen Attributen:

| Attribut | Bedeutung |
| --- | --- |
| `name=skript` | merkt sich den Inhalt unter diesem Namen |
| `aus=skript` | der Inhalt ist ein Diff gegen den Block mit `name=skript` |
| `aus=start`, `aus=loesung`, `aus=code` | Diff gegen diese Rolle im selben Schritt (der erste Block der Rolle, weiter oben) |
| `aus=<schritt-id>/loesung` | Diff gegen die Lösung eines früheren Schritts |

```python loesung aus=start
  timeout_s = float(timeout_text)
- versuche = versuche_text.strip()
+ versuche = int(versuche_text)
  gesamt = int(gesamt_text)
```

Zeilen mit zwei Leerzeichen bleiben, `- ` fällt weg, `+ ` kommt dazu; `-` oder `+` allein ist eine leere Zeile. Mehrere Stellen trennt eine Zeile `@@`. Die bleibenden und wegfallenden Zeilen eines Abschnitts müssen genau einmal in der Vorlage stehen, sonst bricht das Erzeugen mit Datei, Zeile und Grund ab. Ein leerer Block `aus=…` ist eine unveränderte Kopie. Ist eine Variante zur Hälfte anders, steht sie besser voll da. `tests/werkzeuge/mini-projekte.test.ts` prüft das Format, dass jede Quelle die Lektion daneben erzeugt und dass keine erzeugte Datei im Repo landet.

## Robot Framework im Browser

Die Robot-Lektionen lehren Robot Framework von null, komplett im Browser. Sie liegen unter `lessons/robot/`, ein Ordner pro Block; Titel und Reihenfolge stehen in `lessons/lehrplan.json`. Ordnernamen sind IDs und bleiben, auch wenn der Titel eines Blocks sich ändert. Das Format ist das der Python-Lektionen: drei Niveaus, Vorhersage, Lücke, Bug, Ändern, Schreiben, Karten, Einstufungsaufgaben, Mini-Projekt am Blockende. Nur der Code ist Robot-Code.

`sprache=robot` in der Überschrift einer Aufgabe (`luecke`, `bug`, `aendern`, `schreiben`, nicht in Einstufungsaufgaben): Startcode, Lösung, `falsch` und `richtig` sind dann der Inhalt einer `.robot`-Datei und laufen mit echtem Robot Framework im Browser. Die Prüfung bleibt Python und sieht:

| Name | Inhalt |
| --- | --- |
| `tests` | Liste aller Tests, je ein Dictionary mit `name`, `status` (`PASS`, `FAIL`, `SKIP`), `message`, `tags`, `keywords` (aufgerufene Keywords in Reihenfolge, auch in FOR, IF, TRY) |
| `test(name)` | den Test mit diesem Namen oder `None`; Groß- und Kleinschreibung, Leerzeichen und Unterstriche zählen nicht |
| `benutzt(t, keyword)` | ob Test `t` das Keyword aufruft, verglichen wie in Robot Framework |
| `fest_gewartet(t=None)` | ob Test `t` (ohne `t`: irgendein Test) fest gewartet hat: ausgeführtes `Sleep`, auch über `Run Keyword`, oder `Evaluate` mit `sleep` |
| `meldungen(t)` | alle Log-Meldungen von Test `t` in Reihenfolge, je `{"stufe": "INFO", "text": …}` |
| `argumente(t, keyword)` | Argumente jedes ausgeführten Aufrufs von `keyword` in Test `t`, wie geschrieben (Variablen nicht eingesetzt); `log`, `Log` und `BuiltIn.Log` zählen gleich |
| `steht_im_code(keyword)` | ob `keyword` im Editor-Code steht, so wie Robot den Namen liest (Groß- und Kleinschreibung, Leerzeichen, Unterstriche und `BuiltIn.` egal); für Keywords, die nicht laufen, etwa in einem Teardown |
| `ungeprueft()` | Namen der grünen Tests, die keine Prüfung ausgeführt haben (Keyword mit „Should“, `Wait For …`, `Wait Until …`, `Run Keyword And Expect Error`, `Get …` mit Vergleich), auch in eigenen Keywords und Templates |
| `namen()`, `rote()`, `alle_gruen()` | Namen aller Tests; `(Name, Meldung)` jedes Tests, der nicht PASS ist; ob es Tests gibt und alle PASS sind. In einer Meldung (`{rote()}`) stehen beide als lesbarer Text: „Login“, „Suche“ |
| `rote_auf(seite, ersetze)` | zweiter Lauf auf einer veränderten Übungsseite, siehe „Web-Tests“ |
| `texte(t, stufe=None)` | Texte der Log-Meldungen von Test `t`, wahlweise nur einer Stufe (`"WARN"`) |
| `zeilen_von(text)`, `alle_zeilen_von(text)` | wie im Python-`check` |
| `befehl`, `optionen` | Kommandozeile des Laufs und die Optionen zwischen `robot` und `tests.robot` (siehe `befehl` unten) |
| `ausgabe` | Konsolenausgabe von `robot` |
| `fehler` | Meldungen beim Einlesen der Datei (etwa ein unbekannter Abschnitt) |
| `rc` | Rückgabewert von `robot`: Zahl der roten Tests |
| `ergebnis` | das `robot.api.ExecutionResult` für alles Weitere |
| `code` | Inhalt der Editor-Datei; in `.robot` und `.resource` ohne Kommentare (`#` am Zeilenanfang oder als neue Zelle) und mit genau vier Leerzeichen zwischen Zellen (Tabs und längere Abstände werden vereinheitlicht) |
| `code_roh` | Inhalt der Editor-Datei mit Kommentaren |
| `pruefe` | wie bei Python-Aufgaben |

Prüf, was ausgeführt wurde, nicht was im Text steht: `benutzt()` und `fest_gewartet()` statt `"Sleep" not in code`. Eine Textsuche lässt sich umgehen (`Evaluate    time.sleep(2)    modules=time`, `Sl${EMPTY}eep`) und lehnt richtige Lösungen ab, wenn ein Kommentar das Wort nennt. Bekannte Umgehungen gehören als `falsch`-Block in die Aufgabe, gerade bei Einstufungsaufgaben: Dort führt eine bestandene Umgehung zu einer falschen Empfehlung zum Überspringen. „Der Test ist grün“ allein reicht nicht: Prüf auch, dass das Gelernte ausgeführt wurde und die Prüfung im Test noch steht (etwa `benutzt(t, "Get Text")`). Sonst besteht, wer die Prüfzeile löscht oder ein `Sleep` einbaut. Bei Aufgaben zum Reparieren, Ändern und Schreiben prüft `npm test` das: Die Musterlösung ohne ihre Prüfzeilen darf nicht bestehen. Meist reicht `pruefe(not ungeprueft(), …)`. Für Argumente eines Keywords `argumente()` statt Textsuche.

````markdown
## Dein erster Test im Browser {id=erster-test-im-browser typ=schreiben sprache=robot}

```python check
t = test("Umgebung stimmt")
pruefe(t is not None, "Es gibt keinen Test mit dem Namen Umgebung stimmt.")
pruefe(benutzt(t, "Should Be Equal"), "Prüfe den Wert mit Should Be Equal.")
pruefe(t["status"] == "PASS", "Der Test ist noch rot.")
```
````

`vorhersage` mit `sprache=robot`: Vorhergesagt wird, was `Log To Console` ausgibt, wie `print()` in Python. Robots eigene Konsole zählt dabei nicht. Wiederholungskarten mit Robot-Code stehen als ```` ```robot karte ````, ebenfalls mit `Log To Console`.

Mehrere Dateien: `datei=…` in der Überschrift legt die Datei im Editor fest (Standard `tests.robot`, `.py` bekommt Python-Farben). ```` ```robot beilage <name> ```` legt weitere Dateien daneben, nur zum Lesen: Resource-Dateien, Variablendateien, Libraries, `tests.robot` (Pflicht, wenn der Editor eine andere Datei zeigt) und Übungsseiten (`.html`). Ein Ordner davor ist erlaubt (`resources/login.resource`). Robot Framework startet immer `tests.robot` im selben Ordner, relative Pfade gelten wie auf dem Rechner.

`befehl`: Kommandozeile unter dem Editor, Form `robot … tests.robot`. Lernende können sie ändern; ändert die Aufgabe den Befehl, steht der richtige in `befehl-loesung`. Musterlösung und `richtig` laufen mit `befehl-loesung`, `falsch` und Startcode mit `befehl`.

### Web-Tests: Übungsbrowser und Selektor-Schritte

Eine echte Browser Library gibt es im Browser nicht. Dafür gibt es zwei Bausteine:

- **Übungsbrowser** (`static/robot/Uebungsbrowser.py`): `Library    Uebungsbrowser    timeout=2s` bietet Keywords mit Namen und Argumenten der Browser Library (`New Browser`, `New Page`, `Fill Text`, `Click`, `Get Text`, `Get Title`, `Get Element Count`, `Get Attribute`, `Wait For Elements State`, `Set Browser Timeout`, `Take Screenshot`, `Close Browser` …) und spielt Übungsseiten aus `.html`-Beilagen nach. `New Page` nimmt den Dateinamen am Ende der Adresse. Wie das Original: Selektoren `css=`, `id=`, Text und `>>` (ein Text-Selektor prüft in einer Kette auch den Treffer selbst), strikter Modus für `Click`, `Fill Text`, `Get Text` und `Wait For Elements State`, Warten auf Elemente bis zum Timeout, Prüfungen mit Operatoren, die `retry_assertions_for` lang wiederholt werden (Vorgabe 1 s); Meldungen im Wortlaut der Browser Library; kein XPath. Verhalten der Seite über Attribute: `data-erscheint-nach="SEL"`, `data-verschwindet-nach="SEL"`, `data-verzoegerung="ms"`, `data-verzoegerung-weg="ms"`, `data-aktiv-nach="SEL"`, `data-text-nach="SEL"` mit `data-neuer-text`; mit `data-nur-wenn="code=SOMMER; name!=*"` nur, wenn die Felder (nach `id`) beim Klick diese Werte haben (`!=` ungleich, `*` irgendetwas eingetragen). `{benutzer}` in einem Text, der nach einem Klick erscheint, wird zum Wert des Felds `benutzer`. Die App zeigt die Seite bedienbar mit demselben Verhalten (`src/lib/uebungsseite.ts`), das HTML ohne diese Attribute. Einen kurzen `timeout` beim Einbinden setzen, sonst wartet eine falsche Lösung im Test 10 s. Nach Änderungen an Web-Lektionen oder am Übungsbrowser die Gegenprobe mit der echten Library laufen lassen: `scripts/browser-gegenprobe/gegenprobe.py` (Anleitung im Skript).
- **Findet der Test einen Fehler?** `rote_auf("seite.html", {"42 EUR": "52 EUR"})` startet im Prüf-Code dieselben Tests noch einmal auf einer veränderten Seite und liefert `{Name: Meldung}` der roten Tests. So zählt das Verhalten statt des Wortlauts: Der eigene Test muss auf der richtigen Seite grün und auf jeder fehlerhaften rot sein. Erst `alle_gruen()` prüfen, dann höchstens drei fehlerhafte Seiten (jeder rote Lauf kostet etwa eine Sekunde).
- **Übungsseiten im echten Browser:** Jede `.html`-Beilage erscheint beim Build auch unter `uebung/<name>.html` der Live-Seite, mit `static/uebung/verhalten.js` für die `data-`-Attribute. Das Abschlussprojekt nutzt sie, wenn es keinen Zugang zur Team-Anwendung gibt. Eine Seite mit demselben Namen muss darum überall gleich sein; sonst bricht der Build ab.
- **`typ=selektor`**: Lernende sehen die Seite gerendert und als HTML, tippen einen Selektor und sehen die Treffer. ```` ```html seite ```` ist die Seite, `data-ziel` markiert das Gesuchte (die App entfernt das Attribut vor dem Anzeigen). Optional ```` ```html seite-neu ````: dieselbe Seite nach einem Update; der Selektor muss auf beiden genau die markierten Elemente treffen. `loesung`, `richtig` und `falsch` sind je ein Selektor in einer Zeile (```` ```text loesung ````), `start` optional. Hier geht auch `xpath=`. `npm test` prüft mit jsdom: `loesung` und `richtig` treffen, `start` und `falsch` nicht.

Regeln für Robot-Lektionen (prüft `npm test`, `tests/kurs/lektionen.test.ts`):

- 1 bis 3 Lernziele, 15 bis 45 Minuten, keine `lokal`- und keine `robot`-Schritte
- jedes Niveau hat mindestens eine Aufgabe mit Robot-Code und eine Schreibaufgabe; Einstieg füllt Lücken in der Musterlösung, Basis und Sicher schreiben selbst, das Gerüst nimmt ab, Sicher hat mindestens zwei Schreibaufgaben (wie in Python)
- außerhalb des Mini-Projekts mindestens eine `frage` oder `vorhersage` und 1 bis 2 Einstufungsaufgaben
- mindestens zwei Wiederholungskarten
- jeder Block mit mehr als drei Lektionen endet mit einem Mini-Projekt (`art: projekt`, Titel „Mini-Projekt:“): eine fremde Testsuite mit mindestens 20 Codezeilen, keine neuen Konzepte

Ohne Lauf im Browser geht nicht: `[Timeout]`, die Bibliotheken `Process`, `Telnet`, `Dialogs`, `Screenshot` sowie die echte Browser Library und SeleniumLibrary. Was geht und was nicht, steht in `docs/architektur.md` unter „Robot Framework im Browser“.

Jede Aussage über Robot Framework wird vor dem Schreiben mit einem echten Lauf geprüft: Fehlermeldungen, Exit-Codes, Reihenfolgen. Aufgaben mit `sprache=robot` prüft `npm test` selbst mit echtem Robot Framework: Musterlösung und `richtig` müssen bestehen, `falsch` muss scheitern.

## Lokal

Etappe 4 „Lokal und im Team“ liegt unter `lessons/lokal/`: Robot Framework und VS Code auf dem eigenen Rechner, der erste lokale Lauf, die echte Browser Library, Pipeline und das Abschlussprojekt; in Etappe 5 kommt `lessons/lokal/libraries-testen/` mit pytest dazu. Hier gibt es `lokal`-Übungen mit Selbstcheck (Anleitung, `selbstcheck` mit zwei bis sechs Punkten, `tipp`, `merksatz`); die App kann nicht prüfen, was auf dem Rechner passiert, sie vertraut dem Selbstcheck. Befehle, die man eintippt, stehen als eigener Codeblock: Die App zeigt daneben „Kopieren“, und `npm test` lehnt Befehle ab, die nur im Satz stehen. Die Ansicht hat eine Spalte, der Selbstcheck steht unter der Anleitung.

`bericht`: für freien Text, den die App nicht bewerten kann. `felder` und `loesung` haben dieselben Namen in derselben Reihenfolge, eine Zeile pro Feld (`- Titel: Was ist kaputt?` und `- Titel: Versand kostenlos schon unter 30,00 EUR`). `selbstcheck` nennt, worauf es ankommt. Was jemand schreibt, liegt wie ein Code-Entwurf im Lernstand.

`frage`: je eine Antwort pro Block. Falsche Antworten (`wahl`) bekommen nach `---` die Erklärung, warum sie nicht stimmen; genau eine ist `wahl-richtig`, deren Erklärung steht in `erklaerung`.

Regeln für lokale Lektionen:

- kein `niveau`, keine Startcode-Varianten, keine Einstufungsaufgaben, kein `robot`-Schritt
- 1 bis 3 Lernziele, 15 bis 40 Minuten
- mindestens eine `lokal`-Übung, im Abschlussprojekt mindestens zwei
- außerhalb des Abschlussprojekts mindestens eine `frage` oder `vorhersage`
- das Abschlussprojekt ist der letzte Block, alle seine Lektionen tragen `art: projekt` und beginnen mit „Abschlussprojekt:“

## Einführung

Die Lektionen der freiwilligen Einführung liegen unter `lessons/einfuehrung/` und stehen im Lehrplan unter `einfuehrung`, nicht in einem Block. Frontmatter: `art: einfuehrung`, `fuehrt_ein: []`. Eigene Regeln (prüft `npm test`): kein `niveau` und keine Niveau-Varianten im Startcode, keine Einstufungsaufgaben, mindestens eine Aufgabe, höchstens 20 Minuten, Robot-Schritt am Ende, mindestens 2 Karten. Der gezeigte Code nutzt nur, was Lektion 1 einführt (`print`, Text, Kommentare). Die Regeln für Niveaus und Schreibaufgaben gelten hier nicht; Aufgaben werden geprüft wie überall.

## IDs und Versionen

Überschrift: `id=` ist Pflicht und ändert sich nie, der Fortschritt hängt daran. Dasselbe gilt für den Dateinamen der Lektion. Ändert sich der Inhalt einer Lektion so, dass gespeicherter Code nicht mehr passt, wird `version:` im Frontmatter erhöht: Gespeicherter Code offener Schritte wird dann verworfen, erledigte Schritte bleiben erledigt.

## Vorhersagen und Denkfehler

`denkfehler`: typische falsche Vorhersage, dann `---`, dann die Erklärung. Der Vergleich ignoriert Leerzeichen am Zeilenende und Anführungszeichen um ganze Zeilen. Innerhalb von `[ ]`, `( )` und `{ }` zählen Anführungszeichen und Leerzeichen nicht: `["b", "c"]` gilt wie `['b', 'c']`, die App zeigt dann die genaue Schreibweise. Ein Denkfehler muss sich auch in diesem lockeren Vergleich von der echten Ausgabe unterscheiden, das prüft `npm test`.

## Einstufungsaufgaben

Ein Abschnitt mit `zweck=einstufung` in der Überschrift erscheint nicht im Lektionsablauf. Er ist eine Aufgabe für den Einstufungstest und prüft die neuen Konzepte der Lektion. Erlaubt sind `vorhersage`, `luecke`, `bug`, `aendern` und `schreiben`, nur mit `start` (keine Niveau-Varianten), ohne `niveau` und ohne Pflicht-`merksatz`. Die Abschnitte stehen am Ende der Datei:

```markdown
## Einstufung: Syntaxfehler reparieren {id=einstufung-syntaxfehler-reparieren typ=bug zweck=einstufung}
```

## Prüfungen

Im `check`-Block verfügbar: alle Namen aus dem Code der Lernenden, `ausgabe` (stdout als String), `code` (Quelltext), `pruefe(bedingung, meldung)`, `nochmal(**variablen)`, `aufrufe(name)`, `argumente(name)`, `zeilen_von(text)` (Zeilen ohne Rand-Leerraum, leere weggelassen) und `alle_zeilen_von(text)` (leere bleiben). Comprehensions gibt es im Kurs nicht, auch nicht im Prüf-Code: Für die häufigste Zeile `[z.strip() for z in ausgabe.splitlines() if z.strip()]` steht `zeilen_von(ausgabe)` bereit, alles andere wird eine Schleife. `npm test` lehnt jede Comprehension in jedem Code-Block ab. `aufrufe("print")` zählt Aufrufe einer Funktion oder Methode über den Syntaxbaum; `print (` mit Leerzeichen und Kommentare zählen richtig. Nicht `code.count("print(")` verwenden. `argumente("warte_auf")` liefert je Aufruf `(positionale Werte, Schlüsselwort-Werte)`, feste Werte wie `30` gelesen, alles andere als `None`; so erkennt eine Prüfung `warte_auf("x", 30)` und `warte_auf("x", sekunden=30)` gleich.

`npm test` prüft ab Lektion 2 jede Python-Aufgabe (`schreiben`, `aendern`, `bug`) auch mit einer Lösung, die nur die erwartete Ausgabe druckt: Sie darf nicht bestehen. Abhilfe ist `nochmal()` mit anderen Daten oder `aufrufe()` für das, was die Aufgabe verlangt.

Fragen, deren Antworten ganze Robot-Zeilen sind (in Backticks, mit Trennung durch vier Leerzeichen), brauchen eine `probe`: eine Robot-Datei mit genau einmal `{wahl}`. `npm test` setzt jede Antwort ohne Backticks ein und führt die Datei mit Robot Framework aus; nur die richtige Antwort darf grün sein. Weitere Dateien für die Probe stehen als `beilage` im selben Schritt; in Fragen zeigt die App sie nicht. Mit `datei=` im Kopf bekommt die Probe einen anderen Namen, etwa `datei=tests/login.resource` für Pfade aus einem Unterordner; gestartet wird immer eine `tests.robot`.

```robot probe
*** Test Cases ***
Probe
    {wahl}
    Should Be Equal    ${umgebung}    QA
```

Robot-Code im Fließtext (etwa in „Wofür in Robot Framework?“ oder im Hintergrund) läuft nicht, weil er Keywords des Teams nutzt oder absichtlich Fehler zeigt. `npm test` liest ihn aber mit Robot Framework ein: Abschnitte, Settings und Tests müssen fehlerfrei sein.

`nochmal()` führt den Code der Lernenden erneut aus und ersetzt dabei die erste Zuweisung auf oberster Ebene an jeden genannten Namen durch den neuen Wert. Spätere Zuweisungen wie `name = name.upper()` bleiben und rechnen mit dem neuen Wert weiter. Ergebnis: alle Variablen plus `ausgabe`. So prüft man das Verhalten, statt Code-Text zu durchsuchen:

```python
fall = nochmal(int_config={"timeout": 10})
pruefe(fall.wirksam["timeout"] == 10, "Funktioniert dein Code auch mit anderen Daten?")
```

Regeln für Prüfungen:

- Testdaten eindeutig wählen: Prüft man eine Ausgabe, darf kein anderer Wert im Code dieselbe Ausgabe erzeugen (nicht `INT` und `QA` beide `gelb`).
- Verhalten prüfen (`ausgabe`, Variablen, `nochmal`), nicht Code-Text (`"30" in code`). Ausnahme: Die Aufgabe dreht sich um den Code selbst, etwa „mach die Zeile zum Kommentar“ oder „mit einem einzigen `print()`“.
- Typische Fehler als `falsch` hinterlegen; die Pipeline stellt sicher, dass die Prüfung sie ablehnt.
- Andere richtige Lösungen als `richtig` hinterlegen; die Pipeline stellt sicher, dass die Prüfung sie annimmt. Prüfungen in beide Richtungen ausprobieren: Wird Falsches abgelehnt? Wird anders geschriebenes Richtiges angenommen?
- In `nochmal()` alle Eingaben variieren, die das Ergebnis beeinflussen (nicht nur `bestanden`, auch `gesamt`). Sonst besteht eine Lösung mit fest eingetragener Zahl.

Muster für die späteren Python-Blöcke:

- **Fehler prüfen:** Den Aufruf in `try`/`except` setzen und die Meldung vergleichen (`str(fehler)`). `nochmal()` reicht Fehler aus dem Code der Lernenden durch, auch `AssertionError`.
- **Dateien lesen („Dateien lesen“):** Aufgaben lesen mit `io.StringIO(text)` wie aus einer Datei. `open()` zum Lesen steht nur in Beispielen, weil es in der Werkbank keine Dateien vom Rechner gibt.
- **Dateien schreiben (ab „Dateien schreiben“):** Dateien entstehen wirklich, im Speicher des Browsers, und bleiben zwischen den Läufen erhalten. Prüfungen schreiben darum zuerst einen alten Inhalt in die Datei, rufen `nochmal()` auf und lesen dann. So fällt `"a"` statt `"w"` auf, unabhängig davon, was vorher passiert ist. Endlosschleifen in Start- oder Falsch-Code vermeiden: Unter Node gibt es keinen Timeout.
- **Module simulieren („Eigene Module“):** `exec(code, {"__name__": "logtools"})` prüft, ob ein Import still bleibt.
- **logging („Brücke zu Robot Framework“):** Der Runner setzt `logging` vor jedem Lauf zurück, also wirkt `basicConfig` bei jedem Lauf. Ob Meldungen wirklich über einen Logger gehen statt über `print`, prüft ein eigener `logging.Handler`, der die Datensätze sammelt.
- **sys.exit:** Im normalen Lauf endet der Code still. Ruft die Prüfung `nochmal()` auf, fängt sie `SystemExit` selbst ab; sonst meldet der Runner „mit sys.exit() beendet“.
- **Mini-Projekte** entstehen aus ihrer Quelle (`*.quelle.md`, siehe „Mini-Projekte“), damit alle Kopien gleich bleiben. Das Sicher-Gerüst behält die Beispieldaten, und die Aufgabe zeigt die ganze erwartete Ausgabe.

## Regeln für den Text

- ein neues Konzept pro Schritt
- höchstens 3 Sätze, dann Code
- jedes Fachwort beim ersten Auftreten erklären
- nur Konzepte aus früheren Lektionen benutzen, in der Lernreihenfolge des Lehrplans, also nach Etappen (prüft `npm test`, auch in Python-Beilagen und `.py`-Dateien im Editor)
- Verweise auf andere Blöcke nennen den Titel, nicht die Position: „im Block „Datenstrukturen““ statt „Block 3“, „Etappe 2“ oder „nächste Lektion“. Die App zeigt Etappen und Blöcke ohne Nummern; `npm test` lehnt solche Verweise im Text ab
- höchstens drei fett gesetzte Fachbegriffe pro Schritt im Fließtext; Listen, die mit einem fetten Label beginnen, und Tabellen zählen nicht (prüft `npm test`). Betonung kursiv, nicht fett
- eine Forderung pro Listenpunkt, nummeriert in der Reihenfolge, in der man sie tippt
- Ausgaben im Text stehen als ```` ```ausgabe ````: Die App zeigt sie als helle Konsole mit dem Label „Ausgabe“, nicht wie Code (prüft `npm test`)
- Befehle, die je nach Betriebssystem anders lauten, stehen als ```` ```windows ```` und ```` ```unix ````. Die App zeigt einen Umschalter, Windows ist vorgewählt, die Wahl gilt in allen Lektionen
- Nachschlagewissen wie große Keyword-Tabellen steht eingeklappt: `<details class="spickzettel"><summary>Spickzettel: …</summary>`, Leerzeile, Tabelle, Leerzeile, `</details>`. Im Text darüber nur, was gleich gebraucht wird
- Einstieg-Lücken: mindestens eine Lücke pro Aufgabe verlangt Nachdenken (welcher Schlüssel?), nicht nur Abschreiben aus der Aufgabe

## Definition of Done

Eine Lektion ist fertig, wenn alle Punkte stimmen. „Test“ heißt: `npm test` oder ein Browser-Test prüft es bei jedem Pull Request, nichts davon muss jemand nachsehen. „Mensch“ heißt: Das sieht nur ein Mensch. Diese Punkte prüft ein Fachreview als Stichprobe (R20). Vorschlag für den Umfang, bis das Team ihn festlegt: je Block eine Lektion ganz auf Niveau Einstieg und eine auf Sicher, dazu jede Lektion mit einem neuen Schritttyp. Bis 28.12.2026 waren alle Fachreviews KI-Reviews; die menschliche Stichprobe (Etappe 1 komplett, etwa 10 % von Etappe 2, 20 Robot-Beispiele lokal) steht vor dem Team-Start aus.

| Punkt | Prüft |
| --- | --- |
| Datei passt zum Lehrplan: Titel, Block, Konzepte, Mini-Projekt am Blockende | Test |
| 1 bis 3 Lernziele, Dauer im Rahmen, ein Robot-Schritt am Ende (Python) | Test |
| Gezeigter Code nutzt nur Konzepte bis zu dieser Lektion | Test |
| Musterlösung und `richtig` bestehen; Startcode, `falsch` und reines Drucken der Ausgabe bestehen nicht | Test |
| Niveaus: Gerüst nimmt von Einstieg zu Sicher ab, Lücken nur auf Einstieg | Test |
| Robot-Aufgaben laufen mit Robot Framework 7.5.1; Robot-Skizzen im Text lassen sich fehlerfrei einlesen | Test |
| Vorhersagen und Karten laufen, Denkfehler weichen von der echten Ausgabe ab | Test |
| Einstufungsaufgaben vorhanden und lauffähig | Test |
| Einstufungsaufgaben trennscharf: Wer das Thema nicht kann, besteht sie nicht zufällig; bekannte Umgehungen stehen als `falsch` drin | Mensch |
| Neuer Fachbegriff steht im Glossar, sein Link zeigt auf eine vorhandene Lektion | Mensch (Eintrag), Test (Link) |
| Titel nach der Konvention oben: Fachwort mit kurzem Zusatz | Mensch |
| Fachlich richtig: Aussagen zu Python und Robot Framework stimmen, Beispiele passen zum Teamalltag | Mensch (Fachreview) |
| Verständlich auf Einstieg: einmal ganz durchgearbeitet, die Tipps führen der Reihe nach zur Lösung | Mensch |
| Prüfungen messen das Lernziel, nicht den Text: `nochmal()`, `aufrufe()`, `argumente()`, `benutzt()` statt Suche im Code | Mensch, teils Test |
| Aufgaben mit mehreren Bedingungen: Auftrag in einem Satz, Bedingungen als Liste | Test in umgestellten Blöcken, sonst Mensch |
| Hinweise bei typischen Fehlern sind deutsch und helfen weiter | Test (Runner-Hinweise), Mensch (Stichprobe) |
| `version` erhöht, wenn gespeicherter Code offener Schritte nicht mehr passt | Mensch |
| Spürbare Änderung für Teilnehmende steht in der Änderungsnotiz (`src/lib/aenderungen.ts`) | Mensch |
| Nach dem Merge live und grün | Test (Deploy und Live-Check) |

## Was `npm test` an Lektionen prüft

Die Pipeline lässt eine Lektion nur durch, wenn all das stimmt:

- Lehrplan: jedes Konzept wird genau einmal eingeführt; jeder Block endet mit einem Mini-Projekt (`art: projekt`, Titel „Mini-Projekt: …“, keine neuen Konzepte). Jede Lektionsdatei passt zum Lehrplan: Titel (ein Untertitel nach dem Lehrplan-Titel ist erlaubt, keine Anführungszeichen), Block, Blocktitel, `fuehrt_ein` und `dauer_min` (die Pilot-Auswertung misst dagegen). Kein Quelltext unter `src/` vergleicht Lektionen nach Fach oder Block; die Reihenfolge kommt allein aus dem Lehrplan (`kursRang`).
- Titel (Konvention, nicht geprüft): Ein Fachwort im Titel bekommt einen kurzen Zusatz nach Gedankenstrich, der sagt, worum es geht: „Eingebaute Helfer – sum, max, sorted und join“. Der Doppelpunkt steht nur nach einer Art: „Mini-Projekt: …“, „Abschluss: …“, „Abschlussprojekt: …“. Führt eine Lektion einen neuen Fachbegriff ein, bekommt er einen Eintrag in `src/lib/glossar.ts` mit `lektion:` auf diese Lektion; `npm test` prüft, dass die Lektion existiert.
- Aller gezeigte Code (Beispiele, Startcode, Lösung, Karten, Einstufungsaufgaben) und jede `richtig`-Lösung nutzt nur Konzepte aus früheren Lektionen plus die eigenen `fuehrt_ein`. „Früher“ berechnet der Lehrplan aus der Reihenfolge. Erkannt per AST: Schleifen, Funktionen, if, Dictionaries, f-Strings usw. Methoden nur grob. Dazu eine Positivliste: Jede aufgerufene eingebaute Funktion und jedes importierte Modul muss in `tests/kurs/konzepte.py` einem Konzept zugeordnet sein (`sum`, `min`, `max`, `any`, `all` gehören zur Lektion „Eingebaute Helfer“, `sorted` zu „Listen ändern und ausschneiden“). Was fehlt, etwa `enumerate`, `zip`, `globals` oder ein neues Modul, meldet `npm test` als nicht eingeführt. Comprehensions sind gesperrt. Absichtlich kaputter Startcode (Syntaxfehler) wird übersprungen; die Musterlösung daneben wird geprüft.
- Musterlösung und jede `richtig`-Lösung bestehen, jede Startcode-Variante und jede `falsch`-Lösung besteht nicht; jede Aufgabe hat einen Merksatz, jede Schreibaufgabe mindestens ein `richtig`.
- Vorhersage-Code und Karten laufen fehlerfrei, Denkfehler weichen von der echten Ausgabe ab.
- Kursregeln:
  - 1 bis 3 Lernziele
  - genau ein `robot`-Schritt, als letzter Schritt, für alle Niveaus
  - mindestens eine Aufgabe `schreiben` auf jedem Niveau
  - Einstieg: `start-einstieg` einer Schreibaufgabe ist die Musterlösung mit Lücken `___`; jede Lücke ist ein einzelner Wert (eine Zeile, höchstens 40 Zeichen; Kommentarzeilen zählen nicht)
  - Basis und Sicher: kein `___` im Startcode von Schreibaufgaben
  - das Gerüst nimmt ab: Codezeilen im Startcode Einstieg > Basis > Sicher
  - Sicher: mindestens zwei Schreibaufgaben
  - Lesen nimmt von Einstieg zu Sicher ab, Schreiben nimmt zu
  - mindestens 2 Wiederholungskarten
  - 1 bis 2 Einstufungsaufgaben, die mindestens ein neues Konzept der Lektion nutzen; sie werden geprüft wie Aufgaben (Lösung besteht, Startcode und `falsch` nicht)
  - Mini-Projekt (`art: projekt`, letzte Lektion jedes Blocks): keine neuen Konzepte, keine Einstufungsaufgaben, mindestens ein gezeigtes Skript mit 20 oder mehr Codezeilen. Das Skript steht in vielen Blöcken; jede Zeile des Skripts aus der Vorhersage darf nur in höchstens einem Drittel der Kopien anders sein. So fällt auf, wenn eine Änderung nicht in alle Kopien übernommen wurde.
