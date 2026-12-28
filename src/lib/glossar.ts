/**
 * Glossar: die wiederkehrenden Fachbegriffe an einer Stelle, aus jeder Ansicht über die Kopfleiste erreichbar.
 * `lektion` ist die Lektion, die den Begriff einführt; das Glossar verlinkt sie. `auch` sind weitere Suchwörter.
 */
export type GlossarBereich = 'python' | 'robot' | 'app';

export interface GlossarEintrag {
  begriff: string;
  bereich: GlossarBereich;
  /** Ein bis zwei Sätze. `Code` in Backticks. */
  erklaerung: string;
  lektion?: string;
  auch?: string[];
}

export const GLOSSAR_BEREICHE: Record<GlossarBereich, string> = {
  python: 'Python',
  robot: 'Robot Framework',
  app: 'In dieser App',
};

export const GLOSSAR: GlossarEintrag[] = [
  // Python
  { begriff: 'Variable', bereich: 'python', lektion: 's1-b01-l02', erklaerung: 'Ein Name für einen Wert, etwa `umgebung = "QA"`. Über den Namen liest und änderst du den Wert später.' },
  { begriff: 'Kommentar', bereich: 'python', lektion: 's1-b01-l01', erklaerung: 'Text hinter `#`, den Python überspringt. Für Notizen im Code. In Robot Framework gilt dasselbe.' },
  { begriff: 'Datentyp', bereich: 'python', lektion: 's1-b01-l03', auch: ['int', 'float', 'str', 'type'], erklaerung: 'Die Art eines Werts: Text (`str`), ganze Zahl (`int`), Kommazahl (`float`), Wahrheitswert (`bool`) und mehr. `type(wert)` zeigt ihn.' },
  { begriff: 'Bool', bereich: 'python', lektion: 's1-b01-l03', auch: ['True', 'False', 'Wahrheitswert'], erklaerung: 'Wahrheitswert: `True` oder `False`. Das Ergebnis von Vergleichen wie `status == 200`.' },
  { begriff: 'Objekt', bereich: 'python', lektion: 's1-b01-l03', erklaerung: 'Ein konkreter Wert mit Typ und Methoden. In Python ist alles ein Objekt, auch Zahlen und Strings.' },
  { begriff: 'String', bereich: 'python', lektion: 's1-b01-l04', auch: ['Text', 'str'], erklaerung: 'Text in Anführungszeichen, etwa `"QA"`. Strings lassen sich zusammensetzen, zerlegen und vergleichen.' },
  { begriff: 'Methode', bereich: 'python', lektion: 's1-b01-l04', erklaerung: 'Eine Funktion, die zu einem Objekt gehört, aufgerufen mit Punkt: `text.upper()`.' },
  { begriff: 'f-String', bereich: 'python', lektion: 's1-b01-l04', erklaerung: 'Ein String mit `f` davor; Werte in geschweiften Klammern werden eingesetzt: `f"Umgebung: {umgebung}"`.' },
  { begriff: 'Liste', bereich: 'python', lektion: 's1-b02-l01', auch: ['list'], erklaerung: 'Mehrere Werte in fester Reihenfolge, in eckigen Klammern: `["DEV", "QA"]`. Eine Liste lässt sich ändern.' },
  { begriff: 'Index', bereich: 'python', lektion: 's1-b02-l01', erklaerung: 'Die Position in einer Liste oder einem String, gezählt ab 0: `liste[0]` ist das erste Element, `liste[-1]` das letzte.' },
  { begriff: 'Slicing', bereich: 'python', lektion: 's1-b02-l02', auch: ['Ausschnitt'], erklaerung: 'Ein Ausschnitt mit `[start:ende]`, etwa `liste[1:3]`. Das Element an `ende` gehört nicht mehr dazu.' },
  { begriff: 'Dictionary', bereich: 'python', lektion: 's1-b02-l03', auch: ['dict', 'Schlüssel'], erklaerung: 'Paare aus Schlüssel und Wert in geschweiften Klammern: `{"QA": "gelb"}`. Man schlägt über den Schlüssel nach, nicht über eine Position.' },
  { begriff: 'Tupel', bereich: 'python', lektion: 's1-b02-l04', auch: ['tuple'], erklaerung: 'Wie eine Liste, aber unveränderlich, in runden Klammern: `("QA", 8080)`.' },
  { begriff: 'Set', bereich: 'python', lektion: 's1-b02-l04', auch: ['Menge'], erklaerung: 'Eine Menge ohne Doppelte und ohne feste Reihenfolge: `{"DEV", "QA"}`.' },
  { begriff: 'Bedingung', bereich: 'python', lektion: 's1-b03-l01', auch: ['if', 'elif', 'else'], erklaerung: '`if` führt Code nur aus, wenn eine Bedingung wahr ist; `elif` und `else` decken die anderen Fälle ab.' },
  { begriff: 'Einrückung', bereich: 'python', lektion: 's1-b03-l01', erklaerung: 'Leerzeichen am Zeilenanfang. Sie zeigen, welche Zeilen zu einem `if`, einer Schleife oder einer Funktion gehören; üblich sind vier.' },
  { begriff: 'Schleife', bereich: 'python', lektion: 's1-b03-l02', auch: ['for', 'while', 'break'], erklaerung: 'Wiederholt Code: `for` für jedes Element einer Liste, `while`, solange eine Bedingung gilt. `break` bricht die Schleife ab.' },
  { begriff: 'assert', bereich: 'python', lektion: 's1-b03-l04', erklaerung: 'Prüft eine Bedingung und bricht mit `AssertionError` ab, wenn sie falsch ist.' },
  { begriff: 'Comprehension', bereich: 'python', lektion: 's1-b03-l05', erklaerung: 'Baut eine Liste in einer Zeile: `[z.strip() for z in zeilen if z]`.' },
  { begriff: 'Funktion', bereich: 'python', lektion: 's1-b04-l01', auch: ['def'], erklaerung: 'Ein benannter Codeblock mit `def`, den man mehrfach aufruft. Sie bekommt Parameter und gibt mit `return` ein Ergebnis zurück.' },
  { begriff: 'Rückgabewert', bereich: 'python', lektion: 's1-b04-l01', auch: ['return'], erklaerung: 'Was eine Funktion mit `return` zurückgibt. Ohne `return` gibt sie `None` zurück.' },
  { begriff: 'Parameter und Argument', bereich: 'python', lektion: 's1-b04-l02', erklaerung: 'Parameter sind die Namen in der Funktionsdefinition, Argumente die Werte beim Aufruf.' },
  { begriff: 'Gültigkeitsbereich', bereich: 'python', lektion: 's1-b04-l03', auch: ['Scope'], erklaerung: 'Wo ein Name gilt. Eine Variable, die in einer Funktion entsteht, gibt es nur dort.' },
  { begriff: 'Modul', bereich: 'python', lektion: 's1-b04-l04', auch: ['import'], erklaerung: 'Eine Python-Datei, deren Funktionen man mit `import` in anderen Dateien nutzt.' },
  { begriff: 'Exception', bereich: 'python', lektion: 's1-b05-l01', auch: ['try', 'except', 'raise', 'Fehler'], erklaerung: 'Ein Fehler zur Laufzeit, etwa `KeyError`. Mit `try` und `except` fängt man ihn ab, mit `raise` löst man ihn selbst aus.' },
  { begriff: 'Traceback', bereich: 'python', lektion: 'e-l03', auch: ['Fehlermeldung'], erklaerung: 'Die Fehlermeldung von Python. Unten stehen Fehlerart und Beschreibung, darüber die Zeilen, die dorthin geführt haben.' },
  { begriff: 'with', bereich: 'python', lektion: 's1-b05-l03', auch: ['open', 'Datei'], erklaerung: 'Öffnet etwa eine Datei und schließt sie sicher wieder, auch bei Fehlern: `with open("log.txt") as datei:`.' },
  { begriff: 'JSON', bereich: 'python', lektion: 's1-b05-l05', erklaerung: 'Ein Textformat für strukturierte Daten. Python liest es mit dem Modul `json` als Dictionaries und Listen.' },
  { begriff: 'Klasse', bereich: 'python', lektion: 's1-b06-l01', auch: ['class', 'Instanz'], erklaerung: 'Ein Bauplan für Objekte mit eigenen Daten und Methoden, definiert mit `class`. Ein Objekt der Klasse heißt Instanz.' },
  { begriff: 'self', bereich: 'python', lektion: 's1-b06-l02', erklaerung: 'Der erste Parameter jeder Methode einer Klasse: das Objekt, mit dem die Methode gerade arbeitet.' },
  { begriff: 'Debugging', bereich: 'python', lektion: 's1-b07-l01', erklaerung: 'Fehler systematisch suchen: Meldung lesen, Werte ausgeben, Annahmen einzeln prüfen.' },
  { begriff: 'Virtuelle Umgebung', bereich: 'python', lektion: 's1-b07-l02', auch: ['venv'], erklaerung: 'Ein eigener Ordner mit Python und Paketen für ein Projekt, damit sich Projekte nicht in die Quere kommen.' },
  { begriff: 'Paket und pip', bereich: 'python', lektion: 's1-b07-l03', auch: ['pip install', 'Paket'], erklaerung: 'Ein Paket ist fremder Code zum Installieren, etwa Robot Framework. `pip install robotframework` installiert es.' },

  // Robot Framework
  { begriff: 'Robot Framework', bereich: 'robot', lektion: 's2-b01-l01', erklaerung: 'Ein Werkzeug für automatisierte Tests, die sich wie eine Liste von Schritten lesen. Die Schritte heißen Keywords und kommen aus Libraries.' },
  { begriff: 'Testfall', bereich: 'robot', lektion: 's2-b01-l01', auch: ['Test Case', '*** Test Cases ***'], erklaerung: 'Ein Test unter `*** Test Cases ***`: ein Name in der ersten Spalte, darunter eingerückt die Schritte.' },
  { begriff: 'Zwei Leerzeichen', bereich: 'robot', lektion: 's2-b01-l01', auch: ['Trennzeichen', 'Abstand'], erklaerung: 'Robot Framework trennt Keyword und Argumente durch mindestens zwei Leerzeichen; üblich sind vier. Ein einzelnes Leerzeichen gehört zum Text.' },
  { begriff: 'PASS, FAIL, SKIP', bereich: 'robot', lektion: 's2-b01-l01', auch: ['bestanden', 'rot', 'grün'], erklaerung: 'Der Status eines Tests: bestanden, fehlgeschlagen, übersprungen. Ein Test ist rot (FAIL), sobald ein Schritt scheitert.' },
  { begriff: 'Keyword', bereich: 'robot', lektion: 's2-b01-l02', auch: ['*** Keywords ***'], erklaerung: 'Ein Testschritt, etwa `Should Be Equal`. Keywords kommen aus Libraries oder stehen selbst geschrieben unter `*** Keywords ***`.' },
  { begriff: 'Library', bereich: 'robot', lektion: 's2-b01-l02', auch: ['Bibliothek'], erklaerung: 'Ein Paket mit Keywords, eingebunden unter `*** Settings ***`, etwa `Library    Collections`. Eigene Libraries schreibt man in Python.' },
  { begriff: 'Testsuite', bereich: 'robot', lektion: 's2-b01-l03', auch: ['Suite'], erklaerung: 'Eine Sammlung von Tests: eine `.robot`-Datei oder ein Ordner mit solchen Dateien.' },
  { begriff: 'Log und Report', bereich: 'robot', lektion: 's2-b01-l04', auch: ['log.html', 'report.html', 'output.xml'], erklaerung: 'Nach jedem Lauf schreibt Robot Framework `log.html` mit jedem Schritt und `report.html` mit der Übersicht; `output.xml` enthält alles maschinenlesbar.' },
  { begriff: 'Smoke-Test', bereich: 'robot', lektion: 's2-b01-l05', auch: ['Smoke-Suite'], erklaerung: 'Wenige schnelle Tests, die prüfen, ob das Wichtigste grundsätzlich läuft.' },
  { begriff: 'Robot-Variable', bereich: 'robot', lektion: 's2-b02-l01', auch: ['${', '@{', '&{'], erklaerung: '`${name}` steht für einen Wert, `@{liste}` für eine Liste, `&{daten}` für ein Dictionary.' },
  { begriff: 'Argumente und RETURN', bereich: 'robot', lektion: 's2-b03-l02', auch: ['[Arguments]'], erklaerung: 'Ein eigenes Keyword nimmt mit `[Arguments]` Werte entgegen und gibt mit `RETURN` ein Ergebnis zurück.' },
  { begriff: 'Resource-Datei', bereich: 'robot', lektion: 's2-b03-l03', auch: ['Resource', '.resource'], erklaerung: 'Eine Datei mit gemeinsamen Keywords und Variablen für mehrere Testdateien, eingebunden mit `Resource`.' },
  { begriff: 'Setup und Teardown', bereich: 'robot', lektion: 's2-b04-l02', erklaerung: 'Schritte vor und nach einem Test oder einer Suite: vorbereiten und aufräumen. Der Teardown läuft auch, wenn der Test scheitert.' },
  { begriff: 'Tag', bereich: 'robot', lektion: 's2-b04-l03', auch: ['--include', '--exclude'], erklaerung: 'Eine Markierung an einem Test, etwa `smoke`. Mit `--include` und `--exclude` wählt man Tests danach aus.' },
  { begriff: 'Datengetriebener Test', bereich: 'robot', lektion: 's2-b04-l04', auch: ['Test Template', 'Template'], erklaerung: 'Ein Ablauf für viele Datensätze, etwa mit `Test Template`: Jede Datenzeile wird ein eigener Test.' },
  { begriff: 'Regressionstest', bereich: 'robot', lektion: 's2-b04-l05', auch: ['Regression'], erklaerung: 'Prüft, ob bisher Funktionierendes nach einer Änderung noch funktioniert.' },
  { begriff: 'Browser Library', bereich: 'robot', lektion: 's2-b06-l01', auch: ['Playwright', 'Web-Test'], erklaerung: 'Eine Library für Web-Tests auf Basis von Playwright: Seiten öffnen, klicken, Texte prüfen.' },
  { begriff: 'Übungsbrowser', bereich: 'robot', lektion: 's2-b06-l01', erklaerung: 'Eine Nachbildung einiger Keywords der Browser Library in dieser App. Damit laufen Web-Tests an Übungsseiten direkt im Browser.' },
  { begriff: 'DevTools', bereich: 'robot', lektion: 's2-b06-l02', auch: ['F12', 'Entwicklerwerkzeuge'], erklaerung: 'Die Entwicklerwerkzeuge im Browser (F12). Sie zeigen den HTML-Aufbau einer Seite; dort findet man Selektoren.' },
  { begriff: 'Strict Mode', bereich: 'robot', lektion: 's2-b06-l02', auch: ['strict mode violation'], erklaerung: 'Die Browser Library bricht etwa bei `Click` oder `Get Text` ab, wenn der Selektor mehr als ein Element trifft.' },
  { begriff: 'Selektor', bereich: 'robot', lektion: 's2-b06-l03', auch: ['css=', 'id=', 'text=', 'data-testid', 'Locator'], erklaerung: 'Beschreibt, wie ein Test ein Element findet, etwa `css=.btn`, `id=login` oder `text=Anmelden`. Stabil ist, was sich bei Layout-Änderungen nicht ändert, etwa `data-testid`.' },
  { begriff: 'Warten auf einen Zustand', bereich: 'robot', lektion: 's2-b06-l04', auch: ['Wait For Elements State', 'Sleep', 'Timeout'], erklaerung: '`Wait For Elements State` wartet, bis ein Element etwa `visible` oder `detached` ist. Anders als `Sleep` wartet es nicht länger als nötig.' },
  { begriff: 'RobotCode', bereich: 'robot', lektion: 's3-b01-l02', auch: ['VS Code'], erklaerung: 'Eine Erweiterung für VS Code: Farben, Vervollständigung und Start von Robot-Tests direkt im Editor.' },
  { begriff: 'pytest', bereich: 'robot', lektion: 's3-b01-l05', erklaerung: 'Ein Testwerkzeug für Python-Code. In Stufe 3 testet es eigene Libraries.' },
  { begriff: 'Pipeline', bereich: 'robot', lektion: 's3-b02-l04', auch: ['CI', 'GitHub Actions', 'GitLab CI'], erklaerung: 'Ein automatischer Ablauf, der bei jeder Änderung die Tests startet, etwa in GitHub Actions oder GitLab CI.' },

  // In dieser App
  { begriff: 'Etappe', bereich: 'app', auch: ['Grundlagen', 'Pflicht', 'Vertiefung', 'Block geschafft'], erklaerung: 'Ein Abschnitt des Lernpfads aus mehreren Blöcken. Etappe 1 und 2 sind der Pflichtweg für alle im Team, Etappe 3 und 4 Vertiefungen.' },
  { begriff: 'Niveau', bereich: 'app', auch: ['Einstieg', 'Basis', 'Sicher'], erklaerung: 'Einstieg, Basis oder Sicher: wie viel eine Lektion erklärt und wie viel du selbst schreibst. Gelernt wird auf jedem Niveau dasselbe.' },
  { begriff: 'Einstufung', bereich: 'app', auch: ['Block-Check', 'Meinen Stand prüfen'], erklaerung: 'Freiwillige Aufgaben zu Beginn und je Block (Block-Check). Was schon sitzt, ist danach als überspringbar markiert.' },
  { begriff: 'Werkbank', bereich: 'app', lektion: 'e-l02', auch: ['Editor'], erklaerung: 'Der Bereich mit dem Code-Editor. Dort führst du Code aus und siehst das Ergebnis.' },
  { begriff: 'Lücke', bereich: 'app', auch: ['___'], erklaerung: '`___` im Code: Hier fehlt etwas, das du einsetzt.' },
  { begriff: 'Wiederholungskarte', bereich: 'app', auch: ['Karte', 'Wiederholung'], erklaerung: 'Eine kurze Frage zu Gelerntem, die in wachsenden Abständen wiederkommt.' },
  { begriff: 'Mini-Projekt', bereich: 'app', erklaerung: 'Am Ende jedes Blocks: ein fremdes Skript oder eine Testsuite lesen, reparieren und erweitern.' },
];

const normal = (s: string) => s.toLocaleLowerCase('de').normalize('NFD').replace(/\p{M}/gu, '');

/**
 * Einträge, die zur Suche passen. Zuerst Treffer im Begriff, dann in den Suchwörtern, dann nur in der Erklärung;
 * innerhalb davon alphabetisch. Ohne Suche alle, alphabetisch.
 */
export function glossarSuche(suche: string, eintraege: GlossarEintrag[] = GLOSSAR): GlossarEintrag[] {
  const s = normal(suche.trim());
  const rang = (e: GlossarEintrag) => {
    if (!s) return 0;
    if (normal(e.begriff).includes(s)) return 0;
    if ((e.auch ?? []).some((t) => normal(t).includes(s))) return 1;
    return normal(e.erklaerung).includes(s) ? 2 : -1;
  };
  return eintraege
    .map((e) => ({ e, r: rang(e) }))
    .filter(({ r }) => r >= 0)
    .sort((a, b) => a.r - b.r || a.e.begriff.localeCompare(b.e.begriff, 'de'))
    .map(({ e }) => e);
}
