// Übungsseiten in der App: dasselbe Verhalten wie im Übungsbrowser (static/robot/Uebungsbrowser.py), gesteuert über
// data-Attribute. So lässt sich eine Seite von Hand ausprobieren, bevor ein Test sie bedient.

const STEUERUNG = /\s+data-(?:erscheint-nach|verschwindet-nach|verzoegerung(?:-weg)?|aktiv-nach|text-nach|neuer-text|nur-wenn)="[^"]*"/g;

/**
 * HTML zum Lesen: ohne die Attribute, die nur die Übungsseite steuern. Eine echte Seite hätte sie nicht, und
 * data-neuer-text würde die Lösung verraten. Was erst später erscheint, trägt stattdessen einen Kommentar.
 */
export function lesbaresHtml(html: string): string {
  return html
    .replace(/<[a-z][^<>]*\sdata-erscheint-nach="[^<>]*>/gi, (tag) => `<!-- erscheint erst nach dem Klick -->\n${tag}`)
    .replace(STEUERUNG, '');
}

/** data-nur-wenn="code=SOMMER; name!=*": Stehen in den Feldern gerade diese Werte? Ohne Angabe immer ja. */
export function erfuellt(bedingung: string | null, wert: (feld: string) => string): boolean {
  return (bedingung ?? '')
    .split(';')
    .filter((teil) => teil.trim())
    .every((teil) => {
      const m = /^\s*([\w-]+)\s*(!=|=)\s*(.*?)\s*$/.exec(teil);
      if (!m) return false;
      const ist = wert(m[1]).trim();
      return (m[3] === '*' ? ist !== '' : ist === m[3]) === (m[2] === '=');
    });
}

const PLATZHALTER = /\{([\w-]+)\}/g;

/** Selektor aus einem data-Attribut (css=…, id=… oder CSS) als CSS. */
function css(selektor: string): string {
  const m = /^(css|id)=(.*)$/.exec(selektor.trim());
  return !m ? selektor : m[1] === 'id' ? `#${m[2]}` : m[2];
}

/** Lässt die Seite in `wurzel` auf Klicks reagieren. Was erst nach einem Klick erscheint, fehlt bis dahin. */
export function belebe(wurzel: HTMLElement): void {
  const verborgen = Array.from(wurzel.querySelectorAll('[data-erscheint-nach]')).map((el) => ({ el, platz: document.createComment(''), vorlage: el.textContent ?? '' }));
  for (const v of verborgen) v.el.replaceWith(v.platz);
  const wert = (feld: string) => wurzel.querySelector<HTMLInputElement>(`[id="${feld}"]`)?.value ?? '';

  // „Hallo {benutzer}“ in einem Text, der nach dem Klick erscheint: der Wert aus dem Feld mit dieser id.
  const eingesetzt = (text: string) => text.replace(PLATZHALTER, (_, feld: string) => wert(feld).trim());

  wurzel.addEventListener('click', (e) => {
    const alle = [...Array.from(wurzel.querySelectorAll('*')), ...verborgen.map((v) => v.el)];
    // Erst entscheiden, dann ändern: Ein Klick wertet die Felder so aus, wie sie in diesem Moment sind.
    const taten: [number, () => void][] = [];
    for (const el of alle) {
      for (const aktion of ['erscheint', 'verschwindet', 'aktiv', 'text'] as const) {
        const selektor = el.getAttribute(`data-${aktion}-nach`);
        const ziel = selektor && wurzel.querySelector(css(selektor));
        if (!ziel || !ziel.contains(e.target as Node) || !erfuellt(el.getAttribute('data-nur-wenn'), wert)) continue;
        const ms = Number((aktion === 'verschwindet' && el.getAttribute('data-verzoegerung-weg')) || el.getAttribute('data-verzoegerung') || 0);
        const versteckt = verborgen.find((v) => v.el === el);
        const vorlage = aktion === 'text' ? el.getAttribute('data-neuer-text') : aktion === 'erscheint' ? versteckt?.vorlage : undefined;
        const text = vorlage != null && (aktion === 'text' || vorlage !== eingesetzt(vorlage)) ? eingesetzt(vorlage) : null;
        taten.push([ms, () => {
          if (text !== null) el.textContent = text;
          if (aktion === 'erscheint') versteckt?.platz.replaceWith(el);
          if (aktion === 'verschwindet') el.remove();
          if (aktion === 'aktiv') el.removeAttribute('disabled');
        }]);
      }
    }
    for (const [ms, tun] of taten) {
      if (ms) setTimeout(tun, ms);
      else tun();
    }
  });
}
