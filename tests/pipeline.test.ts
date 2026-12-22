// Pipeline-Konsistenz: Dinge, die sonst erst in einer anderen Pipeline auffallen.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const datei = (pfad: string) => readFileSync(join(__dirname, '..', pfad), 'utf8');

describe('Pipelines', () => {
  it('das Playwright-Image der GitLab-Pipeline passt zur Playwright-Version im Lockfile', () => {
    const lock = JSON.parse(datei('package-lock.json')) as { packages: Record<string, { version: string }> };
    const version = lock.packages['node_modules/@playwright/test'].version;
    const images = [...datei('.gitlab-ci.yml').matchAll(/mcr\.microsoft\.com\/playwright:v([\d.]+)-/g)].map((m) => m[1]);
    expect(images.length, 'Playwright-Images in .gitlab-ci.yml').toBeGreaterThanOrEqual(2);
    for (const image of images) {
      expect(image, 'In .gitlab-ci.yml jedes Image mcr.microsoft.com/playwright:v<Version>-noble anpassen').toBe(version);
    }
  });

  it('GitHub Actions sind in allen Workflows auf Commit-SHAs festgelegt', () => {
    const workflows = readdirSync(join(__dirname, '..', '.github/workflows')).filter((f) => f.endsWith('.yml'));
    expect(workflows).toEqual(expect.arrayContaining(['pages.yml', 'live-check.yml']));
    for (const w of workflows) {
      const uses = [...datei(`.github/workflows/${w}`).matchAll(/uses:\s*(\S+)/g)].map((m) => m[1]);
      expect(uses.length, w).toBeGreaterThan(0);
      for (const u of uses) expect(u, `${w}: ${u}`).toMatch(/@[0-9a-f]{40}$/);
    }
  });

  it('jeder Job hat ein Zeitlimit, die Browser-Installation bricht ab und versucht es neu', () => {
    for (const w of ['pages.yml', 'live-check.yml']) {
      const text = datei(`.github/workflows/${w}`);
      const jobs = text.slice(text.indexOf('\njobs:\n')).split(/\n(?=  [a-z][\w-]*:\n)/).slice(1);
      expect(jobs.length, w).toBeGreaterThan(0);
      for (const job of jobs) expect(job, `${w}: ${job.split('\n')[0]}`).toMatch(/^    timeout-minutes: \d+$/m);
      expect(text, w).not.toMatch(/run: npx playwright install/);
      expect(text, w).toMatch(/run: bash scripts\/playwright-browser\.sh/);
    }
    const skript = datei('scripts/playwright-browser.sh');
    expect(skript).toMatch(/timeout --kill-after=\S+ "\$VERSUCH_ZEIT" npx playwright install/);
    expect(skript).toMatch(/for versuch in 1 2/);

    const gitlab = datei('.gitlab-ci.yml');
    const gitlabJobs = [...gitlab.matchAll(/^([a-z][\w-]*):\n  stage: \w+\n(  timeout: .+)?/gm)];
    expect(gitlabJobs.map((m) => m[1])).toEqual(['lektionen-pruefen', 'e2e', 'live-pruefen', 'pages']);
    for (const m of gitlabJobs) expect(m[2], `.gitlab-ci.yml: ${m[1]}`).toMatch(/timeout: \d+ minutes/);

    expect(datei('playwright.config.ts')).toMatch(/globalTimeout: process\.env\.CI/);
  });

  it('der Live-Check folgt dem Pages-Workflow und prüft die erwartete Version', () => {
    const live = datei('.github/workflows/live-check.yml');
    expect(live).toMatch(/workflows: \[Pages\]/);
    expect(live).toMatch(/ERWARTETE_VERSION:/);
    expect(datei('.github/workflows/pages.yml')).toMatch(/^name: Pages$/m);
    expect(datei('.gitlab-ci.yml')).toMatch(/ERWARTETE_VERSION: \$CI_COMMIT_SHA/);
  });
});
