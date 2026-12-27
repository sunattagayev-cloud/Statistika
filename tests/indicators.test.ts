import { expect, it } from 'vitest';
import { priceFactor, series, yearOnYear } from '../src/data/indicators.ts';
import type { Dataset } from '../src/data/types.ts';
import { cyr } from '../src/i18n/cyr.ts';
import { formatter } from '../src/i18n/format.ts';
import { colorScale, worldScale } from '../src/viz/colors.ts';
import { lastYears, numbers } from '../src/viz/scale.ts';
import { parseUnit } from '../src/viz/unit.ts';

const L = (uz: string) => ({ uz, uzc: uz, ru: uz, en: uz });

it('narx koeffitsiyenti faqat keyingi oylarni oladi', () => {
  const m = [{ period: '2025-M01', value: 150 }, { period: '2025-M02', value: 110 }, { period: '2025-M03', value: 100 }];
  expect(priceFactor(m, '2025-M01')).toBeCloseTo(1.1);
});
it('yillik o‘zgarish 12 ta oy ko‘paytmasi, bo‘sh oylar tashlanadi', () => {
  const d = { periods: Array.from({ length: 13 }, (_, i) => `m${i}`), rows: [{ c: '1', v: [null, ...Array<number>(12).fill(101)] }] } as unknown as Dataset;
  expect(yearOnYear(series(d, '1')).map((p) => p.value.toFixed(2))).toEqual(['12.68']);
});

it('lotindan kirillga', () => {
  expect(['Qishloq xo‘jaligi', 'O‘zbekiston', 'Yengil sanoat', 'eksport va import', '2025-yil', 'YaIM ulushi'].map((s) => cyr(s))).toEqual(['Қишлоқ хўжалиги', 'Ўзбекистон', 'Енгил саноат', 'экспорт ва импорт', '2025 йил', 'ЯИМ улуши']);
  expect(cyr('{charts} ta grafik (PNG)')).toBe('{charts} та график (PNG)');
});

it('birliklar va masshtab', () => {
  const f = formatter('uz');
  const show = (unit: string, v: number) => {
    const u = parseUnit({ id: 0, unit: L(unit) });
    return numbers({ unit: u, signed: false }, v * u.mult, f, 'uz').full(v * u.mult);
  };
  expect(show('mlrd. so‘m', 2126818.6)).toBe('2\u202f126,8\u00a0trln so‘m');
  expect(show('ming kishi', 39021.5)).toBe('39,0\u00a0mln kishi');
  expect(show('foizda', 4.8)).toBe('4,8\u00a0%');
  expect(show('kishi', 5)).toBe('5\u00a0kishi');
  const usd = parseUnit({ id: 0, unit: L('ming AQSH dollari') });
  const num = numbers({ unit: usd, signed: false }, 4.55e9, f, 'uz');
  expect([num.full(4.55e9), num.full(15e6), num.brief(2e7), num.tick(2e9, 5e8)]).toEqual(['4,55\u00a0mlrd AQSH dollari', '15,0\u00a0mln AQSH dollari', '20\u00a0mln', '2,0']);
});

it('xarita ranglari: ishora bo‘yicha ikki xil, bo‘sh guruhlar chiqmaydi', () => {
  const s = (v: number) => String(v);
  const growth = colorScale([-5, 3, 10, 12], true, s);
  expect([growth.of(-5).fill, growth.of(12).fill].map((x) => x.slice(4, 9))).toEqual(['--neg', '--seq']);
  expect(colorScale([0, 0, 0, 0, 0, 0, 0, 5, 9, 12], false, s).legend.length).toBeLessThan(5);
  expect(worldScale(4.55e9, s).legend).toHaveLength(5);
});

it('oxirgi N yil', () => {
  expect(lastYears(['2019', '2020', '2024', '2025'], 5)).toEqual(['2024', '2025']);
  expect(lastYears(['2019', '2025'], 5)).toEqual(['2019', '2025']); // bitta nuqta qolsa, hammasi ko‘rsatiladi
});
