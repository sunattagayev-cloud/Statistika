/** Yig‘ilgan saytni (`dist/`) haqiqiy brauzerda foydalanuvchidek bosib chiqadi. Kompyuterda Chrome bo‘lishi kerak. */
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { chromium } from 'playwright-core';
import { preview } from 'vite';

const server = await preview({ preview: { port: 4188, strictPort: true }, logLevel: 'error' });
const browser = await chromium.launch({ channel: 'chrome', args: ['--no-sandbox'] });
const errors: string[] = [];

try {
  const page = await browser.newPage({ viewport: { width: 1240, height: 900 } });
  page.setDefaultTimeout(10_000);
  page.on('pageerror', (e) => errors.push(e.message));
  const step = async (name: string, fn: () => Promise<void>) => {
    await fn();
    assert.deepEqual(errors, [], name);
    console.log(`✓ ${name}`);
  };

  await step('umumiy sahifa ochiladi', async () => {
    await page.goto('http://localhost:4188/');
    await page.waitForSelector('.region');
    assert.equal(await page.locator('.kpi').count(), 8);
  });
  await step('hudud tanlansa, kartalar o‘sha hududga o‘tadi', async () => {
    await page.locator('.rank-row').first().click();
    await page.waitForURL(/region=\d{4}/);
    const name = await page.locator('.rank-row').first().locator('.rank-name').innerText();
    assert.match(await page.locator('.kpi').nth(2).innerText(), new RegExp(name));
  });
  await step('barcha bo‘limlar ketma-ket ochiladi, sahifa yon tomonga siljimaydi', async () => {
    const tabs = page.locator('.tabs a');
    for (let i = 0; i < (await tabs.count()); i++) {
      await tabs.nth(i).click();
      // yuklanish yozuvi yo‘qolib, mazmun chiqishi kerak
      await page.waitForFunction((n) => {
        const ready = document.querySelectorAll('.tabs a')[n]?.getAttribute('aria-current') === 'page';
        return ready && document.querySelector('main .card, main .catalog li') && !document.querySelector('main .msg');
      }, i);
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    }
  });
  await step('katalogdan jadval topiladi va ochiladi', async () => {
    await page.fill('#q', 'eksport');
    const first = page.locator('.catalog a').first();
    await page.waitForFunction(() => /eksport/i.test(document.querySelector('.catalog a')?.textContent ?? ''));
    const title = await first.innerText();
    await first.click();
    await page.waitForSelector('main table');
    assert.equal(await page.locator('.dataset-head h2').innerText(), title);
  });
  await step('CSV yuklanadi', async () => {
    const [file] = await Promise.all([page.waitForEvent('download'), page.locator('main .button').first().click()]);
    assert.match(await readFile(await file.path(), 'utf8'), /^\ufeffcode,name,\d{4}/);
  });
  await step('kalkulyator va til almashtirish', async () => {
    await page.locator('.tabs a').nth(2).click();
    await page.fill('#amount', '1000000');
    assert.match(await page.locator('.result').innerText(), /\d/);
    await page.locator('.langs a').nth(2).click();
    await page.waitForFunction(() => document.documentElement.lang === 'ru');
    assert.equal(await page.locator('h1').innerText(), 'Узбекистан в цифрах');
  });
} finally {
  await browser.close();
  await server.close();
}
