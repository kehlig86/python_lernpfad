// Einstufungstest (Stufe 0): eine Aufgabe nach der anderen, ohne Tipps und ohne Musterlösung.
// Das Ergebnis wird erst gespeichert, wenn die Person es übernimmt.
import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  abbruchAnbieten,
  allgemeinesNiveau,
  auswerten,
  empfohlenerStart,
  geschaetzteMinuten,
  VERSUCHE_PRO_AUFGABE,
  type Antwort,
  type EinstufungsAufgabe,
} from '../lib/einstufung';
import type { EinstufungsLauf } from '../lib/fortschritt';
import type { Lektion, Niveau } from '../lib/lektion';
import { NIVEAU_INFO } from '../lib/niveau';
import { protokolliere } from '../lib/protokoll';
import { pyRunner, type Ergebnis, type RunnerZustand } from '../lib/pyRunner';
import { useAktiveZeit } from '../lib/zeit';
import { CodeEditor } from './CodeEditor';
import { Markdown } from './Markdown';
import { Protokoll } from './Protokoll';
import { AusfuehrenKnopf, FEHLVERSUCH } from './Schritte';
import { VergleichAnzeige } from './VergleichAnzeige';
import { ladefehlerErgebnis, useVorhersage, VorhersageEingabe } from './Vorhersage';

interface Uebernahme {
  konzepte: Record<string, Niveau>;
  /** Neues allgemeines Niveau, wenn die Person den Vorschlag annimmt. */
  niveau?: Niveau;
  /** Direkt diese Lektion öffnen („Übernehmen und starten“). */
  startId?: string;
}

interface Props {
  aufgaben: EinstufungsAufgabe[];
  lektionen: Lektion[];
  pyZustand: RunnerZustand;
  /** Bisheriges allgemeines Niveau, für den Vorschlag im Ergebnis. */
  allgemein: Niveau;
  onUebernehmen: (uebernahme: Uebernahme) => void;
  onAbbrechen: () => void;
  /** Durchgang für die Pilot-Auswertung, bei jedem Ende nach dem Start der Aufgaben (auch beim Verlassen). */
  onLauf: (lauf: EinstufungsLauf) => void;
}

const ERGEBNIS_TEXT: Record<Niveau, string> = {
  sicher: 'Kannst du schon, überspringbar',
  basis: 'Teilweise bekannt',
  einstieg: 'Neu für dich',
};

export default function EinstufungsAnsicht({ aufgaben, lektionen, pyZustand, allgemein, onUebernehmen, onAbbrechen, onLauf }: Props) {
  const [phase, setPhase] = useState<'start' | 'test' | 'angebot' | 'ergebnis'>('start');
  const [angebotGezeigt, setAngebotGezeigt] = useState(false);
  const [index, setIndex] = useState(0);
  const [antworten, setAntworten] = useState<Record<string, Antwort>>({});
  const [niveauUebernehmen, setNiveauUebernehmen] = useState(true);
  const kopf = useRef<HTMLHeadingElement>(null);
  // Messwerte für die Auswertung: kein Zustand, sie ändern nichts an der Anzeige.
  const lauf = useRef<{ begonnenAm: string; sek: Record<string, number>; gemeldet: boolean } | null>(null);
  const antwortenRef = useRef(antworten);
  antwortenRef.current = antworten;
  const onLaufRef = useRef(onLauf);
  onLaufRef.current = onLauf;

  useEffect(() => pyRunner.vorbereiten(), []);
  // Nach jedem Wechsel steht der Fokus auf der Überschrift: Tastatur und Screenreader starten oben.
  useEffect(() => kopf.current?.focus(), [index, phase]);

  // Aktive Zeit pro Aufgabe, nur während die Aufgaben laufen.
  useAktiveZeit(phase === 'test' ? aufgaben[index].schluessel : null, (schluessel, sek) => {
    if (lauf.current) lauf.current.sek[schluessel] = (lauf.current.sek[schluessel] ?? 0) + sek;
  });

  const melden = (ende: EinstufungsLauf['ende']) => {
    const l = lauf.current;
    if (!l || l.gemeldet) return;
    l.gemeldet = true;
    const a = antwortenRef.current;
    const bearbeitet = aufgaben.filter((x) => a[x.schluessel] !== undefined || l.sek[x.schluessel]);
    onLaufRef.current({
      begonnenAm: l.begonnenAm,
      aktivSek: Object.values(l.sek).reduce((m, x) => m + x, 0),
      aufgaben: Object.fromEntries(bearbeitet.map((x) => [x.schluessel, { antwort: a[x.schluessel] ?? 'offen', sek: l.sek[x.schluessel] ?? 0 }])),
      ende,
    });
  };
  // Verlassen ohne Übernehmen oder Verwerfen (Kopfzeile, Lernpfad): zählt als abgebrochen.
  useEffect(() => () => melden('abgebrochen'), []);

  const starten = () => {
    lauf.current ??= { begonnenAm: new Date().toISOString(), sek: {}, gemeldet: false };
    setPhase('test');
  };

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
          <button type="button" className="knopf knopf-weiter" onClick={starten}>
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
    const vorschlag = allgemeinesNiveau(auswertung);
    const anders = vorschlag !== allgemein;
    const uebernehmen = (mitStart: boolean) => {
      melden('uebernommen');
      onUebernehmen({
        konzepte: auswertung.konzepte,
        ...(anders && niveauUebernehmen && { niveau: vorschlag }),
        ...(mitStart && start && { startId: start.id }),
      });
    };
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
        <div className="einstufung-allgemein">
          {anders ? (
            <label className="einstufung-niveau-wahl">
              <input type="checkbox" checked={niveauUebernehmen} onChange={(e) => setNiveauUebernehmen(e.target.checked)} />
              <span>
                Allgemeines Niveau auf <strong>{NIVEAU_INFO[vorschlag].name}</strong> setzen, bisher {NIVEAU_INFO[allgemein].name}.
              </span>
            </label>
          ) : (
            <p className="einstufung-niveau-text">
              Dein allgemeines Niveau <strong>{NIVEAU_INFO[allgemein].name}</strong> passt zu deinem Ergebnis.
            </p>
          )}
          <p className="abschluss-hinweis">
            Es gilt für Lektionen, die die Einstufung nicht abdeckt: Mini-Projekte und spätere Blöcke. Pro Lektion kannst du das
            Niveau jederzeit selbst ändern.
          </p>
        </div>
        <div className="abschluss-knoepfe">
          {start ? (
            <>
              <button type="button" className="knopf knopf-weiter" onClick={() => uebernehmen(true)}>
                Übernehmen und starten
              </button>
              <button type="button" className="knopf knopf-hell" onClick={() => uebernehmen(false)}>
                Nur übernehmen
              </button>
            </>
          ) : (
            <button type="button" className="knopf knopf-weiter" onClick={() => uebernehmen(false)}>
              Ergebnis übernehmen
            </button>
          )}
          <button
            type="button"
            className="knopf-text"
            onClick={() => {
              melden('verworfen');
              onAbbrechen();
            }}
          >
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

  // Breit links unter dem Aufgabentext, damit "Weiß ich nicht" im Blick ist; schmal unter der Werkbank, wo nach dem Prüfen der Blick ist.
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
  const { ergebnis, vergleich, laeuft, vergleichen } = useVorhersage(schritt.code!, schritt.denkfehler);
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
        <div className="werkbank-kopf">
          <span className="datei">aufgabe.py</span>
          <span className="werkbank-hinweis">nur lesen</span>
        </div>
        <CodeEditor wert={schritt.code!} label="Code der Aufgabe" nurLesen />
        <VorhersageEingabe wert={vorhersage} nurLesen={!!vergleich} onAenderung={setVorhersage} onAbschicken={() => void pruefen()} />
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
      const e = await pyRunner.ausfuehren(aktuell, schritt.check).catch(ladefehlerErgebnis);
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
          <p className="einstufung-versuche">Die Versuche sind aufgebraucht. Kein Problem: Das Thema kommt in der Lektion dran.</p>
        )}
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
      {fuss}
    </div>
  );
}
