// Pilot-Werkzeuge: Fehlerprotokoll, aktive Zeit, Einstufungs-Durchgänge, Export, Kursstand.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { allgemeinesNiveau, auswerten, einstufungsAufgaben } from '../../src/lib/einstufung';
import { exportDaten, importiereFortschritt, istNeu, leererFortschritt, MAX_EINSTUFUNGS_LAEUFE, type EinstufungsLauf, type Fortschritt } from '../../src/lib/fortschritt';
import { fortschrittReducer } from '../../src/lib/fortschrittReducer';
import { bereitText, bloeckeText, kursStand, lehrplan } from '../../src/lib/lehrplan';
import { parseLektion, type Lektion } from '../../src/lib/lektion';
import { istRauschen, ladeProtokoll, leereProtokoll, MAX_EINTRAEGE, protokolliere } from '../../src/lib/protokoll';
import { LEERLAUF_MS, TAKT_MS, Zeitmesser } from '../../src/lib/zeit';

const datei = (pfad: string) => parseLektion(readFileSync(join(__dirname, '../../lessons', pfad), 'utf8'), pfad);
const listen = datei('stufe-1/b02-datenstrukturen/l01-listen.md');
const ausgabe = datei('stufe-1/b01-wie-python-tickt/l01-ausgabe-und-kommentare.md');

/** localStorage für Node: ein Map-Speicher, optional mit Platzgrenze für alle Werte zusammen. */
function speicher(grenze = Infinity) {
  const daten = new Map<string, string>();
  return {
    getItem: (k: string) => daten.get(k) ?? null,
    setItem: (k: string, v: string) => {
      const andere = [...daten].filter(([x]) => x !== k).reduce((m, [, w]) => m + w.length, 0);
      if (andere + v.length > grenze) throw new Error('QuotaExceededError');
      daten.set(k, v);
    },
    removeItem: (k: string) => void daten.delete(k),
  };
}

describe('Fehlerprotokoll', () => {
  beforeEach(() => vi.stubGlobal('localStorage', speicher()));
  afterEach(() => vi.unstubAllGlobals());

  it('hängt Einträge mit Zeit an und behält höchstens MAX_EINTRAEGE, die jüngsten', () => {
    const start = Date.parse('2026-12-22T10:00:00Z');
    for (let i = 0; i < MAX_EINTRAEGE + 5; i++) protokolliere({ art: 'app', meldung: `Fehler ${i}` }, new Date(start + i * 60_000));
    const liste = ladeProtokoll();
    expect(liste).toHaveLength(MAX_EINTRAEGE);
    expect(liste[0].meldung).toBe('Fehler 5');
    expect(liste.at(-1)).toMatchObject({ art: 'app', meldung: `Fehler ${MAX_EINTRAEGE + 4}` });
    expect(liste.at(-1)!.zeit).toBe(new Date(start + (MAX_EINTRAEGE + 4) * 60_000).toISOString());
  });

  it('kürzt langen Code und lange Meldungen', () => {
    protokolliere({ art: 'fehlversuch', meldung: 'x'.repeat(2000), code: 'print(1)\n'.repeat(1000), lektion: listen.id, schritt: 'a', status: 'fehler' });
    const [e] = ladeProtokoll();
    expect(e.code!.length).toBeLessThan(2100);
    expect(e.code).toContain('[gekürzt]');
    expect(e.meldung.length).toBeLessThan(600);
  });

  it('nimmt dieselbe Meldung innerhalb von 10 Sekunden nur einmal auf, danach wieder', () => {
    const t = Date.parse('2026-12-22T10:00:00Z');
    protokolliere({ art: 'app', meldung: 'Schleife' }, new Date(t));
    protokolliere({ art: 'app', meldung: 'Schleife' }, new Date(t + 3_000));
    protokolliere({ art: 'app', meldung: 'Anders' }, new Date(t + 4_000));
    protokolliere({ art: 'app', meldung: 'Anders' }, new Date(t + 20_000));
    expect(ladeProtokoll().map((e) => e.meldung)).toEqual(['Schleife', 'Anders', 'Anders']);
  });

  it('übersteht kaputte oder fremde Daten im Speicher', () => {
    localStorage.setItem('python-lernpfad:protokoll:v1', '{kaputt');
    expect(ladeProtokoll()).toEqual([]);
    localStorage.setItem(
      'python-lernpfad:protokoll:v1',
      JSON.stringify([{ zeit: '2026-12-22T10:00:00Z', art: 'app', meldung: 'ok', boese: '<script>' }, { art: 'unbekannt' }, 42]),
    );
    expect(ladeProtokoll()).toEqual([{ zeit: '2026-12-22T10:00:00Z', art: 'app', meldung: 'ok' }]);
  });

  it('weicht bei vollem Speicher auf die jüngere Hälfte aus und wirft nie', () => {
    vi.stubGlobal('localStorage', speicher(20_000));
    expect(() => {
      for (let i = 0; i < MAX_EINTRAEGE; i++) protokolliere({ art: 'fehlversuch', meldung: `m${i}`, code: 'x'.repeat(300) });
    }).not.toThrow();
    expect(ladeProtokoll().length).toBeGreaterThan(0);
  });

  it('macht Platz für den Lernstand, wenn der Speicher voll ist', async () => {
    vi.stubGlobal('localStorage', speicher(20_000));
    for (let i = 0; i < 40; i++) protokolliere({ art: 'fehlversuch', meldung: `m${i}`, code: 'x'.repeat(300) }, new Date(Date.UTC(2026, 11, 22, 10, i)));
    expect(ladeProtokoll().length).toBeGreaterThan(20);
    const { speichereFortschritt } = await import('../../src/lib/fortschritt');
    const gross = { ...leererFortschritt(), zuletzt: 'y'.repeat(6_000) };
    expect(speichereFortschritt(gross)).toBe(true);
    expect(ladeProtokoll()).toHaveLength(20);
    expect(ladeProtokoll().at(-1)!.meldung).toBe('m39');
  });

  it('lässt sich leeren', () => {
    protokolliere({ art: 'python-laden', meldung: 'wasm blockiert' });
    leereProtokoll();
    expect(ladeProtokoll()).toEqual([]);
  });

  it('erkennt harmloses Rauschen von Browser und Editor', () => {
    expect(istRauschen('ResizeObserver loop completed with undelivered notifications.')).toBe(true);
    expect(istRauschen('Canceled: Canceled')).toBe(true);
    expect(istRauschen('TypeError: x is undefined')).toBe(false);
  });
});

describe('Aktive Zeit', () => {
  it('zählt nur sichtbare Zeit ohne Leerlauf', () => {
    const m = new Zeitmesser(0);
    for (let t = TAKT_MS; t <= 30_000; t += TAKT_MS) m.takt(t, true);
    expect(m.abholen()).toBe(30);
    // Unsichtbar zählt nicht.
    for (let t = 30_000 + TAKT_MS; t <= 60_000; t += TAKT_MS) m.takt(t, false);
    expect(m.abholen()).toBe(0);
  });

  it('hört nach zwei Minuten ohne Eingabe auf und zählt nach einer Eingabe weiter', () => {
    const m = new Zeitmesser(0);
    for (let t = TAKT_MS; t <= 300_000; t += TAKT_MS) m.takt(t, true);
    expect(m.abholen()).toBe(LEERLAUF_MS / 1000 - TAKT_MS / 1000);
    m.aktivitaet(300_000);
    for (let t = 300_000 + TAKT_MS; t <= 310_000; t += TAKT_MS) m.takt(t, true);
    expect(m.abholen()).toBe(10);
  });

  it('zählt eine lange Lücke zwischen zwei Takten (Ruhezustand) höchstens als zwei Takte', () => {
    const m = new Zeitmesser(0);
    m.aktivitaet(3_600_000);
    m.takt(3_600_000, true);
    expect(m.abholen()).toBe((2 * TAKT_MS) / 1000);
  });

  it('behält Bruchteile für das nächste Abholen', () => {
    const m = new Zeitmesser(0);
    m.takt(1_500, true);
    expect(m.abholen()).toBe(1);
    m.takt(2_000, true);
    expect(m.abholen()).toBe(1);
  });
});

describe('Reducer: Messwerte', () => {
  const basis: Fortschritt = { ...leererFortschritt(), geaendertAm: '2026-12-01T00:00:00.000Z' };

  it('summiert aktive Zeit pro Schritt, setzt begonnenAm einmal und lässt geaendertAm stehen', () => {
    let f = fortschrittReducer(basis, { typ: 'zeit', lektion: listen, slug: 'index-und-in', sekunden: 30 });
    f = fortschrittReducer(f, { typ: 'zeit', lektion: listen, slug: 'index-und-in', sekunden: 12 });
    const st = f.lektionen[listen.id].schritte['index-und-in'];
    expect(st).toMatchObject({ aktivSek: 42, erledigt: false, versuche: 0 });
    expect(Date.parse(st.begonnenAm!)).not.toBeNaN();
    expect(f.geaendertAm).toBe(basis.geaendertAm);
  });

  it('merkt sich, wann ein Schritt zum ersten Mal erledigt war', () => {
    let f = fortschrittReducer(basis, { typ: 'schritt', lektion: listen, slug: 'fehler-finden-index', aenderung: { versuche: 1 } });
    expect(f.lektionen[listen.id].schritte['fehler-finden-index'].erledigtAm).toBeUndefined();
    f = fortschrittReducer(f, { typ: 'schritt', lektion: listen, slug: 'fehler-finden-index', aenderung: { versuche: 2, erledigt: true } });
    const erledigtAm = f.lektionen[listen.id].schritte['fehler-finden-index'].erledigtAm;
    expect(Date.parse(erledigtAm!)).not.toBeNaN();
    f = fortschrittReducer(f, { typ: 'schritt', lektion: listen, slug: 'fehler-finden-index', aenderung: { code: 'x' } });
    expect(f.lektionen[listen.id].schritte['fehler-finden-index'].erledigtAm).toBe(erledigtAm);
  });

  const lauf = (ende: EinstufungsLauf['ende'], n = 0): EinstufungsLauf => ({
    begonnenAm: new Date(Date.UTC(2026, 11, 22, 10, n)).toISOString(),
    aktivSek: 600 + n,
    aufgaben: { [`${listen.id}#einstufung-index-und-in`]: { antwort: 'richtig', sek: 40 } },
    ende,
  });

  it('speichert Einstufungs-Durchgänge, höchstens die letzten zehn, ohne geaendertAm', () => {
    let f = basis;
    for (let i = 0; i < MAX_EINSTUFUNGS_LAEUFE + 3; i++) f = fortschrittReducer(f, { typ: 'einstufungs-lauf', lauf: lauf('abgebrochen', i) });
    expect(f.einstufungsLaeufe).toHaveLength(MAX_EINSTUFUNGS_LAEUFE);
    expect(f.einstufungsLaeufe![0].aktivSek).toBe(603);
    expect(f.geaendertAm).toBe(basis.geaendertAm);
  });

  it('übernimmt mit der Einstufung auf Wunsch auch das allgemeine Niveau', () => {
    const ohne = fortschrittReducer({ ...basis, niveau: 'einstieg' }, { typ: 'einstufung', konzepte: { listen: 'sicher' } });
    expect(ohne.niveau).toBe('einstieg');
    const mit = fortschrittReducer({ ...basis, niveau: 'einstieg' }, { typ: 'einstufung', konzepte: { listen: 'sicher' }, niveau: 'basis' });
    expect(mit).toMatchObject({ niveau: 'basis', einstufung: { listen: 'sicher' } });
  });

  it('merkt sich nur den ersten gewählten Startweg, ohne geaendertAm', () => {
    let f = fortschrittReducer(basis, { typ: 'startweg', weg: 'niveau' });
    f = fortschrittReducer(f, { typ: 'startweg', weg: 'einstufung' });
    expect(f.startweg).toBe('niveau');
    expect(f.geaendertAm).toBe(basis.geaendertAm);
  });
});

describe('Startseite: erster Besuch oder zurück', () => {
  it('ist neu ohne Weg, Lektion und Einstufung', () => {
    expect(istNeu(leererFortschritt())).toBe(true);
    expect(istNeu({ ...leererFortschritt(), niveau: 'basis' })).toBe(true);
  });

  it('ist nicht mehr neu, sobald ein Weg gewählt, eine Lektion begonnen oder eingestuft ist', () => {
    expect(istNeu({ ...leererFortschritt(), startweg: 'lektion-1' })).toBe(false);
    expect(istNeu({ ...leererFortschritt(), lektionen: { [listen.id]: { schritte: {}, version: 1 } } })).toBe(false);
    expect(istNeu({ ...leererFortschritt(), eingestuftAm: '2026-12-22T10:00:00.000Z' })).toBe(false);
  });

  it('verwirft unbekannte Startwege beim Import', () => {
    const laden = (startweg: string) => importiereFortschritt(JSON.stringify({ ...leererFortschritt(), startweg })).startweg;
    expect(laden('irgendwas')).toBeUndefined();
    expect(laden('einstufung')).toBe('einstufung');
  });
});

describe('Export und Import', () => {
  it('Export enthält Lernstand, Fehlerprotokoll und Umgebung', () => {
    const f: Fortschritt = { ...leererFortschritt(), niveau: 'basis' };
    const protokoll = [{ zeit: '2026-12-22T10:00:00.000Z', art: 'app' as const, meldung: 'Boom' }];
    const daten = exportDaten(f, protokoll, { version: 'abc123', browser: 'Test', fenster: '1440x900' });
    expect(daten).toMatchObject({ version: 2, niveau: 'basis', protokoll, umgebung: { version: 'abc123' } });
  });

  it('Import übernimmt Zeiten und Durchgänge, verwirft Protokoll, Umgebung und kaputte Werte', () => {
    const datei = {
      version: 2,
      geaendertAm: '2026-12-22T10:00:00.000Z',
      lektionen: {
        [listen.id]: {
          schritte: {
            a: { erledigt: true, versuche: 1, aktivSek: 95, begonnenAm: '2026-12-22T09:00:00.000Z', erledigtAm: '2026-12-22T09:02:00.000Z' },
            b: { erledigt: false, versuche: 0, aktivSek: -5, begonnenAm: 'gestern', erledigtAm: 7 },
          },
        },
      },
      einstufungsLaeufe: [
        { begonnenAm: '2026-12-22T08:00:00.000Z', aktivSek: 900, aufgaben: { 'x#y': { antwort: 'falsch', sek: 70 }, 'x#z': { antwort: 'egal' } }, ende: 'uebernommen' },
        { begonnenAm: 'kaputt', aktivSek: 1, aufgaben: {}, ende: 'uebernommen' },
        { begonnenAm: '2026-12-22T08:00:00.000Z', aktivSek: 1, aufgaben: {}, ende: 'unbekannt' },
      ],
      protokoll: [{ zeit: '2026-12-22T10:00:00Z', art: 'app', meldung: 'fremd' }],
      umgebung: { version: 'x' },
    };
    const f = importiereFortschritt(JSON.stringify(datei)) as Fortschritt & { protokoll?: unknown; umgebung?: unknown };
    expect(f.lektionen[listen.id].schritte.a).toMatchObject({ aktivSek: 95, erledigtAm: '2026-12-22T09:02:00.000Z' });
    expect(f.lektionen[listen.id].schritte.b).toEqual({ erledigt: false, versuche: 0, aktivSek: 0 });
    expect(f.einstufungsLaeufe).toEqual([
      { begonnenAm: '2026-12-22T08:00:00.000Z', aktivSek: 900, aufgaben: { 'x#y': { antwort: 'falsch', sek: 70 } }, ende: 'uebernommen' },
    ]);
    expect(f.protokoll).toBeUndefined();
    expect(f.umgebung).toBeUndefined();
  });
});

describe('Vorschlag fürs allgemeine Niveau nach der Einstufung', () => {
  const aufgaben = einstufungsAufgaben([ausgabe, listen]);
  const alle = (antwort: 'richtig' | 'falsch' | 'offen', lektion: Lektion) =>
    Object.fromEntries(aufgaben.filter((a) => a.lektion === lektion).map((a) => [a.schluessel, antwort]));

  it('nimmt das häufigste Ergebnis, bei Gleichstand das niedrigere', () => {
    expect(allgemeinesNiveau(auswerten(aufgaben, { ...alle('richtig', ausgabe), ...alle('richtig', listen) }))).toBe('sicher');
    expect(allgemeinesNiveau(auswerten(aufgaben, { ...alle('richtig', ausgabe), ...alle('offen', listen) }))).toBe('einstieg');
    expect(allgemeinesNiveau(auswerten(aufgaben, {}))).toBe('einstieg');
  });
});

describe('Kursstand auf der Startseite', () => {
  it('beschreibt Blöcke lesbar', () => {
    expect(bloeckeText([1])).toBe('Block 1');
    expect(bloeckeText([1, 2])).toBe('Block 1 und 2');
    expect(bloeckeText([3, 4, 5, 6, 7])).toBe('Block 3 bis 7');
    expect(bloeckeText([1, 2, 4])).toBe('Block 1, 2 und 4');
    expect(bereitText([1, 2], 7)).toBe('Block 1 und 2 sind bereit');
    expect(bereitText([3], 7)).toBe('Block 3 ist bereit');
    expect(bereitText([1, 2, 3, 4, 5, 6, 7], 7)).toBe('Alle 7 Blöcke sind bereit');
  });

  it('ordnet die Blöcke des Lehrplans nach vorhandenen Lektionen ein', () => {
    const block1 = lehrplan.bloecke.find((b) => b.stufe === 1 && b.block === 1)!;
    const vorhanden = block1.lektionen.map((l) => ({ id: l.id }) as Lektion).concat([listen]);
    const stand = kursStand(vorhanden);
    expect(stand.fertig).toEqual([1]);
    expect(stand.teilweise).toEqual([2]);
    expect(stand.offen).toEqual([3, 4, 5, 6, 7]);
  });
});
