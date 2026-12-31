// Alle Änderungen am Fortschritt laufen über diesen Reducer: eine Stelle, testbar ohne Browser.
import { ABSCHLUSS, istHolprig, LEERER_SCHRITT } from './ablauf';
import { MAX_EINSTUFUNGS_LAEUFE, type EinstufungsLauf, type Fortschritt, type LektionStand, type SchrittStand, type Startweg } from './fortschritt';
import { alleStarts, istAufgabe, type Lektion, type Niveau, type Schritt } from './lektion';
import { kartenAnlegen, kartenBewerten } from './wiederholung';

export type StandAenderung = Partial<SchrittStand> | ((stand: SchrittStand) => Partial<SchrittStand>);

export type Aktion =
  | { typ: 'ersetzen'; fortschritt: Fortschritt }
  | { typ: 'allgemeines-niveau'; niveau: Niveau }
  | { typ: 'zuletzt'; lektion: string }
  | { typ: 'schritt'; lektion: Lektion; slug: string; aenderung: StandAenderung }
  | { typ: 'gehe-zu'; lektion: Lektion; schritte: Schritt[]; ziel: number | typeof ABSCHLUSS }
  | { typ: 'lektions-niveau'; lektion: Lektion; niveau: Niveau | undefined }
  | { typ: 'karte-bewertet'; schluessel: string; richtig: boolean }
  /** Übernommene Einstufung; `niveau` setzt zusätzlich das allgemeine Niveau (für Lektionen ohne Einstufung). */
  | { typ: 'einstufung'; konzepte: Record<string, Niveau>; niveau?: Niveau }
  /** Einstufung verworfen oder abgebrochen: nur der Durchgang für die Auswertung. */
  | { typ: 'einstufungs-lauf'; lauf: EinstufungsLauf }
  /** Aktive Zeit in einem Schritt, gesammelt gemeldet. */
  | { typ: 'zeit'; lektion: Lektion; slug: string; sekunden: number }
  /** Gewählter Einstieg; nur der erste zählt. */
  | { typ: 'startweg'; weg: Startweg }
  | { typ: 'gesichert'; am: string };

function lektionStand(f: Fortschritt, lektion: Lektion): LektionStand {
  return f.lektionen[lektion.id] ?? { schritte: {}, version: lektion.version };
}

function mitLektion(f: Fortschritt, lektion: Lektion, neu: LektionStand): Fortschritt {
  return { ...f, lektionen: { ...f.lektionen, [lektion.id]: neu } };
}

/** Nur Messwerte für die Auswertung, kein Lernstand: ändern geaendertAm nicht (sonst mahnt die Sicherungs-Erinnerung grundlos). */
function messen(f: Fortschritt, a: Extract<Aktion, { typ: 'zeit' | 'einstufungs-lauf' | 'startweg' }>, jetzt = new Date()): Fortschritt {
  if (a.typ === 'startweg') return f.startweg ? f : { ...f, startweg: a.weg };
  if (a.typ === 'einstufungs-lauf') return { ...f, einstufungsLaeufe: [...(f.einstufungsLaeufe ?? []), a.lauf].slice(-MAX_EINSTUFUNGS_LAEUFE) };
  const stand = lektionStand(f, a.lektion);
  const alt = stand.schritte[a.slug] ?? LEERER_SCHRITT;
  const neu: SchrittStand = {
    ...alt,
    aktivSek: (alt.aktivSek ?? 0) + a.sekunden,
    begonnenAm: alt.begonnenAm ?? new Date(jetzt.getTime() - a.sekunden * 1000).toISOString(),
  };
  return mitLektion(f, a.lektion, { ...stand, schritte: { ...stand.schritte, [a.slug]: neu } });
}

function aendern(f: Fortschritt, a: Exclude<Aktion, { typ: 'ersetzen' | 'gesichert' | 'zeit' | 'einstufungs-lauf' | 'startweg' }>): Fortschritt {
  switch (a.typ) {
    case 'allgemeines-niveau':
      return { ...f, niveau: a.niveau };

    case 'zuletzt':
      return { ...f, zuletzt: a.lektion };

    case 'schritt': {
      const stand = lektionStand(f, a.lektion);
      const alt = stand.schritte[a.slug] ?? LEERER_SCHRITT;
      const patch = typeof a.aenderung === 'function' ? a.aenderung(alt) : a.aenderung;
      const neu: SchrittStand = { ...alt, ...patch };
      const geradeErledigt = neu.erledigt && !alt.erledigt;
      if (geradeErledigt && !neu.erledigtAm) neu.erledigtAm = new Date().toISOString();
      // Beim gelösten Schritt stehen bleiben, bis jemand auf „Weiter“ klickt: Sonst verschwindet das Ergebnis des ersten
      // Schritts im selben Moment, weil ohne `aktiv` der nächste offene Schritt gezeigt wird.
      return mitLektion(f, a.lektion, { ...stand, ...(geradeErledigt && { aktiv: a.slug }), schritte: { ...stand.schritte, [a.slug]: neu } });
    }

    case 'gehe-zu': {
      const stand = lektionStand(f, a.lektion);
      const fertig = a.ziel === ABSCHLUSS;
      const neu: LektionStand = {
        ...stand,
        aktiv: fertig ? ABSCHLUSS : a.schritte[a.ziel as number].slug,
        abgeschlossenAm: fertig ? (stand.abgeschlossenAm ?? new Date().toISOString()) : stand.abgeschlossenAm,
      };
      const karten = fertig ? kartenAnlegen(f.karten, a.lektion, istHolprig(a.schritte, neu)) : f.karten;
      return { ...mitLektion(f, a.lektion, neu), karten };
    }

    // Niveau wechseln: unveränderter Startcode folgt dem neuen Niveau, eigener Code bleibt.
    case 'lektions-niveau': {
      const stand = lektionStand(f, a.lektion);
      const schritte = { ...stand.schritte };
      for (const s of a.lektion.schritte) {
        const st = schritte[s.slug];
        if (st?.code !== undefined && !st.erledigt && istAufgabe(s.typ) && alleStarts(s).includes(st.code)) {
          schritte[s.slug] = { ...st, code: undefined };
        }
      }
      return mitLektion(f, a.lektion, { ...stand, niveau: a.niveau, schritte });
    }

    // Neue Einstufung überschreibt die getesteten Konzepte, andere bleiben. Pro Lektion gewählte Niveaus bleiben vorrangig.
    case 'einstufung':
      return {
        ...f,
        einstufung: { ...f.einstufung, ...a.konzepte },
        eingestuftAm: new Date().toISOString(),
        ...(a.niveau && { niveau: a.niveau }),
      };

    case 'karte-bewertet': {
      const alt = f.karten?.[a.schluessel];
      return alt ? { ...f, karten: { ...f.karten, [a.schluessel]: kartenBewerten(alt, a.richtig) } } : f;
    }
  }
}

export function fortschrittReducer(f: Fortschritt, a: Aktion): Fortschritt {
  if (a.typ === 'ersetzen') return a.fortschritt;
  // Ein Export ändert keinen Lernstand: geaendertAm bleibt, sonst wäre direkt danach wieder etwas „ungesichert“.
  if (a.typ === 'gesichert') return { ...f, gesichertAm: a.am };
  if (a.typ === 'zeit' || a.typ === 'einstufungs-lauf' || a.typ === 'startweg') return messen(f, a);
  return { ...aendern(f, a), geaendertAm: new Date().toISOString() };
}
