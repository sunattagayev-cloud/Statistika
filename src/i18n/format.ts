import type { Lang } from '../data/types.ts';

const MONTHS: Record<Lang, string[]> = {
  uz: 'yanvar fevral mart aprel may iyun iyul avgust sentyabr oktyabr noyabr dekabr'.split(' '),
  uzc: 'январь февраль март апрель май июнь июль август сентябрь октябрь ноябрь декабрь'.split(' '),
  ru: 'январь февраль март апрель май июнь июль август сентябрь октябрь ноябрь декабрь'.split(' '),
  en: 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' '),
};
const ROMAN = ['I', 'II', 'III', 'IV'];
const QUARTER: Record<Lang, string> = { uz: 'chorak', uzc: 'чорак', ru: 'квартал', en: 'quarter' };
const HALF: Record<Lang, string> = { uz: 'yarim yillik', uzc: 'ярим йиллик', ru: 'полугодие', en: 'half' };

/** Til bo‘yicha son va davr formatlari. */
export function formatter(lang: Lang) {
  const en = lang === 'en';
  const num = (v: number | null | undefined, digits = 1): string => {
    if (v == null || !Number.isFinite(v)) return '—';
    const [int, frac] = Math.abs(v).toFixed(digits).split('.') as [string, string | undefined];
    const body = int.replace(/\B(?=(\d{3})+$)/g, en ? ',' : '\u202f') + (frac ? (en ? '.' : ',') + frac : '');
    return (v < 0 && Number(Math.abs(v).toFixed(digits)) !== 0 ? '−' : '') + body;
  };
  const signed = (v: number | null | undefined, digits = 1) => (v != null && v > 0 && Number(v.toFixed(digits)) !== 0 ? '+' : '') + num(v, digits);
  const p = en ? '%' : '\u00a0%';
  const ofYear = (part: string, y: string) => (lang === 'uz' ? `${y}-yil ${part}` : lang === 'uzc' ? `${y} йил ${part}` : `${part} ${y}`);
  const year = (y: string | number) => (lang === 'uz' ? `${y}-yil` : lang === 'uzc' ? `${y} йил` : lang === 'ru' ? `${y} год` : String(y));

  /** "2025", "2026-Q3", "2026-M11" → o‘qiladigan ko‘rinish. */
  const period = (k: string): string => {
    const [y = k, part] = k.split('-');
    if (!/^\d{4}$/.test(y)) return k;
    if (!part) return year(y);
    const i = Number(part.slice(1)) - 1;
    if (part[0] === 'M') return ofYear(MONTHS[lang][i] ?? part, y);
    return ofYear(`${ROMAN[i] ?? part} ${part[0] === 'Q' ? QUARTER[lang] : HALF[lang]}`, y);
  };
  /** Grafik o‘qi uchun qisqa ko‘rinish: "11.26", "III.26". */
  const short = (k: string): string => {
    const [y = k, part] = k.split('-');
    if (!part || !/^\d{4}$/.test(y)) return k;
    return part[0] === 'M' ? `${part.slice(1)}.${y.slice(2)}` : `${ROMAN[Number(part.slice(1)) - 1] ?? part}.${y.slice(2)}`;
  };
  /** Yil boshidan hisoblangan chorak: "2026-Q3" → "2026-yil yanvar–sentyabr". */
  const yearToDate = (k: string) => {
    if (!/-[QM]/.test(k)) return period(k);
    const end = Number(k.slice(6)) * (k[5] === 'Q' ? 3 : 1);
    return ofYear(end === 1 ? MONTHS[lang][0]! : `${MONTHS[lang][0]}–${MONTHS[lang][end - 1]}`, k.slice(0, 4));
  };
  /** Yilsiz oy yoki chorak: "M11" → "noyabr". */
  const part = (p: string) => (p[0] === 'M' ? (MONTHS[lang][Number(p.slice(1)) - 1] ?? p) : `${ROMAN[Number(p.slice(1)) - 1] ?? p} ${QUARTER[lang]}`);
  const firstJanuary = (y: number | string) =>
    lang === 'uz' ? `${y}-yil 1-yanvar` : lang === 'uzc' ? `${y} йил 1 январь` : lang === 'ru' ? `1 января ${y}` : `1 Jan ${y}`;

  return {
    num, signed, period, short, part, year, yearToDate, firstJanuary,
    pct: (v: number | null | undefined, digits = 1) => (v == null ? '—' : num(v, digits) + p),
    spct: (v: number | null | undefined, digits = 1) => (v == null ? '—' : signed(v, digits) + p),
  };
}
export type Format = ReturnType<typeof formatter>;
