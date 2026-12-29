import { execSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { erzeuge, QUELLE, wendeAn } from '../../scripts/mini-projekte.mjs';

const WURZEL = join(__dirname, '../..');

function dateien(ordner: string, passt: (name: string) => boolean): string[] {
  return readdirSync(ordner, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? dateien(join(ordner, e.name), passt) : passt(e.name) ? [join(ordner, e.name)] : [],
  );
}

describe('Mini-Projekte aus ihrer Quelle (G-012)', () => {
  const skript = 'a = 1\nb = 2\n\nprint(a + b)';

  it('Diff: ersetzt, fügt ein, löscht, auch leere Zeilen und mehrere Abschnitte', () => {
    expect(wendeAn(skript, '')).toBe(skript);
    expect(wendeAn(skript, '- b = 2\n+ b = 3')).toBe('a = 1\nb = 3\n\nprint(a + b)');
    expect(wendeAn(skript, '  a = 1\n+ c = 0')).toBe('a = 1\nc = 0\nb = 2\n\nprint(a + b)');
    expect(wendeAn(skript, '  b = 2\n-\n  print(a + b)')).toBe('a = 1\nb = 2\nprint(a + b)');
    expect(wendeAn(skript, '- a = 1\n+ a = 5\n@@\n- print(a + b)\n+ print(a * b)')).toBe('a = 5\nb = 2\n\nprint(a * b)');
  });

  it('Diff: ein Anker, der fehlt oder doppelt passt, ist ein Fehler mit Meldung', () => {
    expect(() => wendeAn(skript, '- b = 9\n+ b = 3')).toThrow(/0-mal statt genau einmal/);
    expect(() => wendeAn('x\nx', '- x\n+ y')).toThrow(/2-mal statt genau einmal/);
    expect(() => wendeAn(skript, '+ neu')).toThrow(/Anker/);
    expect(() => wendeAn(skript, 'b = 2')).toThrow(/beginnt nicht/);
  });

  it('Quelle: name= und aus= verschwinden, aus= löst Namen, Rollen im Schritt und <schritt>/<rolle> auf', () => {
    const quelle = [
      '---', 'titel: T', '---', '',
      '```python name=skript', skript, '```', '',
      '## Eins {id=eins typ=bug}', '',
      '```python start aus=skript', '- b = 2', '+ b = "2"', '```', '',
      '```python loesung aus=start', '- b = "2"', '+ b = int("2")', '```', '',
      '## Zwei {id=zwei typ=aendern}', '',
      '```python start aus=eins/loesung', '```',
    ].join('\n');
    const md = erzeuge(quelle);
    expect(md).not.toMatch(/name=|aus=/);
    expect(md).toContain('```python start\na = 1\nb = "2"\n');
    expect(md).toContain('```python loesung\na = 1\nb = int("2")\n');
    expect(md.split('## Zwei')[1]).toContain('```python start\na = 1\nb = int("2")\n');
    expect(() => erzeuge('---\nt: 1\n---\n```python start aus=fehlt\n```', 'x.quelle.md')).toThrow(/x\.quelle\.md:4: aus=fehlt/);
  });

  it('jede Quelle erzeugt genau die Lektion daneben, und jedes Mini-Projekt hat eine Quelle', () => {
    const quellen = dateien(join(WURZEL, 'lessons'), (n) => n.endsWith(QUELLE));
    expect(quellen.length).toBeGreaterThanOrEqual(13);
    for (const q of quellen) {
      const ziel = q.slice(0, -QUELLE.length) + '.md';
      expect(existsSync(ziel), ziel).toBe(true);
      expect(erzeuge(readFileSync(q, 'utf8'), q), ziel).toBe(readFileSync(ziel, 'utf8'));
    }
    const ohne = dateien(join(WURZEL, 'lessons'), (n) => /^mini-projekt-.*\.md$/.test(n) && !n.endsWith(QUELLE)).filter(
      (p) => !existsSync(p.slice(0, -3) + QUELLE),
    );
    expect(ohne, 'Mini-Projekte ohne Quelle: als mini-projekt-<id>.quelle.md anlegen').toEqual([]);
  });

  it('erzeugte Mini-Projekte stehen nicht im Repo, nur ihre Quelle', () => {
    const imRepo = execSync('git ls-files lessons', { cwd: WURZEL, encoding: 'utf8' }).split('\n');
    expect(imRepo.filter((p) => /\/mini-projekt-[^/]*\.md$/.test(p) && !p.endsWith(QUELLE))).toEqual([]);
  });

  it('die Quelle ist deutlich kürzer als die erzeugte Lektion', () => {
    let quelle = 0;
    let erzeugt = 0;
    for (const q of dateien(join(WURZEL, 'lessons'), (n) => n.endsWith(QUELLE))) {
      quelle += readFileSync(q, 'utf8').split('\n').length;
      erzeugt += readFileSync(q.slice(0, -QUELLE.length) + '.md', 'utf8').split('\n').length;
    }
    expect(quelle).toBeLessThan(erzeugt * 0.5);
  });
});
