import DOMPurify from 'dompurify';
import { Marked } from 'marked';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Auswerter, type Ergebnis, type PythonStatus } from './auswerter';
import { doppelteNamen, nameVorschlagen } from './namen';

interface Datei {
  id: number;
  dateiname: string;
  name: string;
  text: string;
}

/** Exportdateien sind ein paar KB groß; alles darüber ist sicher keine. */
const MAX_BYTES = 10 * 1024 * 1024;

// Der Bericht beginnt mit „#“. Auf der Seite gibt es schon eine h1, darum rückt jede Überschrift eine Stufe tiefer.
const markdown = new Marked({
  gfm: true,
  async: false,
  walkTokens(token) {
    if (token.type === 'heading') token.depth = Math.min(6, token.depth + 1);
  },
});

function heute() {
  return new Date().toISOString().slice(0, 10);
}

function herunterladen(text: string) {
  const url = URL.createObjectURL(new Blob([text], { type: 'text/markdown;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = `pilot-bericht-${heute()}.md`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function AuswertungsSeite() {
  const [status, setStatus] = useState<PythonStatus>({ art: 'laedt' });
  const [dateien, setDateien] = useState<Datei[]>([]);
  const [zuGross, setZuGross] = useState<string[]>([]);
  const [mitCode, setMitCode] = useState(false);
  const [ergebnis, setErgebnis] = useState<Ergebnis | null>(null);
  const [fehler, setFehler] = useState<string | null>(null);
  const [ziehen, setZiehen] = useState(false);
  const auswerter = useRef<Auswerter | null>(null);
  const auswahl = useRef<HTMLInputElement>(null);
  const naechsteId = useRef(1);

  useEffect(() => {
    const a = new Auswerter(setStatus);
    auswerter.current = a;
    return () => a.beenden();
  }, []);

  // Jede Änderung wertet neu aus; kurz gewartet, damit Tippen im Namensfeld nicht bei jedem Zeichen rechnet.
  useEffect(() => {
    if (status.art !== 'bereit' || !auswerter.current) return;
    if (!dateien.length) {
      setErgebnis(null);
      setFehler(null);
      return;
    }
    let veraltet = false;
    const zeit = setTimeout(() => {
      auswerter.current!.auswerten(
        dateien.map((d) => ({ name: d.name.trim() || d.dateiname, text: d.text })),
        mitCode,
      ).then(
        (e) => {
          if (veraltet) return;
          setErgebnis(e);
          setFehler(null);
        },
        (f: Error) => {
          if (veraltet) return;
          setErgebnis(null);
          setFehler(f.message);
        },
      );
    }, 250);
    return () => {
      veraltet = true;
      clearTimeout(zeit);
    };
  }, [status, dateien, mitCode]);

  async function hinzufuegen(liste: FileList | null) {
    if (!liste?.length) return;
    const neu: Datei[] = [];
    const grosse: string[] = [];
    for (const datei of Array.from(liste)) {
      if (datei.size > MAX_BYTES) {
        grosse.push(datei.name);
        continue;
      }
      neu.push({ id: naechsteId.current++, dateiname: datei.name, name: '', text: await datei.text() });
    }
    setZuGross(grosse);
    setDateien((alt) => {
      const vergeben = alt.map((d) => d.name.trim());
      return [
        ...alt,
        ...neu.map((d) => {
          const name = nameVorschlagen(d.dateiname, vergeben);
          vergeben.push(name);
          return { ...d, name };
        }),
      ];
    });
  }

  const doppelt = useMemo(() => doppelteNamen(dateien.map((d) => d.name)), [dateien]);
  // Breite Tabellen scrollen auf schmalen Bildschirmen seitlich; tabindex macht sie auch per Tastatur scrollbar.
  const html = useMemo(
    () =>
      ergebnis?.bericht
        ? DOMPurify.sanitize(markdown.parse(ergebnis.bericht) as string).replaceAll('<table>', '<table tabindex="0">')
        : '',
    [ergebnis],
  );

  return (
    <div className="auswertung">
      <header className="kopf">
        <div className="kopf-innen">
          <a className="marke" href="./" title="Zum Lernpfad">
            <span className="marke-zeichen" aria-hidden="true">
              ›_
            </span>
            <span className="marke-text">Python-Lernpfad</span>
          </a>
          <span className="auswertung-kopf-titel">Pilot-Auswertung</span>
        </div>
      </header>

      <main className="auswertung-inhalt">
        <section className="auswertung-einstieg">
          <h1>Pilot auswerten</h1>
          <p className="auswertung-lead">
            Exportdateien der Teilnehmenden hier ablegen. Die Auswertung läuft in diesem Browser: Die Dateien werden nicht
            hochgeladen und nicht gespeichert. Neu laden leert die Seite.
          </p>
        </section>

        <section
          className={ziehen ? 'ablage ablage-aktiv' : 'ablage'}
          aria-label="Exportdateien ablegen"
          onDragOver={(e) => {
            e.preventDefault();
            setZiehen(true);
          }}
          onDragLeave={() => setZiehen(false)}
          onDrop={(e) => {
            e.preventDefault();
            setZiehen(false);
            void hinzufuegen(e.dataTransfer.files);
          }}
        >
          <p className="ablage-text">Exportdateien hierher ziehen</p>
          <button type="button" className="knopf knopf-hell" onClick={() => auswahl.current?.click()}>
            Dateien auswählen
          </button>
          <p className="ablage-hinweis">Eine oder mehrere .json-Dateien aus „Fortschritt“ → „Für die Auswertung exportieren“.</p>
          <input
            ref={auswahl}
            type="file"
            accept=".json,application/json"
            multiple
            hidden
            data-testid="dateiauswahl"
            onChange={(e) => {
              void hinzufuegen(e.target.files);
              e.target.value = '';
            }}
          />
        </section>

        <p className={`py-status py-${status.art}`} role="status">
          <span className="py-punkt" aria-hidden="true" />
          {status.art === 'laedt' && 'Python wird geladen …'}
          {status.art === 'bereit' && 'Python bereit'}
          {status.art === 'fehler' && `Python konnte nicht laden: ${status.meldung}`}
        </p>

        {zuGross.length > 0 && (
          <p className="hinweis hinweis-warn">Zu groß für eine Exportdatei, nicht übernommen: {zuGross.join(', ')}</p>
        )}

        {dateien.length > 0 && (
          <section className="auswertung-dateien" aria-labelledby="dateien-titel">
            <div className="auswertung-zeile">
              <h2 id="dateien-titel">Dateien ({dateien.length})</h2>
              <button type="button" className="knopf knopf-hell" onClick={() => setDateien([])}>
                Alle entfernen
              </button>
            </div>
            <ul className="export-liste">
              {dateien.map((d) => {
                const istDoppelt = doppelt.has(d.name.trim());
                return (
                  <li key={d.id} className="export">
                    <label className="export-name">
                      <span>Name im Bericht</span>
                      <input
                        type="text"
                        value={d.name}
                        aria-invalid={istDoppelt || undefined}
                        aria-describedby={istDoppelt ? `doppelt-${d.id}` : undefined}
                        onChange={(e) => setDateien((alt) => alt.map((x) => (x.id === d.id ? { ...x, name: e.target.value } : x)))}
                      />
                    </label>
                    <span className="export-datei">{d.dateiname}</span>
                    <button
                      type="button"
                      className="knopf knopf-hell"
                      aria-label={`${d.dateiname} entfernen`}
                      onClick={() => setDateien((alt) => alt.filter((x) => x.id !== d.id))}
                    >
                      Entfernen
                    </button>
                    {istDoppelt && (
                      <span id={`doppelt-${d.id}`} className="export-warnung">
                        Name kommt mehrfach vor
                      </span>
                    )}
                  </li>
                );
              })}
            </ul>
            <label className="auswertung-option">
              <input type="checkbox" checked={mitCode} onChange={(e) => setMitCode(e.target.checked)} />
              Fehlversuche mit Code zeigen
            </label>
          </section>
        )}

        {ergebnis && ergebnis.uebersprungen.length > 0 && (
          <div className="hinweis hinweis-warn">
            <p>Nicht ausgewertet:</p>
            <ul>
              {ergebnis.uebersprungen.map((u, i) => (
                <li key={i}>
                  {u.name}: {u.grund}
                </li>
              ))}
            </ul>
          </div>
        )}

        {fehler && (
          <div className="hinweis hinweis-fehler">
            <p>Die Auswertung ist abgebrochen. Bitte die Meldung an die Pflege der App weitergeben.</p>
            <pre>{fehler}</pre>
          </div>
        )}

        {ergebnis?.bericht && (
          <section className="bericht" aria-label="Bericht">
            <div className="auswertung-zeile">
              <p className="bericht-hinweis">Bericht als Markdown, wie ihn auch scripts/auswertung.py schreibt.</p>
              <button type="button" className="knopf knopf-weiter" onClick={() => herunterladen(ergebnis.bericht!)}>
                Bericht herunterladen
              </button>
            </div>
            <div className="prosa bericht-text" dangerouslySetInnerHTML={{ __html: html }} />
          </section>
        )}
      </main>
    </div>
  );
}
