// Alle Änderungen am Fortschritt laufen über diesen Reducer: eine Stelle, testbar ohne Browser.
import { ABSCHLUSS, istHolprig, LEERER_SCHRITT } from './ablauf';
import type { Fortschritt, LektionStand, SchrittStand } from './fortschritt';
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
  | { typ: 'einstufung'; konzepte: Record<string, Niveau> }
  | { typ: 'gesichert'; am: string };

function lektionStand(f: Fortschritt, lektion: Lektion): LektionStand {
  return f.lektionen[lektion.id] ?? { schritte: {}, version: lektion.version };
}

function mitLektion(f: Fortschritt, lektion: Lektion, neu: LektionStand): Fortschritt {
  return { ...f, lektionen: { ...f.lektionen, [lektion.id]: neu } };
}

function aendern(f: Fortschritt, a: Exclude<Aktion, { typ: 'ersetzen' | 'gesichert' }>): Fortschritt {
  switch (a.typ) {
    case 'allgemeines-niveau':
      return { ...f, niveau: a.niveau };

    case 'zuletzt':
      return { ...f, zuletzt: a.lektion };

    case 'schritt': {
      const stand = lektionStand(f, a.lektion);
      const alt = stand.schritte[a.slug] ?? LEERER_SCHRITT;
      const patch = typeof a.aenderung === 'function' ? a.aenderung(alt) : a.aenderung;
      return mitLektion(f, a.lektion, { ...stand, schritte: { ...stand.schritte, [a.slug]: { ...alt, ...patch } } });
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
      return { ...f, einstufung: { ...f.einstufung, ...a.konzepte }, eingestuftAm: new Date().toISOString() };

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
  return { ...aendern(f, a), geaendertAm: new Date().toISOString() };
}
