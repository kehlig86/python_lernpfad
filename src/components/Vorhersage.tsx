// Ausgabe vorhersagen: gemeinsam für Lektion, Wiederholung und Einstufung.
// Code ausführen, mit der Vorhersage vergleichen, Eingabefeld mit Strg+Enter (Mac: ⌘+Enter).
import { useState } from 'react';
import { vergleicheVorhersage, type Denkfehler, type Sprache, type Vergleich } from '../lib/lektion';
import { pyRunner, type Ergebnis } from '../lib/pyRunner';

/** Python konnte nicht geladen werden: als Ergebnis darstellen statt still zu scheitern. */
export function ladefehlerErgebnis(fehler: unknown): Ergebnis {
  return {
    status: 'fehler',
    ausgabe: '',
    meldung: `Python konnte nicht geladen werden: ${fehler instanceof Error ? fehler.message : String(fehler)}`,
    traceback: '',
    zeile: null,
    dauerMs: 0,
  };
}

/**
 * Führt `code` aus und vergleicht die Ausgabe mit der Vorhersage (tolerant, mit Denkfehler-Erkennung).
 * Bei Robot-Code zählt nur, was Log To Console ausgibt, wie print() bei Python.
 * vergleichen() liefert das Ergebnis des Vergleichs, oder null, wenn Python nicht geladen werden konnte.
 */
export function useVorhersage(code: string, denkfehler?: Denkfehler[], sprache: Sprache = 'python', dateien?: Record<string, string>) {
  const [ergebnis, setErgebnis] = useState<Ergebnis | null>(null);
  const [vergleich, setVergleich] = useState<Vergleich | null>(null);
  const [laeuft, setLaeuft] = useState(false);

  const vergleichen = async (vorhersage: string): Promise<Vergleich | null> => {
    setLaeuft(true);
    try {
      const e = await pyRunner.ausfuehren(code, undefined, sprache, { nurAusgabe: true, dateien });
      const v = e.status === 'ok' ? vergleicheVorhersage(vorhersage, e.ausgabe, denkfehler) : { richtig: false };
      setErgebnis(e);
      setVergleich(v);
      return v;
    } catch (fehler) {
      setErgebnis(ladefehlerErgebnis(fehler));
      setVergleich({ richtig: false });
      return null;
    } finally {
      setLaeuft(false);
    }
  };

  const zuruecksetzen = () => {
    setErgebnis(null);
    setVergleich(null);
  };

  return { ergebnis, vergleich, laeuft, vergleichen, zuruecksetzen };
}

interface EingabeProps {
  wert: string;
  onAenderung: (wert: string) => void;
  /** Strg+Enter (Cmd+Enter) im Feld. */
  onAbschicken: () => void;
  nurLesen?: boolean;
  zeilen?: number;
  /** Robot-Code: Vorhergesagt wird, was Log To Console schreibt. */
  robot?: boolean;
}

export function VorhersageEingabe({ wert, onAenderung, onAbschicken, nurLesen = false, zeilen = 3, robot = false }: EingabeProps) {
  return (
    <label className="vorhersage">
      <span>Deine Vorhersage</span>
      <textarea
        value={wert}
        rows={zeilen}
        spellCheck={false}
        placeholder={robot ? 'Eine Zeile pro Log To Console' : 'Eine Zeile pro print()'}
        readOnly={nurLesen}
        onChange={(e) => onAenderung(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
            e.preventDefault();
            onAbschicken();
          }
        }}
      />
    </label>
  );
}
