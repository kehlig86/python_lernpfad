// Pilot-Auswertung im Web Worker: führt scripts/auswertung.py in Pyodide aus, wie auf der Kommandozeile.
// Die Exportdateien kommen als Text von der Seite. Der Worker lädt nur Pyodide vom selben Server,
// schickt nichts weg und speichert nichts.
const basis = new URL('./', import.meta.url).href;
let auswertung;

async function laden(skript) {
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
  pyodide.FS.writeFile('/auswertung.py', skript);
  pyodide.runPython('import sys; sys.path.insert(0, "/")');
  return pyodide.pyimport('auswertung').auswertung_fuer_seite;
}

onmessage = async (ereignis) => {
  const nachricht = ereignis.data;
  if (nachricht.typ === 'laden') {
    auswertung = laden(nachricht.skript);
    auswertung.then(
      () => postMessage({ typ: 'bereit' }),
      (fehler) => postMessage({ typ: 'ladefehler', meldung: String(fehler?.message ?? fehler) }),
    );
    return;
  }
  if (nachricht.typ === 'auswerten') {
    try {
      const fuerSeite = await auswertung;
      postMessage({ typ: 'ergebnis', id: nachricht.id, ...JSON.parse(fuerSeite(nachricht.eingabe)) });
    } catch (fehler) {
      postMessage({ typ: 'ergebnis', id: nachricht.id, fehler: String(fehler?.message ?? fehler) });
    }
  }
};
