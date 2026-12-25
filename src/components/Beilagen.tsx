// Weitere Dateien einer Robot-Aufgabe (Resource, Variablendatei, Library, tests.robot, Übungsseite), nur zum Lesen.
import type { Beilage } from '../lib/lektion';
import { Markdown } from './Markdown';

export function Beilagen({ beilagen }: { beilagen: Beilage[] }) {
  if (!beilagen.length) return null;
  return (
    <div className="beilagen">
      {beilagen.map((b) => (
        <details key={b.name} className="beilage" open>
          <summary>
            <span className="datei">{b.name}</span> <span className="werkbank-hinweis">liegt daneben, nur lesen</span>
          </summary>
          <Markdown text={`\`\`\`${b.name.endsWith('.py') ? 'python' : b.name.endsWith('.html') ? 'html' : 'robot'}\n${b.inhalt}\n\`\`\``} />
        </details>
      ))}
    </div>
  );
}
