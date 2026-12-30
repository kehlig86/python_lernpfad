import { useEffect, useRef, useState } from 'react';

const DAUER_MS = 2000;

/**
 * Gedrückt halten statt zweitem Klick (Übergang 2), nur für Aktionen, die sich nicht rückgängig machen lassen.
 * Maus und Touch: halten; Tastatur: Leertaste oder Enter halten. Loslassen vor Ende bricht ab.
 */
export function HalteKnopf({ text, haltenText, beschreibung, onFertig }: {
  text: string;
  haltenText: string;
  /** id des Texts, der erklärt, was passiert und wie lange man hält. */
  beschreibung: string;
  onFertig: () => void;
}) {
  const [haelt, setHaelt] = useState(false);
  const uhr = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(uhr.current), []);
  const start = () => {
    if (haelt) return;
    setHaelt(true);
    window.clearTimeout(uhr.current);
    uhr.current = window.setTimeout(() => {
      setHaelt(false);
      onFertig();
    }, DAUER_MS);
  };
  const abbruch = () => {
    window.clearTimeout(uhr.current);
    setHaelt(false);
  };
  return (
    <button
      type="button"
      className={haelt ? 'knopf knopf-gefahr halte-knopf haelt' : 'knopf knopf-gefahr halte-knopf'}
      aria-describedby={beschreibung}
      onPointerDown={(e) => {
        if (e.button === 0) start();
      }}
      onPointerUp={abbruch}
      onPointerLeave={abbruch}
      onPointerCancel={abbruch}
      onKeyDown={(e) => {
        if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) {
          e.preventDefault();
          start();
        }
      }}
      onKeyUp={(e) => {
        if (e.key === ' ' || e.key === 'Enter') abbruch();
      }}
      onBlur={abbruch}
      onContextMenu={(e) => e.preventDefault()}
    >
      <span className="halte-fuellung" aria-hidden="true" />
      <span className="halte-text">{haelt ? haltenText : text}</span>
    </button>
  );
}
