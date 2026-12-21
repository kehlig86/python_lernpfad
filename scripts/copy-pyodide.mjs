// Kopiert die Pyodide-Laufzeit aus node_modules nach static/pyodide/.
// Vite liefert static/ unverändert aus -> kein CDN, funktioniert hinter Proxy/Netskope.
import { copyFileSync, mkdirSync, statSync } from 'node:fs';

const quelle = new URL('../node_modules/pyodide/', import.meta.url);
const ziel = new URL('../static/pyodide/', import.meta.url);
const dateien = [
  'pyodide.mjs',
  'pyodide.mjs.map',
  'pyodide.asm.mjs',
  'pyodide.asm.wasm',
  'python_stdlib.zip',
  'pyodide-lock.json',
];

mkdirSync(ziel, { recursive: true });
let summe = 0;
for (const datei of dateien) {
  copyFileSync(new URL(datei, quelle), new URL(datei, ziel));
  summe += statSync(new URL(datei, ziel)).size;
}
console.log(`Pyodide nach static/pyodide/ kopiert (${(summe / 1024 / 1024).toFixed(1)} MB)`);
