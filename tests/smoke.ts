/** Yig‘ilgan saytni (`dist/`) haqiqiy brauzerda foydalanuvchidek bosib chiqadi. Kompyuterda Chrome bo‘lishi kerak. */
import assert from 'node:assert/strict';
import { readFile, stat } from 'node:fs/promises';
import { chromium, type Page } from 'playwright-core';
import { preview } from 'vite';
import { SCREENS } from '../src/topics/screens.ts';

const URL = 'http://localhost:4188/';
const server = await preview({ preview: { port: 4188, strictPort: true }, logLevel: 'error' });
const browser = await chromium.launch({ channel: 'chrome', args: ['--no-sandbox'] });
const errors: string[] = [];

const noSideScroll = async (page: Page, where: string) =>
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${where}: sahifa yon tomonga siljiydi`);

try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, colorScheme: 'light' });
  page.setDefaultTimeout(15_000);
  page.on('pageerror', (e) => errors.push(e.message));
  const step = async (name: string, fn: () => Promise<void>) => {
    await fn();
    assert.deepEqual(errors, [], name);
    console.log(`✓ ${name}`);
  };
  const theme = () => page.evaluate(() => document.documentElement.dataset.theme);

  await step('bosh sahifa: ko‘rsatkichlar, xarita, 20 ta mavzu', async () => {
    await page.goto(URL);
    await page.waitForSelector('.region');
    await page.waitForFunction(() => document.querySelectorAll('.kpi-value').length === 8);
    assert.equal(await page.locator('.topic').count(), 20);
  });
  await step('hudud tanlansa, kartalar o‘sha hududga o‘tadi', async () => {
    await page.locator('button.race-row').first().click();
    await page.waitForURL(/region=\d{4}/);
    const name = await page.locator('.race-row.on .race-name').first().innerText();
    await page.waitForFunction((n) => document.querySelector('.kpi')?.textContent?.includes(n), name);
  });
  await step('menyudagi 20 ta mavzuning har biri ochiladi va grafiklari chiziladi', async () => {
    const links = page.locator('.sidebar nav a');
    assert.equal(await links.count(), 23);
    for (const s of SCREENS) {
      await page.locator(`.sidebar a[href*="/${s.slug}"]`).click();
      await page.waitForFunction((n) => document.querySelector('main h1')?.textContent === n, s.name.uz);
      await page.waitForFunction((n) => document.querySelectorAll('.kpi-value').length === n && document.querySelectorAll('.mini').length > 0, s.kpis.length);
      await page.waitForSelector('.viz .card-body svg, .viz .card-body .race, .viz .card-body .tile');
      assert.equal(await page.locator('main [role=alert]').count(), 0, s.slug);
      await noSideScroll(page, s.slug);
    }
  });
  await step('kun va tun rejimi almashadi va saqlanadi', async () => {
    const before = await theme();
    await page.click('.theme-btn');
    await page.waitForFunction((t) => document.documentElement.dataset.theme !== t, before);
    const after = await theme();
    await page.reload();
    assert.equal(await theme(), after);
  });
  await step('yillar bo‘yicha o‘ynatish', async () => {
    await page.click('.sidebar a[href*="/milliy-hisoblar"]');
    const player = page.locator('.player').first();
    await player.locator('input').fill('0');
    const first = await player.locator('.player-label').innerText();
    await player.locator('.play').click();
    await page.waitForFunction((t) => document.querySelector('.player-label')?.textContent !== t, first);
    await player.locator('.play').click();
  });
  await step('grafik ko‘rinishi almashadi, katta ekran ochiladi va yopiladi', async () => {
    const card = page.locator('.viz').first();
    for (const v of ['line', 'heat', 'table', 'map']) {
      await card.locator(`[data-view=${v}]`).click();
      assert.equal(await card.locator(`[data-view=${v}]`).getAttribute('aria-pressed'), 'true');
    }
    await card.locator('.acts button').last().click();
    await page.waitForSelector('dialog.full .region');
    await page.keyboard.press('Escape');
    await page.waitForSelector('dialog.full', { state: 'detached' });
  });
  await step('saralangan karta bosh sahifada chiqadi', async () => {
    const card = page.locator('.viz').first();
    const name = await card.locator('h3').innerText();
    await card.locator('.acts [aria-pressed]').click();
    await page.click('.brand');
    await page.waitForFunction((n) => [...document.querySelectorAll('main section h3')].some((h) => h.textContent === n), name);
  });
  await step('sozlamalar: rang, matn, davr, animatsiya', async () => {
    await page.click('.gear');
    await page.locator('.swatches button').nth(1).click();
    await page.selectOption('#set-years', '5');
    await page.locator('.switch input').last().uncheck();
    const data = await page.evaluate(() => ({ ...document.documentElement.dataset }));
    assert.equal(data['accent'], 'green');
    assert.equal(data['motion'], 'off');
    await page.keyboard.press('Escape');
    await page.waitForSelector('dialog', { state: 'detached' });
  });
  await step('CSV va PNG yuklanadi', async () => {
    await page.click('.sidebar a[href*="/investitsiyalar"]');
    const acts = page.locator('.viz').first().locator('.acts button');
    const [png] = await Promise.all([page.waitForEvent('download'), acts.nth(1).click()]);
    assert.ok((await stat(await png.path())).size > 10_000);
    const [csv] = await Promise.all([page.waitForEvent('download'), acts.nth(2).click()]);
    assert.match(await readFile(await csv.path(), 'utf8'), /^\ufeffcode,"?[^\r\n]+\d{4}/);
  });
  await step('qidiruvdan jadval ochiladi', async () => {
    await page.fill('.search input', 'eksport');
    const hit = page.locator('.found a:has(span)').first();
    const title = await hit.innerText();
    await hit.click();
    await page.waitForSelector('main table');
    assert.equal(await page.locator('.dataset-head h1').innerText(), title);
  });
  await step('hududlar, katalog va til almashtirish', async () => {
    await page.click('.sidebar a[href*="/hududlar"]');
    await page.waitForSelector('.profile button');
    await page.locator('.profile button').nth(5).click();
    await page.waitForURL(/ind=/);
    await page.click('.sidebar a[href*="/katalog"]');
    await page.waitForSelector('.catalog li');
    await page.selectOption('#lang', 'ru');
    await page.waitForFunction(() => document.documentElement.lang === 'ru');
    assert.equal(await page.locator('.brand').innerText(), 'Узбекистан в цифрах');
  });
  await step('eski havola ishlaydi', async () => {
    await page.goto(`${URL}#/ru/yaim?region=1718`);
    await page.waitForFunction(() => document.querySelector('main h1')?.textContent === 'Национальные счета');
  });
  await step('telefon: menyu ochiladi, mavzu tanlanadi', async () => {
    await page.setViewportSize({ width: 390, height: 800 });
    await page.click('.menu-btn');
    await page.click('.sidebar a[href*="/demografiya"]');
    await page.waitForFunction(() => document.querySelector('main h1')?.textContent === 'Демография' && !document.querySelector('.sidebar.open'));
    await page.waitForSelector('.viz svg');
    await noSideScroll(page, 'telefon');
  });
} finally {
  await browser.close();
  await server.close();
}
