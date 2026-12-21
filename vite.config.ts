import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';

// Content Security Policy als Meta-Tag: GitHub/GitLab Pages können keine Header setzen.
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
const VERSION = process.env.GITHUB_SHA ?? process.env.CI_COMMIT_SHA ?? 'lokal';

function versionKennung(): Plugin {
  return {
    name: 'version-kennung',
    apply: 'build',
    transformIndexHtml: () => [{ tag: 'meta', attrs: { name: 'lernpfad-version', content: VERSION }, injectTo: 'head' }],
  };
}

export default defineConfig({
  // Relative Pfade: läuft unter jeder GitLab-Pages-URL (https://gruppe.gitlab.io/projekt/) ohne Anpassung.
  base: './',
  // static/ wird 1:1 ausgeliefert (Pyodide, Worker, runner.py).
  publicDir: 'static',
  plugins: [react(), contentSecurityPolicy(), versionKennung()],
  build: {
    // GitLab Pages erwartet das Artefakt im Ordner public/.
    outDir: 'public',
    emptyOutDir: true,
    chunkSizeWarningLimit: 4000,
    rollupOptions: {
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
});
