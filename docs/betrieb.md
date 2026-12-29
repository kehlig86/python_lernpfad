# Betrieb

Wie der Lernpfad ausgeliefert, zurückgerollt und gepflegt wird. Ziel (Gutachten G-018): Eine zweite Person kann einen Deploy und eine Lektionsänderung allein durchführen. Wer das ist, legt das Team fest (offen).

## Ausliefern

1. Änderung in einem Branch, Pull Request auf `main`.
2. Die Pipeline **Prüfen und Deploy** (`.github/workflows/pages.yml`) prüft alles: Typen, knip, Kurs- und App-Tests, Build, Größe der Startseite, Browser-Tests (Chromium vollständig, Firefox als Smoke-Test).
3. Erst wenn sie grün ist: mergen (Squash). Der Push auf `main` baut erneut und liefert `dist/` an GitHub Pages aus.
4. Danach läuft der **Live-Check** (`.github/workflows/live-check.yml`) gegen die ausgelieferte Seite, in Chromium und als iPhone. Er wartet, bis der neue Commit im Meta-Tag `lernpfad-version` steht.

Details zu Befehlen und Pipelines: [dev-setup.md](dev-setup.md).

## Zurückrollen

Bricht nach einem Deploy etwas, das der Live-Check oder jemand im Team meldet:

1. Den fehlerhaften Commit auf `main` mit `git revert <commit>` rückgängig machen, als Pull Request, und mergen. Die Pipeline liefert den alten Stand neu aus.
2. Eilt es sehr: Unter *Actions → Prüfen und Deploy* den letzten grünen Lauf von `main` öffnen und *Re-run all jobs* wählen. Das liefert den Stand dieses Commits erneut aus.
3. Den Lernstand der Lernenden betrifft beides nicht: Er liegt in ihrem Browser.

Achtung: Ein Revert, der Lektions-IDs (Dateinamen) oder Schritt-IDs ändert, lässt gespeicherten Fortschritt dieser Lektionen ins Leere laufen. IDs nie ändern; siehe [lektionen-schreiben.md](lektionen-schreiben.md).

## Eine Lektion ändern

1. Datei unter `lessons/<fach>/<block-id>/<id>.md` bearbeiten. Ablauf, Format und Regeln: [lektionen-schreiben.md](lektionen-schreiben.md).
2. Passt gespeicherter Code offener Schritte nicht mehr zur Aufgabe, `version:` im Frontmatter um 1 erhöhen. Erledigte Schritte bleiben erledigt.
3. Ändert sich die Dauer, `dauer_min` in der Lektion **und** in `lessons/lehrplan.json` anpassen (die Pilot-Auswertung misst dagegen).
4. Lokal `npm test` oder einfach den Pull Request: Die Kurstests führen jede Musterlösung, jede falsche Lösung und jede Variante mit dem echten Python und Robot Framework aus.

## Häufige Fragen von Lernenden

| Frage | Antwort |
| --- | --- |
| Mein Fortschritt ist weg. | Er liegt nur in diesem Browser auf diesem Rechner. Mit einer Sicherung (*Fortschritt → Sicherung exportieren*) geht es woanders weiter. Privatfenster und das Löschen der Browserdaten löschen ihn. |
| „Python konnte nicht geladen werden“ | Meist blockiert ein Proxy (im Firmennetz Netskope) `.wasm`-Dateien. Seite neu laden; hilft das nicht, an Kai bzw. die Betreuung wenden. |
| Meine alte Sicherung lässt sich nicht laden. | Sicherungen aus der Zeit vor dem neuen Lehrplan (Dezember 2026) passen nicht mehr zu den Lektionen. |
| Die Aufgabe ist richtig, wird aber abgelehnt. | Export *Für die Auswertung exportieren* an die Betreuung schicken; er enthält den Fehlversuch mit Meldung. |

## Speicher im Browser

Die App liegt unter `kehlig86.github.io`. Alle GitHub-Pages-Seiten dieses Kontos teilen sich diesen Ursprung und damit den Browser-Speicher (Gutachten G-026). Die App nutzt nur Schlüssel mit dem Präfix `python-lernpfad:`; andere Seiten unter derselben Adresse könnten sie trotzdem lesen. Abhilfe ist eine eigene Adresse, etwa beim Umzug auf das Hosting der Firma (GitLab Pages, offen).

## Offen (für den Team-Start)

- Zweite Person mit Schreibrechten im Repository und Zugriff auf die Pages-Einstellungen (G-018).
- Abstimmung von Messung und Auswertung mit Betriebsrat und Datenschutz (G-017), siehe [pilot.md](pilot.md).
- Rechte am Lernpfad selbst klären, dann `LICENSE` oder Nutzungsvermerk (G-016). Drittsoftware steht schon auf der Seite „Lizenzen und Hinweise“ (`lizenzen.html`, beim Build erzeugt).
