// Python-Runtime im Web Worker. Läuft getrennt vom UI-Thread:
// Endlosschleifen blockieren die Seite nicht, der Haupt-Thread beendet den Worker per Timeout.
// Alle Dateien kommen vom selben Server (kein CDN).
const basis = new URL('./', import.meta.url).href;
// Robot Framework (Stufe 2) liegt als Wheel neben der App und wird erst beim ersten Robot-Schritt geladen.
const ROBOT_WHEEL = 'robotframework-7.5.1-py3-none-any.whl';

const bereit = (async () => {
  // Dynamischer Import statt statischem: Fehlt die Datei oder blockt ein Proxy sie,
  // kommt eine lesbare Meldung in der App an statt eines stummen Worker-Fehlers.
  let loadPyodide;
  try {
    ({ loadPyodide } = await import(`${basis}pyodide/pyodide.mjs`));
  } catch (fehler) {
    throw new Error(`Pyodide nicht ladbar: ${fehler?.message ?? fehler}`);
  }
  const pyodide = await loadPyodide({
    indexURL: `${basis}pyodide/`,
    packageBaseUrl: `${basis}pyodide/`,
    stdout: () => {},
    stderr: () => {},
  });
  const antwort = await fetch(`${basis}runner.py`);
  if (!antwort.ok) throw new Error(`runner.py nicht ladbar (HTTP ${antwort.status})`);
  pyodide.FS.writeFile('runner.py', await antwort.text());
  return { pyodide, runner: pyodide.pyimport('runner') };
})();

let robotBereit = null;
const robotLaden = ({ pyodide, runner }) =>
  (robotBereit ??= (async () => {
    const antwort = await fetch(`${basis}robot/${ROBOT_WHEEL}`);
    if (!antwort.ok) throw new Error(`Robot Framework nicht ladbar (HTTP ${antwort.status})`);
    pyodide.FS.writeFile('/tmp/robotframework.whl', new Uint8Array(await antwort.arrayBuffer()));
    // Nachbildung der Browser Library für die Übungsseiten in Block 6.
    const uebung = await fetch(`${basis}robot/Uebungsbrowser.py`);
    if (!uebung.ok) throw new Error(`Übungsbrowser nicht ladbar (HTTP ${uebung.status})`);
    pyodide.FS.writeFile('/tmp/Uebungsbrowser.py', await uebung.text());
    runner.installiere_robot('/tmp/robotframework.whl', '/tmp/Uebungsbrowser.py');
    postMessage({ typ: 'robot-bereit' });
  })().catch((fehler) => {
    robotBereit = null;
    postMessage({ typ: 'robot-fehler', meldung: `Robot Framework: ${fehler?.message ?? fehler}` });
    throw fehler;
  }));

bereit.then(
  () => postMessage({ typ: 'bereit' }),
  (fehler) => postMessage({ typ: 'ladefehler', meldung: String(fehler?.message ?? fehler) }),
);

onmessage = async (ereignis) => {
  const { id, code, check, sprache, nurAusgabe, befehl, dateien, datei } = ereignis.data;
  try {
    const py = await bereit;
    // Vorladen, solange Lernende noch lesen: keine Antwort nötig.
    if (sprache === 'robot-laden') return void (await robotLaden(py).catch(() => {}));
    let json;
    if (sprache === 'robot') {
      try {
        await robotLaden(py);
      } catch (fehler) {
        postMessage({
          typ: 'ergebnis',
          id,
          ergebnis: {
            status: 'fehler',
            ausgabe: '',
            meldung: `Robot Framework konnte nicht geladen werden (${String(fehler?.message ?? fehler).replace(/^Robot Framework nicht ladbar \((.+)\)$/, '$1')}). Dein Code ist nicht gelaufen; lade Robot Framework über „Erneut laden“ über dem Code nach.`,
            traceback: '',
            zeile: null,
          },
        });
        return;
      }
      json = py.runner.fuehre_robot_aus(code, check ?? null, !!nurAusgabe, befehl ?? null, dateien ? JSON.stringify(dateien) : null, datei ?? 'tests.robot');
    } else {
      json = py.runner.fuehre_aus(code, check ?? null);
    }
    postMessage({ typ: 'ergebnis', id, ergebnis: JSON.parse(json) });
  } catch (fehler) {
    postMessage({
      typ: 'ergebnis',
      id,
      ergebnis: {
        status: 'fehler',
        ausgabe: '',
        meldung: `Interner Fehler der Lern-App: ${fehler?.message ?? fehler}`,
        traceback: '',
        zeile: null,
      },
    });
  }
};
