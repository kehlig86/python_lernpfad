// Kommandozeile unter dem Editor bei Robot-Aufgaben: `robot … tests.robot`, Enter startet den Lauf.
export function BefehlZeile({ wert, nurLesen = false, onAenderung, onAusfuehren }: {
  wert: string;
  nurLesen?: boolean;
  onAenderung: (wert: string) => void;
  onAusfuehren: () => void;
}) {
  return (
    <label className="befehl">
      <span className="befehl-prompt" aria-hidden="true">
        $
      </span>
      <span className="sr-only">Befehl, mit dem der Test startet</span>
      <input
        type="text"
        value={wert}
        readOnly={nurLesen}
        spellCheck={false}
        autoCapitalize="off"
        autoComplete="off"
        onChange={(e) => onAenderung(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            onAusfuehren();
          }
        }}
      />
    </label>
  );
}
