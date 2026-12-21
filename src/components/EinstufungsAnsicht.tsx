// Einstufungstest (Stufe 0): eine Aufgabe nach der anderen, ohne Tipps und ohne Musterlösung.
// Das Ergebnis wird erst gespeichert, wenn die Person es übernimmt.
import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  abbruchAnbieten,
  auswerten,
  empfohlenerStart,
  geschaetzteMinuten,
  VERSUCHE_PRO_AUFGABE,
  type Antwort,
  type EinstufungsAufgabe,
} from '../lib/einstufung';
import { vergleicheVorhersage, type Lektion, type Niveau, type Vergleich } from '../lib/lektion';
import { NIVEAU_INFO } from '../lib/niveau';
import { pyRunner, type Ergebnis, type RunnerZustand } from '../lib/pyRunner';
import { CodeEditor } from './CodeEditor';
import { Markdown } from './Markdown';
import { Protokoll } from './Protokoll';
import { AusfuehrenKnopf } from './Schritte';
import { VergleichAnzeige } from './VergleichAnzeige';

interface Props {
  aufgaben: EinstufungsAufgabe[];
  lektionen: Lektion[];
  pyZustand: RunnerZustand;
  onUebernehmen: (konzepte: Record<string, Niveau>) => void;
  onAbbrechen: () => void;
}

const ERGEBNIS_TEXT: Record<Niveau, string> = {
  sicher: 'Kannst du schon, überspringbar',
  basis: 'Teilweise bekannt',
  einstieg: 'Neu für dich',
};

export default function EinstufungsAnsicht({ aufgaben, lektionen, pyZustand, onUebernehmen, onAbbrechen }: Props) {
  const [phase, setPhase] = useState<'start' | 'test' | 'angebot' | 'ergebnis'>('start');
  const [angebotGezeigt, setAngebotGezeigt] = useState(false);
  const [index, setIndex] = useState(0);
  const [antworten, setAntworten] = useState<Record<string, Antwort>>({});
  const kopf = useRef<HTMLHeadingElement>(null);

  useEffect(() => pyRunner.vorbereiten(), []);
  // Nach jedem Wechsel steht der Fokus auf der Überschrift: Tastatur und Screenreader starten oben.
  useEffect(() => kopf.current?.focus(), [index, phase]);

  if (phase === 'start') {
    return (
      <div className="abschluss einstufung-start">
        <h1 ref={kopf} tabIndex={-1}>
          Einstufung: Was kannst du schon?
        </h1>
        <p className="abschluss-lead">
          {aufgaben.length} kurze Aufgaben, etwa {geschaetzteMinuten(aufgaben)} Minuten. Danach siehst du, welche Lektionen du
          überspringen kannst, und jede Lektion startet auf dem passenden Niveau.
        </p>
        <ul className="einstufung-regeln">
          <li>Es gibt keine Tipps und keine Musterlösung. Das Ergebnis siehst nur du.</li>
          <li>Pro Aufgabe hast du {VERSUCHE_PRO_AUFGABE} Versuche.</li>
          <li>Weißt du etwas nicht, klick auf „Weiß ich nicht“. Das hilft genauso wie eine richtige Antwort.</li>
          <li>Ist vieles noch neu für dich, bist du deutlich schneller fertig.</li>
        </ul>
        <p className="abschluss-hinweis">Neu bei Python? Dann brauchst du die Einstufung nicht. Starte einfach mit Lektion 1.</p>
        <div className="abschluss-knoepfe">
          <button type="button" className="knopf knopf-weiter" onClick={() => setPhase('test')}>
            Einstufung starten
          </button>
          <button type="button" className="knopf knopf-hell" onClick={onAbbrechen}>
            Zurück zum Lernpfad
          </button>
        </div>
      </div>
    );
  }

  if (phase === 'angebot') {
    const rest = aufgaben.length - index;
    return (
      <div className="abschluss einstufung-start">
        <h1 ref={kopf} tabIndex={-1}>
          Bisher war alles neu für dich
        </h1>
        <p className="abschluss-lead">
          Das ist völlig in Ordnung. Starte am besten mit Lektion 1, dort fängt alles ganz vorne an. Die übrigen {rest} Aufgaben
          kannst du dir sparen.
        </p>
        <div className="abschluss-knoepfe">
          <button type="button" className="knopf knopf-weiter" onClick={() => setPhase('ergebnis')}>
            Zum Ergebnis
          </button>
          <button type="button" className="knopf knopf-hell" onClick={() => setPhase('test')}>
            Trotzdem weitermachen
          </button>
        </div>
      </div>
    );
  }

  if (phase === 'ergebnis') {
    const auswertung = auswerten(aufgaben, antworten);
    const start = empfohlenerStart(lektionen, auswertung.konzepte);
    return (
      <div className="abschluss einstufung-ergebnis">
        <h1 ref={kopf} tabIndex={-1}>
          Dein Ergebnis
        </h1>
        <p className="abschluss-lead">
          {start ? (
            <>
              Empfohlener Start: <strong>{start.titel}</strong>.
            </>
          ) : (
            'Alles, was die Einstufung abdeckt, kannst du schon.'
          )}{' '}
          Überspringbare Lektionen bleiben offen, du kannst sie jederzeit trotzdem machen.
        </p>
        <ul className="abschluss-liste">
          {auswertung.lektionen.map((e) => (
            <li key={e.lektion.id} className="abschluss-zeile einstufung-zeile">
              <span className="abschluss-titel">
                {e.lektion.titel}
                <span className="einstufung-anzahl">
                  {e.richtig} von {e.anzahl} richtig
                </span>
              </span>
              <span className={`einstufung-wert einstufung-${e.niveau}`}>
                {e.niveau === 'basis' && e.richtig === e.anzahl ? 'Bekannt' : ERGEBNIS_TEXT[e.niveau]}
                {e.niveau !== 'sicher' && <span className="einstufung-niveau">Niveau {NIVEAU_INFO[e.niveau].name}</span>}
              </span>
            </li>
          ))}
        </ul>
        <p className="abschluss-hinweis">
          Für Lektionen, die die Einstufung noch nicht abdeckt, gilt weiter dein allgemeines Niveau. Pro Lektion kannst du das
          Niveau jederzeit selbst ändern.
        </p>
        <div className="abschluss-knoepfe">
          <button type="button" className="knopf knopf-weiter" onClick={() => onUebernehmen(auswertung.konzepte)}>
            Ergebnis übernehmen
          </button>
          <button type="button" className="knopf knopf-hell" onClick={onAbbrechen}>
            Verwerfen
          </button>
        </div>
      </div>
    );
  }

  const aufgabe = aufgaben[index];
  const beantworten = (antwort: Antwort) => setAntworten((a) => ({ ...a, [aufgabe.schluessel]: antwort }));
  const weiter = () => {
    const naechster = index + 1;
    if (naechster >= aufgaben.length) return setPhase('ergebnis');
    setIndex(naechster);
    if (!angebotGezeigt && abbruchAnbieten(aufgaben, antworten, naechster)) {
      setAngebotGezeigt(true);
      setPhase('angebot');
    }
  };
  const beantwortet = antworten[aufgabe.schluessel] !== undefined;

  // Steht links unter dem Aufgabentext, damit "Weiß ich nicht" immer im Blick ist.
  const fuss = (
    <div className="einstufung-fuss">
      {beantwortet ? (
        <button type="button" className="knopf knopf-weiter" onClick={weiter}>
          {index + 1 < aufgaben.length ? 'Nächste Aufgabe' : 'Zum Ergebnis'}
        </button>
      ) : (
        <button
          type="button"
          className="knopf knopf-hell"
          onClick={() => {
            beantworten('offen');
            weiter();
          }}
        >
          Weiß ich nicht
        </button>
      )}
      <button type="button" className="knopf-text" onClick={() => setPhase('ergebnis')}>
        Einstufung beenden
      </button>
    </div>
  );

  return (
    <div className="einstufung">
      <div className="schritt-kopf">
        <p className="schritt-ort">
          Aufgabe {index + 1} von {aufgaben.length}
          <span className="typ-marke">Thema: {aufgabe.lektion.titel}</span>
        </p>
        <h1 ref={kopf} tabIndex={-1}>
          {aufgabe.schritt.titel.replace(/^Einstufung:\s*/, '')}
        </h1>
      </div>
      {aufgabe.schritt.typ === 'vorhersage' ? (
        <VorhersageAufgabe key={aufgabe.schluessel} aufgabe={aufgabe} pyZustand={pyZustand} onAntwort={beantworten} fuss={fuss} />
      ) : (
        <CodeAufgabe key={aufgabe.schluessel} aufgabe={aufgabe} pyZustand={pyZustand} onAntwort={beantworten} fuss={fuss} />
      )}
    </div>
  );
}

interface AufgabeProps {
  aufgabe: EinstufungsAufgabe;
  pyZustand: RunnerZustand;
  onAntwort: (antwort: Antwort) => void;
  fuss: ReactNode;
}

/** Ausgabe vorhersagen: Die erste Vorhersage zählt. */
function VorhersageAufgabe({ aufgabe, pyZustand, onAntwort, fuss }: AufgabeProps) {
  const { schritt } = aufgabe;
  const [vorhersage, setVorhersage] = useState('');
  const [ergebnis, setErgebnis] = useState<Ergebnis | null>(null);
  const [vergleich, setVergleich] = useState<Vergleich | null>(null);
  const [laeuft, setLaeuft] = useState(false);
  const leer = !vorhersage.trim();

  const pruefen = async () => {
    if (laeuft || pyZustand !== 'bereit' || leer || vergleich) return;
    setLaeuft(true);
    try {
      const e = await pyRunner.ausfuehren(schritt.code!);
      const v = e.status === 'ok' ? vergleicheVorhersage(vorhersage, e.ausgabe, schritt.denkfehler) : { richtig: false };
      setErgebnis(e);
      setVergleich(v);
      onAntwort(v.richtig ? 'richtig' : 'falsch');
    } finally {
      setLaeuft(false);
    }
  };

  return (
    <div className="aufgabe">
      <section className="lesen">
        <Markdown text={schritt.text} />
        {fuss}
      </section>
      <section className="werkbank" aria-label="Werkbank">
        <div className="werkbank-kopf">
          <span className="datei">aufgabe.py</span>
          <span className="werkbank-hinweis">nur lesen</span>
        </div>
        <CodeEditor wert={schritt.code!} label="Code der Aufgabe" nurLesen />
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
                void pruefen();
              }
            }}
          />
        </label>
        {!vergleich && (
          <div className="werkbank-aktionen">
            <AusfuehrenKnopf pyZustand={pyZustand} laeuft={laeuft} text="Prüfen" gesperrt={leer} onClick={() => void pruefen()} />
          </div>
        )}
        <VergleichAnzeige vergleich={vergleich} ergebnis={ergebnis} vorhersage={vorhersage} sanft />
      </section>
    </div>
  );
}

/** Code reparieren, ergänzen oder schreiben: höchstens VERSUCHE_PRO_AUFGABE Prüfungen. */
function CodeAufgabe({ aufgabe, pyZustand, onAntwort, fuss }: AufgabeProps) {
  const { schritt } = aufgabe;
  const start = schritt.start ?? '';
  const [code, setCode] = useState(start);
  const [ergebnis, setErgebnis] = useState<Ergebnis | null>(null);
  const [laeuft, setLaeuft] = useState(false);
  const [versuche, setVersuche] = useState(0);
  const [fertig, setFertig] = useState<'richtig' | 'falsch' | null>(null);

  const pruefen = async (aktuell = code) => {
    if (laeuft || pyZustand !== 'bereit' || fertig) return;
    setLaeuft(true);
    try {
      const e = await pyRunner.ausfuehren(aktuell, schritt.check);
      setErgebnis(e);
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
    <div className="aufgabe">
      <section className="lesen">
        <Markdown text={schritt.text} />
        {!fertig && (
          <p className="einstufung-versuche">
            {versuche === 0 ? `${VERSUCHE_PRO_AUFGABE} Versuche` : `Noch ${VERSUCHE_PRO_AUFGABE - versuche} ${VERSUCHE_PRO_AUFGABE - versuche === 1 ? 'Versuch' : 'Versuche'}`}
          </p>
        )}
        {fertig === 'falsch' && (
          <p className="einstufung-versuche">Die Versuche sind aufgebraucht. Kein Problem: Das Thema kommt in der Lektion dran.</p>
        )}
        {fuss}
      </section>
      <section className="werkbank" aria-label="Werkbank">
        <div className="werkbank-kopf">
          <span className="datei">dein_code.py</span>
        </div>
        <CodeEditor
          wert={code}
          label="Dein Python-Code"
          nurLesen={!!fertig}
          fehlerZeile={ergebnis?.zeile}
          fehlerText={ergebnis?.meldung}
          onAenderung={setCode}
          onAusfuehren={(aktuell) => void pruefen(aktuell)}
        />
        {!fertig && (
          <div className="werkbank-aktionen">
            <AusfuehrenKnopf pyZustand={pyZustand} laeuft={laeuft} text="Prüfen" onClick={() => void pruefen()} />
          </div>
        )}
        <Protokoll ergebnis={ergebnis} laeuft={laeuft} bereitsBestanden={false} sanft />
      </section>
    </div>
  );
}
