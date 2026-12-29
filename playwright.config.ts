import { defineConfig, devices } from '@playwright/test';
import { erzeugeAlle } from './scripts/mini-projekte.mjs';

// Tests lesen Startcode aus den Lektionen, auch aus Mini-Projekten: die erst aus ihrer Quelle erzeugen (G-012).
erzeugeAlle();

// End-to-End-Tests gegen den gebauten Stand (npm run build vorher).
// Lokal mit vorhandenem Chrome: PW_CHROMIUM_PATH=/pfad/zu/chrome npx playwright test
//
// Live-Check: LIVE_URL=https://…/python_lernpfad/ → gegen die ausgelieferte Seite, nur Tests mit @live,
// kein lokaler Server. ERWARTETE_VERSION = Commit, der dort laufen soll (Meta-Tag lernpfad-version).
const LIVE = process.env.LIVE_URL ? process.env.LIVE_URL.replace(/\/?$/, '/') : undefined;
// Browser-Matrix (Beschluss 28.12.2026, Gutachten G-029): Chromium ist Pflicht und läuft immer vollständig.
// Firefox als Smoke-Test (Tests mit @live) in jeder Pipeline, lokal mit PW_FIREFOX=1.
// iPhone (WebKit, der Safari-Unterbau) seltener: nur im Live-Check nach dem Deploy, lokal mit PW_WEBKIT=1. Nur Tests mit @iphone.
// Edge: braucht einen installierten Microsoft Edge (Kanal msedge), den das Playwright-Image nicht hat und den keine Pipeline
// selbst installieren soll. Darum lokal mit PW_EDGE=1 und von Hand in Tor 1 auf dem Firmenrechner.
const MIT_IPHONE = !!(LIVE || process.env.PW_WEBKIT);
const MIT_FIREFOX = !!((process.env.CI && !LIVE) || process.env.PW_FIREFOX);
const MIT_EDGE = !!process.env.PW_EDGE;

export default defineConfig({
  testDir: 'tests/e2e',
  timeout: 120_000,
  // Jeder Test hat eigenen Browser-Kontext und eigenen Speicher: Tests einer Datei laufen parallel (F138).
  fullyParallel: true,
  workers: process.env.CI ? 2 : undefined,
  // Obergrenze für den ganzen Lauf in Pipelines (parallel etwa 3 bis 5 Minuten; live mit Warten auf den neuen Stand länger).
  globalTimeout: process.env.CI ? (LIVE ? 14 : 10) * 60_000 : 0,
  expect: { timeout: 20_000 },
  retries: LIVE ? 2 : process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: LIVE ?? 'http://localhost:4173/',
    trace: 'retain-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      grep: LIVE ? /@live/ : undefined,
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 1440, height: 900 },
        launchOptions: process.env.PW_CHROMIUM_PATH ? { executablePath: process.env.PW_CHROMIUM_PATH } : {},
      },
    },
    ...(MIT_FIREFOX ? [{ name: 'firefox', grep: /@live/, use: { ...devices['Desktop Firefox'], viewport: { width: 1440, height: 900 } } }] : []),
    ...(MIT_EDGE ? [{ name: 'edge', grep: /@live/, use: { ...devices['Desktop Edge'], channel: 'msedge', viewport: { width: 1440, height: 900 } } }] : []),
    ...(MIT_IPHONE
      ? [{ name: 'iphone', grep: LIVE ? /(?=.*@live)(?=.*@iphone)/ : /@iphone/, use: { ...devices['iPhone 13'] } }]
      : []),
  ],
  webServer: LIVE
    ? undefined
    : {
        command: 'npx vite preview --port 4173 --strictPort',
        url: 'http://localhost:4173/',
        reuseExistingServer: !process.env.CI,
        timeout: 60_000,
      },
});
