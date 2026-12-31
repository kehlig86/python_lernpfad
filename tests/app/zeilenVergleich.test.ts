import { describe, expect, test } from 'vitest';
import { zeilenVergleich } from '../../src/lib/zeilenVergleich';

const markiert = (z: { teile: { text: string; markiert: boolean }[] }) => z.teile.filter((t) => t.markiert).map((t) => t.text).join('|');

describe('zeilenVergleich', () => {
  test('ein Wort anders: nur die Zeile und darin die Stelle', () => {
    const r = zeilenVergleich('Browser öffnen\nBenutzer abmelden\nAbmelden', 'Browser öffnen\nBenutzer anmelden\nAbmelden');
    expect(r.vorhersage.map((z) => z.art)).toEqual(['gleich', 'anders', 'gleich']);
    expect(markiert(r.vorhersage[1])).toBe('b');
    expect(markiert(r.ausgabe[1])).toBe('n');
  });

  test('vergessene Zeile in der Mitte: die folgenden bleiben richtig', () => {
    const r = zeilenVergleich('a\nc', 'a\nb\nc');
    expect(r.vorhersage.map((z) => z.art)).toEqual(['gleich', 'gleich']);
    expect(r.ausgabe.map((z) => z.art)).toEqual(['gleich', 'allein', 'gleich']);
  });

  test('ein Leerzeichen zu viel wird als Stelle sichtbar', () => {
    const r = zeilenVergleich('Port:  8443', 'Port: 8443');
    expect(markiert(r.vorhersage[0])).toBe(' ');
    // Auf der Ausgabeseite fehlt nichts sichtbar: ein schmales Zeichen markiert die Stelle.
    expect(markiert(r.ausgabe[0])).toBe('\u2009');
  });

  test('Leerzeichen am Zeilenende und Leerzeilen am Rand zählen nicht', () => {
    const r = zeilenVergleich('\na  \nb\n\n', 'a\nb');
    expect(r.vorhersage.every((z) => z.art === 'gleich')).toBe(true);
  });
});
