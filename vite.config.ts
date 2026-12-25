import react from '@vitejs/plugin-react';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Plugin } from 'vite';
// defineConfig aus vitest/config: dieselbe Vite-Konfiguration, dazu der Abschnitt test für Vitest.
import { defineConfig } from 'vitest/config';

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
<p>Die Seiten aus Stufe 2, Block 6 zum Testen mit der echten Browser Library, etwa im Abschlussprojekt.</p>
<ul>
${liste}
</ul>
</body></html>
`,
      });
    },
  };
}

export default defineConfig({
  // Relative Pfade: läuft unter jeder Pages-URL (https://name.github.io/projekt/) ohne Anpassung.
  base: './',
  // static/ wird 1:1 ausgeliefert (Pyodide, Worker, runner.py, Auswertungs-Worker).
  publicDir: 'static',
  plugins: [react(), contentSecurityPolicy(), versionKennung(), uebungsseiten()],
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
