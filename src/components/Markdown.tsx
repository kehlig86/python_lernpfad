import DOMPurify from 'dompurify';
import { marked } from 'marked';
import { useEffect, useMemo, useRef, useSyncExternalStore } from 'react';
import { useGleitWahl } from './gleitWahl';
import { beobachteBetriebssystem, betriebssystem, setzeBetriebssystem, type Betriebssystem } from '../lib/ansicht';
import { monaco } from '../lib/monaco';

// Lektionstexte kommen per Merge Request ins Repo. DOMPurify entfernt trotzdem Skripte und Event-Handler,
// bevor das HTML auf der öffentlichen Seite landet.
export function Markdown({ text, className = '', kopieren = false }: { text: string; className?: string; kopieren?: boolean }) {
  // Codeblöcke können seitlich scrollen: Mit tabindex erreicht man sie auch per Tastatur (Pfeiltasten scrollen).
  const html = useMemo(
    () => DOMPurify.sanitize(marked.parse(text, { async: false, gfm: true }) as string).replaceAll('<pre>', '<pre tabindex="0">'),
    [text],
  );
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const bloecke = ref.current?.querySelectorAll<HTMLElement>(
      'pre > code.language-python:not([data-gefaerbt]), pre > code.language-robot:not([data-gefaerbt])',
    );
    bloecke?.forEach((element) => {
      element.dataset.gefaerbt = 'ja';
      const quelltext = (element.textContent ?? '').replace(/\n+$/, '');
      const sprache = element.classList.contains('language-robot') ? 'robotframework' : 'python';
      void monaco.editor.colorize(quelltext, sprache, { tabSize: 4 }).then((gefaerbt) => {
        element.innerHTML = gefaerbt.replace(/(<br\s*\/?>\s*)+$/, '');
      });
    });
  }, [html]);

  // Codeblöcke mit Befehlen bekommen einen Knopf zum Kopieren (F98), etwa in Schritten auf dem eigenen Rechner.
  useEffect(() => {
    if (!kopieren) return;
    ref.current?.querySelectorAll<HTMLPreElement>('pre:not([data-kopieren])').forEach((pre) => {
      pre.dataset.kopieren = 'ja';
      const knopf = document.createElement('button');
      knopf.type = 'button';
      knopf.className = 'kopieren-knopf';
      knopf.textContent = 'Kopieren';
      knopf.addEventListener('click', () => {
        const text = (pre.querySelector('code')?.textContent ?? pre.textContent ?? '').replace(/\n+$/, '');
        navigator.clipboard.writeText(text).then(
          () => (knopf.textContent = 'Kopiert'),
          () => (knopf.textContent = 'Bitte markieren und kopieren'),
        );
      });
      const huelle = document.createElement('div');
      huelle.className = 'code-mit-kopieren';
      pre.replaceWith(huelle);
      huelle.append(pre, knopf);
    });
  }, [html, kopieren]);

  const mitOs = html.includes('language-windows') || html.includes('language-unix');
  const os = useSyncExternalStore(beobachteBetriebssystem, betriebssystem);
  if (!mitOs) return <div ref={ref} className={`prosa ${className}`} dangerouslySetInnerHTML={{ __html: html }} />;
  return (
    <>
      <OsWahl os={os} />
      <div ref={ref} className={`prosa ${className}`} data-os={os} dangerouslySetInnerHTML={{ __html: html }} />
    </>
  );
}

/**
 * Umschalter für Befehle, die je nach Betriebssystem anders lauten (UX-20). Windows ist vorgewählt: Am Firmenrechner
 * ist es fast immer Windows. Die Wahl gilt für alle Lektionen.
 */
function OsWahl({ os }: { os: Betriebssystem }) {
  const wahl: [Betriebssystem, string][] = [
    ['windows', 'Windows'],
    ['unix', 'macOS / Linux'],
  ];
  const gleit = useGleitWahl(os === 'windows' ? 0 : 1);
  return (
    <div className={`os-wahl ${gleit.className}`} style={gleit.style} role="group" aria-label="Befehle für dein Betriebssystem">
      {wahl.map(([wert, name]) => (
        <button key={wert} type="button" aria-pressed={os === wert} onClick={() => setzeBetriebssystem(wert)}>
          {name}
        </button>
      ))}
    </div>
  );
}

/** Kurzer Text in einer Zeile, etwa eine Antwort in einem Knopf: nur Inline-Markdown (Code, fett, kursiv). */
export function MarkdownZeile({ text }: { text: string }) {
  const html = useMemo(() => DOMPurify.sanitize(marked.parseInline(text, { async: false, gfm: true }) as string), [text]);
  return <span className="prosa-zeile" dangerouslySetInnerHTML={{ __html: html }} />;
}
