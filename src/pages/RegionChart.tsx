import { useApp } from '../app-context.ts';
import { color, Legend, MUTED } from '../charts/common.tsx';
import { XYChart } from '../charts/XYChart.tsx';
import { COUNTRY } from '../data/ids.ts';
import type { Field } from '../data/indicators.ts';
import type { Regions } from '../data/use-regions.ts';

interface Props {
  data: Regions;
  field: Field;
  bars?: boolean;
  /** Tanlangan hudud yonida respublika chizig‘ini ham ko‘rsatish. */
  compare?: boolean;
  zero?: boolean;
  format: (v: number) => string;
  barLabel?: (v: number) => string;
  title?: (k: string) => string;
}

/** Tanlangan hudud (kerak bo‘lsa respublika bilan taqqoslab) bo‘yicha yillik grafik. */
export function RegionChart({ data, field, bars, compare, zero, format, barLabel, title }: Props) {
  const { t, route, regionName } = useApp();
  const both = compare && route.region !== COUNTRY;
  const series = [{ name: regionName(), color: color(0), type: bars ? ('bar' as const) : ('line' as const), values: data.line(route.region, field) }];
  const national = { name: t('republic'), color: MUTED, type: 'line' as const, muted: true, values: data.line(COUNTRY, field) };
  return (
    <>
      {both && <Legend items={[{ name: regionName(), color: color(0) }, { name: t('republic'), color: MUTED }]} />}
      <XYChart x={data.years(field).map(String)} series={both ? [...series, national] : series} format={format} barLabel={barLabel} title={title} zero={zero} />
    </>
  );
}
