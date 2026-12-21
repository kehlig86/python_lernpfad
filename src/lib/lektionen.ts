import { parseLektion, type Lektion } from './lektion';

// Alle Lektionen werden beim Build eingebunden. Neue Lektion = neue .md-Datei unter lessons/.
const dateien = import.meta.glob('../../lessons/**/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>;

export const lektionen: Lektion[] = Object.entries(dateien)
  .map(([pfad, roh]) => parseLektion(roh, pfad.replace('../../', '')))
  .sort((a, b) => a.stufe - b.stufe || a.block - b.block || a.nummer - b.nummer);
