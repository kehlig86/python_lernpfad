import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { importiereFortschritt, migriere, type Fortschritt } from '../src/lib/fortschritt';
import { parseLektion } from '../src/lib/lektion';

const lektion = parseLektion(
  readFileSync(join(__dirname, '../lessons/stufe-1/b02-datenstrukturen/l03-dictionaries.md'), 'utf8'),
  'l03',
);

function stand(schritte: Fortschritt['lektionen'][string]['schritte'], extra = {}): Fortschritt {
  return { version: 1, geaendertAm: '2026-12-01T00:00:00Z', lektionen: { [lektion.id]: { schritte, ...extra } } };
}

describe('migriere', () => {
  it('übernimmt Fortschritt unter alten Schritt-IDs', () => {
    const alt = stand({ 'selbst-schreiben-server-steckbrief': { erledigt: true, versuche: 2 } }, { aktiv: 'selbst-schreiben-server-steckbrief' });
    const neu = migriere(alt, [lektion]);
    const l = neu.lektionen[lektion.id];
    expect(l.schritte['server-steckbrief']).toEqual({ erledigt: true, versuche: 2 });
    expect(l.schritte['selbst-schreiben-server-steckbrief']).toBeUndefined();
    expect(l.aktiv).toBe('server-steckbrief');
    expect(neu.version).toBe(2);
  });

  it('verwirft gespeicherten Code offener Schritte, wenn sich die Lektion geändert hat', () => {
    const alt = stand({
      'neue-umgebung-qa': { erledigt: false, versuche: 1, code: 'status["QA"] = "gelb"' },
      'fehler-finden-schluessel-fehlt': { erledigt: true, versuche: 2, code: 'print(1)' },
    });
    const l = migriere(alt, [lektion]).lektionen[lektion.id];
    expect(l.schritte['neue-umgebung-qa'].code).toBeUndefined();
    expect(l.schritte['fehler-finden-schluessel-fehlt']).toMatchObject({ erledigt: true, code: 'print(1)' });
    expect(l.version).toBe(lektion.version);
  });

  it('lässt aktuellen Fortschritt unverändert', () => {
    const aktuell = stand({ 'neue-umgebung-qa': { erledigt: false, versuche: 0, code: 'x = 1' } }, { version: lektion.version });
    const l = migriere(aktuell, [lektion]).lektionen[lektion.id];
    expect(l.schritte['neue-umgebung-qa'].code).toBe('x = 1');
  });
});

describe('Import bereinigt fremde oder kaputte Werte', () => {
  const datei = (extra: object) => JSON.stringify({ version: 2, geaendertAm: '2026-12-01T00:00:00Z', lektionen: {}, ...extra });

  it('verwirft unbekannte Niveaus statt die App lahmzulegen', () => {
    const f = importiereFortschritt(
      datei({
        niveau: 'experte',
        einstufung: { print: 'experte', strings: 'sicher' },
        lektionen: { 's1-b01-l01': { niveau: 'profi', schritte: {} } },
      }),
    );
    expect(f.niveau).toBeUndefined();
    expect(f.einstufung).toEqual({ strings: 'sicher' });
    expect(f.lektionen['s1-b01-l01'].niveau).toBeUndefined();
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
      version: 2 as const,
      geaendertAm: '2026-12-01T00:00:00Z',
      niveau: 'basis' as const,
      einstufung: { print: 'sicher' as const },
      eingestuftAm: '2026-12-01T00:00:00Z',
      zuletzt: 's1-b01-l01',
      lektionen: {
        's1-b01-l01': {
          version: 1,
          aktiv: 'testprotokoll-ausgeben',
          niveau: 'sicher' as const,
          schritte: { 'mehrere-teile': { erledigt: true, versuche: 1, vorhersage: 'x', vorhersageRichtig: false, tippsGezeigt: 1 } },
        },
      },
      karten: { 's1-b01-l01#0': { box: 2, faellig: '2026-12-24', richtig: 2, falsch: 1 } },
    };
    expect(importiereFortschritt(JSON.stringify(gueltig))).toEqual(gueltig);
  });
});
