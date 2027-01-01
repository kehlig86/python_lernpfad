import { describe, expect, it } from 'vitest';
import { grobeDauer, lektionsSuche } from '../../src/lib/inhalte';
import { lehrplan } from '../../src/lib/lehrplan';
import type { Lektion } from '../../src/lib/lektion';

const alle = lehrplan.bloecke.flatMap((b) => b.lektionen.map((l) => ({ id: l.id, titel: l.titel, blockId: b.id, dauerMin: 25 }) as Lektion));

describe('Inhalte der Etappen', () => {
  it('nennt die Zeit grob, damit sie keinen Druck macht', () => {
    expect([30, 55, 130, 190].map(grobeDauer)).toEqual(['unter 1 Std.', 'etwa 1 Std.', 'etwa 2 Std.', 'etwa 3 Std.']);
  });

  it('sucht in Lektion und Block über alle Etappen, ohne Groß- und Kleinschreibung', () => {
    expect(lektionsSuche('  ', alle)).toEqual([]);
    expect(lektionsSuche('DICTIONARIES', alle).map((t) => t.lektion.id)).toContain('dictionaries');
    const block = lehrplan.bloecke.at(-1)!;
    expect(lektionsSuche(block.titel, alle).filter((t) => t.block.id === block.id)).toHaveLength(block.lektionen.length);
  });

  it('findet nur Lektionen, die es schon gibt', () => {
    expect(lektionsSuche('dictionaries', [])).toEqual([]);
  });
});
