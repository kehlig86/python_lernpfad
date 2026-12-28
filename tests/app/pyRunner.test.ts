import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

// Unit-Tests für pyRunner (T11): Timeout, Neustart und Nachladen von Robot Framework ohne echten Worker.
// Der falsche Worker merkt sich, was die App schickt, und antwortet nur, wenn der Test es sagt.

vi.mock('../../src/lib/protokoll', () => ({ protokolliere: vi.fn() }));

class FalscherWorker {
  static alle: FalscherWorker[] = [];
  onmessage: ((e: { data: unknown }) => void) | null = null;
  onerror: ((e: { message: string; preventDefault: () => void }) => void) | null = null;
  gesendet: Record<string, unknown>[] = [];
  beendet = false;
  constructor() {
    FalscherWorker.alle.push(this);
  }
  postMessage(nachricht: Record<string, unknown>) {
    this.gesendet.push(nachricht);
  }
  terminate() {
    this.beendet = true;
  }
  antworte(daten: unknown) {
    this.onmessage?.({ data: daten });
  }
}

const ERGEBNIS = { status: 'bestanden', ausgabe: 'Hallo', meldung: '', traceback: '', zeile: null };

async function frischerRunner() {
  vi.resetModules();
  FalscherWorker.alle = [];
  return (await import('../../src/lib/pyRunner')).pyRunner;
}

/** Wartet, bis die App nach `bereit` ihre Nachricht geschickt hat (Microtasks). */
const ruhe = () => new Promise<void>((r) => queueMicrotask(r)).then(() => Promise.resolve());

describe('pyRunner (T11)', () => {
  beforeEach(() => {
    vi.stubGlobal('Worker', FalscherWorker);
    vi.stubGlobal('document', { baseURI: 'http://lokal/' });
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('startet erst mit vorbereiten, meldet bereit und liefert das Ergebnis mit Dauer', async () => {
    const runner = await frischerRunner();
    expect(FalscherWorker.alle).toHaveLength(0);
    expect(runner.aktuellerZustand).toBe('aus');
    const lauf = runner.ausfuehren('print("Hallo")', 'pruefe(True)');
    expect(runner.aktuellerZustand).toBe('laedt');
    const worker = FalscherWorker.alle[0];
    worker.antworte({ typ: 'bereit' });
    await ruhe();
    await ruhe();
    expect(runner.aktuellerZustand).toBe('bereit');
    const nachricht = worker.gesendet.at(-1)!;
    expect(nachricht).toMatchObject({ code: 'print("Hallo")', check: 'pruefe(True)', sprache: 'python' });
    worker.antworte({ typ: 'ergebnis', id: nachricht.id, ergebnis: ERGEBNIS });
    const e = await lauf;
    expect(e).toMatchObject(ERGEBNIS);
    expect(typeof e.dauerMs).toBe('number');
  });

  it('bricht nach 5 Sekunden ab, beendet den Worker und startet einen neuen', async () => {
    vi.useFakeTimers();
    const runner = await frischerRunner();
    const lauf = runner.ausfuehren('while True: pass');
    FalscherWorker.alle[0].antworte({ typ: 'bereit' });
    await vi.advanceTimersByTimeAsync(0);
    await vi.advanceTimersByTimeAsync(5000);
    const e = await lauf;
    expect(e.status).toBe('timeout');
    expect(e.meldung).toBe('Abgebrochen nach 5 Sekunden. Läuft eine Schleife endlos?');
    expect(FalscherWorker.alle[0].beendet).toBe(true);
    expect(FalscherWorker.alle).toHaveLength(2);
    expect(runner.aktuellerZustand).toBe('laedt');
  });

  it('gibt Robot-Läufen 20 Sekunden und lädt Robot Framework nach einem Neustart wieder', async () => {
    vi.useFakeTimers();
    const runner = await frischerRunner();
    runner.robotVorbereiten();
    expect(runner.aktuellerRobotZustand).toBe('laedt');
    FalscherWorker.alle[0].antworte({ typ: 'bereit' });
    await vi.advanceTimersByTimeAsync(0);
    expect(FalscherWorker.alle[0].gesendet).toContainEqual({ id: 0, sprache: 'robot-laden' });
    FalscherWorker.alle[0].antworte({ typ: 'robot-bereit' });
    expect(runner.aktuellerRobotZustand).toBe('bereit');

    const lauf = runner.ausfuehren('*** Test Cases ***', undefined, 'robot');
    await vi.advanceTimersByTimeAsync(5000);
    expect(FalscherWorker.alle).toHaveLength(1);
    await vi.advanceTimersByTimeAsync(15_000);
    expect((await lauf).meldung).toBe('Abgebrochen nach 20 Sekunden. Läuft eine Schleife endlos?');
    // Der neue Worker hat kein Robot Framework: Die App lädt es sofort wieder.
    expect(FalscherWorker.alle).toHaveLength(2);
    expect(runner.aktuellerRobotZustand).toBe('laedt');
    FalscherWorker.alle[1].antworte({ typ: 'bereit' });
    await vi.advanceTimersByTimeAsync(0);
    expect(FalscherWorker.alle[1].gesendet).toContainEqual({ id: 0, sprache: 'robot-laden' });
  });

  it('startet nach einem internen Fehler neu, damit der nächste Lauf wieder klappt (O6)', async () => {
    const runner = await frischerRunner();
    const lauf = runner.ausfuehren('x = 1');
    const worker = FalscherWorker.alle[0];
    worker.antworte({ typ: 'bereit' });
    await ruhe();
    await ruhe();
    const id = worker.gesendet.at(-1)!.id;
    worker.antworte({ typ: 'ergebnis', id, ergebnis: { ...ERGEBNIS, status: 'fehler', meldung: 'Interner Fehler der Lern-App: kaputt' } });
    expect((await lauf).status).toBe('fehler');
    expect(worker.beendet).toBe(true);
    expect(FalscherWorker.alle).toHaveLength(2);
  });

  it('meldet einen Ladefehler von Python und einen von Robot Framework getrennt', async () => {
    const runner = await frischerRunner();
    runner.vorbereiten();
    FalscherWorker.alle[0].antworte({ typ: 'ladefehler', meldung: 'Pyodide fehlt' });
    expect(runner.aktuellerZustand).toBe('fehler');
    expect(runner.fehlermeldung).toBe('Pyodide fehlt');

    const zweiter = await frischerRunner();
    zweiter.robotVorbereiten();
    FalscherWorker.alle[0].antworte({ typ: 'bereit' });
    FalscherWorker.alle[0].antworte({ typ: 'robot-fehler', meldung: 'Wheel fehlt' });
    expect(zweiter.aktuellerZustand).toBe('bereit');
    expect(zweiter.aktuellerRobotZustand).toBe('fehler');
    expect(zweiter.robotFehlermeldung).toBe('Wheel fehlt');
  });
});
