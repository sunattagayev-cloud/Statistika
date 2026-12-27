import { scaleBand } from 'd3-scale';
import { useState } from 'react';
import { useApp } from '../app-context.ts';
import { Tooltip, useWidth, type Tip } from './common.tsx';

export interface Part { id: string; name: string; color: string }
interface Props { rows: { key: string; values: Record<string, number> }[]; parts: Part[]; height?: number }

const M = { left: 34, top: 8, bottom: 26 };

/** 100 foizga yig‘iladigan ustunlar: tarkib vaqt bo‘yicha qanday o‘zgargani. */
export function StackChart({ rows, parts, height = 280 }: Props) {
  const { f } = useApp();
  const [ref, W] = useWidth<HTMLDivElement>();
  const [tip, setTip] = useState<Tip | null>(null);
  const y = (v: number) => height - M.bottom - (v / 100) * (height - M.bottom - M.top);
  const band = scaleBand(rows.map((r) => r.key), [M.left, Math.max(M.left + 1, W)]).padding(0.18);
  const bw = band.bandwidth();
  const every = Math.max(1, Math.ceil(42 / band.step()));
  const last = rows.at(-1);
  return (
    <div className="chart" ref={ref} style={{ minHeight: height }}>
      {W > 0 && last && (
        <svg width={W} height={height} role="img" aria-label={`${f.period(last.key)}: ${parts.map((p) => `${p.name} ${f.pct(last.values[p.id])}`).join(', ')}`} onPointerLeave={() => setTip(null)}>
          {[0, 25, 50, 75, 100].map((v) => <text key={v} className="tick" x={M.left - 8} y={y(v)} dy=".32em" textAnchor="end">{v}</text>)}
          {rows.map((r, i) => {
            let acc = 0;
            const show = (ev: React.PointerEvent) => {
              const box = ev.currentTarget.closest('svg')!.getBoundingClientRect();
              setTip({
                x: ev.clientX - box.left, y: Math.max(130, ev.clientY - box.top), title: f.period(r.key),
                rows: [...parts].reverse().map((p) => ({ name: p.name, color: p.color, value: f.pct(r.values[p.id]) })),
              });
            };
            return (
              <g key={r.key} onPointerMove={show} onPointerDown={show}>
                {parts.map((p) => {
                  const v = Math.max(0, r.values[p.id] ?? 0);
                  const top = y(acc + v);
                  const h = y(acc) - top;
                  acc += v;
                  return (
                    <g key={p.id}>
                      <rect x={band(r.key)} width={bw} y={top} height={Math.max(0, h - 2)} fill={p.color} />
                      {bw > 30 && v >= 7 && <text className="inside" x={band(r.key)! + bw / 2} y={top + h / 2 - 1} dy=".32em" textAnchor="middle">{f.num(v, 0)}</text>}
                    </g>
                  );
                })}
                {(rows.length - 1 - i) % every === 0 && <text className="tick" x={band(r.key)! + bw / 2} y={height - 7} textAnchor="middle">{f.short(r.key)}</text>}
              </g>
            );
          })}
        </svg>
      )}
      <Tooltip tip={tip} width={W} />
    </div>
  );
}
