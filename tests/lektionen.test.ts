// Prüft Lehrplan und Lektionen gegen die echte Python-Runtime (Pyodide unter Node,
// derselbe runner.py wie im Browser). Läuft in der GitLab-Pipeline vor dem Deploy.
//
//   Lehrplan:  jedes Konzept wird genau einmal eingeführt
//   Lektion:   braucht nur Konzepte aus früheren Lektionen; der gezeigte Code nutzt
//              nur braucht + fuehrt_ein (per AST geprüft)
//   Aufgaben:  Musterlösung besteht, jede Startcode-Variante besteht NICHT
//   Vorhersage: Code läuft fehlerfrei
import { readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { loadPyodide } from 'pyodide';
import { beforeAll, describe, expect, it } from 'vitest';
import { alleStarts, istAufgabe, parseLektion, type Lektion } from '../src/lib/lektion';

interface Ergebnis {
  status: string;
  ausgabe: string;
  meldung: string;
  traceback: string;
  zeile: number | null;
}
interface Lehrplan {
  konzepte: Record<string, string>;
  bloecke: { stufe: number; block: number; titel: string; lektionen: { id: string; titel: string; fuehrt_ein: string[] }[] }[];
}

const WURZEL = join(__dirname, '..');
const lehrplan: Lehrplan = JSON.parse(readFileSync(join(WURZEL, 'lessons/lehrplan.json'), 'utf8'));
const planLektionen = lehrplan.bloecke.flatMap((b) => b.lektionen);

function markdownDateien(ordner: string): string[] {
  return readdirSync(ordner, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? markdownDateien(join(ordner, e.name)) : e.name.endsWith('.md') ? [join(ordner, e.name)] : [],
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

/** Aller Python-Code, den Lernende in einer Lektion sehen. */
function gezeigterCode(lektion: Lektion): { wo: string; code: string }[] {
  return lektion.schritte.flatMap((s) => {
    const beispiele = [...`${s.text}\n${s.hintergrund ?? ''}`.matchAll(/```python\n([\s\S]*?)\n```/g)].map((m) => m[1]);
    const teile = [
      ...beispiele.map((code) => ({ wo: 'Beispiel', code })),
      ...(s.code ? [{ wo: 'code', code: s.code }] : []),
      ...(istAufgabe(s.typ) ? alleStarts(s).map((code) => ({ wo: 'start', code })) : []),
      ...(s.loesung ? [{ wo: 'loesung', code: s.loesung }] : []),
    ];
    return teile.map((t) => ({ wo: `${s.titel} (${t.wo})`, code: t.code }));
  });
}

let fuehreAus: (code: string, check: string | null) => string;
let konzepteVon: (code: string) => string[];
let alleKonzeptNamen: string[];
const lauf = (code: string, check?: string): Ergebnis => JSON.parse(fuehreAus(code, check ?? null));

beforeAll(async () => {
  const pyodide = await loadPyodide();
  pyodide.FS.writeFile('runner.py', readFileSync(join(WURZEL, 'static/runner.py'), 'utf8'));
  pyodide.FS.writeFile('konzepte.py', readFileSync(join(WURZEL, 'tests/konzepte.py'), 'utf8'));
  fuehreAus = pyodide.pyimport('runner').fuehre_aus;
  const k = pyodide.pyimport('konzepte');
  konzepteVon = (code) => JSON.parse(k.konzepte(code));
  alleKonzeptNamen = JSON.parse(k.alle_namen());
});

describe('Lehrplan', () => {
  it('Lektions-IDs sind eindeutig', () => {
    const ids = planLektionen.map((l) => l.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('jedes Konzept wird genau einmal eingeführt und ist im Verzeichnis', () => {
    const eingefuehrt = planLektionen.flatMap((l) => l.fuehrt_ein);
    expect(eingefuehrt.filter((k, i) => eingefuehrt.indexOf(k) !== i), 'doppelt eingeführt').toEqual([]);
    expect(eingefuehrt.filter((k) => !(k in lehrplan.konzepte)), 'fehlt in "konzepte"').toEqual([]);
  });

  it('die Code-Analyse kennt nur Konzepte aus dem Lehrplan', () => {
    const unbekannt = alleKonzeptNamen.filter((k) => k !== 'input' && !(k in lehrplan.konzepte));
    expect(unbekannt).toEqual([]);
  });
});

for (const lektion of lektionen) {
  describe(`${lektion.id} (${lektion.quelle})`, () => {
    const plan = planLektionen.find((l) => l.id === lektion.id);

    it('steht im Lehrplan mit denselben neuen Konzepten', () => {
      expect(plan, `${lektion.id} fehlt in lessons/lehrplan.json`).toBeDefined();
      expect([...lektion.fuehrtEin].sort()).toEqual([...plan!.fuehrt_ein].sort());
    });

    it('braucht nur Konzepte aus früheren Lektionen', () => {
      const vorher = bekanntVor(lektion.id);
      expect(lektion.braucht.filter((k) => !vorher.has(k))).toEqual([]);
    });

    it('der gezeigte Code nutzt nur braucht + fuehrt_ein', () => {
      const erlaubt = new Set([...lektion.braucht, ...lektion.fuehrtEin]);
      const verstoesse = gezeigterCode(lektion).flatMap(({ wo, code }) =>
        konzepteVon(code)
          .filter((k) => !erlaubt.has(k))
          .map((k) => `${wo}: ${k}`),
      );
      expect(verstoesse, 'Konzept noch nicht eingeführt (oder in braucht ergänzen)').toEqual([]);
    });

    for (const schritt of lektion.schritte) {
      if (schritt.typ === 'vorhersage') {
        it(`${schritt.titel}: Code läuft fehlerfrei`, () => {
          const e = lauf(schritt.code!);
          expect(e.status, e.traceback).toBe('ok');
          expect(e.ausgabe.trim()).not.toBe('');
        });
      }
      if (istAufgabe(schritt.typ)) {
        it(`${schritt.titel}: Musterlösung besteht`, () => {
          const e = lauf(schritt.loesung!, schritt.check);
          expect(e.status, `${e.meldung}\n${e.traceback}`).toBe('bestanden');
        });
        for (const [i, start] of alleStarts(schritt).entries()) {
          it(`${schritt.titel}: Startcode-Variante ${i + 1} besteht nicht`, () => {
            expect(lauf(start, schritt.check).status).not.toBe('bestanden');
          });
        }
      }
    }
  });
}

describe('runner.py', () => {
  it('erkennt offene Lücken mit Zeilennummer', () => {
    const e = lauf('x = 1\ny = ___\n');
    expect(e.status).toBe('luecke');
    expect(e.zeile).toBe(2);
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

  it('lehnt input() verständlich ab', () => {
    const e = lauf('name = input("Name? ")');
    expect(e.status).toBe('fehler');
    expect(e.meldung).toContain('input()');
  });
});

describe('Konzept-Analyse', () => {
  it('erkennt Schleifen und Funktionen', () => {
    expect(konzepteVon('def f(x):\n    for i in x:\n        pass\n    return 1')).toEqual(
      expect.arrayContaining(['funktionen', 'for', 'return']),
    );
  });

  it('erkennt Dictionary-Zugriff und .get()', () => {
    expect(konzepteVon('d = {"a": 1}\nprint(d["a"], d.get("b", 0))')).toEqual(
      expect.arrayContaining(['dict', 'index', 'get', 'print', 'variablen']),
    );
  });
});
