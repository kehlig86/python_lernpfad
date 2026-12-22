// Haupt-Thread-Seite der Pilot-Auswertung. scripts/auswertung.py läuft unverändert in Pyodide
// (static/auswertung-worker.mjs); dieselbe Datei wertet auf der Kommandozeile aus.
import lehrplan from '../../lessons/lehrplan.json';
import skript from '../../scripts/auswertung.py?raw';

export type PythonStatus = { art: 'laedt' } | { art: 'bereit' } | { art: 'fehler'; meldung: string };

export interface Ergebnis {
  /** Markdown wie auf der Kommandozeile; null, wenn keine Datei brauchbar war. */
  bericht: string | null;
  uebersprungen: { name: string; grund: string }[];
}

type Antwort =
  | { typ: 'bereit' }
  | { typ: 'ladefehler'; meldung: string }
  | ({ typ: 'ergebnis'; id: number; fehler?: string } & Partial<Ergebnis>);

export class Auswerter {
  private readonly worker: Worker;
  private naechsteId = 1;
  private readonly offen = new Map<number, { erfuellt: (e: Ergebnis) => void; abgelehnt: (f: Error) => void }>();

  constructor(onStatus: (status: PythonStatus) => void) {
    this.worker = new Worker(new URL('auswertung-worker.mjs', document.baseURI), { type: 'module' });
    this.worker.onmessage = (ereignis: MessageEvent<Antwort>) => {
      const a = ereignis.data;
      if (a.typ === 'bereit') onStatus({ art: 'bereit' });
      else if (a.typ === 'ladefehler') onStatus({ art: 'fehler', meldung: a.meldung });
      else {
        const wartend = this.offen.get(a.id);
        this.offen.delete(a.id);
        if (a.fehler) wartend?.abgelehnt(new Error(a.fehler));
        else wartend?.erfuellt({ bericht: a.bericht ?? null, uebersprungen: a.uebersprungen ?? [] });
      }
    };
    this.worker.onerror = (ereignis) => onStatus({ art: 'fehler', meldung: ereignis.message || 'Python-Worker konnte nicht starten.' });
    this.worker.postMessage({ typ: 'laden', skript });
  }

  auswerten(dateien: { name: string; text: string }[], code: boolean): Promise<Ergebnis> {
    const id = this.naechsteId++;
    return new Promise((erfuellt, abgelehnt) => {
      this.offen.set(id, { erfuellt, abgelehnt });
      this.worker.postMessage({ typ: 'auswerten', id, eingabe: JSON.stringify({ lehrplan, dateien, code }) });
    });
  }

  beenden() {
    this.worker.terminate();
    this.offen.clear();
  }
}
