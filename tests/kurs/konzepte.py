"""Findet heraus, welche Python-Konzepte ein Codestück benutzt (per AST).

Die Namen entsprechen den Konzepten in lessons/lehrplan.json. Damit prüfen die Tests,
dass eine Lektion nur Konzepte zeigt, die vorher eingeführt wurden.
Methoden werden nur grob erkannt (".get" -> get, ".append" -> listen-aendern, sonst methoden).
`x in liste` und `x not in liste` zählen als "in" (Block 2), alle anderen Vergleiche als "vergleiche" (Block 3).
"verschachtelt": eine Liste, ein Dict, ein Tupel oder Set als Eintrag einer anderen Struktur, oder ein Zugriff
über zwei Ebenen wie daten["INT"]["port"].
Ab Block 4 an Merkmalen erkannt: "parameter" (Standardwert oder Argument mit Namen), "eigene-module" (__name__),
"dateien-schreiben" (open() mit Modus w, a oder x, .write()), "json" (json.loads und Co.), "self" (eigene Methode in
einer Klasse), "zustand" (Methode ändert ein Attribut von self), "klassen-design" (@dataclass), "debugging" (logging),
"venv" (sys.prefix). Nicht erkennbar: "pip" und andere Konzepte ohne Spur im Code.

Positivliste (Gutachten G-009): Jeder Aufruf einer eingebauten Funktion und jeder Import muss einem Konzept zugeordnet
sein. Was hier fehlt (etwa enumerate, zip, globals oder ein fremdes Modul), meldet konzepte() als "nicht-eingefuehrt:<name>";
der Kurstest lehnt es ab. Comprehensions sind gesperrt (G-005): Sie gehören zu keiner Lektion mehr.
"""
import builtins

import ast
import json

AUFRUFE = {
    "print": "print",
    "len": "len",
    "type": "type",
    "range": "range",
    "int": "typumwandlung",
    "float": "typumwandlung",
    "str": "typumwandlung",
    "bool": "typumwandlung",
    "set": "sets",
    "tuple": "tupel",
    "input": "input",
    "open": "dateien",
    "list": "listen",
    "dict": "dict",
    "round": "zahlen",
    "sorted": "listen-aendern",
    "sum": "eingebaute-helfer",
    "min": "eingebaute-helfer",
    "max": "eingebaute-helfer",
    "any": "eingebaute-helfer",
    "all": "eingebaute-helfer",
}

# Module, die der Kurs einführt, und das Konzept dazu. Eigene Module der Lektionen stehen unter EIGENE_MODULE.
MODULE = {
    "collections": "module", "math": "module", "statistics": "module", "datetime": "module",
    "io": "dateien", "json": "json", "dataclasses": "klassen-design", "logging": "debugging", "sys": "venv",
    "os": "rf-python-library", "pytest": "rf-pytest", "robot": "rf-lokaler-lauf",
}
EIGENE_MODULE = {"logtools", "bestellung", "pruefungen", "keywords", "warenkorb", "umgebung", "testdaten", "zeiten"}

LISTEN_METHODEN = {"append", "insert", "remove", "pop", "extend", "sort", "reverse", "clear"}

KNOTEN = {
    ast.Assign: "variablen",
    ast.AnnAssign: "variablen",
    ast.BinOp: "rechnen",
    ast.JoinedStr: "f-strings",
    ast.List: "listen",
    ast.Dict: "dict",
    ast.Set: "sets",
    ast.Tuple: "tupel",
    ast.BoolOp: "bool-logik",
    ast.If: "if",
    ast.IfExp: "if",
    ast.For: "for",
    ast.While: "while",
    ast.Break: "schleifen-steuerung",
    ast.Continue: "schleifen-steuerung",
    ast.ListComp: "nicht-eingefuehrt:comprehension",
    ast.DictComp: "nicht-eingefuehrt:comprehension",
    ast.SetComp: "nicht-eingefuehrt:comprehension",
    ast.GeneratorExp: "nicht-eingefuehrt:comprehension",
    ast.FunctionDef: "funktionen",
    ast.Lambda: "funktionen",
    ast.Return: "return",
    ast.ClassDef: "klassen",
    ast.Try: "exceptions",
    ast.Raise: "raise",
    ast.Import: "module",
    ast.ImportFrom: "module",
    ast.With: "with",
    ast.Assert: "assert",
    ast.Global: "scope",
    ast.Nonlocal: "scope",
}


def konzepte(code):
    try:
        baum = ast.parse(code)
    except SyntaxError:
        # Absichtlich kaputter Startcode (Fehler-finden-Aufgaben). Die Musterlösung daneben wird geprüft.
        return json.dumps([])
    gefunden = set()
    # Selbst definierte Namen (def, class, Zuweisung) überdecken eingebaute: ein eigenes max() ist kein Fall für die Positivliste.
    eigene = {n.name for n in ast.walk(baum) if isinstance(n, (ast.FunctionDef, ast.ClassDef))}
    eigene |= {n.id for n in ast.walk(baum) if isinstance(n, ast.Name) and isinstance(n.ctx, ast.Store)}
    behaelter = (ast.List, ast.Tuple, ast.Set, ast.Dict)
    for knoten in ast.walk(baum):
        art = KNOTEN.get(type(knoten))
        if art:
            gefunden.add(art)
        if isinstance(knoten, ast.Compare):
            for op in knoten.ops:
                gefunden.add("in" if isinstance(op, (ast.In, ast.NotIn)) else "vergleiche")
        elif isinstance(knoten, ast.AugAssign):
            gefunden.update({"variablen", "rechnen"})
        elif isinstance(knoten, ast.UnaryOp):
            gefunden.add("bool-logik" if isinstance(knoten.op, ast.Not) else "rechnen")
        elif isinstance(knoten, ast.Constant):
            if isinstance(knoten.value, bool):
                gefunden.add("bool")
            elif isinstance(knoten.value, (int, float)):
                gefunden.add("zahlen")
            elif isinstance(knoten.value, str):
                gefunden.add("strings")
        elif isinstance(knoten, ast.Subscript):
            gefunden.add("slicing" if isinstance(knoten.slice, ast.Slice) else "index")
            if isinstance(knoten.value, ast.Subscript):
                gefunden.add("verschachtelt")
        # Verschachtelt nur beim Anlegen, nicht beim Auspacken wie (a, b), c = ...
        if isinstance(knoten, behaelter) and isinstance(getattr(knoten, "ctx", ast.Load()), ast.Load):
            teile = (knoten.keys + knoten.values) if isinstance(knoten, ast.Dict) else knoten.elts
            if any(isinstance(t, behaelter) for t in teile if t is not None):
                gefunden.add("verschachtelt")
        if isinstance(knoten, ast.Call):
            if isinstance(knoten.func, ast.Name) and knoten.func.id in AUFRUFE:
                gefunden.add(AUFRUFE[knoten.func.id])
            elif isinstance(knoten.func, ast.Name) and hasattr(builtins, knoten.func.id) and knoten.func.id not in eigene:
                name = knoten.func.id
                ist_fehler = isinstance(getattr(builtins, name), type) and issubclass(getattr(builtins, name), BaseException)
                gefunden.add("raise" if ist_fehler else f"nicht-eingefuehrt:{name}")
            elif isinstance(knoten.func, ast.Attribute):
                name = knoten.func.attr
                gefunden.add("get" if name == "get" else "listen-aendern" if name in LISTEN_METHODEN else "methoden")
                if isinstance(knoten.func.value, ast.Name) and knoten.func.value.id == "json" and name in JSON_FUNKTIONEN:
                    gefunden.add("json")
                if isinstance(knoten.func.value, ast.Name) and knoten.func.value.id == "logging":
                    gefunden.add("debugging")
                if name in ("write", "writelines"):
                    gefunden.add("dateien-schreiben")
            if any(k.arg is not None for k in knoten.keywords):
                gefunden.add("parameter")
            if isinstance(knoten.func, ast.Name) and knoten.func.id == "open" and _schreibmodus(knoten):
                gefunden.add("dateien-schreiben")
        if isinstance(knoten, (ast.FunctionDef, ast.Lambda)) and (knoten.args.defaults or any(knoten.args.kw_defaults)):
            gefunden.add("parameter")
        if isinstance(knoten, ast.Name) and knoten.id == "__name__":
            gefunden.add("eigene-module")
        if isinstance(knoten, ast.Attribute) and isinstance(knoten.value, ast.Name) and knoten.value.id == "sys" and knoten.attr in ("prefix", "base_prefix"):
            gefunden.add("venv")
        if isinstance(knoten, (ast.Import, ast.ImportFrom)):
            module = [a.name for a in knoten.names] if isinstance(knoten, ast.Import) else [knoten.module or ""]
            for m in module:
                wurzel = m.split(".")[0]
                gefunden.add("eigene-module" if wurzel in EIGENE_MODULE else MODULE.get(wurzel, f"nicht-eingefuehrt:{m}"))
            if "logging" in module:
                gefunden.add("debugging")
            if "dataclasses" in module:
                gefunden.add("klassen-design")
        if isinstance(knoten, ast.ClassDef):
            if any(_name(d) == "dataclass" for d in knoten.decorator_list):
                gefunden.add("klassen-design")
            for methode in knoten.body:
                if isinstance(methode, ast.FunctionDef) and not methode.name.startswith("__"):
                    gefunden.add("self")
                    for innen in ast.walk(methode):
                        ziele = innen.targets if isinstance(innen, ast.Assign) else [innen.target] if isinstance(innen, ast.AugAssign) else []
                        if any(isinstance(z, ast.Attribute) and isinstance(z.value, ast.Name) and z.value.id == "self" for z in ziele):
                            gefunden.add("zustand")
    return json.dumps(sorted(gefunden))


JSON_FUNKTIONEN = {"loads", "dumps", "load", "dump"}


def _name(knoten):
    """Name eines Dekorators: dataclass, dataclasses.dataclass oder dataclass(...)."""
    if isinstance(knoten, ast.Call):
        knoten = knoten.func
    if isinstance(knoten, ast.Attribute):
        return knoten.attr
    return getattr(knoten, "id", None)


def _schreibmodus(aufruf):
    """open(..., "w") oder open(..., mode="a"): Modus mit w, a oder x."""
    modus = aufruf.args[1] if len(aufruf.args) > 1 else next((k.value for k in aufruf.keywords if k.arg == "mode"), None)
    return isinstance(modus, ast.Constant) and isinstance(modus.value, str) and any(z in modus.value for z in "wax")


def alle_namen():
    """Alle Konzeptnamen, die konzepte() liefern kann (für den Abgleich mit dem Lehrplan)."""
    namen = {n for n in KNOTEN.values() if not n.startswith("nicht-eingefuehrt")} | set(AUFRUFE.values()) | set(MODULE.values())
    namen |= {"rechnen", "bool-logik", "bool", "zahlen", "strings", "slicing", "index", "get", "listen-aendern", "methoden", "in", "vergleiche", "verschachtelt"}
    namen |= {"parameter", "eigene-module", "dateien-schreiben", "json", "self", "zustand", "klassen-design", "debugging", "venv", "raise"}
    return json.dumps(sorted(namen))
