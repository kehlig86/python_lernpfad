/**
 * Ansichten als Hash in der Adresse (#/lektion/ausgabe-und-kommentare): Browser-Zurück bleibt in der App, Lektionen lassen sich verlinken.
 * Hash statt Pfad, weil GitHub Pages unbekannte Pfade nicht auf index.html umleitet.
 */
export type Route =
  | { art: 'start' }
  | { art: 'lektion'; id: string }
  | { art: 'wiederholung' }
  /** Ohne bloecke: Teil 1. Mit bloecke: Block-Check für diesen Block (ID aus dem Lehrplan). */
  | { art: 'einstufung'; fokusNiveau?: boolean; bloecke?: string[] }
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
      if (route.bloecke?.length === 1) return `#/einstufung/${encodeURIComponent(route.bloecke[0])}`;
      return '#/einstufung';
  }
}

export interface RoutenPruefung {
  /** Gibt es diese Lektion? */
  lektion: (id: string) => boolean;
  /** Ist die Einstufung (Teil 1) erreichbar? Die Niveau-Wahl ist es immer. */
  einstufung: boolean;
  /** Gibt es für diesen Block Einstufungsaufgaben? */
  blockCheck: (block: string) => boolean;
}

/** Liest den Hash. Unbekanntes oder nicht Erreichbares führt zur Startseite. */
export function hashZuRoute(hash: string, pruefung: RoutenPruefung): Route {
  const teile = hash.replace(/^#\/?/, '').split('/').filter(Boolean);
  const [art, a] = teile;
  if (art === 'lektion' && a && teile.length === 2) {
    const id = decodeURIComponent(a);
    if (pruefung.lektion(id)) return { art: 'lektion', id };
  }
  if (art === 'fortschritt' && teile.length === 1) return { art: 'fortschritt' };
  if (art === 'wiederholung' && teile.length === 1) return { art: 'wiederholung' };
  if (art === 'einstufung') {
    if (teile.length === 1 && pruefung.einstufung) return { art: 'einstufung' };
    if (a === 'niveau' && teile.length === 2) return { art: 'einstufung', fokusNiveau: true };
    const block = a && decodeURIComponent(a);
    if (pruefung.einstufung && block && teile.length === 2 && pruefung.blockCheck(block)) return { art: 'einstufung', bloecke: [block] };
  }
  return { art: 'start' };
}
