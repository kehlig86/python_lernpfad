// Aktive Zeit pro Schritt für die Pilot-Auswertung: zählt nur, solange die Seite sichtbar ist und jemand in den
// letzten zwei Minuten getippt, geklickt oder gescrollt hat. Über Nacht offene Tabs verfälschen so nichts.
import { useEffect, useRef } from 'react';

export const TAKT_MS = 5_000;
export const LEERLAUF_MS = 120_000;
const MELDEN_ALLE_MS = 30_000;

/** Reine Zählung, ohne Timer und DOM: testbar. */
export class Zeitmesser {
  private letzteAktivitaet: number;
  private letzterTakt: number;
  private ms = 0;

  constructor(jetzt: number) {
    this.letzteAktivitaet = jetzt;
    this.letzterTakt = jetzt;
  }

  aktivitaet(jetzt: number): void {
    this.letzteAktivitaet = jetzt;
  }

  /** Zeit seit dem letzten Takt zählt, wenn sichtbar und nicht im Leerlauf. Lange Lücken (Ruhezustand) zählen höchstens zwei Takte. */
  takt(jetzt: number, sichtbar: boolean): void {
    const dauer = Math.min(Math.max(jetzt - this.letzterTakt, 0), 2 * TAKT_MS);
    this.letzterTakt = jetzt;
    if (sichtbar && jetzt - this.letzteAktivitaet < LEERLAUF_MS) this.ms += dauer;
  }

  /** Ganze Sekunden abholen; der Rest bleibt für das nächste Mal. */
  abholen(): number {
    const sek = Math.floor(this.ms / 1000);
    this.ms -= sek * 1000;
    return sek;
  }
}

/**
 * Misst aktive Zeit, solange die Komponente mit diesem Schlüssel angezeigt wird, und meldet sie gesammelt
 * (alle 30 Sekunden, beim Verstecken der Seite und beim Wechsel). `schluessel` = was gemessen wird, etwa der Schritt.
 */
export function useAktiveZeit(schluessel: string | null, melden: (schluessel: string, sekunden: number) => void): void {
  const meldenRef = useRef(melden);
  meldenRef.current = melden;

  useEffect(() => {
    // Der Schlüssel reist mit: Beim Wechsel meldet das Aufräumen die Zeit des alten Schritts, nicht des neuen.
    if (schluessel === null) return;
    const messer = new Zeitmesser(Date.now());
    const sichtbar = () => document.visibilityState === 'visible';
    const abliefern = () => {
      messer.takt(Date.now(), sichtbar());
      const sek = messer.abholen();
      if (sek > 0) meldenRef.current(schluessel, sek);
    };
    const aktiv = () => messer.aktivitaet(Date.now());
    const optionen = { capture: true, passive: true } as const;
    const ereignisse = ['pointerdown', 'keydown', 'wheel', 'scroll', 'touchstart'] as const;
    for (const e of ereignisse) window.addEventListener(e, aktiv, optionen);
    const sichtwechsel = () => {
      if (sichtbar()) {
        messer.takt(Date.now(), false);
        aktiv();
      } else {
        abliefern();
      }
    };
    document.addEventListener('visibilitychange', sichtwechsel);
    const takt = setInterval(() => messer.takt(Date.now(), sichtbar()), TAKT_MS);
    const melden = setInterval(abliefern, MELDEN_ALLE_MS);
    return () => {
      clearInterval(takt);
      clearInterval(melden);
      for (const e of ereignisse) window.removeEventListener(e, aktiv, optionen);
      document.removeEventListener('visibilitychange', sichtwechsel);
      abliefern();
    };
  }, [schluessel]);
}
