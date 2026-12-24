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
    // Robot Framework: Variablen hellblau, Namen von Tests und Keywords fett.
    { token: 'variable.robotframework', foreground: '8FC8F0' },
    { token: 'type.robotframework', foreground: 'E6EBF0', fontStyle: 'bold' },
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

// Robot Framework (.robot): Monaco bringt keine Hervorhebung mit. Diese kennt die Abschnitte, Einstellungen,
// Variablen, Steuerwörter und Kommentare. In Test Cases, Tasks und Keywords sind Zeilen ohne Einrückung Namen.
monaco.languages.register({ id: 'robotframework', extensions: ['.robot', '.resource'] });
monaco.languages.setLanguageConfiguration('robotframework', { comments: { lineComment: '#' } });
monaco.languages.setMonarchTokensProvider('robotframework', {
  tokenizer: {
    root: [{ include: '@abschnitt' }, { include: '@zeile' }],
    abschnitt: [
      // Abschnitte und Einstellungen schreibt Robot in beliebiger Schreibweise, Steuerwörter wie FOR nur groß.
      [/^\*\*\*\s*(?:[Tt]est [Cc]ases?|[Tt]asks?|[Kk]eywords?)\s*\*\*\*.*$/, { token: 'keyword', switchTo: '@namen' }],
      [/^\*\*\*\s*[Cc]omments?\s*\*\*\*.*$/, { token: 'keyword', switchTo: '@kommentare' }],
      [/^\*\*\*.*$/, { token: 'keyword', switchTo: '@root' }],
    ],
    namen: [{ include: '@abschnitt' }, [/^[^\s#](?:\S| (?! ))*/, 'type'], { include: '@zeile' }],
    kommentare: [{ include: '@abschnitt' }, [/.+$/, 'comment']],
    zeile: [
      [/^#.*$/, 'comment'],
      [/(?: {2,}|\t)#.*$/, 'comment'],
      [/[$@&%]\{/, { token: 'variable', next: '@variable' }],
      [/\[[A-Za-z ]+\]/, 'keyword'],
      [/^(?:Library|Resource|Variables|Documentation|Metadata|(?:Suite|Test|Task) (?:Setup|Teardown)|Test Template|Test Timeout|(?:Test|Task|Keyword|Default|Force) Tags)\b/, 'keyword'],
      [/\b(?:FOR|END|IF|ELSE IF|ELSE|WHILE|TRY|EXCEPT|FINALLY|BREAK|CONTINUE|RETURN|VAR|IN RANGE|IN ENUMERATE|IN ZIP|IN)\b(?= {2,}|\t|$)/, 'keyword'],
      [/\b\d+(?:\.\d+)?\b/, 'number'],
      [/./, 'identifier'],
    ],
    variable: [
      [/[$@&%]\{/, { token: 'variable', next: '@push' }],
      [/\}/, { token: 'variable', next: '@pop' }],
      [/[^}$@&%]+/, 'variable'],
      [/./, 'variable'],
    ],
  },
});

// Schrift erst nach dem Laden vermessen, sonst stimmt die Cursor-Position nicht.
void document.fonts?.ready.then(() => monaco.editor.remeasureFonts());

export { monaco };
