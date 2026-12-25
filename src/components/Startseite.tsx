// Startseite in zwei Zuständen: Beim ersten Besuch geht es um eine Entscheidung (Wo fängst du an?, drei Wege)
// und daneben den Weg, danach um „Weiter, wo du warst“.
import { useState } from 'react';
import { aenderungenAlsGelesen, aenderungenGesehen, neueAenderungen } from '../lib/aenderungen';
import { ablauf } from '../lib/ablauf';
import { geschaetzteMinuten, type EinstufungsAufgabe, type EinstufungsStufe } from '../lib/einstufung';
import { istNeu, sicherungFaellig, type Fortschritt } from '../lib/fortschritt';
import { STUFE_1_BLOECKE, ZIELBILD } from '../lib/kurs';
import { einfuehrungsLektionen, ersteLektion, naechsteLektion } from '../lib/lernweg';
import { sichtbareSchritte, type Lektion } from '../lib/lektion';
import { lektionsNiveau, NIVEAU_INFO } from '../lib/niveau';
import { angelegteKarten, faelligeKarten } from '../lib/wiederholung';
import { ImportKnopf } from './ImportKnopf';
import { einfuehrungsDauer, StufenDetails, WegFortschritt, WegKurz } from './Weg';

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
  onBlockCheck: ((block: number, stufe: EinstufungsStufe) => void) | null;
  onNiveau: () => void;
  onWiederholen: (alle: boolean) => void;
  onExport: () => void;
  onImport: (datei: File) => void;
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

/** Eine Zeile in „Wo fängst du an?“: ein Satz, den man über sich sagen würde, und der passende Einstieg. */
function WahlZeile({ satz, text, hinweis, fuss, knopf, onClick, haupt = false }: {
  satz: string;
  text: string;
  /** Eigene Zeile unter dem Text, damit sie nicht im Fließtext verschwindet. */
  hinweis?: string;
  fuss: string;
  knopf: string;
  onClick: () => void;
  haupt?: boolean;
}) {
  return (
    <li className={haupt ? 'wahl-zeile wahl-zeile-haupt' : 'wahl-zeile'}>
      <h3>„{satz}“</h3>
      <p>{text}</p>
      {hinweis && (
        <p className="wahl-zeile-hinweis">
          <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M5 5l9 7-9 7z" />
            <path d="M19 5v14" />
          </svg>
          {hinweis}
        </p>
      )}
      <div className="wahl-zeile-fuss">
        <span>{fuss}</span>
        <button type="button" className={haupt ? 'knopf knopf-weiter' : 'knopf knopf-hell'} onClick={onClick}>
          {knopf}
        </button>
      </div>
    </li>
  );
}

function StartNeu({ fortschritt, lektionen, einstufung, onOeffne, onEinfuehrung, onLektion1, onEinstufung, onImport }: Props) {
  const erste = ersteLektion(lektionen);
  const einfuehrung = einfuehrungsLektionen(lektionen);
  const dauer = lektionen.map((l) => l.dauerMin);
  return (
    <div className="start">
      <section className="start-held">
        <div className="start-held-text">
          <h1>Von null zum eigenen Robot-Test</h1>
          <p className="start-lead">
            Am Ende schreibst, startest und reparierst du die Robot-Tests deines Teams selbst. Der Lernpfad führt dich dahin: erst
            Python, die Sprache hinter Robot Framework, dann Robot Framework, bis zu deinem ersten echten Test für die Testsuite des
            Teams.
          </p>
          <ul className="start-fakten">
            <li>
              <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="4" width="18" height="13" rx="2" />
                <path d="M8 21h8M12 17v4" />
              </svg>
              Stufe 1 und 2 komplett im Browser, nichts zu installieren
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
          <figcaption>
            Dein Ziel: Tests wie diesen selbst schreiben, verstehen und reparieren. PASS heißt bestanden; wird ein Test rot (FAIL),
            zeigt das Log, welcher Schritt fehlgeschlagen ist.
          </figcaption>
        </figure>
      </section>

      <div className="start-wahl-weg">
        <section className="start-abschnitt" aria-labelledby="wahl-titel">
          <div className="abschnitt-kopf">
            <h2 id="wahl-titel">Wo fängst du an?</h2>
            <p>Welcher Satz passt am besten zu dir? Bist du unsicher, nimm den ersten.</p>
          </div>
          <ul className="wahl-liste">
            <WahlZeile
              haupt
              satz="Code habe ich noch nie geschrieben."
              text="Drei kurze Lektionen: was ein Programm ist, wie du hier Code ausführst und wie du Fehlermeldungen liest."
              hinweis="Kennst du das schon? Du springst jederzeit zu Lektion 1."
              fuss={`${einfuehrung.length} Lektionen, ${einfuehrungsDauer(einfuehrung, 'je')}`}
              knopf="Mit der Einführung starten"
              onClick={onEinfuehrung}
            />
            <WahlZeile
              satz="Ich habe schon Code gesehen, aber Python ist neu."
              text="Zum Beispiel in Robot-Tests oder in Skripten im Team. Lektion 1 erklärt alles ausführlich und zeigt Tipps sofort."
              fuss={`Lektion 1, etwa ${erste.dauerMin} Minuten`}
              knopf="Mit Lektion 1 starten"
              onClick={onLektion1}
            />
            {einstufung ? (
              <WahlZeile
                satz="Ich kenne Python schon etwas."
                text="Die Einstufung zeigt dir, was du überspringen kannst, und stellt jede Lektion auf dein Niveau."
                fuss={`${einstufung.length} Aufgaben, etwa ${geschaetzteMinuten(einstufung)} Minuten`}
                knopf="Meinen Stand prüfen"
                onClick={onEinstufung}
              />
            ) : (
              <WahlZeile
                satz="Ich kenne Python schon etwas."
                text="Wähle selbst, auf welchem Niveau du startest. Pro Lektion kannst du es jederzeit ändern."
                fuss="Einstieg, Basis oder Sicher"
                knopf="Niveau wählen"
                onClick={onEinstufung}
              />
            )}
          </ul>
        </section>
        <WegKurz lektionen={lektionen} einstufungMinuten={einstufung ? geschaetzteMinuten(einstufung) : null} />
      </div>

      <StufenDetails fortschritt={fortschritt} lektionen={lektionen} onOeffne={onOeffne} />

      <p className="start-fuss">
        Dein Fortschritt liegt nur in diesem Browser. Sichere ihn unter „Fortschritt“, bevor du das Gerät wechselst.{' '}
        <ImportKnopf className="knopf-link" onImport={onImport}>
          Fortschritt von einem anderen Gerät laden
        </ImportKnopf>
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
  const block = STUFE_1_BLOECKE.find((b) => b.block === lektion.block);
  const nr = (block?.lektionen.findIndex((p) => p.id === lektion.id) ?? -1) + 1;
  const ort = lektion.einfuehrung
    ? `Einführung, Lektion ${lektion.nummer} von ${einfuehrungsLektionen(lektionen).length}.`
    : `Block ${lektion.block}, Lektion ${nr}, Niveau ${NIVEAU_INFO[niveau].name}.`;
  const begonnen = !!stand;
  return (
    <div className="weiter-karte">
      <p className="weiter-ort" id="weiter-titel">
        {begonnen ? 'Weiter, wo du warst' : 'Als Nächstes'}
      </p>
      <h1>{lektion.titel}</h1>
      <p className="weiter-meta">
        {ort}
        {begonnen && ` Schritt ${aktivIndex + 1} von ${schritte.length}: ${schritte[aktivIndex].titel}`}
      </p>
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
      <button type="button" className="knopf knopf-weiter knopf-gross" onClick={() => onOeffne(lektion.id)}>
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
                      {faellig.length} {faellig.length === 1 ? 'Karte ist' : 'Karten sind'} fällig. Gut zum Aufwärmen.
                    </p>
                    <button type="button" className="knopf knopf-hell" onClick={() => onWiederholen(false)}>
                      Jetzt wiederholen
                    </button>
                  </>
                ) : (
                  <>
                    <p>Heute ist nichts fällig. Nächste Karte am {datumText(angelegt[0].stand.faellig)}.</p>
                    <button type="button" className="knopf knopf-hell" onClick={() => onWiederholen(true)}>
                      Trotzdem üben ({angelegt.length})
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
