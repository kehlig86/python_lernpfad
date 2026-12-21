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
        // Monaco als eigener, sprechend benannter Teil (wird erst mit der ersten Lektion geladen).
        manualChunks: (id: string) => (id.includes('/node_modules/monaco-editor/') ? 'editor' : undefined),
      },
    },
  },
  worker: { format: 'es' },
});
