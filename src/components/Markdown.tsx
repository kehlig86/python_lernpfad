import DOMPurify from 'dompurify';
import { marked } from 'marked';
import { useEffect, useMemo, useRef } from 'react';
import { monaco } from '../lib/monaco';

// Lektionstexte kommen per Merge Request ins Repo. DOMPurify entfernt trotzdem Skripte und Event-Handler,
// bevor das HTML auf der öffentlichen Seite landet.
export function Markdown({ text, className = '' }: { text: string; className?: string }) {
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

  return <div ref={ref} className={`prosa ${className}`} dangerouslySetInnerHTML={{ __html: html }} />;
}

/** Kurzer Text in einer Zeile, etwa eine Antwort in einem Knopf: nur Inline-Markdown (Code, fett, kursiv). */
export function MarkdownZeile({ text }: { text: string }) {
  const html = useMemo(() => DOMPurify.sanitize(marked.parseInline(text, { async: false, gfm: true }) as string), [text]);
  return <span className="prosa-zeile" dangerouslySetInnerHTML={{ __html: html }} />;
}
