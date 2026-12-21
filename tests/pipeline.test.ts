// Pipeline-Konsistenz: Dinge, die sonst erst in einer anderen Pipeline auffallen.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const datei = (pfad: string) => readFileSync(join(__dirname, '..', pfad), 'utf8');

describe('Pipelines', () => {
  it('das Playwright-Image der GitLab-Pipeline passt zur Playwright-Version im Lockfile', () => {
    const lock = JSON.parse(datei('package-lock.json')) as { packages: Record<string, { version: string }> };
    const version = lock.packages['node_modules/@playwright/test'].version;
    const image = datei('.gitlab-ci.yml').match(/mcr\.microsoft\.com\/playwright:v([\d.]+)-/)?.[1];
    expect(image, 'In .gitlab-ci.yml das Image mcr.microsoft.com/playwright:v<Version>-noble anpassen').toBe(version);
  });

  it('GitHub Actions sind auf Commit-SHAs festgelegt', () => {
    const uses = [...datei('.github/workflows/pages.yml').matchAll(/uses:\s*(\S+)/g)].map((m) => m[1]);
    expect(uses.length).toBeGreaterThan(0);
    for (const u of uses) expect(u, u).toMatch(/@[0-9a-f]{40}$/);
  });
});
