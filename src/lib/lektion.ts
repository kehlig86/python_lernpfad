// Parser für Lektionsdateien (Markdown mit Frontmatter). Wird von der App und den Tests genutzt.
//
// Aufbau einer Lektion:
//   ---                                 Frontmatter: titel, dauer_min, version, fuehrt_ein: [...],
//                                       ziele: (Liste mit "  - "), art: projekt | einfuehrung (optional).
//                                       ID = Dateiname ohne .md; Block, Fach, Nummer und erlaubte Konzepte
//                                       kommen aus lessons/lehrplan.json (G-010)
//   ---
//   ## Titel {id=steckbrief typ=luecke niveau=einstieg,basis}
//                                       ein Schritt pro "## "-Überschrift
//                                       id: feste ID (Fortschritt hängt daran, nie ändern)
//                                       typ: info | vorhersage | luecke | bug | aendern | schreiben | robot
//                                            | frage (Mehrfachauswahl, etwa Robot-Code lesen)
//                                            | lokal (Übung auf dem eigenen Rechner mit Selbstcheck zum Abhaken)
//                                            | selektor (Selektor für eine Übungsseite finden: ```html seite mit data-ziel
//                                              am gesuchten Element, optional ```html seite-neu nach einem Update)
//                                            | bericht (Text in Feldern schreiben und mit einem Beispiel vergleichen: ```text felder,
//                                              ```text loesung mit denselben Feldern, ```text selbstcheck)
//                                       niveau (optional): Schritt nur für diese Niveaus zeigen
//                                       zweck=einstufung (optional): Aufgabe für den Einstufungstest,
//                                       erscheint nicht im Lektionsablauf
//   ```python start                     Rollen-Blöcke, siehe ROLLEN
//   ## Wiederholung {typ=karten}        kein Schritt: sammelt ```python karte```-Blöcke
//
// Code-Blöcke ohne Rolle bleiben normaler Text (Beispiele).

import { planInfo, type Fach } from './lehrplan';

export type SchrittTyp = 'info' | 'vorhersage' | 'luecke' | 'bug' | 'aendern' | 'schreiben' | 'robot' | 'frage' | 'lokal' | 'selektor' | 'bericht';
export type Niveau = 'einstieg' | 'basis' | 'sicher';
/** Sprache des Codes einer Aufgabe: Python (Standard) oder der Inhalt einer .robot-Datei, ausgeführt im Browser. */
export type Sprache = 'python' | 'robot';
const SPRACHEN: readonly Sprache[] = ['python', 'robot'];

const SCHRITT_TYPEN: readonly SchrittTyp[] = ['info', 'vorhersage', 'luecke', 'bug', 'aendern', 'schreiben', 'robot', 'frage', 'lokal', 'selektor', 'bericht'];
const AUFGABEN_TYPEN: readonly SchrittTyp[] = ['luecke', 'bug', 'aendern', 'schreiben'];
/** Schritte, deren erste Antwort gewertet wird (richtig oder daneben). */
export const ANTWORT_TYPEN: readonly SchrittTyp[] = ['vorhersage', 'frage'];
/** Schritte, die man nur liest und mit „Weiter“ abschließt. */
export const NUR_LESEN_TYPEN: readonly SchrittTyp[] = ['info', 'robot'];
export const NIVEAUS: readonly Niveau[] = ['einstieg', 'basis', 'sicher'];

// start = Startcode für "basis" und Rückfall für die anderen Niveaus.
// tipp, denkfehler, falsch, richtig und karte dürfen mehrfach vorkommen.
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
  'denkfehler',
  'falsch',
  'richtig',
  'merksatz',
  'karte',
  'wahl',
  'wahl-richtig',
  'selbstcheck',
  'felder',
  'befehl',
  'befehl-loesung',
  'beilage',
  'seite',
  'seite-neu',
  'probe',
] as const;
type Rolle = (typeof ROLLEN)[number];
type Einzelrolle = Exclude<Rolle, 'tipp' | 'denkfehler' | 'falsch' | 'richtig' | 'karte' | 'wahl' | 'wahl-richtig' | 'beilage'>;

/** Antwortmöglichkeit einer Frage (typ=frage). Falsche Antworten erklären, warum sie nicht stimmen. */
interface Wahl {
  text: string;
  richtig: boolean;
  erklaerung: string;
}

/** Ein Feld eines Berichts (typ=bericht): Name, Frage dazu und ein gutes Beispiel zum Vergleichen. */
export interface BerichtFeld {
  name: string;
  frage: string;
  beispiel: string;
}

/** Typische falsche Vorhersage und die Erklärung dazu. */
export interface Denkfehler {
  antwort: string;
  erklaerung: string;
}

export interface Schritt {
  /** Feste ID aus der Überschrift; der Fortschritt hängt daran. */
  slug: string;
  titel: string;
  typ: SchrittTyp;
  /** Sprache von Startcode, Lösung und Varianten (Attribut sprache=…); die Prüfung ist immer Python. */
  sprache: Sprache;
  /** Robot-Aufgaben: Kommandozeile, mit der der Test startet (`robot … tests.robot`); Lernende können sie ändern. */
  befehl?: string;
  /** Kommandozeile der Musterlösung, wenn die Aufgabe den Befehl ändert. */
  befehlLoesung?: string;
  /** Robot-Schritte: Name der Datei im Editor (Attribut datei=…), sonst tests.robot. */
  datei: string;
  /** Weitere Dateien neben der Datei im Editor, nur zum Lesen (Rolle beilage mit Dateinamen). */
  beilagen: Beilage[];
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
  denkfehler: Denkfehler[];
  /** Typische falsche Lösungen: Die Prüfung muss sie ablehnen (prüft npm test). */
  falsch: string[];
  /** Andere richtige Lösungen, wie Lernende sie schreiben: Die Prüfung muss sie annehmen (prüft npm test). */
  richtig: string[];
  /** Kurzer Merksatz, erscheint nach dem PASS. */
  merksatz?: string;
  /** typ=frage: Antwortmöglichkeiten in der Reihenfolge der Datei, genau eine richtig. */
  wahlen: Wahl[];
  /** Nur für Tests (F83): Robot-Datei mit {wahl}; mit jeder Antwort eingesetzt besteht nur die richtige. */
  probe?: string;
  /** typ=lokal und typ=bericht: Punkte zum Abhaken, bevor der Schritt erledigt ist. */
  selbstcheck: string[];
  /** typ=bericht: Felder zum Ausfüllen, je mit Frage und dem Beispiel, das nach dem Schreiben daneben erscheint. */
  felder: BerichtFeld[];
  /** typ=selektor: HTML der Übungsseite; data-ziel markiert die gesuchten Elemente. */
  seite?: string;
  /** typ=selektor: dieselbe Seite nach einem Update; der Selektor muss auf beiden treffen. */
  seiteNeu?: string;
  /** Nur im Etappen-Abschluss (Attribut block=…): Block, dessen Stoff die Aufgabe prüft. Ergibt die Empfehlung (F46). */
  block?: string;
}

export interface Lektion {
  id: string;
  titel: string;
  /** Fach des Blocks laut Lehrplan; die Einführung hat ihr eigenes. */
  fach: Fach | 'einfuehrung';
  blockId: string;
  blockTitel: string;
  /** Position im Block, ab 1 (nur Anzeige). */
  nummer: number;
  dauerMin: number;
  /** Inhaltsversion: Ändert sie sich, wird gespeicherter Code offener Schritte verworfen. */
  version: number;
  fuehrtEin: string[];
  /** Konzepte aller früheren Lektionen (aus dem Lehrplan berechnet). */
  braucht: string[];
  ziele: string[];
  /** Mini-Projekt am Blockende (Frontmatter `art: projekt`): fremdes Skript lesen und erweitern, keine neuen Konzepte. */
  projekt: boolean;
  /** Lektion der freiwilligen Einführung vor Stufe 1 (Frontmatter `art: einfuehrung`): kein Niveau, keine Einstufung. */
  einfuehrung: boolean;
  /**
   * Abschluss einer Etappe (Frontmatter `art: abschluss`, F46): Aufgaben ohne Tipps aus allen Blöcken der Etappe; das
   * Ergebnis empfiehlt, weiterzugehen oder einen Block zu wiederholen. Nichts wird gesperrt.
   */
  etappenAbschluss: boolean;
  schritte: Schritt[];
  /** Wiederholungskarten: kurzer Code, Lernende sagen die Ausgabe voraus. */
  karten: Wiederholungskarte[];
  /** Aufgaben für den Einstufungstest (Stufe 0): prüfen die Konzepte aus fuehrtEin. */
  einstufung: Schritt[];
  quelle: string;
}

class LektionsFehler extends Error {}

/** Datei, die neben dem Code im Editor liegt: Resource-Datei, Variablendatei, Library oder die Testdatei selbst. */
export interface Beilage {
  name: string;
  inhalt: string;
}

/** Dateiname mit höchstens einem Ordner davor, etwa resources/login.resource. */
const DATEINAME = /^([\w-]+\/)?[\w-]+\.(robot|resource|py|json|html)$/;

/** Was ein Robot-Lauf außer dem Code braucht: die Beilagen und den Namen der Datei im Editor. */
export function laufDateien(schritt: Schritt): { dateien?: Record<string, string>; datei: string } {
  const dateien = Object.fromEntries(schritt.beilagen.map((b) => [b.name, b.inhalt]));
  return { datei: schritt.datei, ...(schritt.beilagen.length && { dateien }) };
}

/** Hervorhebung im Editor nach Dateiendung: .py ist Python, alles andere Robot Framework. */
export function editorSprache(datei: string): 'python' | 'robotframework' {
  return datei.endsWith('.py') ? 'python' : 'robotframework';
}

/** Wiederholungskarte: Python-Code mit print() oder Robot-Code mit Log To Console; vorhergesagt wird die Ausgabe. */
interface Wiederholungskarte {
  code: string;
  sprache: Sprache;
}

/** Lektionen mit Niveau-Wahl: alle, deren Schritte nach Niveau unterscheiden (Stufe 1, Stufe 2 im Browser). */
export function mitNiveau(lektion: Lektion): boolean {
  return !lektion.einfuehrung && lektion.schritte.some((s) => s.niveaus || NIVEAUS.some((n) => s.startVarianten[n]));
}

export function istAufgabe(typ: SchrittTyp): boolean {
  return AUFGABEN_TYPEN.includes(typ);
}

function istSichtbar(schritt: Schritt, niveau: Niveau): boolean {
  return !schritt.niveaus || schritt.niveaus.includes(niveau);
}

/**
 * Ausblick am Ende einer Python-Lektion: „Wofür in Robot Framework?“ zeigt nur, wie das Gelernte in Robot aussieht,
 * und wird nicht geübt. Darum kein Schritt, sondern eine freiwillige Karte am Lektionsende (UX-16): Das Letzte, was
 * hängen bleibt, ist dann die eigene Aufgabe und nicht eine Liste neuer Begriffe.
 */
function istAusblick(lektion: Pick<Lektion, 'fach'>, schritt: Schritt): boolean {
  return lektion.fach === 'python' && schritt.typ === 'robot';
}

export function ausblickVon(lektion: Lektion): Schritt | undefined {
  return lektion.schritte.find((s) => istAusblick(lektion, s));
}

export function sichtbareSchritte(lektion: Lektion, niveau: Niveau): Schritt[] {
  return lektion.schritte.filter((s) => istSichtbar(s, niveau) && !istAusblick(lektion, s));
}

/** Startcode für ein Niveau; ohne eigene Variante gilt "start". */
export function startFuer(schritt: Schritt, niveau: Niveau): string {
  return schritt.startVarianten[niveau] ?? schritt.start ?? '';
}

/** Alle Startcode-Varianten eines Schritts (ohne Duplikate). */
export function alleStarts(schritt: Schritt): string[] {
  return [...new Set(NIVEAUS.map((n) => startFuer(schritt, n)).filter(Boolean))];
}

type Wert = string | number | string[];

// Frontmatter: "schluessel: wert", "schluessel: [a, b]" oder eine Liste in Folgezeilen ("  - eintrag").
function parseFrontmatter(block: string, fehler: (m: string) => never): Record<string, Wert> {
  const werte: Record<string, Wert> = {};
  let offeneListe: string[] | null = null;
  for (const zeile of block.split('\n')) {
    if (!zeile.trim() || zeile.trim().startsWith('#')) continue;
    const eintrag = /^\s+-\s+(.+)$/.exec(zeile);
    if (eintrag) {
      if (!offeneListe) fehler(`Listeneintrag ohne Schlüssel: "${zeile}"`);
      offeneListe!.push(eintrag[1].trim());
      continue;
    }
    const m = /^([a-z_]+):\s*(.*)$/.exec(zeile);
    if (!m) fehler(`Ungültige Frontmatter-Zeile: "${zeile}"`);
    const [, schluessel, roh] = m!;
    const wert = roh.trim();
    offeneListe = null;
    if (wert === '') {
      offeneListe = [];
      werte[schluessel] = offeneListe;
    } else if (wert.startsWith('[') && wert.endsWith(']')) {
      werte[schluessel] = wert.slice(1, -1).split(',').map((s) => s.trim()).filter(Boolean);
    } else if (/^\d+$/.test(wert)) {
      werte[schluessel] = Number(wert);
    } else if (wert.length > 1 && wert.startsWith('"') && wert.endsWith('"')) {
      werte[schluessel] = JSON.parse(wert) as string;
    } else if (/:\s|\s#/.test(wert)) {
      // In YAML beendet „: “ den Wert, „ #“ beginnt einen Kommentar; GitHub zeigt den Kopf sonst als Fehler (F89).
      fehler(`Frontmatter "${schluessel}": Text mit „: “ oder „ #“ in Anführungszeichen setzen`);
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
    if (!['id', 'typ', 'niveau', 'zweck', 'sprache', 'datei', 'block'].includes(schluessel)) fehler(`Unbekanntes Attribut "${schluessel}"`);
  }
  return { titel, attribute };
}

const ERLAUBT: Record<SchrittTyp | 'karten', readonly Rolle[]> = {
  info: ['hintergrund'],
  robot: ['hintergrund'],
  vorhersage: ['code', 'erklaerung', 'hintergrund', 'denkfehler', 'beilage', 'tipp'],
  luecke: ['start', 'start-einstieg', 'start-sicher', 'check', 'loesung', 'hintergrund', 'tipp', 'falsch', 'richtig', 'merksatz', 'befehl', 'befehl-loesung', 'beilage'],
  bug: ['start', 'start-einstieg', 'start-sicher', 'check', 'loesung', 'hintergrund', 'tipp', 'falsch', 'richtig', 'merksatz', 'befehl', 'befehl-loesung', 'beilage'],
  aendern: ['start', 'start-einstieg', 'start-sicher', 'check', 'loesung', 'hintergrund', 'tipp', 'falsch', 'richtig', 'merksatz', 'befehl', 'befehl-loesung', 'beilage'],
  schreiben: ['start', 'start-einstieg', 'start-sicher', 'check', 'loesung', 'hintergrund', 'tipp', 'falsch', 'richtig', 'merksatz', 'befehl', 'befehl-loesung', 'beilage'],
  frage: ['wahl', 'wahl-richtig', 'erklaerung', 'hintergrund', 'probe', 'beilage'],
  lokal: ['selbstcheck', 'tipp', 'hintergrund', 'merksatz'],
  bericht: ['felder', 'loesung', 'selbstcheck', 'tipp', 'hintergrund', 'merksatz', 'beilage'],
  selektor: ['seite', 'seite-neu', 'start', 'loesung', 'richtig', 'falsch', 'tipp', 'hintergrund', 'merksatz'],
  karten: ['karte'],
};

export function parseLektion(roh: string, quelle: string): Lektion {
  const fehler = (meldung: string): never => {
    throw new LektionsFehler(`${quelle}: ${meldung}`);
  };
  const text = roh.replace(/\r\n/g, '\n');
  const fm = /^---\n([\s\S]*?)\n---\n/.exec(text);
  if (!fm) fehler('Frontmatter (--- … ---) fehlt am Dateianfang');
  const meta = parseFrontmatter(fm![1], fehler);

  for (const alt of ['id', 'stufe', 'block', 'block_titel', 'nummer', 'braucht']) {
    if (alt in meta) fehler(`Frontmatter "${alt}" gibt es nicht mehr: ID ist der Dateiname, alles andere steht im Lehrplan`);
  }

  const pflicht = (schluessel: string, typ: 'string' | 'number') => {
    const wert = meta[schluessel];
    if (typeof wert !== typ) fehler(`Frontmatter "${schluessel}" fehlt oder ist kein ${typ === 'number' ? 'Zahlwert' : 'Text'}`);
    return wert;
  };
  const liste = (schluessel: string, erforderlich: boolean): string[] => {
    const wert = meta[schluessel];
    if (wert === undefined && !erforderlich) return [];
    if (!Array.isArray(wert) || (erforderlich && !wert.length)) fehler(`Frontmatter "${schluessel}" muss eine nicht leere Liste sein`);
    return wert as string[];
  };

  // In Abschnitte zerlegen: "## " außerhalb von Code-Blöcken startet einen Abschnitt.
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

  const slugs = new Set<string>();
  const schritte: Schritt[] = [];
  const karten: Wiederholungskarte[] = [];
  const einstufung: Schritt[] = [];

  abschnitte.forEach(({ kopf, zeilen }, index) => {
    const wo = `Abschnitt ${index + 1} "${kopf}"`;
    const { titel, attribute } = parseKopf(kopf, (m) => fehler(`${wo}: ${m}`));
    const typ = (attribute.typ ?? 'info') as SchrittTyp | 'karten';
    if (typ !== 'karten' && !SCHRITT_TYPEN.includes(typ)) fehler(`${wo}: unbekannter typ "${typ}"`);
    const fuerEinstufung = attribute.zweck === 'einstufung';
    if (attribute.zweck !== undefined && !fuerEinstufung) fehler(`${wo}: unbekannter zweck "${attribute.zweck}"`);
    if (fuerEinstufung && !['vorhersage', ...AUFGABEN_TYPEN].includes(typ)) {
      fehler(`${wo}: zweck=einstufung geht nur mit vorhersage, luecke, bug, aendern oder schreiben`);
    }
    if (fuerEinstufung && attribute.niveau) fehler(`${wo}: Einstufungsaufgaben haben kein niveau`);
    const sprache = (attribute.sprache ?? 'python') as Sprache;
    if (!SPRACHEN.includes(sprache)) fehler(`${wo}: unbekannte sprache "${sprache}" (python oder robot)`);
    if (sprache === 'robot' && !['vorhersage', ...AUFGABEN_TYPEN].includes(typ as SchrittTyp)) {
      fehler(`${wo}: sprache=robot geht nur mit vorhersage, luecke, bug, aendern oder schreiben`);
    }

    let niveaus: Niveau[] | undefined;
    if (attribute.niveau) {
      niveaus = attribute.niveau.split(',') as Niveau[];
      for (const n of niveaus) if (!NIVEAUS.includes(n)) fehler(`${wo}: unbekanntes niveau "${n}"`);
    }

    const rollen: Partial<Record<Einzelrolle, string>> = {};
    const tipps: string[] = [];
    const falsch: string[] = [];
    const richtig: string[] = [];
    const denkfehler: Denkfehler[] = [];
    const wahlen: Wahl[] = [];
    const beilagen: Beilage[] = [];
    const rest = zeilen
      .join('\n')
      .replace(/^```([\w-]*)[ \t]+([a-z-]+)(?:[ \t]+([\w./-]+))?[ \t]*\n([\s\S]*?)\n```[ \t]*$/gm, (_ganz, wort: string, rolle: string, name: string | undefined, inhalt: string) => {
        if (name !== undefined && rolle !== 'beilage') fehler(`${wo}: nur beilage trägt einen Dateinamen`);
        if (!(ROLLEN as readonly string[]).includes(rolle)) fehler(`${wo}: unbekannte Rolle "${rolle}"`);
        if (!ERLAUBT[typ].includes(rolle as Rolle)) fehler(`${wo}: Rolle "${rolle}" passt nicht zu typ=${typ}`);
        if (fuerEinstufung && rolle.startsWith('start-')) fehler(`${wo}: Einstufungsaufgaben haben nur einen "start"-Block`);
        if (rolle === 'tipp') tipps.push(inhalt.trim());
        else if (rolle === 'falsch') falsch.push(inhalt);
        else if (rolle === 'richtig') richtig.push(inhalt);
        // Karten tragen ihre Sprache im Code-Block: ```robot karte läuft mit Robot Framework.
        else if (rolle === 'karte') karten.push({ code: inhalt, sprache: wort === 'robot' ? 'robot' : 'python' });
        else if (rolle === 'beilage') {
          if (!name || !DATEINAME.test(name)) fehler(`${wo}: beilage braucht einen Dateinamen wie tests.robot, keywords.resource oder umgebung.py`);
          beilagen.push({ name: name!, inhalt });
        }
        else if (rolle === 'wahl' || rolle === 'wahl-richtig') {
          const [antwort, ...erklaerung] = inhalt.split(/^---$/m);
          if (!antwort.trim()) fehler(`${wo}: ${rolle} braucht einen Antworttext`);
          if (rolle === 'wahl' && !erklaerung.join('').trim()) fehler(`${wo}: wahl braucht "Antwort\n---\nWarum sie nicht stimmt"`);
          wahlen.push({ text: antwort.trim(), richtig: rolle === 'wahl-richtig', erklaerung: erklaerung.join('---').trim() });
        }
        else if (rolle === 'denkfehler') {
          const [antwort, ...erklaerung] = inhalt.split(/^---$/m);
          if (!erklaerung.length || !antwort.trim()) fehler(`${wo}: denkfehler braucht "Antwort\\n---\\nErklärung"`);
          denkfehler.push({ antwort: antwort.trim(), erklaerung: erklaerung.join('---').trim() });
        } else {
          const r = rolle as Einzelrolle;
          if (rollen[r] !== undefined) fehler(`${wo}: Rolle "${rolle}" doppelt`);
          rollen[r] = inhalt;
        }
        return '';
      })
      .replace(/\n{3,}/g, '\n\n')
      .trim();

    if (typ === 'karten') {
      if (rest) fehler(`${wo}: Im Abschnitt typ=karten steht nur Code mit der Rolle "karte"`);
      return;
    }

    if (rollen.befehl !== undefined && sprache !== 'robot') fehler(`${wo}: befehl geht nur mit sprache=robot`);
    const fuerProbe = typ === 'frage' && rollen.probe !== undefined;
    // Eine Frage und ein Bericht dürfen Übungsseiten (.html) zum Ansehen mitbringen, auch ohne Robot-Lauf.
    const nurSeiten = (typ === 'frage' || typ === 'bericht') && attribute.datei === undefined && beilagen.length > 0 && beilagen.every((b) => b.name.endsWith('.html'));
    if ((attribute.datei !== undefined || beilagen.length) && sprache !== 'robot' && !fuerProbe && !nurSeiten) fehler(`${wo}: datei und beilage gehen nur mit sprache=robot oder einer probe`);
    if (attribute.datei !== undefined && (!DATEINAME.test(attribute.datei) || attribute.datei.endsWith('.html'))) {
      fehler(`${wo}: datei=${attribute.datei} ist kein gültiger Dateiname`);
    }
    const imEditor = attribute.datei ?? 'tests.robot';
    if (beilagen.some((b) => b.name === imEditor)) fehler(`${wo}: beilage ${imEditor} ist schon die Datei im Editor`);
    if (sprache === 'robot' && imEditor !== 'tests.robot' && !beilagen.some((b) => b.name === 'tests.robot')) {
      fehler(`${wo}: mit datei=${imEditor} braucht es eine beilage tests.robot, die Robot Framework startet`);
    }
    for (const r of ['befehl', 'befehl-loesung'] as const) {
      if (rollen[r] !== undefined && !/^robot (.+ )?tests\.robot$/.test(rollen[r]!.trim())) fehler(`${wo}: ${r} hat die Form "robot … tests.robot"`);
    }
    if (rollen['befehl-loesung'] !== undefined && rollen.befehl === undefined) fehler(`${wo}: befehl-loesung braucht einen befehl`);
    if (typ === 'vorhersage' && !rollen.code) fehler(`${wo}: typ=vorhersage braucht einen "code"-Block`);
    if (typ === 'frage') {
      if (wahlen.length < 2) fehler(`${wo}: typ=frage braucht mindestens zwei Antworten (wahl, wahl-richtig)`);
      if (wahlen.filter((w) => w.richtig).length !== 1) fehler(`${wo}: typ=frage braucht genau eine "wahl-richtig"`);
      if (!rollen.erklaerung) fehler(`${wo}: typ=frage braucht eine "erklaerung" zur richtigen Antwort`);
      if (rollen.probe !== undefined && rollen.probe.split('{wahl}').length !== 2) fehler(`${wo}: probe braucht genau einmal {wahl}`);
    }
    const selbstcheck = (rollen.selbstcheck ?? '')
      .split('\n')
      .map((z) => /^\s*-\s+(.+)$/.exec(z)?.[1].trim())
      .filter((z): z is string => !!z);
    if ((typ === 'lokal' || typ === 'bericht') && !selbstcheck.length) fehler(`${wo}: typ=${typ} braucht einen "selbstcheck" mit Punkten "- …"`);
    // „- Titel: Frage“ in felder, „- Titel: Beispiel“ in loesung; dieselben Namen in derselben Reihenfolge.
    const paare = (block = '') =>
      block
        .split('\n')
        .map((z) => /^\s*-\s+([^:]+):\s+(.+)$/.exec(z))
        .filter((m): m is RegExpExecArray => !!m)
        .map((m) => [m[1].trim(), m[2].trim()] as const);
    const fragen = typ === 'bericht' ? paare(rollen.felder) : [];
    const beispiele = typ === 'bericht' ? paare(rollen.loesung) : [];
    if (typ === 'bericht') {
      if (fragen.length < 2) fehler(`${wo}: typ=bericht braucht mindestens zwei Zeilen "- Name: Frage" in "felder"`);
      if (fragen.map((f) => f[0]).join() !== beispiele.map((b) => b[0]).join()) fehler(`${wo}: loesung braucht dieselben Felder wie felder, in derselben Reihenfolge`);
    }
    if (typ === 'selektor') {
      for (const r of ['seite', 'loesung'] as const) if (!rollen[r]) fehler(`${wo}: typ=selektor braucht einen "${r}"-Block`);
      for (const r of ['seite', 'seite-neu'] as const) {
        if (rollen[r] !== undefined && !/\sdata-ziel[\s>=]/.test(rollen[r]!)) fehler(`${wo}: ${r} braucht ein Element mit data-ziel`);
      }
      if (/\n/.test(rollen.loesung!.trim())) fehler(`${wo}: loesung ist ein Selektor in einer Zeile`);
    }
    if (istAufgabe(typ)) {
      for (const r of ['start', 'check', 'loesung'] as const) {
        if (!rollen[r]) fehler(`${wo}: typ=${typ} braucht einen "${r}"-Block`);
      }
    }

    const slug = attribute.id ?? '';
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) fehler(`${wo}: braucht eine feste id=… (Kleinbuchstaben, Ziffern, Bindestriche)`);
    if (slugs.has(slug)) fehler(`${wo}: id "${slug}" ist doppelt`);
    slugs.add(slug);

    (fuerEinstufung ? einstufung : schritte).push({
      slug,
      titel,
      typ,
      sprache,
      befehl: rollen.befehl?.trim(),
      datei: attribute.datei ?? 'tests.robot',
      beilagen,
      befehlLoesung: rollen['befehl-loesung']?.trim(),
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
      denkfehler,
      falsch,
      richtig,
      merksatz: rollen.merksatz?.trim(),
      wahlen,
      probe: rollen.probe,
      selbstcheck,
      felder: fragen.map(([name, frage], i) => ({ name, frage, beispiel: beispiele[i][1] })),
      seite: rollen.seite,
      seiteNeu: rollen['seite-neu'],
      ...(attribute.block !== undefined && { block: attribute.block }),
    });
  });

  if (!schritte.length) fehler('Keine Schritte gefunden (## …)');
  for (const n of NIVEAUS) {
    if (!schritte.some((s) => istSichtbar(s, n))) fehler(`Für niveau=${n} bleibt kein Schritt übrig`);
  }

  if (meta.art !== undefined && meta.art !== 'projekt' && meta.art !== 'einfuehrung' && meta.art !== 'abschluss') {
    fehler(`art: nur "projekt", "einfuehrung" oder "abschluss" erlaubt (fehlt = reguläre Lektion)`);
  }
  const projekt = meta.art === 'projekt';
  const einfuehrung = meta.art === 'einfuehrung';
  const etappenAbschluss = meta.art === 'abschluss';
  for (const s of [...schritte, ...einstufung]) {
    const wo = `Abschnitt "${s.titel}"`;
    if (!etappenAbschluss && s.block !== undefined) fehler(`${wo}: block=… gibt es nur im Etappen-Abschluss (art: abschluss)`);
    if (etappenAbschluss && s.typ !== 'info' && !s.block) fehler(`${wo}: Aufgaben im Etappen-Abschluss brauchen block=<block-id>`);
  }
  if (etappenAbschluss && einstufung.length) fehler('Der Etappen-Abschluss hat keine Einstufungsaufgaben');
  // Die ID ist der Dateiname; alles zur Einordnung steht im Lehrplan. Unbekannte Dateien (Tests) stehen allein.
  const id = quelle.replace(/^.*\//, '').replace(/\.md$/, '');
  const info = planInfo(id) ?? { fach: 'python' as const, blockId: '', blockTitel: '', nummer: 1, braucht: [] };
  return {
    id,
    titel: pflicht('titel', 'string') as string,
    fach: info.fach,
    blockId: info.blockId,
    blockTitel: info.blockTitel,
    nummer: info.nummer,
    dauerMin: pflicht('dauer_min', 'number') as number,
    version: meta.version === undefined ? 1 : (pflicht('version', 'number') as number),
    // Mini-Projekte führen nichts Neues ein, sie wenden an. Die Einführung erklärt nur Begriffe und die Werkbank.
    fuehrtEin: liste('fuehrt_ein', !projekt && !einfuehrung && !etappenAbschluss),
    braucht: info.braucht,
    ziele: liste('ziele', true),
    projekt,
    einfuehrung,
    etappenAbschluss,
    schritte,
    karten,
    einstufung,
    quelle,
  };
}

/** Vergleich für Vorhersagen: Leerzeichen am Zeilenende und Leerzeilen am Rand zählen nicht. */
function normalisiereAusgabe(text: string): string {
  return text
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map((z) => z.trimEnd())
    .join('\n')
    .trim();
}

function ohneAnfuehrungszeichen(text: string): string {
  return text
    .split('\n')
    .map((z) => z.trim().replace(/^(['"])(.*)\1$/, '$2'))
    .join('\n');
}

/**
 * Innerhalb von Klammern ([ ], ( ), { }) zählen Anführungszeichen und Leerzeichen nicht:
 * ["b", "c"] und [b,c] gelten wie ['b', 'c'], auch mitten in einer Zeile. Außerhalb bleibt alles genau.
 */
function listenLocker(text: string): string {
  let tiefe = 0;
  let ergebnis = '';
  for (const zeichen of text) {
    if (zeichen === '\n') {
      tiefe = 0;
    } else if ('[({'.includes(zeichen)) {
      tiefe++;
    } else if (')]}'.includes(zeichen) && tiefe > 0) {
      tiefe--;
    } else if (tiefe > 0 && /['"\s]/.test(zeichen)) {
      continue;
    }
    ergebnis += zeichen;
  }
  return ergebnis;
}

export interface Vergleich {
  richtig: boolean;
  /** Zusatzhinweis, wenn die Vorhersage nur in der Schreibweise abweicht. */
  hinweis?: string;
  /** Erkannter typischer Denkfehler. */
  denkfehler?: Denkfehler;
}

export function vergleicheVorhersage(vorhersage: string, ausgabe: string, denkfehler: Denkfehler[] = []): Vergleich {
  const v = normalisiereAusgabe(vorhersage);
  const a = normalisiereAusgabe(ausgabe);
  if (v === a) return { richtig: true };
  if (ohneAnfuehrungszeichen(v) === a) {
    return { richtig: true, hinweis: 'Stimmt. print() zeigt Text allerdings ohne Anführungszeichen.' };
  }
  if (listenLocker(v) === listenLocker(a)) {
    // JSON-Text (json.dumps) steht in doppelten Anführungszeichen: dann passt der Hinweis auf print() nicht.
    if (a.includes('"')) {
      return { richtig: true, hinweis: 'Stimmt. Achte auf die Schreibweise: Diese Ausgabe ist JSON-Text, mit doppelten Anführungszeichen, etwa ["b", "c"].' };
    }
    return { richtig: true, hinweis: "Stimmt. print() zeigt Listen so: Texte in einfachen Anführungszeichen, nach jedem Komma ein Leerzeichen, etwa ['b', 'c']." };
  }
  const locker = (t: string) => listenLocker(ohneAnfuehrungszeichen(normalisiereAusgabe(t)));
  const treffer = denkfehler.find((d) => normalisiereAusgabe(d.antwort) === v || locker(d.antwort) === locker(v));
  return { richtig: false, denkfehler: treffer };
}
