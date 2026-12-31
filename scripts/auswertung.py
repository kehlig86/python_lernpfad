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
import re
import statistics
import sys
from collections import Counter
from datetime import datetime
from pathlib import Path

LEHRPLAN = Path(__file__).resolve().parent.parent / "lessons" / "lehrplan.json"

# Ziele aus dem Plan (Abnahmekriterien des Pilots)
EINSTUFUNG_ZIEL_MIN = 30
EINSTUFUNG_GRENZE_MIN = 40
# Eine Lektion gilt als zu lang, wenn sie im Mittel deutlich über ihrer geplanten Dauer (dauer_min) liegt (F134).
LEKTION_FAKTOR = 1.5

# Ab hier gilt ein Schritt als Hänger
HAENGER_SEK = 10 * 60
HAENGER_VERSUCHE = 4

# Unter dieser aktiven Zeit und ohne erledigten Schritt gilt eine Lektion als nur angesehen
ANGESEHEN_SEK = 60

ENDE_TEXT = {"uebernommen": "übernommen", "verworfen": "verworfen", "abgebrochen": "abgebrochen"}
STARTWEG_TEXT = {"einfuehrung": "Einführung", "lektion-1": "direkt mit Lektion 1", "einstufung": "Einstufung", "niveau": "Niveau selbst gewählt"}


def minuten(sek):
    return round(sek / 60)


def ortszeit(zeit):
    """ISO-Zeitstempel aus dem Export (UTC) → „JJJJ-MM-TT HH:MM“ in der Ortszeit dieses Rechners bzw. Browsers."""
    try:
        return datetime.fromisoformat((zeit or "").replace("Z", "+00:00")).astimezone().strftime("%Y-%m-%d %H:%M")
    except ValueError:
        return (zeit or "")[:16].replace("T", " ")


def zeitzone():
    """Abstand der Ortszeit zu UTC, z. B. „UTC+01:00“."""
    z = datetime.now().astimezone().strftime("%z")
    return f"UTC{z[:3]}:{z[3:]}" if z else "UTC"


def stand_kurz(version):
    """Commit wie in Git kurz: „9f578de78076…“ → „9f578de“. Anderes bleibt, wie es ist."""
    version = version or "unbekannt"
    return version[:7] if re.fullmatch(r"[0-9a-f]{8,40}", version) else version


def browser_kurz(ua):
    """User-Agent → „Chrome 150, macOS“. Unbekanntes bleibt, wie es ist."""
    ua = ua or ""
    for name, muster in (
        ("Edge", r"Edg(?:e|A|iOS)?/(\d+)"),
        ("Firefox", r"(?:Firefox|FxiOS)/(\d+)"),
        ("Chrome", r"(?:Chrome|CriOS)/(\d+)"),
        ("Safari", r"Version/(\d+)[\d.]* (?:Mobile/\S+ )?Safari/"),
    ):
        treffer = re.search(muster, ua)
        if treffer:
            browser = f"{name} {treffer.group(1)}"
            break
    else:
        return ua or "unbekannt"
    for system, muster in (
        ("iOS", r"iPhone|iPad"),
        ("Android", r"Android"),
        ("Windows", r"Windows"),
        ("macOS", r"Mac OS X|Macintosh"),
        ("Linux", r"Linux|X11"),
    ):
        if re.search(muster, ua):
            return f"{browser}, {system}"
    return browser


def lade_lehrplan(pfad=LEHRPLAN):
    return plan_aus(json.loads(Path(pfad).read_text(encoding="utf-8")))


def plan_aus(roh):
    """Lektionen aus lehrplan.json (Etappe → Block → Lektion): Titel, Block und neue Konzepte pro Lektions-ID,
    in Kursreihenfolge. Etappen sind nach ihrer Position nummeriert; "pflicht" sagt, ob sie zum Pflichtweg gehört.

    Die freiwillige Einführung steht vorn (Etappe 0); sie führt keine Konzepte ein und ist nie überspringbar.
    """
    plan = {}
    einfuehrung = roh.get("einfuehrung") or {"titel": "Einführung", "lektionen": []}
    for lektion in einfuehrung["lektionen"]:
        plan[lektion["id"]] = {
            "titel": f'{einfuehrung["titel"]}: {lektion["titel"]}',
            "dauer_min": lektion.get("dauer_min"),
            "block": "einfuehrung",
            "etappe": 0,
            "pflicht": False,
            "projekt": False,
            "abschluss": False,
            "fuehrt_ein": [],
        }
    for nummer, etappe in enumerate(roh["etappen"], 1):
        for block in etappe["bloecke"]:
            for lektion in block["lektionen"]:
                plan[lektion["id"]] = {
                    "titel": lektion["titel"],
                    "dauer_min": lektion.get("dauer_min"),
                    "block": block["id"],
                    "etappe": nummer,
                    "pflicht": etappe.get("art") == "Pflicht",
                    "projekt": lektion.get("art") == "projekt",
                    "abschluss": lektion.get("art") == "abschluss",
                    "fuehrt_ein": lektion["fuehrt_ein"],
                }
    return plan


def ueberspringbar(einstufung, plan):
    """Wie in der App: alle neuen Konzepte sitzen; ein Mini-Projekt, wenn jede reguläre Lektion seines Blocks es ist (allein im Block: die seiner Etappe);
    ein Etappen-Abschluss (F46), wenn das für jede reguläre Lektion seiner Etappe gilt (er prüft jeden ihrer Blöcke)."""
    def regulaer(info):
        return bool(info["fuehrt_ein"]) and all(einstufung.get(k) == "sicher" for k in info["fuehrt_ein"])

    ids = []
    for lid, info in plan.items():
        if info["abschluss"]:
            gruppe = [i for i in plan.values() if not i["projekt"] and not i["abschluss"] and i["etappe"] == info["etappe"]]
            ok = bool(gruppe) and all(regulaer(i) for i in gruppe)
        elif not info["projekt"]:
            ok = regulaer(info)
        else:
            lehrt = [i for i in plan.values() if not i["projekt"] and not i["abschluss"]]
            # Steht das Mini-Projekt allein in seinem Block, zählen die Lektionen seiner Etappe.
            block = [i for i in lehrt if i["block"] == info["block"]] or [i for i in lehrt if i["etappe"] == info["etappe"]]
            ok = bool(block) and all(regulaer(i) for i in block)
        if ok:
            ids.append(lid)
    return ids


def etappen(daten, plan, frei):
    """Stand pro Etappe wie in der App: abgeschlossen, dazu laut Einstufung überspringbar; erreicht, wenn alles eins davon ist."""
    fertig = {lid for lid, st in (daten.get("lektionen") or {}).items() if st.get("abgeschlossenAm")}
    stand = []
    for nummer in sorted({i["etappe"] for i in plan.values() if i["etappe"]}):
        ids = [lid for lid, i in plan.items() if i["etappe"] == nummer]
        f = sum(1 for lid in ids if lid in fertig)
        e = sum(1 for lid in ids if lid not in fertig and lid in frei)
        pflicht = any(plan[lid]["pflicht"] for lid in ids)
        stand.append({"nummer": nummer, "gesamt": len(ids), "fertig": f, "per_einstufung": e, "erreicht": f + e == len(ids), "pflicht": pflicht})
    return stand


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


def _plan_reihenfolge(lid, plan):
    reihenfolge = list(plan)
    return reihenfolge.index(lid) if lid in reihenfolge else len(reihenfolge)


def themenvergleich(daten, plan):
    """Erster gegen letzten Einstufungs-Durchgang pro Thema (Lektion), nur Aufgaben, die in beiden vorkamen.
    Ein Signal, kein Nachweis: Wer dieselben Aufgaben wiedersieht, erkennt sie auch wieder."""
    laeufe = [l for l in daten.get("einstufungsLaeufe") or [] if l.get("aufgaben")]
    if len(laeufe) < 2:
        return []
    erster, letzter = laeufe[0]["aufgaben"], laeufe[-1]["aufgaben"]
    themen = {}
    for schluessel in erster:
        if schluessel not in letzter:
            continue
        thema = themen.setdefault(schluessel.split("#", 1)[0], {"aufgaben": 0, "vorher": 0, "nachher": 0})
        thema["aufgaben"] += 1
        thema["vorher"] += erster[schluessel].get("antwort") == "richtig"
        thema["nachher"] += letzter[schluessel].get("antwort") == "richtig"
    return [
        {"id": lid, "titel": titel(lid, plan), **werte}
        for lid, werte in sorted(themen.items(), key=lambda kv: _plan_reihenfolge(kv[0], plan))
    ]


def praxisproben(daten, plan):
    """Abgeschlossene Mini-Projekte und Etappen-Abschlüsse und wie viel Hilfe es dafür gab. Ohne Tipps und Musterlösung gelöst
    ist der Nachweis, dass ein Block im Zusammenhang sitzt (Praxisprobe)."""
    proben = []
    for lid, stand in (daten.get("lektionen") or {}).items():
        info = plan.get(lid)
        if not info or not (info["projekt"] or info["abschluss"]) or not stand.get("abgeschlossenAm"):
            continue
        schritte = list((stand.get("schritte") or {}).values())
        loesung = any(s.get("mitLoesung") for s in schritte)
        tipps = sum(s.get("tippsGezeigt") or 0 for s in schritte)
        if loesung:
            hilfe = "mit Musterlösung"
        elif tipps:
            hilfe = f"mit {tipps} {'Tipp' if tipps == 1 else 'Tipps'}"
        else:
            hilfe = "ohne Hilfe"
        proben.append({"id": lid, "titel": titel(lid, plan), "hilfe": hilfe, "ohne_hilfe": not loesung and not tipps})
    return sorted(proben, key=lambda p: _plan_reihenfolge(p["id"], plan))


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
        erledigt = sum(1 for s in schritte.values() if s.get("erledigt"))
        if stand.get("abgeschlossenAm"):
            status = "abgeschlossen"
        elif erledigt or sek >= ANGESEHEN_SEK:
            status = "angefangen"
        else:
            status = "angesehen"
        lektionen.append({
            "id": lid,
            "titel": titel(lid, plan),
            "minuten": minuten(sek),
            "sek": sek,
            "erledigt": erledigt,
            "status": status,
            "niveau": stand.get("niveau"),
        })
        for slug, st in schritte.items():
            grund = haenger_grund(st)
            if grund:
                haenger.append({"lektion": lid, "schritt": slug, "grund": grund})

    protokoll = daten.get("protokoll") or []
    umgebung = daten.get("umgebung") or {}
    frei = ueberspringbar(daten.get("einstufung") or {}, plan)
    return {
        "name": name,
        "startweg": daten.get("startweg"),
        "niveau": daten.get("niveau"),
        "version": stand_kurz(umgebung.get("version")),
        "browser": browser_kurz(umgebung.get("browser")),
        "fenster": umgebung.get("fenster", "unbekannt"),
        "einstufung": laeufe,
        "eingestuft": bool(daten.get("eingestuftAm")),
        "ueberspringbar": frei,
        "etappen": etappen(daten, plan, frei),
        "lektionen": lektionen,
        "haenger": haenger,
        "themen": themenvergleich(daten, plan),
        "praxisproben": praxisproben(daten, plan),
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


def ort(e, plan):
    """Wo ein Fehlversuch passiert ist: Einstufung oder Titel der Lektion."""
    if e.get("einstufung") or str(e.get("schritt", "")).startswith("einstufung-"):
        return "Einstufung"
    return titel(e.get("lektion", "?"), plan)


def auswerten(dateien, plan):
    """dateien: Liste von (Name, Exportdaten). Ergebnis: pro Person und gesamt."""
    personen = [teilnehmer(name, daten, plan) for name, daten in dateien]

    dauer = [d for d in (einstufungs_minuten(t) for t in personen) if d is not None]
    # Dauer einer Lektion = aktive Zeit bis zum Abschluss. Angefangene zählen getrennt, nur angesehene gar nicht.
    pro_lektion = {}
    for t in personen:
        for l in t["lektionen"]:
            pro_lektion.setdefault(l["id"], []).append(l)
    lektionen, angesehen = [], []
    for lid in plan:
        liste = pro_lektion.get(lid, [])
        fertig = [l for l in liste if l["status"] == "abgeschlossen"]
        angefangen = [l for l in liste if l["status"] == "angefangen"]
        nur_angesehen = [l for l in liste if l["status"] == "angesehen"]
        if fertig or angefangen:
            mittel = round(statistics.mean(l["sek"] for l in fertig) / 60) if fertig else None
            geplant = plan[lid].get("dauer_min")
            lektionen.append({
                "id": lid,
                "titel": titel(lid, plan),
                "geplant": geplant,
                "abgeschlossen": len(fertig),
                "mittel": mittel,
                "max": max(l["minuten"] for l in fertig) if fertig else None,
                "angefangen": len(angefangen),
                "zu_lang": mittel is not None and geplant is not None and mittel > geplant * LEKTION_FAKTOR,
            })
        if nur_angesehen:
            angesehen.append((lid, len(nur_angesehen)))

    haenger = Counter((h["lektion"], h["schritt"]) for t in personen for h in t["haenger"])
    # Fehlversuche nach Schritt: Anzahl, betroffene Personen, Meldungen darunter
    fehlversuche = {}
    for t in personen:
        for e in t["fehlversuche"]:
            eintrag = fehlversuche.setdefault(
                (e.get("lektion", "?"), e.get("schritt", "?")),
                {"ort": ort(e, plan), "anzahl": 0, "personen": set(), "meldungen": Counter()},
            )
            eintrag["anzahl"] += 1
            eintrag["personen"].add(t["name"])
            eintrag["meldungen"][erste_zeile(e.get("meldung"))] += 1
    fehlversuche = sorted(fehlversuche.items(), key=lambda kv: (-kv[1]["anzahl"], -len(kv[1]["personen"])))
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
            "angesehen": angesehen,
            "haenger": haenger.most_common(10),
            "fehlversuche": fehlversuche[:10],
            "appfehler": appfehler.most_common(10),
            "praxisproben": sum(len(t["praxisproben"]) for t in personen),
            "praxisproben_ohne_hilfe": sum(sum(p["ohne_hilfe"] for p in t["praxisproben"]) for t in personen),
        },
    }


def _zelle(text):
    return str(text).replace("|", "\\|").replace("\n", " ")


def bericht(a, plan, mit_code=False, aggregiert=False):
    """aggregiert: nur Zahlen für alle zusammen, keine Namen und keine Abschnitte pro Person (für den Team-Start, G-017)."""
    g = a["gesamt"]
    z = [f"# Pilot-Auswertung ({g['anzahl']} {'Person' if g['anzahl'] == 1 else 'Personen'})", ""]
    z += [f"Uhrzeiten in Ortszeit ({zeitzone()}).", ""]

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
        if g["einstufung_zu_lang"] and not aggregiert:
            z.append(f"- Einstufung über {EINSTUFUNG_GRENZE_MIN} Min: {', '.join(g['einstufung_zu_lang'])}")
    erreicht = sum(1 for t in a["personen"] if t["etappen"] and t["etappen"][0]["erreicht"])
    z.append(f"- Etappe 1 erreicht: {erreicht} von {g['anzahl']}")
    pflicht = sum(1 for t in a["personen"] if t["etappen"] and all(e["erreicht"] for e in t["etappen"] if e["pflicht"]))
    z.append(f"- Pflichtweg (Etappe 1 und 2) erreicht: {pflicht} von {g['anzahl']}")
    if g["praxisproben"]:
        z.append(f"- Mini-Projekte abgeschlossen: {g['praxisproben']}, davon ohne Tipps und Musterlösung: {g['praxisproben_ohne_hilfe']}")
    z.append("")

    if g["lektionen"] or g["angesehen"]:
        z += ["### Aktive Zeit pro Lektion (Ziel: im Mittel nahe der geplanten Dauer)", ""]
    if g["lektionen"]:
        z += [
            "Mittel und längste: aktive Zeit bis zum Abschluss. Angefangen: mindestens ein Schritt erledigt "
            f"oder ab {ANGESEHEN_SEK // 60} Min aktiv, aber nicht abgeschlossen. "
            f"Zu lang: im Mittel mehr als das {str(LEKTION_FAKTOR).replace('.', ',')}-Fache der geplanten Dauer.",
            "",
            "| Lektion | Geplant | Abgeschlossen | Mittel | Längste | Angefangen | Ziel |",
            "| --- | --- | --- | --- | --- | --- | --- |",
        ]
        for l in g["lektionen"]:
            mittel = f"{l['mittel']} Min" if l["mittel"] is not None else "–"
            laengste = f"{l['max']} Min" if l["max"] is not None else "–"
            geplant = f"{l['geplant']} Min" if l["geplant"] is not None else "–"
            z.append(
                f"| {_zelle(l['titel'])} | {geplant} | {l['abgeschlossen']} | {mittel} | {laengste} | {l['angefangen']} | "
                f"{'zu lang' if l['zu_lang'] else ''} |"
            )
        z.append("")
    if g["angesehen"]:
        liste = ", ".join(f"{titel(lid, plan)} ({n})" for lid, n in g["angesehen"])
        z += [f"Nur angesehen (kein Schritt erledigt, unter {ANGESEHEN_SEK // 60} Min), zählt nicht mit: {liste}", ""]

    if g["haenger"]:
        z += ["### Schritte mit Hängern", "", f"Hänger: ab {HAENGER_SEK // 60} Min, ab {HAENGER_VERSUCHE} Versuchen oder mit Musterlösung.", ""]
        for (lid, slug), n in g["haenger"]:
            z.append(f"- {titel(lid, plan)} / `{slug}`: {n} {'Person' if n == 1 else 'Personen'}")
        z.append("")

    if g["fehlversuche"]:
        z += ["### Häufigste Fehlversuche", ""]
        for (_, slug), f in g["fehlversuche"]:
            n = len(f["personen"])
            z.append(f"- {f['anzahl']}x {f['ort']} / `{slug}`, {n} {'Person' if n == 1 else 'Personen'}")
            for meldung, m in f["meldungen"].most_common(5):
                z.append(f"  - {m}x {meldung}")
            if len(f["meldungen"]) > 5:
                z.append(f"  - und {len(f['meldungen']) - 5} weitere Meldungen")
        z.append("")

    if g["appfehler"]:
        z += ["### App-Fehler", ""]
        for meldung, n in g["appfehler"]:
            z.append(f"- {n}x {meldung}")
        z.append("")

    for t in [] if aggregiert else a["personen"]:
        z += [f"## {t['name']}", ""]
        z.append(f"- Startweg: {STARTWEG_TEXT.get(t['startweg'], 'unbekannt')}; Standard-Niveau: {t['niveau'] or 'nicht gewählt'}")
        z.append(f"- Umgebung: Stand {t['version']}, Fenster {t['fenster']}, {t['browser']}")
        if t["einstufung"]:
            for i, l in enumerate(t["einstufung"], 1):
                z.append(
                    f"- Einstufung {i}: {ENDE_TEXT.get(l['ende'], l['ende'])}, {l['minuten']} Min, {l['aufgaben']} Aufgaben "
                    f"({l['richtig']} richtig, {l['falsch']} falsch, {l['offen']} offen)"
                )
        if t["themen"]:
            z += ["", "Einstufung, erster gegen letzter Durchgang (gleiche Aufgaben; ein Signal, weil es auch Wiedererkennen misst):", "",
                  "| Thema | Aufgaben | richtig vorher | richtig nachher |", "| --- | --- | --- | --- |"]
            for th in t["themen"]:
                z.append(f"| {_zelle(th['titel'])} | {th['aufgaben']} | {th['vorher']} | {th['nachher']} |")
            z.append("")
        if t["etappen"]:
            z.append("- Etappen: " + "; ".join(
                f"{e['nummer']}: {e['fertig']} von {e['gesamt']}"
                + (f" (+{e['per_einstufung']} laut Einstufung)" if e["per_einstufung"] else "")
                + (", erreicht" if e["erreicht"] else "")
                for e in t["etappen"]
            ))
        if t["praxisproben"]:
            z.append("- Mini-Projekte: " + "; ".join(f"{p['titel']}: {p['hilfe']}" for p in t["praxisproben"]))
        if t["eingestuft"]:
            namen = [titel(lid, plan) for lid in t["ueberspringbar"]]
            z.append(f"- Überspringbar laut Einstufung: {', '.join(namen) if namen else 'nichts'}")
        bearbeitet = [l for l in t["lektionen"] if l["status"] != "angesehen"]
        nur_angesehen = [l["titel"] for l in t["lektionen"] if l["status"] == "angesehen"]
        if bearbeitet:
            z += ["", "| Lektion | Aktive Zeit | Schritte erledigt | Stand |", "| --- | --- | --- | --- |"]
            for l in bearbeitet:
                z.append(f"| {_zelle(l['titel'])} | {l['minuten']} Min | {l['erledigt']} | {l['status']} |")
        if nur_angesehen:
            z += ["", f"Nur angesehen: {', '.join(nur_angesehen)}"]
        if t["haenger"]:
            z += ["", "Hänger:"]
            for h in t["haenger"]:
                z.append(f"- {titel(h['lektion'], plan)} / `{h['schritt']}`: {h['grund']}")
        if t["fehlversuche"]:
            z += ["", f"Fehlversuche ({len(t['fehlversuche'])}):"]
            for e in t["fehlversuche"]:
                z.append(f"- {ortszeit(e.get('zeit'))} {ort(e, plan)} / `{e.get('schritt', '?')}` ({e.get('status', '?')}): {erste_zeile(e.get('meldung'))}")
                if mit_code and e.get("code"):
                    z += ["", "  ```python", *[f"  {c}" for c in e["code"].splitlines()], "  ```", ""]
        if t["appfehler"]:
            z += ["", "App-Fehler:"]
            for e in t["appfehler"]:
                z.append(f"- {ortszeit(e.get('zeit'))} {e.get('art')}: {erste_zeile(e.get('meldung'))}")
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
    if daten.get("version") in (1, 2):
        return None, "Export aus der Zeit vor dem neuen Lehrplan (Dezember 2026), passt nicht zu den Lektionen"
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
    parser.add_argument("--aggregiert", action="store_true", help="nur Zahlen für alle zusammen, ohne Namen und Abschnitte pro Person")
    args = parser.parse_args(argv)
    dateien = lade_dateien(args.pfade)
    if not dateien:
        print("Keine Exportdatei gefunden.", file=sys.stderr)
        return 1
    plan = lade_lehrplan(args.lehrplan)
    sys.stdout.write(bericht(auswerten(dateien, plan), plan, mit_code=args.code and not args.aggregiert, aggregiert=args.aggregiert))
    return 0


if __name__ == "__main__":
    sys.exit(main())
