import { readFileSync, globSync } from 'node:fs';
import { expect, test } from 'vitest';
import { parseLektion } from '../../src/lib/lektion';
import { mischen } from '../../src/lib/mischen';

test('mischen: fest pro Saat, jede Zahl genau einmal', () => {
  expect(mischen(4, 'abc')).toEqual(mischen(4, 'abc'));
  expect([...mischen(5, 'x')].sort()).toEqual([0, 1, 2, 3, 4]);
});

test('Fragen: die richtige Antwort steht nicht überwiegend an derselben Stelle', () => {
  const pos = [0, 0, 0, 0, 0];
  let n = 0;
  for (const f of globSync('lessons/**/*.md').filter((f) => !f.endsWith('.quelle.md'))) {
    for (const s of parseLektion(readFileSync(f, 'utf8'), f).schritte) {
      if (s.typ !== 'frage') continue;
      pos[mischen(s.wahlen.length, s.slug).indexOf(s.wahlen.findIndex((w) => w.richtig))]++;
      n++;
    }
  }
  expect(Math.max(...pos) / n).toBeLessThan(0.5);
});
