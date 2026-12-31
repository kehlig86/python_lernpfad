// Haupt-Thread-Seite der Python-Ausführung. Pyodide läuft im Worker (static/py-worker.mjs).
// Timeout: Worker wird beendet und neu gestartet. SharedArrayBuffer-Interrupts bräuchten
// COOP/COEP-Header, die GitHub Pages nicht setzen kann.

import { protokolliere } from './protokoll';
import type { Sprache } from './lektion';

export type Status = 'ok' | 'fehler' | 'luecke' | 'bestanden' | 'nicht_bestanden' | 'timeout';

/** Ein Schritt im Log eines Robot-Tests: Keyword, Block (FOR, IF, TRY) oder Zweig mit Kindern. */
export interface RobotSchritt {
  art: 'keyword' | 'block' | 'zweig';
  name: string;
  args: string[];
  status: string;
  meldungen: { stufe: string; text: string }[];
  kinder: RobotSchritt[];
}

export interface RobotTest {
  name: string;
  status: string;
  meldung: string;
  tags: string[];
  schritte: RobotSchritt[];
}

export interface Ergebnis {
  status: Status;
  ausgabe: string;
  meldung: string;
  traceback: string;
  zeile: number | null;
  dauerMs: number;
  /** Robot-Läufe: Log aus output.xml, für die Log-Ansicht. */
  log?: RobotTest[];
}

export type RunnerZustand = 'aus' | 'laedt' | 'bereit' | 'fehler';

const TIMEOUT_MS = 5000;
// Der erste Robot-Lauf lädt und entpackt Robot Framework (etwa 0,8 MB) und braucht deshalb länger.
const TIMEOUT_ROBOT_MS = 20_000;
// So lange darf das erste Laden von Robot Framework dauern, bevor wir aufgeben (langsames Netz). Zählt nicht zur Laufzeit.
const ROBOT_LADEN_MS = 120_000;


class PyRunner {
  private worker: Worker | null = null;
  private bereit: Promise<void> = Promise.resolve();
  private zustand: RunnerZustand = 'aus';
  private robotZustand: RunnerZustand = 'aus';
  /** Letzter Grund, warum Robot Framework nicht geladen werden konnte. */
  robotFehlermeldung = '';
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

  /** Robot Framework lädt erst mit dem ersten Robot-Schritt, im selben Worker wie Python. */
  get aktuellerRobotZustand(): RunnerZustand {
    return this.robotZustand;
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

  private setzeRobotZustand(zustand: RunnerZustand) {
    this.robotZustand = zustand;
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
        } else if (daten.typ === 'robot-bereit') {
          this.setzeRobotZustand('bereit');
        } else if (daten.typ === 'robot-fehler') {
          this.robotFehlermeldung = daten.meldung;
          protokolliere({ art: 'python-laden', meldung: daten.meldung });
          this.setzeRobotZustand('fehler');
        } else if (daten.typ === 'ergebnis') {
          const fertig = this.offen.get(daten.id);
          this.offen.delete(daten.id);
          fertig?.(daten.ergebnis);
          // Ein interner Fehler kann die Python-Laufzeit beschädigt zurücklassen (O6): frisch starten, der nächste Lauf klappt wieder.
          if (String(daten.ergebnis?.meldung ?? '').startsWith('Interner Fehler der Lern-App')) this.neustarten();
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
    // Ein neuer Worker hat kein Robot Framework mehr; wurde es schon gebraucht, gleich wieder laden.
    const robotWieder = this.robotZustand !== 'aus';
    this.robotZustand = 'aus';
    this.worker?.terminate();
    for (const fertig of this.offen.values()) {
      fertig({ status: 'timeout', ausgabe: '', meldung: 'Ausführung abgebrochen.', traceback: '', zeile: null });
    }
    this.offen.clear();
    this.starten();
    if (robotWieder) this.robotVorbereiten();
  }

  /** Wartet, bis Robot Framework bereit ist (true) oder das Laden scheitert oder zu lange dauert (false). */
  private robotGeladen(): Promise<boolean> {
    if (this.robotZustand === 'fehler') this.robotZustand = 'aus';
    this.robotVorbereiten();
    return new Promise<boolean>((resolve) => {
      const pruefen = () => {
        if (this.robotZustand === 'bereit' || this.robotZustand === 'fehler') {
          clearTimeout(zeit);
          this.hoerer.delete(pruefen);
          resolve(this.robotZustand === 'bereit');
        }
      };
      const zeit = setTimeout(() => {
        this.hoerer.delete(pruefen);
        resolve(false);
      }, ROBOT_LADEN_MS);
      this.hoerer.add(pruefen);
      pruefen();
    });
  }

  /** Robot Framework im Hintergrund laden, solange Lernende den Schritt noch lesen. */
  robotVorbereiten = (): void => {
    if (this.robotZustand === 'laedt' || this.robotZustand === 'bereit') return;
    this.setzeRobotZustand('laedt');
    this.vorbereiten();
    void this.bereit.then(() => this.worker?.postMessage({ id: 0, sprache: 'robot-laden' })).catch(() => {});
  };

  /**
   * Führt Code aus und prüft ihn mit `check`. `nurAusgabe`: Robot liefert als Ausgabe nur, was Log To Console schreibt
   * (für Vorhersagen und Karten); Python ändert sich dadurch nicht. `befehl`: Robot-Kommandozeile, etwa mit --include.
   * `dateien`: weitere Dateien neben `datei` (Name im Editor, sonst tests.robot), etwa eine Resource-Datei.
   */
  async ausfuehren(
    code: string,
    check?: string,
    sprache: Sprache = 'python',
    { nurAusgabe = false, befehl, dateien, datei }: { nurAusgabe?: boolean; befehl?: string; dateien?: Record<string, string>; datei?: string } = {},
  ): Promise<Ergebnis> {
    this.vorbereiten();
    await this.bereit;
    const worker = this.worker!;
    const id = this.naechsteId++;
    const start = performance.now();
    const grenze = sprache === 'robot' ? TIMEOUT_ROBOT_MS : TIMEOUT_MS;
    // Erst Robot Framework fertig laden, dann die Laufzeit messen: Sonst bricht ein langsames erstes Laden den Lauf als
    // „Endlosschleife“ ab, und der Neustart lädt Robot Framework von vorn.
    if (sprache === 'robot' && this.robotZustand !== 'bereit') {
      const geladen = await this.robotGeladen();
      if (!geladen) {
        return {
          status: 'fehler',
          ausgabe: '',
          meldung: `Robot Framework konnte nicht geladen werden${this.robotFehlermeldung ? ` (${this.robotFehlermeldung})` : ''}. Lade die Seite neu oder prüf die Internetverbindung.`,
          traceback: '',
          zeile: null,
          dauerMs: 0,
        };
      }
    }
    return new Promise<Ergebnis>((resolve) => {
      const timer = setTimeout(() => {
        this.offen.delete(id);
        this.neustarten();
        resolve({
          status: 'timeout',
          ausgabe: '',
          meldung: `Abgebrochen nach ${grenze / 1000} Sekunden. Läuft eine Schleife endlos?`,
          traceback: '',
          zeile: null,
          dauerMs: grenze,
        });
      }, grenze);
      this.offen.set(id, (ergebnis) => {
        clearTimeout(timer);
        resolve({ ...ergebnis, dauerMs: Math.round(performance.now() - start) });
      });
      worker.postMessage({ id, code, check: check ?? null, sprache, nurAusgabe, befehl: befehl ?? null, dateien: dateien ?? null, datei: datei ?? null });
    });
  }
}

// Startet erst mit der ersten Lektion (vorbereiten), nicht schon auf der Startseite.
export const pyRunner = new PyRunner();
