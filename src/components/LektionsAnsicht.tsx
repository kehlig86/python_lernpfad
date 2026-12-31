import { useEffect, useRef, useState } from 'react';
import { ABSCHLUSS, ablauf, schrittStand } from '../lib/ablauf';
import type { Fortschritt } from '../lib/fortschritt';
import type { Aktion, StandAenderung } from '../lib/fortschrittReducer';
import { ANTWORT_TYPEN, istAufgabe, mitNiveau, NIVEAUS, sichtbareSchritte, startFuer, type Lektion, type Niveau, type Schritt, type SchrittTyp } from '../lib/lektion';
import { etappeVon } from '../lib/lehrplan';
import { lektionen } from '../lib/lektionen';
import { lektionsNiveau, NIVEAU_INFO, NIVEAU_KURZ, standardNiveau } from '../lib/niveau';
import { protokolliere } from '../lib/protokoll';
import { pyRunner, type Ergebnis, type RunnerZustand } from '../lib/pyRunner';
import { faelligeKarten, rundeText } from '../lib/wiederholung';
import { useAktiveZeit } from '../lib/zeit';
import { beobachteSchmal, istSchmal, merkeSeiteEingeklappt, seiteEingeklapptGemerkt } from '../lib/ansicht';
import { einfuehrungsLektionen, ersteLektion, etappenRest, etappenStand, meilensteinNach, naechsteLektion } from '../lib/lernweg';
import { Abschluss, type EinfuehrungWeiter } from './Abschluss';
import { AufgabeSchritt, FrageSchritt, InfoSchritt, LokalSchritt, VorhersageSchritt } from './Schritte';
import { SelektorSchritt } from './SelektorSchritt';
import { BerichtSchritt } from './BerichtSchritt';
import { spickzettelVon } from '../lib/spickzettel';
import { SpickzettelKnopf } from './SpickzettelKnopf';

const TYP_NAME: Record<SchrittTyp, string> = {
  info: 'Erklärung',
  vorhersage: 'Ausgabe vorhersagen',
  luecke: 'Lücken füllen',
  bug: 'Fehler finden',
  aendern: 'Code ändern',
  schreiben: 'Selbst schreiben',
  robot: 'Robot Framework',
  frage: 'Frage',
  lokal: 'Auf deinem Rechner',
  selektor: 'Selektor finden',
  bericht: 'Bericht schreiben',
};

/**
 * Bezeichnung im Niveau: Hat der Startcode Lücken, ist es für dieses Niveau eine Lückenaufgabe. Eine Schreibaufgabe
 * bleibt eine Schreibaufgabe, mit Gerüst: So passt die Marke zum Aufgabentext „Schreib …“ (UX-12).
 */
function typName(schritt: Schritt, niveau: Niveau): string {
  if (istAufgabe(schritt.typ) && schritt.typ !== 'luecke' && startFuer(schritt, niveau).includes('___')) {
    return schritt.typ === 'schreiben' ? 'Selbst schreiben, mit Gerüst' : 'Lücken füllen';
  }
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

/**
 * Seitenleiste ein- und ausklappen. Breit: gemerkt über Lektionen hinweg, eingeklappt bleibt eine schmale Leiste
 * mit den Schrittmarkern. Schmal (Handy): steht über der Aufgabe, startet eingeklappt, wird nicht gemerkt.
 */
function useSeitenleiste() {
  const [eingeklappt, setEingeklappt] = useState(() => istSchmal() || seiteEingeklapptGemerkt());
  // Wird es schmal (Tablet hochkant), steht die Aufgabe wieder oben; wird es breit, gilt die gemerkte Einstellung.
  useEffect(() => beobachteSchmal((schmal) => setEingeklappt(schmal || seiteEingeklapptGemerkt())), []);
  const umschalten = () =>
    setEingeklappt((alt) => {
      if (!istSchmal()) merkeSeiteEingeklappt(!alt);
      return !alt;
    });
  // Auf dem Handy nach der Wahl eines Schritts wieder einklappen, damit die Aufgabe oben steht.
  const nachSchrittwahl = () => {
    if (istSchmal()) setEingeklappt(true);
  };
  return { eingeklappt, umschalten, nachSchrittwahl };
}

/**
 * Niveau als eine Zeile (UX-10): Wer nichts ändern will, muss nichts entscheiden. „ändern“ öffnet die Auswahl;
 * wer den Standard wählt, hebt die Wahl für diese Lektion auf.
 */
function NiveauZeile({ lektion, gewaehlt, standard, dispatch }: {
  lektion: Lektion;
  gewaehlt: Niveau;
  standard: ReturnType<typeof standardNiveau>;
  dispatch: (aktion: Aktion) => void;
}) {
  const [offen, setOffen] = useState(false);
  if (!offen) {
    return (
      <p className="niveau-zeile">
        Niveau: {NIVEAU_INFO[gewaehlt].name}
        {' · '}
        <button type="button" className="knopf-link" aria-expanded={false} aria-controls="niveau-lektion" onClick={() => setOffen(true)}>
          ändern
        </button>
      </p>
    );
  }
  return (
    <div className="niveau-wahl">
      <label htmlFor="niveau-lektion">Niveau</label>
      <select
        id="niveau-lektion"
        aria-describedby="niveau-lektion-hinweis"
        value={gewaehlt}
        // Nach dem Öffnen steht der Fokus in der Auswahl.
        ref={(e) => e?.focus()}
        onChange={(e) => {
          const n = e.target.value as Niveau;
          dispatch({ typ: 'lektions-niveau', lektion, niveau: n === standard.niveau ? undefined : n });
          setOffen(false);
        }}
        onKeyDown={(e) => {
          if (e.key === 'Escape') setOffen(false);
        }}
      >
        {NIVEAUS.map((n) => (
          <option key={n} value={n}>
            {NIVEAU_INFO[n].name}: {NIVEAU_KURZ[n]}
          </option>
        ))}
      </select>
      <p id="niveau-lektion-hinweis" className="niveau-wahl-hinweis">
        Gilt nur für diese Lektion.{' '}
        {standard.quelle === 'einstufung'
          ? `Empfohlen für dich: ${NIVEAU_INFO[standard.niveau].name}.`
          : `Dein Standard ist ${NIVEAU_INFO[standard.niveau].name}.`}
      </p>
    </div>
  );
}

interface Props {
  lektion: Lektion;
  fortschritt: Fortschritt;
  pyZustand: RunnerZustand;
  dispatch: (aktion: Aktion) => void;
  onLernpfad: () => void;
  onOeffne: (id: string) => void;
  /** Einstufung, wenn sie verfügbar ist: als Weg nach der Einführung. */
  zurEinstufung: EinfuehrungWeiter['zurEinstufung'];
  onWiederholen: () => void;
  sicherungFaellig: boolean;
  onExport: () => void;
}

export default function LektionsAnsicht(props: Props) {
  const { lektion, fortschritt, pyZustand, dispatch, onLernpfad, onOeffne, zurEinstufung, onWiederholen, sicherungFaellig, onExport } = props;
  useEffect(() => pyRunner.vorbereiten(), []);
  const kopf = useRef<HTMLHeadingElement>(null);
  const seite = useSeitenleiste();

  const stand = fortschritt.lektionen[lektion.id];
  const niveau = lektionsNiveau(lektion, fortschritt);
  const standard = standardNiveau(lektion, fortschritt);
  const schritte = sichtbareSchritte(lektion, niveau);
  const spickzettel = spickzettelVon(schritte);
  // Beim Öffnen schon Erledigtes merken: Nur was jetzt gelöst wird, füllt sich sichtbar (Übergang 10).
  const schonErledigt = useRef<Set<string> | null>(null);
  if (schonErledigt.current === null) schonErledigt.current = new Set(schritte.filter((x) => schrittStand(stand, x.slug).erledigt).map((x) => x.slug));
  const { aktivIndex, erledigt, zeigeAbschluss, gesperrt, offenVor } = ablauf(schritte, stand);
  const [offenHinweis, setOffenHinweis] = useState<number | null>(null);
  const schritt = schritte[aktivIndex];
  const istLetzter = aktivIndex === schritte.length - 1;
  const faelligAndere = faelligeKarten(fortschritt, lektionen, lektion.id).length;
  const einfuehrung = einfuehrungsLektionen(lektionen);
  const lektion1 = ersteLektion(lektionen);
  // Nach einer Lektion im Kurs: die nächste offene Lektion, wie sie auch die Startseite vorschlägt (F96).
  const naechsteKandidat = lektion.einfuehrung ? undefined : naechsteLektion(fortschritt, lektionen);
  const naechsteImKurs = naechsteKandidat && naechsteKandidat.id !== lektion.id && !naechsteKandidat.einfuehrung ? naechsteKandidat : undefined;
  const einfuehrungWeiter: EinfuehrungWeiter | undefined = lektion.einfuehrung
    ? { naechste: einfuehrung[einfuehrung.indexOf(lektion) + 1], lektion1, niveau1: lektionsNiveau(lektion1, fortschritt), zurEinstufung, onOeffne }
    : undefined;

  // Nach jedem Schrittwechsel steht der Fokus auf der Überschrift: Tastatur und Screenreader starten oben.
  useEffect(() => kopf.current?.focus({ preventScroll: true }), [aktivIndex, schritt?.slug]);

  const geheZu = (ziel: number | typeof ABSCHLUSS) => {
    dispatch({ typ: 'gehe-zu', lektion, schritte, ziel });
    window.scrollTo({ top: 0 });
  };

  // Der Hinweis „Schließe zuerst Schritt N ab“ gilt nur bis zum nächsten Schrittwechsel.
  useEffect(() => setOffenHinweis(null), [aktivIndex, lektion.id]);

  useAktiveZeit(zeigeAbschluss ? null : schritt.slug, (slug, sekunden) => dispatch({ typ: 'zeit', lektion, slug, sekunden }));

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
    istLetzter,
    onFehlversuch: (e: Ergebnis, code: string) =>
      protokolliere({ art: 'fehlversuch', lektion: lektion.id, schritt: schritt.slug, niveau, status: e.status, meldung: e.meldung, code }),
  };

  return (
    <div className={seite.eingeklappt ? 'rumpf seite-zu' : 'rumpf'}>
      <aside className="seite" aria-label="Lektion und Schritte">
        <div className="seite-leiste">
          <span className="seite-kurz">{lektion.titel}</span>
          <button
            type="button"
            className="seite-schalter"
            aria-expanded={!seite.eingeklappt}
            aria-controls="seite-inhalt"
            aria-label={mitNiveau(lektion) ? 'Schritte und Niveau' : 'Schritte'}
            title={seite.eingeklappt ? 'Seitenleiste ausklappen' : 'Seitenleiste einklappen'}
            onClick={seite.umschalten}
          >
            <span className="seite-schalter-text" aria-hidden="true">
              Schritte
            </span>
            <span className="seite-schalter-pfeil" aria-hidden="true" />
          </button>
        </div>
        <div id="seite-inhalt" className="seite-inhalt">
          <div className="lektion-karte">
            <span className="lektion-ort">
              {lektion.einfuehrung
                ? `Einführung, Lektion ${lektion.nummer} von ${einfuehrung.length}`
                : // Etappe › Block: „Etappe 1: …“ trägt sonst den Titel der Etappe (F132).
                  `Etappe ${etappeVon(lektion)?.nummer ?? ''} · Block „${lektion.blockTitel}“`}
            </span>
            <span className="lektion-titel">{lektion.titel}</span>
            <span className="lektion-meta">ca. {lektion.dauerMin} Min</span>
          </div>

          {mitNiveau(lektion) && <NiveauZeile lektion={lektion} gewaehlt={stand?.niveau ?? standard.niveau} standard={standard} dispatch={dispatch} />}

          <ol className="schritt-liste" aria-label="Schritte dieser Lektion">
            {/* Schritte, die schon beim Öffnen erledigt waren, füllen sich nicht noch einmal (Übergang 10). */}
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
                    // Noch offen statt gesperrt: klickbar, erklärt dann, was vorher dran ist (G-022).
                    aria-disabled={zu || undefined}
                    title={seite.eingeklappt ? `${i + 1}. ${s.titel}` : undefined}
                    onClick={() => {
                      if (zu) {
                        setOffenHinweis(offenVor(i) + 1);
                        return;
                      }
                      setOffenHinweis(null);
                      geheZu(i);
                      seite.nachSchrittwahl();
                    }}
                  >
                    <span className={`marker marker-${markerArt}${st.erledigt && !schonErledigt.current!.has(s.slug) ? ' marker-neu' : ''}`} aria-hidden="true">
                      {st.erledigt ? '✓' : i + 1}
                    </span>
                    <span className="schritt-text">
                      <span className="schritt-titel">{s.titel}</span>
                      <span className="schritt-typ">
                        {typName(s, niveau)}
                        {st.erledigt
                          ? ANTWORT_TYPEN.includes(s.typ) && !st.vorhersageRichtig
                            ? ', erledigt, daneben'
                            : ', erledigt'
                          : zu
                            ? ', noch offen'
                            : s.niveaus
                              ? ', freiwillig'
                              : ''}
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
          {offenHinweis !== null && (
            <p className="schritt-offen-hinweis" role="status">
              Schließe zuerst Schritt {offenHinweis} ab.
            </p>
          )}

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
            sicherungFaellig={sicherungFaellig}
            onExport={onExport}
            einfuehrung={einfuehrungWeiter}
            kursWeiter={naechsteImKurs && { lektion: naechsteImKurs, onOeffne }}
            meilenstein={zeigeAbschluss ? meilensteinNach(lektion, fortschritt, lektionen) : null}
            etappe={
              etappeVon(lektion) && !lektion.einfuehrung
                ? { stand: etappenStand(etappeVon(lektion)!.nummer, fortschritt, lektionen), rest: etappenRest(etappeVon(lektion)!.nummer, fortschritt, lektionen) }
                : null
            }
          />
        ) : (
          <>
            {erledigt === 0 && faelligAndere > 0 && (
              <div className="hinweis-leiste">
                <span>
                  Erst aufwärmen? Aus früheren Lektionen: {rundeText(faelligAndere)}.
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
                <SpickzettelKnopf zettel={spickzettel.filter((z) => z.abSchritt <= aktivIndex)} />
              </p>
              {/* Fortschritt der Lektion direkt am Schritt, nicht unten in der Seitenleiste (UX-09). */}
              <div
                className="balken schritt-balken"
                role="progressbar"
                aria-valuemin={0}
                aria-valuemax={schritte.length}
                aria-valuenow={erledigt}
                aria-label={`${erledigt} von ${schritte.length} Schritten erledigt`}
              >
                <span style={{ width: `${(erledigt / schritte.length) * 100}%` }} />
              </div>
              <h1 ref={kopf} tabIndex={-1}>
                {schritt.titel}
              </h1>
            </div>
            {aktivIndex === 0 && <Lernziele ziele={lektion.ziele} />}
            {(schritt.typ === 'info' || schritt.typ === 'robot') && <InfoSchritt key={`${schritt.slug}-${niveau}`} {...schrittProps} />}
            {schritt.typ === 'vorhersage' && <VorhersageSchritt key={`${schritt.slug}-${niveau}`} {...schrittProps} />}
            {istAufgabe(schritt.typ) && <AufgabeSchritt key={`${schritt.slug}-${niveau}`} {...schrittProps} />}
            {schritt.typ === 'frage' && <FrageSchritt key={`${schritt.slug}-${niveau}`} {...schrittProps} />}
            {schritt.typ === 'lokal' && <LokalSchritt key={`${schritt.slug}-${niveau}`} {...schrittProps} />}
            {schritt.typ === 'bericht' && <BerichtSchritt key={`${schritt.slug}-${niveau}`} {...schrittProps} />}
            {schritt.typ === 'selektor' && <SelektorSchritt key={`${schritt.slug}-${niveau}`} {...schrittProps} />}
          </>
        )}
      </main>
    </div>
  );
}
