// Monaco ohne CDN: nur Editor-Kern + Python-Syntax, gebündelt von Vite.
import * as monaco from 'monaco-editor/editor/editor.api';
import 'monaco-editor/languages/definitions/python/register';
import EditorWorker from 'monaco-editor/editor/editor.worker?worker';

(globalThis as unknown as { MonacoEnvironment: unknown }).MonacoEnvironment = {
  getWorker: () => new EditorWorker(),
};

export const THEMA = 'lernpfad';
export const SCHRIFT = "'IBM Plex Mono', ui-monospace, Menlo, Consolas, monospace";

monaco.editor.defineTheme(THEMA, {
  base: 'vs-dark',
  inherit: true,
  rules: [
    { token: 'comment', foreground: '8A97A4', fontStyle: 'italic' }, // 4,9 : 1 auch auf der hervorgehobenen Zeile
    { token: 'keyword', foreground: 'F5C842' },
    { token: 'string', foreground: '9FD8A8' },
    { token: 'number', foreground: 'F2A97A' },
    { token: 'identifier', foreground: 'E6EBF0' },
    { token: 'delimiter', foreground: 'AEB8C2' },
  ],
  colors: {
    'editor.background': '#18212B',
    'editor.foreground': '#E6EBF0',
    'editorLineNumber.foreground': '#7D8B99',
    'editorLineNumber.activeForeground': '#AEB8C2',
    'editor.lineHighlightBackground': '#1F2A36',
    'editor.selectionBackground': '#2F5F8F88',
    'editorCursor.foreground': '#F5C842',
    'editorIndentGuide.background1': '#26313D',
    'editorError.foreground': '#FF6B5E',
  },
});
monaco.editor.setTheme(THEMA);

// Schrift erst nach dem Laden vermessen, sonst stimmt die Cursor-Position nicht.
void document.fonts?.ready.then(() => monaco.editor.remeasureFonts());

export { monaco };
