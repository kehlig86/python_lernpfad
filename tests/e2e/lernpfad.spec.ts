// End-to-End: echte Oberfläche, echtes Python im Browser.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page, type Route } from '@playwright/test';
import { parseLektion } from '../../src/lib/lektion';
import { aufErwartetenStandWarten, ERWARTETE_VERSION, ohneCspVerstoesse } from './hilfen';

const SPEICHER = 'python-lernpfad:fortschritt:v3';
const LEHRPLAN = JSON.parse(readFileSync(join(process.cwd(), 'lessons', 'lehrplan.json'), 'utf8')) as {
  etappen: { titel: string; art: string; ziel: string; danach: string[]; bloecke: { id: string; fach: string; titel: string; warum: string; lektionen: { id: string; titel: string; art?: string; dauer_min: number }[] }[] }[];
};
/** Blöcke in Lernreihenfolge; Lektionen heißen wie ihre Datei unter lessons/<fach>/<block>/ (G-010). */
const BLOECKE = LEHRPLAN.etappen.flatMap((e, i) => e.bloecke.map((b) => ({ ...b, etappe: i + 1 })));
/** Alle Blöcke und Lektionen der drei Stufen, wie sie der Lehrplan führt. */
const anzahlIn = (etappe: number) => BLOECKE.filter((b) => b.etappe === etappe).reduce((n, b) => n + b.lektionen.length, 0);
const stundenIn = (etappe: number) =>
  Math.round(BLOECKE.filter((b) => b.etappe === etappe).reduce((n, b) => n + b.lektionen.reduce((m, l) => m + l.dauer_min, 0), 0) / 60);
/** „Etappe 1: Titel“, wie überall in der App. */
const etappenTitel = (etappe: number) => `Etappe ${etappe}: ${LEHRPLAN.etappen[etappe - 1].titel}`;
const ETAPPEN = LEHRPLAN.etappen.map((_, i) => i + 1);
const PFLICHT = ETAPPEN.filter((n) => LEHRPLAN.etappen[n - 1].art === 'Pflicht');
const FACH_NAME: Record<string, string> = { python: 'Python', robot: 'Robot Framework', lokal: 'Lokal' };

ohneCspVerstoesse();
const LEKTION = 'dictionaries';

/** Fortschritt vorgeben, damit ein Test direkt bei einem Schritt starten kann. */
async function mitFortschritt(page: Page, lektionen: object, extra: object = {}) {
  await page.addInitScript(
    ([schluessel, wert]) => {
      if (!sessionStorage.getItem('vorbelegt')) {
        localStorage.setItem(schluessel, wert);
        sessionStorage.setItem('vorbelegt', '1');
      }
    },
    [SPEICHER, JSON.stringify({ version: 3, geaendertAm: '2026-12-01T00:00:00Z', lektionen, ...extra })] as const,
  );
}

const bisQa = {
  [LEKTION]: {
    version: 2,
    aktiv: 'neue-umgebung-qa',
    schritte: {
      'zwei-listen-ein-problem': { erledigt: true, versuche: 1 },
      'schluessel-und-wert': { erledigt: true, versuche: 1 },
      'was-gibt-der-code-aus': { erledigt: true, versuche: 1, vorhersageRichtig: true },
      'aendern-und-ergaenzen': { erledigt: true, versuche: 1, vorhersageRichtig: true },
    },
  },
};

/** Alle eingeklappten Listen im Lernpfad aufklappen. Die Menge schrumpft mit jedem Klick, darum immer die erste. */
async function allesAufklappen(page: Page) {
  const zu = page.locator('details.weg-stufe:not([open]) > summary, details.lektionen-liste:not([open]) > summary >> visible=true');
  // Aufklapper öffnen weich (Übergang 7): nach jedem Klick kurz warten, bis darin liegende Aufklapper sichtbar sind.
  for (let runde = 0; runde < 2; runde++) {
    while (await zu.count()) {
      await zu.first().click();
      await page.waitForTimeout(300);
    }
    await page.waitForTimeout(300);
  }
}

/** Lektion über den Lernpfad öffnen (Standard: Dictionaries) und warten, bis Python bereit ist. */
async function oeffneLektion(page: Page, titel = 'Dictionaries') {
  await page.goto('./');
  await page.locator('.start').waitFor();
  const zeile = page.locator('button.pfad-zeile', { hasText: titel }).first();
  if (await zeile.count()) {
    // Im Lernpfad sind Blöcke nach der nächsten Lektion eingeklappt.
    if (!(await zeile.isVisible())) await allesAufklappen(page);
    await zeile.click();
  } else {
    // Beim ersten Besuch gibt es keine Liste zum Öffnen, nur die drei Wege: über die Adresse der Lektion.
    const id = BLOECKE.flatMap((b) => b.lektionen).find((l) => l.titel.includes(titel))!.id;
    await page.evaluate((h) => (window.location.hash = h), `#/lektion/${id}`);
  }
  await expect(page.locator('.schritt-kopf h1')).toBeVisible();
  // Der Python-Status steht über dem Code; ein reiner Erklärschritt oder ein Selektor-Schritt hat keinen.
  if (await page.locator('.werkbank .py-status').count()) await pythonBereit(page);
}

async function pythonBereit(page: Page) {
  await expect(page.locator('.werkbank .py-status.py-bereit')).toBeVisible({ timeout: 60_000 });
}

/** Knopf der Hauptnavigation im Kopf: „Lernpfad“ oder „Fortschritt“ (mit Punkt heißt er „Fortschritt, noch nicht gesichert“). */
function nav(page: Page, ziel: 'Lernpfad' | 'Fortschritt') {
  return page.getByRole('navigation', { name: 'Hauptnavigation' }).getByRole('button', { name: new RegExp(`^${ziel}`) });
}

async function ausfuehren(page: Page) {
  await page.getByRole('button', { name: /^Ausführen/ }).click();
  await expect(page.locator('.protokoll[aria-busy="true"]')).toHaveCount(0, { timeout: 15_000 });
  return page.locator('.werkbank .protokoll .chip').first();
}

/** Zeile anspringen und die drei Zeichen ___ vor den letzten `rechts` Zeichen markieren. Fokus abwarten, sonst gehen Tasten verloren. */
async function markiereLuecke(page: Page, zeile: number, rechts: number) {
  const editor = page.locator('.werkbank .monaco-editor').first();
  await editor.click();
  await expect(editor).toHaveClass(/\bfocused\b/);
  await page.keyboard.press('Control+Home');
  for (let i = 1; i < zeile; i++) await page.keyboard.press('ArrowDown');
  await page.keyboard.press('End');
  for (let i = 0; i < rechts; i++) await page.keyboard.press('ArrowLeft');
  for (let i = 0; i < 3; i++) await page.keyboard.press('Shift+ArrowLeft');
}

/** Eine Lücke `___` per insertText füllen: schnell und ohne Editor-Automatik, darum Anführungszeichen paarweise angeben. Wie ein Mensch tippt, prüft tippeInLuecke. */
async function fuelleLuecke(page: Page, zeile: number, rechts: number, text: string) {
  await markiereLuecke(page, zeile, rechts);
  await page.keyboard.insertText(text);
}

/** Eine Lücke `___` mit echten Tastendrücken füllen, samt automatischer Anführungszeichen des Editors. */
async function tippeInLuecke(page: Page, zeile: number, rechts: number, text: string) {
  await markiereLuecke(page, zeile, rechts);
  await page.keyboard.type(text, { delay: 20 });
}

/** Ein beforeunload auslösen: true, wenn die App das Verlassen aufhält (der Browser fragt dann nach). */
function haeltVerlassenAuf(page: Page) {
  return page.evaluate(() => {
    const e = new Event('beforeunload', { cancelable: true });
    window.dispatchEvent(e);
    return e.defaultPrevented;
  });
}

/** Startcode (Basis) eines Schritts, direkt aus der Lektionsdatei. */
function startcode(datei: string, slug: string): string {
  const lektion = parseLektion(readFileSync(join(process.cwd(), 'lessons', datei), 'utf8'), datei);
  const schritt = lektion.schritte.find((s) => s.slug === slug);
  if (!schritt?.start) throw new Error(`${datei}: Schritt ${slug} ohne Startcode`);
  return schritt.start;
}

/** Eine Zeile anhand ihres Inhalts ersetzen; die Zeilennummer kommt aus dem Startcode, nicht aus dem Test. */
async function ersetzeZeile(page: Page, code: string, alt: string, neu: string) {
  const zeile = code.split('\n').indexOf(alt) + 1;
  expect(zeile, `Zeile "${alt}" im Startcode`).toBeGreaterThan(0);
  await page.locator('.werkbank .monaco-editor').first().click();
  await page.keyboard.press('Control+Home');
  for (let i = 1; i < zeile; i++) await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Home');
  await page.keyboard.press('Shift+End');
  await page.keyboard.insertText(neu);
}

async function ersetzeCode(page: Page, code: string) {
  await page.locator('.werkbank .monaco-editor').first().click();
  await page.keyboard.press('Control+A');
  await page.keyboard.insertText(code);
}

/** Eingerückten Code über die Zwischenablage einfügen: Beim Tippen würde der Editor jede neue Zeile selbst einrücken. */
async function fuegeCodeEin(page: Page, code: string) {
  await page.context().grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.evaluate((text) => navigator.clipboard.writeText(text), code);
  await page.locator('.werkbank .monaco-editor').first().click();
  await page.keyboard.press('Control+A');
  await page.keyboard.press('Control+V');
}

test('ausgeliefert ist der erwartete Stand', { tag: ['@live', '@iphone'] }, async ({ page }) => {
  test.setTimeout(240_000);
  // Im Build steht der Commit als Meta-Tag.
  await aufErwartetenStandWarten(page, './');
});

test('Variante mit vier Etappen: eigene Adresse, Code läuft, eigener Lernstand', { tag: ['@live'] }, async ({ page }) => {
  test.skip(!process.env.CI, 'Die Variante baut nur die Pipeline (pages.yml).');
  await page.goto('./vier-etappen/');
  await expect(page).toHaveTitle('Variante mit 4 Etappen: Python und Robot Framework');
  await expect(page.locator('.zeitleiste .zeitleiste-titel').filter({ hasText: /^Etappe \d/ })).toHaveCount(4);
  await page.getByRole('button', { name: 'Mit der Einführung starten' }).click();
  await page.getByRole('button', { name: 'Weiter zu Schritt 2' }).click();
  await pythonBereit(page);
  await page.getByLabel('Deine Vorhersage').fill('Browser öffnen\nBenutzer anmelden\nAbmelden');
  await page.getByRole('button', { name: /Ausführen und vergleichen/ }).click();
  await expect(page.getByText('Vorhersage stimmt')).toBeVisible();
  await expect.poll(() => page.evaluate(() => localStorage.getItem('python-lernpfad-vier:fortschritt:v3'))).toContain('was-ist-ein-programm');
  // Gleiche Domain, gleicher Speicher: Die aktuelle Fassung darf davon nichts sehen.
  await nav(page, 'Lernpfad').click();
  await page.getByRole('link', { name: 'Zur Fassung mit 5 Etappen' }).click();
  await expect(page).toHaveTitle('Lernpfad Testautomatisierung: Python und Robot Framework');
  await expect(page.getByRole('heading', { name: 'Wo fängst du an?' })).toBeVisible();
  expect(await page.evaluate((k) => localStorage.getItem(k) ?? '', SPEICHER)).not.toContain('was-ist-ein-programm');
});

test('Startseite beim ersten Besuch: Ziel, drei Wege, daneben der Weg in Etappen, ohne Python und Editor', { tag: ['@live', '@iphone'] }, async ({ page }) => {
  const anfragen: string[] = [];
  page.on('request', (r) => anfragen.push(r.url()));
  await page.goto('./');
  await expect(page.getByRole('heading', { level: 1, name: 'Von null zum eigenen Robot-Test' })).toBeVisible();
  const wahl = page.getByRole('heading', { name: 'Wo fängst du an?' });
  await expect(wahl).toBeVisible();
  // Drei Wege als Sätze, der erste ist die Empfehlung für alle, die unsicher sind.
  await expect(page.locator('.wahl-zeile h3')).toHaveText(['„Code habe ich noch nie geschrieben.“', '„Ich habe schon Code gesehen, aber Python ist neu.“', '„Ich kenne Python schon etwas.“']);
  // Jede Zeile: Satz, eine kurze Zeile, Dauer und Knopf. Der erste Weg trägt die Empfehlung als Marke.
  await expect(page.locator('.wahl-zeile-haupt .wahl-marke')).toHaveText('Im Zweifel hier starten');
  await expect(page.locator('.wahl-zeile-haupt .wahl-dauer')).toHaveText('3 × 15 Minuten, überspringbar');
  await expect(page.locator('.wahl-marke')).toHaveCount(1);
  if (page.viewportSize()!.width > 820) {
    // Breit stehen die Knöpfe bündig untereinander.
    const rechts = await page.locator('.wahl-zeile .knopf').evaluateAll((k) => k.map((e) => Math.round(e.getBoundingClientRect().right)));
    expect(new Set(rechts).size).toBe(1);
  }
  await expect(page.getByRole('button', { name: 'Mit der Einführung starten' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Mit Etappe 1 starten' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Meinen Stand prüfen' })).toBeVisible();
  // Gerätewechsel als eigene Zeile unter den Wegen (F94).
  await expect(page.locator('.wahl-laden').getByRole('button', { name: 'Fortschritt laden' })).toBeVisible();
  // Breit stehen Wahl und Weg nebeneinander, schmal untereinander.
  const weg = page.getByRole('heading', { name: 'Dein Weg' });
  const [w, d] = [(await wahl.boundingBox())!, (await weg.boundingBox())!];
  if (page.viewportSize()!.width > 820) expect([d.x > w.x, Math.abs(d.y - w.y) < 4]).toEqual([true, true]);
  else expect(d.y).toBeGreaterThan(w.y);
  // Zeitleiste in Etappen: Pflicht bis zum Teamziel, danach die Vertiefung bis zum Endziel; Umfang in Stunden, keine Hochrechnung auf Wochen (G-001, G-002, G-024).
  await expect(page.locator('.zeitleiste-bloecke')).toHaveCount(0);
  await expect(page.locator('.start')).not.toContainText(/\bbereit\b/);
  await expect(page.locator('.start-wahl-weg')).toContainText('Etappe 1 und 2 sind der gemeinsame Weg für alle im Team.');
  await expect(page.locator('.start-wahl-weg')).not.toContainText(/\d+ (Wochen|Monate)/);
  await expect(page.locator('.zeitleiste .zeitleiste-titel')).toHaveText(['Vorab, freiwillig', ...PFLICHT.map(etappenTitel), 'Teamziel: Pflichtteil geschafft', ...ETAPPEN.slice(PFLICHT.length).map(etappenTitel), 'Endziel: Du gestaltest die Testsuite mit']);
  // Was jede Etappe bringt, steht offen da, nicht erst aufgeklappt.
  for (const e of LEHRPLAN.etappen) await expect(page.locator('.zeitleiste-knopf', { hasText: e.ziel })).toBeVisible();
  await expect(page.locator('.zeitleiste-ziel-erst .zeitleiste-knopf > span')).toHaveText(['Dein erstes Ziel', etappenTitel(1), LEHRPLAN.etappen[0].ziel, `Pflicht, etwa ${stundenIn(1)} Stunden`, 'In deinem Tempo, dein Stand bleibt gespeichert.']);
  await expect(page.locator('.zeitleiste .weg-meta')).toHaveText([/minuten/i, ...ETAPPEN.map((n) => `${LEHRPLAN.etappen[n - 1].art}, etwa ${stundenIn(n)} Stunden`)]);
  await expect(page.locator('.zeitleiste')).not.toContainText(/Stufe \d/);
  await expect(page.locator('.start-fakten')).toContainText('Etappe 1 bis 3 komplett im Browser');
  await expect(page.locator('.zielbild-satz')).toHaveText('Diesen Test schreibst du bald selbst.');
  await expect(page.locator('.zielbild-meilensteine li')).toHaveCount(2);
  await expect(page.locator('.zielbild-meilensteine li').first()).toContainText('Lesen und Bruchstelle finden');
  await expect(page.locator('.zielbild-meilensteine li').nth(1)).toContainText('Selbst schreiben');
  await expect(page.locator('.zielbild figcaption')).toHaveText('PASS heißt: alle Schritte grün.');
  await expect(page).toHaveTitle('Lernpfad Testautomatisierung: Python und Robot Framework');
  await expect(page.locator('.start-lead')).toHaveText('Am Ende schreibst, startest und reparierst du die Robot-Tests deines Teams selbst.');
  // Die Seite bleibt kurz: nichts zum Aufklappen, die Inhalte jeder Etappe öffnen in einem Fenster.
  await expect(page.locator('#etappen details')).toHaveCount(0);
  await expect(page.locator('.zeitleiste-knopf')).toHaveCount(ETAPPEN.length);
  await expect(page.locator('#etappen')).not.toContainText(/Stufe \d|Block \d/);
  // Kopf: Navigation als Knopfgruppe, Startseite gewählt, nichts zu sichern, kein Python-Status.
  await expect(nav(page, 'Lernpfad')).toHaveAttribute('aria-current', 'page');
  await expect(nav(page, 'Fortschritt')).toHaveAccessibleName('Fortschritt');
  await expect(page.locator('.kopf .py-status')).toHaveCount(0);
  // Warten, bis keine Anfragen mehr laufen, statt fester Zeit (F138).
  await page.waitForLoadState('networkidle');
  expect(anfragen.filter((u) => u.includes('pyodide'))).toEqual([]);
  expect(anfragen.filter((u) => /\/editor[-.]/.test(u))).toEqual([]);
});

test('Startseite nach einer Pause: weiter, wo du warst, Lernpfad mit Fortschritt', async ({ page }) => {
  await mitFortschritt(page, bisQa, { zuletzt: LEKTION });
  await page.goto('./');
  await expect(page.locator('.weiter-karte h1')).toHaveText('Dictionaries – nachschlagen statt zählen');
  await expect(page.locator('.weiter-meta')).toContainText(/Schritt 5 von \d+: Neue Umgebung QA/);
  // Etappenstand als Marke, Ort mit Block-Titel statt Stufen-Nummern, Dauer und Niveau in einer Zeile (F104, F118).
  await expect(page.locator('.weiter-fakten .weiter-etappe')).toHaveText(`Etappe 1: 0 von ${anzahlIn(1)}`);
  await expect(page.locator('.weiter-fakten')).toContainText(`Datenstrukturen, Lektion 3 von ${blockAlle('datenstrukturen').length}`);
  await expect(page.locator('.weiter-fakten .weiter-dauer')).toContainText(/etwa \d+ Minuten/);
  await expect(page.getByRole('heading', { name: 'Wo fängst du an?' })).toHaveCount(0);
  // Nach Etappen gruppiert: Etappe 1 ist offen; ob Pflicht oder Vertiefung, steht auch an zugeklappten Etappen; keine Stufen-Nummern (F118).
  await expect(page.locator('details.weg-stufe .weg-stufe-titel')).toHaveText(ETAPPEN.map((n) => `${etappenTitel(n)}${LEHRPLAN.etappen[n - 1].art}`));
  const etappe1 = page.locator('details.weg-stufe').nth(0);
  await expect(etappe1).toHaveAttribute('open');
  await expect(etappe1.locator('.block-karte .block-titel')).toHaveText(BLOECKE.filter((b) => b.etappe === 1).map((b) => `${b.titel}${FACH_NAME[b.fach]}`));
  await expect(etappe1.locator('.weg-stufe-hinweis')).toContainText(LEHRPLAN.etappen[0].ziel);
  // Die Vertiefungen sind eingeklappt, mit Zahl; Etappe 4 nennt die Voraussetzung.
  const [etappe2, etappe4] = [page.locator('details.weg-stufe').nth(1), page.locator('details.weg-stufe').nth(3)];
  await expect(etappe2).not.toHaveAttribute('open');
  await expect(etappe2.locator('.weg-stufe-kopf')).toContainText(`${etappenTitel(2)}Pflicht0 von ${anzahlIn(2)}`);
  await etappe2.locator('summary').first().click();
  await expect(etappe2.locator('.weg-stufe-hinweis')).toContainText(LEHRPLAN.etappen[1].ziel);
  await etappe4.locator('summary').first().click();
  await expect(etappe4.locator('.weg-stufe-hinweis')).toContainText('Läuft auf deinem eigenen Rechner');
  const abschluss = etappe4.locator('details.block-karte', { hasText: 'Abschlussprojekt' });
  await expect(abschluss).not.toHaveAttribute('open');
  await expect(abschluss).toContainText('0 von 5');
  await page.getByRole('button', { name: 'Weiter mit Schritt 5' }).click();
  await expect(page.locator('.schritt-kopf h1')).toHaveText('Neue Umgebung QA');
});

test('Einstieg: Lückenaufgabe, Merksatz und falsche Antwort', { tag: ['@live', '@iphone'] }, async ({ page }) => {
  await mitFortschritt(page, bisQa);
  await oeffneLektion(page);
  await expect(page.locator('.schritt-kopf .typ-marke')).toHaveText('Lücken füllen');

  await fuelleLuecke(page, 5, 0, '"wartung"');
  await fuelleLuecke(page, 6, 2, '"INT"');
  await expect(await ausfuehren(page)).toHaveText('FAIL');
  // Breit stehen die Tipps unter dem Aufgabentext (UX-13), schmal unter der Werkbank.
  if ((page.viewportSize()?.width ?? 1440) > 820) {
    await expect(page.locator('.lesen .tipps')).toBeVisible();
    await expect(page.locator('.werkbank-spalte > .tipps')).toHaveCount(0);
  } else {
    await expect(page.locator('.werkbank-spalte > .werkbank + .tipps')).toBeVisible();
    await expect(page.locator('.lesen .tipps')).toHaveCount(0);
  }

  await page.getByRole('button', { name: 'Code zurücksetzen' }).click();
  await fuelleLuecke(page, 5, 0, '"wartung"');
  await fuelleLuecke(page, 6, 2, '"QA"');
  await expect(await ausfuehren(page)).toHaveText('PASS');
  await expect(page.locator('.merksatz')).toContainText('Neuer Eintrag');
});

test('Spätere Schritte sind „noch offen“: Klick nennt den Schritt, der vorher dran ist (G-022)', async ({ page }) => {
  await mitFortschritt(page, bisQa);
  await oeffneLektion(page);
  const letzter = page.locator('.schritt-knopf').last();
  await expect(letzter).toHaveAttribute('aria-disabled', 'true');
  await expect(letzter).toContainText('noch offen');
  await expect(page.locator('.schritt-liste')).not.toContainText('gesperrt');
  const aktiv = (await page.locator('.schritt-knopf').evaluateAll((k) => k.findIndex((e) => e.getAttribute('aria-current') === 'step'))) + 1;
  // aria-disabled: Playwright klickt nur mit force, Maus und Tastatur lösen den Klick aus.
  await letzter.click({ force: true });
  await expect(page.locator('.schritt-offen-hinweis')).toHaveText(`Schließe zuerst Schritt ${aktiv} ab.`);
  await expect(page.locator('.schritt-knopf').nth(aktiv - 1)).toHaveAttribute('aria-current', 'step');
});

test('Lücke per Tastatur markiert und mit Anführungszeichen getippt: kein doppeltes Schlusszeichen (UX1)', async ({ page }) => {
  const erledigt = { erledigt: true, versuche: 1 };
  await mitFortschritt(
    page,
    {
      'ausgabe-und-kommentare': {
        version: 1,
        aktiv: 'testprotokoll-ausgeben',
        schritte: {
          'von-oben-nach-unten': erledigt,
          'text-und-notizen': erledigt,
          'farben-im-editor': erledigt,
          'was-gibt-der-code-aus': { ...erledigt, vorhersageRichtig: true },
          'mehrere-teile': { ...erledigt, vorhersageRichtig: true },
          'fehler-finden-anfuehrungszeichen': erledigt,
          'debug-ausgabe-abschalten': erledigt,
        },
      },
    },
    { niveau: 'einstieg' },
  );
  await oeffneLektion(page, 'Ausgabe und Kommentare');
  await expect(page.locator('.schritt-kopf h1')).toHaveText('Testprotokoll ausgeben');
  // print("Schritt 1: ___"), print(___) und print("Ergebnis:", ___): einmal ohne, zweimal mit eigenen Anführungszeichen.
  await tippeInLuecke(page, 3, 2, 'Seite öffnen');
  await tippeInLuecke(page, 4, 1, '"Schritt 2: Benutzer anmelden"');
  await tippeInLuecke(page, 5, 1, '"PASS"');
  await expect(page.locator('.werkbank .view-lines')).toContainText('print("Schritt 2: Benutzer anmelden")print("Ergebnis:", "PASS")');
  await expect(await ausfuehren(page)).toHaveText('PASS');
});

test('Fortschritt zurücksetzen: erst nach Rückfrage, danach alles leer', async ({ page }) => {
  await mitFortschritt(page, bisQa, { niveau: 'basis', zuletzt: LEKTION, einstufung: { print: 'sicher' } });
  await page.goto('./');
  await expect(page.locator('.weiter-karte h1')).toHaveText('Dictionaries – nachschlagen statt zählen');
  // Erledigte Schritte, aber noch keine abgeschlossene Lektion: noch kein Punkt am Fortschritt (F131).
  await expect(nav(page, 'Fortschritt')).toHaveAccessibleName('Fortschritt');
  await expect(nav(page, 'Fortschritt')).not.toHaveAttribute('aria-current');
  await nav(page, 'Fortschritt').click();
  await expect(page.getByRole('heading', { level: 1, name: 'Dein Fortschritt' })).toBeVisible();
  await expect(nav(page, 'Fortschritt')).toHaveAttribute('aria-current', 'page');
  await expect(nav(page, 'Lernpfad')).not.toHaveAttribute('aria-current');

  await page.getByRole('button', { name: 'Fortschritt zurücksetzen …' }).click();
  await expect(page.getByRole('alertdialog')).toContainText('Fortschritt wirklich zurücksetzen?');
  await expect(page.getByRole('button', { name: 'Abbrechen' })).toBeFocused();
  await page.getByRole('button', { name: 'Abbrechen' }).click();
  await expect(page.getByRole('alertdialog')).toHaveCount(0);
  expect(await page.evaluate((k) => Object.keys(JSON.parse(localStorage.getItem(k)!).lektionen), SPEICHER)).toEqual([LEKTION]);

  await page.getByRole('button', { name: 'Fortschritt zurücksetzen …' }).click();
  // Esc bricht ab, ohne zu löschen.
  await page.keyboard.press('Escape');
  await expect(page.getByRole('alertdialog')).toHaveCount(0);
  expect(await page.evaluate((k) => Object.keys(JSON.parse(localStorage.getItem(k)!).lektionen), SPEICHER)).toEqual([LEKTION]);
  await page.getByRole('button', { name: 'Fortschritt zurücksetzen …' }).click();
  await page.getByRole('button', { name: 'Ja, Fortschritt löschen' }).click();
  await expect(page.getByText('Fortschritt zurückgesetzt.')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Mit Etappe 1 starten' })).toBeVisible();
  const gespeichert = await page.evaluate((k) => JSON.parse(localStorage.getItem(k)!), SPEICHER);
  expect(gespeichert).toMatchObject({ lektionen: {} });
  expect(gespeichert.niveau).toBeUndefined();
  expect(gespeichert.einstufung).toBeUndefined();
});

test('Lizenzen und Hinweise: Link auf der Startseite, Seite nennt die Drittsoftware mit Lizenztext (G-016)', { tag: ['@live'] }, async ({ page }) => {
  await page.goto('./');
  await page.getByRole('link', { name: 'Lizenzen und Hinweise' }).click();
  await expect(page).toHaveTitle('Lizenzen und Hinweise');
  for (const name of ['Pyodide', 'Robot Framework 7.5.1', 'Monaco Editor', 'IBM Plex']) await expect(page.locator('h2', { hasText: name })).toBeVisible();
  await expect(page.locator('details pre').first()).toContainText('Mozilla Public License');
});

test('Content Security Policy ist gesetzt', { tag: ['@live'] }, async ({ page }) => {
  await page.goto('./');
  const csp = await page.locator('meta[http-equiv="Content-Security-Policy"]').getAttribute('content');
  expect(csp).toContain("script-src 'self'");
  expect(csp).toContain("object-src 'none'");
});

test('Einstufung: Einstieg mit Ablauf, Hinweis auf die Einführung und den drei Niveaus', async ({ page }) => {
  await page.goto('./');
  await expect(page.locator('.wahl-zeile', { hasText: 'Ich kenne Python schon etwas' })).toContainText(`${TEIL_1_AUFGABEN} Aufgaben, etwa 30 Minuten`);
  await page.getByRole('button', { name: 'Meinen Stand prüfen' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Einstufung: Was kannst du schon?' })).toBeFocused();
  await expect(page.getByText(`${TEIL_1_AUFGABEN} kurze Aufgaben, etwa 30 Minuten.`)).toBeVisible();
  const kasten = page.getByRole('complementary', { name: 'Unsicher, ob das passt?' });
  await expect(kasten.getByRole('heading', { name: 'Programmieren ist neu für dich?' })).toBeVisible();
  // Wie die Startseite: Code gesehen, Python neu -> Etappe 1 (F135).
  await expect(kasten.locator('.einsteiger-zeile').nth(1)).toContainText('Dann starte direkt mit Etappe 1');
  await expect(kasten.getByRole('button', { name: 'Mit Etappe 1 starten' })).toBeVisible();
  await expect(page.locator('.niveau-karte')).toHaveCount(3);
  await page.getByRole('button', { name: 'Zur Einführung' }).click();
  await expect(page.locator('.schritt-kopf h1')).toHaveText('Ein Programm ist eine Liste von Aufträgen');
  expect(await page.evaluate((k) => JSON.parse(localStorage.getItem(k)!).startweg, SPEICHER)).toBe('einfuehrung');
  // Wer einmal gewählt hat, sieht die Wahl nicht wieder, sondern „Als Nächstes“.
  await nav(page, 'Lernpfad').click();
  await expect(page.getByRole('heading', { name: 'Wo fängst du an?' })).toHaveCount(0);
  await expect(page.locator('.weiter-karte h1')).toHaveText('Was ist ein Programm?');
  await expect(page.locator('.weiter-fakten')).toContainText('Einführung, Lektion 1 von 3');
  await expect(page.locator('.weiter-fakten .weiter-niveau')).toHaveCount(0);
});

test('Einstufung: Ergebnis übernehmen, Bekanntes ist überspringbar', async ({ page }) => {
  await mitFortschritt(page, {}, { niveau: 'basis' });
  await page.goto('./');
  await page.getByRole('button', { name: 'Meinen Stand prüfen' }).click();
  await page.getByRole('button', { name: 'Einstufung starten' }).click();
  await expect(page.getByText('Python bereit')).toBeVisible({ timeout: 60_000 });

  // 1: Vorhersage richtig
  await expect(page.getByText(`Aufgabe 1 von ${TEIL_1_AUFGABEN}`)).toBeVisible();
  await expect(page.locator('.einstufung-trost')).toHaveText(/^Überspringen ist völlig in Ordnung/);
  await page.getByLabel('Deine Vorhersage').fill('Schritt 1\nFertig');
  await page.getByRole('button', { name: /^Prüfen/ }).click();
  await expect(page.getByText('Vorhersage stimmt')).toBeVisible();
  await page.getByRole('button', { name: 'Nächste Aufgabe' }).click();

  // 2: Syntaxfehler reparieren, erster Versuch daneben, zweiter richtig
  await expect(page.getByText(`Aufgabe 2 von ${TEIL_1_AUFGABEN}`)).toBeVisible();
  await expect(page.locator('.schritt-kopf h1')).toBeFocused();
  await page.getByRole('button', { name: /^Prüfen/ }).click();
  await expect(page.locator('.werkbank .protokoll .chip').first()).toHaveText('FEHLER');
  await expect(page.getByText('Noch 1 Versuch')).toBeVisible();
  await ersetzeCode(page, 'print("Test startet")\nprint("Test fertig")');
  await page.getByRole('button', { name: /^Prüfen/ }).click();
  await expect(page.locator('.werkbank .protokoll .chip').first()).toHaveText('PASS');
  await page.getByRole('button', { name: 'Nächste Aufgabe' }).click();

  // Ab 3: alles Weitere unbekannt (kein Abbruch-Angebot, denn Lektion 1 saß)
  for (let nr = 3; nr <= TEIL_1_AUFGABEN; nr++) {
    await expect(page.getByText(`Aufgabe ${nr} von ${TEIL_1_AUFGABEN}`)).toBeVisible();
    await page.getByRole('button', { name: 'Weiß ich nicht' }).click();
  }

  // Fast alles neu: Das Ergebnis ermutigt, statt Lücken aufzuzählen.
  await expect(page.getByRole('heading', { name: 'Du startest am Anfang, genau richtig' })).toBeVisible();
  await expect(page.getByText('Empfohlener Start: Variablen und Zahlen')).toBeVisible();
  // Oben die Empfehlung mit Knöpfen, darunter die Themen nach Stand gruppiert (F99).
  await expect(page.locator('.ergebnis-karte').getByRole('button', { name: 'Übernehmen, zum Lernpfad' })).toBeVisible();
  await expect(page.getByRole('region', { name: 'Kannst du schon, überspringbar' }).locator('.einstufung-zeile', { hasText: 'Ausgabe und Kommentare' })).toBeVisible();
  await expect(page.getByRole('region', { name: 'Neu für dich' }).locator('.einstufung-zeile', { hasText: 'Dictionaries' })).toBeVisible();
  await expect(page.getByRole('region', { name: 'Neu für dich' })).toContainText('Niveau Einstieg');
  // Ungeprüftes läuft auf Einstieg (F129): Vorschlag, Basis auf Einstieg zurückzusetzen. Hier abgewählt, Basis bleibt.
  // Block 2 sitzt nicht: kein Angebot, weiterzuprüfen. So bleibt Teil 1 für alle ohne Python-Vorwissen, wie er ist.
  await expect(page.locator('.einstufung-weiter')).toHaveCount(0);
  const vorschlag = page.getByRole('checkbox', { name: 'Standard-Niveau auf Einstieg setzen, bisher Basis.' });
  await expect(vorschlag).toBeChecked();
  await vorschlag.uncheck();
  await page.getByRole('button', { name: 'Übernehmen, zum Lernpfad' }).click();

  await expect(page.getByText('Einstufung übernommen.')).toBeVisible();
  await expect(page.locator('.weg-niveau')).toContainText('Standard-Niveau: Basis.');
  await expect(page.locator('button.pfad-zeile', { hasText: 'Ausgabe und Kommentare' })).toContainText('überspringbar');
  await expect(page.getByRole('button', { name: 'Einstufung wiederholen' })).toBeVisible();
  // Standard-Niveau ist Basis, die Einstufung legt Dictionaries auf Einstieg.
  await allesAufklappen(page);
  await page.locator('button.pfad-zeile', { hasText: 'Dictionaries' }).first().click();
  // Niveau als Zeile; die Auswahl erst nach „ändern“ (UX-10).
  await expect(page.locator('.niveau-zeile')).toHaveText('Niveau: Einstieg · ändern');
  await page.locator('.niveau-zeile').getByRole('button', { name: 'ändern' }).click();
  await expect(page.getByLabel('Niveau', { exact: true }).locator('option:checked')).toHaveText('Einstieg: Lücken füllen, viel Hilfe');
  await expect(page.locator('.niveau-wahl-hinweis')).toHaveText('Gilt nur für diese Lektion. Empfohlen für dich: Einstieg.');
  // Listen gibt es jetzt als Lektion: kein Hinweis auf Vorwissen aus Lektionen in Arbeit mehr.
  await expect(page.locator('.vorwissen')).toHaveCount(0);
  await expect(page.locator('.schritt-kopf h1')).toHaveText('Zwei Listen, ein Problem');
});

test('Einstufung: Ist die empfohlene Lektion teilweise bekannt, nennt der Satz Basis statt Einstieg (F106)', async ({ page }) => {
  await page.goto('./');
  await page.getByRole('button', { name: 'Meinen Stand prüfen' }).click();
  await page.getByRole('button', { name: 'Einstufung starten' }).click();
  await expect(page.getByText('Python bereit')).toBeVisible({ timeout: 60_000 });
  // Nur die erste Vorhersage richtig: „Ausgabe und Kommentare“ ist teilweise bekannt (Basis), alles andere neu.
  await page.getByLabel('Deine Vorhersage').fill('Schritt 1\nFertig');
  await page.getByRole('button', { name: /^Prüfen/ }).click();
  await expect(page.getByText('Vorhersage stimmt')).toBeVisible();
  await page.getByRole('button', { name: 'Nächste Aufgabe' }).click();
  for (let nr = 2; nr <= TEIL_1_AUFGABEN; nr++) {
    await expect(page.getByText(`Aufgabe ${nr} von ${TEIL_1_AUFGABEN}`)).toBeVisible();
    await page.getByRole('button', { name: 'Weiß ich nicht' }).click();
  }
  await expect(page.locator('.ergebnis-start')).toHaveText('Empfohlener Start: Ausgabe und Kommentare');
  await expect(page.locator('.ergebnis-karte .abschluss-lead')).toHaveText(
    '„Ausgabe und Kommentare“ kennst du teilweise: Sie läuft auf Basis. Was neu ist, läuft auf Einstieg, mit mehr Erklärung und Tipps sofort.',
  );
});

test('Einstufung: nach drei Themen ohne Treffer Angebot, mit der Einführung zu starten', async ({ page }) => {
  await page.goto('./');
  await page.getByRole('button', { name: 'Meinen Stand prüfen' }).click();
  await page.getByRole('button', { name: 'Einstufung starten' }).click();
  await expect(page.getByText('Python bereit')).toBeVisible({ timeout: 60_000 });
  for (let nr = 1; nr <= 6; nr++) {
    await expect(page.getByText(`Aufgabe ${nr} von ${TEIL_1_AUFGABEN}`)).toBeVisible();
    await page.getByRole('button', { name: 'Weiß ich nicht' }).click();
  }
  await expect(page.getByRole('heading', { name: 'Bisher war alles neu für dich' })).toBeVisible();
  await expect(page.getByText(`Die übrigen ${TEIL_1_AUFGABEN - 6} Aufgaben`)).toBeVisible();
  await expect(page.getByText('Starte am besten mit der Einführung')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Mit der Einführung starten' })).toBeVisible();
  await page.getByRole('button', { name: 'Zum Ergebnis' }).click();
  // Lektion 1 und 2 sitzen nicht: Das Ergebnis empfiehlt die Einführung vor Lektion 1.
  await expect(page.getByRole('heading', { name: 'Du startest mit der Einführung' })).toBeVisible();
  await expect(page.locator('.ergebnis-start')).toHaveText('Empfohlener Start: Einführung, Lektion 1: Was ist ein Programm?');
  await expect(page.getByRole('region', { name: 'Neu für dich' }).locator('.einstufung-zeile')).toHaveCount(TEIL_1.length);
  // „Niveau Einstieg“ steht einmal an der Gruppe, nicht an jeder Zeile.
  await expect(page.locator('.einstufung-ergebnis').getByText('Niveau Einstieg', { exact: true })).toHaveCount(1);
  await expect(page.locator('.einstufung-allgemein')).toContainText('Was die Einstufung nicht geprüft hat, läuft auf Einstieg.');

  // Übernehmen und starten: direkt in die Einführung, ohne Niveau-Wahl.
  await page.getByRole('button', { name: 'Übernehmen und starten' }).click();
  await expect(page.locator('.lektion-titel')).toHaveText('Was ist ein Programm?');
  await expect(page.locator('.lektion-ort')).toHaveText('Einführung, Lektion 1 von 3');
  await expect(page.getByLabel('Niveau', { exact: true })).toHaveCount(0);

  // Der Durchgang ist für die Pilot-Auswertung gespeichert: sechs bearbeitete Aufgaben, alle offen.
  const laeufe = await page.evaluate((k) => JSON.parse(localStorage.getItem(k)!).einstufungsLaeufe, SPEICHER);
  expect(laeufe).toHaveLength(1);
  expect(laeufe[0].ende).toBe('uebernommen');
  expect(Object.values(laeufe[0].aufgaben)).toHaveLength(6);
  expect(Object.values(laeufe[0].aufgaben).every((a) => (a as { antwort: string }).antwort === 'offen')).toBe(true);
});

test('Einstufung verlassen: Rückfrage, solange Antworten nicht übernommen sind (SE4)', async ({ page }) => {
  await page.goto('./');
  await page.getByRole('button', { name: 'Meinen Stand prüfen' }).click();
  // Ohne Antworten geht es ohne Rückfrage zurück.
  await nav(page, 'Lernpfad').click();
  await expect(page.getByRole('alertdialog')).toHaveCount(0);
  await page.getByRole('button', { name: 'Meinen Stand prüfen' }).click();
  await page.getByRole('button', { name: 'Einstufung starten' }).click();
  for (let nr = 1; nr <= 2; nr++) {
    await expect(page.getByText(`Aufgabe ${nr} von ${TEIL_1_AUFGABEN}`)).toBeVisible();
    await page.getByRole('button', { name: 'Weiß ich nicht' }).click();
  }
  await expect(page.getByText(`Aufgabe 3 von ${TEIL_1_AUFGABEN}`)).toBeVisible();
  // Neuladen oder Schließen: Der Browser fragt nach.
  expect(await haeltVerlassenAuf(page)).toBe(true);

  await nav(page, 'Lernpfad').click();
  const frage = page.getByRole('alertdialog', { name: 'Einstufung verlassen?' });
  await expect(frage).toContainText('Deine 2 Antworten sind noch nicht übernommen.');
  await expect(page.getByRole('button', { name: 'Weiter einstufen' })).toBeFocused();
  await page.getByRole('button', { name: 'Weiter einstufen' }).click();
  await expect(frage).toHaveCount(0);
  await expect(page.getByText(`Aufgabe 3 von ${TEIL_1_AUFGABEN}`)).toBeVisible();

  await nav(page, 'Fortschritt').click();
  await frage.getByRole('button', { name: 'Verlassen' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Dein Fortschritt' })).toBeVisible();
  expect(await haeltVerlassenAuf(page)).toBe(false);
  const laeufe = await page.evaluate((k) => JSON.parse(localStorage.getItem(k)!).einstufungsLaeufe, SPEICHER);
  expect(laeufe.at(-1).ende).toBe('abgebrochen');
});

test('Einstufung: Ausstieg nach sechs unbekannten Aufgaben führt direkt in die Einführung und übernimmt das Ergebnis', async ({ page }) => {
  await page.goto('./');
  await page.getByRole('button', { name: 'Meinen Stand prüfen' }).click();
  await page.getByRole('button', { name: 'Einstufung starten' }).click();
  for (let nr = 1; nr <= 6; nr++) {
    await expect(page.getByText(`Aufgabe ${nr} von ${TEIL_1_AUFGABEN}`)).toBeVisible();
    await page.getByRole('button', { name: 'Weiß ich nicht' }).click();
  }
  await page.getByRole('button', { name: 'Mit der Einführung starten' }).click();
  await expect(page.locator('.lektion-titel')).toHaveText('Was ist ein Programm?');
  await expect(page.getByText('Einstufung übernommen.')).toBeVisible();
  const f = await page.evaluate((k) => JSON.parse(localStorage.getItem(k)!), SPEICHER);
  expect([f.startweg, f.einstufung.print, f.einstufungsLaeufe[0].ende]).toEqual(['einstufung', 'einstieg', 'uebernommen']);
});

test('Falsche Vorhersage: DANEBEN in Orange statt FAIL, in der Schrittliste „erledigt, daneben“ (F136)', async ({ page }) => {
  await page.goto('./');
  await page.getByRole('button', { name: 'Mit der Einführung starten' }).click();
  await page.getByRole('button', { name: 'Weiter zu Schritt 2' }).click();
  await pythonBereit(page);
  await page.getByLabel('Deine Vorhersage').fill('Browser öffnen\nBenutzer abmelden');
  await page.getByRole('button', { name: /Ausführen und vergleichen/ }).click();
  await expect(page.locator('.werkbank .protokoll .chip').first()).toHaveText('DANEBEN');
  await expect(page.locator('.werkbank .protokoll .chip').first()).toHaveClass(/chip-warn/);
  // Markiert, wo es abweicht: in der zweiten Zeile nur der Buchstabe, die fehlende dritte Zeile ganz.
  const vergleich = page.locator('.werkbank .vergleich');
  await expect(vergleich.locator('.protokoll-block').first().locator('mark')).toHaveText(['b']);
  await expect(vergleich.locator('.protokoll-block').nth(1).locator('mark')).toHaveText(['n', 'Abmelden']);
  await expect(vergleich.locator('.vz-allein')).toContainText('Zeile fehlt in deiner Vorhersage');
  await expect(page.locator('.schritt-typ').nth(1)).toContainText('erledigt, daneben');
});

test('Einführung: von der Startseite in die erste Lektion, ohne Niveau, Lücke füllen', { tag: ['@live', '@iphone'] }, async ({ page }) => {
  await page.goto('./');
  await page.getByRole('button', { name: 'Mit der Einführung starten' }).click();
  await expect(page.locator('.schritt-kopf h1')).toHaveText('Ein Programm ist eine Liste von Aufträgen');
  await expect(page.locator('.lektion-ort')).toHaveText('Einführung, Lektion 1 von 3');
  await expect(page.getByLabel('Niveau', { exact: true })).toHaveCount(0);
  await page.getByRole('button', { name: 'Weiter zu Schritt 2' }).click();
  await pythonBereit(page);
  // Auch Vorhersagen haben in der Einführung (wie auf Einstieg) sofort Tipps.
  await page.getByRole('button', { name: /^Tipp anzeigen/ }).click();
  await expect(page.locator('.tipps')).toContainText('Drei Zeilen Code ergeben drei Zeilen Ausgabe');
  await page.getByLabel('Deine Vorhersage').fill('Browser öffnen\nBenutzer anmelden\nAbmelden');
  await page.getByRole('button', { name: /Ausführen und vergleichen/ }).click();
  await expect(page.getByText('Vorhersage stimmt')).toBeVisible();
  await page.getByRole('button', { name: 'Weiter zu Schritt 3' }).click();
  await expect(page.locator('.schritt-kopf h1')).toHaveText('Funktionen: Befehle mit Klammern');
  await page.getByRole('button', { name: 'Weiter zu Schritt 4' }).click();
  await pythonBereit(page);
  // Tipps gibt es sofort, wie auf Einstieg.
  await expect(page.getByRole('button', { name: /^Tipp anzeigen/ })).toBeVisible();
  await fuelleLuecke(page, 1, 2, 'Hallo Team');
  await expect(await ausfuehren(page)).toHaveText('PASS');
  await expect(page.locator('.merksatz')).toContainText('Buchstabe für Buchstabe');
  expect(await page.evaluate((k) => JSON.parse(localStorage.getItem(k)!).startweg, SPEICHER)).toBe('einfuehrung');
  // Im Lernpfad steht die Einführung als eigener Block vor Stufe 1.
  await nav(page, 'Lernpfad').click();
  await expect(page.locator('.weiter-karte h1')).toHaveText('Was ist ein Programm?');
  await expect(page.locator('.block-titel').first()).toHaveText('Einführung');
});

test('Einführung: am Ende geht es mit Etappe 1 oder der Einstufung weiter', async ({ page }) => {
  const lektion = parseLektion(readFileSync(join(process.cwd(), 'lessons/einfuehrung/fehler-sind-normal.md'), 'utf8'), 'l03');
  const fertig = { schritte: {}, abgeschlossenAm: '2026-12-20T10:00:00Z' };
  await mitFortschritt(
    page,
    {
      'was-ist-ein-programm': fertig,
      'die-werkbank': fertig,
      'fehler-sind-normal': {
        ...fertig,
        aktiv: '__abschluss',
        schritte: Object.fromEntries(lektion.schritte.map((s) => [s.slug, { erledigt: true, versuche: 1 }])),
      },
    },
    { startweg: 'einfuehrung', gesichertAm: '2026-12-21T10:00:00Z' },
  );
  await page.goto('./');
  // Die Einführung ist fertig: Als Nächstes kommt Lektion 1.
  await expect(page.locator('.weiter-karte h1')).toHaveText('Ausgabe und Kommentare');
  await page.locator('details.block-karte > summary', { hasText: 'Einführung' }).click();
  await page.locator('button.pfad-zeile', { hasText: 'Fehler sind normal' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Einführung geschafft' })).toBeFocused();
  await expect(page.getByRole('button', { name: 'Meinen Stand prüfen' })).toBeVisible();
  await page.getByRole('button', { name: 'Mit Etappe 1 starten' }).click();
  await expect(page.locator('.lektion-titel')).toHaveText('Ausgabe und Kommentare');
  await page.locator('.niveau-zeile').getByRole('button', { name: 'ändern' }).click();
  await expect(page.getByLabel('Niveau', { exact: true }).locator('option:checked')).toHaveText('Einstieg: Lücken füllen, viel Hilfe');
  await expect(page.locator('.niveau-wahl-hinweis')).toHaveText('Gilt nur für diese Lektion. Dein Standard ist Einstieg.');
});

test('Einstufung: Weiter-Knöpfe breit neben dem Text, schmal unter der Werkbank', async ({ page }) => {
  await page.goto('./');
  await page.getByRole('button', { name: 'Meinen Stand prüfen' }).click();
  await page.getByRole('button', { name: 'Einstufung starten' }).click();
  const fuss = page.locator('.einstufung-fuss');
  const werkbank = page.locator('.einstufung .werkbank');
  await expect(fuss).toBeVisible();
  let f = (await fuss.boundingBox())!;
  let w = (await werkbank.boundingBox())!;
  expect(f.x + f.width).toBeLessThanOrEqual(w.x);
  expect(f.y).toBeLessThan(w.y + w.height);

  await page.setViewportSize({ width: 390, height: 844 });
  await expect(async () => {
    f = (await fuss.boundingBox())!;
    w = (await werkbank.boundingBox())!;
    expect(f.y).toBeGreaterThanOrEqual(w.y + w.height);
  }).toPass();
});

test('Mini-Projekt Block 1: Fehler im fremden Skript zurückverfolgen', { tag: ['@live'] }, async ({ page }) => {
  await mitFortschritt(page, {
    'mini-projekt-konfig-skript': {
      version: 1,
      aktiv: 'fehler-finden-abbruch',
      schritte: {
        'fremdes-skript-uebernehmen': { erledigt: true, versuche: 1 },
        'das-skript-lesen': { erledigt: true, versuche: 1 },
        'was-gibt-das-skript-aus': { erledigt: true, versuche: 1, vorhersageRichtig: true },
        'werte-verfolgen': { erledigt: true, versuche: 1, vorhersageRichtig: true },
      },
    },
  });
  await oeffneLektion(page, 'Mini-Projekt: Konfig-Skript');
  await expect(page.locator('.schritt-kopf h1')).toHaveText('Fehler finden: Der Abbruch liegt woanders');
  // Erster Lauf mit dem Startcode: Der Absturz ist gewollt und erscheint neutral (UX-15).
  await expect(await ausfuehren(page)).toHaveText('ERWARTET');
  await expect(page.locator('.werkbank .protokoll')).toContainText('Typfehler: Text lässt sich nur mit einer ganzen Zahl malnehmen');

  const start = startcode('python/wie-python-tickt/mini-projekt-konfig-skript.md', 'fehler-finden-abbruch');
  // Reparatur an der Abbruchstelle: läuft, aber das Lernziel (zurückverfolgen) ist nicht erreicht.
  await ersetzeZeile(page, start, 'max_wartezeit = timeout_s * versuche', 'max_wartezeit = timeout_s * int(versuche)');
  await expect(await ausfuehren(page)).toHaveText('FAIL');
  await expect(page.locator('.werkbank .protokoll')).toContainText('Repariere die Stelle, an der versuche entsteht');

  // Reparatur an der Ursache: versuche wird beim Aufbereiten eine Zahl. Erst die Abbruchstelle zurück, Zeile für Zeile:
  // Mehrzeiliges insertText rückt Firefox im Editor selbst ein (Firefox-Smoke, G-029).
  await ersetzeZeile(page, start, 'max_wartezeit = timeout_s * versuche', 'max_wartezeit = timeout_s * versuche');
  await ersetzeZeile(page, start, 'versuche = versuche_text.strip()', 'versuche = int(versuche_text)');
  await expect(await ausfuehren(page)).toHaveText('PASS');
  // Selbst repariert, auch wenn der Code nun wie die Musterlösung aussieht: kein Hinweis „Musterlösung geladen“.
  await expect(page.locator('.werkbank-hinweis')).toHaveCount(0);
  await expect(page.locator('.merksatz')).toContainText('Verfolge die Variable');
});

test('Mini-Projekt Datenstrukturen: KeyError auf der falschen Ebene, für jede Umgebung reparieren', async ({ page }) => {
  await mitFortschritt(page, {
    'mini-projekt-testdaten-pro-umgebung': {
      version: 1,
      aktiv: 'fehler-finden-abbruch-login',
      schritte: {
        'fremdes-skript-uebernehmen': { erledigt: true, versuche: 1 },
        'das-skript-lesen': { erledigt: true, versuche: 1 },
        'was-gibt-das-skript-aus': { erledigt: true, versuche: 1, vorhersageRichtig: true },
        'ebenen-verfolgen': { erledigt: true, versuche: 1, vorhersageRichtig: true },
      },
    },
  });
  await oeffneLektion(page, 'Mini-Projekt: Testdaten pro Umgebung');
  await expect(page.locator('.schritt-kopf h1')).toHaveText('Fehler finden: Abbruch beim Login');
  // Erster Lauf mit dem Startcode: Der Absturz ist gewollt und erscheint neutral (UX-15).
  await expect(await ausfuehren(page)).toHaveText('ERWARTET');
  await expect(page.locator('.werkbank .protokoll')).toContainText("KeyError: 'aktiv'");

  const start = startcode('python/datenstrukturen/mini-projekt-testdaten-pro-umgebung.md', 'fehler-finden-abbruch-login');
  // Fest INT eingetragen: läuft, stimmt aber nur für eine Umgebung.
  await ersetzeZeile(page, start, 'nutzbar = sorted(benutzer["aktiv"])', 'nutzbar = sorted(benutzer["INT"]["aktiv"])');
  await expect(await ausfuehren(page)).toHaveText('FAIL');
  await expect(page.locator('.werkbank .protokoll')).toContainText('Nimm die gewählte Umgebung');

  // Zurücksetzen statt den ganzen Code neu zu tippen: Monaco rückt getippte Zeilen in Klammern selbst ein.
  await page.getByRole('button', { name: 'Code zurücksetzen' }).click();
  await ersetzeZeile(page, start, 'nutzbar = sorted(benutzer["aktiv"])', 'nutzbar = sorted(konten["aktiv"])');
  await expect(await ausfuehren(page)).toHaveText('PASS');
  await expect(page.locator('.merksatz')).toContainText('Ein KeyError nennt den Schlüssel');
});

test('Lektion 1: Syntaxfehler reparieren, Debug-Zeile per Kommentar abschalten', async ({ page }) => {
  await mitFortschritt(page, {
    'ausgabe-und-kommentare': {
      version: 1,
      aktiv: 'fehler-finden-anfuehrungszeichen',
      schritte: {
        'von-oben-nach-unten': { erledigt: true, versuche: 1 },
        'text-und-notizen': { erledigt: true, versuche: 1 },
        'farben-im-editor': { erledigt: true, versuche: 1 },
        'was-gibt-der-code-aus': { erledigt: true, versuche: 1, vorhersageRichtig: true },
        'mehrere-teile': { erledigt: true, versuche: 1, vorhersageRichtig: true },
      },
    },
  });
  await oeffneLektion(page, 'Ausgabe und Kommentare');
  await expect(page.locator('.schritt-kopf h1')).toHaveText('Fehler finden: Anführungszeichen fehlt');
  // Erster Lauf mit dem Startcode: gewollter Absturz, neutral (UX-15).
  await expect(await ausfuehren(page)).toHaveText('ERWARTET');
  await expect(page.locator('.protokoll-titel')).toHaveText('Wie erwartet: Der Code stürzt ab. Lies die Meldung.');
  await expect(page.locator('.werkbank .protokoll')).toContainText('Syntaxfehler in Zeile 2');
  await ersetzeCode(page, 'print("Test startet")\nprint("Test fertig")');
  await expect(await ausfuehren(page)).toHaveText('PASS');

  await page.getByRole('button', { name: 'Weiter zu Schritt 7' }).click();
  await expect(page.locator('.schritt-kopf h1')).toHaveText('Debug-Ausgabe abschalten');
  await expect(page.locator('.schritt-kopf h1')).toBeFocused();

  // Typischer Fehler: # in die Anführungszeichen statt an den Zeilenanfang.
  await page.locator('.werkbank .monaco-editor').first().click();
  await page.keyboard.press('Control+Home');
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Home');
  for (let i = 0; i < 7; i++) await page.keyboard.press('ArrowRight');
  await page.keyboard.type('# ');
  await expect(await ausfuehren(page)).toHaveText('FAIL');

  await page.getByRole('button', { name: 'Code zurücksetzen' }).click();
  await page.locator('.werkbank .monaco-editor').first().click();
  await page.keyboard.press('Control+Home');
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Home');
  await page.keyboard.type('# ');
  await expect(await ausfuehren(page)).toHaveText('PASS');
  await expect(page.locator('.merksatz')).toContainText('schaltet eine Zeile ab');
});

test('Vorhersage erkennt typischen Denkfehler und toleriert Anführungszeichen', { tag: ['@live', '@iphone'] }, async ({ page }) => {
  await oeffneLektion(page);
  await page.getByRole('button', { name: 'Weiter zu Schritt 2' }).click();
  await page.getByRole('button', { name: 'Weiter zu Schritt 3' }).click();
  await page.locator('.vorhersage textarea').fill('gruen\n6');
  await page.getByRole('button', { name: /Ausführen und vergleichen/ }).click();
  await expect(page.locator('.denkfehler')).toContainText('Paare');

  await page.getByRole('button', { name: 'Weiter zu Schritt 4' }).click();
  await page.locator('.vorhersage textarea').fill("'rot'\n3");
  await page.getByRole('button', { name: /Ausführen und vergleichen/ }).click();
  await expect(page.locator('.protokoll-titel')).toHaveText('Vorhersage stimmt');
});

test('Endlosschleife wird abgebrochen, danach läuft Python wieder', async ({ page }) => {
  await mitFortschritt(page, bisQa);
  await oeffneLektion(page);
  await ersetzeCode(page, 'while True:\n');
  await page.keyboard.type('pass');
  await expect(await ausfuehren(page)).toHaveText('TIMEOUT');
  await expect(page.getByText('Python bereit')).toBeVisible({ timeout: 60_000 });
  await page.getByRole('button', { name: 'Code zurücksetzen' }).click();
  await expect(await ausfuehren(page)).toHaveText('LÜCKE');
});

test('Speicherfresser und tiefe Rekursion: deutscher Hinweis, danach läuft Python wieder (O6)', async ({ page }) => {
  test.setTimeout(120_000);
  await mitFortschritt(page, bisQa);
  await oeffneLektion(page);
  await ersetzeCode(page, 'x = []\nwhile True:\n    x.append(bytearray(10**8))\n');
  await expect(await ausfuehren(page)).toHaveText('FEHLER');
  await expect(page.locator('.werkbank .protokoll-meldung')).toContainText('Der Speicher ist voll');
  await ersetzeCode(page, 'import sys\nsys.setrecursionlimit(10**7)\ndef f(n):\n    return f(n + 1)\nf(0)\n');
  await page.getByRole('button', { name: /^Ausführen/ }).click();
  await expect(page.locator('.protokoll[aria-busy="true"]')).toHaveCount(0, { timeout: 30_000 });
  // Danach rechnet Python normal: Die Lücke wird wieder erkannt.
  await expect(page.getByText('Python bereit')).toBeVisible({ timeout: 60_000 });
  await page.getByRole('button', { name: 'Code zurücksetzen' }).click();
  await expect(await ausfuehren(page)).toHaveText('LÜCKE');
});

test('Niveau selbst wählen: Sicher zeigt die Herausforderung', async ({ page }) => {
  await page.goto('./');
  await page.getByRole('button', { name: 'Meinen Stand prüfen' }).click();
  await page.locator('.niveau-karte', { hasText: 'Sicher' }).click();
  await page.getByRole('button', { name: 'Ohne Einstufung mit diesem Niveau starten' }).click();
  await expect(page.locator('.schritt-kopf h1')).toHaveText('Text und Notizen');
  await expect(page.locator('.schritt-liste li')).toHaveCount(6);
  // Der Ausblick „Wofür in Robot Framework?“ ist kein Schritt mehr (UX-16).
  await expect(page.locator('.schritt-knopf', { hasText: 'Herausforderung' })).toBeVisible();
  await expect(page.locator('details.hintergrund')).toHaveAttribute('open', '');
  const gespeichert = await page.evaluate((k) => JSON.parse(localStorage.getItem(k)!), SPEICHER);
  expect(gespeichert).toMatchObject({ niveau: 'sicher', startweg: 'niveau' });

  // Später: „Ändern“ auf der Startseite springt zur Niveau-Wahl und führt danach zurück.
  await nav(page, 'Lernpfad').click();
  await page.locator('.weg-niveau').getByRole('button', { name: 'Ändern' }).click();
  await expect(page.getByRole('heading', { name: 'Die drei Niveaus' })).toBeFocused();
  await page.locator('.niveau-karte', { hasText: 'Basis' }).click();
  await page.getByRole('button', { name: 'Niveau übernehmen' }).click();
  await expect(page.locator('.weg-niveau')).toContainText('Standard-Niveau: Basis.');
});

test('Sicher: Herausforderung mit versteckten Testfällen', async ({ page }) => {
  const erledigt = { erledigt: true, versuche: 1 };
  await mitFortschritt(page, {
    [LEKTION]: {
      version: 2,
      niveau: 'sicher',
      aktiv: 'herausforderung-konfiguration-pro-umgebung',
      schritte: {
        'schluessel-und-wert': erledigt,
        'was-gibt-der-code-aus': { ...erledigt, vorhersageRichtig: true },
        'neue-umgebung-qa': erledigt,
        'fehler-finden-schluessel-fehlt': erledigt,
        'sicher-nachschlagen-mit-get': erledigt,
        'server-steckbrief': erledigt,
      },
    },
  });
  await oeffneLektion(page);
  await expect(page.locator('.schritt-kopf h1')).toHaveText('Herausforderung: Konfiguration pro Umgebung');

  const kopf = 'standard = {"timeout": 30, "retries": 3, "log": "INFO"}\nint_config = {"retries": 0, "log": "DEBUG"}\n';
  const ausgabe = "print(f\"timeout={wirksam['timeout']} retries={wirksam['retries']} log={wirksam['log']}\")";
  await ersetzeCode(page, `${kopf}wirksam = {"timeout": standard["timeout"], "retries": int_config["retries"], "log": int_config["log"]}\n${ausgabe}`);
  await expect(await ausfuehren(page)).toHaveText('FAIL');

  const get = (k: string) => `"${k}": int_config.get("${k}", standard["${k}"])`;
  await ersetzeCode(page, `${kopf}wirksam = {${get('timeout')}, ${get('retries')}, ${get('log')}}\n${ausgabe}`);
  await expect(await ausfuehren(page)).toHaveText('PASS');
});

test('alter Fortschritt aus der Zeit vor dem neuen Lehrplan wird nicht gelesen und bleibt liegen (G-010)', async ({ page }) => {
  const alt = JSON.stringify({ version: 2, geaendertAm: '2026-12-01T00:00:00Z', lektionen: { 's1-b02-l03': { schritte: { x: { erledigt: true, versuche: 1 } } } } });
  await page.addInitScript((wert) => localStorage.setItem('python-lernpfad:fortschritt:v1', wert), alt);
  await page.goto('./');
  await expect(page.getByRole('heading', { name: 'Wo fängst du an?' })).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem('python-lernpfad:fortschritt:v1'))).toBe(alt);
  await page.goto('./#/lektion/s1-b02-l03');
  await expect(page.getByRole('heading', { name: 'Wo fängst du an?' })).toBeVisible();
});

test('Lektion abschließen legt Wiederholungskarten an', async ({ page }) => {
  const alle = {
    [LEKTION]: {
      version: 2,
      aktiv: 'wofuer-in-robot-framework',
      schritte: Object.fromEntries(
        [
          'zwei-listen-ein-problem',
          'schluessel-und-wert',
          'was-gibt-der-code-aus',
          'aendern-und-ergaenzen',
          'neue-umgebung-qa',
          'fehler-finden-schluessel-fehlt',
          'sicher-nachschlagen-mit-get',
          'server-steckbrief',
        ].map((id) => [id, { erledigt: true, versuche: 1, mitLoesung: id === 'server-steckbrief' }]),
      ),
    },
  };
  await mitFortschritt(page, alle);
  await oeffneLektion(page);
  await page.getByRole('button', { name: 'Lektion abschließen' }).click();
  await expect(page.getByRole('heading', { name: 'Lektion geschafft' })).toBeVisible();
  await expect(page.locator('.abschluss-hinweis')).toContainText('schon heute fällig');
  // Auch in der Lektion sichtbar: Geschafftes steckt in keiner Sicherung.
  await expect(nav(page, 'Fortschritt')).toHaveAccessibleName('Fortschritt, noch nicht gesichert');
  await expect(nav(page, 'Lernpfad')).toHaveAttribute('aria-current', 'true');

  // Noch nie exportiert: Erinnerung zum Sichern; nach dem Export bleibt sie als Bestätigung stehen.
  const sichern = page.getByRole('region', { name: 'Fortschritt sichern' });
  await expect(sichern).toContainText('etwa Safari, löschen ihn nach einer Woche ohne Besuch');
  const download = page.waitForEvent('download');
  await sichern.getByRole('button', { name: 'Sicherung exportieren' }).click();
  expect((await download).suggestedFilename()).toMatch(/^python-lernpfad-sicherung-\d{4}-\d{2}-\d{2}\.json$/);
  await expect(sichern.getByRole('status')).toContainText('Export gestartet. Schau kurz nach, ob die Datei angekommen ist');

  // Hauptknopf ist die nächste Lektion (F96), der Lernpfad bleibt erreichbar.
  await expect(page.locator('.abschluss .knopf-weiter')).toHaveText(/^Weiter: .+ · \d+ Min$/);
  await page.locator('.abschluss').getByRole('button', { name: 'Zum Lernpfad' }).click();
  // Gesichert: Die Startseite mahnt nicht, der Punkt am Fortschritt ist weg, die Seite „Dein Fortschritt“ zeigt das Datum.
  await expect(page.locator('.sichern-hinweis')).toHaveCount(0);
  await expect(nav(page, 'Fortschritt')).toHaveAccessibleName('Fortschritt');
  await nav(page, 'Fortschritt').click();
  // Stand als Marke im Kopf der Karte (F102); keine Mahnung mehr.
  await expect(page.locator('.stand-marke')).toHaveText(/^Gesichert am \d+\.\d+\.\d{4}$/);
  await expect(page.locator('.sicherung')).toHaveCount(0);
  await nav(page, 'Lernpfad').click();
  await page.getByRole('button', { name: 'Jetzt wiederholen' }).click();
  // Vor dem Antworten: nicht wissen und aufhören geht (U13).
  await expect(page.getByRole('button', { name: 'Weiß ich nicht' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Wiederholung beenden' })).toBeVisible();
  await page.locator('.vorhersage textarea').fill('gelb');
  await page.getByRole('button', { name: 'Vergleichen' }).click();
  await expect(page.locator('.protokoll-titel')).toHaveText('Vorhersage stimmt');
});

test('Seitenleiste: einklappen lässt die Schrittmarker stehen und bleibt nach dem Neuladen eingeklappt', async ({ page }) => {
  await mitFortschritt(page, bisQa);
  await oeffneLektion(page);
  const schalter = page.getByRole('button', { name: 'Schritte und Niveau' });
  await expect(schalter).toHaveAttribute('aria-expanded', 'true');
  await expect(page.locator('.niveau-zeile')).toBeVisible();

  await schalter.click();
  await expect(schalter).toHaveAttribute('aria-expanded', 'false');
  await expect(page.locator('.niveau-zeile')).toBeHidden();
  // Die Marker bleiben bedienbar, ihr Titel bleibt der zugängliche Name.
  await page.getByRole('button', { name: /^Schlüssel und Wert/ }).click();
  await expect(page.locator('.schritt-kopf h1')).toHaveText('Schlüssel und Wert');

  // Neu laden landet auf der Startseite; die nächste Lektion öffnet eingeklappt.
  await page.reload();
  await oeffneLektion(page);
  await expect(page.getByRole('button', { name: 'Schritte und Niveau' })).toHaveAttribute('aria-expanded', 'false');
  await page.getByRole('button', { name: 'Schritte und Niveau' }).click();
  await expect(page.locator('.niveau-zeile')).toBeVisible();

  // Tablet hochkant: schmal wird eingeklappt, damit die Aufgabe oben steht; quer gilt wieder die gemerkte Einstellung.
  await page.setViewportSize({ width: 768, height: 1024 });
  await expect(page.getByRole('button', { name: 'Schritte und Niveau' })).toHaveAttribute('aria-expanded', 'false');
  await expect(page.locator('.schritt-kopf h1')).toBeInViewport();
  await page.setViewportSize({ width: 1440, height: 900 });
  await expect(page.getByRole('button', { name: 'Schritte und Niveau' })).toHaveAttribute('aria-expanded', 'true');
});

test('Handy: Aufgabe steht oben, Schritte klappen auf und nach der Wahl wieder zu', { tag: ['@live', '@iphone'] }, async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await mitFortschritt(page, bisQa);
  await oeffneLektion(page);
  const schalter = page.getByRole('button', { name: 'Schritte und Niveau' });
  await expect(schalter).toHaveAttribute('aria-expanded', 'false');
  await expect(page.locator('.schritt-kopf h1')).toBeInViewport();
  await expect(page.locator('.schritt-liste')).toBeHidden();

  await schalter.click();
  await expect(page.locator('.schritt-liste')).toBeVisible();
  await page.getByRole('button', { name: /^Schlüssel und Wert/ }).click();
  await expect(page.locator('.schritt-kopf h1')).toHaveText('Schlüssel und Wert');
  await expect(schalter).toHaveAttribute('aria-expanded', 'false');
  await expect(page.locator('.schritt-kopf h1')).toBeInViewport();
});

test('Listen: Vorhersage in anderer Listen-Schreibweise zählt, Indexfehler auf Deutsch', async ({ page }) => {
  await mitFortschritt(page, {
    'listen': {
      version: 1,
      aktiv: 'fehler-finden-index',
      schritte: {
        'index-und-in': { erledigt: true, versuche: 1 },
        'was-gibt-der-code-aus': { erledigt: true, versuche: 1, vorhersageRichtig: true },
      },
    },
    'listen-aendern-und-ausschneiden': {
      version: 1,
      niveau: 'einstieg',
      aktiv: 'ausschnitte-lesen',
      schritte: {
        'listen-lassen-sich-aendern': { erledigt: true, versuche: 1 },
        'methoden-und-ausschnitte': { erledigt: true, versuche: 1 },
        'ein-name-zwei-listen': { erledigt: true, versuche: 1, vorhersageRichtig: true },
      },
    },
  });
  await oeffneLektion(page, 'Listen ändern und ausschneiden');
  await expect(page.locator('.schritt-kopf h1')).toHaveText('Ausschnitte lesen');
  // Doppelte Anführungszeichen statt der einfachen von print(): richtig, mit Hinweis auf die genaue Schreibweise.
  await page.locator('.vorhersage textarea').fill('["suche", "kasse"]\n["login", "suche"]\n["kasse", "logout"]');
  await page.getByRole('button', { name: /Ausführen und vergleichen/ }).click();
  await expect(page.locator('.protokoll-titel')).toHaveText('Vorhersage stimmt');
  await expect(page.locator('.werkbank .protokoll')).toContainText('print() zeigt Listen so');

  await page.goto('./');
  await page.locator('button.pfad-zeile').filter({ hasText: 'Listen' }).filter({ hasNotText: 'ändern' }).first().click();
  await expect(page.locator('.schritt-kopf h1')).toHaveText('Fehler finden: Index daneben');
  await pythonBereit(page);
  await expect(await ausfuehren(page)).toHaveText('ERWARTET');
  await expect(page.locator('.werkbank .protokoll')).toContainText('Python zählt ab 0');
});

test('Unveränderter Startcode zählt nicht als Versuch', async ({ page }) => {
  const erledigt = { erledigt: true, versuche: 1 };
  await mitFortschritt(page, {
    [LEKTION]: {
      version: 2,
      aktiv: 'server-steckbrief',
      schritte: {
        ...bisQa[LEKTION].schritte,
        'neue-umgebung-qa': erledigt,
        'fehler-finden-schluessel-fehlt': erledigt,
        'sicher-nachschlagen-mit-get': erledigt,
      },
    },
  }, { niveau: 'basis' });
  await oeffneLektion(page);
  await expect(page.locator('.schritt-kopf h1')).toHaveText('Server-Steckbrief');
  await expect(await ausfuehren(page)).toHaveText('FAIL');
  await expect(page.locator('.startcode-hinweis')).toContainText('Das ist noch der Startcode');
  await expect(await ausfuehren(page)).toHaveText('FAIL');
  const versuche = await page.evaluate((s) => JSON.parse(localStorage.getItem(s)!).lektionen.dictionaries.schritte['server-steckbrief']?.versuche ?? 0, SPEICHER);
  expect(versuche).toBe(0);

  // Sobald der Code geändert ist, zählt der Lauf wieder.
  await page.locator('.werkbank .monaco-editor').first().click();
  await page.keyboard.press('ControlOrMeta+End');
  await page.keyboard.type('\nprint("x")');
  await expect(page.locator('.startcode-hinweis')).toHaveCount(0);
  await expect(await ausfuehren(page)).toHaveText('FAIL');
  await expect(page.locator('.startcode-hinweis')).toHaveCount(0);
  await expect
    .poll(() => page.evaluate((s) => JSON.parse(localStorage.getItem(s)!).lektionen.dictionaries.schritte['server-steckbrief']?.versuche ?? 0, SPEICHER))
    .toBe(1);
});

test('Pilot: Fehlversuch im Fehlerprotokoll, Export mit Protokoll und Zeit pro Schritt', async ({ page }) => {
  await mitFortschritt(page, bisQa);
  await oeffneLektion(page);
  await expect(page.locator('.schritt-kopf h1')).toHaveText('Neue Umgebung QA');
  await fuelleLuecke(page, 5, 0, '"wartung"');
  await fuelleLuecke(page, 6, 2, '"INT"');
  await expect(await ausfuehren(page)).toHaveText('FAIL');
  // Aktive Zeit zählt ganze Sekunden: Hier muss wirklich Zeit vergehen, eine Bedingung gibt es dafür nicht.
  await page.waitForTimeout(2500);
  await page.getByRole('button', { name: 'Code zurücksetzen' }).click();
  await fuelleLuecke(page, 5, 0, '"wartung"');
  await fuelleLuecke(page, 6, 2, '"QA"');
  await expect(await ausfuehren(page)).toHaveText('PASS');
  await page.getByRole('button', { name: /^Weiter zu Schritt/ }).click();

  await nav(page, 'Fortschritt').click();
  await page.getByText(/^Fehlerprotokoll ansehen/).click();
  await expect(page.locator('.protokoll-einblick summary')).toHaveText('Fehlerprotokoll ansehen (1 Eintrag)');
  await expect(page.locator('.protokoll-einblick li')).toContainText('Fehlversuch in „Dictionaries – nachschlagen statt zählen“, Schritt „Neue Umgebung QA“');

  // Sicherung: nur der Lernstand (F62).
  const [sicherung] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Sicherung exportieren' }).click()]);
  expect(sicherung.suggestedFilename()).toMatch(/^python-lernpfad-sicherung-\d{4}-\d{2}-\d{2}\.json$/);
  const nurStand = JSON.parse(readFileSync((await sicherung.path())!, 'utf8'));
  expect(nurStand.protokoll).toBeUndefined();
  expect(nurStand.umgebung).toBeUndefined();
  expect(nurStand.lektionen[LEKTION].schritte['neue-umgebung-qa'].erledigt).toBe(true);
  // Für die Auswertung: dazu Protokoll und Umgebung, Dateiname wie bisher.
  const [download] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Für die Auswertung exportieren' }).click()]);
  expect(download.suggestedFilename()).toMatch(/^python-lernpfad-fortschritt-\d{4}-\d{2}-\d{2}\.json$/);
  const daten = JSON.parse(readFileSync((await download.path())!, 'utf8'));
  expect(daten.umgebung.version).toBe(ERWARTETE_VERSION);
  expect(daten.protokoll).toHaveLength(1);
  expect(daten.protokoll[0]).toMatchObject({ art: 'fehlversuch', lektion: LEKTION, schritt: 'neue-umgebung-qa', status: 'nicht_bestanden' });
  expect(daten.protokoll[0].code).toContain('"INT"');
  const schritt = daten.lektionen[LEKTION].schritte['neue-umgebung-qa'];
  expect(schritt.aktivSek).toBeGreaterThanOrEqual(2);
  expect(Date.parse(schritt.erledigtAm)).toBeGreaterThan(Date.parse(schritt.begonnenAm));
});

test('Welche Struktur wann?: falsche Ebene, deutscher Hinweis, dann PASS', async ({ page }) => {
  await mitFortschritt(page, {
    'welche-struktur-wann': {
      version: 1,
      aktiv: 'fehler-finden-falsche-ebene',
      schritte: {
        'welche-struktur-wann': { erledigt: true, versuche: 1 },
        'was-gibt-der-code-aus': { erledigt: true, versuche: 1, vorhersageRichtig: true },
      },
    },
  });
  await oeffneLektion(page, 'Welche Struktur wann?');
  await expect(page.locator('.schritt-kopf h1')).toHaveText('Fehler finden: falsche Ebene');
  // Erster Lauf mit dem Startcode: Der Absturz ist gewollt und erscheint neutral (UX-15).
  await expect(await ausfuehren(page)).toHaveText('ERWARTET');
  await expect(page.locator('.werkbank .protokoll')).toContainText('die falsche Ebene');
  const start = startcode('python/datenstrukturen/welche-struktur-wann.md', 'fehler-finden-falsche-ebene');
  await ersetzeZeile(page, start, 'print("INT-Port:", umgebungen["port"]["INT"])', 'print("INT-Port:", umgebungen["INT"]["port"])');
  await expect(await ausfuehren(page)).toHaveText('PASS');
  await expect(page.locator('.merksatz')).toContainText('von außen nach innen');
});

test('Stufe 3: Fragen beantworten, Übung auf dem eigenen Rechner abhaken, ohne Niveau', async ({ page }) => {
  await oeffneLektion(page, 'Browser Library einrichten');
  await expect(page.locator('.schritt-kopf h1')).toHaveText('Browser, Kontext, Seite');
  // Ohne Schreibaufgabe gibt es kein Niveau.
  await expect(page.getByLabel('Niveau', { exact: true })).toHaveCount(0);
  await page.locator('.knopf-weiter').click();

  // Frage: erst daneben mit Erklärung, dann richtig.
  await expect(page.locator('.schritt-kopf .typ-marke')).toHaveText('Frage');
  await page.locator('.frage-wahl', { hasText: 'nicht in' }).click();
  await expect(page.locator('.protokoll-titel')).toHaveText('Nicht ganz. Wähle eine andere Antwort.');
  await expect(page.locator('.erklaerung')).toContainText('No keyword with name');
  // Nach einer falschen Wahl noch kein „Weiter“: Die richtige Antwort soll man gesehen haben (F40).
  await expect(page.locator('.werkbank .knopf-weiter')).toHaveCount(0);
  await page.locator('.frage-wahl', { hasText: 'rfbrowser init' }).click();
  await expect(page.locator('.protokoll-titel')).toHaveText('Richtig');
  await expect(page.locator('.frage-wahl-richtig .frage-marke')).toHaveText('✓');
  await expect(page.locator('.frage-wahl-daneben')).toHaveCount(1);
  await page.locator('.knopf-weiter').click();

  // Die nächste Frage gleich richtig.
  await page.locator('.frage-wahl', { hasText: 'eigene Sitzung' }).click();
  await page.locator('.knopf-weiter').click();

  // Übung auf dem eigenen Rechner: abhaken erst, wenn alles im Selbstcheck erledigt ist. Letzter Schritt: kein „Später erledigen“.
  await expect(page.locator('.schritt-kopf .typ-marke')).toHaveText('Auf deinem Rechner');
  await expect(page.getByRole('button', { name: 'Später erledigen' })).toHaveCount(0);
  const abhaken = page.getByRole('button', { name: /Abhaken/ });
  await expect(abhaken).toHaveText('Abhaken (noch 4 offen)');
  await expect(abhaken).toBeDisabled();
  await page.getByText('Klappt etwas nicht?').click();
  await expect(page.locator('.lokal-hilfe .tipp').first()).toBeVisible();
  // Anleitung in einer Spalte, Selbstcheck darunter; Befehle zum Kopieren (F98).
  const [anleitung, check] = [(await page.locator('.aufgabe-lokal .lesen').boundingBox())!, (await page.locator('.werkbank-lokal').boundingBox())!];
  expect(check.y).toBeGreaterThan(anleitung.y + anleitung.height - 1);
  await expect(page.locator('.aufgabe-lokal .lesen .kopieren-knopf').first()).toBeVisible();
  for (const haken of await page.locator('.selbstcheck input[type=checkbox]').all()) await haken.check();
  await expect(abhaken).toHaveText('Abhaken');
  await abhaken.click();
  await expect(page.locator('.merksatz')).toBeVisible();
  await page.locator('.knopf-weiter').click();

  // Abschluss: ohne Niveau-Vorschlag.
  await expect(page.getByRole('heading', { name: 'Lektion geschafft' })).toBeVisible();
  await expect(page.locator('.abschluss')).toContainText('Antwort daneben');
  await expect(page.locator('.abschluss')).toContainText('Antwort richtig');
  await expect(page.locator('.abschluss')).toContainText('abgehakt');
});

/** Alle Lektionen eines Blocks aus den Dateien, in der Reihenfolge des Lehrplans. */
function blockAlle(blockId: string) {
  const b = BLOECKE.find((x) => x.id === blockId)!;
  return b.lektionen.map((l) => {
    const pfad = `${b.fach}/${b.id}/${l.id}.md`;
    return parseLektion(readFileSync(join(process.cwd(), 'lessons', pfad), 'utf8'), pfad);
  });
}

/** Lektionen eines Blocks ohne Mini-Projekt. */
function blockLektionen(blockId: string) {
  return blockAlle(blockId).filter((l) => !l.projekt);
}
/** Teil 1 der Einstufung: die Aufgaben der ersten zwei Python-Blöcke. */
/** Etappe 4 läuft auf dem eigenen Rechner und kennt keine Einstufung: Wer in Etappe 5 weitermacht, hat sie abgehakt. */
const ETAPPE_4_FERTIG = Object.fromEntries(
  BLOECKE.filter((b) => b.etappe === 4).flatMap((b) => b.lektionen.map((l) => [l.id, { schritte: {}, version: 1, abgeschlossenAm: '2026-12-01T10:00:00Z' }])),
);
const TEIL_1 = ['wie-python-tickt', 'datenstrukturen'].flatMap((b) => blockLektionen(b));
const TEIL_1_AUFGABEN = TEIL_1.flatMap((l) => l.einstufung).length;

/** Python- und Robot-Blöcke in Lernreihenfolge. */
const PYTHON = BLOECKE.filter((b) => b.fach === 'python').map((b) => b.id);
const ROBOT = BLOECKE.filter((b) => b.fach === 'robot').map((b) => b.id);

/** Einstufung „kann ich sicher“ für alle Konzepte dieser Blöcke. */
function sicherIn(...bloecke: string[]) {
  const konzepte = bloecke.flatMap((b) => blockLektionen(b).flatMap((l) => l.fuehrtEin));
  return { einstufung: Object.fromEntries(konzepte.map((k) => [k, 'sicher'])), eingestuftAm: '2026-12-01T00:00:00Z', startweg: 'einstufung' };
}

const schrittErledigt = { erledigt: true, versuche: 1 };
const bisErsterTestImBrowser = {
  'der-erste-test': {
    version: 2,
    aktiv: 'erster-test-im-browser',
    schritte: {
      'aufbau-einer-robot-datei': schrittErledigt,
      'werte-speichern-und-vergleichen': schrittErledigt,
      'was-zeigt-die-konsole': { ...schrittErledigt, vorhersageRichtig: true },
      'ein-leerzeichen-zu-wenig': schrittErledigt,
      'was-laeuft-noch': schrittErledigt,
      'erwarteten-wert-ergaenzen': schrittErledigt,
      'fehler-finden-ein-leerzeichen': schrittErledigt,
    },
  },
};

test('Dein erster Web-Test: von Hand anmelden, dann macht es der Test; am Ende darf er rot bleiben', async ({ page }) => {
  test.setTimeout(120_000);
  await page.goto('./#/lektion/dein-erster-web-test');
  await page.getByRole('button', { name: /^Weiter zu Schritt 2/ }).click();
  // Die Übungsseite lässt sich bedienen: Der Gruß erscheint nur mit den richtigen Daten.
  const seite = page.locator('.seiten');
  await seite.locator('#benutzer').fill('anna');
  await seite.locator('#passwort').fill('geheim');
  await seite.locator('#anmelden').click();
  await expect(seite.locator('#gruss')).toHaveText('Hallo anna');
  await page.locator('.frage-wahl', { hasText: 'Hallo anna' }).click();
  await page.getByRole('button', { name: /^Weiter zu Schritt 3|Nächster Schritt|^Weiter/ }).first().click();
  await expect(page.locator('.schritt-kopf h1')).toHaveText('Jetzt macht es der Test');
});

test('Fehlerbeschreibung schreiben: Felder, Beispiel erst danach, Selbstcheck, Text bleibt erhalten', async ({ page }) => {
  const lektion = blockAlle('erste-tests').find((l) => l.id === 'fehler-beschreiben')!;
  const bis = lektion.schritte.findIndex((s) => s.typ === 'bericht');
  await mitFortschritt(page, {
    [lektion.id]: {
      version: lektion.version,
      aktiv: lektion.schritte[bis].slug,
      schritte: Object.fromEntries(lektion.schritte.slice(0, bis).map((s) => [s.slug, { erledigt: true, versuche: 1, vorhersageRichtig: true }])),
    },
  });
  await page.goto(`./#/lektion/${lektion.id}`);
  const felder = page.locator('.bericht-feld textarea');
  await expect(felder).toHaveCount(5);
  await expect(page.getByRole('button', { name: 'Mit dem Beispiel vergleichen (noch 5 Felder leer)' })).toBeDisabled();
  await expect(page.locator('.bericht-beispiel')).toHaveCount(0);
  for (let i = 0; i < 5; i++) await felder.nth(i).fill(`Text ${i + 1}`);
  // Der Entwurf übersteht das Neuladen.
  await page.reload();
  await expect(felder.nth(4)).toHaveValue('Text 5');
  await page.getByRole('button', { name: 'Mit dem Beispiel vergleichen' }).click();
  await expect(page.locator('.bericht-beispiel')).toHaveCount(5);
  await expect(page.getByRole('button', { name: /^Fertig \(noch \d offen\)$/ })).toBeDisabled();
  for (const haken of await page.locator('.selbstcheck input').all()) await haken.check();
  await page.getByRole('button', { name: 'Fertig' }).click();
  await expect(page.locator('.merksatz')).toContainText('spart eine Rückfrage');
});

test('Stufe 2 im Browser: Robot Framework kommt vom eigenen Server und läuft, auch auf dem iPhone', { tag: ['@live', '@iphone'] }, async ({ page }) => {
  test.setTimeout(120_000);
  await mitFortschritt(page, bisErsterTestImBrowser, { niveau: 'basis' });
  await oeffneLektion(page, 'Aufbau eines Tests');
  await expect(page.locator('.werkbank .py-status')).toHaveText('Robot Framework bereit');
  // Startcode auf Basis unverändert: Der Test enthält nur einen Kommentar, Robot meldet ihn rot.
  await expect(await ausfuehren(page)).toHaveText('NOCH NICHT');
  await expect(page.locator('.werkbank .protokoll')).toContainText('1 test, 0 passed, 1 failed');
});

test('Stufe 2 im Browser: echtes Robot Framework, Prüfung über das Ergebnis, ein Leerzeichen zu wenig wird erklärt', async ({ page }) => {
  await mitFortschritt(page, bisErsterTestImBrowser);
  const geoeffnet = Date.now();
  await oeffneLektion(page, 'Aufbau eines Tests');
  // Der Status über dem Code nennt Robot Framework und ist erst grün, wenn es geladen ist.
  await expect(page.locator('.werkbank .py-status')).toHaveText('Robot Framework bereit');
  console.log(`Lektion öffnen bis Robot Framework bereit, mit Python-Start: ${Date.now() - geoeffnet} ms`);
  await expect(page.locator('.schritt-kopf h1')).toHaveText('Dein erster Test im Browser');
  await expect(page.locator('.werkbank-kopf')).toContainText('tests.robot');

  // Ein Leerzeichen zu wenig: Robot sucht ein Keyword mit dem ganzen Text, die Prüfung nennt die Ursache.
  await fuegeCodeEin(page, '*** Test Cases ***\nUmgebung stimmt\n    ${umgebung}=    Set Variable    INT\n    Should Be Equal ${umgebung} INT\n');
  const start = Date.now();
  await expect(await ausfuehren(page)).toHaveText('NOCH NICHT');
  console.log(`Erster Robot-Lauf: ${Date.now() - start} ms`);
  await expect(page.locator('.werkbank .protokoll')).toContainText('mindestens zwei Leerzeichen');
  await expect(page.locator('.werkbank .protokoll')).toContainText('1 test, 0 passed, 1 failed');

  await fuegeCodeEin(page, '*** Test Cases ***\nUmgebung stimmt\n    ${umgebung}=    Set Variable    INT\n    Should Be Equal    ${umgebung}    INT\n');
  const zweiter = Date.now();
  await expect(await ausfuehren(page)).toHaveText('GELÖST');
  console.log(`Zweiter Robot-Lauf: ${Date.now() - zweiter} ms`);
  await expect(page.locator('.werkbank .protokoll')).toContainText('1 test, 1 passed, 0 failed');
  await expect(page.locator('.merksatz')).toContainText('mindestens zwei Leerzeichen');
});

test('Stufe 2: Robot-Lauf endlos, nach 20 Sekunden abgebrochen; Entwurf bleibt, Robot Framework lädt neu (F63)', async ({ page }) => {
  test.setTimeout(150_000);
  await mitFortschritt(page, bisErsterTestImBrowser);
  await oeffneLektion(page, 'Aufbau eines Tests');
  await expect(page.locator('.werkbank .py-status')).toHaveText('Robot Framework bereit', { timeout: 60_000 });
  await fuegeCodeEin(page, '*** Test Cases ***\nUmgebung stimmt\n    WHILE    True    limit=NONE\n        No Operation\n    END\n');
  await page.getByRole('button', { name: /^Prüfen|^Ausführen/ }).click();
  await expect(page.locator('.werkbank .protokoll .chip').first()).toHaveText('TIMEOUT', { timeout: 40_000 });
  await expect(page.locator('.werkbank .protokoll')).toContainText('Abgebrochen nach 20 Sekunden');
  // Der Entwurf steht noch im Editor, Robot Framework ist im neuen Worker wieder geladen.
  await expect(page.locator('.werkbank .monaco-editor .view-lines')).toContainText('WHILE');
  await expect(page.locator('.werkbank .py-status')).toHaveText('Robot Framework bereit', { timeout: 60_000 });
  await fuegeCodeEin(page, '*** Test Cases ***\nUmgebung stimmt\n    ${umgebung}=    Set Variable    INT\n    Should Be Equal    ${umgebung}    INT\n');
  await expect(await ausfuehren(page)).toHaveText('GELÖST');
});

test('Stufe 2: Robot Framework lädt langsam, „Ausführen“ wartet sichtbar und der Lauf zählt erst danach', async ({ page }) => {
  test.setTimeout(150_000);
  // Robot Framework kommt erst nach 25 Sekunden: länger als die 20 Sekunden Laufzeitgrenze.
  let freigeben!: () => void;
  const frei = new Promise<void>((r) => (freigeben = r));
  await page.route('**/robot/robotframework-*.whl', async (route) => {
    await frei;
    await route.continue();
  });
  await mitFortschritt(page, bisErsterTestImBrowser);
  await page.goto('./#/lektion/der-erste-test');
  const knopf = page.locator('.werkbank .knopf-ausfuehren');
  await expect(knopf).toHaveText(/Robot Framework lädt/, { timeout: 60_000 });
  await expect(knopf).toBeDisabled();
  setTimeout(() => freigeben(), 25_000);
  await expect(page.locator('.werkbank .py-status')).toHaveText('Robot Framework bereit', { timeout: 90_000 });
  await fuegeCodeEin(page, '*** Test Cases ***\nUmgebung stimmt\n    ${umgebung}=    Set Variable    INT\n    Should Be Equal    ${umgebung}    INT\n');
  await expect(await ausfuehren(page)).toHaveText('GELÖST');
});

test('Stufe 2: Robot Framework lädt nicht, der Hinweis erklärt es und „Erneut laden“ hilft (F64)', async ({ page }) => {
  test.setTimeout(120_000);
  const sperre = (route: Route) => route.fulfill({ status: 503, body: '' });
  await page.route('**/robot/robotframework-*.whl', sperre);
  await mitFortschritt(page, bisErsterTestImBrowser);
  // Per Link öffnen: Der übliche Helfer wartet auf „bereit“.
  await page.goto('./#/lektion/der-erste-test');
  const hinweis = page.getByRole('alert').filter({ hasText: 'Robot Framework konnte nicht geladen werden' });
  await expect(hinweis).toBeVisible({ timeout: 60_000 });
  await expect(hinweis).toContainText('HTTP 503');
  await expect(page.locator('.werkbank .py-status')).toHaveText('Robot Framework nicht verfügbar');
  await page.unroute('**/robot/robotframework-*.whl', sperre);
  await hinweis.getByRole('button', { name: 'Erneut laden' }).click();
  await expect(page.locator('.werkbank .py-status')).toHaveText('Robot Framework bereit', { timeout: 60_000 });
  await expect(hinweis).toHaveCount(0);
});

test('Editor: Tab rückt ein, Esc führt zum nächsten Bedienelement (F65)', async ({ page }) => {
  await mitFortschritt(page, bisQa);
  await oeffneLektion(page);
  const editor = page.locator('.werkbank .monaco-editor').first();
  await editor.click();
  await page.keyboard.press('End');
  await page.keyboard.press('Tab');
  // Tab blieb im Editor: Der Fokus steht weiter in der Eingabe.
  expect(await page.evaluate(() => !!document.activeElement?.closest('.monaco-editor'))).toBe(true);
  await page.keyboard.press('Escape');
  const fokus = await page.evaluate(() => ({ imEditor: !!document.activeElement?.closest('.monaco-editor'), text: document.activeElement?.textContent ?? '' }));
  expect(fokus.imEditor).toBe(false);
  expect(fokus.text).toMatch(/Ausführen|Prüfen|Zurücksetzen|Code/);
});

test('Stufe 2: Befehl unter dem Editor wählt Tests aus, das Log zeigt jeden Schritt', async ({ page }) => {
  await mitFortschritt(page, {
    'tests-starten': {
      version: 2,
      aktiv: 'nur-einen-test-starten',
      schritte: { 'der-befehl-robot': schrittErledigt, 'welche-tests-laufen': schrittErledigt, 'was-meldet-die-zusammenfassung': schrittErledigt },
    },
  });
  await oeffneLektion(page, 'Tests starten');
  await expect(page.locator('.schritt-kopf h1')).toHaveText('Nur einen Test starten');
  await expect(page.locator('.werkbank .py-status')).toHaveText('Robot Framework bereit');
  const befehl = page.getByRole('textbox', { name: 'Befehl, mit dem der Test startet' });
  await expect(befehl).toHaveValue('robot tests.robot');
  await expect(await ausfuehren(page)).toHaveText('NOCH NICHT');
  await expect(page.locator('.werkbank .protokoll')).toContainText('3 tests, 2 passed, 1 failed');
  // F121: Die Konsole bricht nicht um, und bei einem roten Test ist das Log offen.
  await expect(page.locator('.werkbank pre.robot-konsole')).toHaveCSS('white-space', 'pre');
  await expect(page.locator('.werkbank .robot-log')).toHaveAttribute('open', '');
  // F120: Code im Text behält mehrere Leerzeichen.
  await expect(page.locator('.prosa code').first()).toHaveCSS('white-space', 'pre-wrap');
  // Nur den Befehl ändern, Enter startet den Lauf.
  await befehl.fill('robot --test Abmelden tests.robot');
  await befehl.press('Enter');
  await expect(page.locator('.werkbank .protokoll .chip').first()).toHaveText('GELÖST', { timeout: 20_000 });
  await expect(page.locator('.werkbank .protokoll')).toContainText('1 test, 1 passed, 0 failed');
  // Alles grün: Das Log ist zu und lässt sich aufklappen.
  await expect(page.locator('.werkbank .robot-log')).not.toHaveAttribute('open', '');
  await page.getByText('Log: jeder Schritt mit Argumenten und Meldungen').click();
  await expect(page.locator('.robot-log-test')).toHaveCount(1);
  await expect(page.locator('.robot-log-test')).toContainText('Abmelden');
  await expect(page.locator('.robot-log-schritt').first()).toContainText('Log To Console');
});

test('Stufe 2: Selektor finden – Treffer leuchten auf, mehrdeutig und unpassend werden erklärt', async ({ page }) => {
  await mitFortschritt(page, {
    'elemente-untersuchen': {
      version: 2,
      aktiv: 'das-passwortfeld',
      schritte: { 'die-seite-von-innen': schrittErledigt, 'wie-viele-treffer': schrittErledigt, 'welches-merkmal-taugt': schrittErledigt },
    },
  });
  await oeffneLektion(page, 'DevTools – Elemente einer Seite untersuchen');
  await expect(page.locator('.schritt-kopf h1')).toHaveText('Das Passwortfeld');
  await expect(page.locator('.schritt-kopf .typ-marke')).toHaveText('Selektor finden');
  const zeile = page.getByRole('textbox', { name: 'Selektor' });
  const seite = page.locator('.uebungsseite-inhalt');
  // Das gesuchte Element ist markiert, die Markierung steht nicht im HTML.
  await expect(seite.locator('.selektor-ziel')).toHaveCount(1);
  await expect(page.locator('.uebungsseite-quelle')).not.toContainText('data-ziel');
  await zeile.fill('css=input');
  await zeile.press('Enter');
  await expect(page.locator('.protokoll-titel')).toHaveText('Der Selektor findet 2 Elemente, gesucht ist nur das markierte Element.');
  await expect(seite.locator('.selektor-treffer')).toHaveCount(2);
  await zeile.fill('css=button[');
  await page.getByRole('button', { name: 'Prüfen' }).click();
  await expect(page.locator('.protokoll-titel')).toContainText('kein gültiger CSS-Selektor');
  await zeile.fill('id=passwort');
  await zeile.press('Enter');
  await expect(page.locator('.protokoll .chip').first()).toHaveText('PASS');
  await expect(page.locator('.protokoll-titel')).toHaveText('Genau das gesuchte Element.');
  await expect(seite.locator('.selektor-ziel.selektor-treffer')).toHaveCount(1);
  await expect(page.locator('.merksatz')).toBeVisible();
  await page.screenshot({ path: 'test-results/selektor-schritt.png', fullPage: true });
  await page.locator('.knopf-weiter').click();
  await expect(page.locator('.schritt-kopf h1')).toHaveText('Der zweite Knopf');
});

test('Stufe 2: Web-Test mit dem Übungsbrowser, die Übungsseite liegt als HTML daneben', async ({ page }) => {
  await mitFortschritt(page, {
    'tests-mit-der-browser-library-lesen': {
      version: 1,
      aktiv: 'fehler-finden-zu-genau',
      schritte: {
        'ein-web-test': schrittErledigt,
        'was-zeigt-die-konsole': { erledigt: true, versuche: 1, vorhersageRichtig: true },
        'was-bedeutet-die-meldung': schrittErledigt,
        'das-fehlende-keyword': schrittErledigt,
      },
    },
  }, { niveau: 'basis' });
  await oeffneLektion(page, 'Tests mit der Browser Library lesen');
  await expect(page.locator('.schritt-kopf h1')).toHaveText('Fehler finden: zu genau verglichen');
  // Die Übungsseite steht gerendert in der Lesespalte, ihr HTML darunter.
  await expect(page.locator('.lesen .seiten-vorschau figcaption')).toContainText('warenkorb.html');
  await expect(page.locator('.lesen .seiten-vorschau figcaption')).toContainText('Titel: Shop - Warenkorb');
  await expect(page.locator('.lesen .seiten-vorschau .uebungsseite-quelle')).toContainText('id="summe"');
  // Spickzettel der Lektion: aus Schritt 1, auch hier über den Knopf erreichbar.
  await page.getByRole('button', { name: 'Spickzettel' }).click();
  await expect(page.getByRole('dialog', { name: 'Spickzettel' })).toContainText('Get Element Count');
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog', { name: 'Spickzettel' })).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Spickzettel' })).toBeFocused();
  await expect(await ausfuehren(page)).toHaveText('NOCH NICHT');
  await expect(page.locator('.werkbank .protokoll')).toContainText('Gelesen wurde „55 EUR“, erwartet war „55“');
  const start = startcode('robot/web-grundlagen/tests-mit-der-browser-library-lesen.md', 'fehler-finden-zu-genau');
  await ersetzeZeile(page, start, '    Get Text    id=summe    ==    55', '    Get Text    id=summe    ==    55 EUR');
  await expect(await ausfuehren(page)).toHaveText('GELÖST');
});

test('Block-Check im Lernpfad: nach zwei unbekannten Themen aufhören, der Block ist der Start', async ({ page }) => {
  await mitFortschritt(page, {}, sicherIn('wie-python-tickt', 'dein-erster-robot-test', 'datenstrukturen', 'erste-tests', 'web-grundlagen', 'variablen-und-daten'));
  await page.goto('./');
  // Etappe 1 ist überspringbar, dazu die ersten zwei Blöcke von Etappe 2: Jetzt ist „if, for und Funktionen“ an der Reihe und bietet den Block-Check an.
  const block3 = page.locator('details.weg-stufe').nth(1).locator('.block-karte', { hasText: 'if, for und Funktionen' });
  const block = blockLektionen('if-for-und-funktionen');
  const anzahl = block.flatMap((l) => l.einstufung).length;
  const bisDrittesThema = block.slice(0, 2).flatMap((l) => l.einstufung).length;
  await expect(block3.locator('.block-check')).toContainText(`Block-Check: ${anzahl} Aufgaben`);
  await expect(page.locator('.block-check')).toHaveCount(1);
  await block3.getByRole('button', { name: 'Block-Check machen' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Block-Check: „if, for und Funktionen“' })).toBeFocused();
  await page.getByRole('button', { name: 'Block-Check starten' }).click();
  await expect(page.getByText('Python bereit')).toBeVisible({ timeout: 60_000 });
  for (let nr = 1; nr <= bisDrittesThema; nr++) {
    await expect(page.getByText(`Aufgabe ${nr} von ${anzahl}`)).toBeVisible();
    await page.getByRole('button', { name: 'Weiß ich nicht' }).click();
  }
  await expect(page.getByRole('heading', { name: '„if, for und Funktionen“ ist neu für dich' })).toBeVisible();
  await expect(page.locator('.abschluss-lead')).toContainText(`Die übrigen ${anzahl - bisDrittesThema} Aufgaben kannst du dir sparen.`);
  await page.getByRole('button', { name: 'Übernehmen und starten' }).click();
  await expect(page.locator('.schritt-kopf h1')).toBeVisible();
  await expect(page.locator('.seite-lektion, .lektion-kopf, aside').first()).toContainText('Entscheidungen mit if');
  // Gespeichert: dieser Block als neu, die Blöcke davor unverändert sicher.
  const gespeichert = await page.evaluate((k) => JSON.parse(localStorage.getItem(k)!).einstufung, SPEICHER);
  expect(gespeichert[blockLektionen('if-for-und-funktionen')[0].fuehrtEin[0]]).toBe('einstieg');
  expect(gespeichert[blockLektionen('datenstrukturen')[0].fuehrtEin[0]]).toBe('sicher');
  await nav(page, 'Lernpfad').click();
  await expect(page.locator('.block-check')).toHaveCount(0);
});

test('Block-Check: „Klassen“ sitzt, dann direkt weiter mit „Debugging und Pakete“', async ({ page }) => {
  test.setTimeout(240_000);
  // Alles bis „Fehler und Dateien“ sitzt laut Einstufung: In Etappe 5 ist „Klassen“ an der Reihe.
  await mitFortschritt(page, ETAPPE_4_FERTIG, sicherIn(...PYTHON.slice(0, PYTHON.indexOf('klassen')), ...ROBOT.filter((b) => b !== 'eigene-python-libraries')));
  await page.goto('./');
  const block6 = page.locator('details.weg-stufe').nth(4).locator('.block-karte', { hasText: 'Klassen' });
  await block6.getByRole('button', { name: 'Block-Check machen' }).click();
  await page.getByRole('button', { name: 'Block-Check starten' }).click();
  await expect(page.getByText('Python bereit')).toBeVisible({ timeout: 60_000 });
  // Vorhersagen offen lassen, Code-Aufgaben lösen: Jede Lektion ist damit teilweise bekannt, der Block sitzt.
  const aufgaben = blockLektionen('klassen').flatMap((l) => l.einstufung);
  for (const [i, aufgabe] of aufgaben.entries()) {
    await expect(page.getByText(`Aufgabe ${i + 1} von ${aufgaben.length}`)).toBeVisible();
    if (aufgabe.typ === 'vorhersage') {
      await page.getByRole('button', { name: 'Weiß ich nicht' }).click();
      continue;
    }
    await fuegeCodeEin(page, aufgabe.loesung!);
    await page.getByRole('button', { name: /^Prüfen/ }).click();
    await expect(page.locator('.werkbank .protokoll .chip').first()).toHaveText('PASS');
    await page.getByRole('button', { name: i + 1 < aufgaben.length ? 'Nächste Aufgabe' : 'Zum Ergebnis' }).click();
  }
  await expect(page.getByRole('heading', { name: 'Ergebnis für „Klassen“' })).toBeVisible();
  await expect(page.locator('.abschluss-lead')).toContainText('Hier lohnt sich der Block für dich.');
  await expect(page.locator('.einstufung-zeile')).toHaveCount(3);
  // Kein allgemeines Niveau im Block-Check: Es gilt für alles, was noch nicht geprüft ist.
  await expect(page.locator('.einstufung-allgemein')).toHaveCount(0);
  const weiter = page.locator('.einstufung-weiter');
  await expect(weiter).toContainText('„Klassen“ sitzt. Mit „Debugging und Pakete“ wird dein Weg genauer: 6 Aufgaben');
  await weiter.getByRole('button', { name: 'Übernehmen und weiterprüfen' }).click();
  // Ohne Startseite direkt in die erste Aufgabe von Block 7; Block 6 ist schon gespeichert.
  await expect(page.getByText('Aufgabe 1 von 6')).toBeVisible();
  await expect(page.locator('.schritt-ort .typ-marke')).toHaveText(`Thema: ${blockLektionen('bruecke-zu-robot-framework')[0].titel}`);
  const gespeichert = await page.evaluate((k) => JSON.parse(localStorage.getItem(k)!).einstufung, SPEICHER);
  expect(gespeichert[blockLektionen('klassen')[0].fuehrtEin[0]]).toBe('basis');
});

test('Block-Check „Tests starten und Fehler finden“: in Etappe 1 nach Python angeboten, „neu für dich“ startet dort, nicht bei Python', async ({ page }) => {
  await mitFortschritt(page, {}, sicherIn(...PYTHON, 'dein-erster-robot-test'));
  await page.goto('./');
  const block1 = page.locator('details.weg-stufe').nth(0).locator('.block-karte', { hasText: 'Tests starten und Fehler finden' });
  const anzahl = blockLektionen('erste-tests').flatMap((l) => l.einstufung).length;
  await expect(block1.locator('.block-check')).toContainText(`Block-Check: ${anzahl} Aufgaben`);
  await expect(page.locator('.block-check')).toHaveCount(1);
  await block1.getByRole('button', { name: 'Block-Check machen' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Block-Check: „Tests starten und Fehler finden“' })).toBeFocused();
  await page.getByRole('button', { name: 'Block-Check starten' }).click();
  await expect(page.getByText('Robot Framework bereit')).toBeVisible({ timeout: 60_000 });
  // Zwei Themen ohne Treffer: Angebot aufzuhören.
  const aufgaben = blockLektionen('erste-tests').flatMap((l) => l.einstufung.map(() => l.id));
  const bisDrittesThema = aufgaben.findIndex((id) => id === blockLektionen('erste-tests')[2].id);
  for (let nr = 1; nr <= bisDrittesThema; nr++) {
    await expect(page.getByText(`Aufgabe ${nr} von ${anzahl}`)).toBeVisible();
    await page.getByRole('button', { name: 'Weiß ich nicht' }).click();
  }
  await expect(page.getByRole('heading', { name: '„Tests starten und Fehler finden“ ist neu für dich' })).toBeVisible();
  await page.getByRole('button', { name: 'Übernehmen und starten' }).click();
  await expect(page.locator('aside').first()).toContainText('Etappe 1 · Block „Tests starten und Fehler finden“');
  await expect(page.locator('aside').first()).toContainText('Keywords aus Libraries');
  const gespeichert = await page.evaluate((k) => JSON.parse(localStorage.getItem(k)!).einstufung, SPEICHER);
  expect(gespeichert[blockLektionen('erste-tests')[0].fuehrtEin[0]]).toBe('einstieg');
  expect(gespeichert[blockLektionen('bruecke-zu-robot-framework')[0].fuehrtEin[0]]).toBe('sicher');
});

test('Block-Check „Eigene Python-Libraries“: mit .py-Datei und Beilagen lösen; danach gibt es keinen Block-Check mehr', async ({ page }) => {
  test.setTimeout(300_000);
  await mitFortschritt(page, ETAPPE_4_FERTIG, sicherIn(...PYTHON, ...ROBOT.filter((b) => b !== 'eigene-python-libraries')));
  await page.goto('./');
  const block5 = page.locator('details.weg-stufe').nth(4).locator('.block-karte', { hasText: 'Eigene Python-Libraries' });
  await block5.getByRole('button', { name: 'Block-Check machen' }).click();
  await page.getByRole('button', { name: 'Block-Check starten' }).click();
  await expect(page.getByText('Robot Framework bereit')).toBeVisible({ timeout: 60_000 });
  const aufgaben = blockLektionen('eigene-python-libraries').flatMap((l) => l.einstufung);
  for (const [i, aufgabe] of aufgaben.entries()) {
    await expect(page.getByText(`Aufgabe ${i + 1} von ${aufgaben.length}`)).toBeVisible();
    if (aufgabe.typ === 'vorhersage') {
      await page.getByRole('button', { name: 'Weiß ich nicht' }).click();
      continue;
    }
    // Der Editor zeigt die Datei der Aufgabe, die übrigen liegen daneben.
    await expect(page.locator('.werkbank-kopf .datei, .werkbank .datei').first()).toHaveText(aufgabe.datei);
    if (aufgabe.beilagen.length) await expect(page.locator('.beilage summary').first()).toContainText(aufgabe.beilagen[0].name);
    await fuegeCodeEin(page, aufgabe.loesung!);
    await page.getByRole('button', { name: /^Prüfen/ }).click();
    await expect(page.locator('.werkbank .protokoll .chip').first()).toHaveText('GELÖST', { timeout: 30_000 });
    await page.getByRole('button', { name: i + 1 < aufgaben.length ? 'Nächste Aufgabe' : 'Zum Ergebnis' }).click();
  }
  await expect(page.getByRole('heading', { name: 'Ergebnis für „Eigene Python-Libraries“' })).toBeVisible();
  await expect(page.locator('.einstufung-allgemein')).toHaveCount(0);
  // Danach folgt nur noch „Libraries testen“ auf dem eigenen Rechner, ohne Block-Check: kein Angebot weiterzuprüfen.
  await expect(page.locator('.einstufung-weiter')).toHaveCount(0);
  await page.getByRole('button', { name: 'Übernehmen, zum Lernpfad' }).click();
  const gespeichert = await page.evaluate((k) => JSON.parse(localStorage.getItem(k)!).einstufung, SPEICHER);
  expect(gespeichert[blockLektionen('eigene-python-libraries')[0].fuehrtEin[0]]).not.toBeUndefined();
});

test('Block geschafft: Die Karte ersetzt den Abschluss der letzten Lektion im Block (F119)', async ({ page }) => {
  const fertig = { schritte: {}, version: 2, abgeschlossenAm: '2026-12-20T10:00:00Z' };
  const amAbschluss = (block: string) => {
    const lektion = blockAlle(block).at(-1)!;
    return { ...fertig, aktiv: '__abschluss', schritte: Object.fromEntries(lektion.schritte.map((x) => [x.slug, { erledigt: true, versuche: 1, vorhersageRichtig: true }])) };
  };
  // „Tests starten und Fehler finden“ ganz geschafft, „Datenstrukturen“ noch nicht: Block geschafft, Etappe 1 läuft noch.
  const erste = blockAlle('erste-tests').map((l) => l.id);
  await mitFortschritt(page, { ...Object.fromEntries(erste.map((id) => [id, fertig])), [erste.at(-1)!]: amAbschluss('erste-tests') }, { startweg: 'lektion-1', gesichertAm: '2026-12-26T00:00:00Z' });
  await page.goto(`./#/lektion/${erste.at(-1)}`);
  await expect(page.getByRole('heading', { level: 1, name: 'Block geschafft' })).toBeFocused();
  await expect(page.locator('.abschluss-ort')).toHaveText(`Etappe 1: ${erste.length} von ${anzahlIn(1)} Lektionen`);
  await expect(page.locator('.lernziele-erreicht li').first()).toHaveText('Im Log den Schritt finden, an dem ein Test gebrochen ist');
  // Nächster Block: ein Satz, warum er jetzt dran ist. Die Frage zum Erklären gibt es nur nach Python-Blöcken.
  await expect(page.locator('.abschluss-naechste-etappe')).toContainText(BLOECKE[0].warum);
  await expect(page.locator('.abschluss-frage')).toHaveCount(0);
  // Die Schritt-Liste des normalen Abschlusses entfällt; der Hauptknopf führt weiter.
  await expect(page.locator('.abschluss-liste')).toHaveCount(0);
  await expect(page.locator('.abschluss-knoepfe .knopf-weiter')).toHaveText(/^(Weiter mit „.+“|Nächste Lektion: .+)$/);
});

test('Etappe 1 geschafft: am Etappen-Abschluss, Weiche bereit, mit Angebot von Etappe 2 und Sichern (F119, F46)', async ({ page }) => {
  const etappe1 = BLOECKE.filter((b) => b.etappe === 1).flatMap((b) => b.lektionen.map((l) => l.id));
  const letzte = etappe1.at(-1)!;
  expect(letzte).toBe('abschluss-etappe-1');
  const fertig = { schritte: {}, version: 2, abgeschlossenAm: '2026-12-20T10:00:00Z' };
  const projekt = blockAlle(BLOECKE.filter((b) => b.etappe === 1).at(-1)!.id).at(-1)!;
  const abschluss = { ...fertig, aktiv: '__abschluss', schritte: Object.fromEntries(projekt.schritte.map((x) => [x.slug, { erledigt: true, versuche: 1, vorhersageRichtig: true }])) };
  await mitFortschritt(page, { ...Object.fromEntries(etappe1.map((id) => [id, fertig])), [letzte]: abschluss }, { startweg: 'lektion-1', gesichertAm: '2026-12-26T00:00:00Z' });
  await page.goto(`./#/lektion/${letzte}`);
  await expect(page.getByRole('heading', { level: 1, name: 'Etappe 1 geschafft' })).toBeFocused();
  await expect(page.locator('.abschluss-lead')).toHaveText(LEHRPLAN.etappen[0].ziel);
  await expect(page.locator('.abschluss-naechste-etappe')).toContainText(`Weiter mit Etappe 2, ${LEHRPLAN.etappen[1].titel}`);
  await expect(page.getByRole('heading', { level: 2, name: 'Bereit für Etappe 2' })).toBeVisible();
  await expect(page.locator('.weiche-bloecke li')).toHaveText(BLOECKE.filter((b) => b.etappe === 1).map((b) => new RegExp(`^${b.titel}\\s*(\\d) von \\1 gelöst$`)));
  // Eine erreichte Etappe ist ein guter Moment zum Sichern, auch wenn die Sicherung noch nicht fällig wäre.
  await expect(page.getByRole('button', { name: 'Sicherung exportieren' })).toBeVisible();
  await expect(page.locator('.abschluss-knoepfe .knopf-weiter')).toHaveText('Weiter mit „Web-Grundlagen“');
  await nav(page, 'Lernpfad').click();
  await expect(page.locator('details.weg-stufe').nth(0).locator('.weg-stufe-stand')).toHaveText('✓ geschafft');
});

test('Eigener Web-Test am Ende der Pflicht: ohne Lücken, Zeile für Zeile, ein Test ohne echte Prüfung besteht nicht', async ({ page }) => {
  test.setTimeout(180_000);
  const lektion = blockAlle('warten-und-abschluss').at(-1)!;
  const slug = 'dein-test-gutschein';
  const vorher = lektion.schritte.slice(0, lektion.schritte.findIndex((s) => s.slug === slug));
  await mitFortschritt(page, {
    [lektion.id]: { version: lektion.version, aktiv: slug, schritte: Object.fromEntries(vorher.map((s) => [s.slug, { erledigt: true, versuche: 1, vorhersageRichtig: true }])) },
  });
  await page.goto(`./#/lektion/${lektion.id}`);
  await expect(page.locator('.werkbank .py-status')).toHaveText('Robot Framework bereit', { timeout: 60_000 });
  const aufgabe = lektion.schritte.find((s) => s.slug === slug)!;
  // Nur bedient, am Ende nicht geprüft: grün in der Konsole, die Aufgabe ist trotzdem nicht gelöst.
  await fuegeCodeEin(page, aufgabe.falsch[1]);
  await expect(await ausfuehren(page)).toHaveText('NOCH NICHT');
  await expect(page.locator('.werkbank .protokoll')).toContainText('wäre dein Test trotzdem grün');
  await fuegeCodeEin(page, aufgabe.loesung!);
  await expect(await ausfuehren(page)).toHaveText('GELÖST');
  await expect(page.locator('.merksatz')).toContainText('Vorher prüfen, handeln, nachher prüfen');
});

test('Pflichtteil geschafft: eigener Moment am Ende von Etappe 2, danach die Vertiefung', async ({ page }) => {
  const pflicht = BLOECKE.filter((b) => PFLICHT.includes(b.etappe));
  const letzte = blockAlle(pflicht.at(-1)!.id).at(-1)!;
  const fertig = { schritte: {}, version: 2, abgeschlossenAm: '2026-12-20T10:00:00Z' };
  const abschluss = { ...fertig, aktiv: '__abschluss', schritte: Object.fromEntries(letzte.schritte.map((x) => [x.slug, { erledigt: true, versuche: 1, vorhersageRichtig: true }])) };
  await mitFortschritt(page, { ...Object.fromEntries(pflicht.flatMap((b) => b.lektionen.map((l) => [l.id, fertig]))), [letzte.id]: abschluss }, { startweg: 'lektion-1', gesichertAm: '2026-12-26T00:00:00Z' });
  await page.goto(`./#/lektion/${letzte.id}`);
  await expect(page.getByRole('heading', { level: 1, name: 'Pflichtteil geschafft' })).toBeFocused();
  await expect(page.locator('.abschluss-lead')).toContainText('schreibst eigene Web-Tests');
  // Hier entscheidet sich, ob jemand weitermacht: alle Etappen der Vertiefung mit ihrem Nutzen, am Ende das Endziel.
  await expect(page.locator('.abschluss-naechste-etappe')).toHaveCount(0);
  await expect(page.locator('.abschluss-vertiefung .zeitleiste-titel')).toHaveText([...ETAPPEN.slice(PFLICHT.length).map(etappenTitel), 'Endziel: Du gestaltest die Testsuite mit']);
  await expect(page.locator('.abschluss-vertiefung')).toContainText(LEHRPLAN.etappen[PFLICHT.length].ziel);
  await nav(page, 'Lernpfad').click();
  await expect(page.locator('.weg-gesamt-text')).toContainText('Teamziel erreicht. Vertiefung bis zum Endziel: 0 von');
  // Beide Ziele bleiben im Lernpfad sichtbar, das erreichte abgehakt.
  await expect(page.locator('.weg-zielzeile strong')).toHaveText(['Teamziel: Pflichtteil geschafft ✓ erreicht', 'Endziel: Du gestaltest die Testsuite mit']);
});

test('Endziel erreicht: eigener Abschluss nach der letzten Etappe', async ({ page }) => {
  const letzte = blockAlle(BLOECKE.at(-1)!.id).at(-1)!;
  const fertig = { schritte: {}, version: 2, abgeschlossenAm: '2026-12-20T10:00:00Z' };
  const abschluss = { ...fertig, aktiv: '__abschluss', schritte: Object.fromEntries(letzte.schritte.map((x) => [x.slug, { erledigt: true, versuche: 1, vorhersageRichtig: true }])) };
  await mitFortschritt(page, { ...Object.fromEntries(BLOECKE.flatMap((b) => b.lektionen.map((l) => [l.id, fertig]))), [letzte.id]: abschluss }, { startweg: 'lektion-1', gesichertAm: '2026-12-26T00:00:00Z' });
  await page.goto(`./#/lektion/${letzte.id}`);
  await expect(page.getByRole('heading', { level: 1, name: 'Endziel erreicht' })).toBeFocused();
  await expect(page.locator('.abschluss-lead')).toContainText('Deine Tests laufen in der Pipeline des Teams.');
  await nav(page, 'Lernpfad').click();
  await expect(page.locator('.weg-gesamt-text')).toHaveText('Endziel erreicht: alle Etappen geschafft.');
});

test('Frage zum Erklären nach einem Python-Block, dazu warum der nächste Block kommt', async ({ page }) => {
  const [block, naechster] = BLOECKE;
  const letzte = blockAlle(block.id).at(-1)!;
  const fertig = { schritte: {}, version: 2, abgeschlossenAm: '2026-12-20T10:00:00Z' };
  const abschluss = { ...fertig, aktiv: '__abschluss', schritte: Object.fromEntries(letzte.schritte.map((x) => [x.slug, { erledigt: true, versuche: 1, vorhersageRichtig: true }])) };
  await mitFortschritt(page, { ...Object.fromEntries(block.lektionen.map((l) => [l.id, fertig])), [letzte.id]: abschluss }, { startweg: 'lektion-1', gesichertAm: '2026-12-26T00:00:00Z' });
  await page.goto(`./#/lektion/${letzte.id}`);
  await expect(page.getByRole('heading', { level: 1, name: 'Block geschafft' })).toBeFocused();
  await expect(page.locator('.abschluss-frage')).toContainText('Erklär es jemandem im Team');
  await expect(page.locator('.abschluss-naechste-etappe')).toContainText(naechster.warum);
  await nav(page, 'Lernpfad').click();
  // Am Anfang eines Blocks steht derselbe Satz auf der Weiter-Karte.
  await expect(page.locator('.weiter-warum')).toHaveText(naechster.warum);
});

test('Weiche am Ende von Etappe 1: mit Musterlösung gelöst, empfiehlt den Block zu wiederholen, ohne zu sperren (F46)', async ({ page }) => {
  const etappe1 = BLOECKE.filter((b) => b.etappe === 1).flatMap((b) => b.lektionen.map((l) => l.id));
  const fertig = { schritte: {}, version: 2, abgeschlossenAm: '2026-12-20T10:00:00Z' };
  const abschlussLektion = blockAlle('erste-tests').at(-1)!;
  const schritte = Object.fromEntries(
    abschlussLektion.schritte.map((x) => [x.slug, { erledigt: true, versuche: 1, vorhersageRichtig: true, ...(x.block === 'datenstrukturen' && { mitLoesung: true, loesungGeladen: true }) }]),
  );
  await mitFortschritt(page, { ...Object.fromEntries(etappe1.map((id) => [id, fertig])), [abschlussLektion.id]: { ...fertig, aktiv: '__abschluss', schritte } }, { startweg: 'lektion-1', gesichertAm: '2026-12-26T00:00:00Z' });
  await page.goto(`./#/lektion/${abschlussLektion.id}`);
  await expect(page.getByRole('heading', { level: 2, name: 'Wiederhole zuerst: Datenstrukturen' })).toBeVisible();
  await expect(page.locator('.weiche-offen')).toHaveText(/^Datenstrukturen\s*0 von 1 gelöst$/);
  await expect(page.locator('.abschluss-knoepfe .knopf-weiter')).toHaveText('„Datenstrukturen“ wiederholen');
  await expect(page.getByRole('button', { name: 'Trotzdem weiter mit „Web-Grundlagen“' })).toBeVisible();
  await page.locator('.abschluss-knoepfe .knopf-weiter').click();
  await expect(page).toHaveURL(new RegExp(`#/lektion/${blockAlle('datenstrukturen')[0].id}$`));
});

test('Adresse: Browser-Zurück bleibt in der App, Lektionen lassen sich verlinken (F61)', async ({ page }) => {
  await mitFortschritt(page, bisQa);
  await page.goto('./');
  await expect(page).toHaveURL(/#\/$/);
  await nav(page, 'Fortschritt').click();
  await expect(page).toHaveURL(/#\/fortschritt$/);
  await page.goBack();
  await expect(page).toHaveURL(/#\/$/);
  await expect(page.locator('.start')).toBeVisible();
  await oeffneLektion(page);
  await expect(page).toHaveURL(new RegExp(`#/lektion/${LEKTION}$`));
  await page.goBack();
  await expect(page.locator('.start')).toBeVisible();
  await page.goForward();
  await expect(page.locator('.schritt-kopf h1')).toBeVisible();
  // Neu laden und Link öffnen: dieselbe Lektion.
  await page.reload();
  await expect(page.locator('.schritt-kopf h1')).toBeVisible();
  await page.goto(`./#/lektion/${LEKTION}`);
  await expect(page.locator('.schritt-kopf h1')).toBeVisible();
  // Unbekannter Hash: Startseite, die Adresse wird bereinigt.
  await page.goto('./#/lektion/gibt-es-nicht');
  await expect(page.locator('.start')).toBeVisible();
  await expect(page).toHaveURL(/#\/$/);
});

test('Adresse: Zurück in der Einstufung mit offenen Antworten fragt erst nach (F61)', async ({ page }) => {
  await mitFortschritt(page, {}, sicherIn(...PYTHON, 'dein-erster-robot-test'));
  await page.goto('./');
  await page.locator('details.weg-stufe').nth(0).locator('.block-karte', { hasText: 'Tests starten und Fehler finden' }).getByRole('button', { name: 'Block-Check machen' }).click();
  await expect(page).toHaveURL(/#\/einstufung\/erste-tests$/);
  await page.getByRole('button', { name: 'Block-Check starten' }).click();
  await page.getByRole('button', { name: 'Weiß ich nicht' }).click();
  await page.goBack();
  const frage = page.getByRole('alertdialog', { name: 'Einstufung verlassen?' });
  await expect(frage).toBeVisible();
  await expect(page).toHaveURL(/#\/einstufung\/erste-tests$/);
  await frage.getByRole('button', { name: 'Weiter einstufen' }).click();
  await expect(page.getByText('Aufgabe 2 von')).toBeVisible();
  await page.goBack();
  await page.getByRole('alertdialog').getByRole('button', { name: 'Verlassen' }).click();
  await expect(page.locator('.start')).toBeVisible();
  await expect(page).toHaveURL(/#\/$/);
});

test('Inhalte der Etappen: Fenster mit Überblick, allen Lektionen und Suche, nur zum Ansehen', async ({ page }) => {
  await page.goto('./');
  const ausloeser = page.locator('.zeitleiste-knopf').nth(1);
  const fenster = page.getByRole('dialog', { name: 'Inhalte des Lernpfads' });
  const bloecke = (n: number) => BLOECKE.filter((b) => b.etappe === n);

  // Nur ein Fenster: Das Glossar schließt, wenn die Inhalte aufgehen. Mit der Tastatur geöffnet.
  await page.getByRole('button', { name: 'Glossar' }).click();
  await ausloeser.focus();
  await page.keyboard.press('Enter');
  await expect(fenster).toBeVisible();
  await expect(page.locator('.glossar')).toHaveCount(0);

  // Überblick: was die Etappe bringt und ihre Blöcke mit grober Zeit, ohne Minuten.
  await expect(fenster.locator('h3')).toHaveText(etappenTitel(2));
  await expect(fenster.locator('.inhalte-titel p')).toHaveText(`Pflicht, ${anzahlIn(2)} Lektionen, etwa ${stundenIn(2)} Stunden`);
  await expect(fenster.locator('.inhalte-danach li')).toHaveText(LEHRPLAN.etappen[1].danach);
  await expect(fenster.locator('.inhalte-bloecke strong')).toHaveText(bloecke(2).map((b) => b.titel));
  await expect(fenster.locator('.inhalte-bloecke')).not.toContainText('Min');

  // Alle Lektionen: mit Pfeiltaste erreichbar, mit Minuten, nicht anklickbar.
  await fenster.getByRole('tab', { name: 'Überblick' }).focus();
  await page.keyboard.press('ArrowRight');
  await expect(fenster.getByRole('tab', { name: 'Alle Lektionen' })).toBeFocused();
  await expect(fenster.locator('.inhalte-lektionen li')).toHaveCount(anzahlIn(2));
  await expect(fenster.locator('.inhalte-abschnitt h4')).toHaveText(bloecke(2).map((b) => `${b.titel} ${FACH_NAME[b.fach]}`));
  await expect(fenster.locator('.inhalte-abschnitt p')).toHaveText(bloecke(2).map((b) => b.warum));
  await expect(fenster.locator('.inhalte-lektionen button, .inhalte-lektionen a')).toHaveCount(0);

  // Die Suche geht über alle Etappen und nennt den Ort.
  await fenster.getByRole('searchbox').fill('dictionaries');
  await expect(fenster.getByRole('status')).toHaveText(/^\d+ Lektion(en)? gefunden$/);
  await expect(fenster.locator('.inhalte-lektionen li').first()).toContainText('Dictionaries');
  await expect(fenster.locator('.inhalte-ort').first()).toHaveText(/^Etappe \d, /);
  await fenster.getByRole('searchbox').fill('gibtesnicht');
  await expect(fenster.getByRole('status')).toHaveText('0 Lektionen gefunden');

  // Wechsel der Etappe im Fenster, am Ende geht es nicht weiter.
  await fenster.getByRole('button', { name: 'Etappe 3 ansehen' }).click();
  await expect(fenster.locator('h3')).toHaveText(etappenTitel(3));
  await fenster.getByRole('button', { name: etappenTitel(5) }).click();
  await expect(fenster.getByRole('button', { name: /^Etappe \d ansehen$/ })).toHaveCount(0);

  // Esc schließt und führt zurück zur Etappe; ein Klick daneben schließt auch.
  await page.keyboard.press('Escape');
  await expect(fenster).toHaveCount(0);
  await expect(ausloeser).toBeFocused();
  await ausloeser.click();
  await expect(fenster).toBeVisible();
  await page.mouse.click(200, 400);
  await expect(fenster).toHaveCount(0);

  // „Einstieg wählen“ führt zu den drei Wegen.
  await ausloeser.click();
  await fenster.getByRole('button', { name: 'Einstieg wählen' }).click();
  await expect(fenster).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'Wo fängst du an?' })).toBeFocused();
  await expect(page.getByRole('heading', { name: 'Wo fängst du an?' })).toBeInViewport();

  // Handy: volle Breite, ohne seitliches Scrollen.
  await page.setViewportSize({ width: 320, height: 640 });
  await ausloeser.click();
  for (const reiter of ['Überblick', 'Alle Lektionen']) {
    await fenster.getByRole('tab', { name: reiter }).click();
    expect(await fenster.evaluate((d) => [d.clientWidth, ...[...d.querySelectorAll('*')].map((e) => Math.ceil(e.getBoundingClientRect().right))].reduce((a, b) => Math.max(a, b)))).toBeLessThanOrEqual(320);
  }
});

test('Glossar: aus jeder Ansicht als Flyout, Suche, Sprung in die Lektion, Esc schließt (F71)', async ({ page }) => {
  await mitFortschritt(page, bisQa);
  await page.goto('./');
  const knopf = page.getByRole('button', { name: 'Glossar' });
  await knopf.click();
  const glossar = page.getByRole('dialog', { name: 'Glossar' });
  await expect(glossar).toBeVisible();
  await expect(knopf).toHaveAttribute('aria-expanded', 'true');
  // Die Suche hat den Fokus und filtert über Begriff, Suchwort und Erklärung.
  await expect(glossar.getByRole('searchbox', { name: 'Begriff suchen' })).toBeFocused();
  await page.keyboard.type('venv');
  await expect(glossar.locator('dt')).toHaveText(['Virtuelle Umgebung']);
  await glossar.getByRole('searchbox').fill('Tupel');
  await glossar.getByRole('button', { name: /^Lektion: Welche Struktur wann/ }).click();
  await expect(glossar).toHaveCount(0);
  await expect(page).toHaveURL(/#\/lektion\/welche-struktur-wann$/);
  await expect(page.locator('.schritt-kopf h1')).toBeVisible();
  // In der Lektion: öffnen, Esc schließt, der Fokus kehrt zum Knopf zurück.
  await knopf.click();
  await expect(glossar).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(glossar).toHaveCount(0);
  await expect(knopf).toBeFocused();
});

test('Werkbank: Beim ersten Laden sagt ein Hinweis, dass es nur beim ersten Mal dauert (F69, UX-11)', async ({ page }) => {
  // Python künstlich verzögern, damit der Ladezustand sichtbar bleibt.
  await page.route('**/runner.py', async (route) => {
    await new Promise((r) => setTimeout(r, 1500));
    await route.continue();
  });
  await mitFortschritt(page, bisQa);
  await page.goto(`./#/lektion/${LEKTION}`);
  await expect(page.locator('.werkbank-ladehinweis')).toHaveText('Einen Moment, die Werkbank startet. Nur beim ersten Mal dauert es länger.');
  await expect(page.locator('.werkbank .py-status')).toHaveText('Python bereit', { timeout: 60_000 });
  await expect(page.locator('.werkbank-ladehinweis')).toHaveCount(0);
  // Nach dem ersten Start kommt der Hinweis in diesem Browser nicht wieder.
  await page.reload();
  await expect(page.locator('.werkbank .py-status')).toHaveText('Python bereit', { timeout: 60_000 });
  await expect(page.locator('.werkbank-ladehinweis')).toHaveCount(0);
});

test('Änderungsnotiz: Wiederkehrende sehen, was seit ihrem letzten Lernstand neu ist, bis „Gelesen“ (O9)', async ({ page }) => {
  await mitFortschritt(page, bisQa);
  await page.goto('./');
  const notiz = page.getByRole('region', { name: 'Neu seit deinem letzten Besuch' });
  await expect(notiz).toContainText('Glossar oben rechts für Fachbegriffe.');
  // Die Weiter-Karte bleibt so hoch wie ihr Inhalt, auch neben der langen Notiz (F73).
  const karte = await page.locator('.weiter-karte').boundingBox();
  const seite = await page.locator('.weiter-seite').boundingBox();
  expect(karte!.height).toBeLessThan(seite!.height - 100);
  await notiz.getByRole('button', { name: 'Gelesen' }).click();
  await expect(notiz).toHaveCount(0);
  await page.reload();
  await expect(page.locator('.weiter-karte h1')).toBeVisible();
  await expect(notiz).toHaveCount(0);
});

test('Lernpfad: Gesamtfortschritt, Zeichen zum Aufklappen, Wiederholung empfohlen (F53, O8)', async ({ page }) => {
  await mitFortschritt(page, {
    'ausgabe-und-kommentare': { schritte: {}, version: 1, abgeschlossenAm: '2026-12-18T10:00:00Z' },
    'variablen-und-zahlen': { schritte: { a: { erledigt: true, versuche: 3, mitLoesung: true } }, version: 1, abgeschlossenAm: '2026-12-18T11:00:00Z' },
  }, { zuletzt: 'datentypen', startweg: 'lektion-1' });
  await page.goto('./');
  await expect(page.locator('.weg-gesamt-text')).toContainText(`Pflichtteil: 2 von ${PFLICHT.reduce((n, e) => n + anzahlIn(e), 0)} Lektionen abgeschlossen`);
  // Oben steht das nahe Ziel: die Etappe der nächsten Lektion, mit Restzeit (UX-21).
  await expect(page.locator('.weg-ziel-text')).toContainText(`Nächstes Ziel: Etappe 1, ${LEHRPLAN.etappen[0].titel}. Noch ${anzahlIn(1) - 2} Lektionen`);
  await expect(page.locator('details.weg-stufe').nth(0).locator('.weg-stufe-stand')).toHaveText(`2 von ${anzahlIn(1)}`);
  await expect(page.locator('.weg-gesamt .weg-meta')).toHaveCount(0);
  // Mit Musterlösung bestanden: Wiederholung empfohlen; ohne: abgeschlossen.
  await expect(page.locator('button.pfad-zeile', { hasText: 'Variablen und Zahlen' }).locator('.pfad-status')).toHaveText('Wiederholung empfohlen');
  await expect(page.locator('button.pfad-zeile', { hasText: 'Ausgabe und Kommentare' }).locator('.pfad-status')).toHaveText('abgeschlossen');
  // Eingeklappte Blöcke tragen ein Zeichen, das sich beim Aufklappen dreht.
  const block3 = page.locator('details.weg-stufe').nth(0).locator('details.block-fertig', { hasText: 'Tests starten und Fehler finden' });
  const zeichen = () => block3.locator('summary .block-titel').evaluate((e) => getComputedStyle(e, '::before').transform);
  const zu = await zeichen();
  expect(zu).not.toBe('none');
  await block3.locator('summary').click();
  await expect.poll(zeichen).not.toBe(zu);
});

test('Zwei Tabs: Jeder übernimmt den Stand des anderen, keiner überschreibt ihn (F36)', async ({ context }) => {
  const a = await context.newPage();
  const b = await context.newPage();
  await a.goto('./');
  await b.goto('./');
  await a.locator('.start').waitFor();
  const lektionenIn = (seite: typeof a) => seite.evaluate((k) => Object.keys(JSON.parse(localStorage.getItem(k) ?? '{"lektionen":{}}').lektionen).sort(), SPEICHER);
  // Lernzeit zählt im sichtbaren Tab und wird beim Verlassen der Lektion gespeichert.
  const lektionBesuchen = async (seite: typeof a, id: string) => {
    await seite.bringToFront();
    await seite.goto(`./#/lektion/${id}`);
    await expect(seite.locator('.schritt-kopf h1')).toBeVisible();
    // Lernzeit braucht vergehende Zeit (ganze Sekunden), keine Bedingung.
    await seite.waitForTimeout(2500);
    await seite.locator('.schritt-kopf h1').click();
    await seite.goto('./#/');
    await seite.locator('.start, .weiter-karte').first().waitFor();
  };
  // Tab B lernt; Tab A übernimmt den Stand und meldet das einmal.
  await lektionBesuchen(b, LEKTION);
  await expect.poll(() => lektionenIn(b)).toEqual([LEKTION]);
  await expect(a.getByText('Die App ist auch in einem anderen Tab offen')).toBeVisible();
  // Tab A lernt danach in einer anderen Lektion: Beide stehen im Speicher, B wurde nicht überschrieben.
  await lektionBesuchen(a, 'ausgabe-und-kommentare');
  await expect.poll(() => lektionenIn(a)).toEqual(['ausgabe-und-kommentare', LEKTION].sort());
  expect(await lektionenIn(b)).toEqual(['ausgabe-und-kommentare', LEKTION].sort());
});

test('Import mit vorhandenem Fortschritt fragt erst nach (F38)', async ({ page }) => {
  await mitFortschritt(page, bisQa);
  await page.goto('./#/fortschritt');
  // Es gibt etwas zu verlieren: Die App hat den Browser nach dauerhaftem Speicher gefragt und nennt das Ergebnis (F42).
  await expect(page.locator('.speicher-hinweis')).toContainText(/Dieser Browser (hält|darf)/);
  const datei = { name: 'fremd.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify({ version: 3, geaendertAm: '2026-12-01T00:00:00Z', lektionen: {} })) };
  await page.locator('.fortschritt-box input[type=file]').first().setInputFiles(datei);
  const frage = page.getByRole('alertdialog', { name: 'Fortschritt ersetzen?' });
  await expect(frage).toContainText('Hier: 1 Lektion angefangen');
  await expect(frage).toContainText('In der Datei: 0 Lektionen angefangen, zuletzt am 1.12.2026');
  await expect(frage.getByRole('button', { name: 'Abbrechen' })).toBeFocused();
  await frage.getByRole('button', { name: 'Abbrechen' }).click();
  await expect(frage).toHaveCount(0);
  expect(Object.keys(await page.evaluate((k) => JSON.parse(localStorage.getItem(k)!).lektionen, SPEICHER))).toEqual([LEKTION]);
  // Ersetzen übernimmt die Datei.
  await page.locator('.fortschritt-box input[type=file]').first().setInputFiles(datei);
  await frage.getByRole('button', { name: 'Ersetzen', exact: true }).click();
  await expect(page.getByText('Fortschritt importiert.')).toBeVisible();
  expect(await page.evaluate((k) => JSON.parse(localStorage.getItem(k)!).lektionen, SPEICHER)).toEqual({});
});

test('Blockierter Speicher: Das Banner bietet den Export direkt an (F66)', async ({ page }) => {
  await page.addInitScript(() => {
    Storage.prototype.setItem = () => {
      throw new DOMException('blockiert', 'SecurityError');
    };
  });
  await page.goto('./');
  const banner = page.locator('.banner-warn', { hasText: 'blockiert den lokalen Speicher' });
  await expect(banner).toBeVisible();
  const download = page.waitForEvent('download');
  await banner.getByRole('button', { name: 'Sicherung exportieren' }).click();
  expect((await download).suggestedFilename()).toMatch(/^python-lernpfad-sicherung-\d{4}-\d{2}-\d{2}\.json$/);
});

test('Absturz: Traceback im Niveau Einstieg zugeklappt, der deutsche Hinweis steht darüber (F66)', async ({ page }) => {
  await mitFortschritt(page, bisQa, { niveau: 'einstieg' });
  await oeffneLektion(page);
  await ersetzeCode(page, 'print(1 / 0)\n');
  await expect(await ausfuehren(page)).toHaveText('FEHLER');
  await expect(page.locator('.protokoll-meldung')).not.toBeEmpty();
  const traceback = page.locator('details.traceback');
  await expect(traceback).not.toHaveAttribute('open', '');
  await traceback.locator('summary').click();
  await expect(traceback.locator('pre')).toContainText('ZeroDivisionError');
});

test('Unlesbarer Fortschritt: Die App sichert eine Kopie und bietet sie zum Herunterladen an (D1)', async ({ page }) => {
  await page.addInitScript((k) => {
    if (!sessionStorage.getItem('vorbelegt')) {
      localStorage.setItem(k, '{"lektionen": kaputt');
      sessionStorage.setItem('vorbelegt', '1');
    }
  }, SPEICHER);
  await page.goto('./');
  const hinweis = page.getByRole('alert').filter({ hasText: 'war beschädigt' });
  await expect(hinweis).toBeVisible();
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Kopie herunterladen' }).click();
  const datei = await download;
  expect(datei.suggestedFilename()).toMatch(/^python-lernpfad-defekter-stand-\d{4}-\d{2}-\d{2}\.json$/);
  expect(readFileSync(await datei.path(), 'utf8')).toBe('{"lektionen": kaputt');
  // Der leere Stand ersetzt den unlesbaren; die Kopie bleibt bis „Kopie verwerfen“, auch nach dem Neuladen.
  expect(await page.evaluate((k) => JSON.parse(localStorage.getItem(k)!).lektionen, SPEICHER)).toEqual({});
  await page.reload();
  await expect(hinweis).toBeVisible();
  await page.getByRole('button', { name: 'Kopie verwerfen' }).click();
  await expect(hinweis).toHaveCount(0);
  expect(await page.evaluate(() => localStorage.getItem('python-lernpfad:fortschritt:defekt'))).toBeNull();
});

test('Barrierefreiheit: axe findet keine Verstöße gegen WCAG 2.1 AA in den wichtigsten Ansichten (T5)', async ({ page }) => {
  test.setTimeout(180_000);
  const verstoesse: string[] = [];
  const pruefe = async (ansicht: string) => {
    const ergebnis = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
    for (const v of ergebnis.violations) verstoesse.push(`${ansicht}: ${v.id} (${v.nodes.map((n) => n.target.join(' ')).join(', ')})`);
  };

  // Erster Besuch: Startseite, Einstufung, Fortschritt.
  await page.goto('./');
  await page.locator('.start').waitFor();
  await pruefe('Startseite neu');
  await page.locator('.zeitleiste-knopf').first().click();
  // Erst messen, wenn das Fenster ganz da ist: Beim Einblenden stimmen die Kontraste noch nicht.
  await page.locator('.inhalte').evaluate((d) => Promise.all(d.getAnimations().map((a) => a.finished)).then(() => undefined));
  await pruefe('Inhalte Überblick');
  await page.getByRole('tab', { name: 'Alle Lektionen' }).click();
  await pruefe('Inhalte Lektionen');
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'Meinen Stand prüfen' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Einstufung: Was kannst du schon?' })).toBeVisible();
  await pruefe('Einstufung Start');
  await nav(page, 'Fortschritt').click();
  await expect(page.getByRole('heading', { level: 1, name: 'Dein Fortschritt' })).toBeVisible();
  await pruefe('Fortschritt');

  // Mit Fortschritt: Startseite, Schreibaufgabe mit Editor.
  await mitFortschritt(page, bisQa, { niveau: 'basis', zuletzt: LEKTION });
  await oeffneLektion(page);
  await pruefe('Lektion mit Editor');
  await nav(page, 'Lernpfad').click();
  await expect(page.locator('.weiter-karte h1')).toBeVisible();
  await pruefe('Startseite zurück');

  // Stufe 3: Frage nach der Antwort, lokale Übung mit langen Codeblöcken.
  await oeffneLektion(page, 'Browser Library einrichten');
  await page.locator('.knopf-weiter').click();
  await page.locator('.frage-wahl', { hasText: 'rfbrowser init' }).click();
  await pruefe('Stufe 3 Frage');
  await page.locator('.knopf-weiter').click();
  await page.locator('.frage-wahl', { hasText: 'eigene Sitzung' }).click();
  await page.locator('.knopf-weiter').click();
  await expect(page.locator('.schritt-kopf .typ-marke')).toHaveText('Auf deinem Rechner');
  await pruefe('Stufe 3 Lokal');
  await page.getByRole('button', { name: 'Glossar' }).click();
  await expect(page.getByRole('dialog', { name: 'Glossar' })).toBeVisible();
  await pruefe('Glossar');
  await page.keyboard.press('Escape');

  // Handy.
  await page.setViewportSize({ width: 390, height: 844 });
  await nav(page, 'Lernpfad').click();
  await pruefe('Startseite Handy');
  await page.getByRole('button', { name: 'Glossar' }).click();
  await pruefe('Glossar Handy');

  expect(verstoesse).toEqual([]);
});

test('Übungsseiten zum Testen mit der echten Browser Library: dieselben Seiten wie im Übungsbrowser, mit Verhalten (F92)', async ({ page }) => {
  await page.goto('./uebung/');
  await expect(page.getByRole('heading', { name: 'Übungsseiten' })).toBeVisible();
  for (const name of ['anmeldung.html', 'warenkorb.html', 'bestellungen.html']) await expect(page.getByRole('link', { name })).toBeVisible();
  // Anmelden: Der Gruß kommt erst nach dem Klick, das Formular lädt die Seite nicht neu.
  await page.getByRole('link', { name: 'anmeldung.html' }).click();
  await expect(page.locator('#gruss')).toHaveCount(0);
  await page.locator('[data-testid="benutzername"]').fill('anna');
  await page.locator('[data-testid="passwort"]').fill('geheim');
  await page.locator('[data-testid="login-absenden"]').click();
  await expect(page.locator('#gruss')).toHaveText('Willkommen im Shop');
  await expect(page.locator('[data-testid="benutzername"]')).toHaveValue('anna');
  // Bestellungen: Ladeanzeige sofort, Liste und Status nach 1,5 s, dann ist die Ladeanzeige weg.
  await page.goto('./uebung/bestellungen.html');
  await page.locator('#laden').click();
  await expect(page.locator('[data-testid="ladeanzeige"]')).toBeVisible();
  await expect(page.locator('.bestellung')).toHaveCount(0);
  await expect(page.locator('.bestellung')).toHaveCount(2, { timeout: 5_000 });
  await expect(page.locator('#status')).toHaveText('2 Bestellungen geladen');
  await expect(page.locator('[data-testid="ladeanzeige"]')).toHaveCount(0);
});

test('Lektionsende als Erfolgsmoment: PASS, Bilanz, Etappenbalken, Ausblick freiwillig (UX-16, UX-17)', async ({ page }) => {
  const erledigt = { erledigt: true, versuche: 1 };
  await mitFortschritt(page, {
    'ausgabe-und-kommentare': {
      version: 1,
      aktiv: 'testprotokoll-ausgeben',
      schritte: {
        'von-oben-nach-unten': erledigt,
        'text-und-notizen': erledigt,
        'farben-im-editor': erledigt,
        'was-gibt-der-code-aus': { ...erledigt, vorhersageRichtig: true },
        'mehrere-teile': { ...erledigt, vorhersageRichtig: true },
        'fehler-finden-anfuehrungszeichen': erledigt,
        'debug-ausgabe-abschalten': erledigt,
        'testprotokoll-ausgeben': erledigt,
      },
    },
  }, { startweg: 'lektion-1' });
  await page.goto('./#/lektion/ausgabe-und-kommentare');
  // Der Ausblick ist kein Schritt mehr: Die Schrittliste endet mit der letzten Aufgabe.
  await expect(page.locator('.schritt-liste')).not.toContainText('Wofür in Robot Framework?');
  await page.getByRole('button', { name: 'Lektion abschließen' }).click();
  const erfolg = page.locator('.erfolg');
  await expect(erfolg.getByRole('heading', { name: 'Lektion geschafft' })).toBeFocused();
  await expect(erfolg.locator('.chip-pass')).toHaveText('PASS');
  await expect(erfolg.locator('.erfolg-bilanz')).toHaveText('Alle 5 Aufgaben beim ersten Versuch, ohne Tipps.');
  await expect(erfolg.getByRole('progressbar', { name: 'Etappe 1: Lektionen abgeschlossen' })).toHaveAttribute('aria-valuenow', '1');
  await expect(erfolg.locator('.erfolg-rest')).toContainText(`Noch ${anzahlIn(1) - 1} Lektionen`);
  // Lob in Grün, nicht in Warnfarbe (UX-18).
  await expect(page.locator('.vorschlag-lob')).toContainText('Stark: alles beim ersten Versuch');
  // Ausblick eingeklappt, Rückblick auf die Schritte eingeklappt.
  const ausblick = page.locator('details.ausblick');
  await expect(ausblick).not.toHaveAttribute('open');
  await ausblick.locator('summary').click();
  await expect(ausblick).toContainText('Log To Console');
  await expect(page.locator('details.abschluss-details .abschluss-zeile')).toHaveCount(8);
  await expect(page.getByRole('button', { name: /^Weiter: Variablen und Zahlen · \d+ Min$/ })).toBeVisible();
});

test('Befehle für das eigene Betriebssystem: Windows vorgewählt, Wahl gilt überall (UX-20)', async ({ page }) => {
  const erledigt = { erledigt: true, versuche: 1 };
  await mitFortschritt(page, {
    'robot-framework-installieren': {
      version: 1,
      aktiv: 'installieren-auf-deinem-rechner',
      schritte: { 'ab-jetzt-auf-deinem-rechner': erledigt, 'befehl-nicht-gefunden': { ...erledigt, vorhersageRichtig: true }, 'die-version-auslesen': erledigt },
    },
  });
  await page.goto('./#/lektion/robot-framework-installieren');
  await page.locator('.schritt-knopf', { hasText: 'Installieren auf deinem Rechner' }).click();
  const prosa = page.locator('.haupt .prosa').first();
  await expect(page.getByRole('button', { name: 'Windows' })).toHaveAttribute('aria-pressed', 'true');
  await expect(prosa.getByText('.venv\\Scripts\\activate.bat')).toBeVisible();
  await expect(prosa.getByText('source .venv/bin/activate')).toBeHidden();
  await page.getByRole('button', { name: 'macOS / Linux' }).click();
  await expect(prosa.getByText('source .venv/bin/activate')).toBeVisible();
  await expect(prosa.getByText('.venv\\Scripts\\activate.bat')).toBeHidden();
  // Gemerkt über das Neuladen hinweg.
  await page.reload();
  await page.locator('.schritt-knopf', { hasText: 'Installieren auf deinem Rechner' }).click();
  await expect(page.getByRole('button', { name: 'macOS / Linux' })).toHaveAttribute('aria-pressed', 'true');
});

test('Handy: Nach dem Ausführen ist das Protokoll im Bild', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await mitFortschritt(page, bisQa);
  await oeffneLektion(page);
  await expect(page.locator('.schritt-kopf h1')).toHaveText('Neue Umgebung QA');
  await fuelleLuecke(page, 5, 0, '"wartung"');
  await fuelleLuecke(page, 6, 2, '"QA"');
  await expect(await ausfuehren(page)).toHaveText('PASS');
  await expect(page.locator('.werkbank .protokoll .chip').first()).toBeInViewport();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});

test('Handy: Startseite und Kopf passen ohne seitliches Scrollen, auch mit Glossar als Wort (UX-24)', async ({ page }) => {
  for (const breite of [390, 360, 320]) {
    await page.setViewportSize({ width: breite, height: 800 });
    await page.goto('./');
    await expect(page.locator('.kopf-glossar')).toHaveText('Glossar');
    expect(await page.evaluate(() => document.documentElement.scrollWidth), `${breite} px`).toBeLessThanOrEqual(breite);
  }
});
