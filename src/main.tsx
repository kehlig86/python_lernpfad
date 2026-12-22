import '@fontsource/ibm-plex-sans/latin-400.css';
import '@fontsource/ibm-plex-sans/latin-500.css';
import '@fontsource/ibm-plex-sans/latin-600.css';
import '@fontsource/ibm-plex-mono/latin-400.css';
import '@fontsource/ibm-plex-mono/latin-500.css';
import './styles.css';

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { Fehlergrenze } from './components/Fehlergrenze';
import { istRauschen, protokolliere } from './lib/protokoll';

// Fehler außerhalb von React (Ereignisse, Promises) landen ebenfalls im Fehlerprotokoll.
window.addEventListener('error', (e) => {
  const meldung = e.error instanceof Error ? `${e.error.name}: ${e.error.message}` : e.message;
  if (meldung && !istRauschen(meldung)) protokolliere({ art: 'app', meldung, ...(e.error instanceof Error && e.error.stack && { stapel: e.error.stack }) });
});
window.addEventListener('unhandledrejection', (e) => {
  const grund: unknown = e.reason;
  const meldung = grund instanceof Error ? `${grund.name}: ${grund.message}` : String(grund);
  if (!istRauschen(meldung)) protokolliere({ art: 'app', meldung, ...(grund instanceof Error && grund.stack && { stapel: grund.stack }) });
});

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Fehlergrenze>
      <App />
    </Fehlergrenze>
  </StrictMode>,
);
