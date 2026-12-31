// Aufgaben der Einstufung: Ausgabe vorhersagen oder Code schreiben, ohne Tipps und ohne Musterlösung.
import { useState, type ReactNode } from 'react';
import { VERSUCHE_PRO_AUFGABE, type Antwort, type EinstufungsAufgabe } from '../../lib/einstufung';
import { editorSprache, laufDateien } from '../../lib/lektion';
import { protokolliere } from '../../lib/protokoll';
import { pyRunner, type Ergebnis, type RunnerZustand } from '../../lib/pyRunner';
import { BefehlZeile } from '../BefehlZeile';
import { Beilagen } from '../Beilagen';
import { CodeEditor } from '../CodeEditor';
import { Markdown } from '../Markdown';
import { Protokoll } from '../Protokoll';
import { AusfuehrenKnopf, FEHLVERSUCH } from '../Schritte';
import { VergleichAnzeige } from '../VergleichAnzeige';
import { ladefehlerErgebnis, useVorhersage, VorhersageEingabe } from '../Vorhersage';
import { WerkbankKopf } from '../WerkbankKopf';

interface AufgabeProps {
  aufgabe: EinstufungsAufgabe;
  pyZustand: RunnerZustand;
  onAntwort: (antwort: Antwort) => void;
  fuss: ReactNode;
}

/** Ausgabe vorhersagen: Die erste Vorhersage zählt. */
export function VorhersageAufgabe({ aufgabe, pyZustand, onAntwort, fuss }: AufgabeProps) {
  const { schritt } = aufgabe;
  const [vorhersage, setVorhersage] = useState('');
  const { ergebnis, vergleich, laeuft, vergleichen } = useVorhersage(schritt.code!, schritt.denkfehler, schritt.sprache, laufDateien(schritt).dateien);
  const robot = schritt.sprache === 'robot';
  const leer = !vorhersage.trim();

  const pruefen = async () => {
    if (laeuft || pyZustand !== 'bereit' || leer || vergleich) return;
    const v = await vergleichen(vorhersage);
    if (v) onAntwort(v.richtig ? 'richtig' : 'falsch');
  };

  return (
    <div className="aufgabe aufgabe-mit-fuss">
      <section className="lesen">
        <Markdown text={schritt.text} />
      </section>
      <section className="werkbank" aria-label="Werkbank">
        <WerkbankKopf datei={robot ? 'aufgabe.robot' : 'aufgabe.py'} hinweis="nur lesen" robot={robot} />
        <CodeEditor wert={schritt.code!} sprache={robot ? 'robotframework' : 'python'} label="Code der Aufgabe" nurLesen />
        <Beilagen beilagen={schritt.beilagen} />
        <VorhersageEingabe wert={vorhersage} nurLesen={!!vergleich} robot={robot} onAenderung={setVorhersage} onAbschicken={() => void pruefen()} />
        {!vergleich && (
          <div className="werkbank-aktionen">
            <AusfuehrenKnopf pyZustand={pyZustand} laeuft={laeuft} text="Prüfen" gesperrt={leer} onClick={() => void pruefen()} />
          </div>
        )}
        <VergleichAnzeige vergleich={vergleich} ergebnis={ergebnis} vorhersage={vorhersage} sanft />
      </section>
      {fuss}
    </div>
  );
}

/** Code reparieren, ergänzen oder schreiben: höchstens VERSUCHE_PRO_AUFGABE Prüfungen. */
export function CodeAufgabe({ aufgabe, pyZustand, onAntwort, fuss }: AufgabeProps) {
  const { schritt } = aufgabe;
  const start = schritt.start ?? '';
  const [code, setCode] = useState(start);
  const [befehl, setBefehl] = useState(schritt.befehl);
  const [ergebnis, setErgebnis] = useState<Ergebnis | null>(null);
  const [laeuft, setLaeuft] = useState(false);
  const [versuche, setVersuche] = useState(0);
  const [fertig, setFertig] = useState<'richtig' | 'falsch' | null>(null);

  const pruefen = async (aktuell = code) => {
    if (laeuft || pyZustand !== 'bereit' || fertig) return;
    setLaeuft(true);
    try {
      const e = await pyRunner.ausfuehren(aktuell, schritt.check, schritt.sprache, { befehl, ...laufDateien(schritt) }).catch(ladefehlerErgebnis);
      setErgebnis(e);
      if (FEHLVERSUCH.includes(e.status)) {
        protokolliere({ art: 'fehlversuch', einstufung: true, lektion: aufgabe.lektion.id, schritt: schritt.slug, status: e.status, meldung: e.meldung, code: aktuell });
      }
      // Eine offene Lücke ist kein Versuch.
      if (e.status === 'luecke') return;
      const n = versuche + 1;
      setVersuche(n);
      if (e.status === 'bestanden') {
        setFertig('richtig');
        onAntwort('richtig');
      } else if (n >= VERSUCHE_PRO_AUFGABE) {
        setFertig('falsch');
        onAntwort('falsch');
      }
    } finally {
      setLaeuft(false);
    }
  };

  return (
    <div className="aufgabe aufgabe-mit-fuss">
      <section className="lesen">
        <Markdown text={schritt.text} />
        {!fertig && (
          <p className="einstufung-versuche">
            {versuche === 0 ? `${VERSUCHE_PRO_AUFGABE} Versuche` : `Noch ${VERSUCHE_PRO_AUFGABE - versuche} ${VERSUCHE_PRO_AUFGABE - versuche === 1 ? 'Versuch' : 'Versuche'}`}
          </p>
        )}
        {fertig === 'falsch' && (
          <p className="einstufung-versuche">Die Versuche sind aufgebraucht, der Editor ist deshalb gesperrt. Dein Code bleibt zum Nachlesen stehen. Kein Problem: Das Thema kommt in der Lektion dran.</p>
        )}
      </section>
      <section className="werkbank" aria-label="Werkbank">
        <WerkbankKopf datei={schritt.sprache === 'robot' ? schritt.datei : 'dein_code.py'} robot={schritt.sprache === 'robot'} />
        <CodeEditor
          sprache={schritt.sprache === 'robot' ? editorSprache(schritt.datei) : 'python'}
          wert={code}
          label={schritt.sprache === 'robot' ? 'Dein Robot-Code' : 'Dein Python-Code'}
          nurLesen={!!fertig}
          fehlerZeile={ergebnis?.zeile}
          fehlerText={ergebnis?.meldung}
          onAenderung={setCode}
          onAusfuehren={(aktuell) => void pruefen(aktuell)}
        />
        <Beilagen beilagen={schritt.beilagen} />
        {befehl !== undefined && <BefehlZeile wert={befehl} nurLesen={!!fertig} onAenderung={setBefehl} onAusfuehren={() => void pruefen()} />}
        {!fertig && (
          <div className="werkbank-aktionen">
            <AusfuehrenKnopf pyZustand={pyZustand} laeuft={laeuft} text="Prüfen" onClick={() => void pruefen()} />
          </div>
        )}
        <Protokoll ergebnis={ergebnis} laeuft={laeuft} bereitsBestanden={false} sanft />
      </section>
      {fuss}
    </div>
  );
}
