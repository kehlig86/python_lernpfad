// Gemeinsame Helfer der Browser-Tests.
import { expect, test, type Page } from '@playwright/test';

/** Commit, den die Seite als Meta-Tag lernpfad-version tragen soll: lokal „lokal“, in Pipelines GITHUB_SHA. */
export const ERWARTETE_VERSION = process.env.ERWARTETE_VERSION ?? process.env.GITHUB_SHA ?? 'lokal';

/** Jeder Test der Datei sammelt Verstöße gegen die Content Security Policy; es darf keinen geben. */
export function ohneCspVerstoesse() {
  const verstoesse = new WeakMap<Page, string[]>();
  test.beforeEach(({ page }) => {
    const liste: string[] = [];
    verstoesse.set(page, liste);
    page.on('console', (m) => {
      if (m.type() === 'error' && /Content Security Policy/i.test(m.text())) liste.push(m.text());
    });
  });
  test.afterEach(({ page }) => {
    expect(verstoesse.get(page), 'Verstöße gegen die Content Security Policy').toEqual([]);
  });
}

/** Nach einem Deploy kann das Pages-CDN kurz noch den alten Stand liefern: neu laden, bis der erwartete da ist. */
export async function aufErwartetenStandWarten(page: Page, pfad: string) {
  await expect
    .poll(
      async () => {
        await page.goto(`${pfad}?v=${Date.now()}`);
        return page.locator('meta[name="lernpfad-version"]').getAttribute('content');
      },
      { timeout: 180_000, intervals: [5_000, 10_000, 15_000] },
    )
    .toBe(ERWARTETE_VERSION);
}
