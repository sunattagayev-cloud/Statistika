import { COUNTRY } from './ids.ts';
import type { Dataset } from './types.ts';

/** Hudud × yil ko‘rsatkichlari; birliklar `INDICATORS` da. */
export type Field =
  | 'grp_pc' | 'grp' | 'growth' | 'inv' | 'inv_share' | 'wage' | 'unemp' | 'pop' | 'birth_rate' | 'death_rate'
  | 'pop_mln' | 'births' | 'deaths' | 'natural';
export type RegionYear = { code: string; year: number } & Record<Field, number | null>;

export type RegionSources = Record<
  'grp' | 'grpGrowth' | 'grpPerCapita' | 'population' | 'investment' | 'wages' | 'unemployed' | 'labourForce' | 'births' | 'deaths',
  Dataset
>;

const cell = (d: Dataset) => {
  const col = new Map(d.periods.map((p, j) => [p, j]));
  const row = new Map(d.rows.map((r) => [r.c, r.v]));
  return (code: string, period: number | string): number => row.get(code)?.[col.get(String(period)) ?? -1] ?? NaN;
};
const ok = (x: number) => (Number.isFinite(x) ? x : null);

/** Barcha hududlar bo‘yicha yillik ko‘rsatkichlar. Nisbat va koeffitsiyentlar shu yerda hisoblanadi. */
export function regionYears(s: RegionSources, codes: string[]): RegionYear[] {
  const G = cell(s.grp), R = cell(s.grpGrowth), C = cell(s.grpPerCapita), P = cell(s.population), I = cell(s.investment);
  const W = cell(s.wages), U = cell(s.unemployed), F = cell(s.labourForce), B = cell(s.births), D = cell(s.deaths);
  const years = [...new Set(Object.values(s).flatMap((d) => d.periods))].filter((p) => /^\d{4}$/.test(p)).map(Number).sort((a, b) => a - b);
  return codes.flatMap((code) =>
    years.map((year) => {
      const avg = (P(code, year) + P(code, year + 1)) / 2; // o‘rtacha yillik aholi, ming kishi
      const [b, d] = [B(code, year), D(code, year)];
      return {
        code, year,
        grp: ok(G(code, year) / 1000),
        growth: ok(R(code, year) - 100),
        grp_pc: ok(C(code, year) / 1000),
        inv: ok(I(code, year) / 1000),
        inv_share: ok((I(code, year) / G(code, year)) * 100),
        wage: ok(W(code, year) / 1e6),
        unemp: ok((U(code, year) / F(code, year)) * 100),
        pop: ok(P(code, year)),
        pop_mln: ok(P(code, year) / 1000),
        births: ok(b / 1000),
        deaths: ok(d / 1000),
        natural: ok((b - d) / 1000),
        birth_rate: ok(b / avg),
        death_rate: ok(d / avg),
      };
    }),
  );
}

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

export interface Structure { year: number; srv: number; ind: number; agr: number; con: number; tax: number }

/** YaIM tarkibi, %. Sof soliqlar = YaIM − barcha tarmoqlar yig‘indisi. */
export function structure(gva: Dataset, grp: Dataset): Structure[] {
  const gdp = cell(grp);
  return gva.periods.flatMap((p, j) => {
    const total = gdp(COUNTRY, p);
    if (!Number.isFinite(total)) return [];
    const share = (codes: string) => (gva.rows.filter((r) => codes.includes(r.c)).reduce((a, r) => a + (r.v[j] ?? 0), 0) / total) * 100;
    const agr = share('A'), ind = share('BCDE'), con = share('F'), srv = share('GHIJKLMNOPQRS');
    return [{ year: Number(p), agr, ind, con, srv, tax: 100 - agr - ind - con - srv }];
  });
}

/** Tarmoqlarning YaIMdagi ulushi, kamayish tartibida. */
export function sectorShares(gva: Dataset, grp: Dataset, year: number): { code: string; value: number }[] {
  const j = gva.periods.indexOf(String(year));
  const total = cell(grp)(COUNTRY, year);
  return gva.rows
    .flatMap((r) => (r.v[j] == null ? [] : [{ code: r.c, value: (r.v[j]! / total) * 100 }]))
    .sort((a, b) => b.value - a.value);
}
