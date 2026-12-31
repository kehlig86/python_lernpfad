// Prüft Lehrplan und Lektionen gegen die echte Python-Runtime (Pyodide unter Node,
// derselbe runner.py wie im Browser). Läuft in der Pipeline vor dem Deploy.
//
//   Lehrplan:  jedes Konzept wird genau einmal eingeführt
//   Lektion:   der gezeigte Code nutzt nur Konzepte früherer Lektionen plus die eigenen (per AST geprüft, mit
//              Positivliste für eingebaute Funktionen und Importe, G-009; keine Comprehensions, G-005;
//              „früher“ berechnet der Lehrplan, es gibt keine braucht-Listen mehr, G-010)
//   Aufgaben:  Musterlösung besteht, jede Startcode-Variante und jede hinterlegte
//              falsche Lösung besteht NICHT, Merksatz vorhanden
//   Vorhersage: Code läuft fehlerfrei, Denkfehler weichen von der echten Ausgabe ab
//   Selektor:  Musterlösung und richtig-Varianten treffen genau die markierten Elemente (jsdom), falsch und Start nicht
//   Kursregeln: Lernziele, Robot-Schritt am Ende, Einstieg ergänzt Werte, ab Basis selbst schreiben,
//               das Gerüst nimmt von Einstieg über Basis zu Sicher ab,
//               je höher das Niveau, desto weniger Lesen und mehr Schreiben, Wiederholungskarten,
//               1–2 Einstufungsaufgaben, die die neuen Konzepte der Lektion prüfen
//   Einführung: steht im Lehrplan unter "einfuehrung", führt nichts ein, zeigt nur Konzepte von Lektion 1,
//               kein Niveau, keine Einstufung, mindestens eine Aufgabe, Robot-Schritt am Ende, Karten
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { JSDOM } from 'jsdom';
import { loadPyodide } from 'pyodide';
import { beforeAll, describe, expect, it } from 'vitest';
import {
  alleStarts,
  istAufgabe,
  laufDateien,
  type Schritt,
  ANTWORT_TYPEN,
  NIVEAUS,
  parseLektion,
  sichtbareSchritte,
  startFuer,
  vergleicheVorhersage,
  type Lektion,
  type Niveau,
} from '../../src/lib/lektion';

// Schritte zum Lesen und Verstehen (für die Kursregel zum Verhältnis von Lesen und Schreiben).
const LESE_TYPEN: readonly Schritt['typ'][] = ['info', 'vorhersage', 'robot', 'frage'];
import { lehrplan as plan, LETZTE_PFLICHT, planBlock } from '../../src/lib/lehrplan';
import { pruefeSelektor, zieleEntfernen } from '../../src/lib/selektor';

interface Ergebnis {
  status: string;
  ausgabe: string;
  meldung: string;
  traceback: string;
  zeile: number | null;
  log?: { name: string; status: string }[] | null;
}
const WURZEL = join(__dirname, '../..');
/** Der Lehrplan, wie ihn die App liest: Blöcke flach in Lernreihenfolge, mit Etappe und Fach. */
const lehrplan = plan;
const rohPlan = JSON.parse(readFileSync(join(WURZEL, 'lessons/lehrplan.json'), 'utf8')) as Record<string, unknown>;
const planLektionen = lehrplan.bloecke.flatMap((b) => b.lektionen);
const einfuehrungsPlan = lehrplan.einfuehrung.lektionen;
/** Die Einführung zeigt vorab, was Lektion 1 einführt (print, Text, Kommentare), und nicht mehr. */
const VORSCHAU = new Set(planLektionen[0].fuehrt_ein);

function markdownDateien(ordner: string): string[] {
  return readdirSync(ordner, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? markdownDateien(join(ordner, e.name)) : e.name.endsWith('.md') && !e.name.endsWith('.quelle.md') ? [join(ordner, e.name)] : [],
  );
}

const lektionen = markdownDateien(join(WURZEL, 'lessons')).map((pfad) =>
  parseLektion(readFileSync(pfad, 'utf8'), relative(WURZEL, pfad)),
);

/** Konzepte, die vor dieser Lektion im Lehrplan eingeführt werden. */
function bekanntVor(id: string): Set<string> {
  const index = planLektionen.findIndex((l) => l.id === id);
  return new Set(planLektionen.slice(0, Math.max(index, 0)).flatMap((l) => l.fuehrt_ein));
}

/** Aller Python-Code, den Lernende in einer Lektion (und ihren Einstufungsaufgaben) sehen. */
function gezeigterCode(lektion: Lektion): { wo: string; code: string }[] {
  return [...lektion.schritte, ...lektion.einstufung].flatMap((s) => {
    const beispiele = [...`${s.text}\n${s.hintergrund ?? ''}`.matchAll(/```python\n([\s\S]*?)\n```/g)].map((m) => m[1]);
    // Robot-Code prüfen die Robot-Läufe; die Konzept-Analyse gilt für Python: Beispiele, Python-Beilagen
    // (Variablendateien, Libraries) und eine .py-Datei im Editor (F150).
    if (s.sprache === 'robot') {
      const pyBeilagen = s.beilagen.filter((b) => b.name.endsWith('.py')).map((b) => ({ wo: `${s.titel} (Beilage ${b.name})`, code: b.inhalt }));
      const pyEditor = s.datei.endsWith('.py')
        ? [...alleStarts(s), ...(s.loesung ? [s.loesung] : []), ...s.richtig].map((code) => ({ wo: `${s.titel} (${s.datei})`, code }))
        : [];
      return [...beispiele.map((code) => ({ wo: `${s.titel} (Beispiel)`, code })), ...pyBeilagen, ...pyEditor];
    }
    const teile = [
      ...beispiele.map((code) => ({ wo: 'Beispiel', code })),
      ...(s.code ? [{ wo: 'code', code: s.code }] : []),
      ...(istAufgabe(s.typ) ? alleStarts(s).map((code) => ({ wo: 'start', code })) : []),
      ...(s.loesung ? [{ wo: 'loesung', code: s.loesung }] : []),
      // Nicht gezeigt, aber so schreiben Lernende mit dem Wissen bis hierher: gleiche Konzept-Grenzen.
      ...s.richtig.map((code) => ({ wo: 'richtig', code })),
    ];
    return teile.map((t) => ({ wo: `${s.titel} (${t.wo})`, code: t.code }));
  }).concat(lektion.karten.filter((k) => k.sprache === 'python').map(({ code }, i) => ({ wo: `Wiederholungskarte ${i + 1}`, code })));
}

/** Zeilen der Referenz, die in der Kopie fehlen oder geändert sind (über die längste gemeinsame Teilfolge). */
function fehlendeZeilen(referenz: string[], kopie: string[]): { fehlend: number[]; gemeinsam: number } {
  const n = referenz.length;
  const m = kopie.length;
  const t = Array.from({ length: n + 1 }, () => new Array<number>(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--) {
    for (let j = m - 1; j >= 0; j--) t[i][j] = referenz[i] === kopie[j] ? t[i + 1][j + 1] + 1 : Math.max(t[i + 1][j], t[i][j + 1]);
  }
  const fehlend: number[] = [];
  let i = 0;
  let j = 0;
  while (i < n && j < m) {
    if (referenz[i] === kopie[j]) {
      i++;
      j++;
    } else if (t[i + 1][j] >= t[i][j + 1]) fehlend.push(i++);
    else j++;
  }
  while (i < n) fehlend.push(i++);
  return { fehlend, gemeinsam: t[0][0] };
}

function zaehle(lektion: Lektion, niveau: Niveau) {
  const schritte = sichtbareSchritte(lektion, niveau);
  return {
    lesen: schritte.filter((s) => LESE_TYPEN.includes(s.typ)).length,
    schreiben: schritte.filter((s) => s.typ === 'schreiben').length,
    schritte,
  };
}

let fuehreAus: (code: string, check: string | null) => string;
let fuehreRobotAus: (
  code: string,
  check: string | null,
  nurAusgabe: boolean,
  befehl?: string | null,
  dateien?: string | null,
  datei?: string,
) => string;
let konzepteVon: (code: string) => string[];
let robotModellFehler: (code: string) => string[];
let robotKonzepteVon: (code: string) => string[];
let alleKonzeptNamen: string[];
const lauf = (code: string, check?: string): Ergebnis => JSON.parse(fuehreAus(code, check ?? null));
const laufRobot = (code: string, check?: string): Ergebnis => JSON.parse(fuehreRobotAus(code, check ?? null, false));
/** Robot wie in Vorhersage und Karte: Ausgabe ist nur, was Log To Console schreibt. */
const laufRobotAusgabe = (code: string, dateien?: Record<string, string>): Ergebnis =>
  JSON.parse(fuehreRobotAus(code, null, true, null, dateien ? JSON.stringify(dateien) : null));
/** Robot-Aufgaben laufen mit echtem Robot Framework, wie im Browser. */
const laufFuer = (schritt: Schritt, befehl = schritt.befehl) => {
  if (schritt.sprache !== 'robot') return lauf;
  const { dateien, datei } = laufDateien(schritt);
  return (code: string, check?: string): Ergebnis =>
    JSON.parse(fuehreRobotAus(code, check ?? null, false, befehl ?? null, dateien ? JSON.stringify(dateien) : null, datei));
};
const ROBOT_WHEEL = 'robotframework-7.5.1-py3-none-any.whl';

beforeAll(async () => {
  const pyodide = await loadPyodide();
  pyodide.FS.writeFile('runner.py', readFileSync(join(WURZEL, 'static/runner.py'), 'utf8'));
  pyodide.FS.writeFile('konzepte.py', readFileSync(join(WURZEL, 'tests/kurs/konzepte.py'), 'utf8'));
  fuehreAus = pyodide.pyimport('runner').fuehre_aus;
  pyodide.FS.writeFile('/tmp/robotframework.whl', readFileSync(join(WURZEL, 'static/robot', ROBOT_WHEEL)));
  pyodide.FS.writeFile('/tmp/Uebungsbrowser.py', readFileSync(join(WURZEL, 'static/robot/Uebungsbrowser.py'), 'utf8'));
  pyodide.pyimport('runner').installiere_robot('/tmp/robotframework.whl', '/tmp/Uebungsbrowser.py');
  fuehreRobotAus = pyodide.pyimport('runner').fuehre_robot_aus;
  // Robot-Code nur einlesen, nicht ausführen: für Skizzen im Fließtext (F49).
  pyodide.runPython(`
import json
from robot.api import get_model
from robot.parsing.model.visitor import ModelVisitor

def robot_modellfehler(text):
    fehler = []
    class Sammler(ModelVisitor):
        def generic_visit(self, node):
            fehler.extend(getattr(node, 'errors', ()) or ())
            super().generic_visit(node)
    Sammler().visit(get_model(text, data_only=False))
    return json.dumps(fehler)

# Robot-Konzepte eines Codestücks (G-011), Namen wie im Lehrplan (rf-…). Nur, was sich an der Syntax erkennen lässt.
ROBOT_KNOTEN = {
    'For': 'rf-kontrollfluss', 'If': 'rf-kontrollfluss', 'Try': 'rf-kontrollfluss', 'While': 'rf-kontrollfluss',
    'Var': 'rf-gueltigkeit', 'KeywordSection': 'rf-keywords', 'Arguments': 'rf-argumente', 'ReturnStatement': 'rf-argumente',
    'Return': 'rf-argumente', 'ResourceImport': 'rf-resources', 'VariablesImport': 'rf-umgebungen', 'VariableSection': 'rf-variablen',
    'Setup': 'rf-setup', 'Teardown': 'rf-setup', 'SuiteSetup': 'rf-setup', 'SuiteTeardown': 'rf-setup', 'TestSetup': 'rf-setup',
    'TestTeardown': 'rf-setup', 'Tags': 'rf-tags', 'TestTags': 'rf-tags', 'DefaultTags': 'rf-tags', 'ForceTags': 'rf-tags',
    'Template': 'rf-daten', 'TestTemplate': 'rf-daten',
}

def robot_konzepte(text):
    gefunden = set()
    class Sammler(ModelVisitor):
        def generic_visit(self, node):
            art = ROBOT_KNOTEN.get(type(node).__name__)
            if art:
                gefunden.add(art)
            if type(node).__name__ == 'LibraryImport' and node.name in ('Browser', 'Uebungsbrowser'):
                gefunden.add('rf-browser')
            super().generic_visit(node)
    try:
        Sammler().visit(get_model(text, data_only=False))
    except Exception:
        return json.dumps([])
    return json.dumps(sorted(gefunden))
`);
  const modell = pyodide.globals.get('robot_modellfehler');
  robotModellFehler = (code) => JSON.parse(modell(code));
  const rk = pyodide.globals.get('robot_konzepte');
  robotKonzepteVon = (code) => JSON.parse(rk(code));
  const k = pyodide.pyimport('konzepte');
  konzepteVon = (code) => JSON.parse(k.konzepte(code));
  alleKonzeptNamen = JSON.parse(k.alle_namen());
});

describe('Lehrplan', () => {
  it('jede Etappe nennt genau drei Sätze „Danach kannst du“ für die Startseite (UX-04)', () => {
    for (const e of lehrplan.etappen) expect(e.danach, e.titel).toHaveLength(3);
  });

  it('Lektions-IDs sind eindeutig, auch über Einführung und Fächer hinweg, und nennen keine Position (G-010)', () => {
    const ids = [...einfuehrungsPlan, ...planLektionen].map((l) => l.id);
    expect(new Set(ids).size).toBe(ids.length);
    const bloecke = lehrplan.bloecke.map((b) => b.id);
    expect(new Set(bloecke).size).toBe(bloecke.length);
    for (const id of [...ids, ...bloecke]) expect(id, id).toMatch(/^[a-z]+(-[a-z0-9]+)*$/);
    expect([...ids, ...bloecke].filter((id) => /^(s\d|e)-|^[bl]\d|-[bl]\d\d/.test(id)), 'Nummern-IDs').toEqual([]);
  });

  it('jede Lektion liegt unter lessons/<fach>/<block-id>/<id>.md, jede Datei steht im Lehrplan (G-010)', () => {
    const erwartet = [
      ...einfuehrungsPlan.map((l) => `lessons/einfuehrung/${l.id}.md`),
      ...lehrplan.bloecke.flatMap((b) => b.lektionen.map((l) => `lessons/${b.fach}/${b.id}/${l.id}.md`)),
    ].sort();
    expect(lektionen.map((l) => l.quelle).sort()).toEqual(erwartet);
  });

  it('der Lehrplan kennt keine Stufen- und Blocknummern und keine braucht-Listen mehr (G-010)', () => {
    const text = JSON.stringify(rohPlan);
    expect(text).not.toMatch(/"(stufe|block|nummer|braucht)":/);
    expect(lehrplan.einstufungTeil1.every((id) => lehrplan.bloecke.some((b) => b.id === id && b.etappe === 1))).toBe(true);
  });

  it('jedes Konzept wird genau einmal eingeführt und ist im Verzeichnis', () => {
    const eingefuehrt = planLektionen.flatMap((l) => l.fuehrt_ein);
    expect(eingefuehrt.filter((k, i) => eingefuehrt.indexOf(k) !== i), 'doppelt eingeführt').toEqual([]);
    expect(eingefuehrt.filter((k) => !(k in lehrplan.konzepte)), 'fehlt in "konzepte"').toEqual([]);
  });

  it('Etappen: jede hat Blöcke, der Pflichtteil läuft komplett im Browser und endet mit Robot Framework', () => {
    for (const e of lehrplan.etappen) expect(lehrplan.bloecke.some((b) => b.etappe === e.nummer), `Etappe ${e.nummer} ohne Block`).toBe(true);
    // Etappe 1 schließt mit dem Finden von Fehlern, Etappe 2 mit einem eigenen Web-Test.
    for (const e of lehrplan.etappen.filter((x) => x.art === 'Pflicht')) {
      const bloecke = lehrplan.bloecke.filter((b) => b.etappe === e.nummer);
      expect(bloecke.at(-1)?.fach, e.titel).toBe('robot');
      expect(bloecke.filter((b) => b.fach === 'lokal').map((b) => b.id), e.titel).toEqual([]);
    }
    expect(lehrplan.etappen.map((e) => e.art)).toEqual(['Pflicht', 'Pflicht', 'Vertiefung', 'Vertiefung', 'Vertiefung']);
  });

  it('jeder Block sagt in ein bis zwei Sätzen, warum er jetzt dran ist; Python-Blöcke der Pflicht haben eine Frage zum Erklären', () => {
    for (const b of lehrplan.bloecke) {
      expect(b.warum, b.titel).toMatch(/\.$/);
      expect(b.warum.length, b.warum).toBeLessThanOrEqual(130);
      expect(!!b.frage, b.titel).toBe(b.fach === 'python' && b.etappe <= LETZTE_PFLICHT);
      if (b.frage) expect(b.frage, b.titel).toMatch(/\?$|\.$/);
    }
  });

  it('jeder Block hat 2 bis 3 Sätze „Das kannst du jetzt“, je höchstens 80 Zeichen (F119)', () => {
    for (const b of lehrplan.bloecke) {
      expect(b.kannst.length, b.titel).toBeGreaterThanOrEqual(2);
      expect(b.kannst.length, b.titel).toBeLessThanOrEqual(3);
      for (const k of b.kannst) expect(k.length, k).toBeLessThanOrEqual(80);
    }
  });

  it('jeder Lektionstitel kommt nur einmal vor', () => {
    const titel = lehrplan.bloecke.flatMap((b) => b.lektionen.map((l) => l.titel));
    expect(titel.filter((x, i) => titel.indexOf(x) !== i)).toEqual([]);
  });

  it('jeder Python-Block endet mit genau einem Mini-Projekt, das keine neuen Konzepte einführt', () => {
    for (const block of lehrplan.bloecke.filter((b) => b.fach === 'python')) {
      const projekte = block.lektionen.filter((l) => l.art === 'projekt');
      expect(projekte.map((l) => l.id), block.id).toEqual([block.lektionen.at(-1)!.id]);
      expect(projekte[0].fuehrt_ein, `${projekte[0].id}`).toEqual([]);
      // Der Titel kündigt es an; entscheidend ist "art".
      for (const l of block.lektionen) expect(l.titel.startsWith('Mini-Projekt:'), l.id).toBe(l.art === 'projekt');
      const ohneKonzepte = block.lektionen.filter((l) => !l.fuehrt_ein.length && l !== projekte[0]);
      expect(ohneKonzepte.map((l) => l.id), 'Lektion ohne neue Konzepte').toEqual([]);
    }
  });

  it('Lokal: Abschlussprojekt nur im Block „abschlussprojekt“ und dort durchgehend, alle anderen Lektionen führen Neues ein', () => {
    for (const block of lehrplan.bloecke.filter((b) => b.fach === 'lokal')) {
      for (const l of block.lektionen) {
        const projekt = block.id === 'abschlussprojekt';
        expect([l.id, l.art === 'projekt', l.titel.startsWith('Abschlussprojekt:')]).toEqual([l.id, projekt, projekt]);
        expect(l.fuehrt_ein.length > 0, `${l.id}: neue Konzepte nur außerhalb des Abschlussprojekts`).toBe(!projekt);
      }
    }
  });

  it('Robot Framework: jeder Block mit mehr als drei Lektionen endet mit genau einem Mini-Projekt, alle anderen Lektionen führen Neues ein', () => {
    for (const block of lehrplan.bloecke.filter((b) => b.fach === 'robot')) {
      // Ein Etappen-Abschluss (F46) darf nach dem Mini-Projekt stehen; eigene Regel unten.
      const reihe = block.lektionen.filter((l) => l.art !== 'abschluss');
      const projekte = reihe.filter((l) => l.art === 'projekt');
      // Kurze Blöcke dürfen ohne Mini-Projekt auskommen: „Dein erster Robot-Test“ soll nach einer Sitzung geschafft sein.
      if (projekte.length || reihe.length > 3) expect(projekte.map((l) => l.id), block.id).toEqual([reihe.at(-1)!.id]);
      for (const l of block.lektionen) {
        expect(l.titel.startsWith('Mini-Projekt:') || l.titel.startsWith('Abschluss:'), l.id).toBe(l.art === 'projekt' || l.art === 'abschluss');
        expect(l.fuehrt_ein.length > 0, `${l.id}: neue Konzepte nur außerhalb von Mini-Projekt und Abschluss`).toBe(!l.art);
      }
    }
  });

  it('Etappen-Abschluss (F46): ganz am Ende des letzten Blocks einer Etappe; prüft jeden Block der Etappe', () => {
    for (const block of lehrplan.bloecke) {
      for (const [i, l] of block.lektionen.entries()) {
        if (l.art !== 'abschluss') continue;
        const letzter = lehrplan.bloecke.filter((b) => b.etappe === block.etappe).at(-1);
        expect([l.id, block.id, i]).toEqual([l.id, letzter!.id, block.lektionen.length - 1]);
        const datei = lektionen.find((x) => x.id === l.id)!;
        const geprueft = new Set(datei.schritte.flatMap((s) => (s.block ? [s.block] : [])));
        const bloeckeDerEtappe = lehrplan.bloecke.filter((b) => b.etappe === block.etappe).map((b) => b.id);
        expect([...geprueft].sort(), `${l.id}: jeder Block der Etappe mit mindestens einer Aufgabe`).toEqual([...bloeckeDerEtappe].sort());
      }
    }
  });

  it('Aufgaben in allen Lektionen: Satz nach „Aufgabe:“ höchstens 200 Zeichen, mehr als Liste (F97, G-028)', () => {
    const zuLang = markdownDateien(join(WURZEL, 'lessons'))
      .flatMap((pfad) => [...readFileSync(pfad, 'utf8').matchAll(/^\*\*Aufgabe:\*\*(.*)$/gm)].filter((m) => m[1].length > 200).map((m) => `${relative(WURZEL, pfad)}: ${m[1].slice(0, 60)}…`));
    expect(zuLang).toEqual([]);
  });

  it('höchstens drei fett gesetzte Fachbegriffe pro Schritt im Fließtext; Listen-Labels und Tabellen zählen nicht (UX-32)', () => {
    const funde = lektionen.flatMap((l) =>
      l.schritte.flatMap((s) => {
        const prosa = s.text.replace(/^```[^\n]*\n[\s\S]*?\n```/gm, '');
        const begriffe = new Set(
          prosa
            .split('\n')
            .filter((z) => !z.trimStart().startsWith('|') && !/^\s*(-|\d+\.)\s+\*\*/.test(z))
            .flatMap((z) => [...z.replace(/`[^`]*`/g, '').matchAll(/\*\*([^*]+)\*\*/g)].map((m) => m[1]))
            .filter((b) => !/[:?.,]$/.test(b.trim()) && !b.startsWith('Aufgabe')),
        );
        return begriffe.size > 3 ? [`${l.id}/${s.slug}: ${[...begriffe].join(', ')}`] : [];
      }),
    );
    expect(funde).toEqual([]);
  });

  it('Ausgaben im Lektionstext stehen als ```ausgabe, nicht als ```text: Sie sollen nicht wie Code aussehen (UX-08)', () => {
    const vor = /(erscheint|erscheinen|ausgeben|gibt[^.]*aus|so aus):\s*$/i;
    const funde = markdownDateien(join(WURZEL, 'lessons')).flatMap((pfad) => {
      const zeilen = readFileSync(pfad, 'utf8').split('\n');
      return zeilen.flatMap((z, i) => {
        if (z.trim() !== '```text') return [];
        const davor = zeilen.slice(0, i).reverse().find((x) => x.trim());
        return davor && vor.test(davor) ? [`${relative(WURZEL, pfad)}:${i + 1}`] : [];
      });
    });
    expect(funde).toEqual([]);
  });

  it('Schritte auf dem eigenen Rechner: Befehle stehen als Codezeile zum Kopieren, nicht nur im Satz (F98)', () => {
    const befehl = /`((?:robot|pytest|pip|python -m|node|robocop|rfbrowser) [^`]*)`/g;
    const ohneBlock = lektionen
      .flatMap((l) => l.schritte.filter((s) => s.typ === 'lokal').map((s) => ({ l, s })))
      .flatMap(({ l, s }) => {
        const bloecke = [...s.text.matchAll(/^```[^\n]*\n([\s\S]*?)\n```/gm)].map((m) => m[1]).join('\n');
        const prosa = s.text.replace(/^```[^\n]*\n[\s\S]*?\n```/gm, '');
        return [...prosa.matchAll(befehl)].filter((m) => !bloecke.includes(m[1])).map((m) => `${l.id}/${s.slug}: ${m[1]}`);
      });
    expect(ohneBlock).toEqual([]);
  });

  it('Verweise nennen Block-Titel statt Positionen („Stufe 2“, „Block 4“): Die App zeigt Etappen und Blöcke ohne Nummern (F87, F116)', () => {
    const verweise = ['python', 'robot', 'lokal'].flatMap((f) => markdownDateien(join(WURZEL, 'lessons', f)))
      .flatMap((pfad) =>
        readFileSync(pfad, 'utf8')
          .split('\n')
          .filter((z) => /\bStufe [0-3]\b|\bBlock \d/.test(z))
          .map((z) => `${relative(WURZEL, pfad)}: ${z.slice(0, 80)}`),
      );
    expect(verweise).toEqual([]);
  });

  it('Verweise nennen Titel statt Positionen: kein „Etappe 4“, „Lektion 3“, „nächste Lektion“ (G-013)', () => {
    const muster = /\bEtappe \d\b|\bLektion \d+\b|\b(nächsten|letzten|vorigen) Lektion/;
    const funde = markdownDateien(join(WURZEL, 'lessons')).flatMap((pfad) =>
      readFileSync(pfad, 'utf8')
        .split('\n')
        .filter((z) => muster.test(z))
        .map((z) => `${relative(WURZEL, pfad)}: ${z.slice(0, 80)}`),
    );
    expect(funde).toEqual([]);
  });

  it('jeder Block-Titel, auf den eine Lektion mit „Block „…““ verweist, steht im Lehrplan (F116)', () => {
    const titel = new Set(lehrplan.bloecke.map((b) => b.titel));
    const fremd = ['python', 'robot', 'lokal'].flatMap((f) => markdownDateien(join(WURZEL, 'lessons', f)))
      .flatMap((pfad) => [...readFileSync(pfad, 'utf8').matchAll(/Block „([^“]+)“/g)].map((m) => m[1]))
      .filter((t) => !titel.has(t));
    expect(fremd).toEqual([]);
  });

  it('jede Lektion der Einführung liegt als Datei vor, in der Reihenfolge des Lehrplans', () => {
    const dateien = lektionen.filter((l) => l.einfuehrung).sort((a, b) => a.nummer - b.nummer);
    expect(dateien.map((l) => [l.id, l.titel])).toEqual(einfuehrungsPlan.map((l) => [l.id, l.titel]));
  });

  it('jede Lektionsdatei trägt Titel und Konzepte wie im Lehrplan', () => {
    for (const l of lektionen.filter((l) => !l.einfuehrung)) {
      const block = lehrplan.bloecke.find((b) => b.lektionen.some((p) => p.id === l.id));
      const plan = block?.lektionen.find((p) => p.id === l.id);
      expect(plan, `${l.id} fehlt im Lehrplan`).toBeDefined();
      // Der Titel darf einen Untertitel tragen ("Dictionaries – nachschlagen statt zählen").
      expect(l.titel.startsWith(plan!.titel), `${l.id}: Titel "${l.titel}" passt nicht zu "${plan!.titel}"`).toBe(true);
      expect(l.titel, `${l.id}: Anführungszeichen im Titel`).not.toMatch(/^["']/);
      expect([l.fach, l.blockId, l.blockTitel, l.fuehrtEin], l.id).toEqual([block!.fach, block!.id, block!.titel, plan!.fuehrt_ein]);
    }
  });

  it('die Code-Analyse kennt nur Konzepte aus dem Lehrplan', () => {
    const unbekannt = alleKonzeptNamen.filter((k) => k !== 'input' && !(k in lehrplan.konzepte));
    expect(unbekannt).toEqual([]);
  });

  it('Robot-Code in Aufgaben und Karten nutzt nur Robot-Konzepte früherer Lektionen plus die eigenen (G-011)', () => {
    // Geprüft wird, was Lernende bearbeiten oder vorhersagen: Startcode jeder Stufe, Lösung, richtig-Varianten, Code zum
    // Vorhersagen, Robot-Beilagen und Karten. Skizzen im Fließtext und „Wofür in Robot Framework?“ zeigen bewusst, was kommt.
    // Bewusste Vorgriffe, im Text erklärt: Hier wird ein fertiges Keyword nur gelesen und repariert (F126).
    const vorgriffe: Record<string, string[]> = { 'log-und-report-lesen': ['rf-keywords', 'rf-argumente'] };
    const funde = lektionen.flatMap((l) => {
      const erlaubt = new Set([...l.braucht, ...l.fuehrtEin, ...(vorgriffe[l.id] ?? [])]);
      const stuecke = [...l.schritte, ...l.einstufung]
        .filter((s) => s.sprache === 'robot')
        .flatMap((s) => [
          ...Object.entries({ ...alleStarts(s), loesung: s.loesung, code: s.code }),
          ...s.richtig.map((r, i) => [`richtig ${i + 1}`, r] as const),
          ...s.beilagen.filter((b) => /\.(robot|resource)$/.test(b.name)).map((b) => [b.name, b.inhalt] as const),
        ].map(([rolle, code]) => ({ wo: `${s.titel} (${rolle})`, code })));
      const karten = l.karten.filter((k) => k.sprache === 'robot').map((k, i) => ({ wo: `Karte ${i + 1}`, code: k.code }));
      return [...stuecke, ...karten]
        .filter((x): x is { wo: string; code: string } => typeof x.code === 'string')
        .flatMap(({ wo, code }) => robotKonzepteVon(code).filter((k) => !erlaubt.has(k)).map((k) => `${l.id}: ${wo}: ${k}`));
    });
    expect([...new Set(funde)]).toEqual([]);
  });

  it('keine Comprehension in irgendeinem Code der Lektionen, auch nicht im Prüf-Code (G-005)', () => {
    // Alle Code-Blöcke jeder Sprache: Robot-Code lässt sich nicht als Python lesen und zählt nicht; Python-Libraries in
    // Robot-Aufgaben (datei=….py) schon.
    const funde = markdownDateien(join(WURZEL, 'lessons')).flatMap((pfad) =>
      [...readFileSync(pfad, 'utf8').matchAll(/^```[^\n]*\n([\s\S]*?)\n```/gm)]
        .filter((m) => konzepteVon(m[1]).includes('nicht-eingefuehrt:comprehension'))
        .map((m) => `${relative(WURZEL, pfad)}: ${m[1].split('\n')[0].slice(0, 60)}`),
    );
    expect(funde).toEqual([]);
  });
});

function kartenLaufen(lektion: Lektion, mindestens = 2) {
  it(`hat mindestens ${mindestens} Wiederholungskarten, die fehlerfrei laufen`, () => {
    expect(lektion.karten.length).toBeGreaterThanOrEqual(mindestens);
    for (const karte of lektion.karten) {
      const e = karte.sprache === 'robot' ? laufRobotAusgabe(karte.code) : lauf(karte.code);
      expect(e.status, e.traceback).toBe('ok');
      expect(e.ausgabe.trim()).not.toBe('');
    }
  });
}

function einfuehrungsRegeln(lektion: Lektion) {
  it('steht im Lehrplan unter "einfuehrung", vor Etappe 1, ohne neue Konzepte', () => {
    const plan = einfuehrungsPlan.find((l) => l.id === lektion.id);
    expect(plan, `${lektion.id} fehlt in lessons/lehrplan.json unter "einfuehrung"`).toBeDefined();
    expect(lektion.nummer).toBe(einfuehrungsPlan.indexOf(plan!) + 1);
    expect(plan!.dauer_min, 'dauer_min wie in der Lektion').toBe(lektion.dauerMin);
    expect([lektion.fach, lektion.projekt]).toEqual(['einfuehrung', false]);
    expect(lektion.fuehrtEin).toEqual([]);
    expect(lektion.braucht).toEqual([]);
  });

  it('der gezeigte Code nutzt nur, was Lektion 1 einführt', () => {
    const verstoesse = gezeigterCode(lektion).flatMap(({ wo, code }) =>
      konzepteVon(code)
        .filter((k) => !VORSCHAU.has(k))
        .map((k) => `${wo}: ${k}`),
    );
    expect(verstoesse, 'Die Einführung zeigt nur print, Text und Kommentare').toEqual([]);
  });

  describe('Kursregeln der Einführung', () => {
    it('hat 1 bis 3 Lernziele und dauert höchstens 20 Minuten', () => {
      expect(lektion.ziele.length).toBeGreaterThanOrEqual(1);
      expect(lektion.ziele.length).toBeLessThanOrEqual(3);
      expect(lektion.dauerMin).toBeLessThanOrEqual(20);
    });

    it('endet mit genau einem Schritt zu Robot Framework', () => {
      expect(lektion.schritte.filter((s) => s.typ === 'robot')).toHaveLength(1);
      expect(lektion.schritte.at(-1)?.typ).toBe('robot');
    });

    it('kennt kein Niveau und keine Einstufung', () => {
      expect(lektion.schritte.filter((s) => s.niveaus).map((s) => s.titel)).toEqual([]);
      expect(lektion.schritte.flatMap((s) => Object.keys(s.startVarianten).filter((n) => s.startVarianten[n as Niveau]))).toEqual([]);
      expect(lektion.einstufung).toEqual([]);
    });

    it('hat mindestens eine Aufgabe zum Ausprobieren', () => {
      expect(lektion.schritte.filter((s) => istAufgabe(s.typ)).length).toBeGreaterThanOrEqual(1);
    });

    kartenLaufen(lektion);
  });
}

for (const lektion of lektionen) {
  describe(`${lektion.id} (${lektion.quelle})`, () => {
    if (lektion.einfuehrung) einfuehrungsRegeln(lektion);
    else if (lektion.etappenAbschluss) abschlussRegeln(lektion);
    else if (lektion.fach === 'python') stufenRegeln(lektion);
    else if (lektion.fach === 'robot') browserRegeln(lektion);
    else lokaleRegeln(lektion);
    aufgabenPruefen(lektion);
  });
}

/** Für beide Stufen: Lehrplan, Vorwissen und die Konzept-Grenzen im gezeigten Python-Code. */
function planRegeln(lektion: Lektion) {
  const plan = planLektionen.find((l) => l.id === lektion.id);

  it('steht im Lehrplan mit denselben neuen Konzepten und derselben Dauer', () => {
    expect(plan, `${lektion.id} fehlt in lessons/lehrplan.json`).toBeDefined();
    expect([...lektion.fuehrtEin].sort()).toEqual([...plan!.fuehrt_ein].sort());
    expect(lektion.projekt, 'art: projekt wie im Lehrplan').toBe(plan!.art === 'projekt');
    expect(lektion.etappenAbschluss, 'art: abschluss wie im Lehrplan').toBe(plan!.art === 'abschluss');
    // Die Pilot-Auswertung misst gegen dauer_min aus dem Lehrplan (F134).
    expect(plan!.dauer_min, 'dauer_min wie in der Lektion').toBe(lektion.dauerMin);
  });

  it('erlaubt sind genau die Konzepte früherer Lektionen (berechnet, G-010)', () => {
    expect(new Set(lektion.braucht)).toEqual(bekanntVor(lektion.id));
  });

  it('der gezeigte Code nutzt nur Konzepte früherer Lektionen plus die eigenen', () => {
    const erlaubt = new Set([...lektion.braucht, ...lektion.fuehrtEin]);
    const verstoesse = gezeigterCode(lektion).flatMap(({ wo, code }) =>
      konzepteVon(code)
        .filter((k) => !erlaubt.has(k))
        .map((k) => `${wo}: ${k}`),
    );
    expect(verstoesse, 'Konzept noch nicht eingeführt').toEqual([]);
  });
}

/**
 * Stufe 3: ohne Niveaus und Einstufung. Robot-Code lesen (frage),
 * Python im Browser, Übungen auf dem eigenen Rechner.
 */
function lokaleRegeln(lektion: Lektion) {
  planRegeln(lektion);

  describe('Kursregeln Lokal (eigener Rechner)', () => {
    it('hat 1 bis 3 Lernziele und dauert 15 bis 40 Minuten', () => {
      expect(lektion.ziele.length).toBeGreaterThanOrEqual(1);
      expect(lektion.ziele.length).toBeLessThanOrEqual(3);
      expect(lektion.dauerMin).toBeGreaterThanOrEqual(15);
      expect(lektion.dauerMin).toBeLessThanOrEqual(40);
    });

    it('kennt kein Niveau und keine Einstufung', () => {
      expect(lektion.schritte.filter((s) => s.niveaus).map((s) => s.titel)).toEqual([]);
      expect(lektion.schritte.flatMap((s) => Object.keys(s.startVarianten).filter((n) => s.startVarianten[n as Niveau]))).toEqual([]);
      expect(lektion.einstufung).toEqual([]);
    });

    it(lektion.projekt ? 'Abschlussprojekt: mindestens zwei Übungen auf dem eigenen Rechner' : 'hat mindestens eine Übung auf dem eigenen Rechner', () => {
      expect(lektion.schritte.filter((s) => s.typ === 'lokal').length).toBeGreaterThanOrEqual(lektion.projekt ? 2 : 1);
    });

    it('prüft das Verständnis mit einer Frage oder Vorhersage', () => {
      if (lektion.projekt) return;
      expect(lektion.schritte.filter((s) => ANTWORT_TYPEN.includes(s.typ)).length).toBeGreaterThanOrEqual(1);
    });

    it('Fragen haben mindestens drei Antworten, Selbstchecks zwei bis sechs Punkte', () => {
      for (const s of lektion.schritte) {
        if (s.typ === 'frage') expect(s.wahlen.length, s.titel).toBeGreaterThanOrEqual(3);
        if (s.typ === 'lokal') {
          expect(s.selbstcheck.length, s.titel).toBeGreaterThanOrEqual(2);
          expect(s.selbstcheck.length, s.titel).toBeLessThanOrEqual(6);
        }
      }
    });

    it('nutzt keinen Robot-Schritt „Wofür in Robot Framework?“: ab Stufe 2 geht es um Robot Framework', () => {
      expect(lektion.schritte.filter((s) => s.typ === 'robot').map((s) => s.titel)).toEqual([]);
    });

    if (lektion.karten.length) kartenLaufen(lektion, 1);
  });
}

/** Niveaus wie in Stufe 1: Einstieg füllt Lücken, Basis und Sicher schreiben selbst, das Gerüst nimmt ab. */
function niveauRegeln(lektion: Lektion) {
    for (const niveau of NIVEAUS) {
      it(`${niveau}: mindestens eine Aufgabe "Selbst schreiben"`, () => {
        expect(zaehle(lektion, niveau).schreiben).toBeGreaterThanOrEqual(1);
      });
    }

    it('Einstieg ergänzt nur einzelne Werte: Gerüst = Musterlösung mit Lücken', () => {
      const ohneKommentare = (c: string) =>
        c.split('\n').filter((z) => z.trim() && !z.trim().startsWith('#')).join('\n');
      const schreiben = zaehle(lektion, 'einstieg').schritte.filter((s) => s.typ === 'schreiben');
      for (const s of schreiben) {
        const start = ohneKommentare(startFuer(s, 'einstieg'));
        expect(start, `${s.titel}: Einstieg braucht Lücken ___`).toContain('___');
        const muster = new RegExp(
          '^' + start.split('___').map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('(.+?)') + '$',
        );
        const treffer = muster.exec(ohneKommentare(s.loesung!));
        expect(treffer, `${s.titel}: Gerüst passt nicht zur Musterlösung`).not.toBeNull();
        for (const wert of treffer!.slice(1)) expect(wert.length, `Lücke zu groß: ${wert}`).toBeLessThanOrEqual(60); // höchstens eine ganze Zeile
      }
    });

    it('Basis und Sicher schreiben selbst: kein ___ im Startcode von Schreibaufgaben', () => {
      for (const niveau of ['basis', 'sicher'] as const) {
        const mitLuecke = zaehle(lektion, niveau)
          .schritte.filter((s) => s.typ === 'schreiben' && startFuer(s, niveau).includes('___'))
          .map((s) => `${niveau}: ${s.titel}`);
        expect(mitLuecke).toEqual([]);
      }
    });

    it('das Gerüst nimmt ab: Einstieg > Basis > Sicher (Codezeilen im Startcode)', () => {
      const codeZeilen = (c: string) => c.split('\n').filter((z) => z.trim() && !z.trim().startsWith('#')).length;
      const fuerAlle = lektion.schritte.filter((s) => s.typ === 'schreiben' && !s.niveaus);
      expect(fuerAlle.length, 'mindestens eine Schreibaufgabe für alle Niveaus').toBeGreaterThanOrEqual(1);
      for (const s of fuerAlle) {
        const [e, b, z] = NIVEAUS.map((n) => codeZeilen(startFuer(s, n)));
        expect(e, `${s.titel}: Einstieg muss mehr Gerüst haben als Basis`).toBeGreaterThan(b);
        expect(b, `${s.titel}: Basis muss mehr Gerüst haben als Sicher`).toBeGreaterThan(z);
      }
    });

    it('Sicher: mindestens zwei Schreibaufgaben', () => {
      expect(zaehle(lektion, 'sicher').schreiben).toBeGreaterThanOrEqual(2);
    });

    it('je höher das Niveau, desto weniger Lesen und mehr Schreiben', () => {
      const [e, b, s] = NIVEAUS.map((n) => zaehle(lektion, n));
      expect(e.lesen).toBeGreaterThanOrEqual(b.lesen);
      expect(b.lesen).toBeGreaterThanOrEqual(s.lesen);
      expect(e.schreiben).toBeLessThanOrEqual(b.schreiben);
      expect(b.schreiben).toBeLessThanOrEqual(s.schreiben);
      expect(s.schreiben).toBeGreaterThan(e.schreiben);
    });

}

/** Etappen-Abschluss (F46): Aufgaben aus jedem Block der Etappe, für alle Niveaus dieselben. Auf Einstieg mit Lücken, Tipps wie überall. */
function abschlussRegeln(lektion: Lektion) {
  planRegeln(lektion);

  describe('Kursregeln Etappen-Abschluss', () => {
    it('zwei bis sieben Aufgaben, zwei bis fünf Lernziele, höchstens 45 Minuten', () => {
      const aufgaben = lektion.schritte.filter((s) => s.block);
      expect(aufgaben.length).toBeGreaterThanOrEqual(2);
      expect(aufgaben.length).toBeLessThanOrEqual(7);
      expect(lektion.ziele.length).toBeGreaterThanOrEqual(2);
      expect(lektion.ziele.length).toBeLessThanOrEqual(Math.min(5, aufgaben.length));
      expect(lektion.dauerMin).toBeGreaterThanOrEqual(15);
      expect(lektion.dauerMin).toBeLessThanOrEqual(45);
    });

    it('für alle Niveaus dieselben Aufgaben: kein niveau=', () => {
      expect(lektion.schritte.filter((s) => s.niveaus).map((s) => s.titel)).toEqual([]);
    });

    it('keine Karten, keine Einstufung, keine neuen Konzepte, nichts auf dem eigenen Rechner', () => {
      expect([lektion.karten.length, lektion.einstufung.length, lektion.fuehrtEin.length]).toEqual([0, 0, 0]);
      expect(lektion.schritte.filter((s) => s.typ === 'lokal' || s.typ === 'robot').map((s) => s.titel)).toEqual([]);
    });

    it('jede Aufgabe gehört zu einem Block derselben Etappe', () => {
      const etappe = planBlock(lektion.blockId)!.etappe;
      for (const s of lektion.schritte.filter((x) => x.typ !== 'info')) {
        expect(planBlock(s.block!)?.etappe, `${s.titel}: block=${s.block}`).toBe(etappe);
      }
    });
  });
}

/** Stufe 2 im Browser: Format wie Stufe 1, mit Robot-Code statt Python. */
function browserRegeln(lektion: Lektion) {
  planRegeln(lektion);

  describe('Kursregeln Stufe 2 (Browser)', () => {
    it('hat 1 bis 3 Lernziele und dauert 15 bis 45 Minuten', () => {
      expect(lektion.ziele.length).toBeGreaterThanOrEqual(1);
      expect(lektion.ziele.length).toBeLessThanOrEqual(3);
      expect(lektion.dauerMin).toBeGreaterThanOrEqual(15);
      expect(lektion.dauerMin).toBeLessThanOrEqual(45);
    });

    it('läuft komplett im Browser: keine Übung auf dem eigenen Rechner, kein Schritt „Wofür in Robot Framework?“', () => {
      expect(lektion.schritte.filter((s) => s.typ === 'lokal' || s.typ === 'robot').map((s) => s.titel)).toEqual([]);
    });

    for (const niveau of NIVEAUS) {
      it(`${niveau}: mindestens eine Aufgabe mit Robot-Code`, () => {
        expect(zaehle(lektion, niveau).schritte.filter((s) => istAufgabe(s.typ) && s.sprache === 'robot').length).toBeGreaterThanOrEqual(1);
      });
    }

    it('prüft das Verständnis mit einer Frage oder Vorhersage', () => {
      if (lektion.projekt) return;
      expect(lektion.schritte.filter((s) => ANTWORT_TYPEN.includes(s.typ)).length).toBeGreaterThanOrEqual(1);
    });

    niveauRegeln(lektion);

    it('Mini-Projekt: zeigt eine fremde Testsuite (mind. 20 Codezeilen), keine neuen Konzepte, keine Einstufung', () => {
      if (!lektion.projekt) return;
      const codeZeilen = (c = '') => c.split('\n').filter((z) => z.trim() && !z.trim().startsWith('#')).length;
      const laengstes = Math.max(...lektion.schritte.map((s) => Math.max(codeZeilen(s.code), codeZeilen(s.start))));
      expect(laengstes, 'längster gezeigter Code').toBeGreaterThanOrEqual(20);
      expect(lektion.fuehrtEin).toEqual([]);
      expect(lektion.einstufung).toEqual([]);
    });

    it('hat 1 bis 2 Einstufungsaufgaben mit Robot-Code für die Block-Checks', () => {
      if (lektion.projekt) return;
      expect(lektion.einstufung.length).toBeGreaterThanOrEqual(1);
      expect(lektion.einstufung.length).toBeLessThanOrEqual(2);
    });

    kartenLaufen(lektion);
  });
}

function stufenRegeln(lektion: Lektion) {
  planRegeln(lektion);

  describe('Kursregeln', () => {
    it('hat 1 bis 3 Lernziele', () => {
      expect(lektion.ziele.length).toBeGreaterThanOrEqual(1);
      expect(lektion.ziele.length).toBeLessThanOrEqual(3);
    });

    it('endet mit genau einem Schritt "Wofür in Robot Framework?"', () => {
      expect(lektion.schritte.filter((s) => s.typ === 'robot')).toHaveLength(1);
      expect(lektion.schritte.at(-1)?.typ).toBe('robot');
      expect(lektion.schritte.at(-1)?.niveaus).toBeUndefined();
    });

    niveauRegeln(lektion);

    it('Mini-Projekt: zeigt ein fremdes Skript (mind. 20 Codezeilen), keine neuen Konzepte, keine Einstufung', () => {
      if (!lektion.projekt) return;
      const codeZeilen = (c = '') => c.split('\n').filter((z) => z.trim() && !z.trim().startsWith('#')).length;
      const laengstes = Math.max(...lektion.schritte.map((s) => Math.max(codeZeilen(s.code), codeZeilen(s.start))));
      expect(laengstes, 'längstes gezeigtes Skript').toBeGreaterThanOrEqual(20);
      expect(lektion.fuehrtEin).toEqual([]);
      expect(lektion.einstufung).toEqual([]);
    });

    it('Mini-Projekt: Kopien des Skripts weichen nur gezielt vom Skript der Vorhersage ab', () => {
      if (!lektion.projekt) return;
      // Das Skript steht in vielen Blöcken (Startcode, Lösung, falsch …). Ändert jemand eine Zeile nur in einem Teil
      // der Kopien, weicht diese Zeile in vielen Kopien ab. Gewollte Abweichungen (Fehler, Aufgabe) betreffen wenige.
      const referenz = lektion.schritte
        .filter((s) => s.typ === 'vorhersage')
        .map((s) => s.code!)
        .reduce((a, b) => (b.split('\n').length > a.split('\n').length ? b : a))
        .split('\n');
      const kopien = [...lektion.schritte]
        .flatMap((s) => [
          ...[...s.text.matchAll(/```python\n([\s\S]*?)\n```/g)].map((m) => m[1]),
          ...(s.code ? [s.code] : []),
          ...(istAufgabe(s.typ) ? alleStarts(s) : []),
          ...(s.loesung ? [s.loesung] : []),
          ...s.falsch,
          ...s.richtig,
        ])
        .map((c) => ({ code: c, ...fehlendeZeilen(referenz, c.split('\n')) }))
        .filter((k) => k.gemeinsam >= referenz.length * (2 / 3));
      expect(kopien.length, 'Kopien des Skripts').toBeGreaterThanOrEqual(5);
      const abweichend = new Map<number, number>();
      for (const k of kopien) for (const i of k.fehlend) abweichend.set(i, (abweichend.get(i) ?? 0) + 1);
      const zuOft = [...abweichend].filter(([, n]) => n > kopien.length / 3).map(([i, n]) => `${n}/${kopien.length}: ${referenz[i]}`);
      expect(zuOft, 'Zeilen, die in vielen Kopien anders sind: alle Kopien angleichen').toEqual([]);
    });

    it('hat 1 bis 2 Einstufungsaufgaben, die neue Konzepte der Lektion prüfen', () => {
      if (lektion.projekt) return;
      expect(lektion.einstufung.length).toBeGreaterThanOrEqual(1);
      expect(lektion.einstufung.length).toBeLessThanOrEqual(2);
      // Manche Konzepte hinterlassen keine Spur im Code (etwa pip): Dann prüft ein Mensch, was die Aufgabe abfragt.
      if (!lektion.fuehrtEin.some((k) => alleKonzeptNamen.includes(k))) return;
      for (const s of lektion.einstufung) {
        const genutzt = konzepteVon(s.loesung ?? s.code!);
        expect(
          genutzt.filter((k) => lektion.fuehrtEin.includes(k)),
          `${s.titel}: prüft keins der neuen Konzepte ${lektion.fuehrtEin.join(', ')}`,
        ).not.toEqual([]);
      }
    });

    kartenLaufen(lektion);
  });
}

/**
 * Robot-Code ohne Prüfzeilen (F123): Zeilen mit einem Keyword, das „Should“ im Namen trägt, mit Wait For/Wait Until,
 * Run Keyword And Expect Error oder einem Get-Keyword mit Vergleich (==, !=, contains …). null, wenn nichts wegfällt.
 */
const VERGLEICH_ROBOT = /\s{2,}(==|!=|<=?|>=?|\*=|\^=|\$=|contains|not contains|matches|validate|then|equal|should be)\s{2,}/i;
function ohnePruefzeilen(code: string): string | null {
  const zeilen = code.split('\n');
  const bleibt = zeilen.filter((z) => {
    if (!/^\s{2,}\S/.test(z) || /^\s*#/.test(z)) return true;
    const zellen = z.trim().split(/\s{2,}|\t/);
    // Zuweisung (${x}=) überspringen: Gemeint ist das Keyword danach.
    const kw = (zellen[0].endsWith('=') && zellen.length > 1 ? zellen[1] : zellen[0]).toLowerCase();
    const istPruefung =
      /\bshould\b/.test(kw) ||
      /^(wait for|wait until)\b/.test(kw) ||
      kw === 'run keyword and expect error' ||
      (/^get\b/.test(kw) && VERGLEICH_ROBOT.test(z));
    return !istPruefung;
  });
  return bleibt.length < zeilen.length ? bleibt.join('\n') : null;
}

function aufgabenPruefen(lektion: Lektion) {
  const pruefbar: [Schritt, string][] = [
    ...lektion.schritte.map((s): [Schritt, string] => [s, s.titel]),
    ...lektion.einstufung.map((s): [Schritt, string] => [s, s.titel]),
  ];
  for (const [schritt, titel] of pruefbar) {
    const fuerEinstufung = lektion.einstufung.includes(schritt);
    if (schritt.typ === 'vorhersage') {
      const ausfuehren = (code: string) => (schritt.sprache === 'robot' ? laufRobotAusgabe(code, laufDateien(schritt).dateien) : lauf(code));
      it(`${titel}: Code läuft fehlerfrei`, () => {
        const e = ausfuehren(schritt.code!);
        expect(e.status, `${e.meldung}\n${e.traceback}`).toBe('ok');
        expect(e.ausgabe.trim()).not.toBe('');
      });
      if (schritt.denkfehler.length) {
        it(`${titel}: Denkfehler weichen von der echten Ausgabe ab`, () => {
          const echt = ausfuehren(schritt.code!).ausgabe;
          // Auch der lockere Vergleich (Anführungszeichen, Listen-Schreibweise) darf einen Denkfehler nicht als richtig werten.
          for (const d of schritt.denkfehler) expect(vergleicheVorhersage(d.antwort, echt).richtig, d.antwort).toBe(false);
        });
      }
    }
    if (schritt.typ === 'selektor') {
      const seiten = () =>
        [schritt.seite!, ...(schritt.seiteNeu ? [schritt.seiteNeu] : [])].map((html, i) => {
          const doc = new JSDOM(`<!doctype html><body>${html}</body>`).window.document;
          return { doc, ziele: zieleEntfernen(doc), name: i ? 'nach dem Update' : 'vor dem Update' };
        });
      it(`${titel}: Musterlösung und andere richtige Selektoren treffen genau das Gesuchte`, () => {
        for (const s of [schritt.loesung!, ...schritt.richtig]) {
          const p = pruefeSelektor(seiten(), s.trim());
          expect(p.bestanden, `${s.trim()}: ${p.meldung}`).toBe(true);
        }
      });
      it(`${titel}: Startwert und typische falsche Selektoren treffen nicht`, () => {
        expect(schritt.falsch.length, 'mindestens ein falsch-Block').toBeGreaterThanOrEqual(1);
        expect(schritt.merksatz, 'merksatz-Block fehlt').toBeTruthy();
        for (const s of [...(schritt.start ? [schritt.start] : []), ...schritt.falsch]) {
          expect(pruefeSelektor(seiten(), s.trim()).bestanden, `fälschlich bestanden: ${s.trim()}`).toBe(false);
        }
      });
    }
    if (istAufgabe(schritt.typ)) {
      const lauf = laufFuer(schritt);
      // Ändert die Aufgabe den Befehl, laufen Musterlösung und andere richtige Lösungen mit dem Befehl der Lösung.
      const laufLoesung = laufFuer(schritt, schritt.befehlLoesung ?? schritt.befehl);
      it(`${titel}: Musterlösung besteht`, () => {
        const e = laufLoesung(schritt.loesung!, schritt.check);
        expect(e.status, `${e.meldung}\n${e.traceback}`).toBe('bestanden');
      });
      for (const [i, start] of alleStarts(schritt).entries()) {
        it(`${titel}: Startcode-Variante ${i + 1} besteht nicht`, () => {
          expect(lauf(start, schritt.check).status).not.toBe('bestanden');
        });
      }
      it(`${titel}: hat typische falsche Lösungen${fuerEinstufung ? '' : ' und einen Merksatz'}`, () => {
        expect(schritt.falsch.length, 'mindestens ein falsch-Block').toBeGreaterThanOrEqual(1);
        if (!fuerEinstufung) expect(schritt.merksatz, 'merksatz-Block fehlt').toBeTruthy();
      });
      for (const [i, falsch] of schritt.falsch.entries()) {
        it(`${titel}: falsche Lösung ${i + 1} wird abgelehnt`, () => {
          const e = lauf(falsch, schritt.check);
          expect(e.status, `fälschlich bestanden:\n${falsch}`).not.toBe('bestanden');
        });
      }
      if (schritt.typ === 'schreiben') {
        it(`${titel}: hat mindestens eine andere richtige Lösung (richtig)`, () => {
          expect(schritt.richtig.length, 'richtig-Block fehlt: eine Lösung, wie Lernende sie anders schreiben').toBeGreaterThanOrEqual(1);
        });
      }
      // F123: Wer in einer Robot-Aufgabe zum Reparieren, Ändern oder Schreiben die Prüfungen löscht, besteht nicht.
      const ohnePruefung = schritt.sprache === 'robot' && schritt.typ !== 'luecke' ? ohnePruefzeilen(schritt.loesung!) : null;
      if (ohnePruefung) {
        it(`${titel}: Musterlösung ohne Prüfzeilen besteht nicht (F123)`, () => {
          const e = laufLoesung(ohnePruefung, schritt.check);
          expect(e.status, `besteht ohne Prüfung:\n${ohnePruefung}`).not.toBe('bestanden');
        });
      }
      for (const [i, richtig] of schritt.richtig.entries()) {
        it(`${titel}: andere richtige Lösung ${i + 1} besteht`, () => {
          const e = laufLoesung(richtig, schritt.check);
          expect(e.status, `fälschlich abgelehnt: ${e.meldung}\n${richtig}`).toBe('bestanden');
        });
      }
    }
  }
}

describe('Bilder in Lektionen (F126)', () => {
  const bilder = markdownDateien(join(WURZEL, 'lessons')).flatMap((datei) =>
    [...readFileSync(datei, 'utf8').matchAll(/!\[([^\]]*)\]\(([^)\s]+)\)/g)].map((m) => ({ datei: relative(WURZEL, datei), alt: m[1], pfad: m[2] })),
  );
  it('es gibt mindestens ein Bild', () => expect(bilder.length).toBeGreaterThan(0));
  it.each(bilder)('$datei: $pfad liegt unter static/, mit Alternativtext', ({ alt, pfad }) => {
    expect(pfad, 'relativ zur App, ohne fremde Hosts').toMatch(/^bilder\/[\w-]+\.(png|jpg|svg)$/);
    expect(existsSync(join(WURZEL, 'static', pfad))).toBe(true);
    expect(alt.length, 'Alternativtext beschreibt, was zu sehen ist').toBeGreaterThan(30);
  });
});

describe('Robot-Code im Fließtext: von Robot Framework fehlerfrei eingelesen (F49)', () => {
  // Skizzen im Text (Wofür in Robot Framework?, Hintergrund, Stufe 3) laufen nicht: Sie nutzen Keywords und Libraries des Teams
  // oder zeigen absichtlich einen Fehler. Eingelesen werden müssen sie trotzdem fehlerfrei: Abschnitte, Settings, keine leeren Tests.
  const bloecke = markdownDateien(join(WURZEL, 'lessons')).flatMap((pfad) =>
    [...readFileSync(pfad, 'utf8').matchAll(/^```robot\n([\s\S]*?)^```/gm)].map((m, i) => ({ wo: `${relative(WURZEL, pfad)} #${i + 1}`, code: m[1] })),
  );

  it('es gibt solche Blöcke (der Test greift)', () => {
    expect(bloecke.length).toBeGreaterThan(50);
  });

  it('jeder Block lässt sich ohne Fehler einlesen', () => {
    const fehler = bloecke.flatMap((b) => robotModellFehler(b.code).map((f) => `${b.wo}: ${f}`));
    expect(fehler).toEqual([]);
  });

  it('der Einlese-Test erkennt typische Fehler', () => {
    expect(robotModellFehler('*** Test Cases ***\nLeer\n')).not.toEqual([]);
    expect(robotModellFehler('*** Test Cases ***\nT\n    [Tag]    smoke\n    No Operation\n')).not.toEqual([]);
    expect(robotModellFehler('*** Test Cases ***\nT\n    No Operation\n')).toEqual([]);
  });
});

describe('Prüfungen lassen keine fest eingetragene Ausgabe durch (F39)', () => {
  // Wer nur die erwartete Ausgabe druckt, hat die Aufgabe nicht gelöst. Ausnahme: Einführung und Lektion 1, dort ist print() mit Text das Thema.
  const ausnahme = (l: Lektion) => l.einfuehrung || l.id === lehrplan.bloecke[0].lektionen[0].id;
  for (const l of lektionen.filter((l) => !ausnahme(l))) {
    const aufgaben = [...l.schritte, ...l.einstufung].filter((s) => s.sprache !== 'robot' && s.loesung && ['schreiben', 'aendern', 'bug'].includes(s.typ));
    if (!aufgaben.length) continue;
    it(`${l.titel}: nur die Ausgabe drucken besteht nicht`, () => {
      for (const s of aufgaben) {
        const echt = lauf(s.loesung!, s.check);
        const fest = `print(${JSON.stringify(echt.ausgabe)}, end="")`;
        expect(lauf(fest, s.check).status, `${s.slug}: fest eingetragene Ausgabe besteht`).not.toBe('bestanden');
      }
    });
  }

  it('aufrufe() zählt über den Syntaxbaum, Leerzeichen vor der Klammer und Kommentare stören nicht', () => {
    const check = 'pruefe(aufrufe("print") == 1, f"{aufrufe(\'print\')}")\npruefe(aufrufe("append") == 1, "append")';
    expect(lauf('x = []\nx.append (1)  # print(2)\nprint (x)', check).status).toBe('bestanden');
  });

  it('argumente() liest feste Werte der Aufrufe, positional und als Schlüsselwort (F78)', () => {
    const check = 'a = argumente("warte_auf")\npruefe(a == [(["login"], {"sekunden": 30}), (["x", None], {})], repr(a))';
    expect(lauf('def warte_auf(d, sekunden=30):\n    pass\nn = 5\nwarte_auf("login", sekunden=30)\nwarte_auf("x", n)\n', check).status).toBe('bestanden');
  });
});

describe('Antworten der Fragen mit Robot-Code (F83)', () => {
  const fragen = lektionen.flatMap((l) => [...l.schritte, ...l.einstufung].filter((s) => s.typ === 'frage').map((s) => ({ l, s })));
  const alsCode = (text: string) => text.replace(/^`|`$/g, '');

  it('Fragen, deren Antworten ganze Robot-Zeilen sind, tragen eine probe', () => {
    const ohne = fragen
      .filter(({ s }) => !s.probe && s.wahlen.every((w) => /^`[^`]+`$/.test(w.text) && / {4}/.test(w.text)))
      .map(({ l, s }) => `${l.id}/${s.slug}`);
    expect(ohne).toEqual([]);
  });

  for (const { l, s } of fragen.filter(({ s }) => s.probe)) {
    it(`${l.id}/${s.slug}: mit Robot Framework besteht nur die richtige Antwort`, () => {
      const { dateien, datei } = laufDateien(s);
      const ergebnis = s.wahlen.map((w) => {
        const code = s.probe!.replace('{wahl}', alsCode(w.text));
        const e: Ergebnis = JSON.parse(fuehreRobotAus(code, null, false, null, dateien ? JSON.stringify(dateien) : null, datei));
        return [w.text, w.richtig, e.status === 'ok'];
      });
      expect(ergebnis.filter(([, richtig, gruen]) => richtig !== gruen)).toEqual([]);
    });
  }
});

describe('Funde in Prüfungen', () => {
  it('F2: „Fehlender Schlüssel“ benennt den Denkfehler, die Daten passend zu machen', () => {
    const dict = lektionen.find((l) => l.id === 'dictionaries')!;
    const aufgabe = dict.einstufung.find((s) => s.slug === 'einstufung-fehlender-schluessel')!;
    const ueberschreibt = 'status = {"DEV": "gruen", "INT": "gelb"}\nstatus["PROD"] = "unbekannt"\nprint(status["PROD"])\n';
    const e = lauf(ueberschreibt, aufgabe.check);
    expect(e.status).toBe('nicht_bestanden');
    expect(e.meldung).toContain('Dein Code ändert die Daten');
  });
});

describe('runner.py: Robot Framework im Browser', () => {
  const zwei = '*** Test Cases ***\nGrün\n    Should Be Equal    INT    INT\n\nRot\n    Should Be Equal As Integers    1    2\n';

  it('führt echte Tests aus und liefert Konsole, Status und Keywords je Test', () => {
    const e = laufRobot(zwei, 'pruefe(len(tests) == 2)\npruefe(test("grün")["status"] == "PASS")\npruefe(test("Rot")["message"] == "1 != 2")\npruefe(benutzt(test("Rot"), "should be equal as integers"))\npruefe(rc == 1)');
    expect(e.status, e.meldung).toBe('bestanden');
    expect(e.ausgabe).toContain('2 tests, 1 passed, 1 failed');
    expect(e.ausgabe).not.toContain('/tmp/');
  });

  it('sperrt Optionen, die Dateien umleiten oder Code laden, auch abgekürzt (T8)', () => {
    const lauf = (befehl: string) => JSON.parse(fuehreRobotAus(zwei, 'pruefe(True)', false, befehl, null, 'tests.robot')) as Ergebnis;
    for (const befehl of ['robot --listen x tests.robot', 'robot --PreRunMod x tests.robot', 'robot -dergebnis tests.robot', 'robot --output x.xml tests.robot']) {
      expect(lauf(befehl).meldung, befehl).toMatch(/geht in der App nicht/);
    }
    expect(lauf('robot --loglevel DEBUG tests.robot').meldung ?? '').not.toMatch(/geht in der App nicht/);
  });

  it('wertet unerwartete Fehler im Prüf-Code als nicht bestanden, mit klarer Meldung (F124)', () => {
    const e = laufRobot(zwei, 'pruefe(test("Gibt es nicht")["status"] == "PASS")');
    expect(e.status).toBe('nicht_bestanden');
    expect(e.meldung).toMatch(/passt noch nicht zur Aufgabe/);
  });

  it('erkennt Tests ohne ausgeführte Prüfung und liest Argumente wie Robot (F123, F125)', () => {
    const code = '*** Test Cases ***\nOhne\n    Log    nur ein Log\n\nMit\n    ${x}=    Set Variable    1\n    BuiltIn.Should Be Equal    ${x}    1\n';
    const e = laufRobot(code, 'pruefe(ungeprueft() == ["Ohne"], str(ungeprueft()))\npruefe(argumente(test("Mit"), "should be equal") == [["${x}", "1"]], str(argumente(test("Mit"), "should be equal")))');
    expect(e.status, e.meldung).toBe('bestanden');
  });

  it('meldet Lücken, fehlende Tests und gescheiterte Prüfungen', () => {
    expect(laufRobot('*** Test Cases ***\nT\n    Log    ___\n', 'pruefe(True)')).toMatchObject({ status: 'luecke', zeile: 3 });
    expect(laufRobot('*** Variables ***\n${X}    1\n', 'pruefe(True)').status).toBe('fehler');
    expect(laufRobot(zwei, 'pruefe(test("Rot")["status"] == "PASS", "Rot ist rot")')).toMatchObject({ status: 'nicht_bestanden', meldung: 'Rot ist rot' });
  });

  it('Vorhersage und Karte: Ausgabe ist nur, was Log To Console schreibt; in der Konsole steht es mitten im Lauf', () => {
    const code = '*** Test Cases ***\nT\n    ${x}=    Set Variable    QA\n    Log To Console    Umgebung: ${x}\n    Log    nur im Log\n';
    expect(laufRobotAusgabe(code)).toMatchObject({ status: 'ok', ausgabe: 'Umgebung: QA\n' });
    expect(laufRobot(code).ausgabe).toContain('Umgebung: QA');
    expect(laufRobotAusgabe('*** Test Cases ***\nT\n    Log To Console    a\n    Fail    kaputt\n').status).toBe('fehler');
  });

  it('erklärt häufige Robot-Fehler auf Deutsch', () => {
    const unbekannt = laufRobot('*** Test Cases ***\nT\n    Should Be Equal ${x} INT\n', 'pruefe(tests[0]["status"] == "PASS", "Noch rot.")');
    expect(unbekannt.meldung).toMatch(/^Noch rot\. Robot kennt kein Keyword „Should Be Equal \$\{x\} INT“/);
    expect(laufRobot('*** Test Cases ***\nT\n    Log    ${fehlt}\n').meldung).toContain('Die Variable ${fehlt} gibt es an dieser Stelle nicht');
    expect(laufRobot('*** Test Cases ***\nT\n    Should Be Equal    1\n').meldung).toContain('„Should Be Equal“ erwartet 2 bis 10 Argumente, bekommt aber 1');
    expect(laufRobot('*** Test Cases ***\nT\n    [Timeout]    1 min\n    Log    x\n').meldung).toContain('[Timeout] geht im Browser nicht');
    expect(laufRobot('*** Settings ***\nLibrary    Process\n*** Test Cases ***\nT\n    Run Process    echo\n').meldung).toContain('Diese Library geht im Browser nicht');
  });

  it('mehrere Dateien: Resource-Datei, Variablendatei und Library liegen neben den Tests', () => {
    const mit = (code: string, dateien: Record<string, string>, datei = 'tests.robot'): Ergebnis =>
      JSON.parse(fuehreRobotAus(code, 'pruefe(all(t["status"] == "PASS" for t in tests), str([t["message"] for t in tests]))', false, null, JSON.stringify(dateien), datei));
    const tests = '*** Settings ***\nResource    keywords.resource\nVariables    umgebung.py\nLibrary    werkzeuge.py\n\n*** Test Cases ***\nT\n    Begrüße    ${UMGEBUNG}\n    ${n}=    Verdopple    21\n    Should Be Equal As Integers    ${n}    42\n';
    const dateien = {
      'keywords.resource': '*** Keywords ***\nBegrüße\n    [Arguments]    ${wer}\n    Should Be Equal    ${wer}    QA\n',
      'umgebung.py': 'UMGEBUNG = "QA"\n',
      'werkzeuge.py': 'def verdopple(zahl):\n    return int(zahl) * 2\n',
    };
    expect(mit(tests, dateien).status).toBe('bestanden');
    // Die Datei im Editor kann auch die Python-Datei sein; ein neuer Inhalt gilt sofort (kein altes Modul im Speicher).
    const { 'umgebung.py': _alt, ...ohne } = dateien;
    expect(mit('UMGEBUNG = "QA"\n', { ...ohne, 'tests.robot': tests }, 'umgebung.py').status).toBe('bestanden');
    expect(mit('UMGEBUNG = "INT"\n', { ...ohne, 'tests.robot': tests }, 'umgebung.py').status).toBe('nicht_bestanden');
  });

  it('ohne Prüfung zählt ein roter Test als Fehler, grün als ok', () => {
    expect(laufRobot(zwei)).toMatchObject({ status: 'fehler', meldung: '1 von 2 Tests rot. Rot: 1 != 2' });
    expect(laufRobot('*** Test Cases ***\nGrün\n    Log    hallo\n').status).toBe('ok');
  });

  it('findet Keywords auch in FOR und IF; ein Leerzeichen zu wenig ergibt ein unbekanntes Keyword', () => {
    const code = '*** Test Cases ***\nSchleife\n    FOR    ${i}    IN RANGE    2\n        IF    ${i} == 1\n            Log    eins\n        END\n    END\n\nEin Leerzeichen\n    Should Be Equal ${x} INT\n';
    const e = laufRobot(code, 'pruefe(benutzt(test("Schleife"), "Log"))\npruefe(not benutzt(test("Ein Leerzeichen"), "Should Be Equal"))\npruefe("No keyword with name" in test("Ein Leerzeichen")["message"])');
    expect(e.status, e.meldung).toBe('bestanden');
  });
});

describe('Robot Framework: ausgeliefertes Wheel', () => {
  // Hash von PyPI (pypi.org/pypi/robotframework/7.5.1/json). Neue Version: docs/architektur.md, Abschnitt Robot Framework.
  const SHA256 = 'a46196098d92a30cb8b68c426d8d9a35b048d7936fc2cd9959b8c5c6f57524c8';

  it('genau ein Wheel, unverändert von PyPI, und der Worker lädt genau dieses und den Übungsbrowser', () => {
    expect(readdirSync(join(WURZEL, 'static/robot')).sort()).toEqual(['Uebungsbrowser.py', ROBOT_WHEEL]);
    expect(readFileSync(join(WURZEL, 'static/py-worker.mjs'), 'utf8')).toContain('robot/Uebungsbrowser.py');
    const inhalt = readFileSync(join(WURZEL, 'static/robot', ROBOT_WHEEL));
    expect(createHash('sha256').update(inhalt).digest('hex')).toBe(SHA256);
    expect(readFileSync(join(WURZEL, 'static/py-worker.mjs'), 'utf8')).toContain(`const ROBOT_WHEEL = '${ROBOT_WHEEL}';`);
  });
});

describe('Übungsbrowser: Nachbildung der Browser Library für Übungsseiten', () => {
  const seite = '<html><head><title>Shop</title></head><body><h1>Anmelden</h1><form id="f"><input id="b"><button class="btn" data-testid="los">Anmelden</button><button class="btn">Hilfe</button></form><p id="gruss" data-erscheint-nach="css=[data-testid=&quot;los&quot;]" data-verzoegerung="300">Hallo</p></body></html>';
  const lauf = (schritte: string) =>
    JSON.parse(
      fuehreRobotAus(`*** Settings ***\nLibrary    Uebungsbrowser    timeout=1s\n\n*** Test Cases ***\nT\n    New Page    seite.html\n${schritte}\n`, null, false, null, JSON.stringify({ 'seite.html': seite }), 'tests.robot'),
    ) as Ergebnis;

  it('handelt und prüft wie die Browser Library, wartet auf nachgeladene Elemente', () => {
    const e = lauf('    Get Title    ==    Shop\n    Fill Text    id=b    anna\n    Get Text    id=b    ==    anna\n    Click    css=[data-testid="los"]\n    Get Text    id=gruss    ==    Hallo\n    Get Element Count    css=.btn    ==    2\n    Get Text    id=f >> "Anmelden"    ==    Anmelden');
    expect(e.status, e.meldung).toBe('ok');
  });

  it('strikter Modus, Prüfung mit Meldung wie im Original, kein XPath, deutsche Hinweise', () => {
    // Meldungen wie die echte Browser Library 21 (am 25.12.2026 mit denselben Fällen verglichen, Plan-Dokument F57).
    const strikt = lauf('    Click    css=.btn').meldung;
    expect(strikt).toContain("Error: locator.click: Error: strict mode violation: locator('.btn') resolved to 2 elements:");
    expect(strikt).toContain('Der Selektor .btn passt auf 2 Elemente');
    expect(lauf('    Wait For Elements State    css=.btn    visible').meldung).toContain('locator.waitFor: Error: strict mode violation');
    expect(lauf('    Get Text    css=h1    ==    Login').meldung).toContain("Text 'Anmelden' (str) should be 'Login' (str)");
    expect(lauf('    Click    //button').meldung).toContain('XPath geht im Übungsbrowser nicht');
    const zeit = lauf('    Click    id=fehlt').meldung;
    expect(zeit).toContain("TimeoutError: locator.click: Timeout 1000ms exceeded.");
    expect(zeit).toContain('Nach 1 s war id=fehlt noch nicht da');
    expect(lauf('    Get Element Count    css=#gruss    ==    1').meldung).toContain("Element count for selector `css=#gruss` is '0' (int) should be '1' (int)");
    expect(lauf('    Get Text    css=form >> text=Hilfe    ==    Hilfe').status).toBe('ok');
  });
});

describe('Übungsseiten reagieren auf Eingaben, Prüfungen auf mehreren Seiten', () => {
  const seite =
    '<html><head><title>Shop</title></head><body><strong id="summe" data-text-nach="id=einloesen" data-nur-wenn="code=SOMMER" data-neuer-text="42 EUR">52 EUR</strong>' +
    '<input id="code"><button id="einloesen">Einlösen</button><p id="hinweis" data-erscheint-nach="id=einloesen" data-nur-wenn="code!=SOMMER">Diesen Code gibt es nicht.</p></body></html>';
  const check =
    'pruefe(alle_gruen(), f"Noch rot: {rote()}")\n' +
    'pruefe("Gutschein" in rote_auf("seite.html", {"42 EUR": "52 EUR"}), "Bleibt grün, obwohl die Seite den Gutschein nicht abzieht.")\n' +
    'pruefe("Gutschein" in rote_auf("seite.html", {"code=SOMMER": "code=WINTER"}), "Prüft den Code nicht.")';
  const lauf = (schritte: string, pruefung = check) =>
    JSON.parse(
      fuehreRobotAus(`*** Settings ***\nLibrary    Uebungsbrowser    timeout=1s\n\n*** Test Cases ***\nGutschein\n    New Page    seite.html\n${schritte}\n`, pruefung, false, null, JSON.stringify({ 'seite.html': seite }), 'tests.robot'),
    ) as Ergebnis;

  it('nimmt an, was den Fehler der Seite findet, und lehnt ab, was nichts eingibt oder nichts prüft', () => {
    const gut = lauf('    Fill Text    id=code    SOMMER\n    Click    id=einloesen\n    Get Text    id=summe    ==    42 EUR');
    expect(gut.status, gut.meldung).toBe('bestanden');
    // Das Log gehört zum ersten Lauf auf der richtigen Seite.
    expect(gut.log!.map((t) => t.status)).toEqual(['PASS']);
    expect(lauf('    Click    id=einloesen\n    Get Text    id=summe    ==    42 EUR').meldung).toContain("Noch rot: „Gutschein“ (Text '52 EUR' (str) should be '42 EUR' (str))");
    expect(lauf('    Fill Text    id=code    X\n    Click    id=einloesen\n    Get Text    id=hinweis    contains    gibt es nicht').meldung).toContain('Bleibt grün');
    expect(lauf('    Fill Text    id=code    SOMMER\n    Click    id=einloesen').meldung).toContain('Bleibt grün');
  });

  it('setzt Feldwerte in den Text ein, der nach dem Klick erscheint', () => {
    const konto = '<html><body><input id="benutzer"><button id="los">Los</button><p id="gruss" data-erscheint-nach="id=los">Hallo {benutzer}</p></body></html>';
    const e = JSON.parse(
      fuehreRobotAus(
        '*** Settings ***\nLibrary    Uebungsbrowser    timeout=1s\n\n*** Test Cases ***\nT\n    New Page    konto.html\n    Fill Text    id=benutzer    ben\n    Click    id=los\n    Get Text    id=gruss    ==    Hallo ben\n    Fill Text    id=benutzer    anna\n    Click    id=los\n    Get Text    id=gruss    ==    Hallo anna\n',
        'pruefe(alle_gruen(), rote())', false, null, JSON.stringify({ 'konto.html': konto }), 'tests.robot',
      ),
    ) as Ergebnis;
    expect(e.status, e.meldung).toBe('bestanden');
  });

  it('Befehl ohne Anführungszeichen um einen Namen mit Leerzeichen: Der Hinweis nennt genau das', () => {
    const mit = (befehl: string) => JSON.parse(fuehreRobotAus('*** Test Cases ***\nAnmelden als Admin\n    Log    x\n', 'pruefe(alle_gruen())', false, befehl)) as Ergebnis;
    expect(mit('robot --test Anmelden als Admin tests.robot').meldung).toBe('Enthält ein Name Leerzeichen, gehört er in Anführungszeichen: --test "Anmelden als Admin"');
    expect(mit('robot --test "Anmelden als Admin" --loglevel DEBUG tests.robot').status).toBe('bestanden');
    expect(mit('robot --dryrun tests.robot').status).toBe('bestanden');
  });

  it('Listen in Meldungen stehen als Text, nicht als Python-Liste', () => {
    expect(lauf('    Log    x', 'pruefe(False, f"Gelaufen: {namen()}. Ohne Prüfung: {ungeprueft()}. Rot: {rote()}.")').meldung).toBe(
      'Gelaufen: „Gutschein“. Ohne Prüfung: „Gutschein“. Rot: keiner.',
    );
  });
});

describe('runner.py', () => {
  it('Zwei Leerzeichen durch print("Text: ", wert): Hinweis hängt an jeder fehlgeschlagenen Prüfung', () => {
    const check = 'pruefe("Tests: 12" in ausgabe.splitlines(), "Die Zeile fehlt noch.")';
    const e = lauf('t = 12\nprint("Tests: ", t)\n', check);
    expect(e.status).toBe('nicht_bestanden');
    expect(e.meldung).toContain('zwei Leerzeichen');
    // Ohne Leerzeichen vor dem Komma kein Hinweis.
    expect(lauf('t = 11\nprint("Tests:", t)\n', check).meldung).not.toContain('Leerzeichen');
  });

  it('Speicher voll: deutscher Hinweis statt leerem MemoryError (O6)', () => {
    const e = lauf('raise MemoryError\n');
    expect(e.status).toBe('fehler');
    expect(e.meldung).toContain('Der Speicher ist voll');
  });

  it('Rechnen mit None: Der Hinweis nennt das fehlende return, nicht int() oder str() (F41)', () => {
    const ohneReturn = 'def summe(a, b):\n    a + b\n\nprint(summe(1, 2) + 1)\n';
    for (const code of [ohneReturn, 'x = None\nprint("Wert: " + x)\n', 'def liste():\n    pass\nfor e in liste():\n    print(e)\n']) {
      const e = lauf(code);
      expect(e.status).toBe('fehler');
      expect(e.meldung, code).toContain('return');
      expect(e.meldung, code).not.toContain('int()');
    }
    // Ohne None bleibt der bisherige Hinweis.
    expect(lauf('print(1 + "2")\n').meldung).toContain('Text und Zahl');
  });

  it('erkennt offene Lücken mit Zeilennummer', () => {
    const e = lauf('x = 1\ny = ___\n');
    expect(e.status).toBe('luecke');
    expect(e.zeile).toBe(2);
  });

  it('logging gibt bei jedem Lauf aus, auch nach basicConfig in einem früheren Lauf', () => {
    const code = 'import logging\nlogging.basicConfig(level=logging.INFO, format="%(levelname)s %(message)s")\nlogging.info("los")\n';
    expect(lauf(code).ausgabe).toBe('INFO los\n');
    expect(lauf(code).ausgabe).toBe('INFO los\n');
    // Ohne eigene Einrichtung gilt wieder der Standard: WARNING und das Format LEVEL:name:Text.
    expect(lauf('import logging\nlogging.info("leise")\nlogging.warning("laut")\n').ausgabe).toBe('WARNING:root:laut\n');
    const geprueft = lauf(code, 'pruefe(nochmal().ausgabe == "INFO los\\n", "nochmal sieht die Log-Ausgabe")');
    expect(geprueft.status).toBe('bestanden');
  });

  it('sys.exit beendet den Lauf ohne Fehler, in der Prüfung ohne Absturz', () => {
    const e = lauf('import sys\nprint("vorher")\nsys.exit(1)\nprint("nachher")\n');
    expect(e.status).toBe('ok');
    expect(e.ausgabe).toBe('vorher\n');
    const p = lauf('import sys\ndef ende():\n    sys.exit(2)\n', 'ende()');
    expect(p.status).toBe('nicht_bestanden');
    expect(p.meldung).toContain('sys.exit()');
  });

  it('meldet Syntaxfehler mit Zeile', () => {
    const e = lauf('if True\n    print(1)\n');
    expect(e.status).toBe('fehler');
    expect(e.zeile).toBe(1);
    expect(e.meldung).toContain('Syntaxfehler');
  });

  it('meldet Laufzeitfehler mit Traceback aus dem eigenen Code', () => {
    const e = lauf('print("vorher")\nd = {}\nd["x"] += 1\n');
    expect(e.status).toBe('fehler');
    expect(e.ausgabe).toBe('vorher\n');
    expect(e.zeile).toBe(3);
    expect(e.traceback).toContain('<dein_code>');
    expect(e.traceback).toContain('KeyError');
    expect(e.traceback).not.toContain('runner.py');
  });

  it('benennt häufige Syntaxfehler gezielt: schräge Anführungszeichen, fehlendes Schlusszeichen, offene Klammer, = statt == (F105)', () => {
    expect(lauf('print(„Anmelden“)').meldung).toBe('Syntaxfehler in Zeile 1: schräge Anführungszeichen, etwa aus Word oder Teams. Python kennt nur gerade: Tippe " oder \' im Editor neu.');
    expect(lauf('print("a")\nprint("Test fertig)').meldung).toBe('Syntaxfehler in Zeile 2: Am Ende eines Textes fehlt das Anführungszeichen. Anfang und Ende müssen zusammenpassen.');
    expect(lauf('print("Test bestanden"').meldung).toBe('Syntaxfehler in Zeile 1: Die schließende Klammer ) fehlt. Jede öffnende Klammer braucht eine schließende.');
    expect(lauf('port = 1\nif port = 8443:\n    print(1)').meldung).toBe('Syntaxfehler in Zeile 2: = statt ==. Zum Vergleichen schreibst du zwei Gleichheitszeichen.');
    expect(lauf('print(1))').meldung).toMatch(/^Syntaxfehler in Zeile 1\. Prüfe Klammern/);
  });

  it('erklärt UnboundLocalError mit dem Namen statt „None ist nicht definiert“', () => {
    const e = lauf('fehler = 0\n\ndef melde():\n    fehler = fehler + 1\n\nmelde()\n');
    expect(e.status).toBe('fehler');
    expect(e.zeile).toBe(4);
    expect(e.meldung).toContain('`fehler` wird gelesen, bevor die Funktion ihr einen Wert gibt');
    expect(e.meldung).not.toContain('None');
    expect(e.traceback).toContain('UnboundLocalError');
  });

  it('nennt bei Laufzeitfehlern die Zeile und Pythons Vorschlag für Tippfehler (F133)', () => {
    const e = lauf('name = "Team"\nPrint(name)\n');
    expect(e.status).toBe('fehler');
    expect(e.meldung).toBe('Zeile 2: `Print` ist nicht definiert. Meintest du `print`?');
    expect(lauf('wert = 1\nprint(unbekannt_xyz)\n').meldung).toBe('Zeile 2: `unbekannt_xyz` ist nicht definiert. Tippfehler, oder wird der Name erst später angelegt?');
  });

  it('meldet fehlende Namen aus der Prüfung', () => {
    const e = lauf('x = 1', 'pruefe(gesucht() == 1)');
    expect(e.status).toBe('nicht_bestanden');
    expect(e.meldung).toContain('`gesucht`');
  });

  it('meldet Abstürze bei versteckten Testfällen mit Zeile im eigenen Code', () => {
    const e = lauf('def f(xs):\n    return xs[0]\n', 'pruefe(f([]) is None)');
    expect(e.status).toBe('nicht_bestanden');
    expect(e.zeile).toBe(2);
  });

  it('begrenzt sehr lange Ausgaben', () => {
    const e = lauf('for i in range(100000):\n    print(i)\n');
    expect(e.status).toBe('ok');
    expect(e.ausgabe.length).toBeLessThan(21_000);
    expect(e.ausgabe).toContain('abgeschnitten');
  });

  it('nochmal() führt den Code mit anderen Daten erneut aus', () => {
    const code = 'preise = {"a": 1}\nsumme = preise["a"] * 2\nprint(summe)';
    const ok = lauf(code, 'pruefe(nochmal(preise={"a": 5}).summe == 10)');
    expect(ok.status).toBe('bestanden');
    const fest = lauf('preise = {"a": 1}\nsumme = 2\nprint(summe)', 'pruefe(nochmal(preise={"a": 5}).summe == 10, "fest verdrahtet")');
    expect(fest).toMatchObject({ status: 'nicht_bestanden', meldung: 'fest verdrahtet' });
  });

  it('nochmal() ersetzt nur die erste Zuweisung, spätere rechnen mit dem neuen Wert weiter', () => {
    const code = 'name = "login"\nname = name.upper()\nprint(name)';
    const e = lauf(code, 'pruefe(nochmal(name="abmelden").ausgabe == "ABMELDEN\\n", "neu zugewiesen")');
    expect(e.status).toBe('bestanden');
    // Wer den Wert später fest überschreibt, fällt weiter durch.
    const fest = lauf('name = "login"\nname = "LOGIN"\nprint(name)', 'pruefe(nochmal(name="abmelden").ausgabe == "ABMELDEN\\n", "fest")');
    expect(fest).toMatchObject({ status: 'nicht_bestanden', meldung: 'fest' });
  });

  it('erklärt die häufigsten Typ- und Wertfehler auf Deutsch, die Originalmeldung bleibt im Traceback', () => {
    const plus = lauf('port = 8443\nprint("Port: " + port)\n');
    expect(plus.meldung).toContain('Text und Zahl lassen sich nicht mit + verbinden');
    expect(plus.traceback).toContain('can only concatenate str');
    expect(lauf('x = 2.5 * "3"').meldung).toContain('Text lässt sich nur mit einer ganzen Zahl malnehmen');
    const wert = lauf('ms = int("1234.567")');
    expect(wert.meldung).toBe("Zeile 1: Wertfehler: int() kann '1234.567' nicht in eine ganze Zahl umwandeln. Steht ein Punkt drin, erst float(), dann int().");
    expect(wert.traceback).toContain('ValueError');
    expect(lauf('float("abc")').meldung).toContain("float() kann 'abc' nicht in eine Kommazahl umwandeln");
    expect(lauf('x = "a" - 1').meldung).toContain('Die Rechnung mit - geht nicht: links Text (str), rechts ganze Zahl (int)');
    // Unbekannte Muster: Originalmeldung statt falscher Übersetzung.
    expect(lauf('x = [] + 1').meldung).toBe('Zeile 1: Typfehler: can only concatenate list (not "int") to list');
  });

  it('erklärt typische Listenfehler auf Deutsch', () => {
    expect(lauf('x = [1, 2, 3]\nprint(x[3])').meldung).toContain('Python zählt ab 0');
    expect(lauf('x = "abc"\nprint(x[5])').meldung).toContain('im Text nicht');
    expect(lauf('x = []\nx.pop()').meldung).toContain('Die Liste ist leer');
    expect(lauf('x = ["a"]\nx.remove("b")').meldung).toContain('.remove() findet den Eintrag nicht');
    expect(lauf('x = [2, 1]\ny = x.sort()\ny.reverse()').meldung).toContain('liefern None zurück');
    expect(lauf('x = [2, 1]\ny = x.sort()\nprint(y[0])').meldung).toContain('liefern None zurück');
    expect(lauf('x = [2, 1]\nprint(x["0"])').meldung).toContain('muss eine ganze Zahl sein');
  });

  it('erklärt typische Fehler mit Tupeln, Sets und verschachtelten Daten auf Deutsch', () => {
    expect(lauf('ziel = ("a", 1)\nziel[1] = 2').meldung).toContain('Ein Tupel lässt sich nach dem Anlegen nicht ändern');
    expect(lauf('ziel = ("a", 1)\nziel.append(2)').meldung).toContain('Ein Tupel lässt sich nicht ändern');
    expect(lauf('s = {1}\nprint(s[0])').meldung).toContain('Ein Set hat keine Reihenfolge');
    expect(lauf('s = {1}\ns.append(2)').meldung).toContain('mit .add()');
    expect(lauf('s = {[1]}').meldung).toContain('Eine Liste kann weder Schlüssel eines Dictionarys noch Eintrag eines Sets sein, weil sie');
    expect(lauf('d = {"INT": {"port": 1}}\nprint(d["port"])').meldung).toContain('die falsche Ebene');
    expect(lauf('l = [{"name": "a"}]\nprint(l["name"])').meldung).toContain('Liste von Dictionaries');
    expect(lauf('a, b = "800".split("x")').meldung).toContain('links stehen 2 Namen, rechts kommen nur 1 Wert.');
    expect(lauf('a, b = (1, 2, 3)').meldung).toContain('rechts kommen mehr Werte');
    expect(lauf('"a".gibtsnicht()').meldung).toContain('Dieses Attribut oder diese Methode gibt es nicht');
  });

  it('nochmal() meldet, wenn die Datenzeile fehlt', () => {
    const e = lauf('print(1)', 'nochmal(preise={})');
    expect(e.status).toBe('nicht_bestanden');
    expect(e.meldung).toContain('preise = ...');
  });

  it('lehnt input() verständlich ab', () => {
    const e = lauf('name = input("Name? ")');
    expect(e.status).toBe('fehler');
    expect(e.meldung).toContain('input()');
  });
});

describe('Vorhersage-Vergleich', () => {
  it('toleriert Anführungszeichen und Leerzeichen am Rand', async () => {
    const { vergleicheVorhersage } = await import('../../src/lib/lektion');
    expect(vergleicheVorhersage("'gelb'\n3  ", 'gelb\n3\n')).toMatchObject({ richtig: true });
    expect(vergleicheVorhersage('gelb\n3', 'gelb\n3').hinweis).toBeUndefined();
  });

  it('toleriert bei Listen die Schreibweise der Anführungszeichen und Leerzeichen, nicht den Inhalt', async () => {
    const { vergleicheVorhersage } = await import('../../src/lib/lektion');
    const ausgabe = "['b', 'c']\n3\n";
    for (const v of ['["b", "c"]\n3', '[b, c]\n3', "['b','c']\n3"]) {
      expect(vergleicheVorhersage(v, ausgabe), v).toMatchObject({ richtig: true, hinweis: expect.stringContaining("['b', 'c']") });
    }
    expect(vergleicheVorhersage('Letzte: ["b", "c"]', "Letzte: ['b', 'c']").richtig).toBe(true);
    expect(vergleicheVorhersage("{'port': 8443}", "{'port': 8443}").richtig).toBe(true);
    expect(vergleicheVorhersage('{port:8443}', "{'port': 8443}").richtig).toBe(true);
    // Außerhalb der Klammern bleibt der Vergleich genau.
    expect(vergleicheVorhersage('Letzte:[b, c]', "Letzte: ['b', 'c']").richtig).toBe(false);
    expect(vergleicheVorhersage('[b, c, d]\n3', ausgabe).richtig).toBe(false);
    expect(vergleicheVorhersage('[c, b]\n3', ausgabe).richtig).toBe(false);
    // Denkfehler greifen auch, wenn die Liste anders geschrieben ist.
    const df = vergleicheVorhersage('["b", "c", "d"]', "['b', 'c']", [{ antwort: "['b', 'c', 'd']", erklaerung: 'Ende gehört nicht dazu' }]);
    expect(df).toMatchObject({ richtig: false, denkfehler: { erklaerung: 'Ende gehört nicht dazu' } });
  });

  it('gibt bei JSON-Ausgaben den passenden Hinweis zu doppelten Anführungszeichen', async () => {
    const { vergleicheVorhersage } = await import('../../src/lib/lektion');
    const v = vergleicheVorhersage("{'name': 'anna', 'admin': false}", '{"name": "anna", "admin": false}');
    expect(v).toMatchObject({ richtig: true, hinweis: expect.stringContaining('JSON') });
    expect(vergleicheVorhersage('[b, c]', "['b', 'c']").hinweis).toContain("['b', 'c']");
  });

  it('erkennt hinterlegte Denkfehler', async () => {
    const { vergleicheVorhersage } = await import('../../src/lib/lektion');
    const v = vergleicheVorhersage('gruen\n6', 'gruen\n3', [{ antwort: 'gruen\n6', erklaerung: 'len zählt Paare' }]);
    expect(v).toMatchObject({ richtig: false, denkfehler: { erklaerung: 'len zählt Paare' } });
  });
});

describe('Konzept-Analyse', () => {
  it('erkennt Tupel, Sets und Verschachtelung', () => {
    expect(konzepteVon('s = set(["a", "a"])')).toContain('sets');
    expect(konzepteVon('host, port = ("x", 1)')).toContain('tupel');
    expect(konzepteVon('host, port = ("x", 1)')).not.toContain('verschachtelt');
    expect(konzepteVon('d = {"INT": {"port": 1}}')).toContain('verschachtelt');
    expect(konzepteVon('print(d["INT"]["port"])')).toContain('verschachtelt');
    expect(konzepteVon('l = [(1, 2)]')).toContain('verschachtelt');
    expect(konzepteVon('print(l[0], d["INT"])')).not.toContain('verschachtelt');
  });

  it('trennt Mitgliedschaft (in, Block 2) von Vergleichen (Block 3)', () => {
    expect(konzepteVon('print("QA" in ["DEV"])')).toContain('in');
    expect(konzepteVon('print("QA" in ["DEV"])')).not.toContain('vergleiche');
    expect(konzepteVon('print(3 not in [1])')).toContain('in');
    expect(konzepteVon('print(1 < 2)')).toEqual(expect.arrayContaining(['vergleiche']));
    expect(konzepteVon('print(1 < 2)')).not.toContain('in');
  });

  it('erkennt Schleifen und Funktionen', () => {
    expect(konzepteVon('def f(x):\n    for i in x:\n        pass\n    return 1')).toEqual(
      expect.arrayContaining(['funktionen', 'for', 'return']),
    );
  });

  it('überspringt absichtlich kaputten Startcode', () => {
    expect(konzepteVon('print("Test fertig)')).toEqual([]);
  });

  it('erkennt Dictionary-Zugriff und .get()', () => {
    expect(konzepteVon('d = {"a": 1}\nprint(d["a"], d.get("b", 0))')).toEqual(
      expect.arrayContaining(['dict', 'index', 'get', 'print', 'variablen']),
    );
  });
});

describe('Konzept-Analyse ab Block 4', () => {
  it('erkennt Parameter an Standardwerten und Argumenten mit Namen, nicht an einfachen Parametern', () => {
    expect(konzepteVon('def f(x):\n    return x')).not.toContain('parameter');
    expect(konzepteVon('def f(x, n=3):\n    return x')).toContain('parameter');
    expect(konzepteVon('f(1, n=2)')).toContain('parameter');
  });

  it('erkennt eigene Module, Schreiben in Dateien und JSON', () => {
    expect(konzepteVon('if __name__ == "__main__":\n    print(1)')).toContain('eigene-module');
    expect(konzepteVon('with open("a.txt", "w") as d:\n    d.write("x")')).toEqual(expect.arrayContaining(['dateien', 'dateien-schreiben', 'with']));
    expect(konzepteVon('with open("a.txt") as d:\n    print(d.read())')).not.toContain('dateien-schreiben');
    expect(konzepteVon('import json\nprint(json.loads("{}"))')).toEqual(expect.arrayContaining(['json', 'module']));
  });

  it('erkennt Methoden, Zustand und Datenklassen', () => {
    const nurInit = 'class A:\n    def __init__(self, x):\n        self.x = x';
    expect(konzepteVon(nurInit)).toContain('klassen');
    expect(konzepteVon(nurInit).filter((k) => ['self', 'zustand'].includes(k))).toEqual([]);
    const methode = 'class A:\n    def __init__(self):\n        self.n = 0\n    def zeige(self):\n        return self.n';
    expect(konzepteVon(methode)).toContain('self');
    expect(konzepteVon(methode)).not.toContain('zustand');
    expect(konzepteVon(methode.replace('return self.n', 'self.n += 1'))).toContain('zustand');
    expect(konzepteVon('from dataclasses import dataclass\n@dataclass\nclass A:\n    x: int')).toContain('klassen-design');
  });

  it('erkennt logging und sys.prefix', () => {
    expect(konzepteVon('import logging\nlogging.warning("x")')).toContain('debugging');
    expect(konzepteVon('import sys\nprint(sys.prefix != sys.base_prefix)')).toContain('venv');
  });
});
