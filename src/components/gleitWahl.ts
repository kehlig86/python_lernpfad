import { useEffect, useRef, useState } from 'react';

/**
 * Gleitende Auswahl-Marke für Knopfgruppen (Übergänge 4 und 1): Die Gruppe bekommt `--wahl` (Index der gewählten
 * Option) und eine Klasse, die bei jedem Wechsel zwischen zwei gleichen Animationen wechselt. So staucht sich die
 * Marke bei jedem Ankommen kurz, nicht nur beim ersten Mal.
 */
export function useGleitWahl(index: number): { className: string; style: React.CSSProperties } {
  const vorher = useRef(index);
  const [zug, setZug] = useState(0);
  useEffect(() => {
    if (vorher.current !== index && vorher.current >= 0 && index >= 0) setZug((z) => z + 1);
    vorher.current = index;
  }, [index]);
  const klasse = index < 0 ? 'gleit-wahl gleit-keine' : `gleit-wahl${zug ? (zug % 2 ? ' gleit-a' : ' gleit-b') : ''}`;
  return { className: klasse, style: { '--wahl': Math.max(0, index) } as React.CSSProperties };
}
