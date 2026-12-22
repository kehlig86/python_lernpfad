// End-to-End: echte Oberfläche, echtes Python im Browser.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test, type Page } from '@playwright/test';
import { parseLektion } from '../src/lib/lektion';

const SPEICHER = 'python-lernpfad:fortschritt:v1';

// Jeder Test sammelt Verstöße gegen die Content Security Policy; es darf keinen geben.
const cspVerstoesse = new WeakMap<Page, string[]>();
test.beforeEach(({ page }) => {
  const liste: string[] = [];
  cspVerstoesse.set(page, liste);
  page.on('console', (m) => {
    if (m.type() === 'error' && /Content Security Policy/i.test(m.text())) liste.push(m.text());
  });
});
test.afterEach(({ page }) => {
  expect(cspVerstoesse.get(page), 'Verstöße gegen die Content Security Policy').toEqual([]);
});
const LEKTION = 's1-b02-l03';

/** Fortschritt vorgeben, damit ein Test direkt bei einem Schritt starten kann. */
async function mitFortschritt(page: Page, lektionen: object, extra: object = {}) {
  await page.addInitScript(
    ([schluessel, wert]) => {
      if (!sessionStorage.getItem('vorbelegt')) {
        localStorage.setItem(schluessel, wert);
        sessionStorage.setItem('vorbelegt', '1');
      }
    },
    [SPEICHER, JSON.stringify({ version: 2, geaendertAm: '2026-12-01T00:00:00Z', lektionen, ...extra })] as const,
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

/** Lektion über den Lernpfad öffnen (Standard: Dictionaries) und warten, bis Python bereit ist. */
async function oeffneLektion(page: Page, titel = 'Dictionaries') {
  await page.goto('./');
  await page.locator('button.pfad-zeile', { hasText: titel }).click();
  // Schmal ist die Python-Anzeige im Kopf ausgeblendet, sie steht aber im DOM.
  await expect(page.locator('.py-status.py-bereit')).toBeAttached({ timeout: 60_000 });
}

async function ausfuehren(page: Page) {
  await page.getByRole('button', { name: /^Ausführen/ }).click();
  await expect(page.locator('.protokoll[aria-busy="true"]')).toHaveCount(0, { timeout: 15_000 });
  return page.locator('.werkbank .protokoll .chip').first();
}

/** Zeile anspringen, die drei Zeichen ___ vor den letzten `rechts` Zeichen markieren und überschreiben. */
/**
 * Eine Lücke `___` füllen. Fokus abwarten und insertText statt type: Unter Last gingen sonst Tasten verloren
 * oder die automatische Klammer-/Anführungszeichen-Ergänzung des Editors fügte Zeichen hinzu.
 */
async function fuelleLuecke(page: Page, zeile: number, rechts: number, text: string) {
  const editor = page.locator('.werkbank .monaco-editor').first();
  await editor.click();
  await expect(editor).toHaveClass(/\bfocused\b/);
  await page.keyboard.press('Control+Home');
  for (let i = 1; i < zeile; i++) await page.keyboard.press('ArrowDown');
  await page.keyboard.press('End');
  for (let i = 0; i < rechts; i++) await page.keyboard.press('ArrowLeft');
  for (let i = 0; i < 3; i++) await page.keyboard.press('Shift+ArrowLeft');
  await page.keyboard.insertText(text);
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

test('ausgeliefert ist der erwartete Stand', { tag: ['@live', '@iphone'] }, async ({ page }) => {
  test.setTimeout(240_000);
  // Im Build steht der Commit als Meta-Tag. Lokal „lokal“, in Pipelines GITHUB_SHA bzw. CI_COMMIT_SHA.
  const erwartet = process.env.ERWARTETE_VERSION ?? process.env.GITHUB_SHA ?? process.env.CI_COMMIT_SHA ?? 'lokal';
  // Nach einem Deploy kann das Pages-CDN kurz noch den alten Stand liefern: neu laden, bis der neue da ist.
  await expect
    .poll(
      async () => {
        await page.goto(`./?v=${Date.now()}`);
        return page.locator('meta[name="lernpfad-version"]').getAttribute('content');
      },
      { timeout: 180_000, intervals: [5_000, 10_000, 15_000] },
    )
    .toBe(erwartet);
});

test('Startseite zeigt Niveaus und Lernpfad und lädt weder Python noch Editor', { tag: ['@live', '@iphone'] }, async ({ page }) => {
  const anfragen: string[] = [];
  page.on('request', (r) => anfragen.push(r.url()));
  await page.goto('./');
  await expect(page.getByRole('heading', { name: 'Python als Grundlage für deine Robot-Tests' })).toBeVisible();
  await expect(page.locator('.niveau-karte')).toHaveCount(3);
  await expect(page.locator('button.pfad-zeile')).toHaveCount(10);
  await expect(page.getByRole('button', { name: 'Starten mit: Ausgabe und Kommentare' })).toBeVisible();
  // Niemand soll den Stand für den ganzen Kurs halten.
  await expect(page.locator('.start-stand')).toHaveText(
    'Stand: Block 1 ist fertig, Block 2 in Teilen. Block 3 bis 7 und Stufe 2 mit Robot Framework folgen.',
  );
  await page.waitForTimeout(1500);
  expect(anfragen.filter((u) => u.includes('pyodide'))).toEqual([]);
  expect(anfragen.filter((u) => /\/editor[-.]/.test(u))).toEqual([]);
});

test('Einleitung: beim ersten Besuch offen', async ({ page }) => {
  await page.goto('./');
  const einleitung = page.locator('details.einleitung');
  await expect(einleitung).toHaveAttribute('open', '');
  await expect(page.getByRole('heading', { name: 'Warum erst Python?' })).toBeVisible();
  await page.getByText('Warum erst Python? Und wie lange?').click();
  await expect(page.getByRole('heading', { name: 'Warum erst Python?' })).toBeHidden();
});

test('Einleitung: mit Fortschritt zugeklappt, Kurzform sichtbar', async ({ page }) => {
  await mitFortschritt(page, bisQa);
  await page.goto('./');
  await expect(page.getByText('Vorkenntnisse brauchst du keine.')).toBeVisible();
  await expect(page.locator('details.einleitung')).not.toHaveAttribute('open', '');
  await expect(page.getByRole('heading', { name: 'Warum erst Python?' })).toBeHidden();
  await page.getByText('Warum erst Python? Und wie lange?').click();
  await expect(page.getByRole('heading', { name: 'Warum erst Python?' })).toBeVisible();
});

test('Einstieg: Lückenaufgabe, Merksatz und falsche Antwort', { tag: ['@live', '@iphone'] }, async ({ page }) => {
  await mitFortschritt(page, bisQa);
  await oeffneLektion(page);
  await expect(page.locator('.schritt-kopf .typ-marke')).toHaveText('Lücken füllen');

  await fuelleLuecke(page, 5, 0, '"wartung');
  await fuelleLuecke(page, 6, 2, '"INT');
  await expect(await ausfuehren(page)).toHaveText('FAIL');
  // Tipps stehen direkt unter der Werkbank, dort, wo man nach einem FAIL hinschaut.
  await expect(page.locator('.werkbank-spalte > .werkbank + .tipps')).toBeVisible();
  await expect(page.locator('.lesen .tipps')).toHaveCount(0);

  await page.getByRole('button', { name: 'Code zurücksetzen' }).click();
  await fuelleLuecke(page, 5, 0, '"wartung');
  await fuelleLuecke(page, 6, 2, '"QA');
  await expect(await ausfuehren(page)).toHaveText('PASS');
  await expect(page.locator('.merksatz')).toContainText('Neuer Eintrag');
});

test('Fortschritt zurücksetzen: erst nach Rückfrage, danach alles leer', async ({ page }) => {
  await mitFortschritt(page, bisQa, { niveau: 'basis', zuletzt: LEKTION, einstufung: { print: 'sicher' } });
  await page.goto('./');
  await expect(page.getByRole('button', { name: 'Weiter mit: Dictionaries – nachschlagen statt zählen' })).toBeVisible();

  await page.getByRole('button', { name: 'Fortschritt zurücksetzen …' }).click();
  await expect(page.getByRole('alertdialog')).toContainText('Fortschritt wirklich zurücksetzen?');
  await expect(page.getByRole('button', { name: 'Abbrechen' })).toBeFocused();
  await page.getByRole('button', { name: 'Abbrechen' }).click();
  await expect(page.getByRole('alertdialog')).toHaveCount(0);
  expect(await page.evaluate((k) => Object.keys(JSON.parse(localStorage.getItem(k)!).lektionen), SPEICHER)).toEqual([LEKTION]);

  await page.getByRole('button', { name: 'Fortschritt zurücksetzen …' }).click();
  await page.getByRole('button', { name: 'Ja, Fortschritt löschen' }).click();
  await expect(page.getByText('Fortschritt zurückgesetzt.')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Starten mit: Ausgabe und Kommentare' })).toBeVisible();
  const gespeichert = await page.evaluate((k) => JSON.parse(localStorage.getItem(k)!), SPEICHER);
  expect(gespeichert).toMatchObject({ lektionen: {} });
  expect(gespeichert.niveau).toBeUndefined();
  expect(gespeichert.einstufung).toBeUndefined();
});

test('Content Security Policy ist gesetzt', { tag: ['@live'] }, async ({ page }) => {
  await page.goto('./');
  const csp = await page.locator('meta[http-equiv="Content-Security-Policy"]').getAttribute('content');
  expect(csp).toContain("script-src 'self'");
  expect(csp).toContain("object-src 'none'");
});

test('Einstufung: mit Block 1 und 2 freigeschaltet auf der Startseite', async ({ page }) => {
  await page.goto('./');
  await expect(page.getByRole('heading', { name: 'Wie steigst du ein?' })).toBeVisible();
  await expect(page.locator('.einstufung-box')).toContainText('18 kurze Aufgaben, etwa 30 Minuten');
  await page.getByRole('button', { name: 'Einstufung starten' }).click();
  await expect(page.getByRole('heading', { name: 'Einstufung: Was kannst du schon?' })).toBeVisible();
});

test('Einstufung (Vorschau): Ergebnis übernehmen, Bekanntes ist überspringbar', async ({ page }) => {
  await page.goto('./?vorschau=einstufung');
  await page.getByText('Basis', { exact: true }).click();
  await page.getByRole('button', { name: 'Einstufung starten' }).click();
  await expect(page.getByRole('heading', { name: 'Einstufung: Was kannst du schon?' })).toBeVisible();
  await page.getByRole('button', { name: 'Einstufung starten' }).click();
  await expect(page.getByText('Python bereit')).toBeVisible({ timeout: 60_000 });

  // 1: Vorhersage richtig
  await expect(page.getByText('Aufgabe 1 von 18')).toBeVisible();
  await page.getByLabel('Deine Vorhersage').fill('Schritt 1\nFertig');
  await page.getByRole('button', { name: /^Prüfen/ }).click();
  await expect(page.getByText('Vorhersage stimmt')).toBeVisible();
  await page.getByRole('button', { name: 'Nächste Aufgabe' }).click();

  // 2: Syntaxfehler reparieren, erster Versuch daneben, zweiter richtig
  await expect(page.getByText('Aufgabe 2 von 18')).toBeVisible();
  await expect(page.locator('.schritt-kopf h1')).toBeFocused();
  await page.getByRole('button', { name: /^Prüfen/ }).click();
  await expect(page.locator('.werkbank .protokoll .chip').first()).toHaveText('FEHLER');
  await expect(page.getByText('Noch 1 Versuch')).toBeVisible();
  await ersetzeCode(page, 'print("Test startet")\nprint("Test fertig")');
  await page.getByRole('button', { name: /^Prüfen/ }).click();
  await expect(page.locator('.werkbank .protokoll .chip').first()).toHaveText('PASS');
  await page.getByRole('button', { name: 'Nächste Aufgabe' }).click();

  // 3 bis 18: alles Weitere unbekannt (kein Abbruch-Angebot, denn Lektion 1 saß)
  for (let nr = 3; nr <= 18; nr++) {
    await expect(page.getByText(`Aufgabe ${nr} von 18`)).toBeVisible();
    await page.getByRole('button', { name: 'Weiß ich nicht' }).click();
  }

  await expect(page.getByRole('heading', { name: 'Dein Ergebnis' })).toBeVisible();
  await expect(page.getByText('Empfohlener Start: Variablen und Zahlen')).toBeVisible();
  await expect(page.locator('.einstufung-zeile', { hasText: 'Ausgabe und Kommentare' })).toContainText('Kannst du schon');
  await expect(page.locator('.einstufung-zeile', { hasText: 'Dictionaries' })).toContainText('Neu für dich');
  // Vorschlag fürs allgemeine Niveau: meist neu -> Einstieg. Hier abgewählt, Basis bleibt.
  const vorschlag = page.getByRole('checkbox', { name: 'Allgemeines Niveau auf Einstieg setzen, bisher Basis.' });
  await expect(vorschlag).toBeChecked();
  await vorschlag.uncheck();
  await page.getByRole('button', { name: 'Nur übernehmen' }).click();

  await expect(page.getByText('Einstufung übernommen.')).toBeVisible();
  await expect(page.getByRole('radio', { name: /^Basis/ })).toBeChecked();
  await expect(page.locator('button.pfad-zeile', { hasText: 'Ausgabe und Kommentare' })).toContainText('überspringbar');
  await expect(page.getByRole('button', { name: 'Einstufung wiederholen' })).toBeVisible();
  // Allgemeines Niveau ist Basis, die Einstufung legt Dictionaries auf Einstieg.
  await page.locator('button.pfad-zeile', { hasText: 'Dictionaries' }).click();
  await expect(page.getByLabel('Niveau dieser Lektion').locator('option:checked')).toHaveText('Laut Einstufung: Einstieg');
  // Listen gibt es jetzt als Lektion: kein Hinweis auf Vorwissen aus Lektionen in Arbeit mehr.
  await expect(page.locator('.vorwissen')).toHaveCount(0);
  await expect(page.locator('.schritt-kopf h1')).toHaveText('Zwei Listen, ein Problem');
});

test('Einstufung (Vorschau): nach drei Themen ohne Treffer Angebot, mit Lektion 1 zu starten', async ({ page }) => {
  await page.goto('./?vorschau=einstufung');
  await page.getByRole('button', { name: 'Einstufung starten' }).click();
  await page.getByRole('button', { name: 'Einstufung starten' }).click();
  await expect(page.getByText('Python bereit')).toBeVisible({ timeout: 60_000 });
  for (let nr = 1; nr <= 6; nr++) {
    await expect(page.getByText(`Aufgabe ${nr} von 18`)).toBeVisible();
    await page.getByRole('button', { name: 'Weiß ich nicht' }).click();
  }
  await expect(page.getByRole('heading', { name: 'Bisher war alles neu für dich' })).toBeVisible();
  await expect(page.getByText('Die übrigen 12 Aufgaben')).toBeVisible();
  await page.getByRole('button', { name: 'Zum Ergebnis' }).click();
  await expect(page.getByText('Empfohlener Start: Ausgabe und Kommentare')).toBeVisible();
  await expect(page.locator('.einstufung-zeile', { hasText: 'Neu für dich' })).toHaveCount(9);
  await expect(page.locator('.einstufung-allgemein')).toContainText('Dein allgemeines Niveau Einstieg passt zu deinem Ergebnis.');

  // Übernehmen und starten: direkt in die empfohlene Lektion, auf dem Niveau der Einstufung.
  await page.getByRole('button', { name: 'Übernehmen und starten' }).click();
  await expect(page.locator('.lektion-titel')).toHaveText('Ausgabe und Kommentare');
  await expect(page.getByLabel('Niveau dieser Lektion').locator('option:checked')).toHaveText('Laut Einstufung: Einstieg');

  // Der Durchgang ist für die Pilot-Auswertung gespeichert: sechs bearbeitete Aufgaben, alle offen.
  const laeufe = await page.evaluate((k) => JSON.parse(localStorage.getItem(k)!).einstufungsLaeufe, SPEICHER);
  expect(laeufe).toHaveLength(1);
  expect(laeufe[0].ende).toBe('uebernommen');
  expect(Object.values(laeufe[0].aufgaben)).toHaveLength(6);
  expect(Object.values(laeufe[0].aufgaben).every((a) => (a as { antwort: string }).antwort === 'offen')).toBe(true);
});

test('Einstufung (Vorschau): Weiter-Knöpfe breit neben dem Text, schmal unter der Werkbank', async ({ page }) => {
  await page.goto('./?vorschau=einstufung');
  await page.getByRole('button', { name: 'Einstufung starten' }).click();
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
    's1-b01-l05': {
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
  await expect(await ausfuehren(page)).toHaveText('FEHLER');
  await expect(page.locator('.werkbank .protokoll')).toContainText('Typfehler: Text lässt sich nur mit einer ganzen Zahl malnehmen');

  const start = startcode('stufe-1/b01-wie-python-tickt/l05-mini-projekt-konfig-skript.md', 'fehler-finden-abbruch');
  // Reparatur an der Abbruchstelle: läuft, aber das Lernziel (zurückverfolgen) ist nicht erreicht.
  await ersetzeZeile(page, start, 'max_wartezeit = timeout_s * versuche', 'max_wartezeit = timeout_s * int(versuche)');
  await expect(await ausfuehren(page)).toHaveText('FAIL');
  await expect(page.locator('.werkbank .protokoll')).toContainText('Repariere die Stelle, an der versuche entsteht');

  // Reparatur an der Ursache: versuche wird beim Aufbereiten eine Zahl.
  await ersetzeCode(page, start);
  await ersetzeZeile(page, start, 'versuche = versuche_text.strip()', 'versuche = int(versuche_text)');
  await expect(await ausfuehren(page)).toHaveText('PASS');
  // Selbst repariert, auch wenn der Code nun wie die Musterlösung aussieht: kein Hinweis „Musterlösung geladen“.
  await expect(page.locator('.werkbank-hinweis')).toHaveCount(0);
  await expect(page.locator('.merksatz')).toContainText('Verfolge die Variable');
});

test('Lektion 1: Syntaxfehler reparieren, Debug-Zeile per Kommentar abschalten', async ({ page }) => {
  await mitFortschritt(page, {
    's1-b01-l01': {
      version: 1,
      aktiv: 'fehler-finden-anfuehrungszeichen',
      schritte: {
        'von-oben-nach-unten': { erledigt: true, versuche: 1 },
        'text-und-notizen': { erledigt: true, versuche: 1 },
        'was-gibt-der-code-aus': { erledigt: true, versuche: 1, vorhersageRichtig: true },
        'mehrere-teile': { erledigt: true, versuche: 1, vorhersageRichtig: true },
      },
    },
  });
  await oeffneLektion(page, 'Ausgabe und Kommentare');
  await expect(page.locator('.schritt-kopf h1')).toHaveText('Fehler finden: Anführungszeichen fehlt');
  await expect(await ausfuehren(page)).toHaveText('FEHLER');
  await expect(page.locator('.protokoll-titel')).toHaveText('Der Code startet nicht');
  await expect(page.locator('.werkbank .protokoll')).toContainText('Syntaxfehler in Zeile 2');
  await ersetzeCode(page, 'print("Test startet")\nprint("Test fertig")');
  await expect(await ausfuehren(page)).toHaveText('PASS');

  await page.getByRole('button', { name: 'Weiter zu Schritt 6' }).click();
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

test('Startseite: Sicher gewählt zeigt die Herausforderung', async ({ page }) => {
  await page.goto('./');
  await page.locator('.niveau-karte', { hasText: 'Sicher' }).click();
  await page.getByRole('button', { name: /^Starten mit/ }).click();
  await expect(page.locator('.schritt-kopf h1')).toHaveText('Text und Notizen');
  await expect(page.locator('.schritt-liste li')).toHaveCount(7);
  await expect(page.locator('.schritt-knopf', { hasText: 'Herausforderung' })).toBeVisible();
  await expect(page.locator('details.hintergrund')).toHaveAttribute('open', '');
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

test('alter Fortschritt wird übernommen (umbenannte Schritt-ID)', async ({ page }) => {
  await page.addInitScript(
    ([schluessel, wert]) => localStorage.setItem(schluessel, wert),
    [
      SPEICHER,
      JSON.stringify({
        version: 1,
        geaendertAm: '2026-12-01T00:00:00Z',
        lektionen: { [LEKTION]: { schritte: { 'selbst-schreiben-server-steckbrief': { erledigt: true, versuche: 1 } } } },
      }),
    ] as const,
  );
  await oeffneLektion(page);
  await expect(page.locator('.schritt-knopf', { hasText: 'Server-Steckbrief' })).toContainText('erledigt');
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
  await expect(page.getByRole('heading', { name: 'Lektion abgeschlossen' })).toBeVisible();
  await expect(page.locator('.abschluss-hinweis')).toContainText('schon heute fällig');

  // Noch nie exportiert: Erinnerung zum Sichern; nach dem Export bleibt sie als Bestätigung stehen.
  const sichern = page.getByRole('region', { name: 'Fortschritt sichern' });
  await expect(sichern).toContainText('etwa Safari, löschen ihn');
  const download = page.waitForEvent('download');
  await sichern.getByRole('button', { name: 'Fortschritt exportieren' }).click();
  expect((await download).suggestedFilename()).toMatch(/^python-lernpfad-fortschritt-\d{4}-\d{2}-\d{2}\.json$/);
  await expect(sichern.getByRole('status')).toContainText('Export gestartet. Schau kurz nach, ob die Datei angekommen ist');

  await page.locator('.abschluss').getByRole('button', { name: 'Zum Lernpfad' }).click();
  await expect(page.locator('.sicherung')).toContainText('Zuletzt gesichert am');
  await expect(page.locator('.sicherung')).not.toContainText('Exportiere ihn');
  await page.getByRole('button', { name: 'Jetzt wiederholen' }).click();
  await page.locator('.vorhersage textarea').fill('gelb');
  await page.getByRole('button', { name: 'Vergleichen' }).click();
  await expect(page.locator('.protokoll-titel')).toHaveText('Vorhersage stimmt');
});

test('Seitenleiste: einklappen lässt die Schrittmarker stehen und bleibt nach dem Neuladen eingeklappt', async ({ page }) => {
  await mitFortschritt(page, bisQa);
  await oeffneLektion(page);
  const schalter = page.getByRole('button', { name: 'Schritte und Niveau' });
  await expect(schalter).toHaveAttribute('aria-expanded', 'true');
  await expect(page.getByLabel('Niveau dieser Lektion')).toBeVisible();

  await schalter.click();
  await expect(schalter).toHaveAttribute('aria-expanded', 'false');
  await expect(page.getByLabel('Niveau dieser Lektion')).toBeHidden();
  // Die Marker bleiben bedienbar, ihr Titel bleibt der zugängliche Name.
  await page.getByRole('button', { name: /^Schlüssel und Wert/ }).click();
  await expect(page.locator('.schritt-kopf h1')).toHaveText('Schlüssel und Wert');

  // Neu laden landet auf der Startseite; die nächste Lektion öffnet eingeklappt.
  await page.reload();
  await oeffneLektion(page);
  await expect(page.getByRole('button', { name: 'Schritte und Niveau' })).toHaveAttribute('aria-expanded', 'false');
  await page.getByRole('button', { name: 'Schritte und Niveau' }).click();
  await expect(page.getByLabel('Niveau dieser Lektion')).toBeVisible();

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
    's1-b02-l01': {
      version: 1,
      aktiv: 'fehler-finden-index',
      schritte: {
        'index-und-in': { erledigt: true, versuche: 1 },
        'was-gibt-der-code-aus': { erledigt: true, versuche: 1, vorhersageRichtig: true },
      },
    },
    's1-b02-l02': {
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
  await page.locator('button.pfad-zeile').filter({ hasText: 'Listen' }).filter({ hasNotText: 'ändern' }).click();
  await expect(page.locator('.schritt-kopf h1')).toHaveText('Fehler finden: Index daneben');
  await expect(page.locator('.py-status.py-bereit')).toBeAttached({ timeout: 60_000 });
  await expect(await ausfuehren(page)).toHaveText('FEHLER');
  await expect(page.locator('.werkbank .protokoll')).toContainText('Python zählt ab 0');
});

test('Pilot: Fehlversuch im Fehlerprotokoll, Export mit Protokoll und Zeit pro Schritt', async ({ page }) => {
  await mitFortschritt(page, bisQa);
  await oeffneLektion(page);
  await expect(page.locator('.schritt-kopf h1')).toHaveText('Neue Umgebung QA');
  await fuelleLuecke(page, 5, 0, '"wartung');
  await fuelleLuecke(page, 6, 2, '"INT');
  await expect(await ausfuehren(page)).toHaveText('FAIL');
  // Aktive Zeit zählt ganze Sekunden: etwas verweilen, dann bestehen und weiter.
  await page.waitForTimeout(2500);
  await page.getByRole('button', { name: 'Code zurücksetzen' }).click();
  await fuelleLuecke(page, 5, 0, '"wartung');
  await fuelleLuecke(page, 6, 2, '"QA');
  await expect(await ausfuehren(page)).toHaveText('PASS');
  await page.getByRole('button', { name: /^Weiter zu Schritt/ }).click();

  await page.locator('.seite .zurueck').click();
  await page.getByText(/^Fehlerprotokoll ansehen/).click();
  await expect(page.locator('.protokoll-einblick summary')).toHaveText('Fehlerprotokoll ansehen (1 Eintrag)');
  await expect(page.locator('.protokoll-einblick li')).toContainText('Fehlversuch in „Dictionaries – nachschlagen statt zählen“, Schritt „Neue Umgebung QA“');

  const [download] = await Promise.all([page.waitForEvent('download'), page.locator('.fortschritt-box').getByRole('button', { name: 'Exportieren' }).click()]);
  const daten = JSON.parse(readFileSync((await download.path())!, 'utf8'));
  expect(daten.umgebung.version).toBe(process.env.ERWARTETE_VERSION ?? process.env.GITHUB_SHA ?? process.env.CI_COMMIT_SHA ?? 'lokal');
  expect(daten.protokoll).toHaveLength(1);
  expect(daten.protokoll[0]).toMatchObject({ art: 'fehlversuch', lektion: LEKTION, schritt: 'neue-umgebung-qa', status: 'nicht_bestanden' });
  expect(daten.protokoll[0].code).toContain('"INT"');
  const schritt = daten.lektionen[LEKTION].schritte['neue-umgebung-qa'];
  expect(schritt.aktivSek).toBeGreaterThanOrEqual(2);
  expect(Date.parse(schritt.erledigtAm)).toBeGreaterThan(Date.parse(schritt.begonnenAm));
});

test('Welche Struktur wann?: falsche Ebene, deutscher Hinweis, dann PASS', async ({ page }) => {
  await mitFortschritt(page, {
    's1-b02-l05': {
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
  await expect(await ausfuehren(page)).toHaveText('FEHLER');
  await expect(page.locator('.werkbank .protokoll')).toContainText('die falsche Ebene');
  const start = startcode('stufe-1/b02-datenstrukturen/l05-welche-struktur-wann.md', 'fehler-finden-falsche-ebene');
  await ersetzeZeile(page, start, 'print("INT-Port:", umgebungen["port"]["INT"])', 'print("INT-Port:", umgebungen["INT"]["port"])');
  await expect(await ausfuehren(page)).toHaveText('PASS');
  await expect(page.locator('.merksatz')).toContainText('von außen nach innen');
});
