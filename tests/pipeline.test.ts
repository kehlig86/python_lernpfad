// Pipeline-Konsistenz: Dinge, die sonst erst in einer anderen Pipeline auffallen.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { describe, expect, it } from 'vitest';

const datei = (pfad: string) => readFileSync(join(__dirname, '..', pfad), 'utf8');

describe('Pipelines', () => {
  it('die Playwright-Images beider Pipelines passen zur Playwright-Version im Lockfile', () => {
    const lock = JSON.parse(datei('package-lock.json')) as { packages: Record<string, { version: string }> };
    const version = lock.packages['node_modules/@playwright/test'].version;
    for (const [pfad, mindestens] of [['.gitlab-ci.yml', 2], ['.github/workflows/pages.yml', 1], ['.github/workflows/live-check.yml', 1]] as const) {
      const images = [...datei(pfad).matchAll(/mcr\.microsoft\.com\/playwright:v([\d.]+)-/g)].map((m) => m[1]);
      expect(images.length, `Playwright-Images in ${pfad}`).toBeGreaterThanOrEqual(mindestens);
      for (const image of images) {
        expect(image, `In ${pfad} jedes Image mcr.microsoft.com/playwright:v<Version>-noble anpassen`).toBe(version);
      }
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

  it('jeder Job hat ein Zeitlimit, Browser kommen aus dem Playwright-Image statt per apt-get', () => {
    for (const w of ['pages.yml', 'live-check.yml']) {
      const text = datei(`.github/workflows/${w}`);
      const jobs = text.slice(text.indexOf('\njobs:\n')).split(/\n(?=  [a-z][\w-]*:\n)/).slice(1);
      expect(jobs.length, w).toBeGreaterThan(0);
      for (const job of jobs) expect(job, `${w}: ${job.split('\n')[0]}`).toMatch(/^    timeout-minutes: \d+$/m);
      expect(text, w).not.toMatch(/playwright install/);
      expect(text, w).toMatch(/container:\n\s+image: mcr\.microsoft\.com\/playwright:/);
    }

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

describe('Dokumentation', () => {
  const wurzel = join(__dirname, '..');
  const dateien = ['README.md', ...readdirSync(join(wurzel, 'docs')).filter((f) => f.endsWith('.md')).map((f) => `docs/${f}`)];
  // Wie GitHub Überschriften zu Ankern macht: klein, nur Buchstaben, Ziffern, Leerzeichen und Bindestriche, Leerzeichen zu -.
  const anker = (text: string) => text.trim().toLowerCase().replace(/[^\p{L}\p{N}\s-]/gu, '').replace(/\s/g, '-');
  const ankerVon = (pfad: string) =>
    new Set(datei(pfad).replace(/^(`{3,})[\s\S]*?^\1/gm, '').match(/^#{1,6} .+$/gm)?.map((z) => anker(z.replace(/^#+ /, ''))) ?? []);

  it('jeder relative Link zeigt auf eine vorhandene Datei und Überschrift', () => {
    const kaputt: string[] = [];
    for (const pfad of dateien) {
      for (const [, ziel] of datei(pfad).matchAll(/\]\(([^)\s]+)\)/g)) {
        if (/^[a-z]+:/.test(ziel)) continue;
        const [teil, hash] = ziel.split('#');
        const zielPfad = teil ? join(dirname(pfad), teil) : pfad;
        if (!existsSync(join(wurzel, zielPfad))) kaputt.push(`${pfad}: ${ziel} (Datei fehlt)`);
        else if (hash && !ankerVon(zielPfad).has(decodeURIComponent(hash))) kaputt.push(`${pfad}: ${ziel} (Überschrift fehlt)`);
      }
    }
    expect(kaputt).toEqual([]);
  });

  it('die README verweist auf jedes Dokument in docs/', () => {
    const readme = datei('README.md');
    for (const pfad of dateien.filter((d) => d.startsWith('docs/'))) expect(readme, pfad).toContain(`](${pfad})`);
  });
});

