// Prüft nach dem Build, wie groß die Startseite lädt (F137). Die Lektionen stecken bewusst im Haupt-Bundle:
// Gemessen 28.12.2026 rund 310 KB gzip und 25 ms zum Einlesen aller Lektionen; Pyodide lädt mit der ersten Lektion
// rund 6 MB. Nachladen pro Lektion lohnt erst, wenn das Haupt-Bundle deutlich wächst. Diese Grenze meldet es.
import { readdirSync, readFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';

const GRENZE_KB = 450;
const ordner = 'dist/assets';
const haupt = readdirSync(ordner).filter((d) => /^(app|jsx-runtime)-.*\.js$/.test(d));
if (!haupt.length) {
  console.error('Kein Haupt-Bundle in dist/assets gefunden. Erst npm run build.');
  process.exit(1);
}
let summe = 0;
for (const datei of haupt) {
  const kb = Math.round(gzipSync(readFileSync(`${ordner}/${datei}`)).length / 1024);
  summe += kb;
  console.log(`${datei}: ${kb} KB gzip`);
}
console.log(`Startseite gesamt: ${summe} KB gzip (Grenze ${GRENZE_KB} KB)`);
if (summe > GRENZE_KB) {
  console.error('Das Haupt-Bundle ist über der Grenze: Lektionen nachladen oder Grenze bewusst anheben (docs/architektur.md).');
  process.exit(1);
}
