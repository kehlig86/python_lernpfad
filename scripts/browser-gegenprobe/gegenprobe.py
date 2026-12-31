"""Gegenprobe: alle Robot-Aufgaben aus Stufe 2, Block 6 mit der echten Browser Library.

Der Übungsbrowser (static/robot/Uebungsbrowser.py) bildet die Browser Library nur nach. Dieses Skript lässt jede
Musterlösung, jede richtig- und falsch-Variante und jeden Startcode von Block 6 mit der echten Library laufen,
mit derselben Prüfung wie in der App. Erwartet: Musterlösung und richtig bestehen, falsch und Startcode nicht.
Vorhersagen werden mit ihrer Ausgabe aufgelistet.

Die Übungsseiten kommen aus den .html-Beilagen der Lektionen. verhalten.js spielt ihre data-Attribute im echten
Browser nach (data-erscheint-nach, data-verschwindet-nach, data-verzoegerung, …). Sie liegt in static/uebung/ und läuft
auch auf den Übungsseiten, die die App unter uebung/ ausliefert.

Aufruf (eigene venv, nicht im CI):
    python3 -m venv .venv && . .venv/bin/activate
    pip install robotframework==7.5.1 robotframework-browser && rfbrowser init
    python3 scripts/browser-gegenprobe/gegenprobe.py
"""

import json
import re
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

WURZEL = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(WURZEL / "static"))
import runner  # noqa: E402

# Alle Blöcke mit Web-Tests: „Web-Grundlagen“ und „Web-Tests: Warten und Abschluss“.
BLOECKE = [WURZEL / "lessons/robot" / b for b in ("web-grundlagen", "warten-und-abschluss", "web-tests-verstehen")]


def abschnitte(md):
    for teil in re.split(r"(?m)^## ", md)[1:]:
        kopf, _, rest = teil.partition("\n")
        attr = dict(re.findall(r"(\w+)=([^\s}]+)", kopf))
        bloecke = re.findall(r"(?ms)^```(\S+) ([\w-]+)(?: (\S+))?\n(.*?)\n```", rest)
        yield kopf.split("{")[0].strip(), attr, bloecke


def aufraeumen():
    # Jeder Lauf startet einen Playwright-Prozess, den die Library im selben Python nicht wieder beendet.
    subprocess.run(["pkill", "-f", "Browser/wrapper/index.js"], check=False)


def main():
    ordner = Path(tempfile.mkdtemp(prefix="gegenprobe-"))
    # Dieselbe Datei, die die App unter uebung/ ausliefert (F92).
    shutil.copy(WURZEL / "static/uebung/verhalten.js", ordner / "verhalten.js")
    lektionen = sorted(datei for block in BLOECKE for datei in block.glob("*.md"))
    for datei in lektionen:
        for _, _, bloecke in abschnitte(datei.read_text()):
            for _, rolle, name, inhalt in bloecke:
                if rolle == "beilage" and name.endswith(".html"):
                    (ordner / name).write_text(inhalt.replace("</body>", '<script src="verhalten.js"></script></body>'))

    def echt(code):
        code = code.replace("Library    Uebungsbrowser", "Library    Browser")
        return re.sub(r"(?<![\w/.-])([\w-]+\.html)\b", lambda m: f"file://{ordner}/{m.group(1)}", code)

    abweichungen = 0
    for datei in lektionen:
        for titel, attr, bloecke in abschnitte(datei.read_text()):
            if attr.get("sprache") != "robot":
                continue
            rollen, beilagen = {}, {}
            for _, rolle, name, inhalt in bloecke:
                if rolle == "beilage":
                    beilagen[name] = inhalt
                else:
                    rollen.setdefault(rolle, []).append(inhalt)
            im_editor = attr.get("datei", "tests.robot")
            dateien = json.dumps({n: echt(i) for n, i in beilagen.items() if not n.endswith(".html")})
            wo = f"{datei.stem} / {titel}"
            if attr.get("typ") == "vorhersage":
                e = json.loads(runner.fuehre_robot_aus(echt(rollen["code"][0]), None, True, None, dateien, im_editor))
                aufraeumen()
                print(f"Vorhersage {wo}: {e['ausgabe']!r}")
                continue
            check = rollen.get("check", [""])[0]
            befehl = rollen.get("befehl", [None])[0]
            befehl_loesung = rollen.get("befehl-loesung", [befehl])[0]
            faelle = [(r, c, True, befehl_loesung) for r in ("loesung", "richtig") for c in rollen.get(r, [])]
            faelle += [(r, c, False, befehl) for r in ("falsch", "start", "start-einstieg", "start-sicher") for c in rollen.get(r, [])]
            for rolle, code, soll, b in faelle:
                e = json.loads(runner.fuehre_robot_aus(echt(code), check, False, b, dateien, im_editor))
                aufraeumen()
                if (e["status"] == "bestanden") != soll:
                    abweichungen += 1
                    print(f"ABWEICHUNG {wo} [{rolle}]: {e['status']}: {e['meldung'][:300]}")
    print(f"Abweichungen: {abweichungen}")
    return 1 if abweichungen else 0


if __name__ == "__main__":
    sys.exit(main())
