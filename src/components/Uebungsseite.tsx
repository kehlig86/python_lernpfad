// Übungsseite aus einer Robot-Aufgabe sichtbar machen: so, wie der Browser sie zeigt, und darunter ihr HTML.
// Wer sieht, was ein Selektor auf der Seite meint, versteht den Test, statt nur Text abzugleichen. Die Seite lässt sich
// von Hand bedienen: erst selbst ausprobieren, dann den Test dafür lesen oder schreiben.
import DOMPurify from 'dompurify';
import { useEffect, useMemo, useRef, useState } from 'react';
import { belebe, lesbaresHtml } from '../lib/uebungsseite';
import { Markdown } from './Markdown';

// Eigene Formatierung der Übungsseite, abgeschirmt von der App (Shadow DOM): Sie sieht aus wie eine schlichte Webseite.
const SEITEN_STIL = `
:host { all: initial; display: block; }
.seite { font: 15px/1.45 system-ui, sans-serif; color: #1a1a1a; background: #fff; padding: 12px 14px; }
.seite :is(h1, h2, h3) { margin: 0 0 8px; line-height: 1.2; }
.seite h1 { font-size: 20px; } .seite h2 { font-size: 17px; }
.seite p, .seite ul, .seite form, .seite table { margin: 0 0 8px; }
.seite input, .seite button, .seite select { font: inherit; padding: 2px 6px; margin: 2px 4px 2px 0; }
.seite label, .seite input { display: block; }
.seite input { box-sizing: border-box; width: min(100%, 240px); margin-bottom: 6px; }
.seite [hidden] { display: none; }
.seite .selektor-ziel { outline: 2px dashed #b45309; outline-offset: 2px; }
.seite .selektor-treffer { outline: 3px solid #1d4ed8; outline-offset: 2px; background-color: rgba(29, 78, 216, 0.12); }
.seite .selektor-ziel.selektor-treffer { outline: 3px solid #15803d; background-color: rgba(21, 128, 61, 0.14); }
`;

/**
 * Schreibt die Seite in das Shadow DOM von `el`: Formulare schicken nichts ab, Links führen nirgends hin.
 * Als Abbild (Selektor-Schritte) bleibt Tab bei der Aufgabe; mit `bedienbar` reagiert die Seite wie im Übungsbrowser.
 */
export function seiteZeichnen(el: HTMLElement, html: string, bedienbar = false): HTMLDivElement {
  const schatten = el.shadowRoot ?? el.attachShadow({ mode: 'open' });
  schatten.innerHTML = `<style>${SEITEN_STIL}</style><div class="seite">${html}</div>`;
  const seite = schatten.querySelector<HTMLDivElement>('.seite')!;
  seite.querySelectorAll('form').forEach((f) => f.addEventListener('submit', (e) => e.preventDefault()));
  seite.querySelectorAll('a').forEach((a) => a.addEventListener('click', (e) => e.preventDefault()));
  if (bedienbar) belebe(seite);
  else seite.querySelectorAll('input, button, select, textarea, a').forEach((k) => k.setAttribute('tabindex', '-1'));
  return seite;
}

/** Übungsseite einer Beilage: gerendert mit Titel wie im Browser-Tab, das HTML darunter. */
export function SeitenVorschau({ name, html, imTest = true }: { name: string; html: string; imTest?: boolean }) {
  const box = useRef<HTMLDivElement>(null);
  const [geladen, setGeladen] = useState(0);
  const { titel, koerper } = useMemo(() => {
    // Lektionen kommen aus dem Repo; DOMPurify entfernt trotzdem Skripte und Event-Handler.
    const doc = new DOMParser().parseFromString(html, 'text/html');
    return { titel: doc.title, koerper: DOMPurify.sanitize(doc.body.innerHTML) };
  }, [html]);
  useEffect(() => {
    if (box.current) seiteZeichnen(box.current, koerper, true);
  }, [koerper, geladen]);
  return (
    <figure className="uebungsseite seiten-vorschau">
      <figcaption>
        <span className="datei">Übungsseite {name}</span>
        {titel && <span className="werkbank-hinweis">Titel: {titel}</span>}
        <button type="button" className="knopf-link seite-neu-laden" onClick={() => setGeladen((n) => n + 1)}>
          Seite neu laden
        </button>
      </figcaption>
      {/* Für Einsteiger der Bezug zwischen Test, Seite und HTML in einem Satz (Rückmeldung Kai). */}
      <p className="seiten-bezug">
        {imTest && (
          <>
            Diese Seite öffnet der Test mit <code>New Page    {name}</code>.{' '}
          </>
        )}
        Probier sie ruhig selbst aus. Im HTML darunter stehen <code>id</code>, <code>class</code> und Text, auf die sich
        die Selektoren beziehen.
      </p>
      <div ref={box} className="uebungsseite-inhalt" aria-label={`${name}, so sieht die Seite im Browser aus`} />
      <details className="uebungsseite-quelle" open>
        <summary>HTML der Seite</summary>
        <Markdown text={'```html\n' + lesbaresHtml(html).trim() + '\n```'} />
      </details>
    </figure>
  );
}
