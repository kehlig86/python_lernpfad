import { describe, expect, it } from 'vitest';
import type { LektionStand, SchrittStand } from '../../src/lib/fortschritt';
import { istUeberspringbar, praxisproben } from '../../src/lib/einstufung';
import { lektionen } from '../../src/lib/lektionen';
import { parseLektion } from '../../src/lib/lektion';
import { geloest, weiche } from '../../src/lib/weiche';

// Weiche am Ende von Etappe 1 (F46): Empfehlung aus den Aufgaben des Etappen-Abschlusses.
const abschluss = lektionen.find((l) => l.id === 'abschluss-etappe-1')!;
const aufgaben = abschluss.schritte.filter((s) => s.block);

function stand(pro: Record<string, Partial<SchrittStand>>): LektionStand {
  return { schritte: Object.fromEntries(Object.entries(pro).map(([slug, s]) => [slug, { erledigt: true, versuche: 1, ...s }])) };
}

const alleGut = Object.fromEntries(aufgaben.map((s) => [s.slug, s.typ === 'frage' ? { vorhersageRichtig: true } : {}]));

describe('Weiche am Ende einer Etappe (F46)', () => {
  it('der Abschluss von Etappe 1 prüft jeden Block der Etappe, in Lernreihenfolge', () => {
    expect(abschluss.etappenAbschluss).toBe(true);
    const w = weiche(abschluss, undefined)!;
    expect(w.bloecke.map((b) => b.block.id)).toEqual(['wie-python-tickt', 'dein-erster-robot-test', 'datenstrukturen', 'erste-tests']);
    expect(w.bereit).toBe(false);
  });

  it('alles gelöst: bereit, nichts zu wiederholen', () => {
    const w = weiche(abschluss, stand(alleGut))!;
    expect([w.bereit, w.wiederholen]).toEqual([true, null]);
    expect(w.bloecke.every((b) => b.geloest === b.aufgaben)).toBe(true);
  });

  it('Musterlösung, zu viele Fehlversuche oder eine falsche Antwort: der erste betroffene Block wird empfohlen', () => {
    const [python, daten] = ['wie-python-tickt', 'datenstrukturen'].map((b) => aufgaben.find((s) => s.block === b)!);
    expect(weiche(abschluss, stand({ ...alleGut, [daten.slug]: { mitLoesung: true } }))!.wiederholen?.id).toBe('datenstrukturen');
    expect(weiche(abschluss, stand({ ...alleGut, [python.slug]: { versuche: 10 } }))!.wiederholen?.id).toBe('wie-python-tickt');
    const frage = aufgaben.find((s) => s.typ === 'frage')!;
    expect(weiche(abschluss, stand({ ...alleGut, [frage.slug]: { vorhersageRichtig: false } }))!.wiederholen?.id).toBe('erste-tests');
  });

  it('gelöst: beim Schreiben acht, sonst zwei Fehlversuche; bei typ=bug zählt der erste Lauf nicht mit', () => {
    const schreiben = aufgaben.find((s) => s.typ === 'schreiben')!;
    const bug = aufgaben.find((s) => s.typ === 'bug')!;
    expect(geloest(schreiben, { erledigt: true, versuche: 9 })).toBe(true);
    expect(geloest(schreiben, { erledigt: true, versuche: 10 })).toBe(false);
    expect(geloest(bug, { erledigt: true, versuche: 4 })).toBe(true);
    expect(geloest(bug, { erledigt: true, versuche: 5 })).toBe(false);
    expect(geloest(schreiben, { erledigt: false, versuche: 1 })).toBe(false);
  });

  it('andere Lektionen haben keine Weiche', () => {
    expect(weiche(lektionen.find((l) => l.id === 'der-erste-test')!, undefined)).toBeNull();
  });

  it('Einstufung: Der Abschluss ist überspringbar, wenn alle geprüften Blöcke sitzen, und wird dann als Praxisprobe angeboten', () => {
    const blocke = new Set(aufgaben.map((s) => s.block));
    const alles = Object.fromEntries(lektionen.filter((l) => blocke.has(l.blockId)).flatMap((l) => l.fuehrtEin.map((k) => [k, 'sicher' as const])));
    expect(istUeberspringbar(abschluss, alles, lektionen)).toBe(true);
    expect(praxisproben(lektionen, alles).map((l) => l.id)).toContain('abschluss-etappe-1');
    const ohneLog = { ...alles, 'rf-log': 'basis' as const };
    expect(istUeberspringbar(abschluss, ohneLog, lektionen)).toBe(false);
  });

  it('Format: block= nur im Etappen-Abschluss, dort Pflicht für Aufgaben; Tipps sind erlaubt', () => {
    const kopf = (art: string) => `---\ntitel: T\ndauer_min: 5\n${art}ziele:\n  - Z\n---\n\n`;
    const aufgabe = (attr: string, extra = '') =>
      `## A {id=a typ=schreiben${attr}}\n\n\`\`\`python start\nx = 1\n\`\`\`\n\n\`\`\`python check\npruefe(True)\n\`\`\`\n\n\`\`\`python loesung\nx = 1\n\`\`\`\n${extra}`;
    expect(() => parseLektion(kopf('fuehrt_ein: [print]\n') + aufgabe(' block=datenstrukturen'), 'x.md')).toThrow(/nur im Etappen-Abschluss/);
    expect(() => parseLektion(kopf('art: abschluss\n') + aufgabe(''), 'x.md')).toThrow(/brauchen block=/);
    expect(parseLektion(kopf('art: abschluss\n') + aufgabe(' block=datenstrukturen', '\n```text tipp\nT\n```\n'), 'x.md').schritte[0].tipps).toEqual(['T']);
    expect(parseLektion(kopf('art: abschluss\n') + aufgabe(' block=datenstrukturen'), 'x.md').schritte[0].block).toBe('datenstrukturen');
  });
});
