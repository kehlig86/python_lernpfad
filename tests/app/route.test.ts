import { describe, expect, it } from 'vitest';
import { hashZuRoute, routeZuHash, type Route, type RoutenPruefung } from '../../src/lib/route';

const pruefung: RoutenPruefung = {
  lektion: (id) => id === 'ausgabe-und-kommentare' || id === 'der-erste-test',
  einstufung: true,
  blockCheck: (block) => ['ablaufsteuerung', 'erste-tests'].includes(block),
};

describe('Routen: Ansicht und Hash (F61)', () => {
  const routen: Route[] = [
    { art: 'start' },
    { art: 'lektion', id: 'ausgabe-und-kommentare' },
    { art: 'fortschritt' },
    { art: 'wiederholung' },
    { art: 'einstufung' },
    { art: 'einstufung', fokusNiveau: true },
    { art: 'einstufung', bloecke: ['ablaufsteuerung'] },
    { art: 'einstufung', bloecke: ['erste-tests'] },
  ];

  it('jede Route übersteht den Weg über den Hash', () => {
    for (const r of routen) expect(hashZuRoute(routeZuHash(r), pruefung)).toEqual(r);
  });

  it('ein Block-Check heißt nach der Block-ID aus dem Lehrplan, ohne Nummern (G-010)', () => {
    expect(routeZuHash({ art: 'einstufung', bloecke: ['erste-tests'] })).toBe('#/einstufung/erste-tests');
  });

  it('Leeres, Unbekanntes, alte Adressen und nicht Erreichbares führen zur Startseite', () => {
    for (const hash of ['', '#', '#/', '#/quatsch', '#/lektion/gibt-es-nicht', '#/lektion', '#/lektion/ausgabe-und-kommentare/mehr',
      '#/lektion/s1-b01-l01', '#/einstufung/stufe-1/block-3', '#/einstufung/wie-python-tickt', '#/einstufung/erste-tests/mehr', '#/fortschritt/x']) {
      expect(hashZuRoute(hash, pruefung), hash).toEqual({ art: 'start' });
    }
  });

  it('ohne freigeschaltete Einstufung bleibt nur die Niveau-Wahl', () => {
    const ohne = { ...pruefung, einstufung: false };
    expect(hashZuRoute('#/einstufung', ohne)).toEqual({ art: 'start' });
    expect(hashZuRoute('#/einstufung/erste-tests', ohne)).toEqual({ art: 'start' });
    expect(hashZuRoute('#/einstufung/niveau', ohne)).toEqual({ art: 'einstufung', fokusNiveau: true });
  });
});
