// Regenerates the README screenshots in light and dark.
// 1. cd checkin-poc && npm run dev      (leave it running)
// 2. npm run readme:images [url]         (default http://localhost:5173/)
// Needs a Playwright browser once: npx playwright install chromium
import { chromium } from 'playwright';
import { fileURLToPath } from 'node:url';
import { mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';

const URL = process.argv[2] ?? 'http://localhost:5173/';
const OUT = join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'docs', 'readme');
const STORAGE = 'checkin-poc:state:v2';

async function shoot(theme) {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2, colorScheme: theme });
  const file = (name) => join(OUT, `${name}-${theme}.png`);
  const side = (name) => page.locator('.demo-bar .seg button', { hasText: name }).click();
  const nav = (name) => page.locator('.nav-item', { hasText: name }).click();
  const pin = async (digits) => {
    for (const d of digits) await page.locator('.keypad button', { hasText: new RegExp(`^${d}$`) }).click();
  };
  // Client shots are cut out of the page, so let the corners stay transparent.
  const clientShot = async (name) => {
    // Same height for every client shot so they line up side by side in the README.
    await page.addStyleTag({ content: 'body, .client-stage { background: transparent !important; } .app { min-height: 900px !important; }' });
    await page.locator('.app').screenshot({ path: file(name), omitBackground: true });
  };

  await page.goto(URL);
  await page.evaluate((k) => localStorage.removeItem(k), STORAGE);
  await page.reload();
  await page.getByRole('button', { name: 'I understand' }).click();

  // Provider: overview, a record's DSM-5-TR summary, and its charts.
  await side('Provider portal');
  await page.screenshot({ path: file('provider-overview') });
  const providerCode = (await page.locator('.side-foot .code').textContent()).trim();
  await nav('Records');
  await page.locator('tbody tr').nth(1).click();
  await page.locator('.dsm-table').scrollIntoViewIfNeeded();
  await page.evaluate(() => window.scrollTo(0, document.querySelector('.tabs').getBoundingClientRect().top + window.scrollY - 90));
  // Scrolled shots are cropped to the main panel; the sidebar would be half empty.
  const main = await page.locator('.dash-main').boundingBox();
  const mainClip = { x: main.x, y: 0, width: 1440 - main.x, height: 900 };
  await page.screenshot({ path: file('provider-dsm-table'), clip: mainClip });
  await page.evaluate(() => window.scrollTo(0, document.querySelector('.domain-head').getBoundingClientRect().top + window.scrollY - 90));
  await page.screenshot({ path: file('provider-charts'), clip: mainClip });

  // Client: link the unredeemed key, then home, a domain screen, and the confirmation.
  await nav('Access keys');
  const key = (await page.locator('tr', { has: page.locator('.status.unredeemed') }).first().locator('td').first().textContent()).trim();
  await side('Client app');
  await page.getByLabel('Provider code').fill(providerCode);
  await page.getByLabel('Access key').fill(key);
  await page.getByRole('button', { name: 'Link phone' }).click();
  await pin('1234');
  await pin('1234');
  await page.evaluate(() => window.scrollTo(0, 0));
  await clientShot('client-home');
  await page.getByRole('button', { name: 'Start check-in' }).click();
  const groups = page.locator('.app-main [role=radiogroup]');
  await groups.nth(0).getByRole('radio').nth(2).click();
  await groups.nth(1).getByRole('radio').nth(1).click();
  await clientShot('client-step');
  for (let step = 0; step < 4; step++) {
    const n = await groups.count();
    for (let i = 0; i < n; i++) {
      const g = groups.nth(i);
      if (await g.locator('[aria-label="7.5 hours"]').count()) await g.locator('[aria-label="7.5 hours"]').click();
      else await g.getByRole('radio').nth(1).click();
    }
    await page.getByRole('button', { name: 'Next' }).click();
  }
  for (const g of await groups.all()) await g.getByRole('radio', { name: 'No' }).click();
  await page.getByRole('button', { name: 'Next' }).click();
  await page.locator('textarea').fill('Went for a walk after lunch. Tired by the evening.');
  await page.getByRole('button', { name: 'Save check-in' }).click();
  await page.getByRole('button', { name: 'Done' }).click();
  await clientShot('client-done');

  await browser.close();
}

mkdirSync(OUT, { recursive: true });
for (const theme of ['light', 'dark']) await shoot(theme);
console.log(`Saved README images to ${OUT}`);
