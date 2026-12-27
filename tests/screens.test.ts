import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { COUNTRY, REGION_CODES } from '../src/data/ids.ts';
import type { Catalog, Dataset } from '../src/data/types.ts';
import { TOPIC_ICONS } from '../src/topics/icons.ts';
import { SCREENS } from '../src/topics/screens.ts';
import { AGE_IDS, AGES, MARKET, USED_IDS, widgetIds } from '../src/topics/sets.ts';
import { apply, autoSpec, buildCube, isIndex } from '../src/viz/cube.ts';
import { kpiValue } from '../src/viz/kpi.ts';
import { isCustom, type Spec } from '../src/viz/spec.ts';

const DATA = new URL('../public/data/', import.meta.url);
const cache = new Map<number, Dataset>();
const load = (id: number): Dataset => {
  if (!cache.has(id)) cache.set(id, JSON.parse(readFileSync(new URL(`datasets/${id}.json`, DATA), 'utf8')) as Dataset);
  return cache.get(id)!;
};
const bag = (ids: number[]) => Object.fromEntries(ids.map((id) => [id, load(id)]));
const country = { lang: 'uz', region: COUNTRY } as const;
const catalog = JSON.parse(readFileSync(new URL('catalog.json', DATA), 'utf8')) as Catalog;

it('menyu: 20 ta mavzu, buyurtmadagi nom va tartibda', () => {
  expect(SCREENS.map((s) => s.name.uz)).toEqual([
    'Milliy hisoblar', 'Narx va indekslar', 'Investitsiyalar', 'Qurilish', 'Tashqi iqtisodiy faoliyat', 'Ichki savdo', 'Sanoat', 'Qishloq xo‘jaligi', 'Ekologiya', 'Xizmatlar',
    'Demografiya', 'Mehnat bozori', 'Aholi turmush darajasi', 'Ijtimoiy soha', 'Kichik biznes va tadbirkorlik', 'Korxona va tashkilotlar demografiyasi', 'Huquqbuzarlik', 'Atrof-muhit', 'Raqamli iqtisodiyot', 'Bolalarga oid statistika',
  ]);
  for (const s of SCREENS) {
    expect(TOPIC_ICONS[s.slug], s.slug).toBeDefined();
    expect(catalog.items.some((i) => i.topics.includes(s.topic)), s.topic).toBe(true);
    expect(new Set(s.widgets.map((w) => w.title.uz)).size, `${s.slug}: karta nomlari takrorlanmasin (saralanganlar kaliti)`).toBe(s.widgets.length);
  }
});

it('ekranlardagi jadvallar katalogda bor', () => {
  const ids = new Set(catalog.items.map((i) => i.id));
  expect(USED_IDS.filter((id) => !ids.has(id))).toEqual([]);
});

describe('har bir karta haqiqiy ma’lumot bilan to‘ladi', () => {
  // stat.uz bitta jadvalni o‘zgartirsa, butun sayt to‘xtamasin: 5 foizgacha bo‘sh karta ogohlantirish bo‘ladi
  const cards = SCREENS.flatMap((s) => s.widgets.map((w) => ({ name: `${s.slug} / ${w.title.uz}`, w })));
  const empty = (region: string) =>
    cards.filter(({ w }) => {
      if (isCustom(w)) return !widgetIds(w).every((id) => load(id).rows.length);
      const specs: Spec[] = w.kind === 'pick' ? w.options.map((o) => ({ kind: 'regions', id: o.id, title: o.name, tr: w.tr })) : [w];
      return specs.some((spec) => {
        const cube = buildCube(spec, bag(widgetIds({ ...spec })), { lang: 'uz', region });
        const last = cube.periods.at(-1);
        return !last || !cube.lines.length || !cube.lines.some((l) => l.values.has(last)) || cube.lines.some((l) => !l.name || [...l.values.values()].some((v) => !Number.isFinite(v)));
      });
    }).map((c) => c.name);
  for (const region of [COUNTRY, '1718']) {
    it(region, () => {
      const bad = empty(region);
      if (bad.length) console.warn('Bo‘sh kartalar:', bad);
      expect(bad.length).toBeLessThanOrEqual(cards.length * 0.05);
    });
  }
  it('asosiy ko‘rsatkichlar', () => {
    const kpis = SCREENS.flatMap((s) => s.kpis.map((k) => ({ name: `${s.slug} / ${k.name.uz}`, v: kpiValue(k, load(k.id), country) })));
    const bad = kpis.filter((k) => !k.v || !Number.isFinite(k.v.value)).map((k) => k.name);
    if (bad.length) console.warn('Bo‘sh ko‘rsatkichlar:', bad);
    expect(bad.length).toBeLessThanOrEqual(kpis.length * 0.05);
  });
  it('katalogdagi istalgan jadval chiziladi', () => {
    for (const { id } of catalog.items) {
      const d = load(id);
      expect(() => buildCube(autoSpec(d), { [id]: d }, country), String(id)).not.toThrow();
    }
  });
});

describe('hisoblar', () => {
  it('yillik inflyatsiya rasmiy dekabr ko‘rsatkichlariga yaqin', () => {
    const cube = buildCube({ kind: 'lines', title: load(1286).title, tr: 'chain', items: [{ id: 1286, row: '1', name: load(1286).title }] }, bag([1286]), country);
    expect(cube.lines[0]!.values.get('2023-M12')).toBeCloseTo(8.77, 0);
    expect(cube.lines[0]!.values.get('2024-M12')).toBeCloseTo(9.8, 0);
  });
  it('aholi jon boshiga YaIM = YaIM / o‘rtacha yillik aholi', () => {
    const at = (id: number, p: string) => kpiValue({ id }, { ...load(id), periods: [p], rows: load(id).rows.map((r) => ({ ...r, v: [r.v[load(id).periods.indexOf(p)] ?? null] })) }, country)!.value;
    expect(at(1299, '2024') / ((at(246, '2024') + at(246, '2025')) / 2) / at(660, '2024')).toBeCloseTo(1, 2);
  });
  it('YaIM tarkibi yig‘indisi YaIMga teng', () => {
    const spec = SCREENS[0]!.widgets.find((w) => w.title.uz === 'YaIM tarkibi') as Spec;
    const cube = buildCube(spec, bag(widgetIds(spec)), country);
    const sum = cube.lines.reduce((a, l) => a + l.values.get('2024')!, 0);
    expect(sum / kpiValue({ id: 1299 }, { ...load(1299), periods: ['2024'], rows: load(1299).rows.map((r) => ({ ...r, v: [r.v[load(1299).periods.indexOf('2024')]!] })) }, country)!.value).toBeCloseTo(1, 6);
  });
  it('piramida guruhlari yig‘indisi jami aholiga teng', () => {
    const at = (id: number) => load(id).rows.find((r) => r.c === COUNTRY)!.v[load(id).periods.indexOf('2025')]!;
    const total = at(246); // ming kishi
    const sum = Object.values(AGE_IDS).reduce((a, id) => a + at(id), 0);
    expect(Math.min(Math.abs(sum / total - 1), Math.abs(sum / 1000 / total - 1))).toBeLessThan(0.002);
    expect(AGES.length - 1).toBe(Object.keys(AGE_IDS).length / 2);
  });
  it('bozor narxlari: har bir hudud o‘z jadvaliga bog‘langan', () => {
    expect(Object.keys(MARKET).sort()).toEqual([...REGION_CODES].sort());
  });
  it('o‘zgartirishlar', () => {
    const m = (x: Record<string, number>) => new Map(Object.entries(x));
    expect([...apply(m({ 2024: 108, 2025: 0 }), 'index', ['2024', '2025'])]).toEqual([['2024', 8]]);
    expect(apply(m({ 2024: 50, 2025: 60 }), 'change', ['2024', '2025']).get('2025')).toBeCloseTo(20);
    // jamlangan 10, 30, 25: ikkinchi oy 20, uchinchisi manfiy bo‘lgani uchun yo‘q
    expect([...apply(m({ '2025-M01': 10, '2025-M02': 30, '2025-M03': 25 }), 'flow', ['2025-M01', '2025-M02', '2025-M03'])]).toEqual([['2025-M01', 10], ['2025-M02', 20]]);
    const q = ['2025-Q1', '2025-Q2', '2025-Q3', '2025-Q4'];
    expect(apply(new Map(q.map((p) => [p, 110])), 'chain', q).get('2025-Q4')).toBeCloseTo(46.41);
  });
  it('hajm jadvali indeks deb olinmaydi', () => {
    expect([isIndex(load(1299)), isIndex(load(658))]).toEqual([false, true]);
  });
});
