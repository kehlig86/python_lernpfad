// Pilot-Auswertung (auswertung.html): scripts/auswertung.py in Pyodide, Exportdateien bleiben im Browser.
import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { aufErwartetenStandWarten, ohneCspVerstoesse } from './hilfen';

ohneCspVerstoesse();

const anna = {
  version: 3,
  startweg: 'einstufung',
  niveau: 'basis',
  einstufungsLaeufe: [{ begonnenAm: '2027-01-11T09:00:00.000Z', aktivSek: 1900, ende: 'uebernommen', aufgaben: {} }],
  lektionen: {
    'ausgabe-und-kommentare': {
      abgeschlossenAm: '2027-01-12T10:00:00.000Z',
      schritte: { a: { erledigt: true, versuche: 1, aktivSek: 1500 }, b: { erledigt: true, versuche: 5, aktivSek: 700 } },
    },
  },
  protokoll: [
    {
      zeit: '2027-01-12T09:30:00.000Z',
      art: 'fehlversuch',
      lektion: 'ausgabe-und-kommentare',
      schritt: 'b',
      status: 'nicht_bestanden',
      meldung: 'NameError: name x is not defined',
      code: 'print(geheimer_test_code)',
    },
  ],
  umgebung: { version: 'abc1234', browser: 'Chrome', fenster: '1440x900' },
};
const ben = {
  version: 3,
  startweg: 'lektion-1',
  lektionen: { 'ausgabe-und-kommentare': { schritte: { a: { erledigt: true, versuche: 1, aktivSek: 600 } } } },
  protokoll: [],
  umgebung: { version: 'abc1234', browser: 'Safari', fenster: '390x844' },
};

const datei = (name: string, inhalt: unknown) => ({
  name,
  mimeType: 'application/json',
  buffer: Buffer.from(typeof inhalt === 'string' ? inhalt : JSON.stringify(inhalt)),
});

async function oeffneAuswertung(page: Page) {
  await page.goto('./auswertung.html');
  await expect(page.getByRole('heading', { level: 1, name: 'Pilot auswerten' })).toBeVisible();
  await expect(page.getByRole('status')).toHaveText('Python bereit', { timeout: 60_000 });
}

const namensfelder = (page: Page) => page.getByRole('textbox', { name: 'Name im Bericht' });
const bericht = (page: Page) => page.getByRole('region', { name: 'Bericht' });

test('Pilot-Auswertung: Exportdateien im Browser auswerten, ohne Upload und ohne Speichern', async ({ page, baseURL }) => {
  const fremd: string[] = [];
  page.on('request', (r) => {
    if (new URL(r.url()).origin !== new URL(baseURL!).origin) fremd.push(r.url());
  });
  await oeffneAuswertung(page);
  // So heißen Exporte aus der App; zweimal am selben Tag hängt der Browser „ (1)“ an.
  await page.getByTestId('dateiauswahl').setInputFiles([
    datei('python-lernpfad-fortschritt-2027-01-12.json', anna),
    datei('python-lernpfad-fortschritt-2027-01-12 (1).json', ben),
    datei('notizen.json', '{kaputt'),
  ]);
  await expect(page.getByRole('heading', { name: 'Dateien (3)' })).toBeVisible();
  for (const [i, name] of ['Person 1', 'Person 2', 'notizen'].entries()) await expect(namensfelder(page).nth(i)).toHaveValue(name);

  await expect(bericht(page).getByRole('heading', { level: 2, name: 'Pilot-Auswertung (2 Personen)' })).toBeVisible();
  await expect(bericht(page).getByRole('heading', { level: 3, name: 'Person 1' })).toBeVisible();
  await expect(bericht(page).getByRole('cell', { name: 'Ausgabe und Kommentare' }).first()).toBeVisible();
  await expect(page.getByText('notizen: kein gültiges JSON')).toBeVisible();
  // Code der Teilnehmenden nur auf Wunsch
  await expect(bericht(page)).not.toContainText('geheimer_test_code');

  // Nichts verlässt den Browser, nichts bleibt im Browser-Speicher.
  expect(fremd).toEqual([]);
  expect(await page.evaluate(() => localStorage.length + sessionStorage.length)).toBe(0);

  await page.getByRole('button', { name: 'Alle entfernen' }).click();
  await expect(bericht(page)).toHaveCount(0);
});

test('Pilot-Auswertung: Namen eintragen, Code zeigen, Bericht herunterladen', async ({ page }) => {
  await oeffneAuswertung(page);
  await page.getByTestId('dateiauswahl').setInputFiles([
    datei('python-lernpfad-fortschritt-2027-01-12.json', anna),
    datei('python-lernpfad-fortschritt-2027-01-13.json', ben),
  ]);
  await expect(bericht(page).getByRole('heading', { level: 3, name: 'Person 2' })).toBeVisible();

  // Gleicher Name zweimal: Hinweis am Feld
  await namensfelder(page).nth(1).fill('Person 1');
  await expect(page.getByText('Name kommt mehrfach vor')).toHaveCount(2);
  await expect(namensfelder(page).first()).toHaveAttribute('aria-invalid', 'true');

  await namensfelder(page).first().fill('Anna');
  await namensfelder(page).nth(1).fill('Ben');
  await expect(page.getByText('Name kommt mehrfach vor')).toHaveCount(0);
  await expect(bericht(page).getByRole('heading', { level: 3, name: 'Anna' })).toBeVisible();
  await expect(bericht(page).getByRole('heading', { level: 3, name: 'Ben' })).toBeVisible();

  await page.getByRole('checkbox', { name: 'Fehlversuche mit Code zeigen' }).check();
  await expect(bericht(page).locator('pre code')).toContainText('print(geheimer_test_code)');

  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'Bericht herunterladen' }).click(),
  ]);
  expect(download.suggestedFilename()).toMatch(/^pilot-bericht-\d{4}-\d{2}-\d{2}\.md$/);
  const text = readFileSync((await download.path())!, 'utf8');
  expect(text).toMatch(/^# Pilot-Auswertung \(2 Personen\)\n/);
  expect(text).toContain('## Anna');
  expect(text).toContain('  print(geheimer_test_code)');

  await page.getByRole('button', { name: 'python-lernpfad-fortschritt-2027-01-13.json entfernen' }).click();
  await expect(bericht(page).getByRole('heading', { level: 2, name: 'Pilot-Auswertung (1 Person)' })).toBeVisible();
});

test('Pilot-Auswertung ist ausgeliefert und wertet aus', { tag: ['@live'] }, async ({ page }) => {
  test.setTimeout(240_000);
  await aufErwartetenStandWarten(page, './auswertung.html');
  await expect(page.getByRole('status')).toHaveText('Python bereit', { timeout: 60_000 });
  await page.getByTestId('dateiauswahl').setInputFiles([datei('anna.json', anna)]);
  await expect(bericht(page).getByRole('heading', { level: 3, name: 'anna' })).toBeVisible();
});
