// Unit-Tests für die App-Logik ohne Browser: Ablauf, Reducer, Wiederholung, Niveau.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ABSCHLUSS, ablauf } from '../src/lib/ablauf';
import { leererFortschritt, type Fortschritt, type LektionStand } from '../src/lib/fortschritt';
import { fortschrittReducer } from '../src/lib/fortschrittReducer';
import { parseLektion, sichtbareSchritte } from '../src/lib/lektion';
import { lektionsNiveau, niveauVorschlag } from '../src/lib/niveau';
import { faelligeKarten, heute, kartenAnlegen, kartenBewerten, plusTage } from '../src/lib/wiederholung';

const lektion = parseLektion(
  readFileSync(join(__dirname, '../lessons/stufe-1/b02-datenstrukturen/l03-dictionaries.md'), 'utf8'),
  'l03',
);
const einstieg = sichtbareSchritte(lektion, 'einstieg');
const ids = einstieg.map((s) => s.slug);

function erledigtBis(n: number): LektionStand {
  return {
    schritte: Object.fromEntries(
      einstieg.slice(0, n).map((s) => [s.slug, { erledigt: true, versuche: 1, vorhersageRichtig: s.typ === 'vorhersage' || undefined }]),
    ),
  };
}

describe('ablauf', () => {
  it('startet beim ersten offenen Schritt, alles danach ist gesperrt', () => {
    const a = ablauf(einstieg, undefined);
    expect(a.aktivIndex).toBe(0);
    // Schritt 0 ist ein Zusatzschritt (nur Einstieg): er sperrt nichts
    expect(a.gesperrt(1)).toBe(false);
    expect(a.gesperrt(2)).toBe(true);
  });

  it('springt zurück auf den ersten offenen Schritt, wenn der gespeicherte gesperrt ist', () => {
    const a = ablauf(einstieg, { ...erledigtBis(2), aktiv: ids[6] });
    expect(a.aktivIndex).toBe(2);
  });

  it('zeigt den Abschluss nur, wenn alles erledigt ist', () => {
    expect(ablauf(einstieg, { ...erledigtBis(ids.length), aktiv: ABSCHLUSS }).zeigeAbschluss).toBe(true);
    expect(ablauf(einstieg, { ...erledigtBis(ids.length - 1), aktiv: ABSCHLUSS }).zeigeAbschluss).toBe(false);
  });
});

describe('fortschrittReducer', () => {
  it('ändert einen Schritt und legt den Lektionsstand mit Inhaltsversion an', () => {
    const f = fortschrittReducer(leererFortschritt(), { typ: 'schritt', lektion, slug: ids[0], aenderung: { erledigt: true } });
    expect(f.lektionen[lektion.id]).toMatchObject({ version: lektion.version, schritte: { [ids[0]]: { erledigt: true, versuche: 0 } } });
  });

  it('legt beim Abschluss Wiederholungskarten an: holprig heute, sonst morgen', () => {
    const glatt: Fortschritt = { ...leererFortschritt(), lektionen: { [lektion.id]: erledigtBis(ids.length) } };
    const f1 = fortschrittReducer(glatt, { typ: 'gehe-zu', lektion, schritte: einstieg, ziel: ABSCHLUSS });
    expect(Object.values(f1.karten!).map((k) => k.faellig)).toEqual(lektion.karten.map(() => plusTage(heute(), 1)));

    const holprig = structuredClone(glatt);
    holprig.lektionen[lektion.id].schritte['server-steckbrief'].mitLoesung = true;
    const f2 = fortschrittReducer(holprig, { typ: 'gehe-zu', lektion, schritte: einstieg, ziel: ABSCHLUSS });
    expect(Object.values(f2.karten!).every((k) => k.faellig === heute())).toBe(true);
  });

  it('Niveauwechsel: unveränderter Startcode folgt, eigener Code bleibt', () => {
    const qa = lektion.schritte.find((s) => s.slug === 'neue-umgebung-qa')!;
    const f0: Fortschritt = {
      ...leererFortschritt(),
      lektionen: {
        [lektion.id]: {
          schritte: {
            'neue-umgebung-qa': { erledigt: false, versuche: 0, code: qa.start },
            'server-steckbrief': { erledigt: false, versuche: 0, code: 'eigener = 1' },
          },
        },
      },
    };
    const f = fortschrittReducer(f0, { typ: 'lektions-niveau', lektion, niveau: 'sicher' });
    expect(f.lektionen[lektion.id].niveau).toBe('sicher');
    expect(f.lektionen[lektion.id].schritte['neue-umgebung-qa'].code).toBeUndefined();
    expect(f.lektionen[lektion.id].schritte['server-steckbrief'].code).toBe('eigener = 1');
  });
});

describe('Wiederholung', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 11, 30, 23, 30));
  });
  afterEach(() => vi.useRealTimers());

  it('rechnet Tage über Monats- und Jahresgrenzen', () => {
    expect(heute()).toBe('2026-12-30');
    expect(plusTage('2026-12-30', 3)).toBe('2027-01-02');
    expect(plusTage('2027-03-28', 1)).toBe('2027-03-29'); // Umstellung auf Sommerzeit
  });

  it('richtig: nächste Box und längerer Abstand; falsch: zurück auf Box 0, morgen', () => {
    const start = { box: 0, faellig: '2026-12-30', richtig: 0, falsch: 0 };
    const r1 = kartenBewerten(start, true);
    expect(r1).toMatchObject({ box: 1, faellig: '2027-01-02', richtig: 1 });
    const f = kartenBewerten(r1, false);
    expect(f).toMatchObject({ box: 0, faellig: '2026-12-31', falsch: 1 });
  });

  it('fällig sind nur Karten bis heute, auf Wunsch ohne die aktuelle Lektion', () => {
    const karten = kartenAnlegen(undefined, lektion, true);
    const fortschritt: Fortschritt = { ...leererFortschritt(), karten };
    expect(faelligeKarten(fortschritt, [lektion])).toHaveLength(lektion.karten.length);
    expect(faelligeKarten(fortschritt, [lektion], lektion.id)).toHaveLength(0);
    const morgen: Fortschritt = { ...leererFortschritt(), karten: kartenAnlegen(undefined, lektion, false) };
    expect(faelligeKarten(morgen, [lektion])).toHaveLength(0);
  });
});

describe('Niveau', () => {
  it('Reihenfolge: Lektion > Einstufung > allgemein > Einstieg', () => {
    const basis = { ...leererFortschritt() };
    expect(lektionsNiveau(lektion, basis)).toBe('einstieg');
    expect(lektionsNiveau(lektion, { ...basis, niveau: 'basis' })).toBe('basis');
    const eingestuft = { ...basis, niveau: 'basis' as const, einstufung: { dict: 'sicher' as const, get: 'sicher' as const } };
    expect(lektionsNiveau(lektion, eingestuft)).toBe('sicher');
    const ueberschrieben = { ...eingestuft, lektionen: { [lektion.id]: { schritte: {}, niveau: 'einstieg' as const } } };
    expect(lektionsNiveau(lektion, ueberschrieben)).toBe('einstieg');
  });

  it('schlägt eine Stufe höher vor, wenn alles glatt lief', () => {
    const stand: LektionStand = {
      schritte: Object.fromEntries(
        einstieg.map((s) => [
          s.slug,
          s.typ === 'vorhersage'
            ? { erledigt: true, versuche: 1, vorhersageRichtig: true }
            : { erledigt: true, versuche: s.typ === 'bug' ? 2 : 1 },
        ]),
      ),
    };
    expect(niveauVorschlag('einstieg', einstieg, stand)).toBe('basis');
  });

  it('schlägt eine Stufe tiefer vor bei zwei Musterlösungen', () => {
    const basis = sichtbareSchritte(lektion, 'basis');
    const stand: LektionStand = {
      schritte: {
        'neue-umgebung-qa': { erledigt: true, versuche: 3, mitLoesung: true },
        'server-steckbrief': { erledigt: true, versuche: 3, mitLoesung: true },
      },
    };
    expect(niveauVorschlag('basis', basis, stand)).toBe('einstieg');
  });
});
