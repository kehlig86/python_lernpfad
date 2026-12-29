import { readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { GLOSSAR, glossarSuche } from '../../src/lib/glossar';

/** Lektions-IDs sind die Dateinamen (G-010). */
function lektionsIds(ordner: string): string[] {
  return readdirSync(ordner).flatMap((e) => {
    const pfad = join(ordner, e);
    if (statSync(pfad).isDirectory()) return lektionsIds(pfad);
    return e.endsWith('.md') && !e.endsWith('.quelle.md') ? [e.slice(0, -3)] : [];
  });
}

describe('Glossar (F71)', () => {
  const ids = new Set(lektionsIds(join(__dirname, '../../lessons')));

  it('jeder verlinkte Begriff zeigt auf eine Lektion, die es gibt', () => {
    for (const e of GLOSSAR) if (e.lektion) expect(ids.has(e.lektion), `${e.begriff}: ${e.lektion}`).toBe(true);
  });

  it('jeder Begriff kommt einmal vor und hat eine Erklärung mit Satzende und paarigen Backticks', () => {
    const begriffe = GLOSSAR.map((e) => e.begriff.toLowerCase());
    expect(new Set(begriffe).size).toBe(begriffe.length);
    for (const e of GLOSSAR) {
      expect(e.erklaerung, e.begriff).toMatch(/[.!?]$/);
      expect((e.erklaerung.match(/`/g) ?? []).length % 2, e.begriff).toBe(0);
    }
  });

  it('die Suche findet über Begriff, Suchwort und Erklärung, ohne Groß-/Kleinschreibung und Akzente', () => {
    expect(glossarSuche('selektor').map((e) => e.begriff)).toContain('Selektor');
    expect(glossarSuche('venv').map((e) => e.begriff)).toEqual(['Virtuelle Umgebung']);
    expect(glossarSuche('ruckgabe').map((e) => e.begriff)).toContain('Rückgabewert');
    expect(glossarSuche('xyz-gibt-es-nicht')).toEqual([]);
    // Treffer im Begriff vor Treffern nur in der Erklärung („Schlüssel“ in Dictionary).
    const sel = glossarSuche('sel').map((e) => e.begriff);
    expect(sel.indexOf('Selektor')).toBeLessThan(sel.indexOf('Dictionary'));
    expect(glossarSuche('')).toHaveLength(GLOSSAR.length);
  });
});
