import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { COUNTRY, DASH_IDS, IDS, REGION_CODES } from '../src/data/ids.ts';
import { priceFactor, regionYears, sectorShares, series, structure, yearOnYear } from '../src/data/indicators.ts';
import type { Catalog, Dataset } from '../src/data/types.ts';

const load = <T,>(p: string) => JSON.parse(readFileSync(new URL(`../public/data/${p}`, import.meta.url), 'utf8')) as T;
const ds = Object.fromEntries(Object.entries(IDS).map(([k, id]) => [k, load<Dataset>(`datasets/${id}.json`)])) as Record<keyof typeof IDS, Dataset>;

describe('repozitoriydagi ma’lumotlar', () => {
  const rows = regionYears(ds, [COUNTRY, ...REGION_CODES]);
  const at = (code: string, year: number) => rows.find((r) => r.code === code && r.year === year)!;

  it('katalog dashboard jadvallarini o‘z ichiga oladi', () => {
    const ids = new Set(load<Catalog>('catalog.json').items.map((i) => i.id));
    expect(DASH_IDS.filter((id) => !ids.has(id))).toEqual([]);
  });
  it('har bir hudud uchun barcha ko‘rsatkichlar bor', () => {
    for (const code of [COUNTRY, ...REGION_CODES]) for (const f of ['grp', 'growth', 'grp_pc', 'inv', 'wage', 'unemp', 'pop', 'birth_rate'] as const)
      expect(at(code, 2024)[f], `${code} ${f}`).not.toBeNull();
  });
  it('aholi jon boshiga YaIM = YaIM / o‘rtacha yillik aholi', () => {
    const r = at(COUNTRY, 2024);
    const avg = (r.pop! + at(COUNTRY, 2025).pop!) / 2;
    expect((r.grp! * 1000) / avg / r.grp_pc!).toBeCloseTo(1, 2);
  });
  it('ulushlar mantiqiy oraliqda', () => {
    for (const s of structure(ds.gva, ds.grp)) {
      expect(s.srv + s.ind + s.agr + s.con + s.tax).toBeCloseTo(100, 6);
      expect(s.tax).toBeGreaterThan(0);
    }
    const top = sectorShares(ds.gva, ds.grp, 2024);
    expect(top[0]!.value).toBeGreaterThan(top.at(-1)!.value);
  });
  it('yillik inflyatsiya rasmiy dekabr ko‘rsatkichlariga yaqin', () => {
    const y = new Map(yearOnYear(series(ds.cpiMonthly, '1')).map((p) => [p.period, p.value]));
    expect(y.get('2023-M12')).toBeCloseTo(8.77, 0);
    expect(y.get('2024-M12')).toBeCloseTo(9.8, 0);
  });
});

it('narx koeffitsiyenti faqat keyingi oylarni oladi', () => {
  const m = [{ period: '2025-M01', value: 150 }, { period: '2025-M02', value: 110 }, { period: '2025-M03', value: 100 }];
  expect(priceFactor(m, '2025-M01')).toBeCloseTo(1.1);
});
