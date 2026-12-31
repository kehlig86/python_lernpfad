"""Führt Code von Lernenden aus und prüft ihn.

Läuft im Browser (Pyodide im Web Worker) und in den Lektions-Tests
(Vitest + Pyodide unter Node). Öffentliche API:

    fuehre_aus(code, check=None) -> JSON-String

Status-Werte: ok | fehler | luecke | bestanden | nicht_bestanden

Im Prüf-Code verfügbar: alle Namen aus dem Code der Lernenden, ausgabe, code,
pruefe(bedingung, meldung) und nochmal(**variablen): führt den Code erneut aus,
wobei Zuweisungen auf oberster Ebene (name = ...) durch andere Werte ersetzt werden.
So prüft man, was der Code tut, statt wie er aussieht.
"""

import ast
import copy
import json
import re
import sys
import linecache
import traceback
import types
from contextlib import redirect_stderr, redirect_stdout

DATEI_CODE = "<dein_code>"
DATEI_CHECK = "<pruefung>"
MAX_AUSGABE = 20_000
LUECKE = "___"


class PruefungFehlgeschlagen(Exception):
    """Wird von pruefe() geworfen, wenn eine Bedingung nicht erfüllt ist."""


def zeilen_von(text):
    """Zeilen eines Textes ohne Leerraum am Rand, leere Zeilen weggelassen. Für Prüf-Code (G-005: ohne Comprehensions)."""
    zeilen = []
    for zeile in str(text).splitlines():
        if zeile.strip():
            zeilen.append(zeile.strip())
    return zeilen


def alle_zeilen_von(text):
    """Wie zeilen_von(), aber leere Zeilen bleiben stehen: Für Prüfungen, bei denen die Position zählt."""
    zeilen = []
    for zeile in str(text).splitlines():
        zeilen.append(zeile.strip())
    return zeilen


def pruefe(bedingung, meldung="Das Ergebnis stimmt noch nicht."):
    """Hilfsfunktion für Prüf-Code in Lektionen."""
    if not bedingung:
        raise PruefungFehlgeschlagen(meldung)


LEERZEICHEN_HINWEIS = ("Achtung: In deiner Ausgabe stehen zwei Leerzeichen hintereinander. "
                       "Beim Komma in print() setzt Python selbst eines, lösch das Leerzeichen am Ende des Textes.")


def _mit_leerzeichen_hinweis(meldung, code, ausgabe):
    """Häufigster Beinahe-Treffer: print("Text: ", wert) gibt zwei Leerzeichen aus (Rückmeldung Kai, 31.12.)."""
    if "Leerzeichen" in meldung:
        return meldung
    text_mit_leerzeichen_vor_komma = re.search(r"""print\([^\n]*\s["'],""", code)
    if text_mit_leerzeichen_vor_komma and re.search(r"\S  \S", ausgabe):
        return f"{meldung} {LEERZEICHEN_HINWEIS}"
    return meldung


def _logging_zuruecksetzen():
    """Setzt das logging-Modul vor jedem Lauf zurück.

    Die Python-Laufzeit lebt über mehrere Läufe weiter. Ohne Zurücksetzen wäre
    logging.basicConfig() ab dem zweiten Lauf wirkungslos, und die Handler
    schrieben in den Ausgabepuffer eines früheren Laufs.
    """
    logging = sys.modules.get("logging")
    if logging is None:
        return
    loggers = [logging.root] + [l for l in logging.Logger.manager.loggerDict.values() if isinstance(l, logging.Logger)]
    for logger in loggers:
        for handler in logger.handlers[:]:
            logger.removeHandler(handler)
        logger.setLevel(logging.NOTSET)
        logger.disabled = False
        logger.propagate = True
    logging.root.setLevel(logging.WARNING)
    logging.disable(logging.NOTSET)


class _Puffer:
    """stdout-Ersatz mit Obergrenze, damit print() in Schleifen den Speicher nicht sprengt."""

    def __init__(self):
        self.teile = []
        self.laenge = 0
        self.abgeschnitten = False

    def write(self, text):
        rest = MAX_AUSGABE - self.laenge
        if rest <= 0:
            self.abgeschnitten = True
            return len(text)
        if len(text) > rest:
            self.abgeschnitten = True
        stueck = text[:rest]
        self.teile.append(stueck)
        self.laenge += len(stueck)
        return len(text)

    def flush(self):
        pass

    def wert(self):
        text = "".join(self.teile)
        if self.abgeschnitten:
            text += f"\n… Ausgabe nach {MAX_AUSGABE} Zeichen abgeschnitten"
        return text


def _kein_input(*_args, **_kwargs):
    raise RuntimeError("input() wird in der Lern-App nicht unterstützt. Nutze feste Werte im Code.")


_TYPNAMEN = {"int": "ganze Zahl (int)", "float": "Kommazahl (float)", "str": "Text (str)", "bool": "Wahrheitswert (bool)"}


def _typ(name):
    return _TYPNAMEN.get(name, name)


_NONE_HINWEIS = ("Der Wert ist None, also leer. Methoden wie .sort() oder .append() ändern die Liste selbst "
                 "und liefern None zurück: Schreib sie in eine eigene Zeile und arbeite danach mit der Liste weiter.")


def _typfehler(exc):
    """Die häufigsten Typfehler aus Block 1 und 2 auf Deutsch; sonst die Originalmeldung."""
    text = str(exc)
    if text.startswith("'NoneType' object is not subscriptable"):
        return _NONE_HINWEIS
    # Rechnen, Verketten oder Durchlaufen mit None: meist fehlt ein return (F41), nicht eine Umwandlung.
    if (re.fullmatch(r"unsupported operand type\(s\) for \S+: '(\w+)' and '(\w+)'", text) and "'NoneType'" in text) or (
        text == 'can only concatenate str (not "NoneType") to str'
    ) or text == "'NoneType' object is not iterable":
        return ("Ein Wert ist None, also leer. Meist kommt er aus einer Funktion ohne return: Sie gibt dann None zurück. "
                "Prüfe, ob die Funktion ihr Ergebnis mit return zurückgibt. Methoden wie .sort() oder .append() "
                "liefern ebenfalls None.")
    treffer = re.fullmatch(r"list indices must be integers or slices, not (\w+)", text)
    if treffer:
        return (f"Der Index einer Liste muss eine ganze Zahl sein, hier ist er vom Typ {treffer[1]}. "
                'Ist es eine Liste von Dictionaries? Dann erst den Eintrag holen, etwa liste[0]["name"]. '
                "Kommt eine Zahl als Text? Wandle sie mit int() um.")
    if text == "'tuple' object does not support item assignment":
        return ("Ein Tupel lässt sich nach dem Anlegen nicht ändern. Leg ein neues an, etwa aus Teilen des alten: "
                "ziel = (ziel[0], 9443).")
    if text == "'str' object does not support item assignment":
        return "Ein Text lässt sich nicht stellenweise ändern. Bau einen neuen, etwa mit .replace() oder einem f-String."
    if text == "'set' object is not subscriptable":
        return ("Ein Set hat keine Reihenfolge und darum keinen Index. Prüfe mit in, ob etwas drin ist, "
                "oder mach mit sorted() eine sortierte Liste daraus.")
    # Python bis 3.12: "unhashable type: 'list'"; ab 3.13: "cannot use 'list' as a set element (unhashable type: 'list')".
    treffer = re.fullmatch(
        r"unhashable type: '(list|dict|set)'|cannot use '(list|dict|set)' as an? (?:set element|dict key|dictionary key) \(unhashable type: '\w+'\)",
        text,
    )
    if treffer:
        art = treffer[1] or treffer[2]
        was, es = {"list": ("Eine Liste", "sie"), "dict": ("Ein Dictionary", "es"), "set": ("Ein Set", "es")}[art]
        return (f"{was} kann weder Schlüssel eines Dictionarys noch Eintrag eines Sets sein, weil {es} sich ändern lässt. "
                "Nimm ein Tupel.")
    if re.fullmatch(r'can only concatenate str \(not "\w+"\) to str', text) or re.fullmatch(
        r"unsupported operand type\(s\) for \+: '(int|float)' and 'str'", text
    ):
        return ("Text und Zahl lassen sich nicht mit + verbinden. Mach die Zahl mit str() zu Text, "
                "trenne die Teile in print() mit Komma oder wandle den Text mit int() oder float() in eine Zahl um.")
    treffer = re.fullmatch(r"can't multiply sequence by non-int of type '(\w+)'", text)
    if treffer:
        return (f"Text lässt sich nur mit einer ganzen Zahl malnehmen, hier hat der andere Wert den Typ {treffer[1]}. "
                "Ist eine Zahl noch Text? Wandle sie vorher mit int() oder float() um.")
    treffer = re.fullmatch(r"unsupported operand type\(s\) for (\S+): '(\w+)' and '(\w+)'", text)
    if treffer:
        return (f"Die Rechnung mit {treffer[1]} geht nicht: links {_typ(treffer[2])}, rechts {_typ(treffer[3])}. "
                "Wandle vorher um: int(), float() oder str().")
    return text


def _wertfehler(exc):
    """int() und float() mit unpassendem Text auf Deutsch; sonst die Originalmeldung."""
    text = str(exc)
    treffer = re.fullmatch(r"invalid literal for int\(\) with base 10: (.*)", text)
    if treffer:
        return (f"int() kann {treffer[1]} nicht in eine ganze Zahl umwandeln. "
                "Steht ein Punkt drin, erst float(), dann int().")
    treffer = re.fullmatch(r"could not convert string to float: (.*)", text)
    if treffer:
        return f"float() kann {treffer[1]} nicht in eine Kommazahl umwandeln. Erlaubt sind Ziffern und ein Punkt."
    if text == "list.remove(x): x not in list":
        return ".remove() findet den Eintrag nicht in der Liste. Mit in prüfst du vorher, ob er drin ist."
    treffer = re.fullmatch(r"not enough values to unpack \(expected (\d+), got (\d+)\)", text)
    if treffer:
        werte = "1 Wert" if treffer[2] == "1" else f"{treffer[2]} Werte"
        return (f"Beim Auspacken passen die Anzahlen nicht: links stehen {treffer[1]} Namen, rechts kommen nur {werte}. "
                "Was liefert die rechte Seite wirklich? Gib sie einmal mit print() aus.")
    treffer = re.fullmatch(r"too many values to unpack \(expected (\d+)(?:, got (\d+))?\)", text)
    if treffer:
        return (f"Beim Auspacken passen die Anzahlen nicht: links stehen {treffer[1]} Namen, rechts kommen mehr Werte. "
                "Was liefert die rechte Seite wirklich? Gib sie einmal mit print() aus.")
    return text


def _syntax_hinweis(exc):
    """Häufige Syntaxfehler am Anfang gezielt benennen (F105), sonst der allgemeine Hinweis. Immer mit „Syntaxfehler in Zeile N“ vorn:
    daran erkennt das Protokoll „Der Code startet nicht“."""
    meldung = exc.msg or ""
    zeile = f"Zeile {exc.lineno}"
    if re.search(r"invalid character '[„“”‚‘’«»]'", meldung):
        return (f"Syntaxfehler in {zeile}: schräge Anführungszeichen, etwa aus Word oder Teams. Python kennt nur gerade: "
                "Tippe \" oder ' im Editor neu.")
    if meldung.startswith("unterminated string literal") or meldung.startswith("unterminated triple-quoted string"):
        return f"Syntaxfehler in {zeile}: Am Ende eines Textes fehlt das Anführungszeichen. Anfang und Ende müssen zusammenpassen."
    treffer = re.match(r"'([(\[{])' was never closed", meldung)
    if treffer:
        zu = {"(": ")", "[": "]", "{": "}"}[treffer.group(1)]
        return f"Syntaxfehler in {zeile}: Die schließende Klammer {zu} fehlt. Jede öffnende Klammer braucht eine schließende."
    if "Maybe you meant '==' or ':=' instead of '='" in meldung:
        return f"Syntaxfehler in {zeile}: = statt ==. Zum Vergleichen schreibst du zwei Gleichheitszeichen."
    return f"Syntaxfehler in {zeile}. Prüfe Klammern, Doppelpunkte und Anführungszeichen."


def _meintest_du(exc):
    """Pythons eigener Vorschlag („Did you mean: 'print'?“), sonst None (F133)."""
    try:
        text = "".join(traceback.TracebackException.from_exception(exc).format_exception_only())
    except Exception:
        return None
    treffer = re.search(r"Did you mean: '([^']+)'", text)
    return treffer.group(1) if treffer else None


def _hinweis(exc):
    """Kurzer deutscher Hinweis zur Ausnahme. Der echte Traceback wird zusätzlich angezeigt."""
    if isinstance(exc, IndentationError):
        return (f"Die Einrückung stimmt nicht (Zeile {exc.lineno}). "
                "Python nutzt Einrückung statt Klammern: 4 Leerzeichen pro Ebene.")
    if isinstance(exc, SyntaxError):
        return _syntax_hinweis(exc)
    # UnboundLocalError ist eine Sonderform von NameError, hat aber kein exc.name: zuerst prüfen.
    if isinstance(exc, UnboundLocalError):
        treffer = re.search(r"local variable '(\w+)'", str(exc))
        name = f"`{treffer.group(1)}`" if treffer else "Die Variable"
        return (f"{name} wird gelesen, bevor die Funktion ihr einen Wert gibt. Weil die Funktion {name} etwas zuweist, "
                "gilt der Name in der ganzen Funktion als lokal, auch in den Zeilen davor.")
    if isinstance(exc, NameError):
        vorschlag = _meintest_du(exc)
        if vorschlag:
            return f"`{exc.name}` ist nicht definiert. Meintest du `{vorschlag}`?"
        return f"`{exc.name}` ist nicht definiert. Tippfehler, oder wird der Name erst später angelegt?"
    if isinstance(exc, KeyError):
        schluessel = exc.args[0] if exc.args else "?"
        return (f"Den Schlüssel {schluessel!r} gibt es in diesem Dictionary nicht. "
                "Tippfehler, andere Groß- und Kleinschreibung oder die falsche Ebene?")
    if isinstance(exc, IndexError):
        if str(exc).startswith("pop from empty list"):
            return "Indexfehler: Die Liste ist leer, .pop() hat nichts zum Entfernen."
        was = "im Text" if str(exc).startswith("string") else "in der Liste"
        return (f"Indexfehler: Diesen Index gibt es {was} nicht. Python zählt ab 0: Bei 3 Einträgen gibt es "
                "die Indizes 0 bis 2, von hinten -1 bis -3. len() zeigt, wie viele Einträge es gibt.")
    if isinstance(exc, ZeroDivisionError):
        return "Division durch null."
    if isinstance(exc, RecursionError):
        return "Zu tiefe Rekursion: Eine Funktion ruft sich endlos selbst auf."
    if isinstance(exc, MemoryError):
        return ("Der Speicher ist voll: Dein Code legt immer mehr oder immer größere Werte an, etwa in einer Schleife ohne Ende. "
                "Prüfe die Bedingung der Schleife. Python läuft danach normal weiter.")
    if isinstance(exc, TypeError):
        return f"Typfehler: {_typfehler(exc)}"
    if isinstance(exc, ValueError):
        return f"Wertfehler: {_wertfehler(exc)}"
    if isinstance(exc, AttributeError):
        if "'NoneType' object" in str(exc):
            return _NONE_HINWEIS
        if str(exc).startswith("'tuple' object has no attribute"):
            return "Ein Tupel lässt sich nicht ändern, auch nicht mit Methoden wie .append(). Sollen sich die Werte ändern, nimm eine Liste."
        if str(exc).startswith("'set' object has no attribute 'append'"):
            return "Ein Set erweiterst du mit .add(), nicht mit .append()."

        return f"Dieses Attribut oder diese Methode gibt es nicht: {exc}"
    return f"{type(exc).__name__}: {exc}"


def _traceback(exc):
    """Traceback nur mit Zeilen aus dem Code der Lernenden (ohne Runner- und Prüf-Frames)."""
    te = traceback.TracebackException.from_exception(exc)
    te.stack = traceback.StackSummary.from_list([f for f in te.stack if f.filename == DATEI_CODE])
    te.__cause__ = None
    te.__context__ = None
    return "".join(te.format()).rstrip()


def _zeile(exc):
    """Letzte Zeile im Code der Lernenden, an der die Ausnahme vorbeikam."""
    if isinstance(exc, SyntaxError):
        return exc.lineno if exc.filename == DATEI_CODE else None
    zeile = None
    tb = exc.__traceback__
    while tb is not None:
        if tb.tb_frame.f_code.co_filename == DATEI_CODE:
            zeile = tb.tb_lineno
        tb = tb.tb_next
    return zeile


def _aufrufe_fuer(code):
    """aufrufe("print") zählt Aufrufe einer Funktion oder Methode im Code über den Syntaxbaum:
    `print (`, Zeilenumbrüche und Kommentare stören nicht (F39)."""
    def aufrufe(name):
        try:
            baum = ast.parse(code)
        except SyntaxError:
            return 0
        return sum(
            1 for k in ast.walk(baum)
            if isinstance(k, ast.Call)
            and ((isinstance(k.func, ast.Name) and k.func.id == name) or (isinstance(k.func, ast.Attribute) and k.func.attr == name))
        )
    return aufrufe


def _argumente_fuer(code):
    """argumente("warte_auf") liefert für jeden Aufruf (positionale Werte, Schlüsselwort-Werte) als Liste.
    Nur feste Werte wie 30 oder "login" werden gelesen, alles andere steht als None da (F78)."""
    def wert(knoten):
        try:
            return ast.literal_eval(knoten)
        except (ValueError, TypeError, SyntaxError, MemoryError, RecursionError):
            return None

    def argumente(name):
        try:
            baum = ast.parse(code)
        except SyntaxError:
            return []
        return [
            ([wert(a) for a in k.args], {w.arg: wert(w.value) for w in k.keywords if w.arg})
            for k in ast.walk(baum)
            if isinstance(k, ast.Call)
            and ((isinstance(k.func, ast.Name) and k.func.id == name) or (isinstance(k.func, ast.Attribute) and k.func.attr == name))
        ]
    return argumente


def _mit_ersetzungen(code, ersetzungen):
    """Kompiliert den Code so, dass die erste Zuweisung auf oberster Ebene an die genannten Namen ersetzt wird.

    Nur die erste: Sie legt den Eingabewert an. Spätere Zuweisungen wie `name = name.upper()` sind Teil der
    Lösung und müssen mit dem neuen Wert weiterrechnen.
    """
    baum = ast.parse(code, DATEI_CODE)
    gefunden = set()
    for knoten in baum.body:
        if (
            isinstance(knoten, ast.Assign)
            and len(knoten.targets) == 1
            and isinstance(knoten.targets[0], ast.Name)
            and knoten.targets[0].id in ersetzungen
            and knoten.targets[0].id not in gefunden
        ):
            name = knoten.targets[0].id
            gefunden.add(name)
            knoten.value = ast.copy_location(
                ast.Call(func=ast.Name("__ersatz__", ast.Load()), args=[ast.Constant(name)], keywords=[]),
                knoten.value,
            )
    for name in sorted(set(ersetzungen) - gefunden):
        raise PruefungFehlgeschlagen(
            f"Lass die Zeile `{name} = ...` im Code stehen, die Prüfung braucht sie für weitere Testfälle."
        )
    ast.fix_missing_locations(baum)
    return compile(baum, DATEI_CODE, "exec")


def _nochmal_fuer(code):
    def nochmal(**ersetzungen):
        kompiliert = _mit_ersetzungen(code, ersetzungen)
        namensraum = {
            "__name__": "__main__",
            "input": _kein_input,
            "__ersatz__": lambda name: copy.deepcopy(ersetzungen[name]),
        }
        puffer = _Puffer()
        _logging_zuruecksetzen()
        with redirect_stdout(puffer), redirect_stderr(puffer):
            exec(kompiliert, namensraum)
        werte = {k: v for k, v in namensraum.items() if not k.startswith("__")}
        werte["ausgabe"] = puffer.wert()
        return types.SimpleNamespace(**werte)

    return nochmal


def _ergebnis(status, ausgabe="", meldung="", tb="", zeile=None, log=None):
    daten = {"status": status, "ausgabe": ausgabe, "meldung": meldung, "traceback": tb, "zeile": zeile}
    if log is not None:
        daten["log"] = log
    return json.dumps(daten, ensure_ascii=False)


def fuehre_aus(code, check=None):
    if LUECKE in code:
        zeile = next(i for i, z in enumerate(code.splitlines(), 1) if LUECKE in z)
        return _ergebnis("luecke", meldung=f"Ersetze zuerst die Lücke {LUECKE} in Zeile {zeile}.", zeile=zeile)

    # Quelltext registrieren, damit der Traceback die Codezeilen anzeigen kann.
    linecache.cache[DATEI_CODE] = (len(code), None, code.splitlines(True), DATEI_CODE)
    try:
        kompiliert = compile(code, DATEI_CODE, "exec")
    except SyntaxError as exc:
        return _ergebnis("fehler", meldung=_hinweis(exc), tb=_traceback(exc), zeile=_zeile(exc))

    namensraum = {"__name__": "__main__", "input": _kein_input}
    puffer = _Puffer()
    _logging_zuruecksetzen()
    try:
        with redirect_stdout(puffer), redirect_stderr(puffer):
            exec(kompiliert, namensraum)
    except SystemExit:
        pass
    except Exception as exc:
        # Laufzeitfehler nennen die Zeile vorn, wie Syntaxfehler (F133).
        zeile = _zeile(exc)
        meldung = f"Zeile {zeile}: {_hinweis(exc)}" if zeile else _hinweis(exc)
        return _ergebnis("fehler", puffer.wert(), meldung, _traceback(exc), zeile)
    ausgabe = puffer.wert()

    if not check:
        return _ergebnis("ok", ausgabe)

    # Prüf-Code sieht alle Namen aus dem Code der Lernenden plus ausgabe, code und pruefe().
    namensraum.update(ausgabe=ausgabe, code=code, pruefe=pruefe, nochmal=_nochmal_fuer(code), aufrufe=_aufrufe_fuer(code), argumente=_argumente_fuer(code),
                      zeilen_von=zeilen_von, alle_zeilen_von=alle_zeilen_von)
    try:
        with redirect_stdout(_Puffer()), redirect_stderr(_Puffer()):
            exec(compile(check, DATEI_CHECK, "exec"), namensraum)
    except (PruefungFehlgeschlagen, AssertionError) as exc:
        return _ergebnis("nicht_bestanden", ausgabe, _mit_leerzeichen_hinweis(str(exc) or "Das Ergebnis stimmt noch nicht.", code, ausgabe))
    except SystemExit:
        return _ergebnis("nicht_bestanden", ausgabe,
                         "Bei einem weiteren Testfall hat sich dein Code mit sys.exit() beendet.")
    except NameError as exc:
        if _zeile(exc) is None:
            return _ergebnis("nicht_bestanden", ausgabe, f"In deinem Code fehlt `{exc.name}`.")
        return _ergebnis("nicht_bestanden", ausgabe,
                         "Bei einem weiteren Testfall ist dein Code abgestürzt. " + _hinweis(exc),
                         _traceback(exc), _zeile(exc))
    except Exception as exc:
        return _ergebnis("nicht_bestanden", ausgabe,
                         "Bei einem weiteren Testfall ist dein Code abgestürzt. " + _hinweis(exc),
                         _traceback(exc), _zeile(exc))
    return _ergebnis("bestanden", ausgabe, "Alle Prüfungen bestanden.")


# ---------------------------------------------------------------------------
# Robot Framework im Browser (Stufe 2). Das Wheel liefert die App selbst aus (static/robot/),
# der Worker schreibt es ins virtuelle Dateisystem und ruft installiere_robot() einmal auf.

ROBOT_ARBEIT = "/tmp/robot-lauf"


def installiere_robot(pfad, uebungsbrowser=None):
    """Entpackt das Robot-Framework-Wheel (reines Python, ohne Abhängigkeiten) nach site-packages.

    uebungsbrowser: Pfad zu Uebungsbrowser.py, der Nachbildung der Browser Library für Übungsseiten (Stufe 2, Block 6).
    """
    import importlib
    import os
    import shutil
    import zipfile
    ziel = next(p for p in sys.path if p.endswith("site-packages"))
    if uebungsbrowser:
        shutil.copy(uebungsbrowser, os.path.join(ziel, "Uebungsbrowser.py"))
    try:
        import robot  # noqa: F401  schon da
        return True
    except ImportError:
        pass
    with zipfile.ZipFile(pfad) as wheel:
        wheel.extractall(ziel)
    importlib.invalidate_caches()
    import robot  # noqa: F401,F811
    return True


def _normiert(name):
    """Keyword-Namen vergleicht Robot ohne Groß- und Kleinschreibung, Leerzeichen und Unterstriche."""
    return re.sub(r"[\s_]", "", str(name)).lower()


_KOMMENTAR = re.compile(r"(?:^|(?<=  )|(?<=\t))#.*$", re.M)


def _trenner_einheitlich(code):
    """Trenner zwischen Zellen wie Robot sie liest: zwei oder mehr Leerzeichen oder Tabs werden genau vier (F125).
    Prüf-Code, der im Text sucht, lehnt so keine Lösung mit Tab oder mehr Leerzeichen ab."""
    zeilen = []
    for zeile in code.split("\n"):
        einzug = re.match(r"[ \t]*", zeile).group(0)
        rest = re.sub(r"(?<=\S)(?: {2,}|\t)[ \t]*(?=\S)", "    ", zeile[len(einzug):])
        zeilen.append(einzug.replace("\t", "    ") + rest)
    return "\n".join(zeilen)


def _ohne_kommentare(code):
    """Robot-Code ohne Kommentare: Ein Kommentar beginnt mit # am Zeilenanfang oder in einer neuen Zelle
    (nach zwei Leerzeichen oder Tab). So stolpern Text-Prüfungen nicht über „# statt Sleep“."""
    return _KOMMENTAR.sub("", code)


def _feste_pausen(element):
    """Ausgeführte feste Pausen eines Tests: Sleep (auch über Run Keyword) und Evaluate mit time.sleep."""
    gefunden = []
    for teil in getattr(element, "body", []):
        if getattr(teil, "type", "") == "KEYWORD":
            name = _normiert(teil.name)
            if name == "sleep" or name.endswith(".sleep"):
                gefunden.append(teil.name)
            elif name in ("evaluate", "builtin.evaluate") and any("sleep" in str(a).lower() for a in teil.args):
                gefunden.append(f"{teil.name}    {teil.args[0]}")
        gefunden.extend(_feste_pausen(teil))
    return gefunden


_VERGLEICHE = {"==", "!=", "<", ">", "<=", ">=", "*=", "^=", "$=", "contains", "not contains", "matches", "validate",
               "then", "equal", "should be", "inequal", "should not be", "starts", "ends"}


def _ist_pruefung(teil):
    """Ist ein ausgeführtes Keyword eine Prüfung? Should im Namen, Wait For/Until, Expect Error, Get mit Vergleich."""
    # Name mit Leerzeichen, ohne Library davor; Unterstriche wie Leerzeichen (should_be_equal).
    name = " ".join(str(teil.name).split(".")[-1].replace("_", " ").lower().split())
    if "should" in name.split() or name.startswith(("wait for", "wait until")) or name == "run keyword and expect error":
        return True
    return name.startswith("get ") and any(str(a).strip().lower() in _VERGLEICHE for a in teil.args)


def _pruefungen_in(element):
    """Ausgeführte Prüfungen eines Tests, auch in eigenen Keywords, Templates, FOR, IF und TRY (F123)."""
    anzahl = 0
    for teil in getattr(element, "body", []):
        if getattr(teil, "type", "") == "KEYWORD" and getattr(teil, "status", "") != "NOT RUN" and _ist_pruefung(teil):
            anzahl += 1
        anzahl += _pruefungen_in(teil)
    return anzahl


def _sagt_dasselbe(meldung, hinweis):
    """Erklärt die Meldung der Lektion schon dasselbe wie der allgemeine Hinweis? Dann nur einmal sagen (F133)."""
    lang = lambda text: {w.lower() for w in re.findall(r"\w{9,}", text)}
    return bool(lang(meldung) & lang(hinweis))


def _keywords_in(element):
    """Namen aller aufgerufenen Keywords eines Tests, auch in FOR, IF und TRY, in Aufrufreihenfolge."""
    namen = []
    for teil in getattr(element, "body", []):
        if getattr(teil, "type", "") == "KEYWORD":
            namen.append(teil.name)
        namen.extend(_keywords_in(teil))
    return namen


_ROBOT_HINWEISE = [
    (r"strict mode violation: locator\('(.+?)'\) resolved to (\d+) elements",
     lambda m: f"Der Selektor {m.group(1)} passt auf {m.group(2)} Elemente. Click, Fill Text, Get Text und Wait For Elements State "
               "brauchen genau eins: Mach den Selektor eindeutiger, etwa mit einer id oder data-testid."),
    (r"TimeoutError: locator\.(\w+): Timeout (\d+)ms exceeded\.\s*Call log:\s*- waiting for locator\('(.+?)'\)(?: to be (\w+))?",
     lambda m: f"Nach {int(m.group(2)) / 1000:g} s war {m.group(3)} noch nicht {_ZUSTAENDE.get(m.group(4) or 'attached', m.group(4))}. "
               "Stimmt der Selektor? Braucht die Seite länger, hilft ein längerer Timeout, kein Sleep."),
    (r"^(Text|Title|Element count for selector `.+?` is|Attribute '.+?') '(.*)' \((?:str|int)\) (should [\w <=>]+) '(.*)' \((?:str|int)\)$",
     lambda m: f"Gelesen wurde „{m.group(2)}“, erwartet war „{m.group(4)}“ ({_OPERATOREN.get(m.group(3), m.group(3))}). "
               "Die Prüfung wurde eine Weile wiederholt (retry_assertions_for, Vorgabe 1 s); kommt der Text später, hilft Wait For Elements State."),
    (r"Expected error '(.*?)' but got '(.*)'\.",
     lambda m: f"Das Keyword scheitert, aber mit einer anderen Meldung. Erwartet: „{m.group(1)}“, bekommen: „{m.group(2)}“."),
    (r"Expected error '(.*?)' did not occur",
     lambda m: f"Das Keyword ist nicht gescheitert. Erwartet war ein Fehler mit „{m.group(1)}“."),
    (r"No keyword with name '(.+?)' found",
     lambda m: f"Robot kennt kein Keyword „{m.group(1)}“. Tippfehler im Namen, fehlende Library oder nur ein Leerzeichen "
               "zwischen Keyword und Argument? Robot trennt erst bei zwei Leerzeichen."),
    (r"Variable '([$@&%]\{.+?\})' not found",
     lambda m: f"Die Variable {m.group(1)} gibt es an dieser Stelle nicht. Ist sie vorher gesetzt, genauso geschrieben "
               "und hier gültig?"),
    (r"Keyword '(.+?)' expected (.+?) arguments?, got (\d+)",
     lambda m: f"„{m.group(1).split('.')[-1]}“ erwartet {m.group(2).replace(' to ', ' bis ')} Argument{'' if m.group(2) == '1' else 'e'}, bekommt aber {m.group(3)}. Stimmen die Abstände: zwei "
               "Leerzeichen zwischen den Argumenten, keine zwei Leerzeichen innerhalb eines Werts? Ein leerer Wert braucht ${EMPTY}."),
    (r"Argument '(\w+)' got value '(.+?)' that cannot be converted",
     lambda m: f"Das Argument {m.group(1)} bekommt den Wert „{m.group(2)}“, der dort nicht passt. Argumente landen der Reihe "
               "nach in den Parametern: Steht ein Wert an der falschen Stelle?"),
    (r"Test cannot be empty|Test case contains no keywords",
     lambda m: "Der Test hat keinen Schritt. Die Schritte stehen eingerückt unter dem Testnamen."),
    (r"WHILE loop was aborted because it did not finish within the limit of (\d+) iterations",
     lambda m: f"Die WHILE-Schleife lief {m.group(1)} Mal und wurde abgebrochen. Ändert sich in der Schleife etwas an der "
               "Bedingung?"),
    (r"Keyword '([^']+)' can only be used in (test|suite) teardown",
     lambda m: f"„{m.group(1)}“ geht nur im {'Test' if m.group(2) == 'test' else 'Suite'} Teardown, nicht zwischen den "
               "Schritten eines Tests."),
    (r"EXCEPT AS accepts only one value",
     lambda m: "Hinter AS steht genau eine Variable, und AS kommt als Letztes: EXCEPT    Meldung*    type=GLOB    AS    ${fehler}"),
    (r"User keyword cannot be empty",
     lambda m: "Ein eigenes Keyword hat keinen Schritt. Seine Schritte stehen eingerückt unter seinem Namen."),
    (r"Timeouts are not supported on this platform",
     lambda m: "[Timeout] geht im Browser nicht. Lass es hier weg; auf deinem Rechner (Stufe 3) funktioniert es."),
    (r"Processing variable file '(?:.*/)?([\w.-]+)'(?: with arguments \[(.*?)\])? failed: (\w+Error): (.*)",
     lambda m: f"Die Variablendatei {m.group(1)} lässt sich nicht laden ({m.group(3)}: {m.group(4).strip()}). "
               "Stimmt das Argument hinter dem Doppelpunkt, und gibt es dazu einen Eintrag?"),
    (r"Resource file with '(Test Cases|Tasks)' section is invalid",
     lambda m: "Eine Resource-Datei enthält keine Tests. Erlaubt sind *** Settings ***, *** Variables *** und *** Keywords ***."),
    (r"Resource file '(?:.*/)?([\w.-]+)' does not exist",
     lambda m: f"Die Resource-Datei {m.group(1)} gibt es nicht. Stimmt der Name unter *** Settings ***?"),
    (r"Importing library '(?:robot\.libraries\.)?(Process|Telnet|Dialogs|Screenshot)' failed|emscripten does not support processes",
     lambda m: "Diese Library geht im Browser nicht. Hier laufen BuiltIn, Collections, String, DateTime, XML und "
               "OperatingSystem."),
    (r"Importing library '(.+?\.py)' failed: (?!ModuleNotFoundError|ImportError: No module)(\w+(?:Error|Exception)): ([^\n]*)",
     lambda m: f"Die Library {m.group(1)} hat einen Python-Fehler beim Laden: {m.group(2)}: {m.group(3).strip()}"),
    (r"Library '(.+?)' does not exist",
     lambda m: f"Die Library-Datei {m.group(1)} gibt es nicht. Stimmt der Name? Groß- und Kleinschreibung zählt."),
    (r"Imported library '(.+?)' contains no keywords",
     lambda m: f"{m.group(1)} enthält keine Keywords. Funktionen mit _ vorne bleiben privat, und eine Klasse zählt nur, "
               "wenn sie genauso heißt wie die Datei."),
    (r"Importing library '(.+?)' failed",
     lambda m: f"Die Library {m.group(1)} lässt sich nicht laden. Stimmt der Name? Groß- und Kleinschreibung zählt."),
    (r"option (-{1,2}[\w-]+) not recognized",
     lambda m: f"Robot kennt die Option {m.group(1)} nicht. Häufige: --test, --include, --exclude, --variable."),
    (r"Unrecognized section header '(.+?)'|Unrecognized section header",
     lambda m: "Robot kennt diesen Abschnitt nicht. Erlaubt sind *** Settings ***, *** Variables ***, *** Test Cases ***, "
               "*** Keywords *** und *** Comments ***."),
    (r"Non-existing setting '(.+?)'",
     lambda m: f"Die Einstellung [{m.group(1)}] gibt es nicht. Häufige: [Documentation], [Tags], [Setup], [Teardown], "
               "[Arguments], [Template]."),
]


_ZUSTAENDE = {"visible": "sichtbar", "attached": "da", "detached": "weg", "hidden": "versteckt", "enabled": "bedienbar",
              "disabled": "gesperrt"}
_OPERATOREN = {"should be": "gleich", "should not be": "ungleich", "should contain": "enthält",
               "should not contain": "enthält nicht", "should start with": "beginnt mit", "should end with": "endet mit"}


def _robot_hinweis(texte):
    """Deutscher Hinweis zur ersten bekannten Robot-Meldung in `texte`, sonst leer."""
    for text in texte:
        for muster, hinweis in _ROBOT_HINWEISE:
            treffer = re.search(muster, text or "")
            if treffer:
                return hinweis(treffer)
    return ""


# Optionen, die Dateien an andere Orte schreiben oder fremden Code laden: in der App nicht erlaubt.
_GESPERRTE_OPTIONEN = {
    "-d", "--outputdir", "-o", "--output", "-l", "--log", "-r", "--report", "-x", "--xunit", "-b", "--debugfile",
    "-A", "--argumentfile", "-P", "--pythonpath", "--listener", "--prerunmodifier", "--prerebotmodifier", "--parser",
}


def _befehl_optionen(befehl):
    """Zerlegt `robot … tests.robot` in die Optionen dazwischen. Fehlertext statt Liste, wenn der Befehl nicht passt."""
    import shlex
    try:
        teile = shlex.split(befehl)
    except ValueError:
        return "Im Befehl fehlt ein schließendes Anführungszeichen."
    if not teile or teile[0] != "robot":
        return "Der Befehl beginnt mit robot, zum Beispiel: robot tests.robot"
    if len(teile) < 2 or teile[-1] != "tests.robot":
        return "Am Ende des Befehls steht die Datei: tests.robot"
    optionen = teile[1:-1]
    for teil in optionen:
        name = teil.split("=", 1)[0]
        if _gesperrt(name):
            return f"Die Option {name} geht in der App nicht. Hier schreibt Robot seine Dateien selbst."
    # `--test Anmelden als Admin`: Ohne Anführungszeichen hält Robot „als“ und „Admin“ für Dateien. Nach einer Option steht
    # höchstens ein Wert, zwei Wörter ohne - nacheinander sind darum ein Name mit Leerzeichen.
    for i in range(1, len(optionen) - 1):
        if optionen[i - 1].startswith("-") and not optionen[i].startswith("-") and not optionen[i + 1].startswith("-"):
            ganz = [optionen[i]]
            for wort in optionen[i + 1:]:
                if wort.startswith("-"):
                    break
                ganz.append(wort)
            name = " ".join(ganz)
            return f'Enthält ein Name Leerzeichen, gehört er in Anführungszeichen: {optionen[i - 1]} "{name}"'
    return optionen


_GESPERRT_LANG = {o[2:] for o in _GESPERRTE_OPTIONEN if o.startswith("--")}
_GESPERRT_KURZ = {o for o in _GESPERRTE_OPTIONEN if not o.startswith("--")}


def _gesperrt(name):
    """Wie Robot Optionen liest (T8): lange Namen ohne Groß- und Kleinschreibung und Bindestriche, eindeutig abgekürzt
    (--listen, --PreRunMod); kurze mit angehängtem Wert (-dergebnis)."""
    if name.startswith("--"):
        kurz = name[2:].lower().replace("-", "")
        if kurz in _GESPERRT_LANG:
            return True
        return bool(kurz) and any(lang.startswith(kurz) for lang in _GESPERRT_LANG) and not any(
            o.startswith(kurz) for o in _ERLAUBT_LANG)
    return any(name == k or (name.startswith(k) and len(name) > 2) for k in _GESPERRT_KURZ)


# Lange Optionen, die mit dem Anfang einer gesperrten beginnen, aber erlaubt sind: Robot nimmt dann sie (eindeutig),
# z. B. --log... ist gesperrt, --loglevel nicht. Abkürzungen, die auf beide passen, lehnt Robot selbst ab.
_ERLAUBT_LANG = {"loglevel", "logtitle", "reporttitle", "reportbackground", "outputdir"} - _GESPERRT_LANG


def _meldungen(element, grenze=20):
    return [{"stufe": m.level, "text": m.message} for m in getattr(element, "body", []) if getattr(m, "type", "") == "MESSAGE"][:grenze]


def _schritte(element, tiefe=0):
    """Keywords eines Tests als Baum für die Log-Ansicht; FOR, IF und TRY mit ihren Zweigen."""
    if tiefe > 6:
        return []
    schritte = []
    for teil in getattr(element, "body", []):
        art = getattr(teil, "type", "")
        if art == "KEYWORD":
            schritte.append({"art": "keyword", "name": teil.name, "args": [str(a) for a in teil.args], "status": teil.status,
                             "meldungen": _meldungen(teil), "kinder": _schritte(teil, tiefe + 1)})
        elif art in ("FOR", "WHILE", "IF/ELSE ROOT", "TRY/EXCEPT ROOT", "GROUP"):
            kinder = []
            for zweig in teil.body:
                zweig_art = getattr(zweig, "type", "")
                if zweig_art == "MESSAGE":
                    continue
                titel = {"ITERATION": "Durchlauf", "IF": "IF", "ELSE IF": "ELSE IF", "ELSE": "ELSE", "TRY": "TRY",
                         "EXCEPT": "EXCEPT", "FINALLY": "FINALLY"}.get(zweig_art, zweig_art)
                werte = (getattr(zweig, "assign", None) if zweig_art == "ITERATION" else getattr(zweig, "condition", None)) or ""
                if isinstance(werte, dict):
                    werte = ", ".join(f"{k} = {v}" for k, v in werte.items())
                kinder.append({"art": "zweig", "name": f"{titel} {werte}".strip(), "args": [], "status": zweig.status,
                               "meldungen": [], "kinder": _schritte(zweig, tiefe + 1)})
            name = {"IF/ELSE ROOT": "IF", "TRY/EXCEPT ROOT": "TRY"}.get(art, art)
            schritte.append({"art": "block", "name": name, "args": [], "status": teil.status, "meldungen": [], "kinder": kinder})
        elif art == "VAR":
            schritte.append({"art": "keyword", "name": "VAR", "args": [str(teil.name), *[str(v) for v in teil.value]],
                             "status": teil.status, "meldungen": _meldungen(teil), "kinder": []})
        elif art == "RETURN":
            schritte.append({"art": "keyword", "name": "RETURN", "args": [str(v) for v in teil.values], "status": teil.status,
                             "meldungen": [], "kinder": []})
    return schritte


def _log(ergebnis):
    """Kompaktes Log aus output.xml: pro Test Status, Meldung, Setup, Schritte und Teardown."""
    tests = []
    for t in ergebnis.suite.all_tests:
        schritte = _schritte(t)
        if t.setup:
            schritte.insert(0, {"art": "keyword", "name": f"Setup: {t.setup.name}", "args": [str(a) for a in t.setup.args],
                                "status": t.setup.status, "meldungen": _meldungen(t.setup), "kinder": _schritte(t.setup, 1)})
        if t.teardown:
            schritte.append({"art": "keyword", "name": f"Teardown: {t.teardown.name}", "args": [str(a) for a in t.teardown.args],
                             "status": t.teardown.status, "meldungen": _meldungen(t.teardown), "kinder": _schritte(t.teardown, 1)})
        tests.append({"name": t.name, "status": t.status, "meldung": t.message, "tags": list(t.tags), "schritte": schritte})
    return tests


class Aufzaehlung(list):
    """Liste für Meldungen: „Login“, „Suche“ statt ['Login', 'Suche']. Rote Tests mit Meldung: „Login“ (1 != 2)."""

    def __str__(self):
        teile = [f"„{x[0]}“ ({x[1]})" if isinstance(x, tuple) else f"„{x}“" for x in self]
        return ", ".join(teile) or "keiner"


def _robot_starten(ordner, alle_dateien, konsole, optionen=None, nur_ausgabe=False):
    """Schreibt die Dateien in einen leeren Ordner und startet dort tests.robot. Liefert den Rückgabewert von Robot.
    optionen: wie auf der Kommandozeile; None startet ohne Befehl. Das Ergebnis steht danach in ordner/output.xml."""
    import os
    import shutil
    import sys
    from robot import run as robot_run
    from robot import run_cli

    shutil.rmtree(ordner, ignore_errors=True)
    os.makedirs(ordner)
    for name, inhalt in alle_dateien.items():
        os.makedirs(os.path.dirname(os.path.join(ordner, name)), exist_ok=True)
        with open(os.path.join(ordner, name), "w", encoding="utf-8") as f:
            f.write(inhalt)
        # Libraries und Variablendateien neben den Tests importiert Python frisch: alte Module vergessen.
        if name.endswith(".py"):
            sys.modules.pop(name[:-3].split("/")[-1], None)
    # Gestartet wird immer tests.robot, auch wenn im Editor eine andere Datei offen ist (F124).
    start_datei = os.path.join(ordner, "tests.robot")
    ausgabe_xml = os.path.join(ordner, "output.xml")
    # Log To Console schreibt nach sys.__stdout__, nicht nach stdout=: für die Dauer des Laufs umlenken.
    echt = sys.__stdout__, sys.__stderr__
    sys.__stdout__ = sys.__stderr__ = konsole
    alt_stdout, alt_stderr = sys.stdout, sys.stderr
    # Wie auf der Kommandozeile im Projektordner: relative Pfade (etwa --variablefile umgebung.py) gelten dort.
    alt_ordner = os.getcwd()
    os.chdir(ordner)
    try:
        if optionen is None:
            return robot_run(start_datei, outputdir=ordner, output=ausgabe_xml, log="NONE", report="NONE",
                             stdout=konsole, stderr=konsole, consolecolors="off", consolewidth=56,
                             console="none" if nur_ausgabe else "verbose")
        # Wie auf der Kommandozeile: Robot liest die Optionen selbst, die Ausgabedateien legt die App fest.
        sys.stdout = sys.stderr = konsole
        try:
            return run_cli(["--outputdir", ordner, "--output", ausgabe_xml, "--log", "NONE", "--report", "NONE",
                            "--consolecolors", "off", "--consolewidth", "56", *optionen, start_datei], exit=False)
        except SystemExit as exc:  # unbekannte Option: Robot beendet sich trotz exit=False
            return exc.code
    finally:
        sys.__stdout__, sys.__stderr__ = echt
        sys.stdout, sys.stderr = alt_stdout, alt_stderr
        os.chdir(alt_ordner)


def fuehre_robot_aus(code, check=None, nur_ausgabe=False, befehl=None, dateien=None, datei="tests.robot"):
    """Führt den Inhalt einer .robot-Datei aus und prüft das Ergebnis. Liefert JSON wie fuehre_aus.

    nur_ausgabe: Konsole von Robot aus, die Ausgabe ist nur, was Log To Console schreibt (Vorhersage, Karten).
    Ein roter Test ist dann ein Fehler, wie eine Exception bei Python.

    Im Prüf-Code verfügbar: tests (Liste mit name, status, message, tags, keywords), test(name),
    benutzt(t, keyword), fest_gewartet(t=None) (Sleep oder Evaluate mit sleep wurde ausgeführt),
    rote_auf(seite, ersetze) (zweiter Lauf auf einer veränderten Übungsseite: welche Tests werden rot?),
    code (in .robot/.resource ohne Kommentare), code_roh, meldungen(t) (Log-Meldungen mit stufe und text), ausgabe (Konsole), fehler (Meldungen beim Einlesen), rc, ergebnis
    (robot.api.ExecutionResult), befehl und optionen (Kommandozeile) und pruefe(bedingung, meldung).
    befehl: Kommandozeile wie `robot --include smoke tests.robot`; ohne befehl läuft robot tests.robot.
    dateien: JSON {name: inhalt} weiterer Dateien neben `datei` (Resource, Variablendatei, Library, tests.robot);
    `code` landet in `datei`. Gestartet wird immer tests.robot.
    """
    if LUECKE in code:
        zeile = next(i for i, z in enumerate(code.splitlines(), 1) if LUECKE in z)
        return _ergebnis("luecke", meldung=f"Ersetze zuerst die Lücke {LUECKE} in Zeile {zeile}.", zeile=zeile)

    import io
    import os
    from robot.api import ExecutionResult

    weitere = json.loads(dateien) if dateien else {}
    alle_dateien = {**weitere, datei: code}
    for name in alle_dateien:
        if not re.fullmatch(r"([\w-]+/)?[\w-]+\.(robot|resource|py|json|html)", name):
            return _ergebnis("fehler", "", f"Ungültiger Dateiname: {name}")
    optionen = []
    if befehl:
        optionen = _befehl_optionen(befehl)
        if isinstance(optionen, str):
            return _ergebnis("fehler", "", optionen)
    konsole = io.StringIO()
    ausgabe_xml = os.path.join(ROBOT_ARBEIT, "output.xml")
    rc = _robot_starten(ROBOT_ARBEIT, alle_dateien, konsole, optionen if befehl else None, nur_ausgabe)
    ausgabe = konsole.getvalue().replace(ROBOT_ARBEIT + "/", "")
    if not os.path.exists(ausgabe_xml):
        if "matching" in ausgabe and "contains no tests" in ausgabe:
            was = "Tags" if ("tag" in ausgabe.split("matching")[1][:80].lower()) else "Namen"
            return _ergebnis("fehler", ausgabe, f"Kein Test passt zur Auswahl im Befehl. Robot vergleicht {was} ohne Groß- und "
                             "Kleinschreibung und Leerzeichen; * steht für beliebige Zeichen.")
        if "contains no tests" in ausgabe or "no tests" in ausgabe.lower():
            return _ergebnis("fehler", ausgabe, "Robot Framework findet keinen Test. Steht dein Test unter *** Test Cases *** "
                             "und der Name ganz links am Zeilenanfang?")
        hinweis = _robot_hinweis([ausgabe])
        return _ergebnis("fehler", ausgabe, " ".join(t for t in ["Robot Framework konnte die Datei nicht ausführen.", hinweis] if t))

    ergebnis = ExecutionResult(ausgabe_xml)
    fehler = [m.message.replace(ROBOT_ARBEIT + "/", "").split("\nTraceback (most recent call last):")[0]
              for m in ergebnis.errors.messages]
    log = _log(ergebnis)
    tests = [
        {"name": t.name, "status": t.status, "message": t.message, "tags": list(t.tags), "keywords": _keywords_in(t)}
        for t in ergebnis.suite.all_tests
    ]
    if not tests:
        return _ergebnis("fehler", ausgabe, "Robot Framework findet keinen Test. Steht dein Test unter *** Test Cases ***?")
    if not check:
        # Ohne Prüfung zählt ein roter Test wie eine Exception in Python.
        rot = [t for t in tests if t["status"] == "FAIL"]
        if rot:
            meldung = f"{len(rot)} von {len(tests)} Tests rot. {rot[0]['name']}: {rot[0]['message']}"
            hinweis = _robot_hinweis([*fehler, rot[0]["message"]])
            return _ergebnis("fehler", ausgabe, f"{meldung} {hinweis}".strip(), "\n".join(fehler), log=log)
        return _ergebnis("ok", ausgabe, log=log)

    def test(name):
        return next((t for t in tests if _normiert(t["name"]) == _normiert(name)), None)

    def benutzt(t, keyword):
        return t is not None and _normiert(keyword) in {_normiert(k) for k in t["keywords"]}

    def argumente(t, keyword):
        """Argumente jedes ausgeführten Aufrufs von keyword in Test t, wie geschrieben (Variablen nicht eingesetzt).
        Der Name zählt wie in Robot Framework: log, Log und BuiltIn.Log sind dasselbe Keyword (F125)."""
        name = t["name"] if isinstance(t, dict) else t
        ziel = _normiert(keyword)
        aufrufe = []

        def sammle(element):
            for teil in getattr(element, "body", []):
                if getattr(teil, "type", "") == "KEYWORD" and getattr(teil, "status", "") != "NOT RUN":
                    if _normiert(teil.name).split(".")[-1] == ziel:
                        aufrufe.append([str(a) for a in teil.args])
                sammle(teil)
        for x in ergebnis.suite.all_tests:
            if _normiert(x.name) == _normiert(name):
                sammle(x)
        return aufrufe

    def steht_im_code(keyword):
        """Wird keyword im Editor-Code aufgerufen? Wie Robot den Namen liest: ohne Groß- und Kleinschreibung, Leerzeichen
        und Unterstriche, auch mit Library davor (BuiltIn.Log). Für Keywords, die nicht ausgeführt werden (F125)."""
        ziel = _normiert(keyword)
        for zeile in namensraum["code"].split("\n"):
            for zelle in re.split(r" {2,}|\t", zeile.strip()):
                if _normiert(zelle).split(".")[-1] == ziel:
                    return True
        return False

    def ungeprueft():
        """Namen der grünen Tests, die keine Prüfung ausgeführt haben (F123): Wer die Prüfzeilen löscht, fällt hier auf."""
        return Aufzaehlung(x.name for x in ergebnis.suite.all_tests if x.status == "PASS" and not _pruefungen_in(x))

    def fest_gewartet(t=None):
        """Hat der Test (ohne t: irgendein Test) mit einer festen Pause gewartet? Zählt ausgeführte Keywords, nicht Text."""
        auswahl = [x for x in ergebnis.suite.all_tests if t is None or _normiert(x.name) == _normiert(t["name"] if isinstance(t, dict) else t)]
        return any(_feste_pausen(x) for x in auswahl)

    def meldungen(t):
        """Alle Log-Meldungen eines Tests in Reihenfolge, je {"stufe": "INFO", "text": "…"}."""
        name = t["name"] if isinstance(t, dict) else t
        eintrag = next((x for x in log if _normiert(x["name"]) == _normiert(name)), None)
        gesammelt = []

        def sammle(schritte):
            for s in schritte:
                gesammelt.extend(s["meldungen"])
                sammle(s["kinder"])
        if eintrag:
            sammle(eintrag["schritte"])
        return gesammelt

    def namen():
        """Namen aller Tests in Reihenfolge."""
        return Aufzaehlung(x["name"] for x in tests)

    def rote():
        """(Name, Meldung) jedes Tests, der nicht PASS ist."""
        return Aufzaehlung((x["name"], x["message"]) for x in tests if x["status"] != "PASS")

    def alle_gruen():
        """Sind alle Tests PASS (und gibt es mindestens einen)?"""
        return bool(tests) and all(x["status"] == "PASS" for x in tests)

    def rote_auf(seite, ersetze):
        """Startet dieselben Tests noch einmal auf einer veränderten Seite und liefert {Name: Meldung} der roten Tests.
        So zeigt sich, ob ein Test einen Fehler der Anwendung findet. ersetze: {alter Text: neuer Text} im HTML."""
        html = weitere[seite]
        for alt, neu in ersetze.items():
            if alt not in html:
                raise ValueError(f"rote_auf: „{alt}“ steht nicht in {seite}")
            html = html.replace(alt, neu)
        ordner = ROBOT_ARBEIT + "-probe"
        _robot_starten(ordner, {**alle_dateien, seite: html}, io.StringIO(), nur_ausgabe=True)
        probe = ExecutionResult(os.path.join(ordner, "output.xml"))
        return {t.name: t.message for t in probe.suite.all_tests if t.status == "FAIL"}

    def texte(t, stufe=None):
        """Texte der Log-Meldungen eines Tests, wahlweise nur einer Stufe (INFO, WARN …)."""
        return [m["text"] for m in meldungen(t) if stufe is None or m["stufe"] == stufe]

    robot_datei = datei.endswith((".robot", ".resource"))
    namensraum = {"tests": tests, "test": test, "benutzt": benutzt, "namen": namen, "rote": rote, "alle_gruen": alle_gruen, "texte": texte,
                  "zeilen_von": zeilen_von, "alle_zeilen_von": alle_zeilen_von, "fest_gewartet": fest_gewartet, "ungeprueft": ungeprueft, "argumente": argumente, "steht_im_code": steht_im_code, "meldungen": meldungen, "rote_auf": rote_auf,
                  "ausgabe": ausgabe, "fehler": fehler, "rc": rc, "ergebnis": ergebnis,
                  "code": _trenner_einheitlich(_ohne_kommentare(code)) if robot_datei else code, "code_roh": code, "pruefe": pruefe, "befehl": befehl or "robot tests.robot",
                  "optionen": optionen}
    try:
        exec(compile(check, DATEI_CHECK, "exec"), namensraum)
    except (PruefungFehlgeschlagen, AssertionError) as exc:
        meldung = str(exc) or "Das Ergebnis stimmt noch nicht."
        hinweis = _robot_hinweis(fehler + [t["message"] for t in tests if t["status"] == "FAIL"])
        if hinweis and hinweis not in meldung and not _sagt_dasselbe(meldung, hinweis):
            meldung = f"{meldung} {hinweis}"
        return _ergebnis("nicht_bestanden", ausgabe, meldung, "\n".join(fehler), log=log)
    except Exception as exc:
        # Prüf-Code scheitert an einer unerwarteten Lösung (fehlender Test, anderer Aufbau, Python-Fehler in einer
        # Beilage): nicht bestanden mit klarer Meldung statt „Interner Fehler“ und Worker-Neustart (F124).
        rot = [t["message"] for t in tests if t["status"] == "FAIL"]
        meldung = "Das Ergebnis passt noch nicht zur Aufgabe."
        hinweis = _robot_hinweis(fehler + rot)
        if hinweis:
            meldung = f"{meldung} {hinweis}"
        elif not tests:
            meldung = f"{meldung} Es lief kein Test: Stimmt der Abschnitt *** Test Cases ***?"
        return _ergebnis("nicht_bestanden", ausgabe, meldung, "\n".join(fehler) or f"{type(exc).__name__}: {exc}", log=log)
    return _ergebnis("bestanden", ausgabe, "Alle Prüfungen bestanden.", log=log)
