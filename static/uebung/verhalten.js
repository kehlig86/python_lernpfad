// Spielt die data-Attribute des Übungsbrowsers im echten Browser nach: auf den Übungsseiten unter uebung/ (F92)
// und in der Gegenprobe mit der echten Browser Library (scripts/browser-gegenprobe/).
(() => {
  const css = (sel) => { const m = /^(css|id)=(.*)$/.exec(sel.trim()); if (!m) return sel; return m[1] === 'id' ? `#${m[2]}` : m[2]; };
  // data-nur-wenn="code=SOMMER; name!=*": nur, wenn die Felder beim Klick diese Werte haben (wie im Übungsbrowser).
  const feld = (id) => (document.getElementById(id)?.value ?? '').trim();
  // „Hallo {benutzer}“ in einem Text, der nach dem Klick erscheint: der Wert aus dem Feld mit dieser id.
  const eingesetzt = (text) => text.replace(/\{([\w-]+)\}/g, (_, id) => feld(id));
  const erfuellt = (text) => (text ?? '').split(';').filter((t) => t.trim()).every((teil) => {
    const m = /^\s*([\w-]+)\s*(!=|=)\s*(.*?)\s*$/.exec(teil);
    if (!m) return false;
    const ist = feld(m[1]);
    return (m[3] === '*' ? ist !== '' : ist === m[3]) === (m[2] === '=');
  });
  const verborgen = [];
  for (const el of [...document.querySelectorAll('[data-erscheint-nach]')]) {
    verborgen.push({ el, eltern: el.parentNode, naechstes: el.nextSibling, vorlage: el.textContent });
  }
  for (const v of verborgen) v.el.remove();
  document.addEventListener('click', (e) => {
    const alle = [...document.querySelectorAll('*'), ...verborgen.map((v) => v.el)];
    for (const el of alle) {
      for (const [attr, aktion] of [['data-erscheint-nach', 'erscheint'], ['data-verschwindet-nach', 'verschwindet'], ['data-aktiv-nach', 'aktiv'], ['data-text-nach', 'text']]) {
        const sel = el.getAttribute(attr);
        if (!sel) continue;
        const ziel = document.querySelector(css(sel));
        if (!ziel || !(ziel === e.target || ziel.contains(e.target)) || !erfuellt(el.getAttribute('data-nur-wenn'))) continue;
        const ms = Number((aktion === 'verschwindet' && el.getAttribute('data-verzoegerung-weg')) || el.getAttribute('data-verzoegerung') || 0);
        const vorlage = aktion === 'text' ? el.getAttribute('data-neuer-text') : aktion === 'erscheint' ? verborgen.find((v) => v.el === el)?.vorlage : null;
        const text = vorlage != null && (aktion === 'text' || /\{[\w-]+\}/.test(vorlage)) ? eingesetzt(vorlage) : null;
        const tun = () => {
          if (text !== null) el.textContent = text;
          if (aktion === 'erscheint') { const v = verborgen.find((x) => x.el === el); if (v) v.eltern.insertBefore(el, v.naechstes && v.naechstes.parentNode ? v.naechstes : null); }
          if (aktion === 'verschwindet') el.remove();
          if (aktion === 'aktiv') el.removeAttribute('disabled');
        };
        // Ohne Verzögerung gleich im Klick, wie eine Ladeanzeige, die die Anwendung sofort zeigt.
        if (ms) setTimeout(tun, ms); else tun();
      }
    }
  }, true);
  document.querySelectorAll('form').forEach((f) => f.addEventListener('submit', (e) => e.preventDefault()));
})();
