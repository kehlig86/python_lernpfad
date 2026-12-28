import { defineConfig, devices } from '@playwright/test';

// End-to-End-Tests gegen den gebauten Stand (npm run build vorher).
// Lokal mit vorhandenem Chrome: PW_CHROMIUM_PATH=/pfad/zu/chrome npx playwright test
//
// Live-Check: LIVE_URL=https://…/python_lernpfad/ → gegen die ausgelieferte Seite, nur Tests mit @live,
// kein lokaler Server. ERWARTETE_VERSION = Commit, der dort laufen soll (Meta-Tag lernpfad-version).
const LIVE = process.env.LIVE_URL ? process.env.LIVE_URL.replace(/\/?$/, '/') : undefined;
// iPhone (WebKit, der Safari-Unterbau): in Pipelines immer, lokal mit PW_WEBKIT=1. Nur Tests mit @iphone.
const MIT_IPHONE = !!(process.env.CI || process.env.PW_WEBKIT);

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
