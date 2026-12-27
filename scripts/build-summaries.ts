/** Jadvallardan kichik jamlanmalar yasaydi: mavzu ekranidagi kartalar, bosh sahifa va hududlar taqqoslamasi uchun. Internet kerak emas. */
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { COUNTRY } from '../src/data/ids.ts';
import { LANGS, type Brief, type Catalog, type Dataset, type L4, type RegionBrief } from '../src/data/types.ts';
import { SCREENS } from '../src/topics/screens.ts';
import { buildCube, isIndex, isRegional, rowName, totalRow } from '../src/viz/cube.ts';
import { kpiValue } from '../src/viz/kpi.ts';
import { datasetIds, type Kpi, type Spec } from '../src/viz/spec.ts';

const DATA = new URL('../public/data/', import.meta.url);
const OUT = new URL('summary/', DATA);
const read = <T>(p: string) => JSON.parse(readFileSync(new URL(p, DATA), 'utf8')) as T;
const cache = new Map<number, Dataset>();
const dataset = (id: number) => cache.get(id) ?? (cache.set(id, read<Dataset>(`datasets/${id}.json`)), cache.get(id)!);
/** stat.uz dan olib tashlangan jadval butun saytni to‘xtatib qo‘ymasin. */
const has = (id: number) => existsSync(new URL(`datasets/${id}.json`, DATA));
const round = (v: number) => Number(v.toPrecision(5));
const ctx = { lang: 'uz' as const, region: COUNTRY };

function brief(kpi: Pick<Kpi, 'id' | 'row' | 'tr' | 'ytd'>, title: L4, row?: L4): Brief | null {
  if (!has(kpi.id)) return null;
  const v = kpiValue(kpi, dataset(kpi.id), ctx);
  if (!v) return null;
  return { id: kpi.id, title, row, value: Number(v.value.toPrecision(8)), period: v.period, delta: v.delta === null ? null : round(v.delta), points: v.points, trend: v.trend.slice(-24).map(round), unit: { base: v.unit.base, kind: v.unit.kind }, signed: v.signed };
}

/** Jami qatori yo‘q jadvalda oxirgi davrdagi eng katta qator olinadi. */
function datasetBrief(id: number): Brief | null {
  if (!has(id)) return null;
  const d = dataset(id);
  const tr = isIndex(d) ? ('index' as const) : undefined;
  if (isRegional(d) || totalRow(d) || d.rows.length === 1) return brief({ id, tr }, d.title);
  const last = d.periods.findLastIndex((_, j) => d.rows.some((r) => r.v[j]));
  const top = [...d.rows].sort((a, b) => (b.v[last] ?? -Infinity) - (a.v[last] ?? -Infinity))[0];
  return top ? brief({ id, row: top.c, tr }, d.title, Object.fromEntries(LANGS.map((l) => [l, rowName(d, top, l)])) as L4) : null;
}

rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT);
const write = (name: string, x: unknown) => writeFileSync(new URL(`${name}.json`, OUT), JSON.stringify(x));

const catalog = read<Catalog>('catalog.json');
const topicsOf: Record<number, string[]> = {};
const home: Record<string, Brief> = {};
const regions: RegionBrief[] = [];
for (const s of SCREENS) {
  const items = catalog.items.filter((i) => i.topics.includes(s.topic));
  for (const i of items) (topicsOf[i.id] ??= []).push(s.slug);
  write(s.slug, items.flatMap((i) => datasetBrief(i.id) ?? []));
  const headline = brief(s.kpis[0]!, s.kpis[0]!.name);
  if (headline) home[s.slug] = headline;
  s.widgets.forEach((w, index) => {
    if (w.kind !== 'regions') return;
    const spec = w as Spec;
    if (!datasetIds(spec).every(has)) return;
    const cube = buildCube(spec, Object.fromEntries(datasetIds(spec).map((id) => [id, dataset(id)])), ctx);
    const period = cube.periods.findLast((p) => cube.lines.filter((l) => l.values.has(p)).length >= 12);
    if (period) regions.push({ topic: s.slug, index, period, values: Object.fromEntries(cube.lines.flatMap((l) => (l.values.has(period) ? [[l.key, Number(l.values.get(period)!.toPrecision(8))]] : []))), unit: { base: cube.unit.base, kind: cube.unit.kind }, signed: cube.signed });
  });
}
write('home', home);
write('regions', regions);
write('topics-of', topicsOf);
console.log(`Jamlanmalar: ${SCREENS.length} ta mavzu, ${Object.keys(topicsOf).length} ta jadval, ${regions.length} ta hududiy ko‘rsatkich`);
