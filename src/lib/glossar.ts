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
  { begriff: 'Variable', bereich: 'python', lektion: 'variablen-und-zahlen', erklaerung: 'Ein Name für einen Wert, etwa `umgebung = "QA"`. Über den Namen liest und änderst du den Wert später.' },
  { begriff: 'Kommentar', bereich: 'python', lektion: 'ausgabe-und-kommentare', erklaerung: 'Text hinter `#`, den Python überspringt. Für Notizen im Code. In Robot Framework gilt dasselbe.' },
  { begriff: 'Datentyp', bereich: 'python', lektion: 'datentypen', auch: ['int', 'float', 'str', 'type'], erklaerung: 'Die Art eines Werts: Text (`str`), ganze Zahl (`int`), Kommazahl (`float`), Wahrheitswert (`bool`) und mehr. `type(wert)` zeigt ihn.' },
  { begriff: 'Bool', bereich: 'python', lektion: 'datentypen', auch: ['True', 'False', 'Wahrheitswert'], erklaerung: 'Wahrheitswert: `True` oder `False`. Das Ergebnis von Vergleichen wie `status == 200`.' },
  { begriff: 'Objekt', bereich: 'python', lektion: 'datentypen', erklaerung: 'Ein konkreter Wert mit Typ und Methoden. In Python ist alles ein Objekt, auch Zahlen und Strings.' },
  { begriff: 'String', bereich: 'python', lektion: 'strings-bearbeiten', auch: ['Text', 'str'], erklaerung: 'Text in Anführungszeichen, etwa `"QA"`. Strings lassen sich zusammensetzen, zerlegen und vergleichen.' },
  { begriff: 'Methode', bereich: 'python', lektion: 'strings-bearbeiten', erklaerung: 'Eine Funktion, die zu einem Objekt gehört, aufgerufen mit Punkt: `text.upper()`.' },
  { begriff: 'f-String', bereich: 'python', lektion: 'strings-bearbeiten', erklaerung: 'Ein String mit `f` davor; Werte in geschweiften Klammern werden eingesetzt: `f"Umgebung: {umgebung}"`.' },
  { begriff: 'Liste', bereich: 'python', lektion: 'listen', auch: ['list'], erklaerung: 'Mehrere Werte in fester Reihenfolge, in eckigen Klammern: `["DEV", "QA"]`. Eine Liste lässt sich ändern.' },
  { begriff: 'Index', bereich: 'python', lektion: 'listen', erklaerung: 'Die Position in einer Liste oder einem String, gezählt ab 0: `liste[0]` ist das erste Element, `liste[-1]` das letzte.' },
  { begriff: 'Slicing', bereich: 'python', lektion: 'listen-aendern-und-ausschneiden', auch: ['Ausschnitt'], erklaerung: 'Ein Ausschnitt mit `[start:ende]`, etwa `liste[1:3]`. Das Element an `ende` gehört nicht mehr dazu.' },
  { begriff: 'Dictionary', bereich: 'python', lektion: 'dictionaries', auch: ['dict', 'Schlüssel'], erklaerung: 'Paare aus Schlüssel und Wert in geschweiften Klammern: `{"QA": "gelb"}`. Man schlägt über den Schlüssel nach, nicht über eine Position.' },
  { begriff: 'Tupel', bereich: 'python', lektion: 'welche-struktur-wann', auch: ['tuple'], erklaerung: 'Wie eine Liste, aber unveränderlich, in runden Klammern: `("QA", 8080)`.' },
  { begriff: 'Set', bereich: 'python', lektion: 'tupel-und-sets', auch: ['Menge'], erklaerung: 'Eine Menge ohne Doppelte und ohne feste Reihenfolge: `{"DEV", "QA"}`.' },
  { begriff: 'Bedingung', bereich: 'python', lektion: 'entscheidungen-mit-if', auch: ['if', 'elif', 'else'], erklaerung: '`if` führt Code nur aus, wenn eine Bedingung wahr ist; `elif` und `else` decken die anderen Fälle ab.' },
  { begriff: 'Einrückung', bereich: 'python', lektion: 'entscheidungen-mit-if', erklaerung: 'Leerzeichen am Zeilenanfang. Sie zeigen, welche Zeilen zu einem `if`, einer Schleife oder einer Funktion gehören; üblich sind vier.' },
  { begriff: 'Schleife', bereich: 'python', lektion: 'for-schleifen', auch: ['for', 'while', 'break'], erklaerung: 'Wiederholt Code: `for` für jedes Element einer Liste, `while`, solange eine Bedingung gilt. `break` bricht die Schleife ab.' },
  { begriff: 'assert', bereich: 'python', lektion: 'zaehlen-und-sammeln', erklaerung: 'Prüft eine Bedingung und bricht mit `AssertionError` ab, wenn sie falsch ist.' },
  { begriff: 'Eingebaute Funktion', bereich: 'python', lektion: 'eingebaute-helfer', auch: ['sum', 'max', 'sorted', 'join'], erklaerung: 'Eine Funktion, die Python ohne import mitbringt, etwa `sum()`, `max()` oder `sorted()`.' },
  { begriff: 'Funktion', bereich: 'python', lektion: 'funktionen-definieren', auch: ['def'], erklaerung: 'Ein benannter Codeblock mit `def`, den man mehrfach aufruft. Sie bekommt Parameter und gibt mit `return` ein Ergebnis zurück.' },
  { begriff: 'Rückgabewert', bereich: 'python', lektion: 'funktionen-definieren', auch: ['return'], erklaerung: 'Was eine Funktion mit `return` zurückgibt. Ohne `return` gibt sie `None` zurück.' },
  { begriff: 'Parameter und Argument', bereich: 'python', lektion: 'parameter-und-standardwerte', erklaerung: 'Parameter sind die Namen in der Funktionsdefinition, Argumente die Werte beim Aufruf.' },
  { begriff: 'Gültigkeitsbereich', bereich: 'python', lektion: 'gueltigkeitsbereich', auch: ['Scope'], erklaerung: 'Wo ein Name gilt. Eine Variable, die in einer Funktion entsteht, gibt es nur dort.' },
  { begriff: 'Modul', bereich: 'python', lektion: 'module-importieren', auch: ['import'], erklaerung: 'Eine Python-Datei, deren Funktionen man mit `import` in anderen Dateien nutzt.' },
  { begriff: 'Exception', bereich: 'python', lektion: 'fehler-abfangen', auch: ['try', 'except', 'raise', 'Fehler'], erklaerung: 'Ein Fehler zur Laufzeit, etwa `KeyError`. Mit `try` und `except` fängt man ihn ab, mit `raise` löst man ihn selbst aus.' },
  { begriff: 'Traceback', bereich: 'python', lektion: 'fehler-sind-normal', auch: ['Fehlermeldung'], erklaerung: 'Die Fehlermeldung von Python. Unten stehen Fehlerart und Beschreibung, darüber die Zeilen, die dorthin geführt haben.' },
  { begriff: 'with', bereich: 'python', lektion: 'dateien-lesen', auch: ['open', 'Datei'], erklaerung: 'Öffnet etwa eine Datei und schließt sie sicher wieder, auch bei Fehlern: `with open("log.txt") as datei:`.' },
  { begriff: 'JSON', bereich: 'python', lektion: 'json-verarbeiten', erklaerung: 'Ein Textformat für strukturierte Daten. Python liest es mit dem Modul `json` als Dictionaries und Listen.' },
  { begriff: 'Klasse', bereich: 'python', lektion: 'klassen-und-objekte', auch: ['class', 'Instanz'], erklaerung: 'Ein Bauplan für Objekte mit eigenen Daten und Methoden, definiert mit `class`. Ein Objekt der Klasse heißt Instanz.' },
  { begriff: 'self', bereich: 'python', lektion: 'methoden-und-zustand', erklaerung: 'Der erste Parameter jeder Methode einer Klasse: das Objekt, mit dem die Methode gerade arbeitet.' },
  { begriff: 'Debugging', bereich: 'python', lektion: 'debugging', erklaerung: 'Fehler systematisch suchen: Meldung lesen, Werte ausgeben, Annahmen einzeln prüfen.' },
  { begriff: 'Virtuelle Umgebung', bereich: 'python', lektion: 'virtuelle-umgebungen', auch: ['venv'], erklaerung: 'Ein eigener Ordner mit Python und Paketen für ein Projekt, damit sich Projekte nicht in die Quere kommen.' },
  { begriff: 'Paket und pip', bereich: 'python', lektion: 'pakete-mit-pip', auch: ['pip install', 'Paket'], erklaerung: 'Ein Paket ist fremder Code zum Installieren, etwa Robot Framework. `pip install robotframework` installiert es.' },

  // Robot Framework
  { begriff: 'Robot Framework', bereich: 'robot', lektion: 'der-erste-test', erklaerung: 'Ein Werkzeug für automatisierte Tests, die sich wie eine Liste von Schritten lesen. Die Schritte heißen Keywords und kommen aus Libraries.' },
  { begriff: 'Testfall', bereich: 'robot', lektion: 'der-erste-test', auch: ['Test Case', '*** Test Cases ***'], erklaerung: 'Ein Test unter `*** Test Cases ***`: ein Name in der ersten Spalte, darunter eingerückt die Schritte.' },
  { begriff: 'Zwei Leerzeichen', bereich: 'robot', lektion: 'der-erste-test', auch: ['Trennzeichen', 'Abstand'], erklaerung: 'Robot Framework trennt Keyword und Argumente durch mindestens zwei Leerzeichen; üblich sind vier. Ein einzelnes Leerzeichen gehört zum Text.' },
  { begriff: 'PASS, FAIL, SKIP', bereich: 'robot', lektion: 'der-erste-test', auch: ['bestanden', 'rot', 'grün'], erklaerung: 'Der Status eines Tests: bestanden, fehlgeschlagen, übersprungen. Ein Test ist rot (FAIL), sobald ein Schritt scheitert.' },
  { begriff: 'Keyword', bereich: 'robot', lektion: 'keywords-aus-libraries', auch: ['*** Keywords ***'], erklaerung: 'Ein Testschritt, etwa `Should Be Equal`. Keywords kommen aus Libraries oder stehen selbst geschrieben unter `*** Keywords ***`.' },
  { begriff: 'Library', bereich: 'robot', lektion: 'keywords-aus-libraries', auch: ['Bibliothek'], erklaerung: 'Ein Paket mit Keywords, eingebunden unter `*** Settings ***`, etwa `Library    Collections`. Eigene Libraries schreibt man in Python.' },
  { begriff: 'Testsuite', bereich: 'robot', lektion: 'tests-starten', auch: ['Suite'], erklaerung: 'Eine Sammlung von Tests: eine `.robot`-Datei oder ein Ordner mit solchen Dateien.' },
  { begriff: 'Log und Report', bereich: 'robot', lektion: 'log-und-report-lesen', auch: ['log.html', 'report.html', 'output.xml'], erklaerung: 'Nach jedem Lauf schreibt Robot Framework `log.html` mit jedem Schritt und `report.html` mit der Übersicht; `output.xml` enthält alles maschinenlesbar.' },
  { begriff: 'Smoke-Test', bereich: 'robot', lektion: 'mini-projekt-smoke-suite', auch: ['Smoke-Suite'], erklaerung: 'Wenige schnelle Tests, die prüfen, ob das Wichtigste grundsätzlich läuft.' },
  { begriff: 'Robot-Variable', bereich: 'robot', lektion: 'variablen', auch: ['${', '@{', '&{'], erklaerung: '`${name}` steht für einen Wert, `@{liste}` für eine Liste, `&{daten}` für ein Dictionary.' },
  { begriff: 'Argumente und RETURN', bereich: 'robot', lektion: 'argumente-und-return', auch: ['[Arguments]'], erklaerung: 'Ein eigenes Keyword nimmt mit `[Arguments]` Werte entgegen und gibt mit `RETURN` ein Ergebnis zurück.' },
  { begriff: 'Resource-Datei', bereich: 'robot', lektion: 'resource-dateien', auch: ['Resource', '.resource'], erklaerung: 'Eine Datei mit gemeinsamen Keywords und Variablen für mehrere Testdateien, eingebunden mit `Resource`.' },
  { begriff: 'Setup und Teardown', bereich: 'robot', lektion: 'setup-und-teardown', erklaerung: 'Schritte vor und nach einem Test oder einer Suite: vorbereiten und aufräumen. Der Teardown läuft auch, wenn der Test scheitert.' },
  { begriff: 'Tag', bereich: 'robot', lektion: 'tags', auch: ['--include', '--exclude'], erklaerung: 'Eine Markierung an einem Test, etwa `smoke`. Mit `--include` und `--exclude` wählt man Tests danach aus.' },
  { begriff: 'Datengetriebener Test', bereich: 'robot', lektion: 'datengetriebene-tests', auch: ['Test Template', 'Template'], erklaerung: 'Ein Ablauf für viele Datensätze, etwa mit `Test Template`: Jede Datenzeile wird ein eigener Test.' },
  { begriff: 'Regressionstest', bereich: 'robot', lektion: 'mini-projekt-regressionslauf', auch: ['Regression'], erklaerung: 'Prüft, ob bisher Funktionierendes nach einer Änderung noch funktioniert.' },
  { begriff: 'Browser Library', bereich: 'robot', lektion: 'tests-mit-der-browser-library-lesen', auch: ['Playwright', 'Web-Test'], erklaerung: 'Eine Library für Web-Tests auf Basis von Playwright: Seiten öffnen, klicken, Texte prüfen.' },
  { begriff: 'Übungsbrowser', bereich: 'robot', lektion: 'tests-mit-der-browser-library-lesen', erklaerung: 'Eine Nachbildung einiger Keywords der Browser Library in dieser App. Damit laufen Web-Tests an Übungsseiten direkt im Browser.' },
  { begriff: 'DevTools', bereich: 'robot', lektion: 'elemente-untersuchen', auch: ['F12', 'Entwicklerwerkzeuge'], erklaerung: 'Die Entwicklerwerkzeuge im Browser (F12). Sie zeigen den HTML-Aufbau einer Seite; dort findet man Selektoren.' },
  { begriff: 'Strict Mode', bereich: 'robot', lektion: 'elemente-untersuchen', auch: ['strict mode violation'], erklaerung: 'Die Browser Library bricht etwa bei `Click` oder `Get Text` ab, wenn der Selektor mehr als ein Element trifft.' },
  { begriff: 'Selektor', bereich: 'robot', lektion: 'stabile-selektoren', auch: ['css=', 'id=', 'text=', 'data-testid', 'Locator'], erklaerung: 'Beschreibt, wie ein Test ein Element findet, etwa `css=.btn`, `id=login` oder `text=Anmelden`. Stabil ist, was sich bei Layout-Änderungen nicht ändert, etwa `data-testid`.' },
  { begriff: 'Warten auf einen Zustand', bereich: 'robot', lektion: 'warten-statt-schlafen', auch: ['Wait For Elements State', 'Sleep', 'Timeout'], erklaerung: '`Wait For Elements State` wartet, bis ein Element etwa `visible` oder `detached` ist. Anders als `Sleep` wartet es nicht länger als nötig.' },
  { begriff: 'RobotCode', bereich: 'robot', lektion: 'vs-code-und-robotcode', auch: ['VS Code'], erklaerung: 'Eine Erweiterung für VS Code: Farben, Vervollständigung und Start von Robot-Tests direkt im Editor.' },
  { begriff: 'pytest', bereich: 'robot', lektion: 'libraries-mit-pytest-testen', erklaerung: 'Ein Testwerkzeug für Python-Code. In der Etappe „Lokal und im Team“ testet es eigene Libraries.' },
  { begriff: 'Pipeline', bereich: 'robot', lektion: 'in-die-pipeline', auch: ['CI', 'GitHub Actions', 'GitLab CI'], erklaerung: 'Ein automatischer Ablauf, der bei jeder Änderung die Tests startet, etwa in GitHub Actions oder GitLab CI.' },

  // In dieser App
  { begriff: 'Etappe', bereich: 'app', auch: ['Pflicht', 'Pflichtteil', 'Vertiefung', 'Teamziel', 'Endziel', 'Block geschafft'], erklaerung: 'Ein Abschnitt des Lernpfads aus mehreren Blöcken. Etappe 1 und 2 sind der Pflichtweg für alle im Team und führen zum Teamziel. Alles danach ist Vertiefung und führt zum Endziel.' },
  { begriff: 'Niveau', bereich: 'app', auch: ['Einstieg', 'Basis', 'Sicher'], erklaerung: 'Einstieg, Basis oder Sicher: wie viel eine Lektion erklärt und wie viel du selbst schreibst. Gelernt wird auf jedem Niveau dasselbe.' },
  { begriff: 'Einstufung', bereich: 'app', auch: ['Block-Check', 'Meinen Stand prüfen'], erklaerung: 'Freiwillige Aufgaben zu Beginn und je Block (Block-Check). Was schon sitzt, ist danach als überspringbar markiert.' },
  { begriff: 'Werkbank', bereich: 'app', lektion: 'die-werkbank', auch: ['Editor'], erklaerung: 'Der Bereich mit dem Code-Editor. Dort führst du Code aus und siehst das Ergebnis.' },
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
