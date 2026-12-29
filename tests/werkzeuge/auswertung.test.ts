// Auswertungsskript für den Pilot (scripts/auswertung.py), ausgeführt in Pyodide wie die Kursprüfungen.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { loadPyodide, type PyodideInterface } from 'pyodide';
import { beforeAll, describe, expect, it } from 'vitest';

// Feste Zeitzone für die Uhrzeiten im Bericht; Pyodide rechnet wie der Browser in Ortszeit um.
process.env.TZ = 'Europe/Berlin';

const WURZEL = join(__dirname, '../..');
const lehrplan = JSON.parse(readFileSync(join(WURZEL, 'lessons/lehrplan.json'), 'utf8')) as {
  einstufung_teil_1: string[];
  etappen: { bloecke: { id: string; lektionen: { fuehrt_ein: string[] }[] }[] }[];
};

let py: PyodideInterface;

beforeAll(async () => {
  py = await loadPyodide();
  py.FS.writeFile('/auswertung.py', readFileSync(join(WURZEL, 'scripts/auswertung.py'), 'utf8'));
  py.FS.writeFile('/lehrplan.json', readFileSync(join(WURZEL, 'lessons/lehrplan.json'), 'utf8'));
  py.runPython('import sys; sys.path.insert(0, "/")');
});

/** Exportdateien in einen Ordner legen und das Skript wie auf der Kommandozeile aufrufen. */
function aufruf(dateien: Record<string, unknown>, ...optionen: string[]) {
  py.runPython('import shutil, os; shutil.rmtree("/pilot", ignore_errors=True); os.mkdir("/pilot")');
  for (const [name, inhalt] of Object.entries(dateien)) {
    py.FS.writeFile(`/pilot/${name}`, typeof inhalt === 'string' ? inhalt : JSON.stringify(inhalt));
  }
  py.globals.set('optionen', py.toPy(['/pilot', '--lehrplan', '/lehrplan.json', ...optionen]));
  const [code, aus, fehler] = py
    .runPython(
      `
import io, contextlib, auswertung
aus, fehler = io.StringIO(), io.StringIO()
with contextlib.redirect_stdout(aus), contextlib.redirect_stderr(fehler):
    code = auswertung.main(list(optionen))
[code, aus.getvalue(), fehler.getvalue()]
`,
    )
    .toJs() as [number, string, string];
  return { code, aus, fehler };
}

const alleKonzepteBis2 = lehrplan.etappen
  .flatMap((e) => e.bloecke)
  .filter((b) => lehrplan.einstufung_teil_1.includes(b.id))
  .flatMap((b) => b.lektionen.flatMap((l) => l.fuehrt_ein));
const lauf = (aktivSek: number, ende: string, antworten: string[]) => ({
  begonnenAm: '2027-01-11T09:00:00.000Z',
  aktivSek,
  ende,
  aufgaben: Object.fromEntries(antworten.map((a, i) => [`ausgabe-und-kommentare#einstufung-${i}`, { antwort: a, sek: 60 }])),
});

const anna = {
  version: 3,
  startweg: 'einstufung',
  niveau: 'sicher',
  eingestuftAm: '2027-01-11T09:40:00.000Z',
  einstufung: Object.fromEntries(alleKonzepteBis2.map((k) => [k, 'sicher'])),
  einstufungsLaeufe: [lauf(1920, 'uebernommen', [...Array(16).fill('richtig'), 'falsch', 'offen'])],
  lektionen: {
    'mini-projekt-testdaten-pro-umgebung': {
      schritte: {
        'was-gibt-das-skript-aus': { erledigt: true, versuche: 1, aktivSek: 240 },
        'fehler-finden-abbruch-login': { erledigt: true, versuche: 5, aktivSek: 900 },
      },
    },
  },
  protokoll: [
    {
      zeit: '2027-01-11T10:02:00.000Z',
      art: 'fehlversuch',
      lektion: 'mini-projekt-testdaten-pro-umgebung',
      schritt: 'fehler-finden-abbruch-login',
      status: 'nicht_bestanden',
      meldung: 'Das Skript läuft, aber nutzbar ist weiter ein Set.\nmehr Text',
      code: 'login = sorted(nutzbar)[0]',
    },
  ],
  umgebung: { version: 'abc1234', browser: 'Firefox', fenster: '1440x900' },
};

const ben = {
  version: 3,
  startweg: 'lektion-1',
  lektionen: {
    'ausgabe-und-kommentare': {
      abgeschlossenAm: '2027-01-12T10:00:00.000Z',
      schritte: {
        a: { erledigt: true, versuche: 1, aktivSek: 1500 },
        b: { erledigt: true, versuche: 2, aktivSek: 900, mitLoesung: true },
      },
    },
  },
  protokoll: [
    { zeit: '2027-01-12T09:30:00.000Z', art: 'app', meldung: 'TypeError: x is undefined' },
    {
      zeit: '2027-01-12T09:40:00.000Z',
      art: 'fehlversuch',
      lektion: 'mini-projekt-testdaten-pro-umgebung',
      schritt: 'fehler-finden-abbruch-login',
      status: 'fehler',
      meldung: 'Syntaxfehler in Zeile 3.',
      code: 'login = sorted(nutzbar[0]',
    },
  ],
  umgebung: {
    version: 'abc1234',
    browser: 'Mozilla/5.0 (iPhone; CPU iPhone OS 19_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/19.1 Mobile/15E148 Safari/604.1',
    fenster: '390x844',
  },
};

describe('Auswertungsskript', () => {
  it('fasst Startwege, Einstufung und Zeit pro Lektion gegen die Ziele des Plans zusammen', () => {
    const { code, aus } = aufruf({ 'anna.json': anna, 'ben.json': ben });
    expect(code).toBe(0);
    expect(aus).toContain('# Pilot-Auswertung (2 Personen)');
    expect(aus).toContain('- Startweg: Einstufung: 1, direkt mit Lektion 1: 1');
    expect(aus).toContain('- Einstufung: Median 32 Min, längste 32 Min (Ziel um 30, bis 40 in Ordnung): im Rahmen');
    // Dauer nur aus abgeschlossenen Lektionen; das Mini-Projekt ist bei Anna nur angefangen.
    expect(aus).toContain('| Ausgabe und Kommentare | 25 Min | 1 | 40 Min | 40 Min | 0 | zu lang |');
    expect(aus).toContain('| Mini-Projekt: Testdaten pro Umgebung | 30 Min | 0 | – | – | 1 |  |');
  });

  it('führt die Einführung als eigenen Startweg und ihre Lektionen vor Stufe 1', () => {
    const cleo = {
      version: 3,
      startweg: 'einfuehrung',
      lektionen: {
        'was-ist-ein-programm': {
          abgeschlossenAm: '2027-01-13T09:20:00.000Z',
          schritte: { programm: { erledigt: true, versuche: 1, aktivSek: 300 }, 'erste-luecke': { erledigt: true, versuche: 2, aktivSek: 540 } },
        },
      },
      protokoll: [],
      umgebung: { version: 'abc1234', browser: 'Firefox', fenster: '1440x900' },
    };
    const { code, aus } = aufruf({ 'cleo.json': cleo });
    expect(code).toBe(0);
    expect(aus).toContain('- Startweg: Einführung: 1');
    expect(aus).toContain('| Einführung: Was ist ein Programm? | 15 Min | 1 | 14 Min | 14 Min | 0 |  |');
    // Die Einführung ist nie überspringbar, auch nicht bei voller Einstufung.
    const { aus: mitEinstufung } = aufruf({ 'cleo.json': { ...cleo, einstufung: Object.fromEntries(alleKonzepteBis2.map((k) => [k, 'sicher'])) } });
    expect(mitEinstufung).not.toMatch(/[Üü]berspringbar[^\n]*Einführung/);
  });

  it('listet Hänger, Fehlversuche und App-Fehler, gesamt und pro Person', () => {
    const { aus } = aufruf({ 'anna.json': anna, 'ben.json': ben });
    expect(aus).toContain('- Mini-Projekt: Testdaten pro Umgebung / `fehler-finden-abbruch-login`: 1 Person');
    expect(aus).toContain('- Ausgabe und Kommentare / `a`: 1 Person');
    // Fehlversuche nach Schritt gezählt, Meldungen darunter
    expect(aus).toContain(
      '- 2x Mini-Projekt: Testdaten pro Umgebung / `fehler-finden-abbruch-login`, 2 Personen\n' +
        '  - 1x Das Skript läuft, aber nutzbar ist weiter ein Set.\n' +
        '  - 1x Syntaxfehler in Zeile 3.',
    );
    expect(aus).toContain('- 1x TypeError: x is undefined');
    expect(aus).toContain('`fehler-finden-abbruch-login`: 15 Min, 5 Versuche');
    expect(aus).toContain('`b`: 15 Min, mit Musterlösung');
    expect(aus).toContain('- Einstufung 1: übernommen, 32 Min, 18 Aufgaben (16 richtig, 1 falsch, 1 offen)');
    // Code nur auf Wunsch
    expect(aus).not.toContain('login = sorted(nutzbar)[0]');
    expect(aufruf({ 'anna.json': anna }, '--code').aus).toContain('  login = sorted(nutzbar)[0]');
  });

  it('lässt nur angesehene Lektionen aus der Dauer heraus und nennt sie getrennt', () => {
    const kurz = {
      ...ben,
      lektionen: {
        ...ben.lektionen,
        'variablen-und-zahlen': { schritte: { a: { erledigt: false, versuche: 0, aktivSek: 20 } } },
        'datentypen': { schritte: { a: { erledigt: false, versuche: 3, aktivSek: 300 } } },
      },
    };
    const { aus } = aufruf({ 'ben.json': kurz });
    expect(aus).toContain('Nur angesehen (kein Schritt erledigt, unter 1 Min), zählt nicht mit: Variablen und Zahlen (1)');
    expect(aus).not.toContain('| Variablen und Zahlen |');
    // 5 Minuten an einem Schritt ohne Erfolg sind angefangen, nicht nur angesehen
    expect(aus).toMatch(/\| [^|]+ \| 0 \| – \| – \| 1 \|  \|/);
    expect(aus).toContain('| 5 Min | 0 | angefangen |');
    expect(aus).toContain('Nur angesehen: Variablen und Zahlen');
  });

  it('zeigt Uhrzeiten in Ortszeit und den Browser kurz', () => {
    const { aus } = aufruf({ 'anna.json': anna, 'ben.json': ben });
    expect(aus).toMatch(/^# Pilot-Auswertung \(2 Personen\)\n\nUhrzeiten in Ortszeit \(UTC[+-]\d\d:\d\d\)\.\n/);
    // 10:02 UTC = 11:02 in Berlin (Winterzeit)
    expect(aus).toContain('- 2027-01-11 11:02 Mini-Projekt: Testdaten pro Umgebung / `fehler-finden-abbruch-login`');
    expect(aus).toContain('- 2027-01-12 10:30 app: TypeError: x is undefined');
    expect(aus).toContain('- Umgebung: Stand abc1234, Fenster 390x844, Safari 19, iOS');
    // Unbekanntes bleibt, wie es ist
    expect(aus).toContain('- Umgebung: Stand abc1234, Fenster 1440x900, Firefox');
  });

  it('kürzt den Stand auf die sieben Zeichen, die Git zeigt (F1)', () => {
    const lang = { ...ben, umgebung: { ...ben.umgebung, version: '9f578de78076338fbeb6e25a97f882c5bfe38af4' } };
    const { aus } = aufruf({ 'ben.json': lang });
    expect(aus).toContain('- Umgebung: Stand 9f578de, Fenster 390x844, Safari 19, iOS');
    expect(aus).not.toContain('9f578de78076');
  });

  it('zeigt, was laut Einstufung überspringbar ist, Mini-Projekte inklusive', () => {
    const { aus } = aufruf({ 'anna.json': anna });
    const zeile = aus.split('\n').find((z) => z.startsWith('- Überspringbar laut Einstufung:'))!;
    expect(zeile).toContain('Listen');
    expect(zeile).toContain('Mini-Projekt: Konfig-Skript lesen und erweitern');
    expect(zeile).toContain('Mini-Projekt: Testdaten pro Umgebung');
    expect(zeile).not.toContain('if');
  });

  it('zeigt den Stand der Etappen pro Person, Überspringbares getrennt, und wer Etappe 1 erreicht hat', () => {
    const { aus } = aufruf({ 'anna.json': anna });
    const zeile = aus.split('\n').find((z) => z.startsWith('- Etappen:'))!;
    // Anna hat Block 1 und 2 laut Einstufung sicher: Sie zählen für Etappe 1 als überspringbar, „Erste Tests“ fehlt noch.
    expect(zeile).toMatch(/^- Etappen: 1: \d+ von 17 \(\+11 laut Einstufung\); 2: /);
    expect(zeile).not.toContain('erreicht');
    expect(aus).toContain('- Etappe 1 (Grundlagen) erreicht: 0 von 1');
    expect(aus).toContain('- Pflichtweg (Etappe 1 und 2) erreicht: 0 von 1');
  });

  it('aggregiert: nur Zahlen für alle, keine Namen und keine Abschnitte pro Person (G-017)', () => {
    const { code, aus } = aufruf({ 'anna.json': anna, 'ben.json': { ...anna, startweg: 'lektion-1' } }, '--aggregiert', '--code');
    expect(code).toBe(0);
    expect(aus).toContain('## Gesamt');
    expect(aus).toContain('- Pflichtweg (Etappe 1 und 2) erreicht: 0 von 2');
    expect(aus).not.toMatch(/^## (anna|ben)$/m);
    expect(aus).not.toContain('anna');
  });

  it('meldet eine zu lange Einstufung und überspringt unbrauchbare Dateien', () => {
    const lang = { ...anna, einstufungsLaeufe: [lauf(600, 'abgebrochen', ['offen']), lauf(2700, 'uebernommen', ['richtig'])] };
    const { code, aus, fehler } = aufruf({ 'lang.json': lang, 'kaputt.json': '{kein json', 'fremd.json': { hallo: 1 }, 'alt.json': { ...anna, version: 2 } });
    expect(code).toBe(0);
    expect(aus).toContain('Median 45 Min');
    expect(aus).toContain(': zu lang');
    expect(aus).toContain('- Einstufung über 40 Min: lang');
    expect(fehler).toContain('Übersprungen: /pilot/kaputt.json');
    expect(fehler).toContain('Übersprungen: /pilot/fremd.json (keine Exportdatei des Python-Lernpfads)');
    expect(fehler).toContain('Übersprungen: /pilot/alt.json (Export aus der Zeit vor dem neuen Lehrplan');
    expect(aufruf({ 'kaputt.json': '{' }).code).toBe(1);
  });
});

/** Wie die Auswertungsseite: JSON rein, JSON raus, ohne Dateien. */
function seite(dateien: { name: string; text: string }[], code = false) {
  py.globals.set('eingabe', JSON.stringify({ lehrplan, dateien, code }));
  return JSON.parse(py.runPython('import auswertung; auswertung.auswertung_fuer_seite(eingabe)') as string) as {
    bericht: string | null;
    uebersprungen: { name: string; grund: string }[];
  };
}

describe('Auswertungsskript auf der Auswertungsseite', () => {
  it('liefert denselben Bericht wie auf der Kommandozeile, mit den Namen von der Seite', () => {
    const { bericht, uebersprungen } = seite([
      { name: 'anna', text: JSON.stringify(anna) },
      { name: 'ben', text: JSON.stringify(ben) },
    ]);
    expect(uebersprungen).toEqual([]);
    expect(bericht).toBe(aufruf({ 'anna.json': anna, 'ben.json': ben }).aus);
    expect(seite([{ name: 'Anna M.', text: JSON.stringify(anna) }]).bericht).toContain('## Anna M.');
  });

  it('nennt unbrauchbare Dateien und liefert ohne brauchbare keinen Bericht', () => {
    const { bericht, uebersprungen } = seite([
      { name: 'kaputt', text: '{kein json' },
      { name: 'fremd', text: '{"hallo": 1}' },
    ]);
    expect(bericht).toBeNull();
    expect(uebersprungen).toEqual([
      { name: 'kaputt', grund: 'kein gültiges JSON' },
      { name: 'fremd', grund: 'keine Exportdatei des Python-Lernpfads' },
    ]);
  });

  it('vergleicht ersten und letzten Einstufungs-Durchgang pro Thema und zeigt Mini-Projekte mit der Hilfe dafür (PR F)', () => {
    const durchgang = (antworten: Record<string, string>) => ({
      begonnenAm: '2027-01-11T09:00:00.000Z',
      aktivSek: 600,
      ende: 'uebernommen',
      aufgaben: Object.fromEntries(Object.entries(antworten).map(([k, a]) => [k, { antwort: a, sek: 30 }])),
    });
    const cem = {
      version: 3,
      startweg: 'einstufung',
      einstufungsLaeufe: [
        durchgang({ 'ausgabe-und-kommentare#a': 'falsch', 'ausgabe-und-kommentare#b': 'offen', 'listen#a': 'richtig' }),
        durchgang({ 'ausgabe-und-kommentare#a': 'richtig', 'ausgabe-und-kommentare#b': 'richtig', 'listen#a': 'richtig', 'dictionaries#a': 'richtig' }),
      ],
      lektionen: {
        'mini-projekt-konfig-skript': { abgeschlossenAm: '2027-01-12T10:00:00.000Z', schritte: { a: { erledigt: true, versuche: 1, aktivSek: 600 } } },
        'mini-projekt-testdaten-pro-umgebung': { abgeschlossenAm: '2027-01-13T10:00:00.000Z', schritte: { a: { erledigt: true, versuche: 2, aktivSek: 900, tippsGezeigt: 2 } } },
      },
    };
    const { aus } = aufruf({ 'cem.json': cem });
    expect(aus).toContain('Einstufung, erster gegen letzter Durchgang');
    // Nur Aufgaben aus beiden Durchgängen; dictionaries kam erst im zweiten dazu.
    expect(aus).toMatch(/\| Ausgabe und Kommentare \| 2 \| 0 \| 2 \|/);
    expect(aus).toMatch(/\| Listen \| 1 \| 1 \| 1 \|/);
    expect(aus).not.toMatch(/\| Dictionaries[^|]*\| 1 \|/);
    expect(aus).toContain('- Mini-Projekte: Mini-Projekt: Konfig-Skript lesen und erweitern: ohne Hilfe; Mini-Projekt: Testdaten pro Umgebung: mit 2 Tipps');
    expect(aus).toContain('- Mini-Projekte abgeschlossen: 2, davon ohne Tipps und Musterlösung: 1');
  });

  it('zeigt Code von Fehlversuchen nur auf Wunsch', () => {
    const dateien = [{ name: 'anna', text: JSON.stringify(anna) }];
    expect(seite(dateien).bericht).not.toContain('login = sorted(nutzbar)[0]');
    expect(seite(dateien, true).bericht).toContain('login = sorted(nutzbar)[0]');
  });
});
