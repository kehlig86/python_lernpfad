import type { Fortschritt, LektionStand } from './fortschritt';
import { ANTWORT_TYPEN, NIVEAUS, NUR_LESEN_TYPEN, type Lektion, type Niveau, type Schritt } from './lektion';

export interface NiveauInfo {
  name: string;
  fuerWen: string;
  beschreibung: string;
  merkmale: string[];
  tippsAbFehlversuch: number;
}

export const NIVEAU_INFO: Record<Niveau, NiveauInfo> = {
  einstieg: {
    name: 'Einstieg',
    fuerWen: 'Ich fange gerade an.',
    beschreibung:
      'Du liest Beispiele, sagst ihre Ausgabe voraus und ergänzt einzelne Werte in fertigem Code. Ganze Zeilen selbst schreiben kommt ab Basis.',
    merkmale: ['Ausführliche Erklärungen', 'Zwei Vorhersagen pro Lektion', 'Einzelne Werte ergänzen', 'Tipps sofort'],
    tippsAbFehlversuch: 0,
  },
  basis: {
    name: 'Basis',
    fuerWen: 'Ich kenne die Grundbegriffe.',
    beschreibung: 'Kurze Erklärung, dann änderst du Code, findest Fehler und schreibst selbst, ohne Vorlage.',
    merkmale: ['Kurze Erklärungen', 'Eine Vorhersage pro Lektion', 'Schreiben ohne Vorlage', 'Tipps nach 1 Fehlversuch'],
    tippsAbFehlversuch: 1,
  },
  sicher: {
    name: 'Sicher',
    fuerWen: 'Ich lese Python und will es anwenden.',
    beschreibung: 'Kompakte Erklärung, danach schreibst du vor allem selbst, plus eine Herausforderung mit Sonderfällen.',
    merkmale: ['Hintergrund aufgeklappt', 'Zwei Schreibaufgaben', 'Herausforderung mit Sonderfällen', 'Tipps nach 2 Fehlversuchen'],
    tippsAbFehlversuch: 2,
  },
};

/** Niveau aus dem Einstufungstest: das schwächste eingestufte Konzept der Lektion. */
function ausEinstufung(lektion: Lektion, fortschritt: Fortschritt): Niveau | undefined {
  const eingestuft = lektion.fuehrtEin.map((k) => fortschritt.einstufung?.[k]);
  if (!eingestuft.length || !eingestuft.every((n): n is Niveau => !!n)) return undefined;
  return NIVEAUS[Math.min(...eingestuft.map((n) => NIVEAUS.indexOf(n)))];
}

/** Kurzform für die Niveau-Auswahl in der Lektion: was man tut und wie viel Hilfe es gibt (G-023). */
export const NIVEAU_KURZ: Record<Niveau, string> = {
  einstieg: 'Lücken füllen, viel Hilfe',
  basis: 'selbst schreiben, etwas Hilfe',
  sicher: 'selbst schreiben, kaum Hilfe',
};

/** Reihenfolge: nur für diese Lektion gewählt > Einstufungstest > allgemeines Niveau > Einstieg. Die Einführung hat kein Niveau. */
export function lektionsNiveau(lektion: Lektion, fortschritt: Fortschritt): Niveau {
  if (lektion.einfuehrung) return 'einstieg';
  return fortschritt.lektionen[lektion.id]?.niveau ?? ausEinstufung(lektion, fortschritt) ?? fortschritt.niveau ?? 'einstieg';
}

/** Niveau, das ohne Überschreiben für diese Lektion gälte, und woher es kommt. */
export function standardNiveau(lektion: Lektion, fortschritt: Fortschritt): { niveau: Niveau; quelle: 'einstufung' | 'allgemein' } {
  const eingestuft = ausEinstufung(lektion, fortschritt);
  return eingestuft ? { niveau: eingestuft, quelle: 'einstufung' } : { niveau: fortschritt.niveau ?? 'einstieg', quelle: 'allgemein' };
}

/**
 * Vorschlag nach einer Lektion: alles beim ersten Versuch ohne Tipps -> eine Stufe höher;
 * zwei oder mehr Musterlösungen -> eine Stufe tiefer.
 */
export function niveauVorschlag(niveau: Niveau, schritte: Schritt[], stand: LektionStand | undefined): Niveau | null {
  const aufgaben = schritte.filter((s) => !NUR_LESEN_TYPEN.includes(s.typ) && s.typ !== 'lokal');
  const st = aufgaben.map((s) => ({ s, st: stand?.schritte[s.slug] }));
  const mitLoesung = st.filter(({ st }) => st?.mitLoesung).length;
  const glatt = st.every(({ s, st }) =>
    ANTWORT_TYPEN.includes(s.typ)
      ? st?.vorhersageRichtig
      : st?.erledigt && st.versuche <= (s.typ === 'bug' ? 2 : 1) && !st.tippsGezeigt && !st.mitLoesung,
  );
  const i = NIVEAUS.indexOf(niveau);
  if (glatt && i < NIVEAUS.length - 1) return NIVEAUS[i + 1];
  if (mitLoesung >= 2 && i > 0) return NIVEAUS[i - 1];
  return null;
}
