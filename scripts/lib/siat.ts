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

const base = (s: unknown) => {
  const x = String(s ?? '').replace(/\s+/g, ' ').trim();
  const quotes = x.split('"').length - 1;
  // matnni o‘rab turgan yoki juftsiz qolgan qo‘shtirnoqlar
  return quotes === 1 || (quotes === 2 && /^".*"$/.test(x)) ? x.replaceAll('"', '').trim() : x;
};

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
const PERIOD = /^\d{4}(-(Q[1-4]|M(0[1-9]|1[0-2])|H[12]))?$/;

/**
 * Ustun nomini yagona ko‘rinishga keltiradi: "2020-М12" (kirill М), "2024-M9", "2026-Q3*", "2010\n".
 * "2022.1" — Excel’dan qolgan takroriy ustun, asosiy ustunga qo‘shiladi. Davr bo‘lmasa null.
 */
export function periodKey(raw: string): string | null {
  const m = raw.trim().replace(/\*+$/, '').replace(/М/g, 'M').match(/^(\d{4})(?:\.\d)?(?:-?([QMH])(\d{1,2}))?$/i);
  if (!m) return null;
  const [, y, unit, n] = m;
  const key = unit ? `${y}-${unit.toUpperCase()}${unit.toUpperCase() === 'M' ? n!.padStart(2, '0') : Number(n)}` : y!;
  return PERIOD.test(key) ? key : null;
}

export function parseValue(x: unknown): number | null {
  if (typeof x === 'number') return Number.isFinite(x) ? +x.toFixed(6) : null;
  if (typeof x !== 'string') return null;
  const s = x.replace(/[\s\u00a0\u202f]/g, '').replace(',', '.');
  if (!/^-?\d+(\.\d+)?$/.test(s)) return null;
  return +Number(s).toFixed(6);
}

/** "20.11.2026" yoki "2026-11-20 10:00" → "2026-11-20". */
export function isoDate(x: unknown): string {
  const s = base(x);
  const dmy = s.match(/^(\d{2})[./](\d{2})[./](\d{4})/);
  return dmy ? `${dmy[3]}-${dmy[2]}-${dmy[1]}` : (s.match(/^\d{4}-\d{2}-\d{2}/)?.[0] ?? '');
}

type Meta = Record<string, unknown>;
const EMPTY: L4 = { uz: '', uzc: '', ru: '', en: '' };

/** stat.uz JSON javobini saytning ixcham formatiga o‘tkazadi. */
export function normalise(raw: unknown, id: number): Dataset {
  const root = (Array.isArray(raw) ? raw[0] : raw) as { metadata?: Meta[]; data?: Record<string, unknown>[] } | undefined;
  if (!root || !Array.isArray(root.data)) throw new Error('kutilmagan JSON tuzilishi: "data" yo‘q');
  const meta = root.metadata ?? [];
  const field = (m: Meta, l: string) => base(m[`name_${l}`]);
  const isUrl = (m: Meta) => /^https?:/.test(base(m['value_uz']));
  const filled = (m: Meta) => ['uz', 'ru', 'en', 'uzc'].some((l) => base(m[`value_${l}`]) !== '');
  // Maydon nomlari jadvaldan jadvalga farq qiladi, shuning uchun uch tilda qidiriladi
  const find = (en: RegExp, uz?: RegExp, ru?: RegExp, ok: (m: Meta) => boolean = () => true) =>
    meta.find((m) => filled(m) && ok(m) && en.test(field(m, 'en'))) ??
    meta.find((m) => filled(m) && ok(m) && (uz?.test(cleanUz(m['name_uz'])) || ru?.test(field(m, 'ru'))));
  const text = (...a: Parameters<typeof find>): L4 => {
    const m = find(...a);
    return m ? l4(m, (l) => `value_${l}`) : { ...EMPTY };
  };

  const raws = new Map<string, string[]>();
  for (const r of root.data) {
    for (const k of Object.keys(r)) {
      const p = periodKey(k);
      if (!p) continue;
      const list = raws.get(p) ?? [];
      if (!list.includes(k)) raws.set(p, [...list, k]);
    }
  }
  let periods = [...raws.keys()].sort((a, b) => a.localeCompare(b, 'en'));
  const valueAt = (r: Record<string, unknown>, p: string) => {
    for (const k of raws.get(p)!) {
      const v = parseValue(r[k]);
      if (v !== null) return v;
    }
    return null;
  };

  let rows: DataRow[] = root.data.map((r, i) => ({
    c: base(r['Code'] ?? i + 1),
    n: l4(r, (l) => (l === 'uz' ? 'Klassifikator' : `Klassifikator_${l}`)),
    v: periods.map((p) => valueAt(r, p)),
  }));

  // butunlay bo‘sh ustun va qatorlar saqlanmaydi
  const used = periods.map((_, j) => rows.some((r) => r.v[j] !== null));
  periods = periods.filter((_, j) => used[j]);
  rows = rows.map((r) => ({ ...r, v: r.v.filter((_, j) => used[j]) })).filter((r) => r.v.some((x) => x !== null));

  const title = text(/^(indicator|data ?set) name|^name of (the )?(indicator|data ?set)/i, /(to‘plami|ko‘rsatkich) nomi/i, /^(имя|название|наименование) (индикатора|показателя|набора)/i);
  if (!title.uz) throw new Error(`jadval nomi topilmadi; maydonlar: ${meta.map((m) => `${field(m, 'uz')}/${field(m, 'en')}`).join(' | ')}`);

  return {
    id,
    code: base(find(/identification number/i, /identifikatsiya raqami/i)?.['value_uz']),
    title,
    unit: text(/^unit/i, /birligi/i, /единица/i),
    freq: text(/^(frequency|periodicity)/i, /^davriyligi/i, /^периодичность/i),
    note: text(/^notes?$/i, /^izoh$/i, /^примечание$/i),
    method: text(/^(calculation method|brief description)/i, /^hisoblash (usul|metodika)/i, /^метод/i, (m) => !isUrl(m)),
    source: text(/^primary source/i, /birlamchi/i, /^первичный/i),
    dept: text(/^name of .*department/i, /^mas’ul boshqarma/i, /^ответственное управление/i, (m) => /boshqarma/i.test(base(m['value_uz'])) && !/nomi$/i.test(base(m['value_uz']))),
    published: isoDate(find(/first publication/i, /birinchi chop/i)?.['value_uz']),
    modified: isoDate(find(/last modified/i, /o‘zgartirilgan sana/i)?.['value_uz']),
    periods,
    rows,
  };
}
