// Weitere Dateien einer Robot-Aufgabe (Resource, Variablendatei, Library, tests.robot, Übungsseite), nur zum Lesen.
import type { Beilage } from '../lib/lektion';
import { Markdown } from './Markdown';
import { SeitenVorschau } from './Uebungsseite';

const istSeite = (b: Beilage) => b.name.endsWith('.html');

/** Dateien neben dem Test, in der Werkbank. Übungsseiten zeigt `Seiten` in der Lesespalte. */
export function Beilagen({ beilagen }: { beilagen: Beilage[] }) {
  const dateien = beilagen.filter((b) => !istSeite(b));
  if (!dateien.length) return null;
  return (
    <div className="beilagen">
      {dateien.map((b) => (
        <details key={b.name} className="beilage" open>
          <summary>
            <span className="datei">{b.name}</span> <span className="werkbank-hinweis">liegt daneben, nur lesen</span>
          </summary>
          <Markdown text={`\`\`\`${b.name.endsWith('.py') ? 'python' : 'robot'}\n${b.inhalt}\n\`\`\``} />
        </details>
      ))}
    </div>
  );
}

/** Übungsseiten einer Aufgabe in der Lesespalte: gerendert und als HTML, neben dem Code statt eingeklappt darunter. */
export function Seiten({ beilagen, imTest = true }: { beilagen: Beilage[]; imTest?: boolean }) {
  const seiten = beilagen.filter(istSeite);
  if (!seiten.length) return null;
  return (
    <div className="seiten">
      {seiten.map((b) => (
        <SeitenVorschau key={b.name} name={b.name} html={b.inhalt} imTest={imTest} />
      ))}
    </div>
  );
}
