import { scaleBand, scaleLinear } from 'd3-scale';
import { area } from 'd3-shape';
import { useState, type PointerEvent } from 'react';
import { useApp } from '../../app-context.ts';
import type { Line } from '../cube.ts';
import { textWidth, useWidth } from '../hooks.ts';
import type { Num } from '../scale.ts';
import { color, REST, Tooltip, type Tip } from '../tip.tsx';

const TOP = 5;
/** 5 tagacha qism o‘z rangida, qolgani "Boshqalar"ga yig‘iladi. */
export function foldParts(lines: Line[], periods: string[], other: string): (Line & { color: string })[] {
  const last = periods.at(-1)!;
  const sorted = [...lines].sort((a, b) => (b.values.get(last) ?? 0) - (a.values.get(last) ?? 0));
  const head = sorted.slice(0, TOP).map((l, i) => ({ ...l, color: color(i) }));
  const tail = sorted.slice(TOP);
  if (!tail.length) return head;
  const values = new Map(periods.map((p) => [p, tail.reduce((a, l) => a + Math.max(0, l.values.get(p) ?? 0), 0)]));
  return [...head, { key: 'other', name: tail.length === 1 ? tail[0]!.name : other, values, color: REST }];
}

/** `pct` — qiymatlarning o‘zi foiz: qayta hisoblanmaydi, yig‘indisi 100 dan kam bo‘lishi mumkin. */
export function Stack({ lines, periods, num, pct: ready, height = 270 }: { lines: Line[]; periods: string[]; num: Num; pct?: boolean; height?: number }) {
  const { t, f } = useApp();
  const [ref, W] = useWidth<HTMLDivElement>();
  const [share, setShare] = useState(true);
  const [picked, setPicked] = useState<string | null>(null);
  const [at, setAt] = useState<{ k: string; y: number } | null>(null);
  const parts = foldParts(lines, periods, t('others'));
  const val = (l: Line, k: string) => Math.max(0, l.values.get(k) ?? 0);
  const total = new Map(periods.map((k) => [k, parts.reduce((a, l) => a + val(l, k), 0)]));
  const x = periods.filter((k) => total.get(k));
  if (!x.length) return <p className="msg">{t('no_data')}</p>;
  const last = x.at(-1)!;
  const pct = (l: Line, k: string) => (ready ? val(l, k) : (val(l, k) / total.get(k)!) * 100);

  const [top, bottom] = [10, height - 26];
  const y = scaleLinear([0, share ? 100 : Math.max(...x.map((k) => total.get(k)!))], [bottom, top]);
  if (!share) y.nice(4);
  const ticks = share ? [0, 25, 50, 75, 100] : y.ticks(4);
  const tickText = (v: number) => (share ? f.pct(v, 0) : num.tick(v, ticks[1]! - ticks[0]!));
  const left = Math.ceil(Math.max(...ticks.map((v) => textWidth(tickText(v))))) + 8;
  const band = scaleBand(x, [left, Math.max(left + 10, W)]).paddingInner(0.18).paddingOuter(0.04);
  const smooth = band.bandwidth() < 7;
  const every = Math.max(1, Math.ceil((Math.max(...x.map((k) => textWidth(f.short(k)))) + 12) / band.step()));
  const base = new Map(x.map((k) => [k, 0]));
  const layers = parts.map((l) => {
    const seg = x.map((k) => {
      const from = base.get(k)!;
      const to = from + (share ? pct(l, k) : val(l, k));
      base.set(k, to);
      return { k, from, to };
    });
    return { l, seg };
  });
  const move = (ev: PointerEvent<SVGSVGElement>) => {
    const r = ev.currentTarget.getBoundingClientRect();
    const i = Math.floor((ev.clientX - r.left - left) / band.step());
    setAt({ k: x[Math.max(0, Math.min(x.length - 1, i))]!, y: Math.max(130, ev.clientY - r.top) });
  };
  const tip: Tip | null = at && total.get(at.k)
    ? { x: band(at.k)! + band.bandwidth() / 2, y: at.y, title: ready ? f.period(at.k) : `${f.period(at.k)} · ${num.full(total.get(at.k)!)}`, rows: [...parts].reverse().map((l) => ({ name: l.name, color: l.color, value: share ? f.pct(pct(l, at.k)) : num.full(val(l, at.k)) })) }
    : null;
  const shape = area<{ k: string; from: number; to: number }>().x((d) => band(d.k)! + band.bandwidth() / 2).y0((d) => y(d.from)).y1((d) => y(d.to));

  return (
    <div className="chart">
      <div className="legend-row">
        <div className="legend">
          {parts.map((l) => (
            <button type="button" key={l.key} aria-pressed={picked === l.key} onClick={() => setPicked(picked === l.key ? null : l.key)}><i style={{ background: l.color }} />{l.name} <b>{f.pct(pct(l, last))}</b></button>
          ))}
        </div>
        {!ready && <div className="seg" role="group" aria-label={t('show_as')}>
          <button type="button" aria-pressed={share} onClick={() => setShare(true)}>%</button>
          <button type="button" aria-pressed={!share} onClick={() => setShare(false)}>{t('volume')}</button>
        </div>}
      </div>
      <div className="plot" ref={ref}>
        {W > 0 && (
          <svg width={W} height={height} role="img" aria-label={parts.map((l) => `${l.name}: ${f.pct(pct(l, last))}`).join('; ')} onPointerMove={move} onPointerDown={move} onPointerLeave={() => setAt(null)}>
            {ticks.map((v) => (
              <g key={v}>
                <line x1={left} x2={W} y1={y(v)} y2={y(v)} className="gridline" />
                <text className="tick" x={left - 7} y={y(v)} dy=".32em" textAnchor="end">{tickText(v)}</text>
              </g>
            ))}
            {layers.map(({ l, seg }) => (
              <g key={l.key} opacity={picked && picked !== l.key ? 0.18 : 1} className="series">
                {smooth
                  ? <path className="fade" d={shape(seg) ?? ''} fill={l.color} stroke="var(--panel)" strokeWidth={0.6} />
                  : seg.map((s, i) => (
                    <rect key={s.k} className="grow" style={{ '--d': `${Math.round((i / x.length) * 450)}ms`, transformOrigin: `0 ${y(0)}px` } as React.CSSProperties}
                      x={band(s.k)} width={band.bandwidth()} y={y(s.to)} height={Math.max(0, y(s.from) - y(s.to) - 1)} fill={l.color} opacity={at && at.k !== s.k ? 0.75 : 1} />
                  ))}
              </g>
            ))}
            {x.map((k, i) => (x.length - 1 - i) % every === 0 && <text key={k} className="tick" x={Math.min(W - textWidth(f.short(k)) / 2, band(k)! + band.bandwidth() / 2)} y={height - 7} textAnchor="middle">{f.short(k)}</text>)}
          </svg>
        )}
        <Tooltip tip={tip} width={W} />
      </div>
    </div>
  );
}
