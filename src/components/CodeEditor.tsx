import { useEffect, useRef, type RefObject } from 'react';
import { monaco, SCHRIFT, THEMA } from '../lib/monaco';

interface Props {
  wert: string;
  label: string;
  /** Hervorhebung: Python (Standard) oder Robot Framework (.robot). */
  sprache?: 'python' | 'robotframework';
  nurLesen?: boolean;
  fehlerZeile?: number | null;
  fehlerText?: string;
  onAenderung?: (wert: string) => void;
  onAusfuehren?: (wert: string) => void;
  /** Liest den Stand direkt aus dem Editor. Ein Klick gleich nach dem letzten Tastendruck käme sonst vor dem React-Stand an (U16). */
  aktuell?: RefObject<(() => string) | null>;
}

const ZEILENHOEHE = 21;
const FOKUSSIERBAR = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), summary, [tabindex]:not([tabindex="-1"])';

/** Fokus auf das nächste Bedienelement hinter dem Editor. Tab rückt im Editor ein, Esc führt heraus. */
function fokusDanach(element: HTMLElement): void {
  const kandidaten = [...document.querySelectorAll<HTMLElement>(FOKUSSIERBAR)].filter(
    (e) => !element.contains(e) && element.compareDocumentPosition(e) & Node.DOCUMENT_POSITION_FOLLOWING && e.getClientRects().length > 0,
  );
  kandidaten[0]?.focus();
}

const POLSTER = 24;

export function CodeEditor({ wert, label, sprache = 'python', nurLesen, fehlerZeile, fehlerText, onAenderung, onAusfuehren, aktuell }: Props) {
  const huelle = useRef<HTMLDivElement>(null);
  const editorRef = useRef<monaco.editor.IStandaloneCodeEditor | null>(null);
  const rueckrufe = useRef({ onAenderung, onAusfuehren });
  rueckrufe.current = { onAenderung, onAusfuehren };
  // Eigene Eingaben, die noch nicht als `wert` zurückgekommen sind. Beim schnellen Tippen kommt ein älterer Wert
  // oft erst an, wenn schon weitergetippt wurde. Ihn zu setzen, würde Zeichen löschen und den Cursor an den Anfang werfen.
  const ausstehend = useRef<string[]>([]);
  const setztSelbst = useRef(false);

  useEffect(() => {
    const element = huelle.current!;
    const editor = monaco.editor.create(element, {
      value: wert,
      language: sprache,
      theme: THEMA,
      readOnly: nurLesen,
      domReadOnly: nurLesen,
      readOnlyMessage: { value: 'Hier lässt sich nichts mehr ändern.' },
      ariaLabel: `${label}. Tab rückt ein, Escape verlässt den Editor.`,
      fontFamily: SCHRIFT,
      fontSize: 14,
      lineHeight: ZEILENHOEHE,
      tabSize: 4,
      insertSpaces: true,
      detectIndentation: false,
      minimap: { enabled: false },
      scrollBeyondLastLine: false,
      automaticLayout: true,
      overviewRulerLanes: 0,
      hideCursorInOverviewRuler: true,
      renderLineHighlight: nurLesen ? 'none' : 'line',
      // Lesecode umbrechen: Auf dem Handy wäre sonst genau der gefragte Teil rechts abgeschnitten (F130).
      wordWrap: nurLesen ? 'on' : 'off',
      // Umbrochene Lesezeilen tief eingerückt: Sie sehen nicht aus wie eine neue Zeile Code (UX-25).
      wrappingIndent: nurLesen ? 'deepIndent' : 'indent',
      padding: { top: 12, bottom: 12 },
      scrollbar: { alwaysConsumeMouseWheel: false },
      // Achtung: .haupt ist ein Container (container-type) und damit Bezugsrahmen für position: fixed.
      // Hover und Vorschläge sind derzeit nicht gebündelt; wer sie dazunimmt, prüft ihre Lage im Browser.
      fixedOverflowWidgets: true,
      // Markierte Lücke + getipptes Anführungszeichen: Ohne diese Option setzt Monaco die Markierung in Anführungszeichen,
      // und das selbst getippte Schlusszeichen kommt doppelt dazu ("wert""). Automatisch geschlossene Zeichen
      // überschreibt Monaco dagegen beim Weitertippen, das bleibt an.
      autoSurround: 'never',
      // Lernende sollen selbst tippen: keine Wort-Vorschläge.
      quickSuggestions: false,
      suggestOnTriggerCharacters: false,
      wordBasedSuggestions: 'off',
      contextmenu: false,
    });
    editorRef.current = editor;

    const startZeilen = editor.getModel()?.getLineCount() ?? 1;
    const passeHoeheAn = () => {
      if (nurLesen) {
        // Umgebrochene Zeilen zählen mit: die Höhe kommt aus dem Inhalt, nicht aus der Zeilenzahl.
        element.style.height = `${Math.min(editor.getContentHeight(), 26 * ZEILENHOEHE + POLSTER)}px`;
        return;
      }
      // Platz für den Startcode plus drei Zeilen zum Schreiben, mindestens 6: Eine Zeile Aufgabe braucht keine 10 leeren
      // (U11). Danach wächst der Editor erst, wenn der Code länger wird, nicht bei jeder neuen Zeile.
      const zeilen = editor.getModel()?.getLineCount() ?? 1;
      const sichtbar = Math.min(Math.max(zeilen, startZeilen + 3, 6), 26);
      element.style.height = `${sichtbar * ZEILENHOEHE + POLSTER}px`;
    };
    passeHoeheAn();
    if (aktuell) aktuell.current = () => editor.getValue();
    const groesse = editor.onDidContentSizeChange(() => {
      if (nurLesen) passeHoeheAn();
    });

    const aenderung = editor.onDidChangeModelContent(() => {
      passeHoeheAn();
      const neu = editor.getValue();
      if (!setztSelbst.current) {
        ausstehend.current.push(neu);
        if (ausstehend.current.length > 200) ausstehend.current.shift();
      }
      rueckrufe.current.onAenderung?.(neu);
    });
    editor.addAction({
      id: 'lernpfad.ausfuehren',
      label: 'Code ausführen',
      // CtrlCmd = Strg, auf dem Mac ⌘. WinCtrl = auf dem Mac die Strg-Taste: Wer dort Strg+Enter drückt,
      // bekommt sonst eine Leerzeile statt eines Laufs.
      keybindings: [monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter, monaco.KeyMod.WinCtrl | monaco.KeyCode.Enter],
      run: () => rueckrufe.current.onAusfuehren?.(editor.getValue()),
    });

    // Ohne offenes Widget (Suche, Vorschläge, Fehlerhinweis) führt Esc aus dem Editor heraus, wie Tab sonst.
    editor.addCommand(monaco.KeyCode.Escape, () => fokusDanach(element),
      '!suggestWidgetVisible && !findWidgetVisible && !markersNavigationVisible && !parameterHintsVisible');

    return () => {
      aenderung.dispose();
      groesse.dispose();
      if (aktuell) aktuell.current = null;
      editor.dispose();
      editorRef.current = null;
    };
    // Editor wird pro Schritt einmal erzeugt; Wertänderungen laufen über den Effekt unten.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const editor = editorRef.current;
    if (!editor) return;
    // Echo einer eigenen Eingabe, auch ein veraltetes: nichts überschreiben, nur abhaken.
    const echo = ausstehend.current.indexOf(wert);
    if (echo >= 0) {
      ausstehend.current.splice(0, echo + 1);
      return;
    }
    // Von außen gesetzt (Code zurücksetzen, Musterlösung, anderer Schritt).
    ausstehend.current = [];
    if (editor.getValue() !== wert) {
      setztSelbst.current = true;
      editor.setValue(wert);
      setztSelbst.current = false;
    }
  }, [wert]);

  // Schreibschutz kann sich nach dem Anlegen ändern (z. B. Einstufung: Versuche aufgebraucht).
  useEffect(() => {
    editorRef.current?.updateOptions({ readOnly: nurLesen, domReadOnly: nurLesen, renderLineHighlight: nurLesen ? 'none' : 'line' });
  }, [nurLesen]);

  useEffect(() => {
    const editor = editorRef.current;
    const model = editor?.getModel();
    if (!editor || !model) return;
    if (fehlerZeile && fehlerZeile >= 1 && fehlerZeile <= model.getLineCount()) {
      monaco.editor.setModelMarkers(model, 'lernpfad', [
        {
          severity: monaco.MarkerSeverity.Error,
          message: fehlerText || 'Fehler in dieser Zeile',
          startLineNumber: fehlerZeile,
          endLineNumber: fehlerZeile,
          startColumn: model.getLineFirstNonWhitespaceColumn(fehlerZeile) || 1,
          endColumn: model.getLineMaxColumn(fehlerZeile),
        },
      ]);
      editor.revealLineInCenterIfOutsideViewport(fehlerZeile);
    } else {
      monaco.editor.setModelMarkers(model, 'lernpfad', []);
    }
  }, [fehlerZeile, fehlerText]);

  // Gesperrt sichtbar machen: kein Cursor, Hinweis "Nur lesen" statt "Esc: Editor verlassen" (Rückmeldung Kai).
  return <div ref={huelle} className={nurLesen ? 'editor editor-nur-lesen' : 'editor'} />;
}
