// Namen im Bericht auf der Auswertungsseite (auswertung.html).
import { describe, expect, it } from 'vitest';
import { doppelteNamen, nameVorschlagen } from '../../src/auswertung/namen';

describe('Namen auf der Auswertungsseite', () => {
  it('übernimmt einen sprechenden Dateinamen ohne .json', () => {
    expect(nameVorschlagen('anna.json', [])).toBe('anna');
    expect(nameVorschlagen('Ben Müller.JSON', [])).toBe('Ben Müller');
  });

  it('nummeriert Dateien, die noch wie jeder Export heißen', () => {
    expect(nameVorschlagen('python-lernpfad-fortschritt-2027-01-12.json', [])).toBe('Person 1');
    expect(nameVorschlagen('python-lernpfad-fortschritt-2027-01-12 (1).json', ['Person 1'])).toBe('Person 2');
    expect(nameVorschlagen('python-lernpfad-fortschritt-2027-01-12(2).json', ['Person 1', 'Person 3'])).toBe('Person 2');
    expect(nameVorschlagen('.json', [])).toBe('Person 1');
  });

  it('macht doppelte Namen eindeutig und findet doppelte Eingaben', () => {
    expect(nameVorschlagen('anna.json', ['anna'])).toBe('anna (2)');
    expect(nameVorschlagen('anna.json', ['anna', 'anna (2)'])).toBe('anna (3)');
    expect([...doppelteNamen(['Anna', 'Ben', 'Anna ', 'Cem'])]).toEqual(['Anna']);
    expect(doppelteNamen(['Anna', 'Ben']).size).toBe(0);
  });
});
