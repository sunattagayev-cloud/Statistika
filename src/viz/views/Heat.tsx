import { useState } from 'react';
import { useApp } from '../../app-context.ts';
import type { Colors } from '../colors.ts';
import { textWidth, useWidth } from '../hooks.ts';
import type { Num } from '../scale.ts';
import { Legend, Tooltip, type Tip } from '../tip.tsx';

export interface HeatRow { key: string; name: string; bold?: boolean; cells: (number | undefined)[] }
interface Props {
  rows: HeatRow[];
  cols: { key: string; name: string; full: string }[];
  num: Num;
  colors: Colors;
  limit?: number;
  onPick?: (key: string) => void;
}

const H = 27;
/** Matnni berilgan kenglikka sig‘diradi. */
function fit(s: string, w: number): string {
  if (textWidth(s) <= w) return s;
  let n = s.length;
  while (n > 1 && textWidth(`${s.slice(0, n)}…`) > w) n--;
  return `${s.slice(0, n).trimEnd()}…`;
}

/** Issiqlik jadvali: qator × davr, rang — qiymat. */
export function Heat({ rows, cols, num, colors, limit = 16, onPick }: Props) {
  const { t } = useApp();
  const [ref, W] = useWidth<HTMLDivElement>();
  const [all, setAll] = useState(false);
  const [tip, setTip] = useState<Tip | null>(null);
  const shown = all ? rows : rows.slice(0, limit);
  const label = Math.min(W * (W < 520 ? 0.34 : 0.24), Math.max(...rows.map((r) => textWidth(r.name)), 40) + 12);
  const min = 17;
  const x = cols.slice(-Math.max(1, Math.floor((W - label) / min)));
  const skip = cols.length - x.length;
  const cw = (W - label) / x.length;
  const numbers = rows.flatMap((r) => r.cells.slice(skip).flatMap((v) => (v === undefined ? [] : [textWidth(num.short(v), 11.5)])));
  const withText = numbers.length > 0 && Math.max(...numbers) + 6 < cw;
  const every = Math.max(1, Math.ceil((Math.max(...x.map((c) => textWidth(c.name))) + 8) / cw));
  return (
    <div className="chart">
      <div className="plot" ref={ref}>
        {W > 0 && (
          <svg width={W} height={shown.length * H + 22} role="img" aria-label={shown.map((r) => `${r.name}: ${r.cells.at(-1) === undefined ? '—' : num.full(r.cells.at(-1)!)}`).join('; ')}>
            {x.map((c, j) => (x.length - 1 - j) % every === 0 && <text key={c.key} className="tick" x={label + (j + 0.5) * cw} y={13} textAnchor="middle">{c.name}</text>)}
            {shown.map((r, i) => (
              <g key={r.key} transform={`translate(0,${22 + i * H})`} className={onPick ? 'pick' : undefined} onClick={onPick && (() => onPick(r.key))}>
                <text className={`tick${r.bold ? ' strong' : ''}`} y={H / 2} dy=".32em">{fit(r.name, label - 10)}<title>{r.name}</title></text>
                {r.cells.slice(skip).map((v, j) => {
                  if (v === undefined) return null;
                  const c = colors.of(v);
                  const show = () => setTip({ x: label + (j + 0.5) * cw, y: 22 + i * H + 4, title: `${r.name}, ${x[j]!.full}`, rows: [{ value: num.full(v) }] });
                  return (
                    <g key={x[j]!.key} onPointerEnter={show} onPointerDown={show} onPointerLeave={() => setTip(null)} className="cell" style={{ '--d': `${(i + j) * 14}ms` } as React.CSSProperties}>
                      <rect x={label + j * cw} y={0} width={Math.max(1, cw - 1.5)} height={H - 1.5} rx={3} style={{ fill: c.fill }} />
                      {withText && <text className="value" x={label + (j + 0.5) * cw - 0.7} y={H / 2} dy=".32em" textAnchor="middle" style={{ fill: c.ink }}>{num.short(v)}</text>}
                    </g>
                  );
                })}
              </g>
            ))}
          </svg>
        )}
        <Tooltip tip={tip} width={W} />
      </div>
      <Legend items={colors.legend.map((x) => ({ name: x.label, color: x.color }))} />
      {rows.length > limit && <button type="button" className="button more" onClick={() => setAll(!all)}>{all ? t('less') : t('show_all', { n: rows.length })}</button>}
    </div>
  );
}
