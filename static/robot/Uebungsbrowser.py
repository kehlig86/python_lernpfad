"""Übungsbrowser: eine kleine Nachbildung der Browser Library für die App.

Im Browser der App gibt es keinen echten Browser, den Robot Framework steuern könnte. Diese Library bietet einige
Keywords mit denselben Namen und Argumenten wie die Browser Library und spielt Übungsseiten aus .html-Dateien nach:

    Library    Uebungsbrowser    timeout=2s
    New Page    anmeldung.html
    Fill Text    id=benutzer    anna
    Click    text="Anmelden"
    Get Text    css=.meldung    ==    Willkommen, anna

Auf dem eigenen Rechner (Stufe 3) steht stattdessen `Library    Browser`; die Tests bleiben sonst gleich.

Wie bei der Browser Library: Selektoren mit css=, id= und text=, Verketten mit >>, strenger Modus (ein Selektor für
Click, Fill Text und Get Text muss genau ein Element finden), automatisches Warten auf das Element bis zum Timeout
(Vorgabe 10 s) und Prüfungen mit Operatoren (==, !=, contains, ...), die retry_assertions_for lang wiederholt werden
(Vorgabe 1 s). XPath gibt es hier nicht.

Verhalten der Übungsseiten, über Attribute im HTML:
    data-erscheint-nach="SEL"    das Element kommt erst nach einem Klick auf SEL dazu
    data-verschwindet-nach="SEL" das Element verschwindet nach einem Klick auf SEL
    data-verzoegerung="800"      ... und zwar erst 800 ms nach dem Klick
    data-verzoegerung-weg="1500" eigene Verzögerung fürs Verschwinden (Ladeanzeige: erst da, dann weg)
    data-aktiv-nach="SEL"        disabled fällt nach einem Klick auf SEL weg
    data-text-nach="SEL"         der Text wird nach einem Klick auf SEL zu data-neuer-text
    data-nur-wenn="code=SOMMER"  ... aber nur, wenn das Feld mit der id code beim Klick genau diesen Wert hat.
                                 Mehrere Bedingungen trennt ;, != heißt ungleich, * steht für „irgendetwas eingetragen“.
    Hallo {benutzer}             in einem Text, der nach einem Klick erscheint: der Wert aus dem Feld mit der id benutzer
"""

import os
import re
import time
from html.parser import HTMLParser

from robot.api import logger

__version__ = "1.0"

_LEER = {"area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "source", "track", "wbr"}
# {benutzer} in einem Text, der nach einem Klick erscheint: der Wert aus dem Feld mit dieser id.
_PLATZHALTER = re.compile(r"\{([\w-]+)\}")
_OHNE_TEXT = {"script", "style", "head", "title", "template", "noscript"}


class _Knoten:
    def __init__(self, tag, attrs=None, eltern=None):
        self.tag = tag
        self.attrs = dict(attrs or {})
        self.kinder = []
        self.eltern = eltern
        self.wert = self.attrs.get("value", "")

    def elemente(self):
        for k in self.kinder:
            if isinstance(k, _Knoten):
                yield k
                yield from k.elemente()

    def text(self):
        teile = []
        for k in self.kinder:
            if isinstance(k, str):
                teile.append(k)
            elif k.tag not in _OHNE_TEXT:
                teile.append(k.text())
        return "".join(teile)

    def klassen(self):
        return self.attrs.get("class", "").split()

    def beschreibung(self):
        s = self.tag
        if self.attrs.get("id"):
            s += "#" + self.attrs["id"]
        for k in self.klassen():
            s += "." + k
        return s


class _Leser(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.wurzel = _Knoten("#document")
        self.aktuell = self.wurzel

    def handle_starttag(self, tag, attrs):
        k = _Knoten(tag, [(n, "" if v is None else v) for n, v in attrs], self.aktuell)
        self.aktuell.kinder.append(k)
        if tag not in _LEER:
            self.aktuell = k

    def handle_startendtag(self, tag, attrs):
        self.aktuell.kinder.append(_Knoten(tag, [(n, "" if v is None else v) for n, v in attrs], self.aktuell))

    def handle_endtag(self, tag):
        k = self.aktuell
        while k is not self.wurzel and k.tag != tag:
            k = k.eltern
        if k is not self.wurzel:
            self.aktuell = k.eltern

    def handle_data(self, data):
        self.aktuell.kinder.append(data)


def _normal(text):
    return re.sub(r"\s+", " ", text).strip()


def _bedingungen(text):
    """data-nur-wenn: „feld=wert; feld!=wert“ als Liste aus (id des Felds, gleich?, Wert)."""
    ergebnis = []
    for teil in text.split(";"):
        if not teil.strip():
            continue
        m = re.fullmatch(r"\s*([\w-]+)\s*(!=|=)\s*(.*?)\s*", teil)
        if not m:
            raise ValueError(f"data-nur-wenn: „{teil.strip()}“ verstehe ich nicht. Erwartet wird feld=wert oder feld!=wert.")
        ergebnis.append((m.group(1), m.group(2) == "=", m.group(3)))
    return ergebnis


# ---------- Selektoren ----------

_EINFACH = re.compile(
    r"""(?P<tag>[a-zA-Z][\w-]*|\*)|\#(?P<id>[\w-]+)|\.(?P<klasse>[\w-]+)"""
    r"""|\[\s*(?P<attr>[\w-]+)\s*(?:(?P<op>[*^$~|]?=)\s*(?:"(?P<w1>[^"]*)"|'(?P<w2>[^']*)'|(?P<w3>[^\]\s]+))\s*)?\]"""
)


def _teile_css(ausdruck):
    """Zerlegt eine Selektorliste in Ketten aus (Kombinator, Bedingungen)."""
    listen = []
    for teil in _au_klammern_teilen(ausdruck, ","):
        teil = teil.strip()
        if not teil:
            raise ValueError("leerer Teil in der Selektorliste")
        kette = []
        pos = 0
        kombinator = " "
        while pos < len(teil):
            if teil[pos].isspace() or teil[pos] == ">":
                m = re.match(r"\s*(>)?\s*", teil[pos:])
                if m.group(1):
                    kombinator = ">"
                pos += m.end()
                continue
            if teil[pos] in "+~:":
                raise ValueError(f"„{teil[pos:]}“")
            bedingungen = []
            while pos < len(teil) and not teil[pos].isspace() and teil[pos] != ">":
                m = _EINFACH.match(teil, pos)
                if not m or m.end() == pos:
                    raise ValueError(f"„{teil[pos:]}“")
                bedingungen.append(m)
                pos = m.end()
            kette.append((kombinator, bedingungen))
            kombinator = " "
        listen.append(kette)
    return listen


def _au_klammern_teilen(text, zeichen):
    teile, aktuell, quote, tiefe = [], "", "", 0
    for z in text:
        if quote:
            if z == quote:
                quote = ""
        elif z in "\"'":
            quote = z
        elif z in "[(":
            tiefe += 1
        elif z in "])":
            tiefe -= 1
        elif z == zeichen and tiefe == 0:
            teile.append(aktuell)
            aktuell = ""
            continue
        aktuell += z
    teile.append(aktuell)
    return teile


def _passt(knoten, bedingungen):
    for m in bedingungen:
        if m.group("tag"):
            if m.group("tag") != "*" and knoten.tag != m.group("tag").lower():
                return False
        elif m.group("id"):
            if knoten.attrs.get("id") != m.group("id"):
                return False
        elif m.group("klasse"):
            if m.group("klasse") not in knoten.klassen():
                return False
        else:
            name = m.group("attr").lower()
            if name not in knoten.attrs:
                return False
            op = m.group("op")
            if op:
                soll = next(w for w in (m.group("w1"), m.group("w2"), m.group("w3")) if w is not None)
                ist = knoten.attrs[name]
                if op == "=" and ist != soll:
                    return False
                if op == "*=" and soll not in ist:
                    return False
                if op == "^=" and not ist.startswith(soll):
                    return False
                if op == "$=" and not ist.endswith(soll):
                    return False
                if op == "~=" and soll not in ist.split():
                    return False
                if op == "|=" and ist != soll and not ist.startswith(soll + "-"):
                    return False
    return True


def _passt_kette(knoten, kette):
    """Wie querySelectorAll: Vorfahren dürfen auch außerhalb des Elements liegen, in dem gesucht wird."""
    kombinator, bedingungen = kette[-1]
    if not _passt(knoten, bedingungen):
        return False
    if len(kette) == 1:
        return True
    rest = kette[:-1]
    eltern = knoten.eltern
    if kombinator == ">":
        return eltern is not None and eltern.tag != "#document" and _passt_kette(eltern, rest)
    while eltern is not None and eltern.tag != "#document":
        if _passt_kette(eltern, rest):
            return True
        eltern = eltern.eltern
    return False


def _css(ausdruck, wurzel):
    try:
        listen = _teile_css(ausdruck)
    except ValueError as e:
        raise AssertionError(
            f"Der CSS-Selektor „{ausdruck}“ geht in der Übung nicht ({e}). Hier gehen Tag, #id, .klasse und [attribut=\"wert\"], "
            "verbunden mit Leerzeichen oder >."
        ) from None
    return [k for k in wurzel.elemente() if any(_passt_kette(k, kette) for kette in listen)]


def _text(ausdruck, wurzel):
    regex = re.fullmatch(r"/(.+)/([a-z]*)", ausdruck)
    genau = re.fullmatch(r"([\"'])(.*)\1", ausdruck, re.S)
    if regex:
        r = re.compile(regex.group(1), re.I if "i" in regex.group(2) else 0)
        passt = lambda t: r.search(t) is not None  # noqa: E731
    elif genau:
        soll = _normal(genau.group(2))
        passt = lambda t: t == soll  # noqa: E731
    else:
        soll = _normal(ausdruck).lower()
        passt = lambda t: soll in t.lower()  # noqa: E731
    # In einer Kette zählt wie in Playwright auch das Element selbst, in dem gesucht wird.
    bereich = ([wurzel] if wurzel.tag != "#document" else []) + list(wurzel.elemente())
    kandidaten = [k for k in bereich if k.tag not in _OHNE_TEXT and passt(_normal(k.text()))]
    menge = set(map(id, kandidaten))
    return [k for k in kandidaten if not any(id(c) in menge for c in k.kinder if isinstance(c, _Knoten))]


def _teile_kette(selektor):
    teile, aktuell, quote, tiefe, i = [], "", "", 0, 0
    while i < len(selektor):
        z = selektor[i]
        if quote:
            if z == quote:
                quote = ""
        elif z in "\"'":
            quote = z
        elif z in "[(":
            tiefe += 1
        elif z in "])":
            tiefe -= 1
        elif selektor.startswith(">>", i) and tiefe == 0:
            teile.append(aktuell.strip())
            aktuell = ""
            i += 2
            continue
        aktuell += z
        i += 1
    teile.append(aktuell.strip())
    return teile


def _finde(wurzel, selektor):
    treffer = [wurzel]
    for teil in _teile_kette(selektor.strip()):
        if not teil:
            raise AssertionError(f"Im Selektor „{selektor}“ fehlt vor oder nach >> ein Teil.")
        m = re.match(r"(css|id|text|xpath)=(.*)$", teil, re.S)
        engine, ausdruck = (m.group(1), m.group(2).strip()) if m else (None, teil)
        if engine is None:
            engine = "xpath" if teil.startswith(("//", "..")) else "text" if teil.startswith(("\"", "'")) else "css"
        if engine == "xpath":
            raise AssertionError("XPath geht im Übungsbrowser nicht. Nimm css=, id= oder text=; mit der echten Browser Library geht auch xpath=.")
        neu = []
        for w in treffer:
            if engine == "css":
                neu += _css(ausdruck, w)
            elif engine == "id":
                neu += [k for k in w.elemente() if k.attrs.get("id") == ausdruck]
            else:
                neu += _text(ausdruck, w)
        reihenfolge = {id(k): i for i, k in enumerate(wurzel.elemente())}
        treffer = sorted({id(k): k for k in neu}.values(), key=lambda k: reihenfolge.get(id(k), 0))
    return treffer


def _locator(selector):
    """So zeigt Playwright einen Selektor in Meldungen: css= fällt weg, "Text" wird zu text="Text"."""
    teile = []
    for teil in _teile_kette(selector.strip()):
        if teil.startswith("css="):
            teil = teil[4:].strip()
        elif teil.startswith(("\"", "'")):
            teil = "text=" + teil
        teile.append(teil)
    return f"locator('{' >> '.join(teile)}')"


def _element_html(k):
    attrs = "".join(f' {n}="{w}"' for n, w in k.attrs.items() if not n.startswith("data-") or n == "data-testid")
    return f"<{k.tag}{attrs}>{_normal(k.text())[:40]}</{k.tag}>"


# ---------- Prüfungen wie in der Browser Library ----------

def _vergleiche(ist, operator, soll):
    op = operator.strip().lower()
    if op in ("==", "equal", "equals", "should be"):
        return ist == soll, "should be"
    if op in ("!=", "inequal", "should not be"):
        return ist != soll, "should not be"
    if op in ("*=", "contains"):
        return soll in ist, "should contain"
    if op == "not contains":
        return soll not in ist, "should not contain"
    if op in ("^=", "should start with", "starts"):
        return ist.startswith(soll), "should start with"
    if op in ("$=", "should end with", "ends"):
        return ist.endswith(soll), "should end with"
    if op in ("matches",):
        return re.search(soll, ist) is not None, "should match"
    if op in ("<", ">", "<=", ">="):
        a, b = float(ist), float(soll)
        return {"<": a < b, ">": a > b, "<=": a <= b, ">=": a >= b}[op], f"should be {op}"
    raise AssertionError(f"Den Operator „{operator}“ kennt der Übungsbrowser nicht. Häufige: ==, !=, contains, ^=, $=.")


def _zeit(text):
    """'2s', '500ms', '1.5 s', 3 → Sekunden."""
    if isinstance(text, (int, float)):
        return float(text)
    m = re.fullmatch(r"\s*([\d.]+)\s*(ms|s|sec|seconds?)?\s*", str(text))
    if not m:
        raise ValueError(f"Zeitangabe „{text}“ nicht lesbar, etwa 2s oder 500ms")
    zahl = float(m.group(1))
    return zahl / 1000 if m.group(2) == "ms" else zahl


class Uebungsbrowser:
    """Nachbildung einiger Keywords der Browser Library für Übungsseiten (.html-Dateien neben dem Test)."""

    ROBOT_LIBRARY_SCOPE = "GLOBAL"

    def __init__(self, timeout="10s", retry_assertions_for="1s"):
        self._timeout = _zeit(timeout)
        self._wiederholen = _zeit(retry_assertions_for)
        self._seite = None
        self._titel = ""
        self._ereignisse = []  # (zeitpunkt, aktion, knoten)
        self._versteckt = []  # (knoten, eltern, position, ausloeser)

    # ----- Seiten -----

    def new_browser(self, browser="chromium", headless=True, **_):
        """Startet im Übungsbrowser nichts; nur ein Eintrag im Log."""
        logger.info(f"Übungsbrowser statt {browser}")

    def new_context(self, **_):
        """Im Übungsbrowser ohne Wirkung."""

    def new_page(self, url="about:blank"):
        """Lädt eine Übungsseite: den Dateinamen am Ende der Adresse, etwa anmeldung.html."""
        name = os.path.basename(str(url).split("?")[0].split("#")[0])
        if not name or name == "about:blank":
            self._lade("")
            return
        if not os.path.exists(name):
            raise AssertionError(f"Die Übungsseite {name} gibt es nicht. Neben dem Test liegen: {', '.join(sorted(f for f in os.listdir('.') if f.endswith('.html'))) or 'keine'}")
        with open(name, encoding="utf-8") as f:
            self._lade(f.read())
        logger.info(f"Seite geladen: {name}")

    def go_to(self, url):
        """Wie New Page in derselben Seite."""
        self.new_page(url)

    def close_page(self):
        self._seite = None

    def close_context(self):
        self._seite = None

    def close_browser(self, browser="CURRENT"):
        self._seite = None

    def set_browser_timeout(self, timeout):
        """Setzt den Timeout für Warten und Prüfungen und gibt den alten zurück."""
        alt = self._timeout
        self._timeout = _zeit(timeout)
        return f"{alt:g} seconds"

    def take_screenshot(self, filename="", selector=""):
        """Im Übungsbrowser nur ein Eintrag im Log."""
        logger.info("Bildschirmfoto: im Übungsbrowser nur dieser Eintrag, mit der echten Browser Library ein Bild im Log")

    # ----- Lesen -----

    def get_title(self, assertion_operator=None, assertion_expected=None):
        return self._pruefe(lambda: self._titel, assertion_operator, assertion_expected, "Title")

    def get_text(self, selector, assertion_operator=None, assertion_expected=None):
        def lesen():
            k = self._eines(selector, "evaluate")
            return k.wert if k.tag in ("input", "textarea") else _normal(k.text())
        return self._pruefe(lesen, assertion_operator, assertion_expected, "Text", selector, aktion="evaluate")

    def get_element_count(self, selector, assertion_operator=None, expected=0):
        return self._pruefe(lambda: len(self._alle(selector)), assertion_operator, expected,
                            f"Element count for selector `{selector}` is", selector, zahl=True)

    def get_attribute(self, selector, attribute, assertion_operator=None, assertion_expected=None):
        def lesen():
            k = self._eines(selector, "evaluate")
            if attribute not in k.attrs:
                raise AssertionError(f"AttributeError: Attribute '{attribute}' not found!")
            return k.attrs[attribute]
        return self._pruefe(lesen, assertion_operator, assertion_expected, f"Attribute '{attribute}'", selector, aktion="evaluate")

    # ----- Handeln -----

    def click(self, selector):
        k = self._warte_auf(selector, lambda k: self._sichtbar(k) and "disabled" not in k.attrs, "click")
        logger.info(f"Klick auf {k.beschreibung()}")
        self._ausgeloest(k)

    def fill_text(self, selector, txt):
        k = self._warte_auf(selector, lambda k: self._sichtbar(k) and "disabled" not in k.attrs, "fill")
        if k.tag not in ("input", "textarea", "select"):
            raise AssertionError("Error: locator.fill: Error: Element is not an <input>, <textarea>, <select> or [contenteditable] "
                                 "and does not have a role allowing [aria-readonly]")
        k.wert = txt
        logger.info(f"Text in {k.beschreibung()} eingetragen")

    def wait_for_elements_state(self, selector, state="visible", timeout=None):
        def einer():
            # Wie locator.waitFor im Original: strikt, mehrere Treffer sind ein Fehler.
            treffer = self._alle(selector)
            if len(treffer) > 1:
                raise self._strikt(selector, treffer, "waitFor")
            return treffer[0] if treffer else None
        bedingung = {
            "attached": lambda: einer() is not None,
            "detached": lambda: einer() is None,
            "visible": lambda: (k := einer()) is not None and self._sichtbar(k),
            "hidden": lambda: (k := einer()) is None or not self._sichtbar(k),
            "enabled": lambda: (k := einer()) is not None and "disabled" not in k.attrs,
            "disabled": lambda: (k := einer()) is not None and "disabled" in k.attrs,
        }.get(str(state).lower())
        if bedingung is None:
            raise AssertionError(f"Den Zustand „{state}“ kennt der Übungsbrowser nicht: attached, detached, visible, hidden, enabled, disabled.")
        sekunden = self._timeout if timeout is None else _zeit(timeout)
        ende = time.monotonic() + sekunden
        while True:
            self._zeit_vergeht()
            if bedingung():
                return
            if time.monotonic() >= ende:
                raise AssertionError(f"TimeoutError: locator.waitFor: Timeout {sekunden * 1000:g}ms exceeded.\n"
                                     f"Call log:\n  - waiting for {_locator(selector)} to be {str(state).lower()}")
            time.sleep(0.02)

    # ----- intern -----

    def _lade(self, html):
        leser = _Leser()
        leser.feed(html)
        self._seite = leser.wurzel
        titel = next((k for k in self._seite.elemente() if k.tag == "title"), None)
        self._titel = _normal(titel.text()) if titel else ""
        self._ereignisse = []
        self._versteckt = []
        self._vorlagen = {}
        for k in list(self._seite.elemente()):
            if "data-erscheint-nach" in k.attrs and k.eltern is not None:
                pos = k.eltern.kinder.index(k)
                self._versteckt.append((k, k.eltern, pos, k.attrs["data-erscheint-nach"]))
        for k, eltern, _pos, _ in self._versteckt:
            eltern.kinder.remove(k)

    def _brauche_seite(self):
        if self._seite is None:
            raise AssertionError("Es ist keine Seite offen. Zuerst New Page mit einer Übungsseite, etwa New Page    anmeldung.html.")

    def _ausgeloest(self, geklickt):
        jetzt = time.monotonic()
        alle = list(self._seite.elemente()) + [k for k, *_ in self._versteckt]
        for k in alle:
            for attr, aktion in (("data-erscheint-nach", "erscheint"), ("data-verschwindet-nach", "verschwindet"),
                                 ("data-aktiv-nach", "aktiv"), ("data-text-nach", "text")):
                sel = k.attrs.get(attr)
                if sel and geklickt in _finde(self._seite, sel) and self._erfuellt(k.attrs.get("data-nur-wenn", "")):
                    verzoegerung = k.attrs.get("data-verzoegerung-weg") if aktion == "verschwindet" else None
                    warte = int(verzoegerung or k.attrs.get("data-verzoegerung", "0")) / 1000
                    self._ereignisse.append((jetzt + warte, aktion, k, self._neuer_text(k, aktion)))
        self._ereignisse.sort(key=lambda e: e[0])
        self._zeit_vergeht()

    def _feld(self, name):
        k = next((x for x in self._seite.elemente() if x.attrs.get("id") == name), None)
        return k.wert.strip() if k is not None else ""

    def _neuer_text(self, k, aktion):
        """Text nach dem Klick, mit eingesetzten Feldwerten; None, wenn er bleibt, wie er ist."""
        if aktion == "text":
            vorlage = k.attrs.get("data-neuer-text", "")
        elif aktion == "erscheint":
            vorlage = self._vorlagen.setdefault(id(k), k.text())
            if not _PLATZHALTER.search(vorlage):
                return None
        else:
            return None
        return _PLATZHALTER.sub(lambda m: self._feld(m.group(1)), vorlage)

    def _erfuellt(self, bedingung):
        """Stehen in den Feldern gerade die Werte aus data-nur-wenn? Ohne Angabe immer ja."""
        for feld, gleich, soll in _bedingungen(bedingung):
            ist = self._feld(feld)
            passt = bool(ist) if soll == "*" else ist == soll
            if passt != gleich:
                return False
        return True

    def _zeit_vergeht(self):
        jetzt = time.monotonic()
        offen = []
        for zeitpunkt, aktion, k, text in self._ereignisse:
            if zeitpunkt > jetzt:
                offen.append((zeitpunkt, aktion, k, text))
                continue
            if text is not None:
                k.kinder = [text]
            if aktion == "erscheint":
                for eintrag in list(self._versteckt):
                    if eintrag[0] is k:
                        _, eltern, pos, _ = eintrag
                        eltern.kinder.insert(min(pos, len(eltern.kinder)), k)
                        self._versteckt.remove(eintrag)
            elif aktion == "verschwindet" and k.eltern is not None and k in k.eltern.kinder:
                k.eltern.kinder.remove(k)
            elif aktion == "aktiv":
                k.attrs.pop("disabled", None)
        self._ereignisse = offen

    def _alle(self, selector):
        self._brauche_seite()
        self._zeit_vergeht()
        return _finde(self._seite, selector)

    def _sichtbar(self, knoten):
        k = knoten
        while k is not None:
            if "hidden" in k.attrs:
                return False
            k = k.eltern
        return True

    def _strikt(self, selector, treffer, aktion):
        liste = "".join(f"\n    {i}) {_element_html(k)}" for i, k in enumerate(treffer[:5], 1))
        return AssertionError(f"Error: locator.{aktion}: Error: strict mode violation: {_locator(selector)} "
                              f"resolved to {len(treffer)} elements:{liste}")

    def _eines(self, selector, aktion="evaluate"):
        treffer = self._alle(selector)
        if not treffer:
            raise _NochNicht(f"Kein Element passt zu {selector}")
        if len(treffer) > 1:
            raise self._strikt(selector, treffer, aktion)
        return treffer[0]

    def _warte_auf(self, selector, bedingung, aktion):
        ende = time.monotonic() + self._timeout
        while True:
            try:
                k = self._eines(selector, aktion)
                if bedingung(k):
                    return k
            except _NochNicht:
                pass
            if time.monotonic() >= ende:
                raise self._zeit_um(selector, aktion)
            time.sleep(0.02)

    def _zeit_um(self, selector, aktion):
        return AssertionError(f"TimeoutError: locator.{aktion}: Timeout {self._timeout * 1000:g}ms exceeded.\n"
                              f"Call log:\n  - waiting for {_locator(selector)}")

    def _pruefe(self, lesen, operator, soll, was, selector=None, zahl=False, aktion="evaluate"):
        """Wie die Browser Library: erst bis zum Timeout auf das Element warten, dann die Prüfung retry_assertions_for lang wiederholen."""
        ende_element = time.monotonic() + self._timeout
        ende_pruefung = None
        while True:
            try:
                ist = lesen()
            except _NochNicht:
                if time.monotonic() >= ende_element:
                    raise self._zeit_um(selector, aktion) from None
                time.sleep(0.02)
                continue
            if not operator:
                return ist
            if zahl:
                if operator.strip().lower() not in ("==", "!=", "<", ">", "<=", ">=", "equal", "inequal"):
                    raise AssertionError(f"Für Anzahlen gehen ==, !=, <, >, <= und >=, nicht „{operator}“.")
                ok, wort = _vergleiche_zahl(int(ist), operator, int(soll))
            else:
                ok, wort = _vergleiche(str(ist), operator, str(soll))
            if ok:
                return ist
            ende_pruefung = ende_pruefung or time.monotonic() + self._wiederholen
            if time.monotonic() >= ende_pruefung:
                art = "int" if zahl else "str"
                raise AssertionError(f"{was} '{ist}' ({art}) {wort} '{soll}' ({art})")
            time.sleep(0.02)


def _vergleiche_zahl(ist, operator, soll):
    op = operator.strip().lower()
    tabelle = {"==": (ist == soll, "should be"), "equal": (ist == soll, "should be"), "!=": (ist != soll, "should not be"),
               "inequal": (ist != soll, "should not be"), "<": (ist < soll, "should be <"), ">": (ist > soll, "should be >"),
               "<=": (ist <= soll, "should be <="), ">=": (ist >= soll, "should be >=")}
    return tabelle[op]


class _NochNicht(Exception):
    pass
