import type { Format } from '../i18n/format.ts';
import type { Lang } from '../data/types.ts';
import type { Cube, Line } from './cube.ts';
import { scaleFor } from './unit.ts';

export interface Num {
  /** Masshtablangan son, birliksiz. */
  short: (v: number) => string;
  /** Birligi bilan to‘liq yozuv; juda kichik qiymat o‘z masshtabida ("15 mln"). */
  full: (v: number) => string;
  /** O‘z masshtabida, asosiy birliksiz: "20 mln", "1 mlrd" (xarita izohi). */
  brief: (v: number) => string;
  /** O‘q belgisi: qadamga kerakli kasr xonasi bilan. */
  tick: (v: number, step: number) => string;
  /** Karta sarlavhasi ostidagi birlik. */
  unit: string;
  /** Asosiy birlikdagi qiymat shunga bo‘linadi. */
  div: number;
}

/** Kub qiymatlari uchun bitta masshtab: hamma yozuvlar bir xil birlikda bo‘ladi. */
export function numbers(cube: Pick<Cube, 'unit' | 'signed'> & { lines?: Line[] }, max: number, f: Format, lang: Lang): Num {
  const s = scaleFor(cube.unit, max);
  // manbadagidan ortiq kasr yozilmaydi: 5,40 emas 5,4; 19,0 emas 19
  const values = (cube.lines?.flatMap((l) => [...l.values.values()]) ?? [max]).map((v) => Math.abs(v / s.div));
  const enough = (n: number) => values.every((v) => Math.abs(v * 10 ** n - Math.round(v * 10 ** n)) < 1e-6);
  // bitta son berilganda faqat donali sanoq butun yoziladi: "19 ta", lekin "+8,0 %"
  const trim = cube.lines || (cube.unit.kind === 'amount' && s.div === 1);
  const digits = !trim ? s.digits : Array.from({ length: s.digits }, (_, i) => i).find(enough) ?? s.digits;
  const pct = cube.unit.kind === 'pct';
  const write = cube.signed ? f.signed : f.num;
  const unit = s.label(lang);
  // uzun birlik ("100 000 aholiga nisbatan") son yonida takrorlanmaydi
  const tail = (u: string) => (u && u.length <= 18 ? `\u00a0${u}` : '');
  return {
    div: s.div,
    unit: pct ? '%' : unit,
    short: (v) => write(v / s.div, digits),
    brief: (v) => {
      const own = scaleFor(cube.unit, v);
      const x = v / own.div;
      return [f.num(x, Number.isInteger(Number(x.toPrecision(3))) ? 0 : own.digits), own.prefix(lang)].filter(Boolean).join('\u00a0');
    },
    tick: (v, step) => write(v / s.div, Math.max(0, -Math.floor(Math.log10(step / s.div) + 1e-9))),
    full: (v) => {
      if (pct) return cube.signed ? f.spct(v, digits) : f.pct(v, digits);
      const own = v && Math.abs(v / s.div) < 0.1 && s.div > 1 ? scaleFor(cube.unit, v) : null;
      return own ? f.num(v / own.div, own.digits) + tail(own.label(lang)) : write(v / s.div, digits) + tail(unit);
    },
  };
}

export const maxAbs = (cube: Cube, withTotal = true) =>
  Math.max(0, ...[...cube.lines, ...(withTotal && cube.total ? [cube.total] : [])].flatMap((l) => [...l.values.values()].map(Math.abs)));

/** "Oxirgi N yil" sozlamasi. */
export function lastYears(periods: string[], years: number): string[] {
  if (!years || !periods.length) return periods;
  const from = Number(periods.at(-1)!.slice(0, 4)) - years + 1;
  const cut = periods.filter((p) => Number(p.slice(0, 4)) >= from);
  return cut.length > 1 ? cut : periods;
}
