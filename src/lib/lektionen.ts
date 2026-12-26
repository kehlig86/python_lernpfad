import { kursRang } from './lehrplan';
import { parseLektion, type Lektion } from './lektion';

// Alle Lektionen werden beim Build eingebunden. Neue Lektion = neue .md-Datei unter lessons/.
const dateien = import.meta.glob('../../lessons/**/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>;

export const lektionen: Lektion[] = Object.entries(dateien)
  .map(([pfad, roh]) => parseLektion(roh, pfad.replace('../../', '')))
  // Lernreihenfolge aus dem Lehrplan (Etappen), nicht nach Stufe: Stufe 2 Block 1 gehört zu Etappe 1.
  .sort((a, b) => kursRang(a.id) - kursRang(b.id));
