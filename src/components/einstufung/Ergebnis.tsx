// Ergebnis der Einstufung: Themen nach Stand, Knöpfe zum Übernehmen, Start-Empfehlung und Weiterprüfen.
import { blockName, einstufungsAufgaben, geschaetzteMinuten, type Auswertung } from '../../lib/einstufung';
import type { Lektion, Niveau } from '../../lib/lektion';
import { NIVEAU_INFO } from '../../lib/niveau';

/** Reihenfolge der Gruppen im Ergebnis: zuerst, was man überspringen kann. */
const GRUPPEN: { niveau: Niveau; titel: string }[] = [
  { niveau: 'sicher', titel: 'Kannst du schon, überspringbar' },
  { niveau: 'basis', titel: 'Teilweise bekannt' },
  { niveau: 'einstieg', titel: 'Neu für dich' },
];

/**
 * Ergebnis nach Themen, gruppiert nach Stand (F99): Die Gruppe sagt Stand und Niveau einmal, die Zeile nur Titel
 * und Treffer. So muss niemand neunmal „Neu für dich, Niveau Einstieg“ lesen.
 */
export function ErgebnisGruppen({ auswertung }: { auswertung: Auswertung }) {
  return (
    <div className="einstufung-gruppen">
      {GRUPPEN.map(({ niveau, titel }) => {
        const zeilen = auswertung.lektionen.filter((e) => e.niveau === niveau);
        if (!zeilen.length) return null;
        return (
          <section key={niveau} className={`einstufung-gruppe einstufung-gruppe-${niveau}`} aria-label={titel}>
            <div className="einstufung-gruppe-kopf">
              <h2>
                {titel} <span className="einstufung-gruppe-zahl">({zeilen.length})</span>
              </h2>
              {niveau !== 'sicher' && <span className="einstufung-gruppe-niveau">Niveau {NIVEAU_INFO[niveau].name}</span>}
            </div>
            <ul className="einstufung-gruppe-liste">
              {zeilen.map((e) => (
                <li key={e.lektion.id} className="einstufung-zeile">
                  <span>{e.lektion.titel}</span>
                  <span className="einstufung-anzahl">
                    {e.richtig} von {e.anzahl} richtig
                  </span>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}

/** Knöpfe direkt unter der Empfehlung, nicht erst nach der Liste (F99). */
export function ErgebnisKnoepfe({ mitStart, onStarten, onUebernehmen, onVerwerfen }: {
  mitStart: boolean;
  onStarten: () => void;
  onUebernehmen: () => void;
  onVerwerfen: () => void;
}) {
  return (
    <div className="abschluss-knoepfe">
      {mitStart ? (
        <>
          <button type="button" className="knopf knopf-weiter" onClick={onStarten}>
            Übernehmen und starten
          </button>
          <button type="button" className="knopf knopf-hell" onClick={onUebernehmen}>
            Übernehmen, zum Lernpfad
          </button>
        </>
      ) : (
        <button type="button" className="knopf knopf-weiter" onClick={onUebernehmen}>
          Ergebnis übernehmen
        </button>
      )}
      <button type="button" className="knopf knopf-hell" onClick={onVerwerfen}>
        Verwerfen
      </button>
    </div>
  );
}

/** Empfohlener Start als eigene Zeile oben in der Ergebniskarte (F99). */
export function StartZeile({ startTitel }: { startTitel: string | null }) {
  return startTitel ? (
    <p className="ergebnis-start">
      Empfohlener Start: <strong>{startTitel}</strong>
    </p>
  ) : (
    <p className="ergebnis-start">
      <strong>Alles, was die Einstufung abdeckt, kannst du schon.</strong>
    </p>
  );
}

export const STARTEN_OHNE_NACHTEIL = 'Auf dem Niveau Einstieg zu starten ist kein Nachteil: Du lernst dasselbe, nur mit mehr Erklärung und früheren Tipps.';

/** Angebot, mit dem nächsten Block weiterzuprüfen: freiwillig, mit Zeitangabe, auch später im Lernpfad möglich. */
export function Weiterpruefen({ nach, naechster, lektionen, onWeiter }: {
  nach: string;
  /** Nächster Block in der Lernreihenfolge, auch aus dem anderen Fach. */
  naechster: string;
  lektionen: Lektion[];
  onWeiter: () => void;
}) {
  const aufgaben = einstufungsAufgaben(lektionen, [naechster]);
  const neuerName = blockName(naechster);
  return (
    <section className="einstufung-weiter" aria-labelledby="weiterpruefen-titel">
      <h2 id="weiterpruefen-titel">Willst du mehr prüfen?</h2>
      <p>
        {blockName(nach)} sitzt. Mit {neuerName} wird dein Weg genauer: {aufgaben.length} Aufgaben, etwa{' '}
        {geschaetzteMinuten(aufgaben)} Minuten. Du kannst auch später weitermachen, im Lernpfad bei {neuerName}.
      </p>
      <div>
        <button type="button" className="knopf knopf-hell" onClick={onWeiter}>
          Übernehmen und weiterprüfen
        </button>
      </div>
    </section>
  );
}

/** ["A"] → "A", ["A", "B"] → "A und B", ["A", "B", "C"] → "A, B und C". */
export function aufzaehlung(teile: string[]): string {
  return teile.length > 1 ? `${teile.slice(0, -1).join(', ')} und ${teile.at(-1)}` : teile[0];
}
