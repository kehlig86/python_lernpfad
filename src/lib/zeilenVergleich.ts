// Wo weicht eine Vorhersage von der echten Ausgabe ab? Zeile für Zeile, und in einer geänderten Zeile die Stelle.
// Grundlage ist eine LCS über die Zeilen: Vergisst jemand eine Zeile in der Mitte, sind die folgenden trotzdem richtig.

interface Teil {
  text: string;
  /** Dieser Teil weicht ab. */
  markiert: boolean;
}

export interface Zeile {
  /** gleich: stimmt; anders: gibt es auf beiden Seiten, aber verschieden; allein: nur auf dieser Seite. */
  art: 'gleich' | 'anders' | 'allein';
  teile: Teil[];
}

function zeilen(text: string): string[] {
  const z = text.replace(/\r\n/g, '\n').split('\n').map((s) => s.trimEnd());
  while (z.length && z[0] === '') z.shift();
  while (z.length && z[z.length - 1] === '') z.pop();
  return z;
}

/** Gleicher Anfang und gleiches Ende bleiben unmarkiert, dazwischen liegt die Abweichung. */
function stelle(a: string, b: string): [Teil[], Teil[]] {
  let vorn = 0;
  while (vorn < a.length && vorn < b.length && a[vorn] === b[vorn]) vorn++;
  let hinten = 0;
  while (hinten < a.length - vorn && hinten < b.length - vorn && a[a.length - 1 - hinten] === b[b.length - 1 - hinten]) hinten++;
  const teile = (s: string): Teil[] =>
    [
      { text: s.slice(0, vorn), markiert: false },
      // Eine leere Abweichung (etwa ein fehlendes Zeichen) bekommt ein schmales Zeichen, damit man die Stelle sieht.
      { text: s.slice(vorn, s.length - hinten) || '\u2009', markiert: true },
      { text: s.slice(s.length - hinten), markiert: false },
    ].filter((t) => t.text !== '');
  return [teile(a), teile(b)];
}

/** Zeilen von Vorhersage und Ausgabe, jeweils mit markierten Abweichungen. */
export function zeilenVergleich(vorhersage: string, ausgabe: string): { vorhersage: Zeile[]; ausgabe: Zeile[] } {
  const v = zeilen(vorhersage);
  const a = zeilen(ausgabe);
  // LCS-Tabelle von hinten: l[i][j] = Länge der längsten gemeinsamen Folge ab v[i], a[j].
  const l = Array.from({ length: v.length + 1 }, () => new Array<number>(a.length + 1).fill(0));
  for (let i = v.length - 1; i >= 0; i--) for (let j = a.length - 1; j >= 0; j--) l[i][j] = v[i] === a[j] ? l[i + 1][j + 1] + 1 : Math.max(l[i + 1][j], l[i][j + 1]);

  const links: Zeile[] = [];
  const rechts: Zeile[] = [];
  const offenV: string[] = [];
  const offenA: string[] = [];
  // Abweichende Zeilen zwischen zwei Treffern: paarweise als „anders“ mit Stelle, der Rest steht allein.
  const leeren = () => {
    const paare = Math.min(offenV.length, offenA.length);
    for (let k = 0; k < paare; k++) {
      const [tv, ta] = stelle(offenV[k], offenA[k]);
      links.push({ art: 'anders', teile: tv });
      rechts.push({ art: 'anders', teile: ta });
    }
    for (const s of offenV.slice(paare)) links.push({ art: 'allein', teile: [{ text: s || '\u2009', markiert: true }] });
    for (const s of offenA.slice(paare)) rechts.push({ art: 'allein', teile: [{ text: s || '\u2009', markiert: true }] });
    offenV.length = 0;
    offenA.length = 0;
  };
  let i = 0;
  let j = 0;
  while (i < v.length || j < a.length) {
    if (i < v.length && j < a.length && v[i] === a[j]) {
      leeren();
      links.push({ art: 'gleich', teile: [{ text: v[i], markiert: false }] });
      rechts.push({ art: 'gleich', teile: [{ text: a[j], markiert: false }] });
      i++;
      j++;
    } else if (j >= a.length || (i < v.length && l[i + 1][j] >= l[i][j + 1])) {
      offenV.push(v[i++]);
    } else {
      offenA.push(a[j++]);
    }
  }
  leeren();
  return { vorhersage: links, ausgabe: rechts };
}
