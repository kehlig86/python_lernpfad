// Mini-Projekte aus ihrer kompakten Quelle erzeugen (Gutachten G-012).
//
// Ein Mini-Projekt zeigt ein fremdes Skript und lässt es mehrfach bearbeiten: Startcode je Niveau, Lösung, falsche und
// richtige Varianten. Ausgeschrieben steht dasselbe Skript dann 10- bis 20-mal in der Datei. In der Quelle
// `mini-projekt-<id>.quelle.md` steht es einmal; jede Kopie nennt nur, was sie anders macht.
//
// Code-Blöcke in der Quelle tragen zusätzlich zur Rolle zwei Attribute:
//   ```python name=skript              merkt sich den Inhalt unter dem Namen „skript“
//   ```python loesung aus=skript       Inhalt ist ein Diff gegen „skript“
//   ```python falsch aus=loesung       Diff gegen die Lösung desselben Schritts
//   ```python start aus=vorher/loesung Diff gegen die Lösung des Schritts mit der id „vorher“
// Ein Diff besteht aus Abschnitten, getrennt durch eine Zeile „@@“. Jede Zeile beginnt mit „  “ (bleibt), „- “ (fällt
// weg) oder „+ “ (kommt dazu); „-“ und „+“ allein stehen für eine leere Zeile, eine leere Zeile bleibt leer. Die Zeilen
// mit „  “ und „- “ eines Abschnitts müssen genau einmal zusammenhängend in der Vorlage stehen. Ein leerer Diff ist
// eine unveränderte Kopie.
//
// Erzeugt wird `mini-projekt-<id>.md` daneben, im normalen Lektionsformat und ohne die Attribute. Die erzeugten
// Dateien stehen in .gitignore; Vite (App, Vitest) und Playwright erzeugen sie beim Start selbst.

import { readdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const QUELLE = '.quelle.md';

/** Rollen, deren Inhalt später als Vorlage `<schritt>/<rolle>` oder `<rolle>` dienen kann. */
const VORLAGEN_ROLLEN = new Set(['start', 'loesung', 'code']);

/** Diff auf eine Vorlage anwenden. Wirft mit verständlicher Meldung, wenn ein Abschnitt nicht genau einmal passt. */
export function wendeAn(vorlage, diff) {
  if (diff.trim() === '') return vorlage;
  const abschnitte = [[]];
  for (const zeile of diff.split('\n')) {
    if (zeile === '@@') abschnitte.push([]);
    else abschnitte.at(-1).push(zeile);
  }
  let zeilen = vorlage.split('\n');
  for (const [n, abschnitt] of abschnitte.entries()) {
    const alt = [];
    const neu = [];
    for (const z of abschnitt) {
      if (z === '') { alt.push(''); neu.push(''); }
      else if (z === '-') alt.push('');
      else if (z === '+') neu.push('');
      else if (z.length >= 2 && z[1] === ' ' && ' -+'.includes(z[0])) {
        if (z[0] !== '+') alt.push(z.slice(2));
        if (z[0] !== '-') neu.push(z.slice(2));
      } else throw new Error(`Diff-Abschnitt ${n + 1}: Zeile beginnt nicht mit "  ", "- " oder "+ ": ${JSON.stringify(z)}`);
    }
    if (alt.length === 0) throw new Error(`Diff-Abschnitt ${n + 1}: braucht mindestens eine Zeile mit "  " oder "- " als Anker`);
    const treffer = [];
    for (let i = 0; i + alt.length <= zeilen.length; i++) {
      if (alt.every((z, j) => zeilen[i + j] === z)) treffer.push(i);
    }
    if (treffer.length !== 1) {
      throw new Error(`Diff-Abschnitt ${n + 1}: passt ${treffer.length}-mal statt genau einmal (Anfang: ${JSON.stringify(alt[0])})`);
    }
    zeilen = [...zeilen.slice(0, treffer[0]), ...neu, ...zeilen.slice(treffer[0] + alt.length)];
  }
  return zeilen.join('\n');
}

/** Eine Quelle in das normale Lektionsformat übersetzen. `datei` steht nur in Meldungen und im Kopf. */
export function erzeuge(quelle, datei = 'Quelle') {
  const namen = new Map();
  const zeilen = quelle.split('\n');
  const aus = [];
  let schritt = '';
  for (let i = 0; i < zeilen.length; i++) {
    const zeile = zeilen[i];
    const ueberschrift = /^## .*\{([^}]*)\}\s*$/.exec(zeile);
    if (ueberschrift) schritt = /(?:^|\s)id=([\w-]+)/.exec(ueberschrift[1])?.[1] ?? '';
    const fence = /^```([\w-]+)((?:[ \t]+\S+)*)[ \t]*$/.exec(zeile);
    if (!fence) { aus.push(zeile); continue; }
    const ende = zeilen.indexOf('```', i + 1);
    if (ende < 0) throw new Error(`${datei}:${i + 1}: Code-Block wird nicht geschlossen`);
    const teile = fence[2].trim() ? fence[2].trim().split(/[ \t]+/) : [];
    const attr = Object.fromEntries(teile.filter((t) => /^(name|aus)=/.test(t)).map((t) => t.split('=')));
    const rest = teile.filter((t) => !/^(name|aus)=/.test(t));
    const rolle = rest[0] && !rest[0].includes('=') ? rest[0] : '';
    let inhalt = zeilen.slice(i + 1, ende).join('\n');
    if (attr.aus) {
      const vorlage = namen.get(attr.aus) ?? namen.get(`${schritt}/${attr.aus}`);
      if (vorlage === undefined) throw new Error(`${datei}:${i + 1}: aus=${attr.aus} ist weiter oben nicht bekannt`);
      try {
        inhalt = wendeAn(vorlage, inhalt);
      } catch (e) {
        throw new Error(`${datei}:${i + 1} (aus=${attr.aus}): ${e.message}`);
      }
    }
    if (attr.name) {
      if (namen.has(attr.name)) throw new Error(`${datei}:${i + 1}: name=${attr.name} gibt es schon`);
      namen.set(attr.name, inhalt);
    }
    if (schritt && VORLAGEN_ROLLEN.has(rolle) && !namen.has(`${schritt}/${rolle}`)) namen.set(`${schritt}/${rolle}`, inhalt);
    aus.push('```' + [fence[1], ...rest].join(' '), ...(inhalt === '' && zeilen[i + 1] === '```' ? [] : inhalt.split('\n')), '```');
    i = ende;
  }
  return aus.join('\n');
}

function quellen(ordner) {
  return readdirSync(ordner, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? quellen(join(ordner, e.name)) : e.name.endsWith(QUELLE) ? [join(ordner, e.name)] : [],
  );
}

/** Eine Quelle erzeugen; schreibt nur, wenn sich etwas geändert hat (sonst laufen Watcher im Kreis). */
export function erzeugeDatei(pfad, wurzel) {
  const ziel = pfad.slice(0, -QUELLE.length) + '.md';
  const relativ = pfad.slice(wurzel.length + 1);
  const text = erzeuge(readFileSync(pfad, 'utf8'), relativ);
  if (!existsSync(ziel) || readFileSync(ziel, 'utf8') !== text) writeFileSync(ziel, text);
  return ziel;
}

/** Alle Quellen unter lessons/ erzeugen. Gibt die erzeugten Pfade zurück. */
export function erzeugeAlle(wurzel = fileURLToPath(new URL('..', import.meta.url)).replace(/\/$/, '')) {
  return quellen(join(wurzel, 'lessons')).map((p) => erzeugeDatei(p, wurzel));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const erzeugt = erzeugeAlle();
  console.log(`${erzeugt.length} Mini-Projekte erzeugt`);
}
