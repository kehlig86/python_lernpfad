// Selektoren wie in der Browser Library (Playwright): css=, id=, text=, xpath= und Verketten mit >>.
// Läuft gegen ein echtes DOM: im Browser aus DOMParser, in den Tests aus jsdom.
//
// Regeln wie in Playwright:
//   ohne Präfix: beginnt mit // oder .. → xpath, mit " oder ' → text (genau), sonst css
//   text=Anmelden     Teiltext, ohne Groß- und Kleinschreibung, Leerräume zusammengefasst; das innerste Element zählt
//   text="Anmelden"   genau dieser Text, mit Groß- und Kleinschreibung
//   text=/regex/i     regulärer Ausdruck
//   a >> b            b wird in jedem Treffer von a gesucht; ein Text-Selektor prüft dabei auch den Treffer selbst

export interface SelektorErgebnis {
  elemente: Element[];
  /** Verständliche Meldung, wenn der Selektor nicht gelesen werden kann. */
  fehler?: string;
}

type Engine = 'css' | 'id' | 'text' | 'xpath';

/** Zerlegt an >> außerhalb von Anführungszeichen und Klammern. */
function teile(selektor: string): string[] {
  const ergebnis: string[] = [];
  let aktuell = '';
  let quote = '';
  let tiefe = 0;
  for (let i = 0; i < selektor.length; i++) {
    const z = selektor[i];
    if (quote) {
      if (z === '\\') {
        aktuell += z + (selektor[i + 1] ?? '');
        i++;
        continue;
      }
      if (z === quote) quote = '';
    } else if (z === '"' || z === "'") {
      quote = z;
    } else if ('[('.includes(z)) {
      tiefe++;
    } else if ('])'.includes(z)) {
      tiefe = Math.max(0, tiefe - 1);
    } else if (z === '>' && selektor[i + 1] === '>' && tiefe === 0) {
      ergebnis.push(aktuell.trim());
      aktuell = '';
      i++;
      continue;
    }
    aktuell += z;
  }
  ergebnis.push(aktuell.trim());
  return ergebnis;
}

function engineUndAusdruck(teil: string): [Engine, string] {
  const m = /^(css|id|text|xpath)=([\s\S]*)$/.exec(teil);
  if (m) return [m[1] as Engine, m[2].trim()];
  if (teil.startsWith('//') || teil.startsWith('..')) return ['xpath', teil];
  if (teil.startsWith('"') || teil.startsWith("'")) return ['text', teil];
  return ['css', teil];
}

const normal = (text: string) => text.replace(/\s+/g, ' ').trim();
const OHNE_TEXT = new Set(['SCRIPT', 'STYLE', 'HEAD', 'TITLE', 'TEMPLATE', 'NOSCRIPT']);

function textPruefer(ausdruck: string): (text: string) => boolean {
  const regex = /^\/(.+)\/([a-z]*)$/.exec(ausdruck);
  if (regex) {
    const r = new RegExp(regex[1], regex[2]);
    return (t) => r.test(t);
  }
  const genau = /^(["'])([\s\S]*)\1$/.exec(ausdruck);
  if (genau) {
    const soll = normal(genau[2]);
    return (t) => t === soll;
  }
  const soll = normal(ausdruck).toLowerCase();
  return (t) => t.toLowerCase().includes(soll);
}

function alleElemente(wurzel: Document | Element): Element[] {
  const start = wurzel.nodeType === 9 ? ((wurzel as Document).body ?? (wurzel as Document).documentElement) : (wurzel as Element);
  return Array.from(start.querySelectorAll('*'));
}

function suche(engine: Engine, ausdruck: string, wurzel: Document | Element): Element[] {
  switch (engine) {
    case 'id':
      return Array.from(wurzel.querySelectorAll(`[id="${ausdruck.replace(/(["\\])/g, '\\$1')}"]`));
    case 'css':
      return Array.from(wurzel.querySelectorAll(ausdruck));
    case 'text': {
      const passt = textPruefer(ausdruck);
      // In einer Kette zählt wie in Playwright auch das Element selbst, in dem gesucht wird.
      const bereich = wurzel.nodeType === 9 ? alleElemente(wurzel) : [wurzel as Element, ...alleElemente(wurzel)];
      const kandidaten = bereich.filter((e) => !OHNE_TEXT.has(e.tagName) && passt(normal(e.textContent ?? '')));
      const menge = new Set(kandidaten);
      // Das innerste Element zählt: keins, in dem ein Kind den Text auch schon trägt.
      return kandidaten.filter((e) => !Array.from(e.children).some((k) => menge.has(k)));
    }
    case 'xpath': {
      const doc = wurzel.nodeType === 9 ? (wurzel as Document) : (wurzel as Element).ownerDocument;
      // In einer Kette gilt XPath relativ zum vorigen Treffer, wie in Playwright.
      const pfad = wurzel.nodeType !== 9 && ausdruck.startsWith('/') ? `.${ausdruck}` : ausdruck;
      const r = doc.evaluate(pfad, wurzel, null, 7 /* ORDERED_NODE_SNAPSHOT_TYPE */, null);
      const ergebnis: Element[] = [];
      for (let i = 0; i < r.snapshotLength; i++) {
        const k = r.snapshotItem(i);
        if (k && k.nodeType === 1) ergebnis.push(k as Element);
      }
      return ergebnis;
    }
  }
}

function inDokumentReihenfolge(elemente: Element[]): Element[] {
  return [...new Set(elemente)].sort((a, b) => (a === b ? 0 : a.compareDocumentPosition(b) & 4 ? -1 : 1));
}

const NAMEN: Record<Engine, string> = { css: 'CSS-Selektor', id: 'id-Selektor', text: 'Text-Selektor', xpath: 'XPath-Ausdruck' };

export function findeElemente(doc: Document, selektor: string): SelektorErgebnis {
  const roh = selektor.trim();
  if (!roh) return { elemente: [], fehler: 'Der Selektor ist leer.' };
  let wurzeln: (Document | Element)[] = [doc];
  for (const teil of teile(roh)) {
    if (!teil) return { elemente: [], fehler: 'Vor oder nach >> fehlt ein Selektor.' };
    const [engine, ausdruck] = engineUndAusdruck(teil);
    if (!ausdruck) return { elemente: [], fehler: `Hinter ${engine}= fehlt der Ausdruck.` };
    if (engine === 'css' && /:(has-text|text|visible|nth-match)\b/.test(ausdruck)) {
      return { elemente: [], fehler: `„${ausdruck}“ nutzt eine Playwright-Erweiterung, die die Übung nicht kennt. Nimm text= oder css= ohne Erweiterung.` };
    }
    try {
      wurzeln = inDokumentReihenfolge(wurzeln.flatMap((w) => suche(engine, ausdruck, w)));
    } catch {
      return { elemente: [], fehler: `„${ausdruck}“ ist kein gültiger ${NAMEN[engine]}.` };
    }
  }
  return { elemente: wurzeln as Element[] };
}

/** Holt die markierten Ziel-Elemente (data-ziel) aus der Seite und entfernt die Markierung, damit sie nicht hilft. */
export function zieleEntfernen(doc: Document): Element[] {
  const ziele = Array.from(doc.querySelectorAll('[data-ziel]'));
  for (const z of ziele) z.removeAttribute('data-ziel');
  return ziele;
}

export interface Uebungsseite {
  doc: Document;
  ziele: Element[];
  /** Bezeichnung in Meldungen, etwa „nach dem Update“. */
  name: string;
}

export interface SelektorPruefung {
  bestanden: boolean;
  meldung: string;
  /** Treffer je Seite, in der Reihenfolge der Seiten. */
  treffer: Element[][];
}

const anzahl = (n: number) => (n === 1 ? '1 Element' : `${n} Elemente`);

/** Bestanden, wenn der Selektor auf jeder Seite genau die markierten Elemente findet. */
export function pruefeSelektor(seiten: Uebungsseite[], selektor: string): SelektorPruefung {
  const treffer: Element[][] = [];
  for (const seite of seiten) {
    const { elemente, fehler } = findeElemente(seite.doc, selektor);
    if (fehler) return { bestanden: false, meldung: fehler, treffer: [] };
    treffer.push(elemente);
  }
  for (const [i, seite] of seiten.entries()) {
    const gefunden = treffer[i];
    const wo = seiten.length > 1 ? ` (${seite.name})` : '';
    const gesucht = seite.ziele.length === 1 ? 'das markierte Element' : `die ${seite.ziele.length} markierten Elemente`;
    const gleich = gefunden.length === seite.ziele.length && seite.ziele.every((z) => gefunden.includes(z));
    if (gleich) continue;
    if (!gefunden.length) return { bestanden: false, meldung: `Der Selektor findet nichts${wo}.`, treffer };
    const fremde = gefunden.filter((e) => !seite.ziele.includes(e)).length;
    if (fremde === 0) return { bestanden: false, meldung: `Der Selektor findet ${anzahl(gefunden.length)}${wo}, gesucht sind ${gesucht}.`, treffer };
    if (gefunden.length > seite.ziele.length) {
      return { bestanden: false, meldung: `Der Selektor findet ${anzahl(gefunden.length)}${wo}, gesucht ist nur ${gesucht}.`, treffer };
    }
    return { bestanden: false, meldung: `Der Selektor findet ${anzahl(gefunden.length)}${wo}, aber nicht ${gesucht}.`, treffer };
  }
  const n = seiten[0].ziele.length;
  return { bestanden: true, meldung: seiten.length > 1 ? `Genau ${n === 1 ? 'das gesuchte Element' : 'die gesuchten Elemente'}, vor und nach dem Update.` : `Genau ${n === 1 ? 'das gesuchte Element' : 'die gesuchten Elemente'}.`, treffer };
}
