import type { Dataset } from './types.ts';

export interface Point { period: string; value: number }

/** Qator qiymatlari, bo‘sh davrlarsiz. `shift` — indeksdan 100 ayirish uchun. */
export function series(d: Dataset, code: string, shift = 0): Point[] {
  const row = d.rows.find((r) => r.c === code);
  return d.periods.flatMap((period, j) => {
    const v = row?.v[j];
    return v == null ? [] : [{ period, value: v + shift }];
  });
}

/** Yillik inflyatsiya: ketma-ket 12 ta oylik indeks ko‘paytmasi. */
export function yearOnYear(monthly: Point[]): Point[] {
  return monthly.slice(11).map((p, i) => ({
    period: p.period,
    value: (monthly.slice(i, i + 12).reduce((a, m) => a * (m.value / 100), 1) - 1) * 100,
  }));
}

/** `from` oyidagi summa oxirgi oy narxlarida qanchaga teng. */
export function priceFactor(monthly: Point[], from: string): number {
  return monthly.filter((m) => m.period > from).reduce((a, m) => a * (m.value / 100), 1);
}
