import { COUNTRY, REGION_CODES } from '../data/ids.ts';
import type { DataRow, Dataset, L4, Lang } from '../data/types.ts';
import { L } from '../i18n/cyr.ts';
import { CPI_NAMES, REGION_NAMES, SECTOR_NAMES } from '../i18n/names.ts';
import type { Spec, Transform } from './spec.ts';
import { parseUnit, type Unit } from './unit.ts';

export interface Line { key: string; name: string; values: Map<string, number> }

/** Grafiklar uchun yagona ko‘rinish: davrlar × qatorlar, bitta birlikda. */
export interface Cube {
  kind: 'regions' | 'world' | 'rows' | 'parts' | 'lines';
  periods: string[];
  lines: Line[];
  /** Respublika yoki jami qator (grafikda taqqoslash uchun). */
  total: Line | null;
  unit: Unit;
  /** Qiymatlar o‘sishni bildiradi (indeks − 100, o‘zgarish): ishora bilan yoziladi. */
  signed: boolean;
  /** Ma’lumot tanlangan hududga moslashadi. */
  regional: boolean;
  ids: number[];
}

const REPUBLIC = L('Respublika', 'Республика', 'Republic');
export const PCT: Unit = { mult: 1, base: { uz: '', uzc: '', ru: '', en: '' }, kind: 'pct' };

const INDEX_TITLE = /o‘sish sur|o‘sishi|indeks|deflyator|o‘zgarishi$/i;
/** Jadval "100 = o‘zgarishsiz" indeksimi? */
export function isIndex(d: Dataset): boolean {
  if (!INDEX_TITLE.test(d.title.uz) || /salmoq|tarkibi|ulush/i.test(d.title.uz)) return false;
  const all = d.rows.flatMap((r) => r.v.filter((v) => v !== null)).sort((a, b) => a - b);
  const mid = all[all.length >> 1] ?? 0;
  return mid > 80 && mid < 140;
}
export const isRegional = (d: Dataset) => {
  const codes = new Set(d.rows.map((r) => r.c));
  return REGION_CODES.filter((c) => codes.has(c)).length >= 12;
};
export const isWorld = (d: Dataset) => /mamlakat|davlat/i.test(d.title.uz) && d.rows.filter((r) => /^\d{3}$/.test(r.c)).length >= 20;

const TOTAL_CODES = new Set([COUNTRY, 'jami', '1000', '9900', '9901', 'B, C, D, E']);
export const totalRow = (d: Dataset): DataRow | undefined => d.rows.find((r) => TOTAL_CODES.has(r.c));

const sentence = (s: string) => {
  const t = s.replace(/^[\s–-]+|[\s:;,–-]+$/g, '').replace(/^(jumladan|shu jumladan|в том числе|including)[:,]?\s*/i, '');
  const x = t.length > 3 && t === t.toUpperCase() && !/^(AQSH|АҚШ|США)$/.test(t) ? t.toLowerCase() : t;
  return x.charAt(0).toUpperCase() + x.slice(1);
};
export function rowName(d: Dataset, r: DataRow, lang: Lang): string {
  const known = (r.c === COUNTRY ? REPUBLIC : REGION_NAMES[r.c]) ?? (/^[A-S]$/.test(r.c) ? SECTOR_NAMES[r.c] : undefined) ?? (d.id === 1286 || d.id === 1288 ? CPI_NAMES[r.c] : undefined);
  return known?.[lang] ?? sentence(r.n[lang]);
}

// ---- vaqt bo‘yicha amallar
/** "2026-M11" → "2025-M11" */
export const yearBefore = (p: string) => String(Number(p.slice(0, 4)) - 1) + p.slice(4);
const freqOf = (periods: string[]) => (periods.at(-1)?.[5] === 'M' ? 12 : periods.at(-1)?.[5] === 'Q' ? 4 : 1);

export function apply(values: Map<string, number>, tr: Transform | undefined, periods: string[]): Map<string, number> {
  if (!tr) return values;
  const out = new Map<string, number>();
  if (tr === 'index') for (const [p, v] of values) if (v !== 0) out.set(p, v - 100); // 0 — e’lon qilinmagan
  if (tr === 'change') {
    for (const [p, v] of values) {
      const before = values.get(yearBefore(p));
      if (before) out.set(p, (v / before - 1) * 100);
    }
  }
  if (tr === 'chain') {
    // davriy indekslar ko‘paytmasi: bir yillik o‘zgarish
    const n = freqOf(periods);
    const ps = periods.filter((p) => values.has(p));
    ps.forEach((p, i) => {
      if (i >= n - 1) out.set(p, (ps.slice(i - n + 1, i + 1).reduce((a, q) => a * (values.get(q)! / 100), 1) - 1) * 100);
    });
  }
  if (tr === 'flow') {
    // yil boshidan jamlangan qiymatdan alohida oy yoki chorak
    for (const [p, v] of values) {
      const i = Number(p.slice(6));
      const before = i > 1 ? values.get(`${p.slice(0, 6)}${String(i - 1).padStart(p.length - 6, '0')}`) : 0;
      // manba oldingi oyni kamaytirib qayta hisoblagan bo‘lsa, ayirma manfiy chiqadi — bunday oy ko‘rsatilmaydi
      if (before !== undefined && v >= before) out.set(p, v - before);
    }
  }
  return out;
}

/** Hamma qatorda 0 yoki bo‘sh bo‘lgan davrlar hali e’lon qilinmagan hisoblanadi. */
const livePeriods = (d: Dataset) => {
  const has = d.periods.map((_, j) => d.rows.some((r) => r.v[j]));
  const live = has.some(Boolean) ? d.periods.filter((_, j) => has[j]) : d.periods;
  // yillik jadvalga qo‘shib qo‘yilgan joriy yil choragi to‘liq yillar bilan taqqoslanmaydi
  const annual = live.filter((p) => p.length === 4);
  return annual.length > live.length / 2 ? annual : live;
};
function valuesOf(d: Dataset, r: DataRow | undefined, live: Set<string>, mult: number): Map<string, number> {
  return new Map(d.periods.flatMap((p, j) => (r?.v[j] == null || !live.has(p) ? [] : [[p, r.v[j]! * mult] as const])));
}

export interface Ctx { lang: Lang; region: string }
type Bag = Record<number, Dataset>;

/** Spetsifikatsiya va yuklangan jadvallardan kub yasaydi. */
export function buildCube(spec: Spec, bag: Bag, { lang, region }: Ctx): Cube {
  const signed = !!spec.tr && spec.tr !== 'flow';
  const wrap = (kind: Cube['kind'], lines: Line[], total: Line | null, unit: Unit, regional: boolean, ids: number[]): Cube => {
    const seen = new Set([...lines, ...(total ? [total] : [])].flatMap((l) => [...l.values.keys()]));
    // bir nechta jadvaldan yig‘ilgan tarkib faqat hamma qismi bor davrlarda ko‘rsatiladi
    const common = [...seen].filter((p) => lines.every((l) => l.values.has(p)));
    const periods = (spec.items && kind !== 'lines' && common.length ? common : [...seen]).sort();
    return { kind, periods, lines, total, unit: signed ? PCT : unit, signed, regional, ids };
  };
  /** Bitta jadvaldan bitta qator: aniq kod, tanlangan hudud yoki jami. */
  const one = (id: number, row?: string) => {
    const d = bag[id]!;
    const regional = row === undefined && isRegional(d);
    const r = d.rows.find((x) => x.c === (row ?? (regional ? region : '')) ) ?? (row === undefined ? (totalRow(d) ?? d.rows[0]) : undefined);
    const unit = parseUnit(d);
    const live = livePeriods(d);
    return { d, r, unit, regional, values: apply(valuesOf(d, r, new Set(live), unit.mult), spec.tr, live) };
  };

  if (spec.items) {
    const items = spec.items!.map((it) => ({ it, ...one(it.id, it.row) }));
    const lines = items.map(({ it, values }, i) => ({ key: `${it.id}-${it.row ?? i}`, name: it.name[lang], values }));
    const solo = spec.kind === 'lines' && items.length === 1 && items[0]!.regional && region !== COUNTRY ? items[0]! : null;
    const total = solo
      ? { key: COUNTRY, name: REPUBLIC[lang], values: apply(valuesOf(solo.d, solo.d.rows.find((r) => r.c === COUNTRY), new Set(livePeriods(solo.d)), solo.unit.mult), spec.tr, solo.d.periods) }
      : null;
    // hajm (mlrd so‘m) hudud va respublika uchun taqqoslanmaydi, faqat nisbat va foizlar
    const comparable = total && (signed || items[0]!.unit.kind !== 'amount' || /jon boshiga|o‘rtacha/i.test(solo!.d.title.uz));
    return wrap(spec.kind, lines.filter((l) => l.values.size), comparable ? total : null, items[0]!.unit, items.every((x) => x.regional), [...new Set(items.map((x) => x.it.id))]);
  }

  const d = bag[spec.id!]!;
  let unit = parseUnit(d);
  const live = livePeriods(d);
  const set = new Set(live);
  const named = (r: DataRow): Line => ({ key: r.c, name: rowName(d, r, lang), values: apply(valuesOf(d, r, set, unit.mult), spec.tr, live) });

  if (spec.kind === 'regions') {
    let lines = d.rows.filter((r) => REGION_CODES.includes(r.c)).map(named);
    // hududlar kesimi keyinroq boshlangan jadvallarda dastlabki yillar 0 bilan to‘ldirilgan
    if (!spec.tr) for (const p of live) if (lines.every((l) => !l.values.get(p))) lines.forEach((l) => l.values.delete(p));
    let total = d.rows.filter((r) => r.c === COUNTRY).map(named)[0] ?? null;
    const ids = [d.id];
    if (spec.per) {
      const by = bag[spec.per.id]!;
      const mult = parseUnit(by).mult;
      const ratio = (l: Line): Line => {
        const row = by.rows.find((r) => r.c === l.key);
        const base = valuesOf(by, row, new Set(by.periods), mult);
        return { ...l, values: new Map([...l.values].flatMap(([p, v]) => (base.get(p) ? [[p, (v / base.get(p)!) * spec.per!.scale] as const] : []))) };
      };
      lines = lines.map(ratio);
      total = total && ratio(total);
      unit = { mult: 1, base: spec.per.unit, kind: spec.per.pct ? 'pct' : 'rate' };
      ids.push(by.id);
    }
    return wrap('regions', lines.filter((l) => l.values.size), total, unit, false, ids);
  }
  if (spec.kind === 'world') return wrap('world', d.rows.filter((r) => /^\d{3}$/.test(r.c)).map(named).filter((l) => l.values.size), null, unit, false, [d.id]);

  if (spec.kind === 'parts' && spec.groups) {
    const lines: Line[] = spec.groups.map((g) => {
      const sum = new Map<string, number>();
      for (const r of d.rows) if (g.rows.includes(r.c)) for (const [p, v] of valuesOf(d, r, set, unit.mult)) sum.set(p, (sum.get(p) ?? 0) + v);
      return { key: g.rows.join(), name: g.name[lang], values: sum };
    });
    const ids = [d.id];
    if (spec.rest) {
      const t = one(spec.rest.id, spec.rest.row);
      ids.push(spec.rest.id);
      lines.push({ key: 'rest', name: spec.rest.name[lang], values: new Map([...t.values].flatMap(([p, v]) => (set.has(p) ? [[p, Math.max(0, v - lines.reduce((a, l) => a + (l.values.get(p) ?? 0), 0))] as const] : []))) });
    }
    return wrap('parts', lines, null, unit, false, ids);
  }

  // rows / parts: bitta jadvalning toifalari
  const total = totalRow(d);
  const keep = (r: DataRow) => (spec.only ? spec.only.includes(r.c) : r !== total) && !spec.skip?.includes(r.c);
  const rows = d.rows.filter(keep);
  const lines = (spec.only ? spec.only.flatMap((c) => rows.filter((r) => r.c === c)) : rows).map(named).filter((l) => l.values.size);
  return wrap(spec.kind, lines, total && !spec.only ? named(total) : null, unit, false, [d.id]);
}

/** Jadval qatorlari jami qatorga qo‘shiladimi (treemap va ulush uchun)? */
export function isAdditive(d: Dataset): boolean {
  if (parseUnit(d).kind !== 'amount' || isIndex(d)) return false;
  const total = totalRow(d);
  const j = d.periods.length - 1;
  if (!total?.v[j]) return false;
  const sum = d.rows.reduce((a, r) => a + (r === total ? 0 : (r.v[j] ?? 0)), 0);
  return Math.abs(sum / total.v[j]! - 1) < 0.03;
}

/** Jadval uchun mos spetsifikatsiya (qo‘lda tanlanmagan jadvallarga). */
export function autoSpec(d: Dataset, title: L4 = d.title): Spec {
  const tr = isIndex(d) ? ('index' as const) : undefined;
  if (isRegional(d)) return { kind: 'regions', id: d.id, title, tr };
  if (isWorld(d)) return { kind: 'world', id: d.id, title, tr };
  if (d.rows.length === 1) return { kind: 'lines', items: [{ id: d.id, row: d.rows[0]!.c, name: title }], title, tr };
  return { kind: isAdditive(d) ? 'parts' : 'rows', id: d.id, title, tr };
}
