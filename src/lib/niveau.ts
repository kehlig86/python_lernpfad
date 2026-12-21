import type { Fortschritt } from './fortschritt';
import { NIVEAUS, type Lektion, type Niveau } from './lektion';

export const NIVEAU_INFO: Record<Niveau, { name: string; beschreibung: string; tippsAbFehlversuch: number }> = {
  einstieg: {
    name: 'Einstieg',
    beschreibung: 'Mehr Erklärung und mehr vorgegebener Code. Tipps gibt es sofort.',
    tippsAbFehlversuch: 0,
  },
  basis: {
    name: 'Basis',
    beschreibung: 'Der normale Weg. Tipps nach dem ersten Fehlversuch.',
    tippsAbFehlversuch: 1,
  },
  sicher: {
    name: 'Sicher',
    beschreibung: 'Weniger Gerüst, Hintergrund aufgeklappt. Tipps nach zwei Fehlversuchen.',
    tippsAbFehlversuch: 2,
  },
};

/**
 * Niveau einer Lektion: von Hand gewählt, sonst das schwächste eingestufte Konzept
 * der Lektion (Einstufungstest, Stufe 0), sonst Einstieg.
 */
export function lektionsNiveau(lektion: Lektion, fortschritt: Fortschritt): Niveau {
  const gewaehlt = fortschritt.lektionen[lektion.id]?.niveau;
  if (gewaehlt) return gewaehlt;
  const eingestuft = lektion.fuehrtEin.map((k) => fortschritt.einstufung?.[k]);
  if (eingestuft.length && eingestuft.every((n): n is Niveau => !!n)) {
    return NIVEAUS[Math.min(...eingestuft.map((n) => NIVEAUS.indexOf(n)))];
  }
  return 'einstieg';
}
