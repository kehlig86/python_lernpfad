// Schritt typ=selektor: Übungsseite ansehen, Selektor eintippen, die Treffer leuchten auf.
// Die Seite wird wie in den DevTools gezeigt: gerendert und als HTML. Gesucht sind die Elemente mit data-ziel.
import DOMPurify from 'dompurify';
import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { pruefeSelektor, zieleEntfernen, type SelektorPruefung, type Uebungsseite } from '../lib/selektor';
import { Markdown } from './Markdown';
import { Merksatz, StatusChip } from './Protokoll';
import { Hintergrund, TippLeiste, useSchmal, type SchrittProps } from './Schritte';

interface Fassung {
  seite: Uebungsseite;
  /** HTML ohne data-ziel, so wie die Seite gerendert und als Quelltext gezeigt wird. */
  html: string;
}

function bereite(roh: string, name: string): Fassung {
  // Lektionen kommen aus dem Repo; DOMPurify entfernt trotzdem Skripte und Event-Handler. data-* bleibt.
  const sauber = DOMPurify.sanitize(roh, { SANITIZE_DOM: false });
  const doc = new DOMParser().parseFromString(`<!doctype html><body>${sauber}</body>`, 'text/html');
  const ziele = zieleEntfernen(doc);
  return { seite: { doc, ziele, name }, html: doc.body.innerHTML };
}

/** Nummer eines Elements in der Seite (Reihenfolge im Dokument); im gerenderten Abbild steht dasselbe Element an derselben Stelle. */
function nummern(fassung: Fassung, elemente: Element[]): number[] {
  const alle = Array.from(fassung.seite.doc.body.querySelectorAll('*'));
  return elemente.map((e) => alle.indexOf(e)).filter((i) => i >= 0);
}

// Eigene Formatierung der Übungsseite, abgeschirmt von der App (Shadow DOM): Sie sieht aus wie eine schlichte Webseite.
const SEITEN_STIL = `
:host { all: initial; display: block; }
.seite { font: 15px/1.45 system-ui, sans-serif; color: #1a1a1a; background: #fff; padding: 12px 14px; }
.seite :is(h1, h2, h3) { margin: 0 0 8px; line-height: 1.2; }
.seite h1 { font-size: 20px; } .seite h2 { font-size: 17px; }
.seite p, .seite ul, .seite form, .seite table { margin: 0 0 8px; }
.seite input, .seite button, .seite select { font: inherit; padding: 2px 6px; margin: 2px 4px 2px 0; }
.seite [hidden] { display: none; }
.seite .selektor-ziel { outline: 2px dashed #b45309; outline-offset: 2px; }
.seite .selektor-treffer { outline: 3px solid #1d4ed8; outline-offset: 2px; background-color: rgba(29, 78, 216, 0.12); }
.seite .selektor-ziel.selektor-treffer { outline: 3px solid #15803d; background-color: rgba(21, 128, 61, 0.14); }
`;

function Seite({ fassung, titel, treffer }: { fassung: Fassung; titel: string; treffer: Element[] | undefined }) {
  const box = useRef<HTMLDivElement>(null);
  const inhalt = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const schatten = el.shadowRoot ?? el.attachShadow({ mode: 'open' });
    schatten.innerHTML = `<style>${SEITEN_STIL}</style><div class="seite">${fassung.html}</div>`;
    const seite = schatten.querySelector<HTMLDivElement>('.seite')!;
    // Formulare der Übungsseite schicken nichts ab, Links führen nirgends hin, die Tastatur bleibt bei der Aufgabe.
    seite.querySelectorAll('form').forEach((f) => f.addEventListener('submit', (e) => e.preventDefault()));
    seite.querySelectorAll('a').forEach((a) => a.addEventListener('click', (e) => e.preventDefault()));
    seite.querySelectorAll('input, button, select, textarea, a').forEach((k) => k.setAttribute('tabindex', '-1'));
    inhalt.current = seite;
  }, [fassung]);
  useEffect(() => {
    const seite = inhalt.current;
    if (!seite) return;
    const alle = Array.from(seite.querySelectorAll('*'));
    alle.forEach((e) => e.classList.remove('selektor-ziel', 'selektor-treffer'));
    for (const i of nummern(fassung, fassung.seite.ziele)) alle[i]?.classList.add('selektor-ziel');
    for (const i of nummern(fassung, treffer ?? [])) alle[i]?.classList.add('selektor-treffer');
  }, [fassung, treffer]);
  return (
    <figure className="uebungsseite">
      <figcaption>
        <span className="datei">{titel}</span>
        <span className="werkbank-hinweis">
          <span className="legende legende-ziel">gesucht</span> <span className="legende legende-treffer">dein Selektor</span>
        </span>
      </figcaption>
      <div ref={box} className="uebungsseite-inhalt" aria-label={`${titel}, gerendert`} />
      {/* Eingeklappt: Erst die Seite ansehen, das HTML bei Bedarf (UX-19). */}
      <details className="uebungsseite-quelle">
        <summary>HTML der Seite, wie in den DevTools</summary>
        <Markdown text={'```html\n' + fassung.html.trim() + '\n```'} />
      </details>
    </figure>
  );
}

export function SelektorSchritt({ schritt, stand, niveau, weiterText, onStand, onWeiter }: SchrittProps) {
  const fassungen = useMemo(() => {
    const liste = [bereite(schritt.seite ?? '', schritt.seiteNeu ? 'vor dem Update' : 'Übungsseite')];
    if (schritt.seiteNeu) liste.push(bereite(schritt.seiteNeu, 'nach dem Update'));
    return liste;
  }, [schritt.seite, schritt.seiteNeu]);
  const [eingabe, setEingabe] = useState(stand.code ?? schritt.start ?? '');
  const [pruefung, setPruefung] = useState<SelektorPruefung | null>(null);
  const tippsGezeigt = stand.tippsGezeigt ?? 0;

  const pruefe = (e?: FormEvent) => {
    e?.preventDefault();
    const p = pruefeSelektor(fassungen.map((f) => f.seite), eingabe);
    setPruefung(p);
    onStand((s) => (s.erledigt ? { code: eingabe } : { code: eingabe, versuche: s.versuche + 1, erledigt: p.bestanden, ...(p.bestanden ? { mitLoesung: !!s.loesungGeladen } : {}) }));
  };

  const schmal = useSchmal();
  const tippLeiste = !stand.erledigt && (
    <TippLeiste
      tipps={schritt.tipps}
      gezeigt={tippsGezeigt}
      fehlversuche={stand.versuche}
      niveau={niveau}
      onZeigen={() => onStand((s) => ({ tippsGezeigt: (s.tippsGezeigt ?? 0) + 1 }))}
    />
  );
  const loesungAnbieten = !stand.erledigt && stand.versuche >= 2 && tippsGezeigt >= schritt.tipps.length && eingabe !== schritt.loesung;

  return (
    <div className="aufgabe">
      <section className="lesen">
        <Markdown text={schritt.text} />
        <Hintergrund text={schritt.hintergrund} niveau={niveau} />
        {!schmal && tippLeiste}
      </section>
      <div className="werkbank-spalte">
        <section className="werkbank werkbank-selektor" aria-label="Übungsseite">
          <form className="selektor-zeile" onSubmit={pruefe}>
            <label htmlFor={`selektor-${schritt.slug}`}>Selektor</label>
            <input
              id={`selektor-${schritt.slug}`}
              value={eingabe}
              spellCheck={false}
              autoComplete="off"
              placeholder='etwa css=[data-testid="…"]'
              onChange={(e) => {
                setEingabe(e.target.value);
                setPruefung(null);
              }}
            />
            <button type="submit" className="knopf knopf-ausfuehren">
              Prüfen
            </button>
          </form>
          <div className="werkbank-aktionen">
            {loesungAnbieten && (
              <button
                type="button"
                className="knopf knopf-leise"
                onClick={() => {
                  setEingabe(schritt.loesung!.trim());
                  setPruefung(null);
                  onStand({ loesungGeladen: true });
                }}
              >
                Musterlösung zeigen
              </button>
            )}
            {stand.erledigt && (
              <button type="button" className="knopf knopf-weiter" onClick={onWeiter}>
                {weiterText}
              </button>
            )}
          </div>
          {(pruefung || stand.erledigt) && (
            <section className="protokoll" aria-live="polite">
              <div className="protokoll-leiste">
                <StatusChip status={pruefung ? (pruefung.bestanden ? 'bestanden' : 'nicht_bestanden') : 'bestanden'} />
                <span className="protokoll-titel">{pruefung ? pruefung.meldung : 'Schon gelöst. Du kannst weiter probieren.'}</span>
              </div>
              {(pruefung?.bestanden || (!pruefung && stand.erledigt)) && <Merksatz text={schritt.merksatz} />}
            </section>
          )}
          {/* Eingabe und Ergebnis oben, auf Höhe der Aufgabe; die Seiten darunter, zwei Fassungen nebeneinander (UX-19). */}
          <div className={fassungen.length > 1 ? 'uebungsseiten uebungsseiten-zwei' : 'uebungsseiten'}>
            {fassungen.map((f, i) => (
              <Seite key={f.seite.name} fassung={f} titel={f.seite.name === 'Übungsseite' ? 'Übungsseite' : `Seite ${f.seite.name}`} treffer={pruefung?.treffer[i]} />
            ))}
          </div>
        </section>
        {schmal && tippLeiste}
      </div>
    </div>
  );
}
