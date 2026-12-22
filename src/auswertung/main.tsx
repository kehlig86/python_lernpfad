// Pilot-Auswertung (auswertung.html): eigene Seite neben der Lern-App, nicht aus ihr verlinkt.
// Schreibt nichts in den Browser-Speicher, auch kein Fehlerprotokoll der App.
import '@fontsource/ibm-plex-sans/latin-400.css';
import '@fontsource/ibm-plex-sans/latin-500.css';
import '@fontsource/ibm-plex-sans/latin-600.css';
import '@fontsource/ibm-plex-mono/latin-400.css';
import '../styles.css';
import './auswertung.css';

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { AuswertungsSeite } from './AuswertungsSeite';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AuswertungsSeite />
  </StrictMode>,
);
