import { JSDOM } from 'jsdom';
import { describe, expect, it } from 'vitest';
import { findeElemente, pruefeSelektor, zieleEntfernen } from '../../src/lib/selektor';

const SEITE = `
<header><h1>Shop</h1><button class="btn">Suche</button></header>
<form id="login">
  <label for="benutzer">Benutzer</label>
  <input id="benutzer" name="user" data-testid="benutzer">
  <input id="passwort" type="password" data-testid="passwort">
  <button class="btn btn-primary" data-testid="login-absenden" type="submit">  Anmelden  </button>
  <p class="hinweis">Noch kein Konto? <a href="#">Jetzt <b>registrieren</b></a></p>
</form>`;

const dok = (html = SEITE) => new JSDOM(html).window.document;
const namen = (html: string, selektor: string) => {
  const { elemente, fehler } = findeElemente(dok(html), selektor);
  return fehler ?? elemente.map((e) => e.tagName.toLowerCase() + (e.id ? `#${e.id}` : ''));
};

describe('findeElemente: Selektoren wie in der Browser Library', () => {
  it('css=, id= und css ohne Präfix', () => {
    expect(namen(SEITE, 'css=#benutzer')).toEqual(['input#benutzer']);
    expect(namen(SEITE, 'id=passwort')).toEqual(['input#passwort']);
    expect(namen(SEITE, '[data-testid="login-absenden"]')).toEqual(['button']);
    expect(namen(SEITE, '.btn')).toEqual(['button', 'button']);
  });

  it('text=: Teiltext ohne Groß- und Kleinschreibung, das innerste Element', () => {
    expect(namen(SEITE, 'text=anmelden')).toEqual(['button']);
    expect(namen(SEITE, 'text=registrieren')).toEqual(['b']);
    expect(namen(SEITE, 'text=Jetzt registrieren')).toEqual(['a']);
  });

  it('text="…" und "…" ohne Präfix: genau, mit Groß- und Kleinschreibung', () => {
    expect(namen(SEITE, 'text="Anmelden"')).toEqual(['button']);
    expect(namen(SEITE, 'text="anmelden"')).toEqual([]);
    expect(namen(SEITE, '"Benutzer"')).toEqual(['label']);
    expect(namen(SEITE, 'text=/^Such/')).toEqual(['button']);
  });

  it('xpath= und // ohne Präfix', () => {
    expect(namen(SEITE, 'xpath=//input[@type="password"]')).toEqual(['input#passwort']);
    expect(namen(SEITE, '//button[contains(., "Anmelden")]')).toEqual(['button']);
  });

  it('>> sucht im vorigen Treffer, XPath dann relativ', () => {
    expect(namen(SEITE, '#login >> .btn')).toEqual(['button']);
    expect(namen(SEITE, 'header >> text=Suche')).toEqual(['button']);
    expect(namen(SEITE, '#login >> //button')).toEqual(['button']);
    expect(namen(SEITE, '[data-testid="x>>y"]')).toEqual([]);
    // Wie im Original geprüft: Der Text darf im Treffer selbst stehen.
    expect(namen(SEITE, '#login >> text=Noch kein Konto')).toEqual(['p']);
    expect(namen(SEITE, 'css=label >> text=Benutzer')).toEqual(['label']);
  });

  it('meldet unlesbare Selektoren verständlich', () => {
    expect(namen(SEITE, 'css=button[')).toContain('kein gültiger CSS-Selektor');
    expect(namen(SEITE, 'xpath=//button[')).toContain('kein gültiger XPath-Ausdruck');
    expect(namen(SEITE, 'button:has-text("Anmelden")')).toContain('Playwright-Erweiterung');
    expect(namen(SEITE, '#login >>')).toContain('fehlt ein Selektor');
    expect(namen(SEITE, '  ')).toContain('leer');
  });
});

describe('pruefeSelektor', () => {
  const seite = (html: string, name = 'Seite') => {
    const doc = dok(html);
    return { doc, ziele: zieleEntfernen(doc), name };
  };
  const html = '<button class="btn" data-ziel>Anmelden</button><button class="btn">Abbrechen</button>';

  it('bestanden nur bei genau den markierten Elementen; die Markierung hilft nicht', () => {
    expect(pruefeSelektor([seite(html)], 'text=Anmelden').bestanden).toBe(true);
    expect(pruefeSelektor([seite(html)], '[data-ziel]').meldung).toBe('Der Selektor findet nichts.');
    expect(pruefeSelektor([seite(html)], '.btn').meldung).toBe('Der Selektor findet 2 Elemente, gesucht ist nur das markierte Element.');
    expect(pruefeSelektor([seite(html)], 'text=Abbrechen').meldung).toBe('Der Selektor findet 1 Element, aber nicht das markierte Element.');
  });

  it('mit Update: muss auf beiden Fassungen der Seite treffen', () => {
    const neu = '<button class="knopf" data-ziel>Anmelden</button><button class="knopf">Abbrechen</button>';
    const seiten = [seite(html, 'vor dem Update'), seite(neu, 'nach dem Update')];
    expect(pruefeSelektor(seiten, '.btn >> nth=0').bestanden).toBe(false);
    expect(pruefeSelektor(seiten, 'button.btn:first-child').meldung).toBe('Der Selektor findet nichts (nach dem Update).');
    expect(pruefeSelektor(seiten, 'text="Anmelden"').bestanden).toBe(true);
  });
});
