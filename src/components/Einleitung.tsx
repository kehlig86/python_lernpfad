// Einleitung der Startseite: warum erst Python, dann Robot Framework.
// Zielgruppe: Tester ohne Programmierpraxis. Deshalb bewusst ohne Fachbegriffe (Keyword, Library, …).

interface Props {
  /** Beim ersten Besuch (noch kein Fortschritt) ist der Erklärteil aufgeklappt. */
  ersterBesuch: boolean;
  /** Einstufungstest ist freigeschaltet. */
  einstufungDa: boolean;
}

export function Einleitung({ ersterBesuch, einstufungDa }: Props) {
  return (
    <details className="einleitung" open={ersterBesuch}>
      <summary>Warum erst Python? Und wie lange?</summary>
      <div className="einleitung-teile">
        <section aria-labelledby="ein-koennen">
          <h3 id="ein-koennen">Was du danach kannst</h3>
          <ul>
            <li>Tests lesen und verstehen, was jede Zeile tut</li>
            <li>eigene Tests schreiben</li>
            <li>selbst herausfinden, warum ein Test rot ist</li>
            <li>fehlende Testschritte selbst bauen</li>
          </ul>
        </section>

        <section aria-labelledby="ein-warum">
          <h3 id="ein-warum">Warum erst Python?</h3>
          <p>
            Robot-Tests lesen sich wie einfache Sätze: „Öffne die Anmeldeseite“, „Melde den Benutzer an“. Hinter jedem
            dieser Schritte steckt ein kleines Stück Python.
          </p>
          <p>
            Solange alles läuft, merkst du davon nichts. Wird ein Test rot, zeigt die Fehlermeldung oft genau auf dieses
            Python. Wer es lesen kann, findet den Fehler selbst. Und wenn es einen Schritt noch nicht gibt, schreibst du ihn
            eben selbst.
          </p>
        </section>

        <section aria-labelledby="ein-ablauf">
          <h3 id="ein-ablauf">So läuft das</h3>
          <ul>
            <li>Du übst direkt hier im Browser. Du musst nichts installieren, und nichts kann kaputtgehen.</li>
            <li>
              Du liest kurze Beispiele, überlegst, was passiert, und probierst es aus. Wenn du hängst, helfen Tipps.
              Fehler sind ausdrücklich erlaubt.
            </li>
            <li>Jede Lektion endet mit „Wofür in Robot Framework?“. So siehst du immer, wofür du das brauchst.</li>
            <li>Dein Fortschritt bleibt in diesem Browser. Mit „Fortschritt exportieren“ sicherst du ihn.</li>
          </ul>
        </section>

        <section aria-labelledby="ein-zeit">
          <h3 id="ein-zeit">Wie viel Zeit?</h3>
          <ul>
            <li>Eine Lektion dauert etwa 30 Minuten. Dreimal pro Woche reicht.</li>
            <li>
              Python dauert etwa 12 Wochen, Robot Framework danach etwa 6 bis 8 Wochen, dann auf deinem eigenen Rechner.
            </li>
            <li>
              {einstufungDa
                ? 'Was du schon kannst, überspringst du. Die Einstufung unten zeigt, wo du einsteigst.'
                : 'Was du schon kannst, überspringst du. Ein kurzer Einstufungstest kommt noch. Bis dahin wählst du unten selbst, wie du einsteigst.'}
            </li>
          </ul>
        </section>
      </div>
    </details>
  );
}
