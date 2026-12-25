import { describe, expect, it } from 'vitest';
import { hashZuRoute, routeZuHash, type Route, type RoutenPruefung } from '../../src/lib/route';

const pruefung: RoutenPruefung = {
  lektion: (id) => id === 's1-b01-l01' || id === 's2-b01-l01',
  einstufung: true,
  blockCheck: (block, stufe) => (stufe === 1 ? block >= 3 && block <= 7 : block >= 1 && block <= 6),
};

describe('Routen: Ansicht und Hash (F61)', () => {
  const routen: Route[] = [
    { art: 'start' },
    { art: 'lektion', id: 's1-b01-l01' },
    { art: 'fortschritt' },
    { art: 'wiederholung' },
    { art: 'einstufung' },
    { art: 'einstufung', fokusNiveau: true },
    { art: 'einstufung', bloecke: [3], stufe: 1 },
    { art: 'einstufung', bloecke: [5], stufe: 2 },
  ];

  it('jede Route übersteht den Weg über den Hash', () => {
    for (const r of routen) expect(hashZuRoute(routeZuHash(r), pruefung)).toEqual(r);
  });

  it('Block-Check ohne Stufe ist Stufe 1', () => {
    expect(routeZuHash({ art: 'einstufung', bloecke: [4] })).toBe('#/einstufung/stufe-1/block-4');
  });

  it('Leeres, Unbekanntes und nicht Erreichbares führt zur Startseite', () => {
    for (const hash of ['', '#', '#/', '#/quatsch', '#/lektion/gibt-es-nicht', '#/lektion', '#/lektion/s1-b01-l01/mehr',
      '#/einstufung/stufe-1/block-1', '#/einstufung/stufe-3/block-1', '#/einstufung/stufe-2/block-99', '#/fortschritt/x']) {
      expect(hashZuRoute(hash, pruefung), hash).toEqual({ art: 'start' });
    }
  });

  it('ohne freigeschaltete Einstufung bleibt nur die Niveau-Wahl', () => {
    const ohne = { ...pruefung, einstufung: false };
    expect(hashZuRoute('#/einstufung', ohne)).toEqual({ art: 'start' });
    expect(hashZuRoute('#/einstufung/stufe-2/block-1', ohne)).toEqual({ art: 'start' });
    expect(hashZuRoute('#/einstufung/niveau', ohne)).toEqual({ art: 'einstufung', fokusNiveau: true });
  });
});
