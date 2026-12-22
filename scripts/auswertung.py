#!/usr/bin/env python3
"""Pilot-Auswertung: liest Exportdateien des Python-Lernpfads und fasst sie als Markdown zusammen.

Aufruf:
  python3 scripts/auswertung.py anna.json ben.json      einzelne Dateien
  python3 scripts/auswertung.py pilot-daten/                              alle .json in einem Ordner
  python3 scripts/auswertung.py pilot-daten/ --code                       Fehlversuche mit Code
  python3 scripts/auswertung.py pilot-daten/ > pilot-daten/bericht.md     Bericht in eine Datei

Der Dateiname (ohne .json) steht im Bericht als Name. Exportdateien vorher nach der Person benennen.
pilot-daten/ steht in .gitignore: Exportdateien und Bericht gehören nie ins Repo.
Nur Standardbibliothek, Python 3.10 oder neuer.

Dasselbe Skript läuft auf der Auswertungsseite (auswertung.html) in Pyodide: auswertung_fuer_seite().
"""
import argparse
import json
import statistics
import sys
from collections import Counter
from pathlib import Path

LEHRPLAN = Path(__file__).resolve().parent.parent / "lessons" / "lehrplan.json"

# Ziele aus dem Plan (Abnahmekriterien des Pilots)
EINSTUFUNG_ZIEL_MIN = 30
EINSTUFUNG_GRENZE_MIN = 40
LEKTION_GRENZE_MIN = 30

# Ab hier gilt ein Schritt als Hänger
HAENGER_SEK = 10 * 60
HAENGER_VERSUCHE = 4

ENDE_TEXT = {"uebernommen": "übernommen", "verworfen": "verworfen", "abgebrochen": "abgebrochen"}
STARTWEG_TEXT = {"lektion-1": "direkt mit Lektion 1", "einstufung": "Einstufung", "niveau": "Niveau selbst gewählt"}


def minuten(sek):
    return round(sek / 60)


def lade_lehrplan(pfad=LEHRPLAN):
    return plan_aus(json.loads(Path(pfad).read_text(encoding="utf-8")))


def plan_aus(roh):
    """Lektionen aus lehrplan.json: Titel, Block und neue Konzepte pro Lektions-ID, in Kursreihenfolge."""
    plan = {}
    for block in roh["bloecke"]:
        for lektion in block["lektionen"]:
            plan[lektion["id"]] = {
                "titel": lektion["titel"],
                "stufe": block["stufe"],
                "block": block["block"],
                "projekt": lektion.get("art") == "projekt",
                "fuehrt_ein": lektion["fuehrt_ein"],
            }
    return plan


def ueberspringbar(einstufung, plan):
    """Wie in der App: alle neuen Konzepte sitzen; ein Mini-Projekt, wenn jede reguläre Lektion seines Blocks es ist."""
    def regulaer(info):
        return bool(info["fuehrt_ein"]) and all(einstufung.get(k) == "sicher" for k in info["fuehrt_ein"])

    ids = []
    for lid, info in plan.items():
        if not info["projekt"]:
            ok = regulaer(info)
        else:
            block = [i for i in plan.values() if not i["projekt"] and (i["stufe"], i["block"]) == (info["stufe"], info["block"])]
            ok = bool(block) and all(regulaer(i) for i in block)
        if ok:
            ids.append(lid)
    return ids


def titel(lid, plan):
    return plan.get(lid, {}).get("titel", lid)


def haenger_grund(st):
    teile = []
    if st.get("aktivSek", 0) >= HAENGER_SEK:
        teile.append(f"{minuten(st['aktivSek'])} Min")
    if st.get("versuche", 0) >= HAENGER_VERSUCHE:
        teile.append(f"{st['versuche']} Versuche")
    if st.get("mitLoesung"):
        teile.append("mit Musterlösung")
    return ", ".join(teile)


def teilnehmer(name, daten, plan):
    """Kennzahlen einer Exportdatei."""
    reihenfolge = {lid: i for i, lid in enumerate(plan)}
    laeufe = []
    for lauf in daten.get("einstufungsLaeufe") or []:
        antworten = Counter(a.get("antwort", "offen") for a in lauf.get("aufgaben", {}).values())
        laeufe.append({
            "begonnen": lauf.get("begonnenAm", ""),
            "ende": lauf.get("ende", ""),
            "minuten": minuten(lauf.get("aktivSek", 0)),
            "aufgaben": len(lauf.get("aufgaben", {})),
            "richtig": antworten["richtig"],
            "falsch": antworten["falsch"],
            "offen": antworten["offen"],
        })

    lektionen, haenger = [], []
    for lid in sorted(daten.get("lektionen", {}), key=lambda i: reihenfolge.get(i, len(reihenfolge))):
        stand = daten["lektionen"][lid]
        schritte = stand.get("schritte", {})
        sek = sum(s.get("aktivSek", 0) for s in schritte.values())
        lektionen.append({
            "id": lid,
            "titel": titel(lid, plan),
            "minuten": minuten(sek),
            "sek": sek,
            "erledigt": sum(1 for s in schritte.values() if s.get("erledigt")),
            "abgeschlossen": bool(stand.get("abgeschlossenAm")),
            "niveau": stand.get("niveau"),
        })
        for slug, st in schritte.items():
            grund = haenger_grund(st)
            if grund:
                haenger.append({"lektion": lid, "schritt": slug, "grund": grund})

    protokoll = daten.get("protokoll") or []
    umgebung = daten.get("umgebung") or {}
    return {
        "name": name,
        "startweg": daten.get("startweg"),
        "niveau": daten.get("niveau"),
        "version": umgebung.get("version", "unbekannt"),
        "browser": umgebung.get("browser", "unbekannt"),
        "fenster": umgebung.get("fenster", "unbekannt"),
        "einstufung": laeufe,
        "eingestuft": bool(daten.get("eingestuftAm")),
        "ueberspringbar": ueberspringbar(daten.get("einstufung") or {}, plan),
        "lektionen": lektionen,
        "haenger": haenger,
        "fehlversuche": [e for e in protokoll if e.get("art") == "fehlversuch"],
        "appfehler": [e for e in protokoll if e.get("art") in ("app", "python-laden")],
    }


def einstufungs_minuten(t):
    """Dauer der Einstufung einer Person: der letzte übernommene Durchgang, sonst der letzte überhaupt."""
    if not t["einstufung"]:
        return None
    fertig = [l for l in t["einstufung"] if l["ende"] == "uebernommen"]
    return (fertig or t["einstufung"])[-1]["minuten"]


def erste_zeile(text):
    return (text or "").strip().splitlines()[0] if (text or "").strip() else ""


def auswerten(dateien, plan):
    """dateien: Liste von (Name, Exportdaten). Ergebnis: pro Person und gesamt."""
    personen = [teilnehmer(name, daten, plan) for name, daten in dateien]

    dauer = [d for d in (einstufungs_minuten(t) for t in personen) if d is not None]
    pro_lektion = {}
    for t in personen:
        for l in t["lektionen"]:
            if l["sek"] > 0:
                pro_lektion.setdefault(l["id"], []).append(l)
    lektionen = []
    for lid in plan:
        if lid not in pro_lektion:
            continue
        liste = pro_lektion[lid]
        mittel = round(statistics.mean(l["sek"] for l in liste) / 60)
        lektionen.append({
            "id": lid,
            "titel": titel(lid, plan),
            "personen": len(liste),
            "mittel": mittel,
            "max": max(l["minuten"] for l in liste),
            "abgeschlossen": sum(1 for l in liste if l["abgeschlossen"]),
            "zu_lang": mittel > LEKTION_GRENZE_MIN,
        })

    haenger = Counter((h["lektion"], h["schritt"]) for t in personen for h in t["haenger"])
    fehlversuche = Counter(
        (e.get("lektion", "?"), e.get("schritt", "?"), erste_zeile(e.get("meldung")))
        for t in personen for e in t["fehlversuche"]
    )
    appfehler = Counter(erste_zeile(e.get("meldung")) for t in personen for e in t["appfehler"])
    return {
        "personen": personen,
        "gesamt": {
            "anzahl": len(personen),
            "startwege": Counter(t["startweg"] or "unbekannt" for t in personen),
            "einstufung_median": statistics.median(dauer) if dauer else None,
            "einstufung_max": max(dauer) if dauer else None,
            "einstufung_zu_lang": [t["name"] for t in personen if (einstufungs_minuten(t) or 0) > EINSTUFUNG_GRENZE_MIN],
            "lektionen": lektionen,
            "haenger": haenger.most_common(10),
            "fehlversuche": fehlversuche.most_common(10),
            "appfehler": appfehler.most_common(10),
        },
    }


def _zelle(text):
    return str(text).replace("|", "\\|").replace("\n", " ")


def bericht(a, plan, mit_code=False):
    g = a["gesamt"]
    z = [f"# Pilot-Auswertung ({g['anzahl']} {'Person' if g['anzahl'] == 1 else 'Personen'})", ""]

    z += ["## Gesamt", ""]
    wege = ", ".join(f"{STARTWEG_TEXT.get(w, w)}: {n}" for w, n in sorted(g["startwege"].items()))
    z.append(f"- Startweg: {wege}")
    if g["einstufung_median"] is None:
        z.append("- Einstufung: von niemandem gemacht")
    else:
        bewertung = "zu lang" if g["einstufung_median"] > EINSTUFUNG_GRENZE_MIN else "im Rahmen"
        z.append(
            f"- Einstufung: Median {g['einstufung_median']:g} Min, längste {g['einstufung_max']} Min "
            f"(Ziel um {EINSTUFUNG_ZIEL_MIN}, bis {EINSTUFUNG_GRENZE_MIN} in Ordnung): {bewertung}"
        )
        if g["einstufung_zu_lang"]:
            z.append(f"- Einstufung über {EINSTUFUNG_GRENZE_MIN} Min: {', '.join(g['einstufung_zu_lang'])}")
    z.append("")

    if g["lektionen"]:
        z += [f"### Aktive Zeit pro Lektion (Ziel im Mittel höchstens {LEKTION_GRENZE_MIN} Min)", ""]
        z += ["| Lektion | Personen | Mittel | Längste | Abgeschlossen | Ziel |", "| --- | --- | --- | --- | --- | --- |"]
        for l in g["lektionen"]:
            z.append(
                f"| {_zelle(l['titel'])} | {l['personen']} | {l['mittel']} Min | {l['max']} Min | {l['abgeschlossen']} | "
                f"{'zu lang' if l['zu_lang'] else ''} |"
            )
        z.append("")

    if g["haenger"]:
        z += ["### Schritte mit Hängern", "", f"Hänger: ab {HAENGER_SEK // 60} Min, ab {HAENGER_VERSUCHE} Versuchen oder mit Musterlösung.", ""]
        for (lid, slug), n in g["haenger"]:
            z.append(f"- {titel(lid, plan)} / `{slug}`: {n} {'Person' if n == 1 else 'Personen'}")
        z.append("")

    if g["fehlversuche"]:
        z += ["### Häufigste Fehlversuche", ""]
        for (lid, slug, meldung), n in g["fehlversuche"]:
            wo = "Einstufung" if slug.startswith("einstufung-") else titel(lid, plan)
            z.append(f"- {n}x {wo} / `{slug}`: {meldung}")
        z.append("")

    if g["appfehler"]:
        z += ["### App-Fehler", ""]
        for meldung, n in g["appfehler"]:
            z.append(f"- {n}x {meldung}")
        z.append("")

    for t in a["personen"]:
        z += [f"## {t['name']}", ""]
        z.append(f"- Startweg: {STARTWEG_TEXT.get(t['startweg'], 'unbekannt')}; allgemeines Niveau: {t['niveau'] or 'nicht gewählt'}")
        z.append(f"- Umgebung: Stand {t['version']}, Fenster {t['fenster']}, {t['browser']}")
        if t["einstufung"]:
            for i, l in enumerate(t["einstufung"], 1):
                z.append(
                    f"- Einstufung {i}: {ENDE_TEXT.get(l['ende'], l['ende'])}, {l['minuten']} Min, {l['aufgaben']} Aufgaben "
                    f"({l['richtig']} richtig, {l['falsch']} falsch, {l['offen']} offen)"
                )
        if t["eingestuft"]:
            namen = [titel(lid, plan) for lid in t["ueberspringbar"]]
            z.append(f"- Überspringbar laut Einstufung: {', '.join(namen) if namen else 'nichts'}")
        if t["lektionen"]:
            z += ["", "| Lektion | Aktive Zeit | Schritte erledigt | Abgeschlossen |", "| --- | --- | --- | --- |"]
            for l in t["lektionen"]:
                z.append(f"| {_zelle(l['titel'])} | {l['minuten']} Min | {l['erledigt']} | {'ja' if l['abgeschlossen'] else 'nein'} |")
        if t["haenger"]:
            z += ["", "Hänger:"]
            for h in t["haenger"]:
                z.append(f"- {titel(h['lektion'], plan)} / `{h['schritt']}`: {h['grund']}")
        if t["fehlversuche"]:
            z += ["", f"Fehlversuche ({len(t['fehlversuche'])}):"]
            for e in t["fehlversuche"]:
                wo = "Einstufung" if e.get("einstufung") else titel(e.get("lektion", "?"), plan)
                z.append(f"- {e.get('zeit', '')[:16].replace('T', ' ')} {wo} / `{e.get('schritt', '?')}` ({e.get('status', '?')}): {erste_zeile(e.get('meldung'))}")
                if mit_code and e.get("code"):
                    z += ["", "  ```python", *[f"  {c}" for c in e["code"].splitlines()], "  ```", ""]
        if t["appfehler"]:
            z += ["", "App-Fehler:"]
            for e in t["appfehler"]:
                z.append(f"- {e.get('zeit', '')[:16].replace('T', ' ')} {e.get('art')}: {erste_zeile(e.get('meldung'))}")
        z.append("")
    return "\n".join(z).rstrip() + "\n"


def lies_export(text):
    """Text einer Exportdatei → (Daten, None), oder (None, Grund), wenn es keine ist."""
    try:
        daten = json.loads(text)
    except ValueError:
        return None, "kein gültiges JSON"
    if not isinstance(daten, dict) or not isinstance(daten.get("lektionen"), dict):
        return None, "keine Exportdatei des Python-Lernpfads"
    return daten, None


def lade_dateien(pfade):
    """Exportdateien lesen; Ordner liefern alle .json darin. Unlesbares wird gemeldet und übersprungen."""
    dateien = []
    for pfad in map(Path, pfade):
        for datei in sorted(pfad.glob("*.json")) if pfad.is_dir() else [pfad]:
            try:
                daten, grund = lies_export(datei.read_text(encoding="utf-8"))
            except (OSError, UnicodeDecodeError) as fehler:
                daten, grund = None, str(fehler)
            if grund:
                print(f"Übersprungen: {datei} ({grund})", file=sys.stderr)
                continue
            dateien.append((datei.stem, daten))
    return dateien


def auswertung_fuer_seite(eingabe):
    """Für die Auswertungsseite im Browser: JSON rein, JSON raus, ohne Dateizugriff.

    eingabe: {"lehrplan": Inhalt von lehrplan.json, "dateien": [{"name": Name im Bericht, "text": Dateiinhalt}],
              "code": Fehlversuche mit Code}
    Ergebnis: {"bericht": Markdown, oder None ohne brauchbare Datei, "uebersprungen": [{"name", "grund"}]}
    """
    e = json.loads(eingabe)
    dateien, uebersprungen = [], []
    for datei in e["dateien"]:
        daten, grund = lies_export(datei["text"])
        if grund:
            uebersprungen.append({"name": datei["name"], "grund": grund})
        else:
            dateien.append((datei["name"], daten))
    plan = plan_aus(e["lehrplan"])
    text = bericht(auswerten(dateien, plan), plan, mit_code=bool(e.get("code"))) if dateien else None
    return json.dumps({"bericht": text, "uebersprungen": uebersprungen}, ensure_ascii=False)


def main(argv=None):
    parser = argparse.ArgumentParser(description="Exportdateien des Python-Lernpfads auswerten (Ausgabe: Markdown).")
    parser.add_argument("pfade", nargs="+", help="Exportdateien oder Ordner mit Exportdateien")
    parser.add_argument("--code", action="store_true", help="Fehlversuche mit Code ausgeben")
    parser.add_argument("--lehrplan", default=LEHRPLAN, help="Pfad zu lessons/lehrplan.json")
    args = parser.parse_args(argv)
    dateien = lade_dateien(args.pfade)
    if not dateien:
        print("Keine Exportdatei gefunden.", file=sys.stderr)
        return 1
    plan = lade_lehrplan(args.lehrplan)
    sys.stdout.write(bericht(auswerten(dateien, plan), plan, mit_code=args.code))
    return 0


if __name__ == "__main__":
    sys.exit(main())
