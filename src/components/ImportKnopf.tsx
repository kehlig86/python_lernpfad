import { useRef } from 'react';

/** Knopf, der eine Exportdatei wählen lässt. Steht im Kopf, auf der Startseite und auf der Seite „Dein Fortschritt“. */
export function ImportKnopf({ onImport, className, children }: { onImport: (datei: File) => void; className: string; children: string }) {
  const feld = useRef<HTMLInputElement>(null);
  return (
    <>
      <button type="button" className={className} onClick={() => feld.current?.click()}>
        {children}
      </button>
      <input
        ref={feld}
        type="file"
        accept="application/json,.json"
        hidden
        onChange={(e) => {
          const datei = e.target.files?.[0];
          if (datei) onImport(datei);
          e.target.value = '';
        }}
      />
    </>
  );
}
