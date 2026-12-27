import { scaleBand, scaleLinear } from 'd3-scale';
import { line } from 'd3-shape';
import { useState, type PointerEvent } from 'react';
import { useApp } from '../app-context.ts';
import { textWidth, Tooltip, useWidth, type Tip } from './common.tsx';

export interface Series {
  id?: string;
  name: string;
  color: string;
  type?: 'bar' | 'line';
  /** Taqqoslash chizig‘i (masalan, respublika): ingichka, uzuq-uzuq. */
  muted?: boolean;
  values: Map<string, number>;
}

interface Props {
  x: string[];
  series: Series[];
  format: (v: number) => string;
  /** Ustun ustidagi yozuv; berilmasa `format`. */
  barLabel?: (v: number) => string;
  tick?: (k: string) => string;
  title?: (k: string) => string;
  zero?: boolean;
  height?: number;
  /** Tanlangan qatorlar: qolganlari xiralashadi. */
  picked?: Set<string>;
}

const M = { top: 18, bottom: 26 };

/** Davrlar bo‘yicha chiziqli yoki ustunli grafik, bitta o‘q bilan. */
export function XYChart({ x, series, format, barLabel = format, tick, title, zero, height = 250, picked }: Props) {
  const { t, f } = useApp();
  const [ref, W] = useWidth<HTMLDivElement>();
  const [at, setAt] = useState<{ k: string; y: number } | null>(null);
  const xs = tick ?? f.short;
  const xt = title ?? f.period;

  const all = series.flatMap((s) => x.flatMap((k) => s.values.get(k) ?? []));
  if (!all.length) return <p className="msg">{t('no_data')}</p>;
  if (!W) return <div ref={ref} style={{ height }} />;

  const hasBars = series.some((s) => s.type === 'bar');
  const lines = series.filter((s) => s.type !== 'bar');
  let [lo, hi] = [Math.min(...all), Math.max(...all)];
  if (hasBars || zero) [lo, hi] = [Math.min(0, lo), Math.max(0, hi)];
  else {
    const pad = (hi - lo) * 0.12 || Math.abs(hi) * 0.1 || 1;
    [lo, hi] = [lo >= 0 ? Math.max(0, lo - pad) : lo - pad, hi + pad];
  }
  const y = scaleLinear([lo, hi], [height - M.bottom, M.top]).nice(4);
  const ticks = y.ticks(4);
  const digits = [0, 1, 2, 3].find((d) => ticks.every((v) => Math.abs(v * 10 ** d - Math.round(v * 10 ** d)) < 1e-6)) ?? 3;
  const left = Math.ceil(Math.max(...ticks.map((v) => textWidth(f.num(v, digits))))) + 10;
  const last = x.at(-1)!;
  const right = hasBars ? 4 : Math.ceil(Math.max(...lines.map((s) => (s.values.has(last) ? textWidth(format(s.values.get(last)!)) : 0)))) + 18;
  const band = scaleBand(x, [left, W - right]).paddingInner(hasBars ? 0.28 : 0).paddingOuter(hasBars ? 0.1 : 0);
  const bw = band.bandwidth();
  const cx = (k: string) => band(k)! + bw / 2;
  const every = Math.max(1, Math.ceil((Math.max(...x.map((k) => textWidth(xs(k)))) + 14) / band.step()));
  const showBarLabels = !lines.length && series.length === 1 && Math.max(...all.map((v) => textWidth(barLabel(v), 11.5))) + 4 < band.step();
  const dim = (s: Series) => (picked?.size && !picked.has(s.id ?? s.name) ? 0.16 : 1);

  const ends = lines
    .filter((s) => s.values.has(last) && dim(s) === 1)
    .map((s) => ({ s, y: y(s.values.get(last)!) }))
    .sort((a, b) => a.y - b.y);
  ends.forEach((e, i) => {
    if (i && e.y - ends[i - 1]!.y < 14) e.y = ends[i - 1]!.y + 14;
  });

  const move = (ev: PointerEvent<SVGSVGElement>) => {
    const r = ev.currentTarget.getBoundingClientRect();
    const i = Math.floor((ev.clientX - r.left - left) / band.step());
    setAt({ k: x[Math.max(0, Math.min(x.length - 1, i))]!, y: Math.max(64, ev.clientY - r.top) });
  };
  const tip: Tip | null = at && band(at.k) !== undefined
    ? {
        x: cx(at.k), y: at.y, title: xt(at.k),
        rows: series.flatMap((s) => (s.values.has(at.k) ? [{ name: s.name, color: s.color, value: format(s.values.get(at.k)!) }] : [])),
      }
    : null;
  const label = series
    .map((s) => {
      const ks = x.filter((k) => s.values.has(k));
      return ks.length ? `${s.name}: ${xt(ks[0]!)} ${format(s.values.get(ks[0]!)!)}, ${xt(ks.at(-1)!)} ${format(s.values.get(ks.at(-1)!)!)}` : s.name;
    })
    .join('; ');

  return (
    <div className="chart" ref={ref}>
      <svg width={W} height={height} role="img" aria-label={label} onPointerMove={move} onPointerDown={move} onPointerLeave={() => setAt(null)}>
        {ticks.map((v) => (
          <g key={v}>
            <line x1={left} x2={W} y1={y(v)} y2={y(v)} className={v === 0 ? 'axis' : 'grid'} />
            <text className="tick" x={left - 8} y={y(v)} dy=".32em" textAnchor="end">{f.num(v, digits)}</text>
          </g>
        ))}
        {x.map((k, i) => (x.length - 1 - i) % every === 0 && (
          <text key={k} className="tick" x={Math.min(W - textWidth(xs(k)) / 2, cx(k))} y={height - 7} textAnchor="middle">{xs(k)}</text>
        ))}
        {tip && <rect x={cx(at!.k) - band.step() / 2} y={M.top} width={band.step()} height={height - M.top - M.bottom} className="hover-band" />}
        {series.filter((s) => s.type === 'bar').map((s) =>
          x.map((k) => {
            const v = s.values.get(k);
            if (v === undefined) return null;
            return (
              <g key={k}>
                <rect x={band(k)} width={bw} y={y(Math.max(0, v))} height={Math.max(1, Math.abs(y(v) - y(0)))} rx={Math.min(4, bw / 4)} fill={s.color} />
                {showBarLabels && <text className="value" x={cx(k)} y={v < 0 ? y(v) + 14 : y(v) - 5} textAnchor="middle">{barLabel(v)}</text>}
              </g>
            );
          }),
        )}
        {lines.map((s) => {
          const pts = x.filter((k) => s.values.has(k));
          const end = pts.at(-1);
          const d = line<string>().defined((k) => s.values.has(k)).x(cx).y((k) => y(s.values.get(k)!))(x);
          return (
            <g key={s.id ?? s.name} opacity={dim(s)}>
              <path d={d ?? ''} fill="none" stroke={s.color} strokeWidth={s.muted ? 1.6 : 2.2} strokeDasharray={s.muted ? '4 4' : undefined} strokeLinejoin="round" />
              {end && <circle cx={cx(end)} cy={y(s.values.get(end)!)} r={4} fill={s.color} className="dot" />}
              {tip && s.values.has(at!.k) && <circle cx={cx(at!.k)} cy={y(s.values.get(at!.k)!)} r={4} fill={s.color} className="dot" />}
            </g>
          );
        })}
        {!hasBars && ends.map((e) => (
          <text key={e.s.id ?? e.s.name} className="value" x={cx(last) + 9} y={e.y} dy=".32em">{format(e.s.values.get(last)!)}</text>
        ))}
      </svg>
      <Tooltip tip={tip} width={W} />
    </div>
  );
}
