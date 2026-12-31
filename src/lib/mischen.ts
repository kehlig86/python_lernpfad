/** Feste Zufallsreihenfolge 0..n-1 aus einem Text (Fisher-Yates mit mulberry32). */
export function mischen(n: number, saat: string): number[] {
  let h = 2166136261;
  for (const c of saat) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  const zufall = () => {
    h = (h + 0x6d2b79f5) | 0;
    let t = Math.imul(h ^ (h >>> 15), 1 | h);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const liste = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(zufall() * (i + 1));
    [liste[i], liste[j]] = [liste[j], liste[i]];
  }
  return liste;
}
