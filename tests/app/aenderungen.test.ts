import { describe, expect, it } from 'vitest';
import { neueAenderungen, type Aenderung } from '../../src/lib/aenderungen';

describe('Änderungsnotiz (O9)', () => {
  const liste: Aenderung[] = [
    { datum: '2027-02-01', punkte: ['B.'] },
    { datum: '2027-01-10', punkte: ['A.'] },
  ];

  it('zeigt, was nach „Gelesen“ oder nach dem letzten Lernstand dazukam', () => {
    expect(neueAenderungen('2027-01-10', undefined, liste).map((a) => a.datum)).toEqual(['2027-02-01']);
    expect(neueAenderungen(null, '2027-01-05T12:00:00Z', liste).map((a) => a.datum)).toEqual(['2027-02-01', '2027-01-10']);
    expect(neueAenderungen('2027-02-01', '2026-01-01T00:00:00Z', liste)).toEqual([]);
    expect(neueAenderungen(null, undefined, liste)).toEqual([]);
  });

  it('die echten Einträge: neueste zuerst, gültiges Datum, höchstens fünf ganze Sätze', () => {
    const alle = neueAenderungen(null, '2000-01-01T00:00:00Z');
    expect(alle.length).toBeGreaterThan(0);
    expect(alle.map((a) => a.datum)).toEqual([...alle.map((a) => a.datum)].sort().reverse());
    for (const a of alle) {
      expect(a.datum).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(Number.isNaN(Date.parse(a.datum))).toBe(false);
      expect(a.punkte.length).toBeGreaterThan(0);
      expect(a.punkte.length).toBeLessThanOrEqual(5);
      for (const p of a.punkte) expect(p, p).toMatch(/[.!?]$/);
    }
  });
});

describe('Änderungsnotiz kurz halten (F95)', () => {
  it('höchstens drei Punkte je Eintrag, jeder ein Satz bis 60 Zeichen', () => {
    for (const a of neueAenderungen(null, '2000-01-01')) {
      expect(a.punkte.length, a.datum).toBeLessThanOrEqual(3);
      for (const p of a.punkte) expect(p.length <= 60 && (p.match(/[.!?](\s|$)/g) ?? []).length <= 1, p).toBe(true);
    }
  });
});
