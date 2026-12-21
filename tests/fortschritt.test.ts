import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { migriere, type Fortschritt } from '../src/lib/fortschritt';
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
