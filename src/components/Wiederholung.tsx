import { useEffect, useState } from 'react';
import { vergleicheVorhersage, type Vergleich } from '../lib/lektion';
import { pyRunner, type Ergebnis, type RunnerZustand } from '../lib/pyRunner';
import type { Karte } from '../lib/wiederholung';
import { CodeEditor } from './CodeEditor';
import { VergleichAnzeige } from './VergleichAnzeige';

interface Props {
  karten: Karte[];
  pyZustand: RunnerZustand;
  onBewertet: (schluessel: string, richtig: boolean) => void;
  onFertig: () => void;
}

/** Wiederholungskarten: Code lesen, Ausgabe vorhersagen, vergleichen. Die erste Vorhersage zählt. */
export function Wiederholung({ karten, pyZustand, onBewertet, onFertig }: Props) {
  const [index, setIndex] = useState(0);
  const [vorhersage, setVorhersage] = useState('');
  const [ergebnis, setErgebnis] = useState<Ergebnis | null>(null);
  const [vergleich, setVergleich] = useState<Vergleich | null>(null);
  const [laeuft, setLaeuft] = useState(false);
  const [richtigGesamt, setRichtigGesamt] = useState(0);

  useEffect(() => pyRunner.vorbereiten(), []);

  if (index >= karten.length) {
    return (
      <div className="abschluss">
        <h1>Wiederholung erledigt</h1>
        <p className="abschluss-lead">
          {richtigGesamt} von {karten.length} Karten richtig. Richtige Karten kommen erst in ein paar Tagen wieder, falsche
          schon morgen.
        </p>
        <button type="button" className="knopf knopf-weiter" onClick={onFertig}>
          Zurück zum Lernpfad
        </button>
      </div>
    );
  }

  const karte = karten[index];
  const leer = !vorhersage.trim();

  const vergleichen = async () => {
    if (laeuft || pyZustand !== 'bereit' || leer || vergleich) return;
    setLaeuft(true);
    try {
      const e = await pyRunner.ausfuehren(karte.code);
      const v = e.status === 'ok' ? vergleicheVorhersage(vorhersage, e.ausgabe) : { richtig: false };
      setErgebnis(e);
      setVergleich(v);
      onBewertet(karte.schluessel, v.richtig);
      if (v.richtig) setRichtigGesamt((n) => n + 1);
    } finally {
      setLaeuft(false);
    }
  };

  const naechste = () => {
    setIndex((i) => i + 1);
    setVorhersage('');
    setErgebnis(null);
    setVergleich(null);
  };

  return (
    <div className="wiederholung">
      <div className="schritt-kopf">
        <p className="schritt-ort">
          Karte {index + 1} von {karten.length}
          <span className="typ-marke">aus: {karte.lektion.titel}</span>
        </p>
        <h1>Was gibt der Code aus?</h1>
      </div>
      <section className="werkbank werkbank-schmal" aria-label="Werkbank">
        <div className="werkbank-kopf">
          <span className="datei">karte.py</span>
          <span className="werkbank-hinweis">nur lesen</span>
        </div>
        <CodeEditor key={karte.schluessel} wert={karte.code} label="Code der Wiederholungskarte" nurLesen />
        <label className="vorhersage">
          <span>Deine Vorhersage</span>
          <textarea
            value={vorhersage}
            rows={3}
            spellCheck={false}
            placeholder="Eine Zeile pro print()"
            readOnly={!!vergleich}
            onChange={(e) => setVorhersage(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
                e.preventDefault();
                if (vergleich) naechste();
                else void vergleichen();
              }
            }}
          />
        </label>
        <div className="werkbank-aktionen">
          {!vergleich ? (
            <button type="button" className="knopf knopf-ausfuehren" onClick={vergleichen} disabled={leer || laeuft || pyZustand !== 'bereit'}>
              {pyZustand === 'laedt' || pyZustand === 'aus' ? 'Python lädt …' : leer ? 'Erst Vorhersage eintippen' : 'Vergleichen'}
            </button>
          ) : (
            <button type="button" className="knopf knopf-weiter" onClick={naechste}>
              {index === karten.length - 1 ? 'Abschließen' : 'Nächste Karte'}
            </button>
          )}
        </div>
        <VergleichAnzeige vergleich={vergleich} ergebnis={ergebnis} vorhersage={vorhersage} />
      </section>
    </div>
  );
}
