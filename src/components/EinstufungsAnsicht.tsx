// Einstufungstest (Stufe 0): eine Aufgabe nach der anderen, ohne Tipps und ohne Musterlösung.
// Das Ergebnis wird erst gespeichert, wenn die Person es übernimmt.
import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  abbruchAnbieten,
  auswerten,
  haeufigstesNiveau,
  blockName,
  dauerText,
  einfuehrungEmpfohlen,
  einstufungsAufgaben,
  empfohlenerStart,
  ersparnis,
  praxisproben,
  geschaetzteMinuten,
  TEIL_1,
  THEMEN_OHNE_TREFFER_BLOCK,
  VERSUCHE_PRO_AUFGABE,
  weiterpruefenNach,
  type Antwort,
  type Auswertung,
  type BlockSchluessel,
  type EinstufungsAufgabe,
  type EinstufungsStufe,
} from '../lib/einstufung';
import type { EinstufungsLauf, Fortschritt } from '../lib/fortschritt';
import type { Lektion, Niveau } from '../lib/lektion';
import { editorSprache, laufDateien, NIVEAUS } from '../lib/lektion';
import { NIVEAU_INFO } from '../lib/niveau';
import { protokolliere } from '../lib/protokoll';
import { pyRunner, type Ergebnis, type RunnerZustand } from '../lib/pyRunner';
import { useAktiveZeit } from '../lib/zeit';
import { BefehlZeile } from './BefehlZeile';
import { Beilagen } from './Beilagen';
import { CodeEditor } from './CodeEditor';
import { Markdown } from './Markdown';
import { Protokoll } from './Protokoll';
import { AusfuehrenKnopf, FEHLVERSUCH } from './Schritte';
import { VergleichAnzeige } from './VergleichAnzeige';
import { ladefehlerErgebnis, useVorhersage, VorhersageEingabe } from './Vorhersage';
import { WerkbankKopf } from './WerkbankKopf';

interface Uebernahme {
  konzepte: Record<string, Niveau>;
  /** Neues allgemeines Niveau, wenn die Person den Vorschlag annimmt. */
  niveau?: Niveau;
  /** Direkt diese Lektion öffnen („Übernehmen und starten“). */
  startId?: string;
  /** Direkt mit dem Block-Check dieses Blocks weitermachen. */
  weiterMit?: BlockSchluessel;
}

interface Props {
  aufgaben: EinstufungsAufgabe[];
  /** Abgedeckte Blöcke: Teil 1 (Block 1 und 2) oder ein einzelner Block-Check. */
  bloecke: number[];
  /** Stufe der Blöcke; Teil 1 gibt es nur in Stufe 1. */
  stufe: EinstufungsStufe;
  /** Aus einem vorigen Abschnitt heraus: gleich mit der ersten Aufgabe beginnen. */
  direkt: boolean;
  /** Bisher gespeichertes Ergebnis pro Konzept, für Empfehlung und Weiterprüfen nach einem Block-Check. */
  gespeichert: Fortschritt['einstufung'];
  lektionen: Lektion[];
  pyZustand: RunnerZustand;
  /** Bisheriges allgemeines Niveau, für den Vorschlag im Ergebnis und die Niveau-Wahl. */
  allgemein: Niveau;
  /** Erster Besuch: Kasten für alle, denen Programmieren neu ist; Niveau-Wahl startet direkt Lektion 1. */
  neu: boolean;
  /** Keine Einstufung verfügbar: nur die Niveau-Wahl. */
  nurNiveau: boolean;
  /** Direkt zur Niveau-Wahl springen (Link „Ändern“ auf der Startseite). */
  fokusNiveau: boolean;
  /** Nächste offene Lektion der Einführung; null, wenn sie abgeschlossen ist. */
  einfuehrung: Lektion | null;
  onEinfuehrung: () => void;
  onLektion1: () => void;
  onNiveau: (niveau: Niveau) => void;
  onTestStart: () => void;
  onUebernehmen: (uebernahme: Uebernahme) => void;
  onAbbrechen: () => void;
  /** Durchgang für die Pilot-Auswertung, bei jedem Ende nach dem Start der Aufgaben (auch beim Verlassen). */
  onLauf: (lauf: EinstufungsLauf) => void;
  /** Zahl der Antworten, die noch nicht übernommen sind (0, sobald die Ansicht verschwindet). */
  onOffen?: (anzahl: number) => void;
}

/** Reihenfolge der Gruppen im Ergebnis: zuerst, was man überspringen kann. */
const GRUPPEN: { niveau: Niveau; titel: string }[] = [
  { niveau: 'sicher', titel: 'Kannst du schon, überspringbar' },
  { niveau: 'basis', titel: 'Teilweise bekannt' },
  { niveau: 'einstieg', titel: 'Neu für dich' },
];

/**
 * Ergebnis nach Themen, gruppiert nach Stand (F99): Die Gruppe sagt Stand und Niveau einmal, die Zeile nur Titel
 * und Treffer. So muss niemand neunmal „Neu für dich, Niveau Einstieg“ lesen.
 */
function ErgebnisGruppen({ auswertung }: { auswertung: Auswertung }) {
  return (
    <div className="einstufung-gruppen">
      {GRUPPEN.map(({ niveau, titel }) => {
        const zeilen = auswertung.lektionen.filter((e) => e.niveau === niveau);
        if (!zeilen.length) return null;
        return (
          <section key={niveau} className={`einstufung-gruppe einstufung-gruppe-${niveau}`} aria-label={titel}>
            <div className="einstufung-gruppe-kopf">
              <h2>
                {titel} <span className="einstufung-gruppe-zahl">({zeilen.length})</span>
              </h2>
              {niveau !== 'sicher' && <span className="einstufung-gruppe-niveau">Niveau {NIVEAU_INFO[niveau].name}</span>}
            </div>
            <ul className="einstufung-gruppe-liste">
              {zeilen.map((e) => (
                <li key={e.lektion.id} className="einstufung-zeile">
                  <span>{e.lektion.titel}</span>
                  <span className="einstufung-anzahl">
                    {e.richtig} von {e.anzahl} richtig
                  </span>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}

/** Knöpfe direkt unter der Empfehlung, nicht erst nach der Liste (F99). */
function ErgebnisKnoepfe({ mitStart, onStarten, onUebernehmen, onVerwerfen }: {
  mitStart: boolean;
  onStarten: () => void;
  onUebernehmen: () => void;
  onVerwerfen: () => void;
}) {
  return (
    <div className="abschluss-knoepfe">
      {mitStart ? (
        <>
          <button type="button" className="knopf knopf-weiter" onClick={onStarten}>
            Übernehmen und starten
          </button>
          <button type="button" className="knopf knopf-hell" onClick={onUebernehmen}>
            Übernehmen, zum Lernpfad
          </button>
        </>
      ) : (
        <button type="button" className="knopf knopf-weiter" onClick={onUebernehmen}>
          Ergebnis übernehmen
        </button>
      )}
      <button type="button" className="knopf knopf-hell" onClick={onVerwerfen}>
        Verwerfen
      </button>
    </div>
  );
}

/** Empfohlener Start als eigene Zeile oben in der Ergebniskarte (F99). */
function StartZeile({ startTitel }: { startTitel: string | null }) {
  return startTitel ? (
    <p className="ergebnis-start">
      Empfohlener Start: <strong>{startTitel}</strong>
    </p>
  ) : (
    <p className="ergebnis-start">
      <strong>Alles, was die Einstufung abdeckt, kannst du schon.</strong>
    </p>
  );
}

const STARTEN_OHNE_NACHTEIL = 'Auf dem Niveau Einstieg zu starten ist kein Nachteil: Du lernst dasselbe, nur mit mehr Erklärung und früheren Tipps.';

/** Angebot, mit dem nächsten Block weiterzuprüfen: freiwillig, mit Zeitangabe, auch später im Lernpfad möglich. */
function Weiterpruefen({ nach, stufe, naechster, lektionen, onWeiter }: {
  nach: number;
  stufe: EinstufungsStufe;
  /** Nächster Block in der Lernreihenfolge, auch aus der anderen Stufe. */
  naechster: BlockSchluessel;
  lektionen: Lektion[];
  onWeiter: () => void;
}) {
  const aufgaben = einstufungsAufgaben(lektionen, [naechster.block], naechster.stufe);
  const neuerName = blockName(naechster.block, naechster.stufe);
  return (
    <section className="einstufung-weiter" aria-labelledby="weiterpruefen-titel">
      <h2 id="weiterpruefen-titel">Willst du mehr prüfen?</h2>
      <p>
        {blockName(nach, stufe)} sitzt. Mit {neuerName} wird dein Weg genauer: {aufgaben.length} Aufgaben, etwa{' '}
        {geschaetzteMinuten(aufgaben)} Minuten. Du kannst auch später weitermachen, im Lernpfad bei {neuerName}.
      </p>
      <div>
        <button type="button" className="knopf knopf-hell" onClick={onWeiter}>
          Übernehmen und weiterprüfen
        </button>
      </div>
    </section>
  );
}

/** ["A"] → "A", ["A", "B"] → "A und B", ["A", "B", "C"] → "A, B und C". */
function aufzaehlung(teile: string[]): string {
  return teile.length > 1 ? `${teile.slice(0, -1).join(', ')} und ${teile.at(-1)}` : teile[0];
}

export default function EinstufungsAnsicht(props: Props) {
  const { aufgaben, bloecke, stufe, direkt, gespeichert, lektionen, pyZustand, allgemein, neu, nurNiveau, fokusNiveau, einfuehrung, onUebernehmen, onAbbrechen, onLauf } =
    props;
  // Teil 1 bleibt, wie er im Pilot getestet wird. Ein Block-Check ist ein eigener kurzer Abschnitt mit eigenen Texten.
  const teil1 = stufe === 1 && bloecke.some((b) => TEIL_1.includes(b));
  const block = Math.max(...bloecke);
  const name = blockName(block, stufe);
  // Ein Block-Check empfiehlt nur Lektionen ab dem geprüften Block: Frühere hat er nicht geprüft.
  const startAb = teil1 ? undefined : { stufe, block: Math.min(...bloecke) };
  const [phase, setPhase] = useState<'start' | 'test' | 'angebot' | 'ergebnis'>(direkt ? 'test' : 'start');
  const [angebotGezeigt, setAngebotGezeigt] = useState(false);
  const [index, setIndex] = useState(0);
  const [antworten, setAntworten] = useState<Record<string, Antwort>>({});
  const [niveauUebernehmen, setNiveauUebernehmen] = useState(true);
  const kopf = useRef<HTMLHeadingElement>(null);
  const niveauKopf = useRef<HTMLHeadingElement>(null);
  const [gewaehlt, setGewaehlt] = useState<Niveau>(allgemein);
  // Messwerte für die Auswertung: kein Zustand, sie ändern nichts an der Anzeige.
  const lauf = useRef<{ begonnenAm: string; sek: Record<string, number>; gemeldet: boolean } | null>(
    direkt ? { begonnenAm: new Date().toISOString(), sek: {}, gemeldet: false } : null,
  );
  const antwortenRef = useRef(antworten);
  antwortenRef.current = antworten;
  // Antworten liegen nur hier im Zustand. Die App fragt nach, bevor Kopfzeile oder Neuladen sie verwerfen.
  const offen = phase === 'start' ? 0 : Object.keys(antworten).length;
  const onOffenRef = useRef(props.onOffen);
  onOffenRef.current = props.onOffen;
  useEffect(() => onOffenRef.current?.(offen), [offen]);
  useEffect(() => () => onOffenRef.current?.(0), []);
  const onLaufRef = useRef(onLauf);
  onLaufRef.current = onLauf;

  useEffect(() => pyRunner.vorbereiten(), []);
  // Robot Framework lädt erst auf Anfrage; mit Robot-Aufgaben im Check gleich zu Beginn, wie in einer Lektion.
  const mitRobot = aufgaben.some((a) => a.schritt.sprache === 'robot');
  useEffect(() => {
    if (mitRobot) pyRunner.robotVorbereiten();
  }, [mitRobot]);
  // Nach jedem Wechsel steht der Fokus auf der Überschrift: Tastatur und Screenreader starten oben.
  // Kommt man über „Niveau ändern“, steht er auf der Niveau-Wahl.
  useEffect(() => {
    if (phase === 'start' && fokusNiveau && !nurNiveau) {
      niveauKopf.current?.scrollIntoView({ block: 'start' });
      niveauKopf.current?.focus({ preventScroll: true });
    } else {
      kopf.current?.focus();
    }
  }, [index, phase, fokusNiveau, nurNiveau]);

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

  // Ergebnis übernehmen, auf Wunsch direkt in der Startlektion. Was die Einstufung nicht geprüft hat, läuft auf Einstieg
  // (F129, Beschluss 27.12.): Teil 1 schlägt höchstens vor, ein höheres allgemeines Niveau auf Einstieg zurückzusetzen.
  // Ein Block-Check ändert das allgemeine Niveau nicht.
  const uebernehmen = (auswertung: Auswertung, start?: Lektion, weiterMit?: BlockSchluessel | null) => {
    melden('uebernommen');
    onUebernehmen({
      konzepte: auswertung.konzepte,
      ...(teil1 && allgemein !== 'einstieg' && niveauUebernehmen && { niveau: 'einstieg' as const }),
      ...(start && { startId: start.id }),
      ...(weiterMit && { weiterMit }),
    });
  };
  /** Gespeichertes und neues Ergebnis zusammen: Grundlage für Empfehlung und Weiterprüfen. */
  const gesamt = (auswertung: Auswertung) => ({ ...gespeichert, ...auswertung.konzepte });

  const starten = () => {
    lauf.current ??= { begonnenAm: new Date().toISOString(), sek: {}, gemeldet: false };
    props.onTestStart();
    setPhase('test');
  };

  if (phase === 'start' && !teil1) {
    return (
      <div className="abschluss einstufung-start einstufung-blockstart">
        <h1 ref={kopf} tabIndex={-1}>
          Block-Check: {name}
        </h1>
        <p className="abschluss-lead">
          {aufgaben.length} kurze Aufgaben, etwa {geschaetzteMinuten(aufgaben)} Minuten. Danach weißt du, welche Lektionen von {name} du
          überspringen kannst.
        </p>
        <p className="abschluss-hinweis">
          Wie in Teil 1: ohne Tipps, mit {VERSUCHE_PRO_AUFGABE} Versuchen pro Code-Aufgabe, und „Weiß ich nicht“ ist völlig in Ordnung.
          Gibt es in den ersten zwei Themen keinen Treffer, kannst du aufhören: Dann startest du mit {name}.
        </p>
        <div className="abschluss-knoepfe">
          <button type="button" className="knopf knopf-weiter knopf-gross" onClick={starten}>
            Block-Check starten
          </button>
          <button type="button" className="knopf knopf-hell" onClick={onAbbrechen}>
            Zurück zum Lernpfad
          </button>
        </div>
      </div>
    );
  }

  if (phase === 'start') {
    const niveauWahl = (
      <section className="niveau-abschnitt" aria-labelledby="niveau-titel">
        {nurNiveau ? (
          <h1 id="niveau-titel" ref={kopf} tabIndex={-1}>
            Auf welchem Niveau startest du?
          </h1>
        ) : (
          <h2 id="niveau-titel" ref={niveauKopf} tabIndex={-1}>
            Die drei Niveaus
          </h2>
        )}
        <p className="niveau-erklaerung">
          Alle lernen dasselbe. Das Niveau ändert, wie viel erklärt wird und wie viel du selbst schreibst.
          {nurNiveau ? ' Pro Lektion kannst du es jederzeit ändern.' : ' Die Einstufung legt es pro Lektion fest. Lieber selbst wählen? Dann such dir eins aus.'}
        </p>
        <div className="niveau-karten" role="radiogroup" aria-labelledby="niveau-titel">
          {NIVEAUS.map((n) => {
            const info = NIVEAU_INFO[n];
            return (
              <label key={n} className={n === gewaehlt ? 'niveau-karte gewaehlt' : 'niveau-karte'}>
                <input type="radio" name="niveau-wahl" value={n} checked={n === gewaehlt} onChange={() => setGewaehlt(n)} />
                <span className="niveau-karte-name">{info.name}</span>
                <span className="niveau-karte-fuer">„{info.fuerWen}“</span>
                <ul>
                  {info.merkmale.map((m) => (
                    <li key={m}>{m}</li>
                  ))}
                </ul>
              </label>
            );
          })}
        </div>
        <div className="abschluss-knoepfe">
          <button type="button" className={nurNiveau ? 'knopf knopf-weiter knopf-gross' : 'knopf knopf-hell'} onClick={() => props.onNiveau(gewaehlt)}>
            {neu ? (nurNiveau ? 'Mit diesem Niveau starten' : 'Ohne Einstufung mit diesem Niveau starten') : 'Niveau übernehmen'}
          </button>
        </div>
      </section>
    );
    return (
      <div className="einstufung-einstieg">
        {!nurNiveau && (
          <section className="einstieg-oben">
            <div className="einstieg-text">
              <h1 ref={kopf} tabIndex={-1}>
                Einstufung: Was kannst du schon?
              </h1>
              <p className="seite-lead">
                {aufgaben.length} kurze Aufgaben, etwa {geschaetzteMinuten(aufgaben)} Minuten. Danach weißt du, welche Lektionen du
                überspringen kannst, und jede Lektion startet auf deinem Niveau.
              </p>
              <ol className="einstieg-schritte">
                <li>
                  <span className="einstieg-nr" aria-hidden="true">1</span>
                  <p>
                    <strong>Aufgaben lösen.</strong> Ausgaben vorhersagen und kleine Code-Aufgaben, ohne Tipps, mit {VERSUCHE_PRO_AUFGABE}{' '}
                    Versuchen.
                  </p>
                </li>
                <li>
                  <span className="einstieg-nr" aria-hidden="true">2</span>
                  <p>
                    <strong>Ergebnis ansehen.</strong> Pro Thema siehst du: neu für dich, teilweise bekannt oder kannst du schon.
                  </p>
                </li>
                <li>
                  <span className="einstieg-nr" aria-hidden="true">3</span>
                  <p>
                    <strong>Übernehmen und starten.</strong> Die App öffnet die passende Lektion auf deinem Niveau. Ändern kannst du
                    alles jederzeit.
                  </p>
                </li>
              </ol>
              <div>
                <button type="button" className="knopf knopf-weiter knopf-gross" onClick={starten}>
                  Einstufung starten
                </button>
              </div>
            </div>
            {neu && einfuehrung && (
              <aside className="einsteiger-kasten" aria-labelledby="einsteiger-titel">
                {/* Zwei Zielgruppen, je eine kurze Zeile; nur die erste braucht einen Knopf (F103). */}
                <h2 id="einsteiger-titel">Unsicher, ob das passt?</h2>
                <div className="einsteiger-zeile">
                  <h3>Programmieren ist neu für dich?</h3>
                  <p>Starte mit der Einführung: drei kurze Lektionen, nichts zu beweisen.</p>
                  <button type="button" className="knopf knopf-hell" onClick={props.onEinfuehrung}>
                    Zur Einführung
                  </button>
                </div>
                {/* Wie die Startseite: Code gesehen, Python neu -> Lektion 1 (F135). */}
                <div className="einsteiger-zeile">
                  <h3>Code ja, Python nein?</h3>
                  <p>Dann starte direkt mit Lektion 1: Sie beginnt bei den Grundlagen von Python.</p>
                  <button type="button" className="knopf knopf-hell" onClick={props.onLektion1}>
                    Mit Lektion 1 starten
                  </button>
                </div>
              </aside>
            )}
            {neu && !einfuehrung && (
              <aside className="einsteiger-kasten" aria-labelledby="einsteiger-titel">
                <h2 id="einsteiger-titel">Ganz neu bei Python?</h2>
                <p>
                  Dann musst du hier nichts beweisen. Klick bei allem, was du nicht kennst, auf „Weiß ich nicht“. Ist in den ersten drei
                  Themen nichts bekannt, bietet die Einstufung an aufzuhören.
                </p>
                <p>{STARTEN_OHNE_NACHTEIL}</p>
                <div>
                  <button type="button" className="knopf knopf-hell" onClick={props.onLektion1}>
                    Gleich mit Lektion 1 starten
                  </button>
                </div>
              </aside>
            )}
          </section>
        )}
        {niveauWahl}
      </div>
    );
  }

  if (phase === 'angebot' && !teil1) {
    const rest = aufgaben.length - index;
    const auswertung = auswerten(aufgaben, antworten);
    const start = empfohlenerStart(lektionen, gesamt(auswertung), startAb);
    return (
      <div className="abschluss einstufung-start">
        <h1 ref={kopf} tabIndex={-1}>
          {name} ist neu für dich
        </h1>
        <p className="abschluss-lead">
          Das ist kein Problem: Genau hier fängst du an. Die übrigen {rest} Aufgaben kannst du dir sparen.
        </p>
        <p className="abschluss-hinweis">Alles, was du vorher schon geprüft hast, bleibt gespeichert.</p>
        <div className="abschluss-knoepfe">
          {start && (
            <button type="button" className="knopf knopf-weiter" onClick={() => uebernehmen(auswertung, start)}>
              Übernehmen und starten
            </button>
          )}
          <button type="button" className={start ? 'knopf knopf-hell' : 'knopf knopf-weiter'} onClick={() => setPhase('ergebnis')}>
            Zum Ergebnis
          </button>
          <button type="button" className="knopf knopf-hell" onClick={() => setPhase('test')}>
            Trotzdem weitermachen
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
        {einfuehrung ? (
          <>
            <p className="abschluss-lead">
              Das ist völlig in Ordnung. Starte am besten mit der Einführung: drei kurze Lektionen, bevor es mit Python losgeht.
              Danach geht es mit Lektion 1 weiter. Die übrigen {rest} Aufgaben kannst du dir sparen.
            </p>
            <p className="abschluss-hinweis">
              Dein Ergebnis wird übernommen: Jede Lektion startet auf dem Niveau Einstieg, mit ausführlichen Erklärungen und Tipps
              sofort.
            </p>
          </>
        ) : (
          <>
            <p className="abschluss-lead">
              Das ist völlig in Ordnung. Starte am besten mit Lektion 1, dort fängt alles ganz vorne an. Die übrigen {rest} Aufgaben
              kannst du dir sparen.
            </p>
            <p className="abschluss-hinweis">{STARTEN_OHNE_NACHTEIL}</p>
          </>
        )}
        <div className="abschluss-knoepfe">
          {einfuehrung && (
            <button type="button" className="knopf knopf-weiter" onClick={() => uebernehmen(auswerten(aufgaben, antworten), einfuehrung)}>
              Mit der Einführung starten
            </button>
          )}
          <button type="button" className={einfuehrung ? 'knopf knopf-hell' : 'knopf knopf-weiter'} onClick={() => setPhase('ergebnis')}>
            Zum Ergebnis
          </button>
          <button type="button" className="knopf knopf-hell" onClick={() => setPhase('test')}>
            Trotzdem weitermachen
          </button>
        </div>
      </div>
    );
  }

  if (phase === 'ergebnis' && !teil1) {
    const auswertung = auswerten(aufgaben, antworten);
    const alle = gesamt(auswertung);
    const start = empfohlenerStart(lektionen, alle, startAb);
    const gespart = ersparnis(bloecke, lektionen, alle, stufe);
    const weiterMit = weiterpruefenNach(bloecke, lektionen, alle, stufe);
    const startTitel = start?.titel ?? '';
    return (
      <div className="abschluss einstufung-ergebnis">
        <h1 ref={kopf} tabIndex={-1}>
          Ergebnis für {name}
        </h1>
        <section className="ergebnis-karte" aria-label="Empfehlung">
          <StartZeile startTitel={start ? startTitel : null} />
          <p className="abschluss-lead">
            {gespart.lektionen > 0
              ? `${gespart.lektionen === 1 ? '1 Lektion' : `${gespart.lektionen} Lektionen`} überspringbar, ${dauerText(gespart.minuten)} gespart.`
              : 'Hier lohnt sich der Block für dich. Was du schon kennst, geht in den Lektionen schneller.'}
          </p>
          <ErgebnisKnoepfe
            mitStart={!!start}
            onStarten={() => uebernehmen(auswertung, start ?? undefined)}
            onUebernehmen={() => uebernehmen(auswertung)}
            onVerwerfen={() => {
              melden('verworfen');
              onAbbrechen();
            }}
          />
        </section>
        {weiterMit && <Weiterpruefen nach={block} stufe={stufe} naechster={weiterMit} lektionen={lektionen} onWeiter={() => uebernehmen(auswertung, undefined, weiterMit)} />}
        <ErgebnisGruppen auswertung={auswertung} />
      </div>
    );
  }

  if (phase === 'ergebnis') {
    const auswertung = auswerten(aufgaben, antworten);
    const anders = allgemein !== 'einstieg';
    const mitEinfuehrung = einfuehrung && einfuehrungEmpfohlen(auswertung) ? einfuehrung : null;
    const start = mitEinfuehrung ?? empfohlenerStart(lektionen, auswertung.konzepte);
    const proben = praxisproben(lektionen, auswertung.konzepte);
    // Meist neu: Die Person startet vorne, auf Einstieg.
    const vorneAn = haeufigstesNiveau(auswertung) === 'einstieg';
    const weiterMit = mitEinfuehrung ? null : weiterpruefenNach(bloecke, lektionen, gesamt(auswertung));
    const startTitel = mitEinfuehrung ? `Einführung, Lektion ${mitEinfuehrung.nummer}: ${mitEinfuehrung.titel}` : (start?.titel ?? '');
    // F106: Der Satz zum Niveau bezieht sich auf die empfohlene Lektion. Ist sie teilweise bekannt, läuft sie auf Basis.
    const startNiveau = !mitEinfuehrung && start ? auswertung.lektionen.find((e) => e.lektion === start)?.niveau : undefined;
    return (
      <div className="abschluss einstufung-ergebnis">
        <h1 ref={kopf} tabIndex={-1}>
          {mitEinfuehrung ? 'Du startest mit der Einführung' : vorneAn ? 'Du startest am Anfang, genau richtig' : 'Dein Ergebnis'}
        </h1>
        <section className="ergebnis-karte" aria-label="Empfehlung">
          <StartZeile startTitel={start ? startTitel : null} />
          {mitEinfuehrung ? (
            <p className="abschluss-lead">Lektion 1 und 2 sind neu für dich. Nach der Einführung geht es mit Lektion 1 weiter.</p>
          ) : (
            vorneAn && (
              <p className="abschluss-lead">
                {startNiveau === 'basis'
                  ? `„${start?.titel}“ kennst du teilweise: Sie läuft auf Basis. Was neu ist, läuft auf Einstieg, mit mehr Erklärung und Tipps sofort.`
                  : 'Einstieg heißt: mehr Erklärung und Tipps sofort. Du lernst dasselbe wie alle.'}
              </p>
            )
          )}
          <div className="einstufung-allgemein">
            {anders ? (
              <label className="einstufung-niveau-wahl">
                <input type="checkbox" checked={niveauUebernehmen} onChange={(e) => setNiveauUebernehmen(e.target.checked)} />
                <span>
                  Allgemeines Niveau auf <strong>Einstieg</strong> setzen, bisher {NIVEAU_INFO[allgemein].name}.
                </span>
              </label>
            ) : (
              <p className="einstufung-niveau-text">
                Was die Einstufung nicht geprüft hat, läuft auf <strong>Einstieg</strong>.
              </p>
            )}
            <p className="abschluss-hinweis">Das gilt auch für Robot Framework, bis ein Block-Check etwas anderes zeigt. Pro Lektion kannst du das Niveau ändern.</p>
          </div>
          <ErgebnisKnoepfe
            mitStart={!!start}
            onStarten={() => uebernehmen(auswertung, start ?? undefined)}
            onUebernehmen={() => uebernehmen(auswertung)}
            onVerwerfen={() => {
              melden('verworfen');
              onAbbrechen();
            }}
          />
        </section>
        {weiterMit && <Weiterpruefen nach={block} stufe={stufe} naechster={weiterMit} lektionen={lektionen} onWeiter={() => uebernehmen(auswertung, undefined, weiterMit)} />}
        <ErgebnisGruppen auswertung={auswertung} />
        {proben.length > 0 && (
          <p className="abschluss-hinweis einstufung-praxisprobe">
            <strong>Praxisprobe:</strong> {proben.length === 1 ? 'Das Mini-Projekt' : 'Die Mini-Projekte'}{' '}
            {aufzaehlung(proben.map((l) => `„${l.titel.replace(/^Mini-Projekt: /, '')}“`))} kannst du überspringen. Freiwillig gemacht,
            ohne Tipps und Musterlösung, zeigt {proben.length === 1 ? 'es' : 'jedes'}, ob der Block im Zusammenhang sitzt.
          </p>
        )}
        {/* Nur wenn etwas überspringbar ist (U8). */}
        {(proben.length > 0 || auswertung.lektionen.some((l) => l.niveau === 'sicher')) && (
          <p className="abschluss-hinweis">Überspringbare Lektionen bleiben offen, du kannst sie jederzeit trotzdem machen.</p>
        )}
      </div>
    );
  }

  const aufgabe = aufgaben[index];
  const beantworten = (antwort: Antwort) => setAntworten((a) => ({ ...a, [aufgabe.schluessel]: antwort }));
  const weiter = () => {
    const naechster = index + 1;
    if (naechster >= aufgaben.length) return setPhase('ergebnis');
    setIndex(naechster);
    if (!angebotGezeigt && abbruchAnbieten(aufgaben, antworten, naechster, teil1 ? undefined : THEMEN_OHNE_TREFFER_BLOCK)) {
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
      {!beantwortet && index < 3 && (
        <p className="einstufung-trost">Überspringen ist völlig in Ordnung. Je ehrlicher du antwortest, desto besser passt das Ergebnis.</p>
      )}
      <button type="button" className="knopf knopf-hell" onClick={() => setPhase('ergebnis')}>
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
        {/* Schmaler Balken: wie weit die Einstufung ist (U8). Die Zahl steht schon darüber, darum nur für Sehende. */}
        <div className="einstufung-balken" aria-hidden="true">
          <span style={{ width: `${Math.round((index / aufgaben.length) * 100)}%` }} />
        </div>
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
function CodeAufgabe({ aufgabe, pyZustand, onAntwort, fuss }: AufgabeProps) {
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
          <p className="einstufung-versuche">Die Versuche sind aufgebraucht. Kein Problem: Das Thema kommt in der Lektion dran.</p>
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
