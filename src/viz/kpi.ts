import type { Dataset, L4 } from '../data/types.ts';
import { buildCube, yearBefore, type Ctx, type Cube } from './cube.ts';
import type { Kpi } from './spec.ts';

export interface KpiValue {
  value: number;
  period: string;
  /** Bir yil oldingiga nisbatan: foiz yoki (points) foiz punkti. */
  delta: number | null;
  points: boolean;
  nominal: boolean;
  trend: number[];
  unit: Cube['unit'];
  /** O‘sish ko‘rsatkichi: "+" bilan yoziladi (yillik inflyatsiyada "+" ortiqcha). */
  signed: boolean;
  regional: boolean;
}

export function kpiValue(kpi: Pick<Kpi, 'id' | 'row' | 'tr' | 'ytd'>, d: Dataset, ctx: Ctx, name: L4 = d.title): KpiValue | null {
  const cube = buildCube({ kind: 'lines', title: name, items: [{ id: kpi.id, row: kpi.row, name }], tr: kpi.tr }, { [kpi.id]: d }, ctx);
  const values = cube.lines[0]?.values;
  const period = values && [...values.keys()].sort().at(-1);
  if (!values || !period) return null;
  const value = values.get(period)!;
  const before = values.get(yearBefore(period));
  const points = cube.unit.kind === 'pct';
  return {
    value, period, points,
    delta: before === undefined ? null : points ? value - before : before > 0 && value >= 0 ? (value / before - 1) * 100 : null,
    nominal: cube.unit.base.uz === 'so‘m',
    // yil boshidan jamlangan sonlar faqat boshqa yillarning shu davri bilan solishtiriladi
    trend: [...values.keys()].sort().filter((p) => !kpi.ytd || p.slice(4) === period.slice(4)).slice(-40).map((p) => values.get(p)!),
    unit: cube.unit, signed: cube.signed && kpi.tr !== 'chain', regional: cube.regional,
  };
}
