/**
 * Ansichten als Hash in der Adresse (#/lektion/s1-b01-l01): Browser-Zurück bleibt in der App, Lektionen lassen sich verlinken.
 * Hash statt Pfad, weil GitHub Pages unbekannte Pfade nicht auf index.html umleitet.
 */
import type { EinstufungsStufe } from './einstufung';

export type Route =
  | { art: 'start' }
  | { art: 'lektion'; id: string }
  | { art: 'wiederholung' }
  /** Ohne bloecke: Teil 1. Mit bloecke: Block-Check in `stufe`. */
  | { art: 'einstufung'; fokusNiveau?: boolean; bloecke?: number[]; stufe?: EinstufungsStufe }
  | { art: 'fortschritt' };

export function routeZuHash(route: Route): string {
  switch (route.art) {
    case 'start':
      return '#/';
    case 'lektion':
      return `#/lektion/${encodeURIComponent(route.id)}`;
    case 'wiederholung':
      return '#/wiederholung';
    case 'fortschritt':
      return '#/fortschritt';
    case 'einstufung':
      if (route.fokusNiveau) return '#/einstufung/niveau';
      if (route.bloecke?.length === 1) return `#/einstufung/stufe-${route.stufe ?? 1}/block-${route.bloecke[0]}`;
      return '#/einstufung';
  }
}

export interface RoutenPruefung {
  /** Gibt es diese Lektion? */
  lektion: (id: string) => boolean;
  /** Ist die Einstufung (Teil 1) erreichbar? Die Niveau-Wahl ist es immer. */
  einstufung: boolean;
  /** Gibt es für diesen Block Einstufungsaufgaben? */
  blockCheck: (block: number, stufe: EinstufungsStufe) => boolean;
}

/** Liest den Hash. Unbekanntes oder nicht Erreichbares führt zur Startseite. */
export function hashZuRoute(hash: string, pruefung: RoutenPruefung): Route {
  const teile = hash.replace(/^#\/?/, '').split('/').filter(Boolean);
  const [art, a, b] = teile;
  if (art === 'lektion' && a && teile.length === 2) {
    const id = decodeURIComponent(a);
    if (pruefung.lektion(id)) return { art: 'lektion', id };
  }
  if (art === 'fortschritt' && teile.length === 1) return { art: 'fortschritt' };
  if (art === 'wiederholung' && teile.length === 1) return { art: 'wiederholung' };
  if (art === 'einstufung') {
    if (teile.length === 1 && pruefung.einstufung) return { art: 'einstufung' };
    if (a === 'niveau' && teile.length === 2) return { art: 'einstufung', fokusNiveau: true };
    const stufe = Number(/^stufe-([12])$/.exec(a ?? '')?.[1]) as EinstufungsStufe;
    const block = Number(/^block-(\d{1,2})$/.exec(b ?? '')?.[1]);
    if (pruefung.einstufung && stufe && block && teile.length === 3 && pruefung.blockCheck(block, stufe)) {
      return { art: 'einstufung', bloecke: [block], stufe };
    }
  }
  return { art: 'start' };
}
