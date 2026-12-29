import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

// Toter Code in den Stilen (F55): Jede Klasse in den CSS-Dateien muss im Code vorkommen, wörtlich oder als
// zusammengesetzter Name wie `typ-${schritt.typ}` (dann reicht das Präfix „typ-“ in einem Template-String).
const WURZEL = join(__dirname, '../..');

function dateien(ordner: string, endung: RegExp): string[] {
  return readdirSync(ordner, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? dateien(join(ordner, e.name), endung) : endung.test(e.name) ? [join(ordner, e.name)] : [],
  );
}

describe('Stile', () => {
  const css = dateien(join(WURZEL, 'src'), /\.css$/).map((p) => ({ p, text: readFileSync(p, 'utf8') }));
  const code = [
    ...dateien(join(WURZEL, 'src'), /\.tsx?$/),
    join(WURZEL, 'index.html'),
    join(WURZEL, 'auswertung.html'),
    join(WURZEL, 'vite.config.ts'),
  ]
    .map((p) => readFileSync(p, 'utf8'))
    .join('\n');

  it('styles.css bindet jede Datei unter src/styles/ genau einmal ein', () => {
    const index = readFileSync(join(WURZEL, 'src/styles.css'), 'utf8');
    const eingebunden = [...index.matchAll(/@import '\.\/styles\/([\w-]+\.css)';/g)].map((m) => m[1]).sort();
    expect(eingebunden).toEqual(readdirSync(join(WURZEL, 'src/styles')).sort());
  });

  it('jede CSS-Klasse wird im Code benutzt (kein toter Stil)', () => {
    const klassen = new Map<string, string>();
    for (const { p, text } of css) {
      const ohneKommentare = text.replace(/\/\*[\s\S]*?\*\//g, '').replace(/url\([^)]*\)/g, '');
      for (const m of ohneKommentare.matchAll(/(?<![\w-])\.([a-zA-Z][\w-]*)/g)) klassen.set(m[1], p.slice(WURZEL.length + 1));
    }
    const benutzt = (k: string) => {
      if (new RegExp(`(?<![\\w-])${k}(?![\\w-])`).test(code)) return true;
      const teile = k.split('-');
      for (let i = teile.length - 1; i > 0; i--) {
        if (code.includes(`${teile.slice(0, i).join('-')}-\${`)) return true;
      }
      return false;
    };
    const tot = [...klassen].filter(([k]) => !benutzt(k)).map(([k, datei]) => `${datei}: .${k}`);
    expect(tot).toEqual([]);
  });
});
