import react from '@vitejs/plugin-react';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Plugin } from 'vite';
// defineConfig aus vitest/config: dieselbe Vite-Konfiguration, dazu der Abschnitt test für Vitest.
import { defineConfig } from 'vitest/config';
import { erzeugeAlle, erzeugeDatei, QUELLE } from './scripts/mini-projekte.mjs';

// Mini-Projekte aus ihrer Quelle erzeugen, bevor App, Build oder Vitest die Lektionen lesen (G-012).
const WURZEL = fileURLToPath(new URL('.', import.meta.url)).replace(/\/$/, '');
erzeugeAlle(WURZEL);

/** Im Dev-Server: geänderte Quelle sofort neu erzeugen; Vite lädt die erzeugte Lektion dann neu. */
function miniProjekte(): Plugin {
  return {
    name: 'mini-projekte',
    apply: 'serve',
    configureServer(server) {
      const neu = (pfad: string) => {
        if (!pfad.endsWith(QUELLE)) return;
        try {
          erzeugeDatei(pfad, WURZEL);
        } catch (e) {
          server.config.logger.error(String(e));
        }
      };
      server.watcher.on('change', neu);
      server.watcher.on('add', neu);
    },
  };
}

// Content Security Policy als Meta-Tag: GitHub Pages kann keine Header setzen.
// Zweite Absicherung neben DOMPurify: Nur eigene Skripte laufen, nichts wird von fremden Servern geladen.
// Nur im Build, weil der Dev-Server Inline-Skripte für das Neuladen braucht.
// Worker (Python, Monaco) bekommen ihre Policy nicht vom Meta-Tag, sondern aus ihren eigenen Antwort-Headern.
// style-src 'unsafe-inline': Monaco erzeugt Styles zur Laufzeit, React nutzt style-Attribute (Fortschrittsbalken).
const CSP = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:",
  "font-src 'self' data:",
  "worker-src 'self' blob:",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'none'",
].join('; ');

function contentSecurityPolicy(): Plugin {
  return {
    name: 'content-security-policy',
    apply: 'build',
    transformIndexHtml: () => [{ tag: 'meta', attrs: { 'http-equiv': 'Content-Security-Policy', content: CSP }, injectTo: 'head-prepend' }],
  };
}

// Ausgelieferte Version als Meta-Tag. Der Live-Check nach dem Deploy erkennt daran, ob er schon den neuen Stand prüft.
const VERSION = process.env.GITHUB_SHA ?? 'lokal';

function versionKennung(): Plugin {
  return {
    name: 'version-kennung',
    apply: 'build',
    transformIndexHtml: () => [{ tag: 'meta', attrs: { name: 'lernpfad-version', content: VERSION }, injectTo: 'head' }],
  };
}

// Übungsseiten zum Testen mit der echten Browser Library (F92): die .html-Beilagen der Lektionen, so wie sie der
// Übungsbrowser in Stufe 2 zeigt, unter uebung/. verhalten.js (static/uebung/) spielt ihre data-Attribute nach.
// Eine Quelle: Ändert sich eine Seite in der Lektion, ändert sie sich hier mit.
const LEKTIONEN = fileURLToPath(new URL('lessons', import.meta.url));

function markdownDateien(ordner: string): string[] {
  return readdirSync(ordner, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? markdownDateien(join(ordner, e.name)) : e.name.endsWith('.md') ? [join(ordner, e.name)] : [],
  );
}

function uebungsSeiten(): Map<string, string> {
  const seiten = new Map<string, string>();
  for (const datei of markdownDateien(LEKTIONEN)) {
    for (const m of readFileSync(datei, 'utf8').matchAll(/^```\w* beilage ([\w-]+\.html)\n([\s\S]*?)\n```/gm)) {
      const [, name, html] = m;
      if (seiten.has(name) && seiten.get(name) !== html) throw new Error(`Übungsseite ${name} steht in mehreren Fassungen in den Lektionen`);
      seiten.set(name, html);
    }
  }
  return seiten;
}

const UEBUNG_CSP = "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; form-action 'none'; base-uri 'self'";

function uebungsseiten(): Plugin {
  return {
    name: 'uebungsseiten',
    apply: 'build',
    generateBundle() {
      const seiten = uebungsSeiten();
      for (const [name, html] of seiten) {
        const mitKopf = (html.startsWith('<!') ? html : `<!doctype html>\n${html}`)
          .replace('<html>', '<html lang="de">')
          .replace('<head>', `<head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="${UEBUNG_CSP}">`)
          .replace('</body>', '<script src="verhalten.js"></script></body>');
        this.emitFile({ type: 'asset', fileName: `uebung/${name}`, source: mitKopf });
      }
      const liste = [...seiten.keys()].sort().map((n) => `<li><a href="${n}">${n}</a></li>`).join('\n');
      this.emitFile({
        type: 'asset',
        fileName: 'uebung/index.html',
        source: `<!doctype html><html lang="de"><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="${UEBUNG_CSP}"><title>Übungsseiten</title></head><body>
<h1>Übungsseiten</h1>
<p>Die Übungsseiten aus den Web-Lektionen zum Testen mit der echten Browser Library und mit den DevTools (F12), etwa im Abschlussprojekt.</p>
<ul>
${liste}
</ul>
</body></html>
`,
      });
    },
  };
}

// Seite „Lizenzen und Hinweise“ (Gutachten G-016): Drittsoftware, die die App ausliefert, mit Lizenz und vollem Text.
// Die Texte kommen aus node_modules und aus static/lizenzen/ (Robot Framework, aus dem Wheel); nichts wird von Hand gepflegt.
const DRITTE: { name: string; paket?: string; lizenz: string; datei: string; quelle: string; hinweis?: string }[] = [
  { name: 'Pyodide (Python im Browser, mit der Python-Standardbibliothek)', paket: 'pyodide', lizenz: 'MPL-2.0', datei: 'node_modules/dompurify/LICENSE-MPL', quelle: 'https://github.com/pyodide/pyodide', hinweis: 'Pyodide steht unter der Mozilla Public License 2.0 (Text unten). Die enthaltene Python-Standardbibliothek steht unter der PSF License: https://docs.python.org/3/license.html' },
  { name: 'Robot Framework 7.5.1', lizenz: 'Apache-2.0', datei: 'static/lizenzen/robotframework-LICENSE.txt', quelle: 'https://github.com/robotframework/robotframework' },
  { name: 'Monaco Editor', paket: 'monaco-editor', lizenz: 'MIT', datei: 'node_modules/monaco-editor/LICENSE', quelle: 'https://github.com/microsoft/monaco-editor' },
  { name: 'React und React DOM', paket: 'react', lizenz: 'MIT', datei: 'node_modules/react/LICENSE', quelle: 'https://github.com/facebook/react' },
  { name: 'marked', paket: 'marked', lizenz: 'MIT', datei: 'node_modules/marked/LICENSE', quelle: 'https://github.com/markedjs/marked' },
  { name: 'DOMPurify', paket: 'dompurify', lizenz: 'MPL-2.0 oder Apache-2.0', datei: 'node_modules/dompurify/LICENSE', quelle: 'https://github.com/cure53/DOMPurify' },
  { name: 'IBM Plex Sans und IBM Plex Mono (Schriften)', paket: '@fontsource/ibm-plex-sans', lizenz: 'OFL-1.1', datei: 'node_modules/@fontsource/ibm-plex-sans/LICENSE', quelle: 'https://github.com/IBM/plex' },
];

const escapeHtml = (t: string) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function lizenzSeite(lesen: (pfad: string) => string = (p) => readFileSync(fileURLToPath(new URL(p, import.meta.url)), 'utf8')): string {
  const version = (paket?: string) => (paket ? ` ${JSON.parse(lesen(`node_modules/${paket}/package.json`)).version}` : '');
  const eintraege = DRITTE.map(
    (d) => `<section><h2>${escapeHtml(d.name)}${escapeHtml(version(d.paket))}</h2>
<p>Lizenz: ${escapeHtml(d.lizenz)}. Quelle: <a href="${d.quelle}">${d.quelle}</a></p>
${d.hinweis ? `<p>${escapeHtml(d.hinweis)}</p>` : ''}
<details><summary>Lizenztext</summary><pre>${escapeHtml(lesen(d.datei))}</pre></details></section>`,
  ).join('\n');
  return `<!doctype html><html lang="de"><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="${UEBUNG_CSP}"><title>Lizenzen und Hinweise</title>
<style>body{font-family:system-ui,sans-serif;max-width:52rem;margin:2rem auto;padding:0 1rem;line-height:1.5}pre{white-space:pre-wrap;font-size:.85rem}</style></head><body>
<h1>Lizenzen und Hinweise</h1>
<p>Der Lernpfad liefert diese Software mit aus. Sie läuft vollständig im Browser.</p>
<section><h2>Python-Lernpfad</h2><p>Copyright 2026 Kai Ehlig. Code der App: Apache License 2.0. Lektionen und Dokumentation: Creative Commons Namensnennung 4.0 International (CC BY 4.0, <a href="https://creativecommons.org/licenses/by/4.0/deed.de">Kurzfassung</a>). Quelle: <a href="https://github.com/kehlig86/python_lernpfad">github.com/kehlig86/python_lernpfad</a></p></section>\n<h2>Mitgelieferte Software</h2>
${eintraege}
<p><a href="./">Zurück zum Lernpfad</a></p>
</body></html>
`;
}

function lizenzen(): Plugin {
  return {
    name: 'lizenzen',
    apply: 'build',
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: 'lizenzen.html', source: lizenzSeite() });
    },
  };
}

export default defineConfig({
  // Relative Pfade: läuft unter jeder Pages-URL (https://name.github.io/projekt/) ohne Anpassung.
  base: './',
  // static/ wird 1:1 ausgeliefert (Pyodide, Worker, runner.py, Auswertungs-Worker).
  publicDir: 'static',
  plugins: [react(), contentSecurityPolicy(), versionKennung(), uebungsseiten(), lizenzen(), miniProjekte()],
  build: {
    // Vite-Standard; der Pages-Workflow lädt den Ordner hoch.
    outDir: 'dist',
    emptyOutDir: true,
    chunkSizeWarningLimit: 4000,
    rollupOptions: {
      // Zwei Seiten: die Lern-App und die Pilot-Auswertung (auswertung.html, nicht aus der App verlinkt).
      input: {
        app: fileURLToPath(new URL('index.html', import.meta.url)),
        auswertung: fileURLToPath(new URL('auswertung.html', import.meta.url)),
      },
      output: {
        // Nur der Dateiname: den Teil mit Monaco "editor" nennen. Die Aufteilung selbst bleibt automatisch.
        // Nicht manualChunks verwenden: Rolldown zieht dann gemeinsame Helfer (Vite-Preload) in den
        // Editor-Teil, und die Startseite lädt 2,8 MB Monaco mit.
        chunkFileNames: (chunk) =>
          chunk.moduleIds.some((id) => id.endsWith('/src/lib/monaco.ts'))
            ? 'assets/editor-[hash].js'
            : 'assets/[name]-[hash].js',
      },
    },
  },
  worker: { format: 'es' },
  // Unit- und Kurstests (Vitest). Die Browser-Tests unter tests/e2e/ heißen *.spec.ts und laufen mit Playwright.
  test: {
    include: ['tests/**/*.test.ts'],
    environment: 'node',
    testTimeout: 30_000,
    hookTimeout: 120_000,
  },
});
