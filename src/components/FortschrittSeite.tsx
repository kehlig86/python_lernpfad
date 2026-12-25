// „Dein Fortschritt“: sichern, laden, Fehlerprotokoll einsehen, zurücksetzen. Eigene Seite statt Startseiten-Ende,
// damit die Startseite sich ums Lernen kümmert.
import { useState } from 'react';
import { istNeu, sicherungFaellig, type Fortschritt, type SpeicherSchutz } from '../lib/fortschritt';
import type { Lektion } from '../lib/lektion';
import { ladeProtokoll, type ProtokollEintrag } from '../lib/protokoll';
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

      <section className="fortschritt-box" aria-labelledby="sichern-titel">
        <h2 id="sichern-titel">Sichern und laden</h2>
        <p className={faellig ? 'sicherung sicherung-faellig' : 'sicherung'}>
          {neu
            ? 'Noch nichts zu sichern. Hast du schon auf einem anderen Gerät gelernt? Dann lade die Datei mit „Importieren“.'
            : fortschritt.gesichertAm
            ? `Zuletzt gesichert am ${new Date(fortschritt.gesichertAm).toLocaleDateString('de-DE')}.${faellig ? ' Seitdem ist Neues dazugekommen.' : ''}`
            : 'Noch nicht gesichert.'}
          {faellig && ' Exportiere ihn, damit nichts verloren geht.'}
        </p>
        {speicherSchutz === 'dauerhaft' && <p className="start-hinweis speicher-hinweis">Dieser Browser hält den Speicher dauerhaft und löscht ihn nicht von selbst.</p>}
        {speicherSchutz === 'fluechtig' && (
          <p className="start-hinweis speicher-hinweis">
            Dieser Browser darf den Speicher von selbst löschen, Safari etwa nach sieben Tagen ohne Besuch. Sichere darum regelmäßig.
          </p>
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
        <p className="start-hinweis">
          Die Sicherung enthält deinen Lernstand mit der Zeit pro Schritt. Verschickt wird nichts, nur die Datei, die du selbst
          weitergibst.
        </p>
      </section>

      <section className="fortschritt-box" aria-labelledby="auswertung-titel">
        <h2 id="auswertung-titel">Für die Auswertung</h2>
        <p className="start-hinweis">
          Für den Pilot oder eine Fehlermeldung: Diese Datei enthält zusätzlich deinen Browser mit Fenstergröße und das
          Fehlerprotokoll, also Fehlermeldungen und deinen Code bei Fehlversuchen. Das hilft, Probleme im Kurs zu finden.
          Importieren lässt sie sich genauso.
        </p>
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
                Browser. Das lässt sich nicht rückgängig machen. Willst du ihn später wiederhaben, exportiere ihn vorher.
              </p>
              <div className="abschluss-knoepfe">
                <button type="button" className="knopf knopf-hell" onClick={onExport}>
                  Erst exportieren
                </button>
                <button
                  type="button"
                  className="knopf knopf-gefahr"
                  onClick={() => {
                    setBestaetigen(false);
                    onZuruecksetzen();
                  }}
                >
                  Ja, Fortschritt löschen
                </button>
                <button type="button" className="knopf knopf-hell" autoFocus onClick={() => setBestaetigen(false)}>
                  Abbrechen
                </button>
              </div>
            </div>
          ) : (
            <>
              <p>Löscht alles in diesem Browser und startet wieder beim ersten Besuch.</p>
              <div className="abschluss-knoepfe">
                <button type="button" className="knopf knopf-hell" onClick={() => setBestaetigen(true)}>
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
