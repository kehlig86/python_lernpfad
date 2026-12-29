import { useSyncExternalStore } from 'react';
import { beobachteHinweise, hinweisGesehen, hinweiseStand, merkeHinweis } from '../lib/ansicht';

/** Kurzer Hinweis am Bedienelement, beim ersten Mal (UX-28). „Verstanden“ blendet ihn für immer aus. */
export function ErstHinweis({ id, children, dunkel = false }: { id: string; children: React.ReactNode; dunkel?: boolean }) {
  useSyncExternalStore(beobachteHinweise, hinweiseStand);
  if (hinweisGesehen(id)) return null;
  return (
    <div className={dunkel ? 'erst-hinweis erst-hinweis-dunkel' : 'erst-hinweis'} role="note">
      <p>{children}</p>
      <button type="button" className="knopf-link" onClick={() => merkeHinweis(id)}>
        Verstanden
      </button>
    </div>
  );
}

/** Ein Hinweis gilt auch ohne Klick als gesehen, sobald man das Element benutzt hat. */
export const hinweisErledigt = merkeHinweis;
