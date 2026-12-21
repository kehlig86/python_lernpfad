import { useEffect, useRef } from 'react';
import { ABSCHLUSS, ablauf, schrittStand } from '../lib/ablauf';
import type { Fortschritt } from '../lib/fortschritt';
import type { Aktion, StandAenderung } from '../lib/fortschrittReducer';
import { istAufgabe, NIVEAUS, sichtbareSchritte, startFuer, type Lektion, type Niveau, type Schritt, type SchrittTyp } from '../lib/lektion';
import { fehlendesVorwissen } from '../lib/lehrplan';
import { lektionen } from '../lib/lektionen';
import { lektionsNiveau, NIVEAU_INFO, standardNiveau } from '../lib/niveau';
import { pyRunner, type RunnerZustand } from '../lib/pyRunner';
import { faelligeKarten } from '../lib/wiederholung';
import { Abschluss } from './Abschluss';
import { AufgabeSchritt, InfoSchritt, VorhersageSchritt } from './Schritte';

const TYP_NAME: Record<SchrittTyp, string> = {
  info: 'Erklärung',
  vorhersage: 'Ausgabe vorhersagen',
  luecke: 'Lücken füllen',
  bug: 'Fehler finden',
  aendern: 'Code ändern',
  schreiben: 'Selbst schreiben',
  robot: 'Robot Framework',
};

/** Bezeichnung im Niveau: Hat der Startcode Lücken, ist es für dieses Niveau eine Lückenaufgabe. */
function typName(schritt: Schritt, niveau: Niveau): string {
  if (istAufgabe(schritt.typ) && schritt.typ !== 'luecke' && startFuer(schritt, niveau).includes('___')) return 'Lücken füllen';
  return TYP_NAME[schritt.typ];
}

function Lernziele({ ziele }: { ziele: string[] }) {
  return (
    <section className="lernziele" aria-label="Lernziele">
      <h2>Nach dieser Lektion kannst du</h2>
      <ul>
        {ziele.map((z) => (
          <li key={z}>{z}</li>
        ))}
      </ul>
    </section>
  );
}

/** Lektion setzt Wissen aus Lektionen voraus, die noch in Arbeit sind: ehrlich sagen, damit niemand an sich zweifelt. */
function FehlendesVorwissen({ lektion }: { lektion: Lektion }) {
  const fehlend = fehlendesVorwissen(lektion, lektionen);
  if (!fehlend.length) return null;
  return (
    <section className="vorwissen" aria-label="Vorwissen aus Lektionen in Arbeit">
      <h2>Vorwissen aus Lektionen, die noch in Arbeit sind</h2>
      <p>
        {fehlend.map((l) => `„${l.titel}“`).join(', ')}. Kommt dir hier etwas fremd vor, liegt das daran und nicht an dir.
        Die Tipps helfen weiter.
      </p>
    </section>
  );
}

interface Props {
  lektion: Lektion;
  fortschritt: Fortschritt;
  pyZustand: RunnerZustand;
  dispatch: (aktion: Aktion) => void;
  onLernpfad: () => void;
  onWiederholen: () => void;
}

export default function LektionsAnsicht({ lektion, fortschritt, pyZustand, dispatch, onLernpfad, onWiederholen }: Props) {
  useEffect(() => pyRunner.vorbereiten(), []);
  const kopf = useRef<HTMLHeadingElement>(null);

  const stand = fortschritt.lektionen[lektion.id];
  const niveau = lektionsNiveau(lektion, fortschritt);
  const standard = standardNiveau(lektion, fortschritt);
  const schritte = sichtbareSchritte(lektion, niveau);
  const { aktivIndex, erledigt, zeigeAbschluss, gesperrt } = ablauf(schritte, stand);
  const schritt = schritte[aktivIndex];
  const istLetzter = aktivIndex === schritte.length - 1;
  const faelligAndere = faelligeKarten(fortschritt, lektionen, lektion.id).length;

  // Nach jedem Schrittwechsel steht der Fokus auf der Überschrift: Tastatur und Screenreader starten oben.
  useEffect(() => kopf.current?.focus({ preventScroll: true }), [aktivIndex, schritt?.slug]);

  const geheZu = (ziel: number | typeof ABSCHLUSS) => {
    dispatch({ typ: 'gehe-zu', lektion, schritte, ziel });
    window.scrollTo({ top: 0 });
  };

  const weiter = () => {
    if (schritt.typ === 'info' || schritt.typ === 'robot') {
      dispatch({ typ: 'schritt', lektion, slug: schritt.slug, aenderung: { erledigt: true, versuche: 1 } });
    }
    geheZu(istLetzter ? ABSCHLUSS : aktivIndex + 1);
  };

  const schrittProps = {
    schritt,
    stand: schrittStand(stand, schritt.slug),
    niveau,
    pyZustand,
    weiterText: istLetzter ? 'Lektion abschließen' : `Weiter zu Schritt ${aktivIndex + 2}`,
    onStand: (aenderung: StandAenderung) => dispatch({ typ: 'schritt', lektion, slug: schritt.slug, aenderung }),
    onWeiter: weiter,
  };

  return (
    <div className="rumpf">
      <aside className="seite">
        <button type="button" className="zurueck" onClick={onLernpfad}>
          ‹ Lernpfad
        </button>
        <div className="lektion-karte">
          <span className="lektion-ort">
            Stufe {lektion.stufe}, Block {lektion.block}: {lektion.blockTitel}
          </span>
          <span className="lektion-titel">{lektion.titel}</span>
          <span className="lektion-meta">ca. {lektion.dauerMin} Min</span>
        </div>

        <label className="niveau-wahl">
          <span>Niveau dieser Lektion</span>
          <select
            value={stand?.niveau ?? ''}
            onChange={(e) => dispatch({ typ: 'lektions-niveau', lektion, niveau: (e.target.value || undefined) as Niveau | undefined })}
          >
            <option value="">
              {standard.quelle === 'einstufung' ? 'Laut Einstufung' : 'Allgemein'}: {NIVEAU_INFO[standard.niveau].name}
            </option>
            {NIVEAUS.map((n) => (
              <option key={n} value={n}>
                {NIVEAU_INFO[n].name}
              </option>
            ))}
          </select>
        </label>

        <ol className="schritt-liste" aria-label="Schritte dieser Lektion">
          {schritte.map((s, i) => {
            const st = schrittStand(stand, s.slug);
            const zu = gesperrt(i);
            const aktuell = !zeigeAbschluss && i === aktivIndex;
            const markerArt = st.erledigt ? 'erledigt' : aktuell ? 'aktiv' : zu ? 'gesperrt' : 'offen';
            return (
              <li key={s.slug}>
                <button
                  type="button"
                  className="schritt-knopf"
                  aria-current={aktuell ? 'step' : undefined}
                  disabled={zu}
                  onClick={() => geheZu(i)}
                >
                  <span className={`marker marker-${markerArt}`} aria-hidden="true">
                    {st.erledigt ? '✓' : i + 1}
                  </span>
                  <span className="schritt-text">
                    <span className="schritt-titel">{s.titel}</span>
                    <span className="schritt-typ">
                      {typName(s, niveau)}
                      {st.erledigt ? ', erledigt' : zu ? ', gesperrt' : s.niveaus ? ', Zusatzschritt' : ''}
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ol>

        <div className="fortschritt">
          <div
            className="balken"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={schritte.length}
            aria-valuenow={erledigt}
            aria-label="Fortschritt in dieser Lektion"
          >
            <span style={{ width: `${(erledigt / schritte.length) * 100}%` }} />
          </div>
          <p>
            {erledigt} von {schritte.length} Schritten erledigt
          </p>
        </div>
      </aside>

      <main className="haupt">
        {zeigeAbschluss ? (
          <Abschluss
            lektion={lektion}
            schritte={schritte}
            stand={stand}
            niveau={niveau}
            onZuSchritt={geheZu}
            onNiveau={(n) => dispatch({ typ: 'allgemeines-niveau', niveau: n })}
            onLernpfad={onLernpfad}
          />
        ) : (
          <>
            {erledigt === 0 && faelligAndere > 0 && (
              <div className="hinweis-leiste">
                <span>
                  {faelligAndere} Wiederholungs{faelligAndere === 1 ? 'karte' : 'karten'} aus früheren Lektionen{' '}
                  {faelligAndere === 1 ? 'ist' : 'sind'} fällig. Zwei Minuten zum Aufwärmen?
                </span>
                <button type="button" className="knopf knopf-hell" onClick={onWiederholen}>
                  Erst wiederholen
                </button>
              </div>
            )}
            <div className="schritt-kopf">
              <p className="schritt-ort">
                Schritt {aktivIndex + 1} von {schritte.length}
                <span className={`typ-marke typ-${schritt.typ}`}>{typName(schritt, niveau)}</span>
              </p>
              <h1 ref={kopf} tabIndex={-1}>
                {schritt.titel}
              </h1>
            </div>
            {aktivIndex === 0 && <Lernziele ziele={lektion.ziele} />}
            {aktivIndex === 0 && <FehlendesVorwissen lektion={lektion} />}
            {(schritt.typ === 'info' || schritt.typ === 'robot') && <InfoSchritt key={`${schritt.slug}-${niveau}`} {...schrittProps} />}
            {schritt.typ === 'vorhersage' && <VorhersageSchritt key={`${schritt.slug}-${niveau}`} {...schrittProps} />}
            {istAufgabe(schritt.typ) && <AufgabeSchritt key={`${schritt.slug}-${niveau}`} {...schrittProps} />}
          </>
        )}
      </main>
    </div>
  );
}
