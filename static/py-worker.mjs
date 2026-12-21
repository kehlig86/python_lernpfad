// Python-Runtime im Web Worker. Läuft getrennt vom UI-Thread:
// Endlosschleifen blockieren die Seite nicht, der Haupt-Thread beendet den Worker per Timeout.
// Alle Dateien kommen vom selben Server (kein CDN).
const basis = new URL('./', import.meta.url).href;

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
  return pyodide.pyimport('runner').fuehre_aus;
})();

bereit.then(
  () => postMessage({ typ: 'bereit' }),
  (fehler) => postMessage({ typ: 'ladefehler', meldung: String(fehler?.message ?? fehler) }),
);

onmessage = async (ereignis) => {
  const { id, code, check } = ereignis.data;
  try {
    const fuehreAus = await bereit;
    const json = fuehreAus(code, check ?? null);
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
