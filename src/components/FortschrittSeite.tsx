// „Dein Fortschritt“: sichern, laden, Fehlerprotokoll einsehen, zurücksetzen. Eigene Seite statt Startseiten-Ende,
// damit die Startseite sich ums Lernen kümmert.
import { useState } from 'react';
import { dauerText } from '../lib/einstufung';
import { istNeu, sicherungFaellig, type Fortschritt, type SpeicherSchutz } from '../lib/fortschritt';
import type { Lektion } from '../lib/lektion';
import { lernpfadStand } from '../lib/lernweg';
import { ladeProtokoll, type ProtokollEintrag } from '../lib/protokoll';
import { HalteKnopf } from './HalteKnopf';
import { ImportKnopf } from './ImportKnopf';

const PROTOKOLL_ART: Record<ProtokollEintrag['art'], string> = {
  app: 'Fehler der App',
  'python-laden': 'Python nicht geladen',
  fehlversuch: 'Fehlversuch',
};

/** Wo ein Eintrag entstand, mit Titeln statt IDs. */
function ort(e: ProtokollEintrag, lektionen: Lektion[]): string {
  if (!e.lektion) return '';
  const lektion = lektionen.find((l) => l.id === e.lektion);
  const titel = lektion?.titel ?? e.lektion;
  if (e.einstufung) return ` in der Einstufung („${titel}“)`;
  const schritt = lektion?.schritte.find((s) => s.slug === e.schritt)?.titel ?? e.schritt;
  return ` in „${titel}“${schritt ? `, Schritt „${schritt}“` : ''}`;
}

/** Was im Fehlerprotokoll steht, offen einsehbar: Es geht mit jedem Export weiter. */
function ProtokollEinblick({ eintraege, lektionen }: { eintraege: ProtokollEintrag[]; lektionen: Lektion[] }) {
  return (
    <details className="protokoll-einblick">
      <summary>
        Fehlerprotokoll ansehen ({eintraege.length} {eintraege.length === 1 ? 'Eintrag' : 'Einträge'})
      </summary>
      {eintraege.length === 0 ? (
        <p>Noch leer.</p>
      ) : (
        <ol reversed>
          {eintraege
            .slice(-20)
            .reverse()
            .map((e) => (
              <li key={`${e.zeit}-${e.art}-${e.schritt ?? ''}`}>
                <span className="protokoll-zeit">{new Date(e.zeit).toLocaleString('de-DE', { dateStyle: 'short', timeStyle: 'short' })}</span>{' '}
                <strong>{PROTOKOLL_ART[e.art]}</strong>
                {ort(e, lektionen)}: {e.meldung || e.status}
              </li>
            ))}
        </ol>
      )}
      {eintraege.length > 20 && <p>Angezeigt werden die letzten 20.</p>}
    </details>
  );
}

/** Lernstand oben auf der Seite (F127): je Etappe abgeschlossen von allen, dazu die aktive Lernzeit. */
function DeinStand({ fortschritt, lektionen }: { fortschritt: Fortschritt; lektionen: Lektion[] }) {
  const stand = lernpfadStand(fortschritt, lektionen);
  const sekunden = Object.values(fortschritt.lektionen).reduce(
    (summe, l) => summe + Object.values(l.schritte).reduce((s, st) => s + (st.aktivSek ?? 0), 0),
    0,
  );
  return (
    <section className="fortschritt-box dein-stand" aria-labelledby="stand-titel">
      <h2 id="stand-titel">Dein Stand</h2>
      <ul className="stand-liste">
        {stand.proEtappe.map((e) => (
          <li key={e.etappe.nummer} className={e.erreicht ? 'stand-etappe erreicht' : 'stand-etappe'}>
            <span className="stand-name">
              Etappe {e.etappe.nummer}: {e.etappe.titel}
            </span>
            <span className="stand-wert">
              {e.erreicht ? '✓ geschafft' : `${e.fertig} von ${e.gesamt} Lektionen`}
              {!e.erreicht && e.perEinstufung > 0 && `, ${e.perEinstufung} überspringbar`}
            </span>
            {/* Balken pro Etappe wie im Lernpfad (UX-22). */}
            <span className="balken stand-balken" aria-hidden="true">
              <span style={{ width: `${((e.fertig + e.perEinstufung) / Math.max(1, e.gesamt)) * 100}%` }} />
            </span>
          </li>
        ))}
      </ul>
      {sekunden >= 60 && <p className="stand-zeit">Aktive Lernzeit bisher: {dauerText(sekunden / 60)}</p>}
    </section>
  );
}

interface Props {
  fortschritt: Fortschritt;
  lektionen: Lektion[];
  onExport: () => void;
  onExportAuswertung: () => void;
  /** Ob der Browser den Speicher dauerhaft hält (F42); null, solange nicht gefragt. */
  speicherSchutz?: SpeicherSchutz | null;
  onImport: (datei: File) => void;
  onZuruecksetzen: () => void;
}

export function FortschrittSeite({ fortschritt, lektionen, onExport, onExportAuswertung, speicherSchutz, onImport, onZuruecksetzen }: Props) {
  const [bestaetigen, setBestaetigen] = useState(false);
  const faellig = sicherungFaellig(fortschritt);
  // Erster Besuch: nichts zu sichern, aber vielleicht ein Stand von einem anderen Gerät.
  const neu = istNeu(fortschritt);
  const protokoll = ladeProtokoll();
  return (
    <div className="fortschritt-seite">
      <h1>Dein Fortschritt</h1>
      <p className="seite-lead">Er liegt nur in diesem Browser. Mit einer Sicherung als Datei geht nichts verloren, und du kannst auf einem anderen Gerät weitermachen.</p>

      {!neu && <DeinStand fortschritt={fortschritt} lektionen={lektionen} />}

      <section className="fortschritt-box" aria-labelledby="sichern-titel">
        <div className="box-kopf">
          <h2 id="sichern-titel">Sichern und laden</h2>
          {!neu && (
            <span className={faellig || !fortschritt.gesichertAm ? 'stand-marke stand-marke-offen' : 'stand-marke stand-marke-ok'}>
              {fortschritt.gesichertAm
                ? faellig
                  ? 'Neues seit der letzten Sicherung'
                  : `Gesichert am ${new Date(fortschritt.gesichertAm).toLocaleDateString('de-DE')}`
                : 'Noch nicht gesichert'}
            </span>
          )}
        </div>
        {/* Stand als Marke, darunter je ein kurzer Satz (F102). */}
        {(neu || faellig) && (
          <p className="sicherung">
            {neu ? 'Noch nichts zu sichern. Schon auf einem anderen Gerät gelernt? Dann lade die Datei mit „Importieren“.' : 'Exportiere ihn, damit nichts verloren geht.'}
          </p>
        )}
        {speicherSchutz === 'dauerhaft' && <p className="start-hinweis speicher-hinweis">Dieser Browser hält den Speicher dauerhaft.</p>}
        {speicherSchutz === 'fluechtig' && (
          <p className="start-hinweis speicher-hinweis">Dieser Browser darf den Speicher löschen, Safari etwa nach sieben Tagen ohne Besuch.</p>
        )}
        <div className="abschluss-knoepfe">
          {!neu && (
            <button type="button" className={faellig ? 'knopf knopf-weiter' : 'knopf knopf-hell'} onClick={onExport}>
              Sicherung exportieren
            </button>
          )}
          <ImportKnopf className="knopf knopf-hell" onImport={onImport}>
            Importieren
          </ImportKnopf>
        </div>
        <p className="start-hinweis">Die Datei enthält deinen Lernstand mit der Zeit pro Schritt. Verschickt wird nichts.</p>
      </section>

      <section className="fortschritt-box" aria-labelledby="auswertung-titel">
        <h2 id="auswertung-titel">Für die Auswertung</h2>
        <p>Für den Pilot oder eine Fehlermeldung. Die Datei enthält zusätzlich zur Sicherung:</p>
        <ul className="box-liste">
          <li>Browser und Fenstergröße</li>
          <li>Fehlermeldungen und deinen Code bei Fehlversuchen</li>
        </ul>
        {!neu && (
          <div className="abschluss-knoepfe">
            <button type="button" className="knopf knopf-hell" onClick={onExportAuswertung}>
              Für die Auswertung exportieren
            </button>
          </div>
        )}
        <ProtokollEinblick eintraege={protokoll} lektionen={lektionen} />
      </section>

      {!neu && (
        <section className="fortschritt-box" aria-labelledby="neu-titel">
          <h2 id="neu-titel">Neu anfangen</h2>
          {bestaetigen ? (
            <div className="zuruecksetzen-frage" role="alertdialog" aria-labelledby="zuruecksetzen-titel" aria-describedby="zuruecksetzen-text">
              <h3 id="zuruecksetzen-titel">Fortschritt wirklich zurücksetzen?</h3>
              <p id="zuruecksetzen-text">
                Gelöscht werden alle Lektionen, Wiederholungskarten, Niveaus, die Einstufung und das Fehlerprotokoll in diesem
                Browser. Das lässt sich nicht rückgängig machen. Willst du ihn später wiederhaben, exportiere ihn vorher. Zum
                Löschen den roten Knopf 2 Sekunden gedrückt halten, mit der Tastatur die Leertaste.
              </p>
              <div className="abschluss-knoepfe">
                <button type="button" className="knopf knopf-hell" onClick={onExport}>
                  Erst exportieren
                </button>
                <HalteKnopf
                  text="Gedrückt halten: Fortschritt löschen"
                  haltenText="Halten … gleich gelöscht"
                  beschreibung="zuruecksetzen-text"
                  onFertig={() => {
                    setBestaetigen(false);
                    onZuruecksetzen();
                  }}
                />
                <button type="button" className="knopf knopf-hell" autoFocus onClick={() => setBestaetigen(false)}>
                  Abbrechen
                </button>
              </div>
            </div>
          ) : (
            <>
              <p>Löscht alles in diesem Browser und startet wieder beim ersten Besuch.</p>
              <div className="abschluss-knoepfe">
                {/* Die einzige Aktion, die alles löscht, sieht auch so aus (UX-23). */}
                <button type="button" className="knopf knopf-gefahr-leise" onClick={() => setBestaetigen(true)}>
                  Fortschritt zurücksetzen …
                </button>
              </div>
            </>
          )}
        </section>
      )}
    </div>
  );
}
