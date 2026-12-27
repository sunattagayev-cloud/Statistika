/**
 * stat.uz ochiq ma’lumotlarini yangilaydi.
 *
 *   npm run data                       barcha yoqilgan mavzular
 *   npm run data -- --topics investments,labor-market-2
 *   npm run data -- --ids 246,1299     faqat shu jadvallar
 *
 * Jadval yuklanmasa yoki tekshiruvdan o‘tmasa, eski nusxa joyida qoladi va status.json ga yoziladi.
 */
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { parseArgs } from 'node:util';
import { REGION_CODES } from '../src/data/ids.ts';
import { USED_IDS } from '../src/topics/sets.ts';
import type { Catalog, CatalogItem, Dataset, Status, Topic } from '../src/data/types.ts';
import { rejectReason } from './lib/checks.ts';
import { fetchText, pool } from './lib/http.ts';
import { datasetUrl, idsFromPage, normalise, SITE } from './lib/siat.ts';

const OUT = new URL('../public/data/', import.meta.url);
const file = (id: number) => new URL(`datasets/${id}.json`, OUT);
const readJson = async <T>(url: URL): Promise<T | null> => {
  try {
    return JSON.parse(await readFile(url, 'utf8')) as T;
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === 'ENOENT') return null;
    throw e;
  }
};
const message = (e: unknown) => (e instanceof Error ? e.message : String(e));

const { values: args } = parseArgs({ options: { topics: { type: 'string' }, ids: { type: 'string' } } });
await mkdir(new URL('datasets/', OUT), { recursive: true });

const config = (await readJson<(Topic & { enabled: boolean })[]>(new URL('../config/topics.json', import.meta.url)))!;
const old = (await readJson<Catalog>(new URL('catalog.json', OUT))) ?? { topics: [], items: [] };
const problems: Status['problems'] = [];

// 1. Mavzu sahifalaridan jadval raqamlarini topish
const enabled = config.filter((t) => t.enabled);
const membership = new Map<number, Set<string>>();
const add = (id: number, slug: string) => membership.set(id, (membership.get(id) ?? new Set()).add(slug));
for (const it of old.items) for (const s of it.topics) if (enabled.some((t) => t.slug === s)) add(it.id, s);

const wanted = args.topics?.split(',');
const scan = args.ids ? [] : enabled.filter((t) => !wanted || wanted.includes(t.slug));
const found = new Set<number>(args.ids ? args.ids.split(',').map(Number) : wanted ? [] : USED_IDS);
await pool(scan, 3, async (t) => {
  try {
    const ids = idsFromPage(await fetchText(SITE + t.slug));
    if (!ids.length) throw new Error('sahifada jadval havolasi topilmadi');
    for (const set of membership.values()) set.delete(t.slug);
    for (const id of ids) {
      add(id, t.slug);
      found.add(id);
    }
    console.log(`${t.slug}: ${ids.length} ta jadval`);
  } catch (e) {
    problems.push({ id: null, topic: t.slug, message: message(e) });
    for (const it of old.items) if (it.topics.includes(t.slug)) found.add(it.id);
  }
});

// 2. Jadvallarni yuklash, tozalash, tekshirish
const changed: number[] = [];
await pool([...found].sort((a, b) => a - b), 4, async (id) => {
  try {
    const next = normalise(JSON.parse(await fetchText(datasetUrl(id))), id);
    const before = await readFile(file(id), 'utf8').catch(() => null);
    const bad = rejectReason(next, before ? (JSON.parse(before) as Dataset) : null);
    if (bad) throw new Error(bad);
    const text = JSON.stringify(next);
    if (text !== before) {
      await writeFile(file(id), text);
      changed.push(id);
    }
  } catch (e) {
    problems.push({ id, message: message(e) });
  }
});

// 3. Katalog
const items: CatalogItem[] = [];
for (const id of new Set([...membership.keys(), ...found])) {
  const d = await readJson<Dataset>(file(id));
  const topics = [...(membership.get(id) ?? [])].sort();
  if (!d || (!topics.length && !USED_IDS.includes(id))) continue;
  const codes = new Set(d.rows.map((r) => r.c));
  items.push({
    id, topics, title: d.title, unit: d.unit, freq: d.freq, modified: d.modified, rows: d.rows.length,
    from: d.periods[0]!, to: d.periods.at(-1)!, regions: REGION_CODES.filter((c) => codes.has(c)).length >= 12,
  });
}
items.sort((a, b) => a.id - b.id);
changed.sort((a, b) => a - b);
problems.sort((a, b) => (a.id ?? 0) - (b.id ?? 0));

const catalog: Catalog = { topics: enabled.map(({ slug, name }) => ({ slug, name })), items };
const status: Status = { checkedAt: new Date().toISOString(), total: items.length, changed, problems };
await writeFile(new URL('catalog.json', OUT), JSON.stringify(catalog));
await writeFile(new URL('status.json', OUT), JSON.stringify(status, null, 1) + '\n');

console.log(`Tekshirildi: ${found.size}, o‘zgardi: ${changed.length}, muammo: ${problems.length}, katalogda: ${items.length}`);
for (const p of problems.slice(0, 40)) console.log(`  ! ${p.topic ?? p.id}: ${p.message}`);

// Dashboard jadvallarining yarmidan ko‘pi olinmasa, bu tasodif emas: ish xato bilan tugasin
const failedDash = problems.filter((p) => p.id !== null && USED_IDS.includes(p.id)).length;
if (failedDash > USED_IDS.length / 2) process.exitCode = 1;
