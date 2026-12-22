// Haupt-Thread-Seite der Python-Ausführung. Pyodide läuft im Worker (static/py-worker.mjs).
// Timeout: Worker wird beendet und neu gestartet. SharedArrayBuffer-Interrupts bräuchten
// COOP/COEP-Header, die GitLab Pages nicht setzen kann.

import { protokolliere } from './protokoll';

export type Status = 'ok' | 'fehler' | 'luecke' | 'bestanden' | 'nicht_bestanden' | 'timeout';

export interface Ergebnis {
  status: Status;
  ausgabe: string;
  meldung: string;
  traceback: string;
  zeile: number | null;
  dauerMs: number;
}

export type RunnerZustand = 'aus' | 'laedt' | 'bereit' | 'fehler';

const TIMEOUT_MS = 5000;

class PyRunner {
  private worker: Worker | null = null;
  private bereit: Promise<void> = Promise.resolve();
  private zustand: RunnerZustand = 'aus';
  private ladefehler = '';
  private hoerer = new Set<() => void>();
  private offen = new Map<number, (e: Omit<Ergebnis, 'dauerMs'>) => void>();
  private naechsteId = 1;

  /** Startet Pyodide, falls noch nicht geschehen. Die Startseite lädt kein Python. */
  vorbereiten = (): void => {
    if (!this.worker) this.starten();
  };

  get aktuellerZustand(): RunnerZustand {
    return this.zustand;
  }

  get fehlermeldung(): string {
    return this.ladefehler;
  }

  abonnieren = (hoerer: () => void): (() => void) => {
    this.hoerer.add(hoerer);
    return () => this.hoerer.delete(hoerer);
  };

  private setzeZustand(zustand: RunnerZustand) {
    this.zustand = zustand;
    this.hoerer.forEach((h) => h());
  }

  private starten() {
    this.setzeZustand('laedt');
    const worker = new Worker(new URL('py-worker.mjs', document.baseURI), { type: 'module' });
    this.worker = worker;
    this.bereit = new Promise<void>((resolve, reject) => {
      worker.onmessage = (ereignis: MessageEvent) => {
        const daten = ereignis.data;
        if (daten.typ === 'bereit') {
          this.setzeZustand('bereit');
          resolve();
        } else if (daten.typ === 'ladefehler') {
          this.ladefehler = daten.meldung;
          protokolliere({ art: 'python-laden', meldung: daten.meldung });
          this.setzeZustand('fehler');
          reject(new Error(daten.meldung));
        } else if (daten.typ === 'ergebnis') {
          const fertig = this.offen.get(daten.id);
          this.offen.delete(daten.id);
          fertig?.(daten.ergebnis);
        }
      };
      worker.onerror = (ereignis: ErrorEvent) => {
        ereignis.preventDefault();
        this.ladefehler = ereignis.message || 'Python-Worker konnte nicht gestartet werden.';
        protokolliere({ art: 'python-laden', meldung: this.ladefehler });
        this.setzeZustand('fehler');
        reject(new Error(this.ladefehler));
      };
    });
    this.bereit.catch(() => {});
  }

  private neustarten() {
    this.worker?.terminate();
    for (const fertig of this.offen.values()) {
      fertig({ status: 'timeout', ausgabe: '', meldung: 'Ausführung abgebrochen.', traceback: '', zeile: null });
    }
    this.offen.clear();
    this.starten();
  }

  async ausfuehren(code: string, check?: string): Promise<Ergebnis> {
    this.vorbereiten();
    await this.bereit;
    const worker = this.worker!;
    const id = this.naechsteId++;
    const start = performance.now();
    return new Promise<Ergebnis>((resolve) => {
      const timer = setTimeout(() => {
        this.offen.delete(id);
        this.neustarten();
        resolve({
          status: 'timeout',
          ausgabe: '',
          meldung: `Abgebrochen nach ${TIMEOUT_MS / 1000} Sekunden. Läuft eine Schleife endlos?`,
          traceback: '',
          zeile: null,
          dauerMs: TIMEOUT_MS,
        });
      }, TIMEOUT_MS);
      this.offen.set(id, (ergebnis) => {
        clearTimeout(timer);
        resolve({ ...ergebnis, dauerMs: Math.round(performance.now() - start) });
      });
      worker.postMessage({ id, code, check: check ?? null });
    });
  }
}

// Startet erst mit der ersten Lektion (vorbereiten), nicht schon auf der Startseite.
export const pyRunner = new PyRunner();
