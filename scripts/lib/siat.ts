import type { DataRow, Dataset, L4, Lang } from '../../src/data/types.ts';

export const SITE = 'https://stat.uz/uz/rasmiy-statistika/';
export const API = 'https://api.siat.stat.uz/media/uploads/sdmx/';
export const datasetUrl = (id: number) => `${API}sdmx_data_${id}.json`;

/** Mavzu sahifasidagi barcha jadval raqamlari (`sdmx_data_<ID>` havolalaridan). */
export function idsFromPage(html: string): number[] {
  return [...new Set([...html.matchAll(/sdmx_data_(\d+)\./g)].map((m) => Number(m[1])))].sort((a, b) => a - b);
}

// ---- Matnni tozalash: manbada lotin so‘zlar ichida kirill harflari va turli xil tutuq belgilari uchraydi
const CYR = 'аеорсухАЕОРСУХКМТВН';
const LAT = 'aeopcyxAEOPCYXKMTBH';
const toLat = new Map([...CYR].map((c, i) => [c, LAT[i]!]));
const toCyr = new Map([...LAT].map((c, i) => [c, CYR[i]!]));
const APO = "['`´ʻʼ‘’]";

const base = (s: unknown) => String(s ?? '').replace(/\s+/g, ' ').trim().replace(/^"\s*([^"]*?)\s*"$/, '$1');

export function cleanUz(s: unknown): string {
  return base(s)
    .replace(/[A-Za-z\u0400-\u04FF]+/g, (w) => (/[A-Za-z]/.test(w) && /[\u0400-\u04FF]/.test(w) ? [...w].map((c) => toLat.get(c) ?? c).join('') : w))
    .replace(new RegExp(`([oOgG])${APO}`, 'g'), '$1‘')
    .replace(new RegExp(`([A-Za-z])${APO}(?=[A-Za-z])`, 'g'), (m, a: string) => (/[oOgG]/.test(a) ? m : `${a}’`));
}

export function cleanCyr(s: unknown): string {
  return base(s).replace(/[A-Za-z\u0400-\u04FF]+/g, (w) => {
    const cyr = (w.match(/[\u0400-\u04FF]/g) ?? []).length;
    return cyr > 0 && cyr < w.length ? [...w].map((c) => toCyr.get(c) ?? c).join('') : w;
  });
}

const l4 = (o: Record<string, unknown>, key: (l: Lang) => string): L4 => {
  const uz = cleanUz(o[key('uz')]);
  const ru = cleanCyr(o[key('ru')]);
  const en = base(o[key('en')]);
  return { uz: uz || ru || en, uzc: cleanCyr(o[key('uzc')]) || uz, ru: ru || uz, en: en || ru || uz };
};

// ---- Davrlar
const PERIOD = /^(\d{4})(?:-?(Q[1-4]|M\d{2}|H[12]))?$/i;
export const isPeriod = (k: string) => PERIOD.test(k);

export function sortPeriods(keys: string[]): string[] {
  const known = keys.filter(isPeriod).sort((a, b) => a.localeCompare(b, 'en'));
  return [...known, ...keys.filter((k) => !isPeriod(k))];
}

export function parseValue(x: unknown): number | null {
  if (typeof x === 'number') return Number.isFinite(x) ? +x.toFixed(6) : null;
  if (typeof x !== 'string') return null;
  const s = x.replace(/[\s\u00a0\u202f]/g, '').replace(',', '.');
  if (!/^-?\d+(\.\d+)?$/.test(s)) return null;
  return +Number(s).toFixed(6);
}

type Meta = Record<string, unknown>;
const EMPTY: L4 = { uz: '', uzc: '', ru: '', en: '' };

/** stat.uz JSON javobini saytning ixcham formatiga o‘tkazadi. */
export function normalise(raw: unknown, id: number): Dataset {
  const root = (Array.isArray(raw) ? raw[0] : raw) as { metadata?: Meta[]; data?: Record<string, unknown>[] } | undefined;
  if (!root || !Array.isArray(root.data)) throw new Error('kutilmagan JSON tuzilishi: "data" yo‘q');
  const meta = root.metadata ?? [];
  const isUrl = (m: Meta) => /^https?:/.test(base(m['value_uz']));
  const find = (re: RegExp, ok: (m: Meta) => boolean = () => true) => meta.find((m) => re.test(base(m['name_en'])) && base(m['value_uz']) !== '' && ok(m));
  const text = (re: RegExp, ok?: (m: Meta) => boolean): L4 => {
    const m = find(re, ok);
    return m ? l4(m, (l) => `value_${l}`) : { ...EMPTY };
  };

  const keys = new Set<string>();
  for (const r of root.data) for (const k of Object.keys(r)) if (k !== 'Code' && !k.startsWith('Klassifikator')) keys.add(k);
  let periods = sortPeriods([...keys]);

  let rows: DataRow[] = root.data.map((r, i) => ({
    c: base(r['Code'] ?? i + 1),
    n: l4(r, (l) => (l === 'uz' ? 'Klassifikator' : `Klassifikator_${l}`)),
    v: periods.map((p) => parseValue(r[p])),
  }));

  // butunlay bo‘sh ustun va qatorlar saqlanmaydi
  const used = periods.map((_, j) => rows.some((r) => r.v[j] !== null));
  periods = periods.filter((_, j) => used[j]);
  rows = rows.map((r) => ({ ...r, v: r.v.filter((_, j) => used[j]) })).filter((r) => r.v.some((x) => x !== null));

  return {
    id,
    code: base(find(/identification number/i)?.['value_uz']),
    title: text(/^indicator name/i),
    unit: text(/^unit of measurement/i),
    freq: text(/^(frequency|periodicity)/i),
    note: text(/^note$/i),
    method: text(/^(calculation method|brief description)/i, (m) => !isUrl(m)),
    source: text(/^primary source/i),
    dept: text(/^name of .*department/i),
    published: base(find(/first publication/i)?.['value_uz']),
    modified: base(find(/last modified/i)?.['value_uz']),
    periods,
    rows,
  };
}
