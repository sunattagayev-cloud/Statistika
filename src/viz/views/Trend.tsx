import { X } from 'lucide-react';
import { useState } from 'react';
import { useApp } from '../../app-context.ts';
import { COUNTRY } from '../../data/ids.ts';
import type { Cube, Line } from '../cube.ts';
import type { Num } from '../scale.ts';
import { color, MUTED } from '../tip.tsx';
import { XYChart, type Series } from '../XYChart.tsx';

interface Props { cube: Cube; periods: string[]; num: Num; type: 'line' | 'area' | 'bar'; region: string; height?: number }

const SLOTS = 5;
const latest = (l: Line, periods: string[]) => [...periods].reverse().map((p) => l.values.get(p)).find((v) => v !== undefined) ?? -Infinity;

/** Vaqt bo‘yicha o‘zgarish. Qatorlar ko‘p bo‘lsa, foydalanuvchi 5 tagachasini o‘zi tanlaydi. */
export function Trend({ cube, periods, num, type, region, height }: Props) {
  const { t } = useApp();
  const few = cube.kind === 'lines' || cube.lines.length <= SLOTS;
  const sorted = [...cube.lines].sort((a, b) => latest(b, periods) - latest(a, periods));
  // rang qatorga biriktiriladi: boshqasi olib tashlansa ham o‘zgarmaydi
  const [own, setOwn] = useState<(string | null)[] | null>(null);
  const start = cube.kind === 'regions'
    ? [...new Set([...(region === COUNTRY ? [] : [region]), sorted[0]?.key, sorted.at(-1)?.key])]
    : sorted.slice(0, SLOTS).map((l) => l.key);
  const slots = few ? cube.lines.map((l) => l.key) : (own ?? Array.from({ length: SLOTS }, (_, i) => start[i] ?? null));
  const set = (i: number, key: string | null) => setOwn(slots.map((s, j) => (j === i ? key : s)));
  const free = slots.indexOf(null);

  const series: Series[] = slots.flatMap((key, i) => {
    const l = cube.lines.find((x) => x.key === key);
    return l ? [{ key: l.key, name: l.name, color: color(i), values: l.values }] : [];
  });
  const comparable = cube.total && (cube.kind === 'lines' || ((cube.kind === 'regions' || cube.kind === 'rows') && (cube.signed || cube.unit.kind !== 'amount')));
  if (comparable) series.push({ key: cube.total!.key, name: cube.total!.name, color: MUTED, muted: true, values: cube.total!.values });
  const x = periods.filter((p) => series.some((s) => s.values.has(p)));

  return (
    <>
      {!few && (
        <div className="chips">
          {slots.map((key, i) => {
            const l = cube.lines.find((c) => c.key === key);
            return l && <button type="button" className="chip" key={key} onClick={() => set(i, null)} aria-label={`${l.name}: ${t('remove')}`} title={t('remove')}><i style={{ background: color(i) }} />{l.name}<X size={12} /></button>;
          })}
          {comparable && <span className="chip"><i style={{ background: MUTED }} />{cube.total!.name}</span>}
          {free >= 0 && (
            <select value="" aria-label={t('add_line')} onChange={(e) => set(free, e.target.value)}>
              <option value="" disabled>+ {t('add_line')}</option>
              {[...cube.lines].sort((a, b) => a.name.localeCompare(b.name)).filter((l) => !slots.includes(l.key)).map((l) => <option key={l.key} value={l.key}>{l.name}</option>)}
            </select>
          )}
        </div>
      )}
      <XYChart type={type} x={x} series={series} num={num} zero={type !== 'line'} legend={few} height={height} />
    </>
  );
}
