import { describe, expect, it } from 'vitest';
import { buildIndex, search } from '../src/data/search.ts';
import type { CatalogItem } from '../src/data/types.ts';
import { formatter } from '../src/i18n/format.ts';
import { STRINGS } from '../src/i18n/strings.ts';
import { hrefFor, parseHash } from '../src/router.ts';

describe('formatlar', () => {
  it('son va foiz', () => {
    expect(formatter('uz').num(1234567.891, 2)).toBe('1\u202f234\u202f567,89');
    expect(formatter('en').spct(8.3)).toBe('+8.3%');
    expect(formatter('ru').num(-0.04)).toBe('0,0');
  });
  it('davrlar', () => {
    const f = formatter('uz');
    expect([f.period('2025'), f.period('2026-M11'), f.period('2026-Q3'), f.yearToDate('2026-Q3')]).toEqual(['2025-yil', '2026-yil noyabr', '2026-yil III chorak', '2026-yil yanvar–sentyabr']);
    expect([f.yearToDate('2026-M11'), f.yearToDate('2026-M01'), f.part('M03')]).toEqual(['2026-yil yanvar–noyabr', '2026-yil yanvar', 'mart']);
    expect(f.short('2026-M11')).toBe('11.26');
  });
});

describe('manzillar', () => {
  it('noto‘g‘ri qiymatlarda standart holatga qaytadi', () => {
    expect(parseHash('')).toMatchObject({ lang: 'uz', page: 'umumiy', region: '1700' });
    expect(parseHash('#/ru/yoq?region=9999')).toMatchObject({ lang: 'ru', page: null, region: '1700' });
  });
  it('mavzu manzillari va birinchi versiyadagi havolalar', () => {
    expect(parseHash('#/uz/sanoat')).toMatchObject({ page: 'mavzu', id: 'sanoat' });
    expect(parseHash('#/ru/yaim?region=1718')).toMatchObject({ page: 'mavzu', id: 'milliy-hisoblar', region: '1718' });
    expect(parseHash('#/en/jadval/660')).toMatchObject({ page: 'jadval', id: '660' });
  });
  it('sahifa almashganda faqat hudud saqlanadi', () => {
    const r = parseHash('#/ru/hududlar?ind=wage&year=2020&region=1718');
    expect(hrefFor(r, { page: 'mavzu', id: 'narxlar' })).toBe('#/ru/narxlar?region=1718');
    expect(hrefFor(r, { lang: 'en' })).toBe('#/en/hududlar?ind=wage&year=2020&region=1718');
    expect(hrefFor(r, { query: { region: null } })).toBe('#/ru/hududlar?ind=wage&year=2020');
  });
});

it('qidiruv til va tutuq belgisidan qat’i nazar topadi', () => {
  const item = { id: 500, topics: ['x'], title: { uz: 'O‘rtacha oylik ish haqi', uzc: 'Ўртача', ru: 'Заработная плата', en: 'Wages' } } as CatalogItem;
  const ix = buildIndex([item]);
  expect(['ortacha ish', "o'rtacha", 'ЗАРАБОТНАЯ', 'wage', '500'].map((q) => search(ix, q, '').length)).toEqual([1, 1, 1, 1, 1]);
  expect(search(ix, 'eksport', '')).toEqual([]);
  expect(search(ix, '', 'boshqa')).toEqual([]);
});

it('har bir matnning 4 tilida bir xil {nom}lar ishlatilgan', () => {
  for (const [key, s] of Object.entries(STRINGS)) {
    const vars = Object.values(s).map((v) => [...new Set(v.match(/\{\w+\}/g) ?? [])].sort().join());
    expect(new Set(vars).size, key).toBe(1);
  }
});
