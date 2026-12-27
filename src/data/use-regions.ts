import { useMemo } from 'react';
import { COUNTRY, IDS, REGION_CODES } from './ids.ts';
import { regionYears, type Field, type RegionYear } from './indicators.ts';
import { useDatasets, type Loaded } from './load.ts';

const { gdpQuarterly: _q, gva: _g, cpiMonthly: _c, investmentGrowth: _i, ...REGION_IDS } = IDS;

export interface Regions {
  all: RegionYear[];
  /** Hudud qiymatlari: kalit — yil. */
  line: (code: string, field: Field) => Map<string, number>;
  /** Yil bo‘yicha hududlar qiymati (respublikasiz). */
  byRegion: (field: Field, year: number) => Map<string, number>;
  /** Ko‘rsatkich mavjud yillar, eskidan yangiga. */
  years: (field: Field) => number[];
}

/** Hududiy yillik ko‘rsatkichlar: 10 ta jadvaldan bir marta hisoblanadi. */
export function useRegions(): Loaded<Regions> {
  const loaded = useDatasets(REGION_IDS);
  const data = loaded.status === 'ok' ? loaded.data : null;
  const regions = useMemo<Regions | null>(() => {
    if (!data) return null;
    const all = regionYears(data, [COUNTRY, ...REGION_CODES]);
    return {
      all,
      line: (code, field) => new Map(all.flatMap((r) => (r.code === code && r[field] !== null ? [[String(r.year), r[field]] as const] : []))),
      byRegion: (field, year) => new Map(all.flatMap((r) => (r.year === year && r.code !== COUNTRY && r[field] !== null ? [[r.code, r[field]] as const] : []))),
      years: (field) => [...new Set(all.flatMap((r) => (r[field] !== null ? [r.year] : [])))],
    };
  }, [data]);
  return regions ? { status: 'ok', data: regions } : (loaded as Exclude<typeof loaded, { status: 'ok' }>);
}
