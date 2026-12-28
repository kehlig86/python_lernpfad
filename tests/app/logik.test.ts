// Unit-Tests für die App-Logik ohne Browser: Ablauf, Reducer, Wiederholung, Niveau, Einstufung.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ABSCHLUSS, ablauf, istHolprig } from '../../src/lib/ablauf';
import {
  abbruchAnbieten,
  auswerten,
  blockCheckAnbieten,
  blockGeprueft,
  blockName,
  blockSitzt,
  dauerText,
  einfuehrungEmpfohlen,
  einstufungFreigeschaltet,
  einstufungsAufgaben,
  empfohlenerStart,
  geschaetzteMinuten,
  istUeberspringbar,
  ersparnis,
  naechsterBlockCheck,
  niveauAusAntworten,
  praxisproben,
  THEMEN_OHNE_TREFFER_BLOCK,
  weiterpruefenNach,
  type Antwort,
} from '../../src/lib/einstufung';
import { etappeVon, fehlendesVorwissen, kursRang, lehrplan } from '../../src/lib/lehrplan';
import { lektionen as alleLektionen } from '../../src/lib/lektionen';
import { importiereFortschritt, leererFortschritt, type Fortschritt, type LektionStand } from '../../src/lib/fortschritt';
import { fortschrittReducer } from '../../src/lib/fortschrittReducer';
import { einfuehrungsLektionen, ersteLektion, etappenStand, etappenUmfang, lernpfadStand, meilensteinNach, naechsteLektion, offeneEinfuehrung, rhythmusText, wiederholungEmpfohlen } from '../../src/lib/lernweg';
import { mitNiveau, parseLektion, sichtbareSchritte } from '../../src/lib/lektion';
import { lektionsNiveau, niveauVorschlag } from '../../src/lib/niveau';
import { faelligeKarten, heute, kartenAnlegen, kartenBewerten, plusTage } from '../../src/lib/wiederholung';

const lektion = parseLektion(
  readFileSync(join(__dirname, '../../lessons/stufe-1/b02-datenstrukturen/l03-dictionaries.md'), 'utf8'),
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
    // „Schließe zuerst Schritt N ab“ nennt den offenen Pflichtschritt davor (G-022).
    expect(a.offenVor(2)).toBe(1);
    expect(a.offenVor(1)).toBe(-1);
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

describe('Einstufung', () => {
  const l01 = alleLektionen.find((l) => l.id === 's1-b01-l01')!;
  const dict = alleLektionen.find((l) => l.id === 's1-b02-l03')!;
  const aufgaben = einstufungsAufgaben(alleLektionen);
  const antworten = (werte: Antwort[]) => Object.fromEntries(aufgaben.map((a, i) => [a.schluessel, werte[i]]));

  it('sammelt die Aufgaben aus den Lektionen von Block 1 und 2 in Lernreihenfolge', () => {
    expect(aufgaben.length).toBeGreaterThanOrEqual(4);
    expect(aufgaben[0].lektion.id).toBe('s1-b01-l01');
    expect(new Set(aufgaben.map((a) => a.schluessel)).size).toBe(aufgaben.length);
  });

  it('ist erst freigeschaltet, wenn alle regulären Lektionen der Blöcke da sind; Mini-Projekte zählen nicht', () => {
    expect(einstufungFreigeschaltet(lehrplan.bloecke, [l01, dict])).toBe(false);
    const regulaer = lehrplan.bloecke
      .filter((b) => b.stufe === 1 && [1, 2].includes(b.block))
      .flatMap((b) => b.lektionen.filter((l) => l.art !== 'projekt').map((l) => ({ ...l01, id: l.id })));
    expect(einstufungFreigeschaltet(lehrplan.bloecke, regulaer)).toBe(true);
    expect(einstufungFreigeschaltet(lehrplan.bloecke, regulaer.slice(1))).toBe(false);
    expect(einstufungFreigeschaltet(lehrplan.bloecke, regulaer, [9])).toBe(false);
  });

  it('bewertet pro Lektion: alles richtig (mind. 2) = sicher, mindestens die Hälfte = basis, sonst einstieg', () => {
    expect(niveauAusAntworten(['richtig', 'richtig'])).toBe('sicher');
    expect(niveauAusAntworten(['richtig', 'falsch'])).toBe('basis');
    expect(niveauAusAntworten(['falsch', 'offen'])).toBe('einstieg');
    // Eine einzelne Aufgabe reicht nicht zum Überspringen.
    expect(niveauAusAntworten(['richtig'])).toBe('basis');
    expect(niveauAusAntworten(['offen'])).toBe('einstieg');
    expect(niveauAusAntworten([])).toBe('einstieg');
  });

  it('wertet aus, markiert Bekanntes als überspringbar und empfiehlt die erste offene Lektion', () => {
    const werte = aufgaben.map((a): Antwort => (a.lektion.id === l01.id ? 'richtig' : 'offen'));
    const e = auswerten(aufgaben, antworten(werte));
    expect(e.lektionen.find((x) => x.lektion === l01)).toMatchObject({ niveau: 'sicher', richtig: 2, anzahl: 2 });
    expect(e.konzepte).toMatchObject({ print: 'sicher', strings: 'sicher', kommentare: 'sicher' });
    for (const k of dict.fuehrtEin) expect(e.konzepte[k]).toBe('einstieg');
    expect(istUeberspringbar(l01, e.konzepte, [l01, dict])).toBe(true);
    expect(istUeberspringbar(dict, e.konzepte, [l01, dict])).toBe(false);
    expect(empfohlenerStart([l01, dict], e.konzepte)).toBe(dict);
  });

  it('Mini-Projekt: überspringbar, wenn der ganze Block es ist; dann Praxisprobe statt empfohlener Start', () => {
    const projekt1 = alleLektionen.find((l) => l.id === 's1-b01-l05')!;
    const projekt2 = alleLektionen.find((l) => l.id === 's1-b02-l06')!;
    // Mittleres Profil: Block 1 sitzt, Block 2 nur teilweise.
    const block1 = alleLektionen.filter((l) => l.stufe === 1 && l.block === 1 && !l.projekt);
    const mittel = Object.fromEntries(block1.flatMap((l) => l.fuehrtEin.map((k) => [k, 'sicher' as const])));
    expect(istUeberspringbar(projekt1, mittel, alleLektionen)).toBe(true);
    expect(istUeberspringbar(projekt2, mittel, alleLektionen)).toBe(false);
    expect(empfohlenerStart(alleLektionen, mittel)?.id).toBe('s1-b02-l01');
    expect(praxisproben(alleLektionen, mittel)).toEqual([projekt1]);
    // Eine Lektion des Blocks fehlt noch: Das Mini-Projekt bleibt Pflicht.
    const ohneL01 = Object.fromEntries(Object.entries(mittel).filter(([k]) => !l01.fuehrtEin.includes(k)));
    expect(istUeberspringbar(projekt1, ohneL01, alleLektionen)).toBe(false);
    expect(praxisproben(alleLektionen, {})).toEqual([]);
  });

  it('zählt nicht bearbeitete Aufgaben als offen (Einstufung vorzeitig beendet)', () => {
    const e = auswerten(aufgaben, { [aufgaben[0].schluessel]: 'richtig' });
    expect(e.lektionen.find((x) => x.lektion === l01)).toMatchObject({ niveau: 'basis', richtig: 1, anzahl: 2 });
    expect(e.lektionen.find((x) => x.lektion === dict)).toMatchObject({ niveau: 'einstieg', richtig: 0 });
  });

  it('übernimmt das Ergebnis: Niveau pro Lektion folgt der Einstufung, eigene Wahl pro Lektion bleibt vorrangig', () => {
    let f = fortschrittReducer(leererFortschritt(), { typ: 'allgemeines-niveau', niveau: 'basis' });
    f = fortschrittReducer(f, { typ: 'einstufung', konzepte: { print: 'sicher', strings: 'sicher', kommentare: 'sicher' } });
    expect(f.eingestuftAm).toBeTruthy();
    expect(lektionsNiveau(l01, f)).toBe('sicher');
    expect(lektionsNiveau(dict, f)).toBe('basis');
    f = fortschrittReducer(f, { typ: 'lektions-niveau', lektion: l01, niveau: 'einstieg' });
    expect(lektionsNiveau(l01, f)).toBe('einstieg');
    // Eine neue Einstufung überschreibt nur die getesteten Konzepte.
    f = fortschrittReducer(f, { typ: 'einstufung', konzepte: { print: 'basis' } });
    expect(f.einstufung).toMatchObject({ print: 'basis', strings: 'sicher' });
  });

  it('schätzt die Dauer nach Aufgabentyp: Vorhersage 1 Minute, Code 2,5 Minuten', () => {
    const vorhersage = aufgaben.find((a) => a.schritt.typ === 'vorhersage')!;
    const code = aufgaben.find((a) => a.schritt.typ !== 'vorhersage')!;
    expect(geschaetzteMinuten([vorhersage, code])).toBe(5);
    expect(geschaetzteMinuten([...Array(9).fill(vorhersage), ...Array(9).fill(code)])).toBe(30);
  });

  it('bietet nach drei Themen ohne Treffer an, aufzuhören, und nur an einem Themenwechsel', () => {
    const themen = ['a', 'b', 'c', 'd'].map((id) => ({ ...l01, id }));
    const test = themen.flatMap((lektion) =>
      [0, 1].map((i) => ({ schluessel: `${lektion.id}#${i}`, lektion, schritt: aufgaben[i].schritt })),
    );
    const alle = (antwort: Antwort, bis: number) => Object.fromEntries(test.slice(0, bis).map((a) => [a.schluessel, antwort]));
    expect(abbruchAnbieten(test, alle('offen', 6), 6)).toBe(true);
    expect(abbruchAnbieten(test, alle('falsch', 4), 4)).toBe(false); // erst zwei Themen
    expect(abbruchAnbieten(test, alle('offen', 5), 5)).toBe(false); // mitten im dritten Thema
    expect(abbruchAnbieten(test, { ...alle('offen', 6), 'b#1': 'richtig' }, 6)).toBe(false);
    expect(abbruchAnbieten(test, alle('offen', 8), 8)).toBe(false); // keine Aufgabe mehr
  });
});

describe('Einführung', () => {
  const einfuehrung = einfuehrungsLektionen(alleLektionen);
  const l01 = ersteLektion(alleLektionen);
  const fertig = (...ids: string[]): Fortschritt => ({
    ...leererFortschritt(),
    lektionen: Object.fromEntries(ids.map((id) => [id, { schritte: {}, abgeschlossenAm: '2027-01-11T10:00:00Z' }])),
  });
  const angefangen = (f: Fortschritt, id: string): Fortschritt => ({ ...f, lektionen: { ...f.lektionen, [id]: { schritte: {} } } });

  it('steht vor Stufe 1, Lektion 1 ist die erste Lektion von Stufe 1', () => {
    expect(einfuehrung.map((l) => l.id)).toEqual(['e-l01', 'e-l02', 'e-l03']);
    expect(alleLektionen.slice(0, 3)).toEqual(einfuehrung);
    expect(l01.id).toBe('s1-b01-l01');
  });

  it('zählt für „Weiter“ nur, wer sie angefangen hat, und nur bis zur ersten Lektion von Stufe 1', () => {
    expect(naechsteLektion(leererFortschritt(), alleLektionen)).toBe(l01);
    let f = angefangen(leererFortschritt(), 'e-l01');
    expect(naechsteLektion(f, alleLektionen)?.id).toBe('e-l01');
    f = fertig('e-l01');
    expect(naechsteLektion(f, alleLektionen)?.id).toBe('e-l02');
    f = fertig('e-l01', 'e-l02', 'e-l03');
    expect(naechsteLektion(f, alleLektionen)).toBe(l01);
    // Zu Lektion 1 gesprungen: Die Einführung drängt sich nicht mehr vor.
    f = { ...fertig('e-l01', 's1-b01-l01'), zuletzt: 's1-b01-l01' };
    expect(naechsteLektion(f, alleLektionen)?.id).toBe('s1-b01-l02');
  });

  it('kennt die nächste offene Lektion der Einführung, keine mehr, wenn alle abgeschlossen sind', () => {
    expect(offeneEinfuehrung(leererFortschritt(), alleLektionen)?.id).toBe('e-l01');
    expect(offeneEinfuehrung(fertig('e-l01'), alleLektionen)?.id).toBe('e-l02');
    expect(offeneEinfuehrung(fertig('e-l01', 'e-l02', 'e-l03'), alleLektionen)).toBeUndefined();
  });

  it('hat kein Niveau: immer Einstieg, auch bei anderem allgemeinem Niveau', () => {
    const f = fortschrittReducer(leererFortschritt(), { typ: 'allgemeines-niveau', niveau: 'sicher' });
    expect(lektionsNiveau(einfuehrung[0], f)).toBe('einstieg');
    expect(lektionsNiveau(l01, f)).toBe('sicher');
  });

  it('ist nie überspringbar und nie empfohlener Start der Einstufung', () => {
    expect(istUeberspringbar(einfuehrung[0], {}, alleLektionen)).toBe(false);
    expect(empfohlenerStart(alleLektionen, {})).toBe(l01);
  });

  it('wird empfohlen, wenn in der Einstufung Lektion 1 und 2 beide neu sind', () => {
    const aufgaben = einstufungsAufgaben(alleLektionen);
    const l02 = alleLektionen.find((l) => l.id === 's1-b01-l02')!;
    const mit = (bekannt: string[]) =>
      auswerten(aufgaben, Object.fromEntries(aufgaben.map((a) => [a.schluessel, bekannt.includes(a.lektion.id) ? 'richtig' : 'offen'])));
    expect(einfuehrungEmpfohlen(mit([]))).toBe(true);
    // Später Bekanntes ändert nichts, wenn die Grundlagen fehlen.
    expect(einfuehrungEmpfohlen(mit(['s1-b02-l01']))).toBe(true);
    expect(einfuehrungEmpfohlen(mit([l01.id]))).toBe(false);
    expect(einfuehrungEmpfohlen(mit([l02.id]))).toBe(false);
    // Eine von zwei Aufgaben richtig heißt teilweise bekannt: keine Einführung.
    const eineRichtig = auswerten(aufgaben, { [aufgaben[0].schluessel]: 'richtig' });
    expect(einfuehrungEmpfohlen(eineRichtig)).toBe(false);
    expect(einfuehrungEmpfohlen({ lektionen: [], konzepte: {} })).toBe(false);
  });

  it('merkt sich die Einführung als Startweg, aber nur als ersten Einstieg', () => {
    let f = fortschrittReducer(leererFortschritt(), { typ: 'startweg', weg: 'einfuehrung' });
    f = fortschrittReducer(f, { typ: 'startweg', weg: 'lektion-1' });
    expect(f.startweg).toBe('einfuehrung');
    // Der Import kennt den neuen Startweg (sonst fiele er beim Laden weg).
    expect(importiereFortschritt(JSON.stringify(f)).startweg).toBe('einfuehrung');
  });
});

describe('Vorwissen aus Lektionen in Arbeit', () => {
  const l01 = alleLektionen.find((l) => l.id === 's1-b01-l01')!;
  const dict = alleLektionen.find((l) => l.id === 's1-b02-l03')!;

  it('nennt jede fehlende Lektion einmal, deren Konzepte vorausgesetzt werden', () => {
    const fehlend = fehlendesVorwissen(dict, [l01, dict]).map((l) => l.id);
    expect(fehlend).toContain('s1-b01-l02');
    expect(fehlend).toContain('s1-b02-l01');
    expect(fehlend).not.toContain('s1-b01-l01');
    expect(new Set(fehlend).size).toBe(fehlend.length);
  });

  it('verschwindet, sobald alle Lektionen da sind', () => {
    const alle = lehrplan.bloecke.flatMap((b) => b.lektionen.map((l) => ({ ...l01, id: l.id })));
    expect(fehlendesVorwissen(dict, alle)).toEqual([]);
    expect(fehlendesVorwissen(l01, [l01])).toEqual([]);
  });
});

describe('Stufe 2: Frage und Übung auf dem eigenen Rechner', () => {
  const kopf = '---\nid: s2-test\ntitel: Test\nstufe: 2\nblock: 1\nblock_titel: B\nnummer: 1\ndauer_min: 20\nfuehrt_ein: [rf-testfall]\nziele:\n  - etwas\n---\n';
  const quelle = (schritte: string) => kopf + schritte;
  const frage = [
    '## Was passiert? {id=was-passiert typ=frage}',
    '',
    '```robot',
    '*** Test Cases ***',
    'A',
    '    Log    hallo',
    '```',
    '',
    '```text wahl-richtig',
    'Der Test ist grün.',
    '```',
    '',
    '```text wahl',
    'Der Test ist rot.',
    '---',
    '`Log` scheitert nicht.',
    '```',
    '',
    '```markdown erklaerung',
    '`Log` schreibt nur ins Log.',
    '```',
  ].join('\n');
  const lokal = [
    '## Selbst ausführen {id=selbst-ausfuehren typ=lokal}',
    '',
    'Führe `robot test.robot` aus.',
    '',
    '```markdown selbstcheck',
    '- Die Konsole zeigt `1 test, 1 passed`',
    '- `log.html` liegt im Ordner',
    '```',
    '',
    '```text tipp',
    'Ist die venv aktiv?',
    '```',
  ].join('\n');

  it('Frontmatter wie YAML: Text mit „: “ steht in Anführungszeichen, sonst Fehler (F89)', () => {
    const lokal = '## Wo? {id=wo typ=info}\n\nText\n';
    const mit = (titel: string) => kopf.replace('titel: Test', `titel: ${titel}`) + lokal;
    expect(parseLektion(mit('"Mini-Projekt: Smoke-Suite"'), 't').titel).toBe('Mini-Projekt: Smoke-Suite');
    expect(() => parseLektion(mit('Mini-Projekt: Smoke-Suite'), 't')).toThrow('in Anführungszeichen');
    expect(() => parseLektion(mit('Daten #1'), 't')).toThrow('in Anführungszeichen');
  });

  it('probe in Fragen: genau einmal {wahl}, Beilagen nur mit probe (F83)', () => {
    const mitProbe = (probe: string, beilage = '') => quelle(`${frage}\n\n\`\`\`robot probe\n${probe}\n\`\`\`\n${beilage}`);
    expect(parseLektion(mitProbe('*** Test Cases ***\nT\n    {wahl}'), 't').schritte[0].probe).toContain('{wahl}');
    expect(() => parseLektion(mitProbe('*** Test Cases ***\nT\n    Log    x'), 't')).toThrow('genau einmal {wahl}');
    const beilage = '\n```python beilage umgebung.py\nX = 1\n```\n';
    expect(parseLektion(mitProbe('*** Test Cases ***\nT\n    {wahl}', beilage), 't').schritte[0].beilagen.map((b) => b.name)).toEqual(['umgebung.py']);
    expect(() => parseLektion(quelle(`${frage}\n${beilage}`), 't')).toThrow('probe');
  });

  it('liest Antworten, Erklärungen und Selbstcheck', () => {
    const l = parseLektion(quelle(`${frage}\n\n${lokal}\n`), 't');
    const [f, u] = l.schritte;
    expect(f.wahlen).toEqual([
      { text: 'Der Test ist grün.', richtig: true, erklaerung: '' },
      { text: 'Der Test ist rot.', richtig: false, erklaerung: '`Log` scheitert nicht.' },
    ]);
    expect(f.text).toContain('*** Test Cases ***');
    expect(f.erklaerung).toContain('schreibt nur ins Log');
    expect(u.selbstcheck).toEqual(['Die Konsole zeigt `1 test, 1 passed`', '`log.html` liegt im Ordner']);
    expect(u.tipps).toEqual(['Ist die venv aktiv?']);
  });

  it('lehnt Fragen ohne genau eine richtige Antwort und Übungen ohne Selbstcheck ab', () => {
    expect(() => parseLektion(quelle(frage.replace('wahl-richtig\nDer Test ist grün.', 'wahl\nDer Test ist grün.\n---\nnein')), 't')).toThrow(
      /genau eine "wahl-richtig"/,
    );
    expect(() => parseLektion(quelle(frage.replace(/```text wahl\n[\s\S]*?\n```/, '')), 't')).toThrow(/mindestens zwei Antworten/);
    expect(() => parseLektion(quelle(frage.replace('---\n`Log` scheitert nicht.\n', '')), 't')).toThrow(/Warum sie nicht stimmt/);
    expect(() => parseLektion(quelle(lokal.replace(/```markdown selbstcheck[\s\S]*?```/, '')), 't')).toThrow(/selbstcheck/);
  });

  it('eine offene Übung auf dem eigenen Rechner sperrt nichts, abgeschlossen ist die Lektion erst mit ihr', () => {
    const l = parseLektion(quelle(`${lokal}\n\n${frage}\n`), 't');
    const a = ablauf(l.schritte, undefined);
    expect(a.gesperrt(1)).toBe(false);
    const nurFrage = ablauf(l.schritte, { schritte: { 'was-passiert': { erledigt: true, versuche: 1 } }, aktiv: ABSCHLUSS });
    expect(nurFrage.zeigeAbschluss).toBe(false);
  });

  it('eine daneben gegangene Frage zählt wie eine falsche Vorhersage', () => {
    const l = parseLektion(quelle(`${frage}\n`), 't');
    const stand: LektionStand = { schritte: { 'was-passiert': { erledigt: true, versuche: 1, vorhersageRichtig: false } } };
    expect(istHolprig(l.schritte, stand)).toBe(true);
  });

  it('Robot-Code in der Werkbank: sprache=robot nur bei Aufgaben, Standard ist Python', () => {
    const datei = join(__dirname, '../../lessons/stufe-2/b01-erste-tests/l01-der-erste-test.md');
    const text = readFileSync(datei, 'utf8');
    const l = parseLektion(text, datei);
    expect(l.schritte.find((s) => s.slug === 'erster-test-im-browser')?.sprache).toBe('robot');
    // Ohne Attribut ist ein Schritt Python; Fragen und Erklärungen tragen keins.
    expect(l.schritte.filter((s) => s.typ === 'frage' || s.typ === 'info').every((s) => s.sprache === 'python')).toBe(true);
    const kopfzeile = '{id=erster-test-im-browser typ=schreiben sprache=robot}';
    expect(text).toContain(kopfzeile);
    expect(() => parseLektion(text.replace(kopfzeile, kopfzeile.replace('robot}', 'java}')), datei)).toThrow(/unbekannte sprache "java"/);
    expect(() => parseLektion(quelle(frage.replace('typ=frage}', 'typ=frage sprache=robot}')), 't')).toThrow(/sprache=robot geht nur mit/);
  });

  it('Robot-Vorhersage und Robot-Karten: die Sprache steht am Schritt oder am Code-Block', () => {
    const vorhersage = [
      '## Was zeigt die Konsole? {id=konsole typ=vorhersage sprache=robot}',
      '',
      '```robot code',
      '*** Test Cases ***',
      'T',
      '    Log To Console    hallo',
      '```',
      '',
      '## Wiederholung {typ=karten}',
      '',
      '```robot karte',
      '*** Test Cases ***',
      'K',
      '    Log To Console    eins',
      '```',
      '',
      '```python karte',
      'print(1)',
      '```',
    ].join('\n');
    const l = parseLektion(quelle(`${vorhersage}\n`), 't');
    expect(l.schritte[0].sprache).toBe('robot');
    expect(l.karten.map((k) => k.sprache)).toEqual(['robot', 'python']);
    // Ohne Niveau-Varianten keine Niveau-Wahl, mit ihnen schon, auch in Stufe 2.
    expect(mitNiveau(l)).toBe(false);
    const zusatz = vorhersage.split('\n## Wiederholung')[0].replace('id=konsole typ=vorhersage sprache=robot', 'id=nur-sicher typ=vorhersage sprache=robot niveau=sicher');
    const mitVariante = parseLektion(quelle(`${vorhersage}\n\n${zusatz}\n`), 't');
    expect(mitNiveau(mitVariante)).toBe(true);
  });

  it('Stufe 2 im Browser hat Niveau-Wahl, Stufe 3 nicht; Stufe 2 folgt auf Stufe 1 im Lernweg', () => {
    const s2 = alleLektionen.filter((l) => l.stufe === 2);
    expect(s2.length).toBeGreaterThan(0);
    expect(s2.filter((l) => l.block === 1).every((l) => mitNiveau(l))).toBe(true);
    expect(alleLektionen.filter((l) => l.stufe === 3).every((l) => !mitNiveau(l))).toBe(true);
    // Lernreihenfolge nach Etappen: „Erste Tests“ folgt direkt auf „Datenstrukturen“ (Stufe 1 Block 2).
    const letzteBlock2 = alleLektionen.filter((l) => l.stufe === 1 && l.block === 2).at(-1)!;
    expect(alleLektionen.indexOf(s2[0])).toBe(alleLektionen.indexOf(letzteBlock2) + 1);
    expect(alleLektionen.indexOf(alleLektionen.find((l) => l.id === 's1-b03-l01')!)).toBe(alleLektionen.indexOf(s2.filter((l) => l.block === 1).at(-1)!) + 1);
  });
});

describe('Einstufung blockweise: Teil 1, danach Block-Checks', () => {
  /** Ergebnis pro Konzept für alle regulären Lektionen eines Blocks, wahlweise pro Lektion. */
  const blockErgebnis = (block: number, niveau: (i: number) => 'sicher' | 'basis' | 'einstieg') =>
    Object.fromEntries(
      alleLektionen
        .filter((l) => l.stufe === 1 && l.block === block && !l.projekt)
        .flatMap((l, i) => l.fuehrtEin.map((k) => [k, niveau(i)])),
    );

  it('jeder Block von Stufe 1 hat Aufgaben für einen Block-Check, je zwei pro reguläre Lektion', () => {
    for (let block = 3; block <= 7; block++) {
      const regulaer = alleLektionen.filter((l) => l.stufe === 1 && l.block === block && !l.projekt);
      expect(einstufungsAufgaben(alleLektionen, [block]).length, `Block ${block}`).toBe(regulaer.length * 2);
    }
  });

  it('jeder Abschnitt bleibt bei höchstens 30 Minuten', () => {
    expect(geschaetzteMinuten(einstufungsAufgaben(alleLektionen))).toBeLessThanOrEqual(30);
    for (let block = 3; block <= 7; block++) expect(geschaetzteMinuten(einstufungsAufgaben(alleLektionen, [block]))).toBeLessThanOrEqual(30);
  });

  it('ein Block gilt als geprüft, wenn jede reguläre Lektion ein Ergebnis hat, und sitzt ab der Hälfte bekannter Lektionen', () => {
    expect(blockGeprueft(3, alleLektionen, {})).toBe(false);
    expect(blockGeprueft(3, alleLektionen, blockErgebnis(3, () => 'einstieg'))).toBe(true);
    expect(blockSitzt(3, alleLektionen, blockErgebnis(3, () => 'einstieg'))).toBe(false);
    // Block 3 hat fünf reguläre Lektionen: drei bekannt sitzt, zwei nicht.
    expect(blockSitzt(3, alleLektionen, blockErgebnis(3, (i) => (i < 3 ? 'basis' : 'einstieg')))).toBe(true);
    expect(blockSitzt(3, alleLektionen, blockErgebnis(3, (i) => (i < 2 ? 'sicher' : 'einstieg')))).toBe(false);
  });

  it('weiterprüfen nur, wenn der letzte Block sitzt; der nächste Block folgt der Lernreihenfolge über die Stufen', () => {
    // Nach Teil 1 kommt „Erste Tests“ (Robot Framework), danach „Ablaufsteuerung“ (Python).
    expect(naechsterBlockCheck(2, alleLektionen)).toEqual({ stufe: 2, block: 1 });
    expect(naechsterBlockCheck(1, alleLektionen, 2)).toEqual({ stufe: 1, block: 3 });
    expect(naechsterBlockCheck(7, alleLektionen)).toEqual({ stufe: 2, block: 5 });
    expect(naechsterBlockCheck(5, alleLektionen, 2)).toBeNull();
    expect(weiterpruefenNach([1, 2], alleLektionen, blockErgebnis(2, () => 'einstieg'))).toBeNull();
    expect(weiterpruefenNach([1, 2], alleLektionen, blockErgebnis(2, () => 'basis'))).toEqual({ stufe: 2, block: 1 });
    expect(weiterpruefenNach([6], alleLektionen, blockErgebnis(6, () => 'sicher'))).toEqual({ stufe: 1, block: 7 });
  });

  it('Block-Check im Lernpfad: nicht für Teil 1, nicht nach dem Prüfen, nicht wenn der Block schon angefangen ist', () => {
    const f = leererFortschritt();
    expect(blockCheckAnbieten(2, alleLektionen, f)).toBe(false);
    expect(blockCheckAnbieten(3, alleLektionen, f)).toBe(true);
    expect(blockCheckAnbieten(3, alleLektionen, { ...f, einstufung: blockErgebnis(3, () => 'einstieg') })).toBe(false);
    const angefangen: Fortschritt = { ...f, lektionen: { 's1-b03-l01': { version: 1, schritte: {} } as LektionStand } };
    expect(blockCheckAnbieten(3, alleLektionen, angefangen)).toBe(false);
  });

  it('im Block-Check endet nach zwei Themen ohne Treffer das Prüfen, in Teil 1 erst nach drei', () => {
    const aufgaben = einstufungsAufgaben(alleLektionen, [4]);
    const offen = Object.fromEntries(aufgaben.map((a) => [a.schluessel, 'offen' as Antwort]));
    expect(THEMEN_OHNE_TREFFER_BLOCK).toBe(2);
    expect(abbruchAnbieten(aufgaben, offen, 2, THEMEN_OHNE_TREFFER_BLOCK)).toBe(false);
    expect(abbruchAnbieten(aufgaben, offen, 4, THEMEN_OHNE_TREFFER_BLOCK)).toBe(true);
    expect(abbruchAnbieten(aufgaben, offen, 4)).toBe(false);
    expect(abbruchAnbieten(aufgaben, { ...offen, [aufgaben[1].schluessel]: 'richtig' }, 4, THEMEN_OHNE_TREFFER_BLOCK)).toBe(false);
  });

  it('nennt, was ein Abschnitt spart: überspringbare Lektionen samt Mini-Projekt und ihre Dauer', () => {
    const block6 = alleLektionen.filter((l) => l.stufe === 1 && l.block === 6);
    const alle = ersparnis([6], alleLektionen, blockErgebnis(6, () => 'sicher'));
    expect(alle).toEqual({ lektionen: block6.length, minuten: block6.reduce((m, l) => m + l.dauerMin, 0) });
    expect(ersparnis([6], alleLektionen, blockErgebnis(6, () => 'basis'))).toEqual({ lektionen: 0, minuten: 0 });
    expect(dauerText(45)).toBe('etwa 45 Minuten');
    expect(dauerText(60)).toBe('etwa 1 Stunde');
    expect(dauerText(138)).toBe('etwa 2 Stunden 20 Minuten');
  });
});

describe('Einstufung blockweise in Stufe 2: jeder Block ist ein Block-Check', () => {
  const blockErgebnis = (block: number, niveau: (i: number) => 'sicher' | 'basis' | 'einstieg') =>
    Object.fromEntries(
      alleLektionen
        .filter((l) => l.stufe === 2 && l.block === block && !l.projekt)
        .flatMap((l, i) => l.fuehrtEin.map((k) => [k, niveau(i)])),
    );

  it('jeder Block von Stufe 2 hat Aufgaben, 1 bis 2 pro reguläre Lektion, und bleibt unter 30 Minuten', () => {
    for (let block = 1; block <= 6; block++) {
      const regulaer = alleLektionen.filter((l) => l.stufe === 2 && l.block === block && !l.projekt);
      const aufgaben = einstufungsAufgaben(alleLektionen, [block], 2);
      expect(aufgaben.length, `Stufe 2, Block ${block}`).toBeGreaterThanOrEqual(regulaer.length);
      expect(aufgaben.length).toBeLessThanOrEqual(regulaer.length * 2);
      expect(aufgaben.every((a) => a.lektion.stufe === 2 && a.lektion.block === block)).toBe(true);
      expect(geschaetzteMinuten(aufgaben), `Stufe 2, Block ${block}`).toBeLessThanOrEqual(30);
    }
  });

  it('Stufe 1 und Stufe 2 mischen sich nicht: gleiche Blocknummer, andere Aufgaben und eigenes Ergebnis', () => {
    const s1 = einstufungsAufgaben(alleLektionen, [3]);
    const s2 = einstufungsAufgaben(alleLektionen, [3], 2);
    expect(s1.some((a) => a.lektion.stufe !== 1)).toBe(false);
    expect(s2.some((a) => s1.includes(a))).toBe(false);
    expect(blockGeprueft(3, alleLektionen, blockErgebnis(3, () => 'einstieg'), 2)).toBe(true);
    expect(blockGeprueft(3, alleLektionen, blockErgebnis(3, () => 'einstieg'))).toBe(false);
  });

  it('Block 1 und 2 sind in Stufe 2 eigene Block-Checks; nach Block 6 ist Schluss', () => {
    const f = leererFortschritt();
    expect(blockCheckAnbieten(1, alleLektionen, f, 2)).toBe(true);
    expect(blockCheckAnbieten(2, alleLektionen, f, 2)).toBe(true);
    expect(blockCheckAnbieten(1, alleLektionen, f)).toBe(false);
    const angefangen: Fortschritt = { ...f, lektionen: { 's2-b01-l01': { version: 2, schritte: {} } as LektionStand } };
    expect(blockCheckAnbieten(1, alleLektionen, angefangen, 2)).toBe(false);
    expect(naechsterBlockCheck(1, alleLektionen, 2)).toEqual({ stufe: 1, block: 3 });
    expect(naechsterBlockCheck(6, alleLektionen, 2)).toEqual({ stufe: 1, block: 5 });
    expect(weiterpruefenNach([2], alleLektionen, blockErgebnis(2, () => 'basis'), 2)).toEqual({ stufe: 2, block: 3 });
    expect(weiterpruefenNach([2], alleLektionen, blockErgebnis(2, () => 'einstieg'), 2)).toBeNull();
  });

  it('empfohlener Start nach einem Block-Check in Stufe 2: erst ab dem geprüften Block', () => {
    const ergebnis = blockErgebnis(1, () => 'einstieg');
    expect(empfohlenerStart(alleLektionen, ergebnis)?.stufe).toBe(1);
    expect(empfohlenerStart(alleLektionen, ergebnis, { stufe: 2, block: 1 })?.id).toBe('s2-b01-l01');
    const block1Sicher = blockErgebnis(1, () => 'sicher');
    // Nach „Erste Tests“ geht es in der Lernreihenfolge mit „Ablaufsteuerung“ weiter.
    expect(empfohlenerStart(alleLektionen, block1Sicher, { stufe: 2, block: 1 })?.id).toBe('s1-b03-l01');
  });

  it('Ersparnis und Name des Blocks', () => {
    const block4 = alleLektionen.filter((l) => l.stufe === 2 && l.block === 4);
    expect(ersparnis([4], alleLektionen, blockErgebnis(4, () => 'sicher'), 2)).toEqual({
      lektionen: block4.length,
      minuten: block4.reduce((m, l) => m + l.dauerMin, 0),
    });
    expect(ersparnis([4], alleLektionen, blockErgebnis(4, () => 'sicher'))).toEqual({ lektionen: 0, minuten: 0 });
    expect(blockName(3)).toBe('„Ablaufsteuerung“');
    expect(blockName(3, 2)).toBe('„Eigene Keywords und Struktur“');
  });
});

describe('Lernpfad: Gesamtfortschritt und Wiederholung empfohlen (F53, O8)', () => {
  const fertig = (id: string, extra: Partial<LektionStand> = {}): [string, LektionStand] => [
    id,
    { schritte: {}, version: 1, abgeschlossenAm: '2026-12-20T10:00:00Z', ...extra } as LektionStand,
  ];

  it('zählt abgeschlossene Lektionen ohne Einführung, dazu pro Etappe; Stufe 2 Block 1 gehört zu Etappe 1', () => {
    const f: Fortschritt = { ...leererFortschritt(), lektionen: Object.fromEntries([fertig('e-l01'), fertig('s1-b01-l01'), fertig('s2-b01-l01'), fertig('s1-b04-l01')]) };
    const stand = lernpfadStand(f, alleLektionen);
    const kurs = alleLektionen.filter((l) => !l.einfuehrung);
    expect(stand.gesamt).toBe(kurs.length);
    expect(stand.fertig).toBe(3);
    expect(stand.proEtappe.map((s) => [s.etappe.nummer, s.fertig])).toEqual([[1, 2], [2, 1], [3, 0], [4, 0]]);
    expect(stand.proEtappe.reduce((n, s) => n + s.gesamt, 0)).toBe(kurs.length);
    expect(stand.proEtappe[0]).toMatchObject({ gesamt: 16, erreicht: false, perEinstufung: 0 });
    expect(stand.ueberspringbar).toBe(0);
  });

  it('Etappe erreicht: jede Lektion abgeschlossen oder laut Einstufung überspringbar, getrennt gezählt', () => {
    const etappe1 = alleLektionen.filter((l) => !l.einfuehrung && etappeVon(l)?.nummer === 1);
    const python = etappe1.filter((l) => l.stufe === 1);
    const sicher = Object.fromEntries(python.flatMap((l) => l.fuehrtEin).map((k) => [k, 'sicher' as const]));
    const robot = etappe1.filter((l) => l.stufe === 2);
    const f: Fortschritt = { ...leererFortschritt(), einstufung: sicher, lektionen: Object.fromEntries(robot.map((l) => fertig(l.id))) };
    expect(etappenStand(1, f, alleLektionen)).toMatchObject({ gesamt: etappe1.length, fertig: robot.length, perEinstufung: python.length, erreicht: true });
    expect(etappenStand(1, { ...f, einstufung: {} }, alleLektionen).erreicht).toBe(false);
  });

  it('Block-Meilenstein nur nach der letzten Lektion eines geschafften Blocks; mit der Etappe die nächste als Vertiefung', () => {
    const block = alleLektionen.filter((l) => l.stufe === 2 && l.block === 1);
    const letzte = block.at(-1)!;
    const teils: Fortschritt = { ...leererFortschritt(), lektionen: Object.fromEntries([fertig(letzte.id)]) };
    expect(meilensteinNach(letzte, teils, alleLektionen)).toBeNull();
    const ganz: Fortschritt = { ...leererFortschritt(), lektionen: Object.fromEntries(block.map((l) => fertig(l.id))) };
    expect(meilensteinNach(block[0], ganz, alleLektionen)).toBeNull();
    const m = meilensteinNach(letzte, ganz, alleLektionen)!;
    expect(m.block.titel).toBe('Erste Tests');
    expect(m.block.kannst.length).toBeGreaterThanOrEqual(2);
    expect(m.naechsteEtappe).toBeUndefined();
    expect(m.etappeGeschafft).toBe(false);
    // Bilanz (U10): alle Lektionen des Blocks selbst abgeschlossen.
    expect(m.bilanz.lektionen).toBe(block.length);
    // Sind auch die Python-Blöcke der Etappe geschafft, ist Etappe 1 erreicht: Angebot der Vertiefung.
    const etappe1 = alleLektionen.filter((l) => !l.einfuehrung && etappeVon(l)?.nummer === 1);
    const alle: Fortschritt = { ...leererFortschritt(), lektionen: Object.fromEntries(etappe1.map((l) => fertig(l.id))) };
    expect(meilensteinNach(letzte, alle, alleLektionen)).toMatchObject({ etappe: { erreicht: true }, etappeGeschafft: true, naechsteEtappe: { nummer: 2 } });
    // Ein früherer Block derselben Etappe bleibt „Block geschafft“, auch wenn die Etappe schon erreicht ist.
    const block2 = alleLektionen.filter((l) => l.stufe === 1 && l.block === 2).at(-1)!;
    expect(meilensteinNach(block2, alle, alleLektionen)).toMatchObject({ etappeGeschafft: false });
    expect(meilensteinNach(block2, alle, alleLektionen)?.naechsteEtappe).toBeUndefined();
  });

  it('empfiehlt eine Wiederholung bei fälligen Karten oder Musterlösung, nur für abgeschlossene Lektionen', () => {
    const l = alleLektionen.find((x) => x.id === 's1-b01-l02')!;
    const ohne: Fortschritt = { ...leererFortschritt(), lektionen: Object.fromEntries([fertig(l.id)]) };
    expect(wiederholungEmpfohlen(l, ohne, new Set())).toBe(false);
    expect(wiederholungEmpfohlen(l, ohne, new Set([l.id]))).toBe(true);
    const mitLoesung: Fortschritt = { ...leererFortschritt(), lektionen: Object.fromEntries([fertig(l.id, { schritte: { a: { erledigt: true, versuche: 2, mitLoesung: true } } })]) };
    expect(wiederholungEmpfohlen(l, mitLoesung, new Set())).toBe(true);
    const offen: Fortschritt = { ...leererFortschritt(), lektionen: { [l.id]: { schritte: { a: { erledigt: true, versuche: 2, mitLoesung: true } }, version: 1 } as LektionStand } };
    expect(wiederholungEmpfohlen(l, offen, new Set([l.id]))).toBe(false);
  });
});

describe('Pflichtweg und Zeitangaben (Gutachten G-001, G-002)', () => {
  const quellen = (ordner: string): string[] =>
    readdirSync(ordner, { withFileTypes: true }).flatMap((e) =>
      e.isDirectory() ? quellen(join(ordner, e.name)) : /\.tsx?$/.test(e.name) ? [join(ordner, e.name)] : [],
    );

  it('Etappe 1 und 2 sind Pflicht, 3 und 4 Vertiefung', () => {
    expect(lehrplan.etappen.map((e) => [e.nummer, e.art])).toEqual([
      [1, 'Pflicht'],
      [2, 'Pflicht'],
      [3, 'Vertiefung'],
      [4, 'Vertiefung'],
    ]);
  });

  it('Umfang in Stunden aus dauer_min, Rhythmus nur als Beispiel', () => {
    for (const e of lehrplan.etappen) {
      const u = etappenUmfang(e.nummer, alleLektionen);
      expect(u.stunden, `Etappe ${e.nummer}`).toBe(Math.max(1, Math.round(u.minuten / 60)));
    }
    expect(rhythmusText(8)).toBe('mit 1 Stunde pro Woche etwa 2 Monate');
    expect(rhythmusText(3)).toBe('mit 1 Stunde pro Woche etwa 3 Wochen');
  });

  it('kein Quelltext nennt feste Wochen, „Für alle“, „gesperrt“ oder „Allgemeines Niveau“', () => {
    const VERBOTEN = /\d+\s*Wochen|'Für alle'|', gesperrt'|Allgemeines Niveau|so tief, wie du willst/;
    const funde = quellen(join(__dirname, '../../src')).flatMap((pfad) =>
      readFileSync(pfad, 'utf8')
        .split('\n')
        .map((zeile, i) => ({ zeile, i }))
        .filter(({ zeile }) => VERBOTEN.test(zeile) && !/^(\/|\*)/.test(zeile.trim()))
        .map(({ i, zeile }) => `${pfad.split('/src/')[1]}:${i + 1}: ${zeile.trim()}`),
    );
    expect(funde).toEqual([]);
  });
});

describe('Lernreihenfolge nur aus dem Lehrplan (F150)', () => {
  // Die Reihenfolge steht allein im Array von lessons/lehrplan.json. Wer nach Stufe oder Block sortiert oder vergleicht,
  // bricht die Etappen still: Stufe 2 Block 1 gehört zu Etappe 1, Stufe 1 Block 5 erst zu Etappe 3.
  const quellen = (ordner: string): string[] =>
    readdirSync(ordner, { withFileTypes: true }).flatMap((e) =>
      e.isDirectory() ? quellen(join(ordner, e.name)) : /\.tsx?$/.test(e.name) ? [join(ordner, e.name)] : [],
    );
  const VERGLEICH = /\b\w+\.(stufe|block)\s*(-|<=?|>=?)\s*\w+\.(stufe|block)\b/;

  it('kein Quelltext vergleicht Lektionen nach Stufe oder Block', () => {
    const funde = quellen(join(__dirname, '../../src')).flatMap((pfad) =>
      readFileSync(pfad, 'utf8')
        .split('\n')
        .map((zeile, i) => ({ zeile, i }))
        .filter(({ zeile }) => VERGLEICH.test(zeile) && !zeile.trim().startsWith('//'))
        .map(({ i, zeile }) => `${pfad.split('/src/')[1]}:${i + 1}: ${zeile.trim()}`),
    );
    expect(funde, 'Reihenfolge über kursRang() aus dem Lehrplan bestimmen').toEqual([]);
  });

  it('die App führt die Lektionen in der Reihenfolge des Lehrplans', () => {
    const plan = JSON.parse(readFileSync(join(__dirname, '../../lessons/lehrplan.json'), 'utf8')) as {
      einfuehrung: { lektionen: { id: string }[] };
      bloecke: { lektionen: { id: string }[] }[];
    };
    const erwartet = [...plan.einfuehrung.lektionen, ...plan.bloecke.flatMap((b) => b.lektionen)].map((l) => l.id);
    expect([...erwartet].sort((a, b) => kursRang(a) - kursRang(b))).toEqual(erwartet);
  });
});
