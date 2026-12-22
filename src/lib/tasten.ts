// Tastenkürzel zum Ausführen, so beschriftet, wie es auf dem Gerät heißt.
// Auf dem Mac führt der Editor mit ⌘+Enter aus; Strg+Enter geht dort zusätzlich (siehe CodeEditor).

const plattform = typeof navigator === 'undefined' ? '' : navigator.platform || navigator.userAgent;

export const AUSFUEHREN_TASTE = /Mac|iPhone|iPad|iPod/.test(plattform) ? '⌘' : 'Strg';
