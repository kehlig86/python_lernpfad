import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  defekterStand,
  importiereFortschritt,
  speicherDauerhaft,
  standAusAnderemTab,
  ladeFortschritt,
  anInhaltAnpassen,
  sicherungFaellig,
  verwirfDefektenStand,
  type Fortschritt,
} from '../../src/lib/fortschritt';
import { fortschrittReducer } from '../../src/lib/fortschrittReducer';
import { parseLektion } from '../../src/lib/lektion';

const lektion = parseLektion(
  readFileSync(join(__dirname, '../../lessons/python/datenstrukturen/dictionaries.md'), 'utf8'),
  'python/datenstrukturen/dictionaries.md',
);

function stand(schritte: Fortschritt['lektionen'][string]['schritte'], extra = {}): Fortschritt {
  return { version: 3, geaendertAm: '2026-12-01T00:00:00Z', lektionen: { [lektion.id]: { schritte, ...extra } } };
}

describe('anInhaltAnpassen', () => {
  it('die ID einer Lektion ist ihr Dateiname, Block und Nummer kommen aus dem Lehrplan (G-010)', () => {
    expect(lektion).toMatchObject({ id: 'dictionaries', fach: 'python', blockId: 'datenstrukturen' });
  });

  it('verwirft gespeicherten Code offener Schritte, wenn sich die Lektion geändert hat', () => {
    const alt = stand({
      'neue-umgebung-qa': { erledigt: false, versuche: 1, code: 'status["QA"] = "gelb"' },
      'fehler-finden-schluessel-fehlt': { erledigt: true, versuche: 2, code: 'print(1)' },
    });
    const l = anInhaltAnpassen(alt, [lektion]).lektionen[lektion.id];
    expect(l.schritte['neue-umgebung-qa'].code).toBeUndefined();
    expect(l.schritte['fehler-finden-schluessel-fehlt']).toMatchObject({ erledigt: true, code: 'print(1)' });
    expect(l.version).toBe(lektion.version);
  });

  it('lässt aktuellen Fortschritt unverändert', () => {
    const aktuell = stand({ 'neue-umgebung-qa': { erledigt: false, versuche: 0, code: 'x = 1' } }, { version: lektion.version });
    const l = anInhaltAnpassen(aktuell, [lektion]).lektionen[lektion.id];
    expect(l.schritte['neue-umgebung-qa'].code).toBe('x = 1');
  });
});

describe('Import bereinigt fremde oder kaputte Werte', () => {
  const datei = (extra: object) => JSON.stringify({ version: 3, geaendertAm: '2026-12-01T00:00:00Z', lektionen: {}, ...extra });

  it('lehnt Sicherungen aus der Zeit vor dem neuen Lehrplan mit eigener Meldung ab (G-010)', () => {
    for (const version of [1, 2]) {
      expect(() => importiereFortschritt(datei({ version }))).toThrow('vor dem neuen Lehrplan');
    }
  });

  it('lehnt Arrays statt Objekten ab, statt den Fortschritt durch einen leeren zu ersetzen (F60)', () => {
    const fehler = 'Die Datei ist kein Export aus dem Python-Lernpfad.';
    expect(() => importiereFortschritt(datei({ lektionen: [] }))).toThrow(fehler);
    expect(() => importiereFortschritt(datei({ lektionen: [{ schritte: {} }] }))).toThrow(fehler);
    expect(() => importiereFortschritt(JSON.stringify([{ version: 2, lektionen: {} }]))).toThrow(fehler);
    expect(importiereFortschritt(datei({})).lektionen).toEqual({});
  });

  it('verwirft unbekannte Niveaus statt die App lahmzulegen', () => {
    const f = importiereFortschritt(
      datei({
        niveau: 'experte',
        einstufung: { print: 'experte', strings: 'sicher' },
        lektionen: { 'ausgabe-und-kommentare': { niveau: 'profi', schritte: {} } },
      }),
    );
    expect(f.niveau).toBeUndefined();
    expect(f.einstufung).toEqual({ strings: 'sicher' });
    expect(f.lektionen['ausgabe-und-kommentare'].niveau).toBeUndefined();
  });

  it('repariert kaputte Schritte, Lektionen und Karten', () => {
    const f = importiereFortschritt(
      datei({
        lektionen: {
          a: null,
          b: { schritte: { x: null, y: { erledigt: 'ja', versuche: -3, code: 42 }, z: { erledigt: true, versuche: 2 } } },
          c: { niveau: 'basis' },
        },
        karten: { 'a#0': null, 'b#0': { box: 'zwei', faellig: '2026-12-24' } },
        zuletzt: 7,
      }),
    );
    expect(Object.keys(f.lektionen)).toEqual(['b', 'c']);
    expect(f.lektionen.b.schritte).toEqual({ y: { erledigt: false, versuche: 0 }, z: { erledigt: true, versuche: 2 } });
    expect(f.lektionen.c).toEqual({ schritte: {}, niveau: 'basis' });
    expect(f.karten).toEqual({ 'b#0': { box: 0, faellig: '2026-12-24', richtig: 0, falsch: 0 } });
    expect(f.zuletzt).toBeUndefined();
  });

  it('lässt einen gültigen Export unverändert', () => {
    const gueltig = {
      version: 3 as const,
      geaendertAm: '2026-12-01T00:00:00Z',
      niveau: 'basis' as const,
      einstufung: { print: 'sicher' as const },
      eingestuftAm: '2026-12-01T00:00:00Z',
      zuletzt: 'ausgabe-und-kommentare',
      gesichertAm: '2026-11-30T08:00:00Z',
      lektionen: {
        'ausgabe-und-kommentare': {
          version: 1,
          aktiv: 'testprotokoll-ausgeben',
          niveau: 'sicher' as const,
          schritte: { 'mehrere-teile': { erledigt: true, versuche: 1, vorhersage: 'x', vorhersageRichtig: false, tippsGezeigt: 1 } },
        },
      },
      karten: { 'ausgabe-und-kommentare#0': { box: 2, faellig: '2026-12-24', richtig: 2, falsch: 1 } },
    };
    expect(importiereFortschritt(JSON.stringify(gueltig))).toEqual(gueltig);
  });
});

describe('Erinnerung zum Sichern', () => {
  const mit = (extra: Partial<Fortschritt>, erledigt = true): Fortschritt => ({
    version: 3,
    geaendertAm: '2026-12-10T12:00:00Z',
    lektionen: { a: { schritte: { x: { erledigt, versuche: 1 } }, ...(erledigt && { abgeschlossenAm: '2026-12-10T11:00:00Z' }) } },
    ...extra,
  });
  const jetzt = new Date('2026-12-10T12:00:00Z');

  it('schweigt, solange noch nichts geschafft ist', () => {
    expect(sicherungFaellig(mit({}, false), jetzt)).toBe(false);
  });

  it('schweigt bei erledigten Schritten ohne abgeschlossene Lektion (F131)', () => {
    const f: Fortschritt = { version: 3, geaendertAm: '2026-12-10T12:00:00Z', lektionen: { a: { schritte: { x: { erledigt: true, versuche: 1 } } } } };
    expect(sicherungFaellig(f, jetzt)).toBe(false);
  });

  it('erinnert, wenn Geschafftes in keinem Export steckt', () => {
    expect(sicherungFaellig(mit({}), jetzt)).toBe(true);
  });

  it('schweigt eine Woche nach dem Export, danach nur bei Neuem', () => {
    expect(sicherungFaellig(mit({ gesichertAm: '2026-12-05T12:00:00Z' }), jetzt)).toBe(false);
    expect(sicherungFaellig(mit({ gesichertAm: '2026-12-03T12:00:00Z' }), jetzt)).toBe(true);
    // Älter als eine Woche, aber seitdem nichts passiert.
    expect(sicherungFaellig(mit({ gesichertAm: '2026-12-01T12:00:00Z', geaendertAm: '2026-12-01T11:00:00Z' }), jetzt)).toBe(false);
  });

  it('ein unlesbares Sicherungsdatum aus einer Datei wird verworfen, statt „Invalid Date“ anzuzeigen', () => {
    const f = importiereFortschritt(JSON.stringify({ ...mit({}), gesichertAm: 'gestern' }));
    expect(f.gesichertAm).toBeUndefined();
    expect(sicherungFaellig(f, jetzt)).toBe(true);
  });

  it('ein Export setzt gesichertAm, ohne geaendertAm zu verschieben', () => {
    const vorher = mit({});
    const nachher = fortschrittReducer(vorher, { typ: 'gesichert', am: '2026-12-10T12:00:00Z' });
    expect(nachher.gesichertAm).toBe('2026-12-10T12:00:00Z');
    expect(nachher.geaendertAm).toBe(vorher.geaendertAm);
    expect(sicherungFaellig(nachher, jetzt)).toBe(false);
  });
});

describe('ladeFortschritt', () => {
  const SCHLUESSEL = 'python-lernpfad-vier:fortschritt:v3';
  function speicher(start: Record<string, string>) {
    const daten = new Map(Object.entries(start));
    vi.stubGlobal('localStorage', {
      getItem: (k: string) => daten.get(k) ?? null,
      setItem: (k: string, v: string) => void daten.set(k, v),
      removeItem: (k: string) => void daten.delete(k),
    });
    return daten;
  }
  afterEach(() => vi.unstubAllGlobals());

  it('sichert einen unlesbaren Stand, statt ihn beim nächsten Speichern zu verlieren (D1)', () => {
    const daten = speicher({ [SCHLUESSEL]: '{"lektionen": kaputt' });
    expect(ladeFortschritt().lektionen).toEqual({});
    expect(defekterStand()).toBe('{"lektionen": kaputt');
    // Eine ältere Kopie bleibt stehen, auch wenn später noch etwas Unlesbares auftaucht.
    daten.set(SCHLUESSEL, '"fremd"');
    expect(ladeFortschritt().lektionen).toEqual({});
    expect(defekterStand()).toBe('{"lektionen": kaputt');
    verwirfDefektenStand();
    expect(defekterStand()).toBeNull();
  });

  it('sichert auch einen Stand mit Array als lektionen als unlesbar (F60)', () => {
    const roh = JSON.stringify({ version: 2, geaendertAm: '2026-12-01T00:00:00Z', lektionen: [] });
    speicher({ [SCHLUESSEL]: roh });
    expect(ladeFortschritt().lektionen).toEqual({});
    expect(defekterStand()).toBe(roh);
    verwirfDefektenStand();
  });

  it('legt bei leerem oder gültigem Speicher keine Kopie an', () => {
    speicher({});
    ladeFortschritt();
    expect(defekterStand()).toBeNull();
    speicher({ [SCHLUESSEL]: JSON.stringify({ version: 3, geaendertAm: '2026-12-01T00:00:00Z', lektionen: {} }) });
    ladeFortschritt();
    expect(defekterStand()).toBeNull();
  });

  it('liest einen alten Stand unter dem alten Schlüssel nicht und lässt ihn liegen (G-010)', () => {
    const alt = JSON.stringify({ version: 2, geaendertAm: '2026-12-01T00:00:00Z', lektionen: { 's1-b01-l01': { schritte: {} } } });
    const daten = speicher({ 'python-lernpfad-vier:fortschritt:v1': alt });
    expect(ladeFortschritt().lektionen).toEqual({});
    expect(defekterStand()).toBeNull();
    expect(daten.get('python-lernpfad-vier:fortschritt:v1')).toBe(alt);
  });
});

describe('Stand aus einem anderen Tab (F36) und dauerhafter Speicher (F42)', () => {
  it('liest den Stand des anderen Tabs, ignoriert Unlesbares, null heißt zurückgesetzt', () => {
    const roh = JSON.stringify({ version: 3, geaendertAm: '2026-12-25T10:00:00Z', lektionen: { 'ausgabe-und-kommentare': { schritte: {}, version: 1 } } });
    expect(Object.keys(standAusAnderemTab(roh)!.lektionen)).toEqual(['ausgabe-und-kommentare']);
    expect(standAusAnderemTab('{"kaputt')).toBeNull();
    expect(standAusAnderemTab(JSON.stringify({ version: 2, lektionen: [] }))).toBeNull();
    expect(standAusAnderemTab(null)!.lektionen).toEqual({});
  });

  it('fragt den Browser nach dauerhaftem Speicher und meldet das Ergebnis', async () => {
    const storage = (persisted: boolean, persist: boolean) =>
      ({ persisted: async () => persisted, persist: async () => persist }) as unknown as StorageManager;
    expect(await speicherDauerhaft(storage(true, false))).toBe('dauerhaft');
    expect(await speicherDauerhaft(storage(false, true))).toBe('dauerhaft');
    expect(await speicherDauerhaft(storage(false, false))).toBe('fluechtig');
    expect(await speicherDauerhaft(undefined)).toBe('unbekannt');
    const kaputt = { persisted: async () => { throw new Error('nein'); }, persist: async () => true } as unknown as StorageManager;
    expect(await speicherDauerhaft(kaputt)).toBe('unbekannt');
  });
});
