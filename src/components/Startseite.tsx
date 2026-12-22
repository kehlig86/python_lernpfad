import { useState } from 'react';
import { sicherungFaellig, type Fortschritt } from '../lib/fortschritt';
import { geschaetzteMinuten, istUeberspringbar, type EinstufungsAufgabe } from '../lib/einstufung';
import { NIVEAUS, sichtbareSchritte, type Lektion, type Niveau } from '../lib/lektion';
import { kursStand, kursStandText, lehrplan } from '../lib/lehrplan';
import { lektionsNiveau, NIVEAU_INFO } from '../lib/niveau';
import { ladeProtokoll, type ProtokollEintrag } from '../lib/protokoll';
import { angelegteKarten, faelligeKarten } from '../lib/wiederholung';
import { Einleitung } from './Einleitung';

interface Props {
  fortschritt: Fortschritt;
  lektionen: Lektion[];
  onNiveau: (niveau: Niveau) => void;
  onOeffne: (id: string) => void;
  onWiederholen: (alle: boolean) => void;
  /** Aufgaben des Einstufungstests; null, solange er noch nicht freigeschaltet ist. */
  einstufung: EinstufungsAufgabe[] | null;
  onEinstufung: () => void;
  onExport: () => void;
  onZuruecksetzen: () => void;
}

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

/** Fortschritt sichern oder komplett zurücksetzen. Löschen nur nach Rückfrage, mit Hinweis auf den Export. */
function FortschrittVerwalten({ fortschritt, lektionen, onZuruecksetzen, onExport }: {
  fortschritt: Fortschritt;
  lektionen: Lektion[];
  onZuruecksetzen: () => void;
  onExport: () => void;
}) {
  const [bestaetigen, setBestaetigen] = useState(false);
  const faellig = sicherungFaellig(fortschritt);
  const protokoll = ladeProtokoll();
  return (
    <section className="start-abschnitt fortschritt-box" aria-labelledby="fortschritt-titel">
      <h2 id="fortschritt-titel">Dein Fortschritt</h2>
      <p>
        Er liegt nur in diesem Browser. Mit einem Export sicherst du ihn als Datei und kannst ihn auf einem anderen Gerät
        importieren.
      </p>
      <p className={faellig ? 'sicherung sicherung-faellig' : 'sicherung'}>
        {fortschritt.gesichertAm
          ? `Zuletzt gesichert am ${new Date(fortschritt.gesichertAm).toLocaleDateString('de-DE')}.${faellig ? ' Seitdem ist Neues dazugekommen.' : ''}`
          : 'Noch nicht gesichert.'}
        {faellig && ' Exportiere ihn, damit nichts verloren geht.'}
      </p>
      <p className="start-hinweis">
        Die Exportdatei enthält auch die Zeit pro Schritt, deinen Browser mit Fenstergröße und ein Fehlerprotokoll:
        Fehlermeldungen und deinen Code bei Fehlversuchen. Das hilft, Probleme im Kurs zu finden. Verschickt wird nichts,
        nur die Datei, die du selbst weitergibst.
      </p>
      <ProtokollEinblick eintraege={protokoll} lektionen={lektionen} />
      {bestaetigen ? (
        <div className="zuruecksetzen-frage" role="alertdialog" aria-labelledby="zuruecksetzen-titel" aria-describedby="zuruecksetzen-text">
          <h3 id="zuruecksetzen-titel">Fortschritt wirklich zurücksetzen?</h3>
          <p id="zuruecksetzen-text">
            Gelöscht werden alle Lektionen, Wiederholungskarten, Niveaus, die Einstufung und das Fehlerprotokoll in diesem Browser. Das lässt sich
            nicht rückgängig machen. Willst du ihn später wiederhaben, exportiere ihn vorher.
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
            <button type="button" className="knopf-text" autoFocus onClick={() => setBestaetigen(false)}>
              Abbrechen
            </button>
          </div>
        </div>
      ) : (
        <div className="abschluss-knoepfe">
          <button type="button" className={faellig ? 'knopf knopf-weiter' : 'knopf knopf-hell'} onClick={onExport}>
            Exportieren
          </button>
          <button type="button" className="knopf knopf-hell" onClick={() => setBestaetigen(true)}>
            Fortschritt zurücksetzen …
          </button>
        </div>
      )}
    </section>
  );
}

function datumText(tag: string): string {
  const [j, m, d] = tag.split('-').map(Number);
  return new Date(j, m - 1, d).toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long' });
}

export function Startseite({ fortschritt, lektionen, onNiveau, onOeffne, onWiederholen, einstufung, onEinstufung, onZuruecksetzen, onExport }: Props) {
  const niveau = fortschritt.niveau ?? 'einstieg';
  const zuletzt = lektionen.find((l) => l.id === fortschritt.zuletzt);
  const ersteOffene = lektionen.find((l) => !fortschritt.lektionen[l.id]?.abgeschlossenAm) ?? lektionen[0];
  const weiterMit = zuletzt && !fortschritt.lektionen[zuletzt.id]?.abgeschlossenAm ? zuletzt : ersteOffene;
  const faellig = faelligeKarten(fortschritt, lektionen);
  const angelegt = angelegteKarten(fortschritt, lektionen);
  const verfuegbar = new Map(lektionen.map((l) => [l.id, l]));

  const status = (l: Lektion) => {
    const stand = fortschritt.lektionen[l.id];
    const schritte = sichtbareSchritte(l, lektionsNiveau(l, fortschritt));
    const erledigt = schritte.filter((s) => stand?.schritte[s.slug]?.erledigt).length;
    if (stand?.abgeschlossenAm) return { text: 'abgeschlossen', art: 'fertig', anteil: 1 };
    if (erledigt) return { text: `${erledigt} von ${schritte.length} Schritten`, art: 'laeuft', anteil: erledigt / schritte.length };
    if (istUeberspringbar(l, fortschritt.einstufung)) return { text: 'überspringbar', art: 'ueberspringbar', anteil: 0 };
    return { text: `ca. ${l.dauerMin} Min`, art: 'offen', anteil: 0 };
  };

  return (
    <div className="start">
      <section className="start-kopf">
        <h1>Python als Grundlage für deine Robot-Tests</h1>
        <p className="start-lead">
          Hier lernst du in kleinen Schritten, eigene Tests zu schreiben: erst Python, dann Robot Framework. Python ist die
          Sprache, die unter Robot Framework arbeitet. Wer sie ein bisschen versteht, versteht auch, was im Test passiert
          und warum er rot wird. Vorkenntnisse brauchst du keine.
        </p>
        <p className="start-stand">{kursStandText(kursStand(lektionen))}</p>
        {weiterMit && (
          <button type="button" className="knopf knopf-weiter knopf-gross" onClick={() => onOeffne(weiterMit.id)}>
            {fortschritt.lektionen[weiterMit.id] ? 'Weiter mit' : 'Starten mit'}: {weiterMit.titel}
          </button>
        )}
        <Einleitung ersterBesuch={Object.keys(fortschritt.lektionen).length === 0} einstufungDa={!!einstufung} />
      </section>

      <section className="start-abschnitt" aria-labelledby="niveau-titel">
        <h2 id="niveau-titel">Wie steigst du ein?</h2>
        {einstufung ? (
          <>
            <div className="einstufung-box">
              <div>
                <h3>Einstufung: Was kannst du schon?</h3>
                <p>
                  {einstufung.length} kurze Aufgaben, etwa {geschaetzteMinuten(einstufung)} Minuten. Danach siehst du, welche
                  Lektionen du überspringen kannst, und jede Lektion startet auf dem passenden Niveau.
                </p>
                {fortschritt.eingestuftAm && (
                  <p className="start-hinweis">Zuletzt eingestuft am {new Date(fortschritt.eingestuftAm).toLocaleDateString('de-DE')}.</p>
                )}
              </div>
              <button type="button" className="knopf knopf-hell" onClick={onEinstufung}>
                {fortschritt.eingestuftAm ? 'Einstufung wiederholen' : 'Einstufung starten'}
              </button>
            </div>
            <p className="start-hinweis">
              Oder wähle selbst. Das gilt für alle Lektionen, die die Einstufung nicht festlegt. Pro Lektion kannst du es in der
              Seitenleiste ändern.
            </p>
          </>
        ) : (
          <p className="start-hinweis">
            Gilt für alle Lektionen. Pro Lektion kannst du es in der Seitenleiste ändern. Später stellt der Einstufungstest
            das automatisch ein.
          </p>
        )}
        <div className="niveau-karten" role="radiogroup" aria-labelledby="niveau-titel">
          {NIVEAUS.map((n) => {
            const info = NIVEAU_INFO[n];
            return (
              <label key={n} className={n === niveau ? 'niveau-karte gewaehlt' : 'niveau-karte'}>
                <input type="radio" name="niveau-allgemein" value={n} checked={n === niveau} onChange={() => onNiveau(n)} />
                <span className="niveau-karte-name">{info.name}</span>
                <span className="niveau-karte-fuer">„{info.fuerWen}“</span>
                <span className="niveau-karte-text">{info.beschreibung}</span>
                <ul>
                  {info.merkmale.map((m) => (
                    <li key={m}>{m}</li>
                  ))}
                </ul>
              </label>
            );
          })}
        </div>
      </section>

      <section className="start-abschnitt wiederholung-box" aria-labelledby="wdh-titel">
        <h2 id="wdh-titel">Wiederholung</h2>
        {angelegt.length === 0 ? (
          <p>Nach jeder abgeschlossenen Lektion kommen kurze Wiederholungskarten dazu. Sie kommen in wachsenden Abständen wieder.</p>
        ) : (
          <div className="wiederholung-zeile">
            <p>
              {faellig.length
                ? `${faellig.length} ${faellig.length === 1 ? 'Karte ist' : 'Karten sind'} fällig.`
                : `Heute ist nichts fällig. Nächste Karte am ${datumText(angelegt[0].stand.faellig)}.`}
            </p>
            {faellig.length ? (
              <button type="button" className="knopf knopf-weiter" onClick={() => onWiederholen(false)}>
                Jetzt wiederholen
              </button>
            ) : (
              <button type="button" className="knopf knopf-hell" onClick={() => onWiederholen(true)}>
                Trotzdem üben ({angelegt.length})
              </button>
            )}
          </div>
        )}
      </section>

      <section className="start-abschnitt" aria-labelledby="pfad-titel">
        <h2 id="pfad-titel">Lernpfad</h2>
        {lehrplan.bloecke.map((block) => (
          <div key={`${block.stufe}-${block.block}`} className="pfad-block">
            <h3>
              Stufe {block.stufe}, Block {block.block}: {block.titel}
            </h3>
            <ol className="pfad-liste">
              {block.lektionen.map((plan, i) => {
                const l = verfuegbar.get(plan.id);
                if (!l) {
                  return (
                    <li key={plan.id} className="pfad-zeile geplant">
                      <span className="pfad-nr">{i + 1}</span>
                      <span className="pfad-titel">{plan.titel}</span>
                      <span className="pfad-status">geplant</span>
                    </li>
                  );
                }
                const st = status(l);
                return (
                  <li key={plan.id}>
                    <button type="button" className={`pfad-zeile pfad-${st.art}`} onClick={() => onOeffne(l.id)}>
                      <span className="pfad-nr">{st.art === 'fertig' ? '✓' : i + 1}</span>
                      <span className="pfad-titel">{l.titel}</span>
                      <span className="pfad-status">{st.text}</span>
                      <span className="pfad-balken" aria-hidden="true">
                        <span style={{ width: `${st.anteil * 100}%` }} />
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>
          </div>
        ))}
        <div className="pfad-block">
          <h3>Stufe 2: Robot Framework</h3>
          <p className="start-hinweis">Folgt nach Stufe 1: Tests schreiben, Selektoren, Testdesign, eigene Python-Libraries.</p>
        </div>
      </section>

      <FortschrittVerwalten fortschritt={fortschritt} lektionen={lektionen} onZuruecksetzen={onZuruecksetzen} onExport={onExport} />
    </div>
  );
}
