---
titel: "Abschlussprojekt: Testfall planen"
dauer_min: 40
version: 2
art: projekt
fuehrt_ein: []
ziele:
  - Einen Testfall auswählen, der sich für die erste Automatisierung eignet
  - Schritte, Testdaten und erwartete Ergebnisse so beschreiben, dass daraus Keywords werden
  - Aus dem Plan ein lauffähiges Testgerüst schreiben
---

## Dein Abschlussprojekt {id=dein-abschlussprojekt typ=info}

In diesem Block baust du einen echten Test für die Suite deines Teams, Schritt für Schritt:

1. **Planen** (diese Lektion): Testfall auswählen und beschreiben
2. **Schreiben**: Keywords und Test umsetzen
3. **Stabil machen**: Den Test wiederholt laufen lassen und Wackler beseitigen
4. **In die Pipeline**: Der Test läuft automatisch
5. **Review und Übergabe**: Jemand anderes kann den Test lesen, starten und pflegen

Ohne Zugang zur Anwendung des Teams nimmst du die Übungsseiten der Lern-App: dieselben Seiten wie im Block „Web-Grundlagen“, jetzt im echten Browser, unter `https://kehlig86.github.io/python_lernpfad/uebung/`. Als `BASIS_URL` trägst du die Anmeldeseite ein, `…/uebung/anmeldung.html`. Dort meldest du dich mit `anna` und `geheim` an. Die Seite begrüßt danach mit „Willkommen im Shop“ statt mit dem Namen; plane deinen Testfall danach. Alles andere bleibt gleich.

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

## Vom Plan zum Gerüst {id=vom-plan-zum-geruest typ=schreiben sprache=robot}

Aus dem Plan wird ein Test, der sich wie der Testfall liest. Die Keywords stehen schon als Gerüst bereit: Jedes meldet vorerst nur in der Konsole, was es später tun soll.

**Aufgabe:** Schreib den Test `Anmeldung mit gültigem Benutzer`.

1. Öffne die Anmeldeseite mit `Öffne Anmeldeseite`.
2. Melde den Benutzer `anna` mit `Melde An` an.
3. Prüfe mit `Startseite Sollte Begrüßen`, dass `anna` begrüßt wird.

```robot start
*** Test Cases ***
# Test „Anmeldung mit gültigem Benutzer“

*** Keywords ***
Öffne Anmeldeseite
    Log To Console    Noch nicht umgesetzt: Anmeldeseite öffnen

Melde An
    [Arguments]    ${benutzer}
    Log To Console    Noch nicht umgesetzt: als ${benutzer} anmelden

Startseite Sollte Begrüßen
    [Arguments]    ${benutzer}
    Should Not Be Empty    ${benutzer}
    Log To Console    Noch nicht umgesetzt: Begrüßung für ${benutzer} prüfen
```

```text tipp
Der Test steht unter `*** Test Cases ***`: der Name ganz links, darunter eingerückt die drei Keywords in der Reihenfolge aus dem Plan.
```

```text tipp
Der Benutzer ist ein Argument: `Melde An    anna` und `Startseite Sollte Begrüßen    anna`, mit vier Leerzeichen dazwischen.
```

```python check
t = test("Anmeldung mit gültigem Benutzer")
pruefe(t is not None, f"Es braucht den Test Anmeldung mit gültigem Benutzer. Gefunden: {namen()}")
pruefe(t["status"] == "PASS", f"Der Test ist rot: {t['message']}")
pruefe(benutzt(t, "Öffne Anmeldeseite"), "Der Test soll zuerst die Anmeldeseite öffnen: Öffne Anmeldeseite.")
pruefe(argumente(t, "Melde An") == [["anna"]], f"Melde An soll einmal mit anna laufen. Gelaufen: {argumente(t, 'Melde An')}")
pruefe(argumente(t, "Startseite Sollte Begrüßen") == [["anna"]], "Startseite Sollte Begrüßen soll prüfen, dass anna begrüßt wird.")
stellen = []
for schritt in ["Anmeldeseite öffnen", "als anna anmelden", "Begrüßung für anna prüfen"]:
    stellen.append(ausgabe.find(schritt))
pruefe(-1 not in stellen and stellen == sorted(stellen), "Die Schritte laufen in der Reihenfolge aus dem Plan: öffnen, anmelden, prüfen.")
pruefe(not ungeprueft(), f"Diese Tests prüfen nichts mehr: {ungeprueft()}. Lass die Prüfung in Startseite Sollte Begrüßen stehen.")
```

```robot loesung
*** Test Cases ***
Anmeldung mit gültigem Benutzer
    Öffne Anmeldeseite
    Melde An    anna
    Startseite Sollte Begrüßen    anna

*** Keywords ***
Öffne Anmeldeseite
    Log To Console    Noch nicht umgesetzt: Anmeldeseite öffnen

Melde An
    [Arguments]    ${benutzer}
    Log To Console    Noch nicht umgesetzt: als ${benutzer} anmelden

Startseite Sollte Begrüßen
    [Arguments]    ${benutzer}
    Should Not Be Empty    ${benutzer}
    Log To Console    Noch nicht umgesetzt: Begrüßung für ${benutzer} prüfen
```

```robot richtig
*** Test Cases ***
Anmeldung mit gültigem Benutzer
    [Documentation]    Zephyr: PRJ-T123
    öffne anmeldeseite
    melde an    anna
    startseite sollte begrüßen    anna

*** Keywords ***
Öffne Anmeldeseite
    Log To Console    Noch nicht umgesetzt: Anmeldeseite öffnen

Melde An
    [Arguments]    ${benutzer}
    Log To Console    Noch nicht umgesetzt: als ${benutzer} anmelden

Startseite Sollte Begrüßen
    [Arguments]    ${benutzer}
    Should Not Be Empty    ${benutzer}
    Log To Console    Noch nicht umgesetzt: Begrüßung für ${benutzer} prüfen
```

```robot falsch
*** Test Cases ***
Anmeldung mit gültigem Benutzer
    Melde An    anna
    Öffne Anmeldeseite
    Startseite Sollte Begrüßen    anna

*** Keywords ***
Öffne Anmeldeseite
    Log To Console    Noch nicht umgesetzt: Anmeldeseite öffnen

Melde An
    [Arguments]    ${benutzer}
    Log To Console    Noch nicht umgesetzt: als ${benutzer} anmelden

Startseite Sollte Begrüßen
    [Arguments]    ${benutzer}
    Should Not Be Empty    ${benutzer}
    Log To Console    Noch nicht umgesetzt: Begrüßung für ${benutzer} prüfen
```

```robot falsch
*** Test Cases ***
Anmeldung mit gültigem Benutzer
    Öffne Anmeldeseite
    Melde An    admin
    Startseite Sollte Begrüßen    admin

*** Keywords ***
Öffne Anmeldeseite
    Log To Console    Noch nicht umgesetzt: Anmeldeseite öffnen

Melde An
    [Arguments]    ${benutzer}
    Log To Console    Noch nicht umgesetzt: als ${benutzer} anmelden

Startseite Sollte Begrüßen
    [Arguments]    ${benutzer}
    Should Not Be Empty    ${benutzer}
    Log To Console    Noch nicht umgesetzt: Begrüßung für ${benutzer} prüfen
```

```markdown merksatz
Der Test nennt nur fachliche Schritte in der Reihenfolge des Testfalls. Wie sie technisch gehen, steht später in den Keywords.
```

## Testfall beschreiben {id=testfall-beschreiben typ=lokal}

Such dir deinen Testfall aus und beschreib ihn in `robot-lernen/docs/abschlussprojekt.md`:

```text
# Abschlussprojekt: <Name des Testfalls>

Quelle: <Schlüssel aus dem Testmanagement, etwa Zephyr, oder "eigener Testfall">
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
Ist ein Testfall im Testmanagement sehr lang, nimm für den Anfang nur den ersten sinnvollen Abschnitt, etwa bis zur ersten Prüfung. Den Rest automatisierst du, wenn die Strecke steht.
```

```text tipp
Findest du für ein Element keinen stabilen Selektor, notier es als offene Frage. Oft kann jemand aus der Entwicklung ein Attribut `data-testid` ergänzen.
```

```markdown merksatz
Erst der Plan, dann der Code: Was im Plan fehlt, fehlt später auch im Test.
```

## Gerüst anlegen {id=geruest-anlegen typ=lokal}

Mach aus deinem Plan ein lauffähiges Gerüst:

1. Leg `tests/06__abschluss/<name>.robot` an, so wie in der Aufgabe: ein Test, der die Schritte aus deinem Plan als fachliche Keywords aufruft, und darunter jedes Keyword als Gerüst mit `Noch nicht umgesetzt`.
2. Ergänz oben in der Datei `*** Settings ***` mit `Documentation`, der Quelle aus deinem Plan und `Test Tags`.
3. Starte die Suite.

```text
robot --outputdir ergebnisse tests/06__abschluss/
```

```markdown selbstcheck
- Die Datei hat Settings, einen Test und einen Abschnitt Keywords
- Die Konsole zeigt für jedes Keyword `Noch nicht umgesetzt`
- Der Test liest sich wie der Testfall aus deinem Plan
```

```text tipp
Fang mit dem Test an und lass ihn laufen: Robot meldet jedes Keyword, das noch fehlt, mit `No keyword with name … found`. Leg es dann als Gerüst an.
```

```text tipp
Der Lauf hält beim ersten roten Keyword an. Meldet er später `Variable '${PASSWORT}' not found.`, leg die Variable wie in „Umgebungen und Projektaufbau“ mit `${PASSWORT: Secret}    %{TESTPASS}` an.
```

```markdown merksatz
Ein rotes Gerüst ist ein guter Anfang: Jede Meldung sagt, welches Keyword als Nächstes dran ist.
```
