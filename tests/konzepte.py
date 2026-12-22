"""Findet heraus, welche Python-Konzepte ein Codestück benutzt (per AST).

Die Namen entsprechen den Konzepten in lessons/lehrplan.json. Damit prüfen die Tests,
dass eine Lektion nur Konzepte zeigt, die vorher eingeführt wurden.
Methoden werden nur grob erkannt (".get" -> get, ".append" -> listen-aendern, sonst methoden).
`x in liste` und `x not in liste` zählen als "in" (Block 2), alle anderen Vergleiche als "vergleiche" (Block 3).
"verschachtelt": eine Liste, ein Dict, ein Tupel oder Set als Eintrag einer anderen Struktur, oder ein Zugriff
über zwei Ebenen wie daten["INT"]["port"].
"""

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
}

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
    ast.ListComp: "comprehensions",
    ast.DictComp: "comprehensions",
    ast.SetComp: "comprehensions",
    ast.GeneratorExp: "comprehensions",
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
            elif isinstance(knoten.func, ast.Attribute):
                name = knoten.func.attr
                gefunden.add("get" if name == "get" else "listen-aendern" if name in LISTEN_METHODEN else "methoden")
    return json.dumps(sorted(gefunden))


def alle_namen():
    """Alle Konzeptnamen, die konzepte() liefern kann (für den Abgleich mit dem Lehrplan)."""
    namen = set(KNOTEN.values()) | set(AUFRUFE.values())
    namen |= {"rechnen", "bool-logik", "bool", "zahlen", "strings", "slicing", "index", "get", "listen-aendern", "methoden", "in", "vergleiche", "verschachtelt"}
    return json.dumps(sorted(namen))
