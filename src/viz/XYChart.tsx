import { scaleBand, scaleLinear } from 'd3-scale';
import { area, line } from 'd3-shape';
import { useId, useState, type CSSProperties, type PointerEvent } from 'react';
import { useApp } from '../app-context.ts';
import { useSettings } from '../settings/store.ts';
import { textWidth, useWidth } from './hooks.ts';
import type { Num } from './scale.ts';
import { Tooltip, type Tip } from './tip.tsx';

export interface Series {
  key: string;
  name: string;
  color: string;
  /** Taqqoslash chizig‘i (masalan, respublika): ingichka, uzuq-uzuq. */
  muted?: boolean;
  values: Map<string, number>;
}
interface Props {
  type: 'line' | 'area' | 'bar';
  x: string[];
  series: Series[];
  num: Num;
  title?: (k: string) => string;
  zero?: boolean;
  height?: number;
  /** Izoh tashqarida (masalan, tanlash tugmalarida) ko‘rsatilsa — false. */
  legend?: boolean;
}

const M = { top: 20, bottom: 26 };
const delay = (i: number, n: number) => ({ '--d': `${Math.round((i / Math.max(1, n)) * 500)}ms` }) as CSSProperties;

/** Davrlar bo‘yicha chiziqli, maydonli yoki ustunli grafik, bitta o‘q bilan. */
export function XYChart(props: Props) {
  const { t } = useApp();
  const [ref, W] = useWidth<HTMLDivElement>();
  if (!props.series.some((s) => props.x.some((k) => s.values.has(k)))) return <p className="msg">{t('no_data')}</p>;
  return <div ref={ref} style={W ? undefined : { height: props.height ?? 250 }}>{W > 0 && <Plot {...props} W={W} />}</div>;
}

function Plot({ type, x: all_x, series, num, title, zero, height = 250, legend = true, W }: Props & { W: number }) {
  const { f } = useApp();
  const { short, full: format } = num;
  const { labels } = useSettings();
  const gradient = useId();
  const [at, setAt] = useState<{ k: string; y: number } | null>(null);
  const [picked, setPicked] = useState<string | null>(null);
  const xt = title ?? f.period;

  // ustunlar juda ingichka bo‘lib qolsa, faqat oxirgi davrlar ko‘rsatiladi
  const fit = Math.max(12, Math.floor((W - 60) / (type === 'bar' ? 7 * Math.max(1, series.filter((s) => !s.muted).length) : 1)));
  const x = all_x.slice(-fit);
  const bars = type === 'bar' ? series.filter((s) => !s.muted) : [];
  const lines = type === 'bar' ? series.filter((s) => s.muted) : series;
  const all = series.flatMap((s) => x.flatMap((k) => s.values.get(k) ?? []));

  let [lo, hi] = [Math.min(...all), Math.max(...all)];
  if (type !== 'line' || zero) [lo, hi] = [Math.min(0, lo), Math.max(0, hi)];
  else {
    const pad = (hi - lo) * 0.12 || Math.abs(hi) * 0.1 || 1;
    [lo, hi] = [lo >= 0 ? Math.max(0, lo - pad) : lo - pad, hi + pad];
  }
  const y = scaleLinear([lo, hi], [height - M.bottom, M.top]).nice(4);
  const ticks = y.ticks(4);
  const tick = (v: number) => num.tick(v, ticks.length > 1 ? ticks[1]! - ticks[0]! : 1);
  const left = Math.ceil(Math.max(...ticks.map((v) => textWidth(tick(v))))) + 10;
  const last = x.at(-1)!;
  const right = type === 'bar' ? 4 : Math.ceil(Math.max(...lines.map((s) => (s.values.has(last) ? textWidth(short(s.values.get(last)!)) : 0)))) + 20;
  const band = scaleBand(x, [left, W - right]).paddingInner(type === 'bar' ? 0.26 : 0).paddingOuter(type === 'bar' ? 0.1 : 0);
  const bw = band.bandwidth();
  const inner = bw / Math.max(1, bars.length);
  const cx = (k: string) => band(k)! + bw / 2;
  const every = Math.max(1, Math.ceil((Math.max(...x.map((k) => textWidth(f.short(k)))) + 14) / band.step()));
  const barLabels = labels && bars.length === 1 && !lines.length && Math.max(...all.map((v) => textWidth(short(v), 11.5))) + 3 < band.step();
  const dim = (s: Series) => (picked && picked !== s.key ? 0.18 : 1);

  const ends = type === 'bar' ? [] : lines.filter((s) => s.values.has(last) && dim(s) === 1).map((s) => ({ s, y: y(s.values.get(last)!) })).sort((a, b) => a.y - b.y);
  ends.forEach((e, i) => {
    if (i && e.y - ends[i - 1]!.y < 14) e.y = ends[i - 1]!.y + 14;
  });

  const move = (ev: PointerEvent<SVGSVGElement>) => {
    const r = ev.currentTarget.getBoundingClientRect();
    const i = Math.floor((ev.clientX - r.left - left) / band.step());
    setAt({ k: x[Math.max(0, Math.min(x.length - 1, i))]!, y: Math.max(64, ev.clientY - r.top) });
  };
  const tip: Tip | null = at && band(at.k) !== undefined
    ? { x: cx(at.k), y: at.y, title: xt(at.k), rows: series.flatMap((s) => (s.values.has(at.k) ? [{ name: s.name, color: s.color, value: format(s.values.get(at.k)!) }] : [])) }
    : null;
  const label = series
    .map((s) => {
      const ks = x.filter((k) => s.values.has(k));
      return ks.length ? `${s.name}: ${xt(ks[0]!)} ${format(s.values.get(ks[0]!)!)}, ${xt(ks.at(-1)!)} ${format(s.values.get(ks.at(-1)!)!)}` : s.name;
    })
    .join('; ');

  return (
    <div className="chart">
      {legend && series.length > 1 && (
        <div className="legend">
          {series.map((s) => (
            <button type="button" key={s.key} aria-pressed={picked === s.key} onClick={() => setPicked(picked === s.key ? null : s.key)}><i style={{ background: s.color }} />{s.name}</button>
          ))}
        </div>
      )}
      <div className="plot">
        <svg width={W} height={height} role="img" aria-label={label} onPointerMove={move} onPointerDown={move} onPointerLeave={() => setAt(null)}>
          <defs>
            {lines.map((s, i) => (
              <linearGradient key={s.key} id={`${gradient}${i}`} x1="0" x2="0" y1="0" y2="1">
                <stop offset="0" style={{ stopColor: s.color, stopOpacity: 0.34 }} />
                <stop offset="1" style={{ stopColor: s.color, stopOpacity: 0.03 }} />
              </linearGradient>
            ))}
          </defs>
          {ticks.map((v) => (
            <g key={v}>
              <line x1={left} x2={W} y1={y(v)} y2={y(v)} className={v === 0 ? 'axis' : 'gridline'} />
              <text className="tick" x={left - 8} y={y(v)} dy=".32em" textAnchor="end">{tick(v)}</text>
            </g>
          ))}
          {x.map((k, i) => (x.length - 1 - i) % every === 0 && (
            <text key={k} className="tick" x={Math.min(W - textWidth(f.short(k)) / 2, cx(k))} y={height - 7} textAnchor="middle">{f.short(k)}</text>
          ))}
          {tip && <rect x={cx(at!.k) - band.step() / 2} y={M.top} width={band.step()} height={height - M.top - M.bottom} className="hover-band" />}
          {bars.map((s, si) => (
            <g key={s.key} opacity={dim(s)}>
              {x.map((k, i) => {
                const v = s.values.get(k);
                if (v === undefined) return null;
                return (
                  <g key={k}>
                    <rect className={v < 0 ? 'grow down' : 'grow'} style={delay(i, x.length)} x={band(k)! + si * inner} width={Math.max(1, inner - (bars.length > 1 ? 1 : 0))}
                      y={y(Math.max(0, v))} height={Math.max(1, Math.abs(y(v) - y(0)))} rx={Math.min(4, inner / 4)} fill={s.color} />
                    {barLabels && <text className="value fade" style={delay(i, x.length)} x={cx(k)} y={v < 0 ? y(v) + 14 : y(v) - 5} textAnchor="middle">{short(v)}</text>}
                  </g>
                );
              })}
            </g>
          ))}
          {lines.map((s, i) => {
            const pts = x.filter((k) => s.values.has(k));
            const end = pts.at(-1);
            const shape = line<string>().defined((k) => s.values.has(k)).x(cx).y((k) => y(s.values.get(k)!));
            const under = area<string>().defined((k) => s.values.has(k)).x(cx).y0(y(Math.max(lo, 0))).y1((k) => y(s.values.get(k)!));
            return (
              <g key={s.key} opacity={dim(s)} className="series">
                {type === 'area' && !s.muted && <path className="fade" d={under(x) ?? ''} fill={`url(#${gradient}${i})`} />}
                <path className={s.muted ? 'fade' : 'draw'} pathLength={s.muted ? undefined : 1} d={shape(x) ?? ''} fill="none" stroke={s.color} strokeWidth={s.muted ? 1.6 : 2.2} strokeDasharray={s.muted ? '4 4' : undefined} strokeLinejoin="round" />
                {end && <circle className="dot pop" cx={cx(end)} cy={y(s.values.get(end)!)} r={4} fill={s.color} />}
                {tip && s.values.has(at!.k) && <circle className="dot" cx={cx(at!.k)} cy={y(s.values.get(at!.k)!)} r={4} fill={s.color} />}
              </g>
            );
          })}
          {labels && ends.map((e) => <text key={e.s.key} className="value fade" x={cx(last) + 9} y={e.y} dy=".32em">{short(e.s.values.get(last)!)}</text>)}
        </svg>
        <Tooltip tip={tip} width={W} />
      </div>
    </div>
  );
}
