// Name einer Person im Bericht, vorgeschlagen aus dem Dateinamen der Exportdatei.

/** So heißt jede Exportdatei der App, beim zweiten Herunterladen am selben Tag mit „ (1)“ o. Ä. */
const STANDARD_EXPORT = /^python-lernpfad-fortschritt(-\d{4}-\d{2}-\d{2})?(\s*\(\d+\))?$/i;

/**
 * Vorschlag für den Namen im Bericht: der Dateiname ohne .json. Heißt die Datei noch wie jeder Export,
 * steht dort „Person 1“, „Person 2“ … Doppelte Namen bekommen eine Nummer, damit jede Person einzeln erscheint.
 */
export function nameVorschlagen(dateiname: string, vergeben: readonly string[]): string {
  const stamm = dateiname.replace(/\.json$/i, '').trim();
  const frei = (name: string) => !vergeben.includes(name);
  if (!stamm || STANDARD_EXPORT.test(stamm)) {
    let n = 1;
    while (!frei(`Person ${n}`)) n++;
    return `Person ${n}`;
  }
  if (frei(stamm)) return stamm;
  let n = 2;
  while (!frei(`${stamm} (${n})`)) n++;
  return `${stamm} (${n})`;
}

/** Namen, die mehr als einmal vorkommen (nach Leerzeichen am Rand). */
export function doppelteNamen(namen: readonly string[]): Set<string> {
  const gesehen = new Set<string>();
  const doppelt = new Set<string>();
  for (const name of namen.map((n) => n.trim())) {
    if (gesehen.has(name)) doppelt.add(name);
    gesehen.add(name);
  }
  return doppelt;
}
