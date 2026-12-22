// Startseite in zwei Zuständen: Beim ersten Besuch geht es um eine Entscheidung (Wo fängst du an?) und den Weg,
// danach um „Weiter, wo du warst“.
import { ablauf } from '../lib/ablauf';
import { geschaetzteMinuten, istUeberspringbar, type EinstufungsAufgabe } from '../lib/einstufung';
import { istNeu, sicherungFaellig, type Fortschritt } from '../lib/fortschritt';
import { STUFE_1_BLOECKE, ZIELBILD } from '../lib/kurs';
import { sichtbareSchritte, type Lektion } from '../lib/lektion';
import { lektionsNiveau, NIVEAU_INFO } from '../lib/niveau';
import { angelegteKarten, faelligeKarten } from '../lib/wiederholung';
import { ImportKnopf } from './ImportKnopf';
import { WegFortschritt, WegUeberblick } from './Weg';

interface Props {
  fortschritt: Fortschritt;
  lektionen: Lektion[];
  /** Aufgaben des Einstufungstests; null, solange er noch nicht freigeschaltet ist. */
  einstufung: EinstufungsAufgabe[] | null;
  onOeffne: (id: string) => void;
  onLektion1: () => void;
  onEinstufung: () => void;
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

function StartNeu({ fortschritt, lektionen, einstufung, onOeffne, onLektion1, onEinstufung, onImport }: Props) {
  const erste = lektionen[0];
  return (
    <div className="start">
      <section className="start-held">
        <div className="start-held-text">
          <h1>Von null zum eigenen Robot-Test</h1>
          <p className="start-lead">
            Ein geführter Lernweg in die Testautomatisierung. Erst lernst du Python, die Sprache hinter Robot Framework. Dann
            schreibst du Robot-Tests selbst, bis zu deinem ersten echten Test für die Testsuite des Teams.
          </p>
          <ul className="start-fakten">
            <li>
              <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="4" width="18" height="13" rx="2" />
                <path d="M8 21h8M12 17v4" />
              </svg>
              Im Browser, nichts zu installieren
            </li>
            <li>
              <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="9" />
                <path d="M12 7v5l3 2" />
              </svg>
              Kleine Lektionen, etwa 25 Minuten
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
          <figcaption>Dein Ziel: Tests wie diesen selbst schreiben, verstehen und reparieren, auch wenn einer rot wird.</figcaption>
        </figure>
      </section>

      <section className="start-abschnitt" aria-labelledby="wahl-titel">
        <h2 id="wahl-titel">Wo fängst du an?</h2>
        <div className="start-wahl">
          <div className="wahl-karte wahl-karte-haupt">
            <h3>Ich fange bei null an</h3>
            <p>Du startest mit Lektion 1 auf dem Niveau Einstieg: ausführliche Erklärungen, Tipps sofort. Die meisten fangen hier an.</p>
            <button type="button" className="knopf knopf-weiter knopf-gross" onClick={onLektion1}>
              Mit Lektion 1 starten
            </button>
            <p className="wahl-fuss">
              Lektion 1: {erste.titel}, etwa {erste.dauerMin} Minuten
            </p>
          </div>
          <div className="wahl-karte">
            <h3>Ich kenne schon etwas</h3>
            {einstufung ? (
              <p>Die Einstufung zeigt dir in etwa {geschaetzteMinuten(einstufung)} Minuten, was du überspringen kannst. Jede Lektion startet danach auf deinem Niveau.</p>
            ) : (
              <p>Wähle selbst, auf welchem Niveau du startest. Pro Lektion kannst du es jederzeit ändern.</p>
            )}
            <button type="button" className="knopf knopf-hell knopf-gross" onClick={onEinstufung}>
              {einstufung ? 'Zur Einstufung' : 'Niveau wählen'}
            </button>
            {einstufung && <p className="wahl-fuss">{einstufung.length} kurze Aufgaben. „Weiß ich nicht“ ist eine gute Antwort.</p>}
          </div>
        </div>
      </section>

      <WegUeberblick
        fortschritt={fortschritt}
        lektionen={lektionen}
        onOeffne={onOeffne}
        einstufungMinuten={einstufung ? geschaetzteMinuten(einstufung) : null}
      />

      <p className="start-fuss">
        Dein Fortschritt bleibt in diesem Browser.{' '}
        <ImportKnopf className="knopf-link" onImport={onImport}>
          Fortschritt von einem anderen Gerät laden
        </ImportKnopf>
      </p>
    </div>
  );
}

/** Die Lektion für „Weiter“: zuletzt geöffnet und offen, sonst die erste offene, die nicht überspringbar ist. */
function naechsteLektion(f: Fortschritt, lektionen: Lektion[]): Lektion | undefined {
  const offen = (l: Lektion) => !f.lektionen[l.id]?.abgeschlossenAm;
  const zuletzt = lektionen.find((l) => l.id === f.zuletzt);
  if (zuletzt && offen(zuletzt)) return zuletzt;
  return lektionen.find((l) => offen(l) && !istUeberspringbar(l, f.einstufung, lektionen)) ?? lektionen.find(offen);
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
  const begonnen = !!stand;
  return (
    <div className="weiter-karte">
      <p className="weiter-ort" id="weiter-titel">
        {begonnen ? 'Weiter, wo du warst' : 'Als Nächstes'}
      </p>
      <h1>{lektion.titel}</h1>
      <p className="weiter-meta">
        Block {lektion.block}, Lektion {nr}, Niveau {NIVEAU_INFO[niveau].name}.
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
  const { fortschritt, lektionen, einstufung, onOeffne, onEinstufung, onNiveau, onWiederholen, onExport } = props;
  const faellig = faelligeKarten(fortschritt, lektionen);
  const angelegt = angelegteKarten(fortschritt, lektionen);
  const sichern = sicherungFaellig(fortschritt);
  return (
    <div className="start">
      <section className="start-weiter" aria-labelledby="weiter-titel">
        <WeiterKarte fortschritt={fortschritt} lektionen={lektionen} onOeffne={onOeffne} />
        {(angelegt.length > 0 || sichern) && (
          <div className="weiter-seite">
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
      <WegFortschritt fortschritt={fortschritt} lektionen={lektionen} onOeffne={onOeffne} onNiveau={onNiveau} onEinstufung={einstufung ? onEinstufung : null} />
    </div>
  );
}

export function Startseite(props: Props) {
  return istNeu(props.fortschritt) ? <StartNeu {...props} /> : <StartZurueck {...props} />;
}
