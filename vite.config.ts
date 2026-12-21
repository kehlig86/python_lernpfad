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
  },
  worker: { format: 'es' },
});
