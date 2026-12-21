import { marked } from 'marked';
import { useEffect, useMemo, useRef } from 'react';
import { monaco } from '../lib/monaco';

// Lektionstexte stammen aus dem Repo (Review per Merge Request), daher kein HTML-Sanitizing.
export function Markdown({ text, className = '' }: { text: string; className?: string }) {
  const html = useMemo(() => marked.parse(text, { async: false, gfm: true }) as string, [text]);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const bloecke = ref.current?.querySelectorAll<HTMLElement>('pre > code.language-python:not([data-gefaerbt])');
    bloecke?.forEach((element) => {
      element.dataset.gefaerbt = 'ja';
      const quelltext = (element.textContent ?? '').replace(/\n+$/, '');
      void monaco.editor.colorize(quelltext, 'python', { tabSize: 4 }).then((gefaerbt) => {
        element.innerHTML = gefaerbt.replace(/(<br\s*\/?>\s*)+$/, '');
      });
    });
  }, [html]);

  return <div ref={ref} className={`prosa ${className}`} dangerouslySetInnerHTML={{ __html: html }} />;
}
