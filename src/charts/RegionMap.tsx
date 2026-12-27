import { scaleQuantile } from 'd3-scale';
import { useState, type PointerEvent } from 'react';
import { useApp } from '../app-context.ts';
import geo from '../geo/regions.json';
import { textWidth, Tooltip, useWidth, type Tip } from './common.tsx';

interface Props {
  values: Map<string, number>;
  /** Birliksiz qisqa son (xaritadagi yozuv va izoh uchun). */
  short: (v: number) => string;
  format: (v: number) => string;
  selected?: string;
  onPick?: (code: string) => void;
}

const TASHKENT_CITY = '1726';
const TASHKENT_REGION = '1727';
const BUBBLE = [548, 205] as const; // Toshkent shahri juda kichik: alohida doirada ko‘rsatiladi
const fill = (i: number) => `var(--seq-${i + 1})`;

/** Hududlar xaritasi: 5 ta teng guruh, to‘qroq rang — kattaroq qiymat. */
export function RegionMap({ values, short, format, selected, onPick }: Props) {
  const { t, regionName } = useApp();
  const [ref, W] = useWidth<HTMLDivElement>();
  const [tip, setTip] = useState<Tip | null>(null);
  const shapes = geo.r.filter((r) => values.has(r.c));
  if (!shapes.length) return <p className="msg">{t('no_data')}</p>;

  const k = W / geo.w || 1;
  const sorted = shapes.map((r) => values.get(r.c)!).sort((a, b) => a - b);
  const group = scaleQuantile(sorted, [0, 1, 2, 3, 4]);
  const order = [...shapes].sort((a, b) => values.get(b.c)! - values.get(a.c)!).map((r) => r.c);
  const cuts = [sorted[0]!, ...group.quantiles(), sorted.at(-1)!];

  const events = (code: string) => {
    const show = (ev: PointerEvent) => {
      const box = ref.current!.getBoundingClientRect();
      setTip({
        x: ev.clientX - box.left, y: Math.max(76, ev.clientY - box.top), title: regionName(code),
        rows: [{ value: format(values.get(code)!) }, { name: t('rank'), value: `${order.indexOf(code) + 1} / ${order.length}` }],
      });
    };
    return { onPointerMove: show, onPointerDown: show, onPointerLeave: () => setTip(null), onClick: () => onPick?.(code) };
  };

  return (
    <div className="chart" ref={ref}>
      {W > 0 && (
        <svg viewBox={`0 0 ${geo.w} ${geo.h}`} width={W} height={geo.h * k} role="img" aria-label={order.map((c) => `${regionName(c)}: ${format(values.get(c)!)}`).join('; ')}>
          {[...shapes].sort((a, b) => Number(a.c === selected) - Number(b.c === selected)).map((r) => (
            <path key={r.c} d={r.d} className={`region${onPick ? ' pick' : ''}`} fill={fill(group(values.get(r.c)!))}
              stroke={r.c === selected ? 'var(--ink)' : 'var(--panel)'} strokeWidth={(r.c === selected ? 2.4 : 1.2) / k} {...events(r.c)} />
          ))}
          {shapes.map((r) => {
            const v = values.get(r.c)!;
            const g = group(v);
            const label = short(v);
            const name = regionName(r.c).replace(/ обл\.$/, '');
            const city = r.c === TASHKENT_CITY;
            const w = r.bw * k;
            if (!city && w < textWidth(label, 12.5) + 9) return null;
            const [x, y] = city ? BUBBLE : [r.x + (r.c === TASHKENT_REGION && k > 0.6 ? 16 : 0), r.y];
            const withName = !city && k > 0.6 && w > textWidth(name, 11) + 12;
            const radius = (textWidth(label, 12.5) / 2 + 7) / k;
            return (
              <g key={r.c}>
                {city && (
                  <>
                    <line x1={x} y1={y} x2={r.x} y2={r.y} stroke="var(--ink)" strokeWidth={1 / k} pointerEvents="none" />
                    <circle cx={x} cy={y} r={radius} className={`region${onPick ? ' pick' : ''}`} fill={fill(g)} stroke={selected === r.c ? 'var(--ink)' : 'var(--panel)'} strokeWidth={2 / k} {...events(r.c)} />
                    {k > 0.6 && <text className="map-name" transform={`translate(${x},${y - radius - 6 / k}) scale(${1 / k})`} textAnchor="middle" fill="var(--ink)">{name}</text>}
                  </>
                )}
                <g transform={`translate(${x},${y}) scale(${1 / k})`} className="map-label" fill={`var(--seq-ink-${g + 1})`} stroke={fill(g)}>
                  {withName && <text className="map-name" y={-4} textAnchor="middle">{name}</text>}
                  <text className="map-value" y={withName ? 11 : 4} textAnchor="middle">{label}</text>
                </g>
              </g>
            );
          })}
        </svg>
      )}
      <div className="map-legend">
        {[0, 1, 2, 3, 4].map((i) => <span key={i}><i style={{ background: fill(i) }} />{short(cuts[i]!)}–{short(cuts[i + 1]!)}</span>)}
      </div>
      <Tooltip tip={tip} width={W} />
    </div>
  );
}
