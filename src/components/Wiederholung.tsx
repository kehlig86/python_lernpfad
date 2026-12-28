import { useEffect, useState } from 'react';
import { pyRunner, type RunnerZustand } from '../lib/pyRunner';
import type { Karte } from '../lib/wiederholung';
import { CodeEditor } from './CodeEditor';
import { VergleichAnzeige } from './VergleichAnzeige';
import { useVorhersage, VorhersageEingabe } from './Vorhersage';
import { WerkbankKopf } from './WerkbankKopf';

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
  const [richtigGesamt, setRichtigGesamt] = useState(0);
  const karte = karten[Math.min(index, karten.length - 1)];
  const { ergebnis, vergleich, laeuft, vergleichen: pruefen, zuruecksetzen } = useVorhersage(karte?.code ?? '', undefined, karte?.sprache);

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

  const leer = !vorhersage.trim();

  const vergleichen = async () => {
    if (laeuft || pyZustand !== 'bereit' || leer || vergleich) return;
    const v = await pruefen(vorhersage);
    if (!v) return;
    onBewertet(karte.schluessel, v.richtig);
    if (v.richtig) setRichtigGesamt((n) => n + 1);
  };

  const naechste = () => {
    setIndex((i) => i + 1);
    setVorhersage('');
    zuruecksetzen();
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
        <WerkbankKopf datei={karte.sprache === 'robot' ? 'karte.robot' : 'karte.py'} hinweis="nur lesen" robot={karte.sprache === 'robot'} />
        <CodeEditor
          key={karte.schluessel}
          wert={karte.code}
          sprache={karte.sprache === 'robot' ? 'robotframework' : 'python'}
          label="Code der Wiederholungskarte"
          nurLesen
        />
        <VorhersageEingabe
          wert={vorhersage}
          robot={karte.sprache === 'robot'}
          nurLesen={!!vergleich}
          onAenderung={setVorhersage}
          onAbschicken={() => (vergleich ? naechste() : void vergleichen())}
        />
        <div className="werkbank-aktionen">
          {!vergleich ? (
            <button
              type="button"
              className={`knopf knopf-ausfuehren${leer && pyZustand === 'bereit' && !laeuft ? ' knopf-noch-nicht' : ''}`}
              onClick={vergleichen}
              disabled={leer || laeuft || pyZustand !== 'bereit'}
            >
              {pyZustand === 'laedt' || pyZustand === 'aus' ? 'Python lädt …' : leer ? 'Tippe zuerst deine Vorhersage' : 'Vergleichen'}
            </button>
          ) : (
            <button type="button" className="knopf knopf-weiter" onClick={naechste}>
              {index === karten.length - 1 ? 'Abschließen' : 'Nächste Karte'}
            </button>
          )}
        </div>
        <VergleichAnzeige vergleich={vergleich} ergebnis={ergebnis} vorhersage={vorhersage} />
      </section>
      {/* Wie in der Einstufung: nicht wissen ist in Ordnung, aufhören geht jederzeit (U13). */}
      {!vergleich && (
        <div className="einstufung-fuss">
          <button
            type="button"
            className="knopf knopf-hell"
            onClick={() => {
              onBewertet(karte.schluessel, false);
              naechste();
            }}
          >
            Weiß ich nicht
          </button>
          <button type="button" className="knopf knopf-hell" onClick={onFertig}>
            Wiederholung beenden
          </button>
        </div>
      )}
    </div>
  );
}
