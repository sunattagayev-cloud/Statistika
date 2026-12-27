import type { Dataset, L4, Lang } from '../data/types.ts';
import { L } from '../i18n/cyr.ts';

/** O‘lchov birligi: qiymat × mult = asosiy birlikdagi son (so‘m, kishi, tonna…). */
export interface Unit {
  mult: number;
  /** Asosiy birlik yozuvi; bo‘sh bo‘lishi mumkin. */
  base: L4;
  /** pct — foiz; rate — nisbat (1000 aholiga…), qisqartirilmaydi; amount — hajm, ming/mln/mlrd qilib ko‘rsatiladi. */
  kind: 'pct' | 'rate' | 'amount';
}

const NONE = L('', '', '');
const U = {
  soum: L('so‘m', 'сум', 'soums'), soumKg: L('so‘m/kg', 'сум/кг', 'soums/kg'), usd: L('AQSH dollari', 'долл. США', 'US dollars', 'АҚШ доллари'),
  people: L('kishi', 'чел.', 'people'), piece: L('ta', 'ед.', ''), tonne: L('tonna', 'т', 'tonnes'), tkm: L('t·km', 'т·км', 't·km'), pkm: L('yo‘lovchi·km', 'пасс.·км', 'passenger-km'),
  kwh: L('kVt·soat', 'кВт·ч', 'kWh'), mw: L('MVt', 'МВт', 'MW'), gcal: L('Gkal', 'Гкал', 'Gcal'), m3: L('m³', 'м³', 'm³'), m2: L('m²', 'м²', 'm²'), km: L('km', 'км', 'km'), km2: L('km²', 'км²', 'km²'),
  ha: L('gektar', 'га', 'ha'), kg: L('kg', 'кг', 'kg'), copy: L('nusxa', 'экз.', 'copies'), visit: L('tashrif', 'посещ.', 'visits'), seat: L('o‘rin', 'мест', 'places'), hour: L('kishi·soat', 'чел.·ч', 'person-hours'),
  toe: L('t.n.e.', 'т н.э.', 'toe'), year: L('yil', 'лет', 'years'), age: L('yosh', 'лет', 'years'), density: L('kishi/km²', 'чел./км²', 'people/km²'), promille: L('‰', '‰', '‰'),
};
const RULES: [RegExp, Unit['kind'], L4][] = [
  [/1 kg/, 'rate', U.soumKg], [/foiz|%|salmoq/, 'pct', NONE], [/promille/, 'rate', U.promille], [/1 kv\. ?km/, 'rate', U.density],
  [/so‘m/, 'amount', U.soum], [/aqsh/, 'amount', U.usd], [/neft ekvivalenti/, 'rate', U.toe], [/kishi soat/, 'amount', U.hour], [/kvt soat/, 'amount', U.kwh], [/mvt/, 'rate', U.mw], [/gkal/, 'amount', U.gcal],
  [/t(onna)?-km/, 'amount', U.tkm], [/yo‘lovchi-km|pass\.? ?km/, 'amount', U.pkm], [/m³/, 'amount', U.m3], [/ming kv\. ?km/, 'amount', U.km2], [/kv\. ?m|metr kvadrat/, 'amount', U.m2], [/kilometr/, 'amount', U.km],
  [/gektar/, 'amount', U.ha], [/tonna|\.t$/, 'amount', U.tonne], [/^kg$/, 'amount', U.kg], [/nusxa/, 'amount', U.copy], [/tashrif|qatnov/, 'amount', U.visit], [/o‘rin|yotoq/, 'amount', U.seat],
  [/^yosh$/, 'rate', U.age], [/^yil$/, 'rate', U.year], [/kishi|yo‘lovchi/, 'amount', U.people], [/birlik|dona|soni|raqam|^ming$|^mln/, 'amount', U.piece],
];
/** Manbada birligi yozilmagan yoki xato yozilgan jadvallar. */
const FIX: Record<number, string> = {
  2821: 'mln. so‘m', // manbada "mlrd", lekin sonlar 2699-jadval bilan bir xil (mln)
  2732: 'birlik', // manbada "kishi", aslida tashkilotlar soni
  1577: 'foiz', // manbada "salmoq ulushi", aslida narx indeksi
  1251: 'birlik', 1402: 'kishi', 3260: 'kishi', 3490: 'kishi',
};

export function parseUnit(d: Pick<Dataset, 'id' | 'unit'>): Unit {
  const s = (FIX[d.id] ?? d.unit.uz).toLowerCase();
  const perPopulation = /\d[\d ]*(ta )?.*(aholiga|ayollarga|tug‘ilganga)|bir ayolga/.test(s) && !/foiz|%/.test(s);
  if (perPopulation) return { mult: 1, base: d.unit, kind: 'rate' };
  const rule = RULES.find(([re]) => re.test(s));
  if (!rule) return { mult: 1, base: d.unit, kind: 'rate' };
  if (s === 'salmoq ulushi') return { mult: 100, base: NONE, kind: 'pct' }; // vaznlar 0–1 oraliqda berilgan
  const [, kind, base] = rule;
  const mult = kind === 'pct' || base === U.soumKg ? 1 : /mlrd|milliard/.test(s) ? 1e9 : /mln|million/.test(s) ? 1e6 : /(^|[\s,;])ming/.test(s) ? 1e3 : 1;
  return { mult, base, kind };
}

const SCALES: [number, L4][] = [
  [1e12, L('trln', 'трлн', 'trn')], [1e9, L('mlrd', 'млрд', 'bn')], [1e6, L('mln', 'млн', 'mln')], [1e3, L('ming', 'тыс.', 'thousand')],
];
export interface Scale { div: number; digits: number; /** "mln", "ming" — asosiy birliksiz. */ prefix: (l: Lang) => string; label: (l: Lang) => string }

/** Eng katta qiymatga qarab qulay masshtab: 2126818600000000 so‘m → 2 126,8 trln so‘m. */
export function scaleFor(unit: Unit, max: number): Scale {
  const m = Math.abs(max);
  const step = unit.kind === 'amount' ? SCALES.find(([v]) => m >= (v === 1e3 ? 1e4 : v)) : undefined;
  const div = step?.[0] ?? 1;
  const top = m / div;
  const digits = m === 0 ? 0 : unit.kind === 'pct' ? (top < 1 ? 2 : 1) : top >= 1000 && unit.kind === 'amount' ? (div === 1 ? 0 : 1) : top >= 1000 ? 0 : top >= 10 ? 1 : top >= 1 ? 2 : 3;
  return { div, digits: div === 1 && unit.kind === 'amount' && m >= 100 ? 0 : digits, prefix: (l) => step?.[1][l] ?? '', label: (l) => [step?.[1][l], unit.base[l]].filter(Boolean).join(' ') };
}
