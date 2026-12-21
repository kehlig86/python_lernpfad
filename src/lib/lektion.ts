// Parser für Lektionsdateien (Markdown mit Frontmatter). Wird von der App und den Tests genutzt.
//
// Aufbau einer Lektion:
//   ---                                 Frontmatter: id, titel, stufe, block, block_titel, nummer, dauer_min,
//                                       fuehrt_ein: [...], braucht: [...]
//   ## Titel {typ=luecke niveau=einstieg,basis}
//                                       ein Schritt pro "## "-Überschrift
//                                       typ: info | vorhersage | luecke | bug | aendern | schreiben
//                                       niveau (optional): Schritt nur für diese Niveaus zeigen
//   ```python start                     Rollen-Blöcke, siehe ROLLEN
//
// Code-Blöcke ohne Rolle bleiben normaler Text (Beispiele).

export type SchrittTyp = 'info' | 'vorhersage' | 'luecke' | 'bug' | 'aendern' | 'schreiben';
export type Niveau = 'einstieg' | 'basis' | 'sicher';

export const SCHRITT_TYPEN: readonly SchrittTyp[] = ['info', 'vorhersage', 'luecke', 'bug', 'aendern', 'schreiben'];
export const AUFGABEN_TYPEN: readonly SchrittTyp[] = ['luecke', 'bug', 'aendern', 'schreiben'];
export const NIVEAUS: readonly Niveau[] = ['einstieg', 'basis', 'sicher'];

// start = Startcode für "basis" und Rückfall für die anderen Niveaus.
const ROLLEN = [
  'code',
  'start',
  'start-einstieg',
  'start-sicher',
  'check',
  'loesung',
  'erklaerung',
  'hintergrund',
  'tipp',
] as const;
type Rolle = (typeof ROLLEN)[number];

export interface Schritt {
  slug: string;
  titel: string;
  typ: SchrittTyp;
  /** Nur für diese Niveaus sichtbar; undefined = für alle. */
  niveaus?: Niveau[];
  text: string;
  code?: string;
  start?: string;
  startVarianten: Partial<Record<Niveau, string>>;
  check?: string;
  loesung?: string;
  erklaerung?: string;
  hintergrund?: string;
  tipps: string[];
}

export interface Lektion {
  id: string;
  titel: string;
  stufe: number;
  block: number;
  blockTitel: string;
  nummer: number;
  dauerMin: number;
  fuehrtEin: string[];
  braucht: string[];
  schritte: Schritt[];
  quelle: string;
}

export class LektionsFehler extends Error {}

export function istAufgabe(typ: SchrittTyp): boolean {
  return AUFGABEN_TYPEN.includes(typ);
}

export function istSichtbar(schritt: Schritt, niveau: Niveau): boolean {
  return !schritt.niveaus || schritt.niveaus.includes(niveau);
}

export function sichtbareSchritte(lektion: Lektion, niveau: Niveau): Schritt[] {
  return lektion.schritte.filter((s) => istSichtbar(s, niveau));
}

/** Startcode für ein Niveau; ohne eigene Variante gilt "start". */
export function startFuer(schritt: Schritt, niveau: Niveau): string {
  return schritt.startVarianten[niveau] ?? schritt.start ?? '';
}

/** Alle Startcode-Varianten eines Schritts (ohne Duplikate). */
export function alleStarts(schritt: Schritt): string[] {
  return [...new Set(NIVEAUS.map((n) => startFuer(schritt, n)).filter(Boolean))];
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/ä/g, 'ae')
    .replace(/ö/g, 'oe')
    .replace(/ü/g, 'ue')
    .replace(/ß/g, 'ss')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

type Wert = string | number | string[];

function parseFrontmatter(block: string, fehler: (m: string) => never): Record<string, Wert> {
  const werte: Record<string, Wert> = {};
  for (const zeile of block.split('\n')) {
    if (!zeile.trim() || zeile.trim().startsWith('#')) continue;
    const m = /^([a-z_]+):\s*(.*)$/.exec(zeile);
    if (!m) fehler(`Ungültige Frontmatter-Zeile: "${zeile}"`);
    const [, schluessel, roh] = m!;
    const wert = roh.trim();
    if (wert.startsWith('[') && wert.endsWith(']')) {
      werte[schluessel] = wert.slice(1, -1).split(',').map((s) => s.trim()).filter(Boolean);
    } else if (/^\d+$/.test(wert)) {
      werte[schluessel] = Number(wert);
    } else {
      werte[schluessel] = wert;
    }
  }
  return werte;
}

function parseKopf(kopf: string, fehler: (m: string) => never) {
  const m = /^(.*?)\s*\{([^}]*)\}\s*$/.exec(kopf);
  const titel = (m ? m[1] : kopf).trim();
  const attribute: Record<string, string> = {};
  for (const teil of (m?.[2] ?? '').split(/\s+/).filter(Boolean)) {
    const [schluessel, wert] = teil.split('=');
    if (!schluessel || wert === undefined) fehler(`Ungültiges Attribut "${teil}" (erwartet schluessel=wert)`);
    attribute[schluessel] = wert;
  }
  for (const schluessel of Object.keys(attribute)) {
    if (!['typ', 'niveau'].includes(schluessel)) fehler(`Unbekanntes Attribut "${schluessel}"`);
  }
  return { titel, attribute };
}

export function parseLektion(roh: string, quelle: string): Lektion {
  const fehler = (meldung: string): never => {
    throw new LektionsFehler(`${quelle}: ${meldung}`);
  };
  const text = roh.replace(/\r\n/g, '\n');
  const fm = /^---\n([\s\S]*?)\n---\n/.exec(text);
  if (!fm) fehler('Frontmatter (--- … ---) fehlt am Dateianfang');
  const meta = parseFrontmatter(fm![1], fehler);

  const pflicht = (schluessel: string, typ: 'string' | 'number') => {
    const wert = meta[schluessel];
    if (typeof wert !== typ) fehler(`Frontmatter "${schluessel}" fehlt oder ist kein ${typ === 'number' ? 'Zahlwert' : 'Text'}`);
    return wert;
  };
  const liste = (schluessel: string, erforderlich: boolean): string[] => {
    const wert = meta[schluessel];
    if (wert === undefined && !erforderlich) return [];
    if (!Array.isArray(wert)) fehler(`Frontmatter "${schluessel}" muss eine Liste sein: [a, b]`);
    return wert as string[];
  };

  // In Abschnitte zerlegen: "## " außerhalb von Code-Blöcken startet einen Schritt.
  const abschnitte: { kopf: string; zeilen: string[] }[] = [];
  let imCodeBlock = false;
  for (const zeile of text.slice(fm![0].length).split('\n')) {
    if (zeile.startsWith('```')) imCodeBlock = !imCodeBlock;
    if (!imCodeBlock && zeile.startsWith('## ')) {
      abschnitte.push({ kopf: zeile.slice(3).trim(), zeilen: [] });
      continue;
    }
    if (abschnitte.length) abschnitte[abschnitte.length - 1].zeilen.push(zeile);
    else if (zeile.trim()) fehler('Text vor dem ersten Schritt (## …) ist nicht erlaubt');
  }
  if (imCodeBlock) fehler('Ein Code-Block wird nicht geschlossen (```)');
  if (!abschnitte.length) fehler('Keine Schritte gefunden (## …)');

  const slugs = new Set<string>();
  const schritte = abschnitte.map(({ kopf, zeilen }, index): Schritt => {
    const wo = `Schritt ${index + 1} "${kopf}"`;
    const { titel, attribute } = parseKopf(kopf, (m) => fehler(`${wo}: ${m}`));
    const typ = (attribute.typ ?? 'info') as SchrittTyp;
    if (!SCHRITT_TYPEN.includes(typ)) fehler(`${wo}: unbekannter typ "${typ}"`);

    let niveaus: Niveau[] | undefined;
    if (attribute.niveau) {
      niveaus = attribute.niveau.split(',') as Niveau[];
      for (const n of niveaus) if (!NIVEAUS.includes(n)) fehler(`${wo}: unbekanntes niveau "${n}"`);
    }

    const rollen: Partial<Record<Exclude<Rolle, 'tipp'>, string>> = {};
    const tipps: string[] = [];
    const rest = zeilen
      .join('\n')
      .replace(/^```[\w-]*[ \t]+([a-z-]+)[ \t]*\n([\s\S]*?)\n```[ \t]*$/gm, (_ganz, rolle: string, inhalt: string) => {
        if (!(ROLLEN as readonly string[]).includes(rolle)) fehler(`${wo}: unbekannte Rolle "${rolle}"`);
        if (rolle === 'tipp') {
          tipps.push(inhalt.trim());
          return '';
        }
        const r = rolle as Exclude<Rolle, 'tipp'>;
        if (rollen[r] !== undefined) fehler(`${wo}: Rolle "${rolle}" doppelt`);
        rollen[r] = inhalt;
        return '';
      })
      .replace(/\n{3,}/g, '\n\n')
      .trim();

    const vorhanden = Object.keys(rollen) as Rolle[];
    const erlaubt: Record<SchrittTyp, readonly Rolle[]> = {
      info: ['hintergrund'],
      vorhersage: ['code', 'erklaerung', 'hintergrund'],
      luecke: ['start', 'start-einstieg', 'start-sicher', 'check', 'loesung', 'hintergrund'],
      bug: ['start', 'start-einstieg', 'start-sicher', 'check', 'loesung', 'hintergrund'],
      aendern: ['start', 'start-einstieg', 'start-sicher', 'check', 'loesung', 'hintergrund'],
      schreiben: ['start', 'start-einstieg', 'start-sicher', 'check', 'loesung', 'hintergrund'],
    };
    for (const r of vorhanden) if (!erlaubt[typ].includes(r)) fehler(`${wo}: Rolle "${r}" passt nicht zu typ=${typ}`);
    if (tipps.length && !istAufgabe(typ)) fehler(`${wo}: Tipps gibt es nur bei Aufgaben`);
    if (typ === 'vorhersage' && !rollen.code) fehler(`${wo}: typ=vorhersage braucht einen "code"-Block`);
    if (istAufgabe(typ)) {
      for (const r of ['start', 'check', 'loesung'] as const) {
        if (!rollen[r]) fehler(`${wo}: typ=${typ} braucht einen "${r}"-Block`);
      }
    }

    const slug = slugify(titel);
    if (!slug || slugs.has(slug)) fehler(`${wo}: Titel muss eindeutig sein`);
    slugs.add(slug);

    return {
      slug,
      titel,
      typ,
      niveaus,
      text: rest,
      code: rollen.code,
      start: rollen.start,
      startVarianten: { einstieg: rollen['start-einstieg'], sicher: rollen['start-sicher'] },
      check: rollen.check,
      loesung: rollen.loesung,
      erklaerung: rollen.erklaerung,
      hintergrund: rollen.hintergrund,
      tipps,
    };
  });

  for (const n of NIVEAUS) {
    if (!schritte.some((s) => istSichtbar(s, n))) fehler(`Für niveau=${n} bleibt kein Schritt übrig`);
  }

  return {
    id: pflicht('id', 'string') as string,
    titel: pflicht('titel', 'string') as string,
    stufe: pflicht('stufe', 'number') as number,
    block: pflicht('block', 'number') as number,
    blockTitel: pflicht('block_titel', 'string') as string,
    nummer: pflicht('nummer', 'number') as number,
    dauerMin: pflicht('dauer_min', 'number') as number,
    fuehrtEin: liste('fuehrt_ein', true),
    braucht: liste('braucht', false),
    schritte,
    quelle,
  };
}

/** Vergleich für Vorhersage-Schritte: Leerzeichen am Zeilenende und Leerzeilen am Rand zählen nicht. */
export function normalisiereAusgabe(text: string): string {
  return text
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map((z) => z.trimEnd())
    .join('\n')
    .trim();
}
