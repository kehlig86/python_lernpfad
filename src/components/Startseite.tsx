// Startseite in zwei Zuständen: Beim ersten Besuch geht es um eine Entscheidung (Wo fängst du an?, drei Wege)
// und daneben den Weg, danach um „Weiter, wo du warst“.
import { useRef, useState } from 'react';
import { aenderungenAlsGelesen, aenderungenGesehen, neueAenderungen } from '../lib/aenderungen';
import { ablauf } from '../lib/ablauf';
import { geschaetzteMinuten, type EinstufungsAufgabe } from '../lib/einstufung';
import { istNeu, sicherungFaellig, type Fortschritt } from '../lib/fortschritt';
import { ZIELBILD } from '../lib/kurs';
import { planBlock } from '../lib/lehrplan';
import { einfuehrungsLektionen, ersteLektion, etappenStand, etappenUmfang, naechsteLektion, restText } from '../lib/lernweg';
import { mitNiveau, sichtbareSchritte, type Lektion } from '../lib/lektion';
import { lektionsNiveau, NIVEAU_INFO } from '../lib/niveau';
import { angelegteKarten, faelligeKarten, KARTEN_PRO_RUNDE, rundeText } from '../lib/wiederholung';
import { ImportKnopf } from './ImportKnopf';
import { vorladenBeiAbsicht } from '../lib/vorladen';
import { Inhalte } from './Inhalte';
import { einfuehrungsDauer, WegFortschritt, WegKurz } from './Weg';

/** Die zwei Meilensteine unter „Dein Ziel“: Etappe und was man danach kann. */
const ZIEL_MEILENSTEINE: [number, string][] = [
  [1, 'Lesen und Bruchstelle finden'],
  [2, 'Selbst schreiben'],
];

interface Props {
  fortschritt: Fortschritt;
  lektionen: Lektion[];
  /** Aufgaben des Einstufungstests; null, solange er noch nicht freigeschaltet ist. */
  einstufung: EinstufungsAufgabe[] | null;
  onOeffne: (id: string) => void;
  onEinfuehrung: () => void;
  onLektion1: () => void;
  onEinstufung: () => void;
  /** Block-Check für einen Block ab 3 starten; null, solange die Einstufung nicht freigeschaltet ist. */
  onBlockCheck: ((block: string) => void) | null;
  onNiveau: () => void;
  onWiederholen: (alle: boolean) => void;
  onExport: () => void;
  onImport: (datei: File) => void;
  /** Ein Fenster auf der Startseite geht auf: Andere Fenster (Glossar) schließen. */
  onFenster: () => void;
}

function datumText(tag: string): string {
  const [j, m, d] = tag.split('-').map(Number);
  return new Date(j, m - 1, d).toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long' });
}

const Haken = () => (
  <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M5 12l5 5 9-10" />
  </svg>
);

/** Eine Zeile in „Wo fängst du an?“: links der Satz, den man über sich sagen würde, und kurz, was kommt;
 *  rechts Dauer und Knopf. So bleibt jede Zeile in wenigen Blicken lesbar. */
function WahlZeile({ satz, text, fuss, knopf, onClick, marke, uhr = true, haupt = false, lektion = false }: {
  satz: string;
  text: string;
  fuss: string;
  knopf: string;
  onClick: () => void;
  /** Kurze Empfehlung über dem Satz, nur beim ersten Weg. */
  marke?: string;
  uhr?: boolean;
  haupt?: boolean;
  /** Knopf öffnet eine Lektion: Lektionsansicht samt Editor schon bei Zeigen oder Fokus nachladen. */
  lektion?: boolean;
}) {
  return (
    <li className={haupt ? 'wahl-zeile wahl-zeile-haupt' : 'wahl-zeile'}>
      <div className="wahl-zeile-inhalt">
        {marke && <span className="wahl-marke">{marke}</span>}
        <h3>„{satz}“</h3>
        <p>{text}</p>
      </div>
      <div className="wahl-zeile-aktion">
        <span className="wahl-dauer">
          {uhr && (
            <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="9" />
              <path d="M12 7v5l3 2" />
            </svg>
          )}
          {fuss}
        </span>
        <button
          type="button"
          className={haupt ? 'knopf knopf-weiter' : 'knopf knopf-hell'}
          onClick={onClick}
          {...(lektion ? vorladenBeiAbsicht : {})}
        >
          {knopf}
        </button>
      </div>
    </li>
  );
}

function StartNeu({ lektionen, einstufung, onEinfuehrung, onLektion1, onEinstufung, onImport, onFenster }: Props) {
  /** Etappe, deren Inhalte im Fenster offen sind. */
  const [inhalte, setInhalte] = useState<number | null>(null);
  const wahl = useRef<HTMLHeadingElement>(null);
  const erste = ersteLektion(lektionen);
  const einfuehrung = einfuehrungsLektionen(lektionen);
  const dauer = lektionen.map((l) => l.dauerMin);
  return (
    <div className="start">
      <section className="start-held">
        <div className="start-held-text">
          <h1>Von null zum eigenen Robot-Test</h1>
          <p className="start-lead">
            Am Ende schreibst, startest und reparierst du die Robot-Tests deines Teams selbst.
          </p>
          <ul className="start-fakten">
            <li>
              <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="4" width="18" height="13" rx="2" />
                <path d="M8 21h8M12 17v4" />
              </svg>
              Etappe 1 bis 3 komplett im Browser, nichts zu installieren
            </li>
            <li>
              <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="9" />
                <path d="M12 7v5l3 2" />
              </svg>
              Lektionen von {Math.min(...dauer)} bis {Math.max(...dauer)} Minuten
            </li>
            <li>
              <Haken />
              Keine Vorkenntnisse nötig
            </li>
          </ul>
        </div>
        <figure className="zielbild">
          {/* Das Ziel steht über dem Beispiel, nicht als Fließtext darunter: Es ist das Versprechen der Seite. */}
          <div className="zielbild-ziel">
            <span className="etappe-marke">Dein Ziel</span>
            <p className="zielbild-satz">Diesen Test schreibst du bald selbst.</p>
            {/* Zwei Meilensteine, beide vom Lehrplan gedeckt: Etappe 1 „Python und erste Tests“ (lesen, Bruchstelle finden), Etappe 2 „Web-Tests schreiben“. */}
            <ol className="zielbild-meilensteine">
              {ZIEL_MEILENSTEINE.map(([nummer, text]) => (
                <li key={nummer}>
                  <span className="zielbild-nummer" aria-hidden="true">{nummer}</span>
                  <span className="zielbild-meilenstein">
                    <strong>{text}</strong>
                    <span>Etappe {nummer}</span>
                  </span>
                  <span className="zielbild-zeit">≈ {etappenUmfang(nummer, lektionen).stunden} Std.</span>
                </li>
              ))}
            </ol>
          </div>
          <div className="zielbild-code">
            <div className="zielbild-kopf">
              <span>{ZIELBILD.datei}</span>
              <span className="zielbild-pass">PASS</span>
            </div>
            <code>
              <span className="zielbild-grau">*** Test Cases ***</span>
              {'\n'}
              <span className="zielbild-test">{ZIELBILD.test}</span>
              {ZIELBILD.schritte.map(([schritt, wert]) => (
                <span key={schritt}>
                  {'\n    '}
                  {schritt}
                  {wert && (
                    <>
                      {'    '}
                      <span className="zielbild-wert">{wert}</span>
                    </>
                  )}
                </span>
              ))}
            </code>
          </div>
          <figcaption>PASS heißt: alle Schritte grün.</figcaption>
        </figure>
      </section>

      <div className="start-wahl-weg">
        <section className="start-abschnitt" aria-labelledby="wahl-titel">
          <div className="abschnitt-kopf">
            <h2 id="wahl-titel" ref={wahl} tabIndex={-1}>
              Wo fängst du an?
            </h2>
            <p>Welcher Satz passt am besten zu dir?</p>
          </div>
          <ul className="wahl-liste">
            <WahlZeile
              haupt
              marke="Im Zweifel hier starten"
              satz="Code habe ich noch nie geschrieben."
              text="Was ein Programm ist, wie du Code ausführst und Fehlermeldungen liest."
              fuss={`${einfuehrungsDauer(einfuehrung)}, überspringbar`}
              knopf="Mit der Einführung starten"
              onClick={onEinfuehrung}
              lektion
            />
            <WahlZeile
              satz="Ich habe schon Code gesehen, aber Python ist neu."
              text="Du überspringst die Einführung. Etappe 1 beginnt bei null mit Python und zeigt Tipps sofort."
              fuss={`etwa ${erste.dauerMin} Minuten für die erste Lektion`}
              knopf="Mit Etappe 1 starten"
              lektion
              onClick={onLektion1}
            />
            {einstufung ? (
              <WahlZeile
                satz="Ich kenne Python schon etwas."
                text="Die Einstufung zeigt, was du überspringen kannst."
                fuss={`${einstufung.length} Aufgaben, etwa ${geschaetzteMinuten(einstufung)} Minuten`}
                knopf="Meinen Stand prüfen"
                onClick={onEinstufung}
              />
            ) : (
              <WahlZeile
                satz="Ich kenne Python schon etwas."
                text="Du wählst dein Niveau selbst und änderst es jederzeit."
                fuss="Einstieg, Basis oder Sicher"
                uhr={false}
                knopf="Niveau wählen"
                onClick={onEinstufung}
              />
            )}
          </ul>
          {/* Gerätewechsel als eigene Zeile, nicht als Link im Fußtext (F94). */}
          <div className="wahl-laden">
            <span>Schon angefangen, auf einem anderen Gerät?</span>
            <ImportKnopf className="knopf knopf-hell" onImport={onImport}>
              Fortschritt laden
            </ImportKnopf>
          </div>
        </section>
        <WegKurz
          lektionen={lektionen}
          einstufungMinuten={einstufung ? geschaetzteMinuten(einstufung) : null}
          onInhalte={(nummer) => {
            onFenster();
            setInhalte(nummer);
          }}
        />
      </div>
      {inhalte !== null && (
        <Inhalte
          start={inhalte}
          lektionen={lektionen}
          onZu={(einstieg) => {
            setInhalte(null);
            if (!einstieg) return;
            wahl.current?.scrollIntoView({ block: 'center' });
            wahl.current?.focus({ preventScroll: true });
          }}
        />
      )}

      <p className="start-fuss">
        Dein Fortschritt liegt nur in diesem Browser. Sichere ihn unter „Fortschritt“, bevor du das Gerät wechselst.
      </p>
    </div>
  );
}

function WeiterKarte({ fortschritt, lektionen, onOeffne }: Pick<Props, 'fortschritt' | 'lektionen' | 'onOeffne'>) {
  const lektion = naechsteLektion(fortschritt, lektionen);
  if (!lektion) {
    return (
      <div className="weiter-karte">
        <p className="weiter-ort" id="weiter-titel">
          Alles geschafft, was es bis jetzt gibt
        </p>
        <h1>Der nächste Block folgt bald</h1>
        <p className="weiter-meta">Bis dahin hält die Wiederholung alles frisch.</p>
      </div>
    );
  }
  const stand = fortschritt.lektionen[lektion.id];
  const niveau = lektionsNiveau(lektion, fortschritt);
  const schritte = sichtbareSchritte(lektion, niveau);
  const { aktivIndex, erledigt } = ablauf(schritte, stand);
  // Ort mit Block-Titel statt Stufen-Nummern (F104, F118), dazu der Stand der Etappe als Marke.
  const block = planBlock(lektion.blockId);
  const nr = lektion.nummer;
  const ort = lektion.einfuehrung
    ? `Einführung, Lektion ${lektion.nummer} von ${einfuehrungsLektionen(lektionen).length}`
    : `${block?.titel}, Lektion ${nr} von ${block?.lektionen.length}`;
  const etappe = !lektion.einfuehrung && block ? etappenStand(block.etappe, fortschritt, lektionen) : null;
  const begonnen = !!stand;
  return (
    <div className="weiter-karte">
      <p className="weiter-ort" id="weiter-titel">
        {begonnen ? 'Weiter, wo du warst' : 'Als Nächstes'}
      </p>
      <h1>{lektion.titel}</h1>
      <p className="weiter-fakten">
        {etappe && (
          <span className="weiter-etappe">
            Etappe {etappe.etappe.nummer}: {etappe.fertig} von {etappe.gesamt}
          </span>
        )}
        <span>{ort}</span>
        <span className="weiter-dauer">
          <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="9" />
            <path d="M12 7v5l3 2" />
          </svg>
          etwa {lektion.dauerMin} Minuten
        </span>
        {mitNiveau(lektion) && <span className="weiter-niveau">Niveau {NIVEAU_INFO[niveau].name}</span>}
      </p>
      {/* Am Anfang eines Blocks: warum er jetzt dran ist und was er mit Robot Framework zu tun hat. */}
      {!begonnen && nr === 1 && !lektion.einfuehrung && block && <p className="weiter-warum">{block.warum}</p>}
      {begonnen && (
        <p className="weiter-meta">
          Schritt {aktivIndex + 1} von {schritte.length}: {schritte[aktivIndex].titel}
          {erledigt > 0 && ` · noch ${restText(Math.max(1, lektion.dauerMin * (1 - erledigt / schritte.length)))}`}
        </p>
      )}
      {begonnen && (
        <div
          className="balken weiter-balken"
          role="progressbar"
          aria-label="Fortschritt in dieser Lektion"
          aria-valuemin={0}
          aria-valuemax={schritte.length}
          aria-valuenow={erledigt}
        >
          <span style={{ width: `${(erledigt / schritte.length) * 100}%` }} />
        </div>
      )}
      <button type="button" className="knopf knopf-weiter knopf-gross" onClick={() => onOeffne(lektion.id)} {...vorladenBeiAbsicht}>
        {begonnen ? `Weiter mit Schritt ${aktivIndex + 1}` : 'Lektion starten'}
      </button>
    </div>
  );
}

function StartZurueck(props: Props) {
  const { fortschritt, lektionen, einstufung, onOeffne, onEinstufung, onBlockCheck, onNiveau, onWiederholen, onExport } = props;
  const faellig = faelligeKarten(fortschritt, lektionen);
  const angelegt = angelegteKarten(fortschritt, lektionen);
  const sichern = sicherungFaellig(fortschritt);
  // Was sich seit dem letzten Besuch geändert hat (O9); einmal gelesen, verschwindet es.
  const [neues, setNeues] = useState(() => neueAenderungen(aenderungenGesehen(), fortschritt.geaendertAm));
  return (
    <div className="start">
      <section className="start-weiter" aria-labelledby="weiter-titel">
        <WeiterKarte fortschritt={fortschritt} lektionen={lektionen} onOeffne={onOeffne} />
        {(angelegt.length > 0 || sichern || neues.length > 0) && (
          <div className="weiter-seite">
            {neues.length > 0 && (
              <section className="neu-karte" aria-labelledby="neu-titel">
                <h2 id="neu-titel">Neu seit deinem letzten Besuch</h2>
                <ul>
                  {neues.flatMap((a) => a.punkte).map((punkt) => (
                    <li key={punkt}>{punkt}</li>
                  ))}
                </ul>
                <button
                  type="button"
                  className="knopf knopf-hell"
                  onClick={() => {
                    aenderungenAlsGelesen();
                    setNeues([]);
                  }}
                >
                  Gelesen
                </button>
              </section>
            )}
            {angelegt.length > 0 && (
              <div className="wdh-karte">
                <h2>Wiederholung</h2>
                {faellig.length ? (
                  <>
                    <p>
                      Zum Aufwärmen: {rundeText(faellig.length)}.
                      {faellig.length > KARTEN_PRO_RUNDE && ` Weitere ${faellig.length - KARTEN_PRO_RUNDE} kommen beim nächsten Mal dran.`}
                    </p>
                    <button type="button" className="knopf knopf-hell" onClick={() => onWiederholen(false)}>
                      Jetzt wiederholen
                    </button>
                  </>
                ) : (
                  <>
                    <p>Heute ist nichts fällig. Nächste Karte am {datumText(angelegt[0].stand.faellig)}.</p>
                    <button type="button" className="knopf knopf-hell" onClick={() => onWiederholen(true)}>
                      Trotzdem üben ({rundeText(angelegt.length)})
                    </button>
                  </>
                )}
              </div>
            )}
            {sichern && (
              <p className="sichern-hinweis">
                {fortschritt.gesichertAm
                  ? `Zuletzt gesichert am ${new Date(fortschritt.gesichertAm).toLocaleDateString('de-DE')}.`
                  : 'Dein Fortschritt ist noch nicht gesichert.'}{' '}
                <button type="button" className="knopf-link" onClick={onExport}>
                  Jetzt sichern
                </button>
              </p>
            )}
          </div>
        )}
      </section>
      <WegFortschritt
        fortschritt={fortschritt}
        lektionen={lektionen}
        onOeffne={onOeffne}
        onNiveau={onNiveau}
        onEinstufung={einstufung ? onEinstufung : null}
        onBlockCheck={onBlockCheck}
      />
    </div>
  );
}

export function Startseite(props: Props) {
  return istNeu(props.fortschritt) ? <StartNeu {...props} /> : <StartZurueck {...props} />;
}
