import { JSDOM } from 'jsdom';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { belebe, erfuellt, lesbaresHtml } from '../../src/lib/uebungsseite';

const SEITE = `<p>Summe: <strong id="summe" data-text-nach="id=einloesen" data-nur-wenn="code=SOMMER" data-neuer-text="42 EUR">52 EUR</strong></p>
<input id="code"><button id="einloesen"><span>Einlösen</span></button>
<p id="hinweis" data-erscheint-nach="id=einloesen" data-nur-wenn="code!=SOMMER">Diesen Code gibt es nicht.</p>
<p id="laden" data-verschwindet-nach="id=einloesen" data-verzoegerung="50">Lädt</p>`;

const fenster = new JSDOM('').window;
beforeAll(() => {
  vi.stubGlobal('document', fenster.document);
});

function seite(html = SEITE): HTMLElement {
  const el = fenster.document.createElement('div');
  el.innerHTML = html;
  belebe(el);
  return el;
}
const klick = (el: HTMLElement, sel: string) => el.querySelector(sel)!.dispatchEvent(new fenster.MouseEvent('click', { bubbles: true }));

describe('Übungsseite von Hand bedienen', () => {
  it('reagiert auf den Klick nur, wenn die Felder passen; was erst später erscheint, fehlt bis dahin', () => {
    const el = seite();
    expect(el.querySelector('#hinweis')).toBeNull();
    klick(el, '#einloesen');
    expect(el.querySelector('#summe')!.textContent).toBe('52 EUR');
    expect(el.querySelector('#hinweis')!.textContent).toBe('Diesen Code gibt es nicht.');

    const mitCode = seite();
    mitCode.querySelector<HTMLInputElement>('#code')!.value = ' SOMMER ';
    klick(mitCode, '#einloesen span');
    expect(mitCode.querySelector('#summe')!.textContent).toBe('42 EUR');
    expect(mitCode.querySelector('#hinweis')).toBeNull();
  });

  it('setzt Feldwerte in den Text ein, der nach dem Klick erscheint, auch beim zweiten Mal', () => {
    const el = seite('<input id="benutzer"><button id="los">Los</button><p id="gruss" data-erscheint-nach="id=los">Hallo {benutzer}</p>');
    const feld = el.querySelector<HTMLInputElement>('#benutzer')!;
    feld.value = 'ben';
    klick(el, '#los');
    expect(el.querySelector('#gruss')!.textContent).toBe('Hallo ben');
    feld.value = 'anna';
    klick(el, '#los');
    expect(el.querySelector('#gruss')!.textContent).toBe('Hallo anna');
  });

  it('verzögert, was eine Verzögerung hat', async () => {
    const el = seite();
    klick(el, '#einloesen');
    expect(el.querySelector('#laden')).not.toBeNull();
    await new Promise((r) => setTimeout(r, 80));
    expect(el.querySelector('#laden')).toBeNull();
  });

  it('data-nur-wenn: gleich, ungleich, irgendetwas, mehrere', () => {
    const felder: Record<string, string> = { a: 'x', b: '' };
    const wert = (f: string) => felder[f] ?? '';
    expect([null, '', 'a=x', 'a!=x', 'a=*', 'b=*', 'b!=*', 'a=x; b!=*', 'a=x; b=*', 'kaputt'].map((b) => erfuellt(b, wert))).toEqual([
      true, true, true, false, true, false, true, true, false, false,
    ]);
  });

  it('zeigt das HTML ohne Steuerung und ohne die Lösung', () => {
    const html = lesbaresHtml(SEITE);
    expect(html).not.toMatch(/data-|42 EUR/);
    expect(html).toContain('<strong id="summe">52 EUR</strong>');
    expect(html).toContain('<!-- erscheint erst nach dem Klick -->\n<p id="hinweis">Diesen Code gibt es nicht.</p>');
    expect(lesbaresHtml('<input id="x" data-testid="feld">')).toBe('<input id="x" data-testid="feld">');
  });
});
