// Test de fumée dans un vrai navigateur (Chrome) + captures d'écran.
// Usage : npm run build && npx vite preview --port 4173 & node scripts/smoke.mjs
import { chromium } from 'playwright-core';

const BASE = process.env.BASE_URL || 'http://localhost:4173/';
const OUT = process.env.SHOTS || './screenshots';
const exe = process.env.CHROME || '/usr/bin/google-chrome';
const errors = [];

const browser = await chromium.launch({ executablePath: exe, args: ['--no-sandbox'] });

async function newPage(viewport, mobile = false) {
  const ctx = await browser.newContext({ viewport, deviceScaleFactor: mobile ? 2 : 1, isMobile: mobile, hasTouch: mobile });
  const page = await ctx.newPage();
  page.on('console', (m) => m.type() === 'error' && errors.push(`[console] ${m.text()}`));
  page.on('pageerror', (e) => errors.push(`[pageerror] ${e.message}`));
  return page;
}

async function go(page, hash) {
  await page.goto(BASE + '#' + hash);
  await page.waitForTimeout(250);
}

const shot = (page, name) => page.screenshot({ path: `${OUT}/${name}.png`, fullPage: true });

// ── Ordinateur ─────────────────────────────────────────────
const d = await newPage({ width: 1366, height: 900 });
await go(d, '/');
await shot(d, 'd-dashboard-empty');
for (const [h, n] of [['/grammar', 'd-grammar'], ['/grammar/present-perfect', 'd-notion'], ['/vocabulary', 'd-vocab'], ['/qcm', 'd-qcm'], ['/fill', 'd-fill'], ['/find-the-error', 'd-fte'], ['/synonyms', 'd-syn'], ['/reading', 'd-reading'], ['/topics', 'd-topics'], ['/topics/remote-work', 'd-topic'], ['/methods', 'd-methods'], ['/exam', 'd-exam'], ['/errors', 'd-errors-empty'], ['/progress', 'd-progress'], ['/about', 'd-about']]) {
  await go(d, h);
  await shot(d, n);
}

// Série QCM : on répond à 10 questions (alternance A et B), on vérifie la correction
await go(d, '/qcm');
await d.getByRole('button', { name: '10', exact: true }).click();
await d.getByRole('button', { name: 'Lancer la série' }).click();
await d.waitForSelector('.sheet');
let fbSeen = 0;
for (let k = 0; k < 10; k++) {
  const typed = await d.$('.typed input');
  if (typed) {
    await typed.fill('for');
    await d.keyboard.press('Enter');
  } else {
    const opts = await d.$$('.sheet .opt');
    await opts[k % 2].click();
  }
  await d.waitForSelector('.fb');
  fbSeen++;
  if (k === 0) await shot(d, 'd-question-feedback');
  const btn = d.getByRole('button', { name: /Question suivante|Voir mon bilan/ });
  await btn.click();
}
await d.waitForSelector('.score');
await shot(d, 'd-summary');
console.log('feedback panels seen:', fbSeen);

// Find the error
await go(d, '/find-the-error');
await d.getByRole('button', { name: 'Lancer la série' }).click();
await d.waitForSelector('.fte-sentence');
await (await d.$$('.sheet .opt'))[0].click();
await d.waitForSelector('.fb');
await shot(d, 'd-fte-feedback');
await go(d, '/session');
// quitter la série
await d.getByRole('button', { name: /Quitter/ }).click();
await d.getByRole('button', { name: 'Quitter sans bilan' }).click();

// Paragraphe à trous
await go(d, '/fill');
await d.locator('.link-item').first().click();
await d.waitForSelector('.passage');
await (await d.$$('.sheet .opt'))[1].click();
await d.waitForSelector('.fb');
await shot(d, 'd-cloze');
await go(d, '/session');
await d.getByRole('button', { name: /Quitter/ }).click();
await d.getByRole('button', { name: 'Quitter sans bilan' }).click();

// Lecture
await go(d, '/reading');
await d.locator('.link-item').nth(3).click();
await d.waitForSelector('.passage');
await (await d.$$('.sheet .opt'))[0].click();
await shot(d, 'd-reading-run');
await d.getByRole('button', { name: /Quitter/ }).click();
await d.getByRole('button', { name: 'Quitter sans bilan' }).click();

// Examen court : réponses, drapeau, navigation, rendu de copie
await go(d, '/exam');
await d.getByRole('button', { name: /Entraînement court/ }).click();
await d.waitForSelector('.timer');
const t1 = await d.textContent('.timer');
await d.waitForTimeout(1200);
const t2 = await d.textContent('.timer');
console.log('timer:', t1, '→', t2);
for (let k = 0; k < 6; k++) {
  await (await d.$$('.sheet .opt'))[k % 3].click();
  if (k === 2) await d.getByRole('button', { name: /Marquer à revoir/ }).click();
  await d.getByRole('button', { name: /Suivante/ }).click();
}
await shot(d, 'd-exam-run');
// rechargement : l'examen doit reprendre
await d.reload();
await d.waitForSelector('.timer');
const answered = await d.$$eval('.navcell.is-answered', (n) => n.length);
console.log('answered after reload:', answered);
await d.getByRole('button', { name: 'Terminer', exact: true }).click();
await d.getByRole('button', { name: 'Rendre ma copie' }).click();
await d.waitForSelector('.score');
await shot(d, 'd-exam-result');
await go(d, '/');
await shot(d, 'd-dashboard-after');
await go(d, '/errors');
await shot(d, 'd-errors');
await go(d, '/progress');
await shot(d, 'd-progress-after');

// ── Téléphone ──────────────────────────────────────────────
const m = await newPage({ width: 390, height: 844 }, true);
await go(m, '/');
await shot(m, 'm-dashboard');
await go(m, '/grammar/conditionals');
await shot(m, 'm-notion');
await go(m, '/synonyms');
await m.getByRole('button', { name: 'Lancer la série' }).click();
await m.waitForSelector('.sheet');
await shot(m, 'm-question');
await (await m.$$('.sheet .opt'))[2].click();
await m.waitForSelector('.fb');
await shot(m, 'm-feedback');
await go(m, '/exam');
await m.getByRole('button', { name: /Examen 30 minutes/ }).click();
await m.waitForSelector('.timer');
await shot(m, 'm-exam');
await go(m, '/topics/overtourism');
await shot(m, 'm-topic');
await go(m, '/vocabulary/cards/csr');
await m.locator('.flashcard').click();
await shot(m, 'm-flashcard');

await browser.close();
console.log(errors.length ? `ERREURS:\n${errors.join('\n')}` : 'Aucune erreur JS.');
process.exit(errors.length ? 1 : 0);
