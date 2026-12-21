import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  // Relative Pfade: läuft unter jeder GitLab-Pages-URL (https://gruppe.gitlab.io/projekt/) ohne Anpassung.
  base: './',
  // static/ wird 1:1 ausgeliefert (Pyodide, Worker, runner.py).
  publicDir: 'static',
  plugins: [react()],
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
