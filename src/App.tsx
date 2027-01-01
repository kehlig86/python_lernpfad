import { lazy, Suspense, useEffect, useReducer, useRef, useState, useSyncExternalStore } from 'react';
import { FortschrittSeite } from './components/FortschrittSeite';
import { Glossar } from './components/Glossar';
import { Kopf } from './components/Kopf';
import { LektionsSkelett } from './components/LektionsSkelett';
import { Startseite } from './components/Startseite';
import { blockCheckMoeglich, einstufungFreigeschaltet, einstufungsAufgaben, geschaetzteMinuten, TEIL_1 } from './lib/einstufung';
import {
  defekterStand,
  exportiereDefektenStand,
  exportiereFuerAuswertung,
  exportiereSicherung,
  importiereFortschritt,
  istNeu,
  ladeFortschritt,
  leererFortschritt,
  anInhaltAnpassen,
  SCHLUESSEL,
  sicherungFaellig,
  speicherDauerhaft,
  speichereFortschritt,
  standAusAnderemTab,
  verwirfDefektenStand,
  type SpeicherSchutz,
} from './lib/fortschritt';
import { fortschrittReducer } from './lib/fortschrittReducer';
import type { Fortschritt } from './lib/fortschritt';
import { lehrplan } from './lib/lehrplan';
import { lektionen } from './lib/lektionen';
import { ersteLektion, offeneEinfuehrung } from './lib/lernweg';
import type { Niveau } from './lib/lektion';
import { NIVEAU_INFO } from './lib/niveau';
import { leereProtokoll } from './lib/protokoll';
import { pyRunner } from './lib/pyRunner';
import { hashZuRoute, routeZuHash, type Route, type RoutenPruefung } from './lib/route';
import { angelegteKarten, faelligeKarten, type Karte } from './lib/wiederholung';

// Editor (Monaco) und Python werden erst geladen, wenn eine Lektion, die Wiederholung oder die Einstufung geöffnet wird.
const LektionsAnsicht = lazy(() => import('./components/LektionsAnsicht'));
const Wiederholung = lazy(() => import('./components/Wiederholung').then((m) => ({ default: m.Wiederholung })));
const EinstufungsAnsicht = lazy(() => import('./components/EinstufungsAnsicht'));

type Ansicht =
  | { art: 'start' }
  | { art: 'lektion'; id: string }
  | { art: 'wiederholung'; karten: Karte[] }
  /** Ohne bloecke: Teil 1. Mit bloecke: Block-Check für diesen Block; direkt = ohne Startseite, aus einem vorigen Abschnitt heraus. */
  | { art: 'einstufung'; fokusNiveau?: boolean; bloecke?: readonly string[]; direkt?: boolean }
  | { art: 'fortschritt' };

const einstufung = einstufungsAufgaben(lektionen);
// Sichtbar, sobald Block 1 und 2 komplett sind. Vorher nur zum Ausprobieren über ?vorschau=einstufung.
const einstufungSichtbar =
  einstufungFreigeschaltet(lehrplan.bloecke, lektionen) ||
  new URLSearchParams(window.location.search).get('vorschau') === 'einstufung';
const einstufungAktiv = einstufungSichtbar && einstufung.length > 0;

const routenPruefung: RoutenPruefung = {
  lektion: (id) => lektionen.some((l) => l.id === id),
  einstufung: einstufungAktiv,
  blockCheck: (block) => blockCheckMoeglich(block, lektionen),
};

/** Ansicht zu einer Route aus der Adresse. Wiederholung ohne Karten führt zur Startseite. */
function ausRoute(route: Route, fortschritt: Fortschritt): Ansicht {
  if (route.art !== 'wiederholung') return route;
  const faellig = faelligeKarten(fortschritt, lektionen);
  const karten = faellig.length ? faellig : angelegteKarten(fortschritt, lektionen);
  return karten.length ? { art: 'wiederholung', karten } : { art: 'start' };
}

/** „3 Lektionen angefangen, zuletzt am 24.12.2026“: für die Rückfrage beim Import. */
function standText(f: Fortschritt): string {
  const n = Object.keys(f.lektionen).length;
  const am = new Date(f.geaendertAm);
  const datum = Number.isNaN(am.getTime()) ? '' : `, zuletzt am ${am.toLocaleDateString('de-DE')}`;
  return `${n === 1 ? '1 Lektion' : `${n} Lektionen`} angefangen${datum}`;
}

function alsRoute(ansicht: Ansicht): Route {
  if (ansicht.art === 'wiederholung') return { art: 'wiederholung' };
  if (ansicht.art === 'einstufung') return { art: 'einstufung', fokusNiveau: ansicht.fokusNiveau, bloecke: ansicht.bloecke && [...ansicht.bloecke] };
  return ansicht;
}

export function App() {
  const [fortschritt, dispatch] = useReducer(fortschrittReducer, undefined, () => anInhaltAnpassen(ladeFortschritt(), lektionen));
  const [speicherOk, setSpeicherOk] = useState(true);
  const [hinweis, setHinweis] = useState<{ text: string; art: 'ok' | 'fehler' } | null>(null);
  const [ansicht, setAnsicht] = useState<Ansicht>(() => ausRoute(hashZuRoute(window.location.hash, routenPruefung), fortschritt));
  const [einstufungOffen, setEinstufungOffen] = useState(0);
  // Erst nach dem Laden lesen: ladeFortschritt() legt die Kopie eines unlesbaren Stands an.
  const [defekt, setDefekt] = useState<string | null>(() => defekterStand());
  const [verlassen, setVerlassen] = useState<{ ziel: () => void } | null>(null);
  const [glossarOffen, setGlossarOffen] = useState(false);
  const pyZustand = useSyncExternalStore(pyRunner.abonnieren, () => pyRunner.aktuellerZustand);

  // Ein Stand aus einem anderen Tab ist dort schon gespeichert: nicht zurückschreiben, sonst schaukeln sich die Tabs auf.
  const vonAussen = useRef<Fortschritt | null>(null);
  useEffect(() => {
    if (fortschritt === vonAussen.current) return;
    setSpeicherOk(speichereFortschritt(fortschritt));
  }, [fortschritt]);

  // Zwei Tabs (F36): Speichert der andere, übernimmt dieser dessen Stand, statt ihn beim nächsten Schritt zu überschreiben.
  const tabGemeldet = useRef(false);
  useEffect(() => {
    const uebernehmen = (e: StorageEvent) => {
      if (e.storageArea !== localStorage || e.key !== SCHLUESSEL) return;
      const stand = standAusAnderemTab(e.newValue);
      if (!stand) return;
      const neu = anInhaltAnpassen(stand, lektionen);
      vonAussen.current = neu;
      dispatch({ typ: 'ersetzen', fortschritt: neu });
      if (!tabGemeldet.current) {
        tabGemeldet.current = true;
        setHinweis({ text: 'Die App ist auch in einem anderen Tab offen. Dieser Tab übernimmt dessen Stand.', art: 'ok' });
      }
    };
    window.addEventListener('storage', uebernehmen);
    return () => window.removeEventListener('storage', uebernehmen);
  }, []);

  // Dauerhaften Speicher anfragen, sobald es etwas zu verlieren gibt (F42).
  const [speicherSchutz, setSpeicherSchutz] = useState<SpeicherSchutz | null>(null);
  const etwasZuVerlieren = !istNeu(fortschritt);
  useEffect(() => {
    if (!etwasZuVerlieren || speicherSchutz) return;
    void speicherDauerhaft().then(setSpeicherSchutz);
  }, [etwasZuVerlieren, speicherSchutz]);

  useEffect(() => {
    if (!hinweis) return;
    const t = setTimeout(() => setHinweis(null), 5000);
    return () => clearTimeout(t);
  }, [hinweis]);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [ansicht]);

  // Jede Ansicht steht als Hash in der Adresse. Der erste Eintrag ersetzt (ein ungültiger Hash wird so zu #/), jeder weitere kommt dazu.
  const ersterEintrag = useRef(true);
  useEffect(() => {
    const ziel = routeZuHash(alsRoute(ansicht));
    if (window.location.hash !== ziel) {
      if (ersterEintrag.current) window.history.replaceState(null, '', ziel);
      else window.history.pushState(null, '', ziel);
    }
    ersterEintrag.current = false;
  }, [ansicht]);

  // Direkt per Link geöffnete Lektion gilt als zuletzt geöffnet.
  const direktLektion = ansicht.art === 'lektion' ? ansicht.id : null;
  useEffect(() => {
    if (direktLektion) dispatch({ typ: 'zuletzt', lektion: direktLektion });
  }, [direktLektion]);

  const oeffneLektion = (id: string) => {
    dispatch({ typ: 'zuletzt', lektion: id });
    setAnsicht({ art: 'lektion', id });
  };

  const neu = istNeu(fortschritt);

  // Mit der Einführung oder direkt mit Lektion 1 starten; der erste gewählte Einstieg wird für die Pilot-Auswertung gemerkt.
  const einfuehrung = offeneEinfuehrung(fortschritt, lektionen) ?? null;
  const starteEinfuehrung = () => {
    dispatch({ typ: 'startweg', weg: 'einfuehrung' });
    oeffneLektion((einfuehrung ?? lektionen.find((l) => l.einfuehrung) ?? ersteLektion(lektionen)).id);
  };
  const starteLektion1 = () => {
    dispatch({ typ: 'startweg', weg: 'lektion-1' });
    oeffneLektion(ersteLektion(lektionen).id);
  };

  // Niveau selbst wählen: Beim ersten Besuch geht es danach direkt los, sonst zurück zur Startseite.
  const waehleNiveau = (niveau: Niveau) => {
    dispatch({ typ: 'allgemeines-niveau', niveau });
    if (neu) {
      dispatch({ typ: 'startweg', weg: 'niveau' });
      oeffneLektion(ersteLektion(lektionen).id);
    } else {
      setHinweis({ text: `Standard-Niveau: ${NIVEAU_INFO[niveau].name}.`, art: 'ok' });
      setAnsicht({ art: 'start' });
    }
  };

  const starteWiederholung = (alle: boolean) => {
    const karten = alle ? angelegteKarten(fortschritt, lektionen) : faelligeKarten(fortschritt, lektionen);
    if (karten.length) setAnsicht({ art: 'wiederholung', karten });
  };

  // Import ersetzt den Stand. Gibt es schon einen, erst fragen (F38).
  const [importFrage, setImportFrage] = useState<Fortschritt | null>(null);
  const importUebernehmen = (neu: Fortschritt) => {
    setImportFrage(null);
    dispatch({ typ: 'ersetzen', fortschritt: neu });
    setHinweis({ text: 'Fortschritt importiert.', art: 'ok' });
  };
  const importieren = async (datei: File) => {
    try {
      const neu = anInhaltAnpassen(importiereFortschritt(await datei.text()), lektionen);
      if (istNeu(fortschritt)) importUebernehmen(neu);
      else setImportFrage(neu);
    } catch (fehler) {
      setHinweis({ text: fehler instanceof Error ? fehler.message : 'Import fehlgeschlagen.', art: 'fehler' });
    }
  };

  // Export merkt sich den Zeitpunkt: Danach schweigt die Erinnerung zum Sichern eine Woche lang.
  // Beide Exporte enthalten den ganzen Lernstand und zählen als Sicherung.
  const sichern = (exportiere: (f: typeof fortschritt) => void) => {
    const am = new Date().toISOString();
    exportiere({ ...fortschritt, gesichertAm: am });
    dispatch({ typ: 'gesichert', am });
    setHinweis({ text: 'Export gestartet. Die Datei landet meist im Ordner Downloads.', art: 'ok' });
  };
  const exportieren = () => sichern(exportiereSicherung);

  const zumStart = () => setAnsicht({ art: 'start' });

  // Laufende Einstufung mit Antworten, die noch nicht übernommen sind: vor dem Verlassen fragen.
  const antwortenOffen = ansicht.art === 'einstufung' && einstufungOffen > 0;
  const wegnavigieren = (ziel: () => void) => {
    if (antwortenOffen) setVerlassen({ ziel });
    else ziel();
  };
  useEffect(() => {
    if (!antwortenOffen) return;
    const warnen = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = ''; // ältere Browser zeigen die Rückfrage nur damit
    };
    window.addEventListener('beforeunload', warnen);
    return () => window.removeEventListener('beforeunload', warnen);
  }, [antwortenOffen]);

  // Browser-Zurück und -Vor: die Ansicht aus dem Hash. Mit offenen Antworten erst fragen, die Adresse bleibt solange bei der Einstufung.
  const fortschrittRef = useRef(fortschritt);
  fortschrittRef.current = fortschritt;
  const antwortenOffenRef = useRef(antwortenOffen);
  antwortenOffenRef.current = antwortenOffen;
  const ansichtRef = useRef(ansicht);
  ansichtRef.current = ansicht;
  useEffect(() => {
    const folgen = () => {
      // Nur Routen (#/…) steuern die Ansicht; ein Sprung zu einem Anker auf der Seite nicht.
      const hash = window.location.hash;
      if (hash && !hash.startsWith('#/')) return;
      const route = hashZuRoute(hash, routenPruefung);
      if (routeZuHash(route) === routeZuHash(alsRoute(ansichtRef.current))) return;
      const ziel = ausRoute(route, fortschrittRef.current);
      if (antwortenOffenRef.current) {
        window.history.pushState(null, '', routeZuHash(alsRoute(ansichtRef.current)));
        setVerlassen({ ziel: () => setAnsicht(ziel) });
      } else setAnsicht(ziel);
    };
    window.addEventListener('popstate', folgen);
    return () => window.removeEventListener('popstate', folgen);
  }, []);
  const laden = <p className="laden">Wird geladen …</p>;

  let inhalt;
  if (ansicht.art === 'lektion') {
    const lektion = lektionen.find((l) => l.id === ansicht.id) ?? ersteLektion(lektionen);
    inhalt = (
      <Suspense fallback={<LektionsSkelett titel={lektion.titel} />}>
        <LektionsAnsicht
          key={lektion.id}
          lektion={lektion}
          fortschritt={fortschritt}
          pyZustand={pyZustand}
          dispatch={dispatch}
          onLernpfad={zumStart}
          onOeffne={oeffneLektion}
          zurEinstufung={
            einstufungAktiv
              ? { aufgaben: einstufung.length, minuten: geschaetzteMinuten(einstufung), onClick: () => setAnsicht({ art: 'einstufung' }) }
              : null
          }
          onWiederholen={() => starteWiederholung(false)}
          sicherungFaellig={sicherungFaellig(fortschritt)}
          onExport={exportieren}
        />
      </Suspense>
    );
  } else if (ansicht.art === 'einstufung') {
    inhalt = (
      <main className="haupt haupt-breit">
        {verlassen && (
          <div className="rueckfrage" role="alertdialog" aria-labelledby="verlassen-titel" aria-describedby="verlassen-text">
            <p id="verlassen-titel" className="rueckfrage-titel">
              Einstufung verlassen?
            </p>
            <p id="verlassen-text">
              {einstufungOffen === 1 ? 'Deine Antwort ist' : `Deine ${einstufungOffen} Antworten sind`} noch nicht übernommen. Verlässt
              du die Einstufung jetzt, gehen sie verloren.
            </p>
            <div className="abschluss-knoepfe">
              <button
                type="button"
                className="knopf knopf-gefahr"
                onClick={() => {
                  const { ziel } = verlassen;
                  setVerlassen(null);
                  ziel();
                }}
              >
                Verlassen
              </button>
              <button type="button" className="knopf knopf-hell" autoFocus onClick={() => setVerlassen(null)}>
                Weiter einstufen
              </button>
            </div>
          </div>
        )}
        <Suspense fallback={laden}>
          <EinstufungsAnsicht
            key={ansicht.fokusNiveau ? 'niveau' : `einstufung-${(ansicht.bloecke ?? TEIL_1).join('-')}`}
            aufgaben={ansicht.bloecke ? einstufungsAufgaben(lektionen, ansicht.bloecke) : einstufung}
            bloecke={ansicht.bloecke ?? TEIL_1}
            direkt={!!ansicht.direkt}
            gespeichert={fortschritt.einstufung}
            lektionen={lektionen}
            pyZustand={pyZustand}
            allgemein={fortschritt.niveau ?? 'einstieg'}
            neu={neu}
            nurNiveau={!einstufungAktiv}
            fokusNiveau={!!ansicht.fokusNiveau}
            einfuehrung={einfuehrung}
            onEinfuehrung={starteEinfuehrung}
            onLektion1={starteLektion1}
            onNiveau={waehleNiveau}
            onTestStart={() => dispatch({ typ: 'startweg', weg: 'einstufung' })}
            onUebernehmen={({ konzepte, niveau, startId, weiterMit }) => {
              dispatch({ typ: 'einstufung', konzepte, niveau });
              setHinweis({ text: 'Einstufung übernommen.', art: 'ok' });
              if (weiterMit) setAnsicht({ art: 'einstufung', bloecke: [weiterMit], direkt: true });
              else if (startId) oeffneLektion(startId);
              else zumStart();
            }}
            onAbbrechen={zumStart}
            onLauf={(lauf) => dispatch({ typ: 'einstufungs-lauf', lauf })}
            onOffen={setEinstufungOffen}
          />
        </Suspense>
      </main>
    );
  } else if (ansicht.art === 'wiederholung') {
    inhalt = (
      <main className="haupt haupt-breit">
        <Suspense fallback={laden}>
          <Wiederholung
            karten={ansicht.karten}
            pyZustand={pyZustand}
            onBewertet={(schluessel, richtig) => dispatch({ typ: 'karte-bewertet', schluessel, richtig })}
            onFertig={zumStart}
          />
        </Suspense>
      </main>
    );
  } else if (ansicht.art === 'fortschritt') {
    inhalt = (
      <main className="haupt haupt-breit">
        <FortschrittSeite
          fortschritt={fortschritt}
          lektionen={lektionen}
          onExport={exportieren}
          onExportAuswertung={() => sichern(exportiereFuerAuswertung)}
          speicherSchutz={speicherSchutz}
          onImport={(datei) => void importieren(datei)}
          onZuruecksetzen={() => {
            leereProtokoll();
            dispatch({ typ: 'ersetzen', fortschritt: leererFortschritt() });
            setHinweis({ text: 'Fortschritt zurückgesetzt.', art: 'ok' });
            zumStart();
          }}
        />
      </main>
    );
  } else {
    inhalt = (
      <main className="haupt haupt-breit">
        <Startseite
          fortschritt={fortschritt}
          lektionen={lektionen}
          einstufung={einstufungAktiv ? einstufung : null}
          onOeffne={oeffneLektion}
          onEinfuehrung={starteEinfuehrung}
          onLektion1={starteLektion1}
          onEinstufung={() => setAnsicht({ art: 'einstufung' })}
          onBlockCheck={einstufungAktiv ? (block) => setAnsicht({ art: 'einstufung', bloecke: [block] }) : null}
          onNiveau={() => setAnsicht({ art: 'einstufung', fokusNiveau: true })}
          onWiederholen={starteWiederholung}
          onExport={exportieren}
          onImport={(datei) => void importieren(datei)}
        />
      </main>
    );
  }

  return (
    <div className="app">
      <Kopf
        bereich={ansicht.art === 'fortschritt' ? 'fortschritt' : 'lernpfad'}
        seiteOffen={ansicht.art === 'start' || ansicht.art === 'fortschritt'}
        breit={ansicht.art === 'lektion'}
        ungesichert={sicherungFaellig(fortschritt)}
        onLernpfad={() => wegnavigieren(zumStart)}
        onFortschritt={() => wegnavigieren(() => setAnsicht({ art: 'fortschritt' }))}
        glossarOffen={glossarOffen}
        onGlossar={() => setGlossarOffen((offen) => !offen)}
      />
      {glossarOffen && (
        <Glossar
          lektionen={lektionen}
          onSchliessen={() => {
            setGlossarOffen(false);
            document.getElementById('glossar-knopf')?.focus();
          }}
          onLektion={(id) => {
            setGlossarOffen(false);
            wegnavigieren(() => oeffneLektion(id));
          }}
        />
      )}
      {!speicherOk && (
        <div className="banner banner-warn">
          <p>Der Browser blockiert den lokalen Speicher. Dein Fortschritt geht beim Schließen verloren. Sichere ihn als Datei.</p>
          <div className="banner-knoepfe">
            <button type="button" className="knopf knopf-hell" onClick={exportieren}>
              Sicherung exportieren
            </button>
          </div>
        </div>
      )}
      {importFrage && (
        <div className="banner banner-warn" role="alertdialog" aria-labelledby="import-titel" aria-describedby="import-text">
          <p id="import-titel" className="rueckfrage-titel">
            Fortschritt ersetzen?
          </p>
          <p id="import-text">
            Die Datei ersetzt deinen Fortschritt in diesem Browser. Hier: {standText(fortschritt)}. In der Datei: {standText(importFrage)}.
            Sicherst du vorher, kannst du zurück.
          </p>
          <div className="banner-knoepfe">
            <button
              type="button"
              className="knopf knopf-hell"
              onClick={() => {
                exportieren();
                importUebernehmen(importFrage);
              }}
            >
              Erst sichern, dann ersetzen
            </button>
            <button type="button" className="knopf knopf-hell" onClick={() => importUebernehmen(importFrage)}>
              Ersetzen
            </button>
            <button type="button" className="knopf knopf-hell" autoFocus onClick={() => setImportFrage(null)}>
              Abbrechen
            </button>
          </div>
        </div>
      )}
      {defekt && (
        <div className="banner banner-warn" role="alert">
          <p>
            Dein gespeicherter Fortschritt war beschädigt und ließ sich nicht laden. Die App hat neu begonnen und eine Kopie des
            alten Stands aufgehoben. Mit ihr lässt er sich meist retten.
          </p>
          <div className="banner-knoepfe">
            <button type="button" className="knopf knopf-hell" onClick={() => exportiereDefektenStand(defekt)}>
              Kopie herunterladen
            </button>
            <button
              type="button"
              className="knopf knopf-hell"
              onClick={() => {
                verwirfDefektenStand();
                setDefekt(null);
              }}
            >
              Kopie verwerfen
            </button>
          </div>
        </div>
      )}
      {pyZustand === 'fehler' && (
        <p className="banner banner-fehler">
          Python konnte nicht geladen werden ({pyRunner.fehlermeldung}). Lade die Seite neu. Im Firmennetz prüfen, ob
          .wasm-Dateien vom Proxy blockiert werden.
        </p>
      )}
      {ansicht.art === 'start' && (
        <p className="banner banner-variante">
          Variante mit 4 Etappen, zum Vergleich. Dein Lernstand hier ist getrennt von der aktuellen Fassung.{' '}
          <a href="../">Zur Fassung mit 5 Etappen</a>
        </p>
      )}
      {inhalt}
      {(ansicht.art === 'start' || ansicht.art === 'fortschritt') && (
        // Drittsoftware mit Lizenzen (G-016): eigene Seite, beim Build erzeugt.
        <footer className="fuss">
          <a href="lizenzen.html">Lizenzen und Hinweise</a>
        </footer>
      )}
      {hinweis && (
        <p className={`toast toast-${hinweis.art}`} role="status">
          {hinweis.text}
        </p>
      )}
    </div>
  );
}
