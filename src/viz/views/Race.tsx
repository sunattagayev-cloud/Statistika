import { useState } from 'react';
import { useApp } from '../../app-context.ts';
import type { Line } from '../cube.ts';
import type { Num } from '../scale.ts';

interface Props {
  lines: Line[];
  /** Taqqoslash qatori (respublika), kulrang. */
  total?: Line | null;
  num: Num;
  at: string;
  limit?: number;
  selected?: string;
  onPick?: (key: string) => void;
}

const ROW = 29;

/** Tartiblangan ustunlar. Davr o‘zgarganda qatorlar yangi o‘rniga siljiydi. */
export function Race({ lines, total, num, at, limit = 14, selected, onPick }: Props) {
  const { t } = useApp();
  const [all, setAll] = useState(false);
  const rows = [...lines, ...(total ? [total] : [])].flatMap((l) => (l.values.has(at) ? [{ key: l.key, name: l.name.replace(/ обл\.$/, ''), value: l.values.get(at)!, muted: l === total }] : [])).sort((a, b) => b.value - a.value);
  if (!rows.length) return <p className="msg">{t('no_data')}</p>;
  const shown = all ? rows : rows.slice(0, limit);
  const rank = new Map(shown.map((r, i) => [r.key, i]));
  const lo = Math.min(0, ...shown.map((r) => r.value));
  const hi = Math.max(0, ...shown.map((r) => r.value));
  const pos = (v: number) => ((v - lo) / (hi - lo || 1)) * 100;
  // DOM tartibi o‘zgarmaydi — shunda qatorlar sakramasdan suriladi
  const stable = [...shown].sort((a, b) => (a.key < b.key ? -1 : 1));
  const wide = Math.max(...shown.map((r) => num.short(r.value).length));
  return (
    <>
      <div className="race" style={{ height: shown.length * ROW, '--num': `${wide + 1}ch` } as React.CSSProperties} role="list">
        {stable.map((r) => {
          const body = (
            <>
              <span className="race-name" title={r.name}>{r.name}</span>
              <span className="race-track">
                {lo < 0 && <u style={{ left: `${pos(0)}%` }} />}
                <i className={r.muted ? 'muted' : r.value < 0 ? 'neg' : undefined} style={{ left: `${pos(Math.min(0, r.value))}%`, width: `max(2px, ${pos(Math.max(0, r.value)) - pos(Math.min(0, r.value))}%)` }} />
              </span>
              <span className="race-value">{num.short(r.value)}</span>
            </>
          );
          const cls = `race-row${selected === r.key ? ' on' : ''}${r.muted ? ' total' : ''}`;
          return (
            <div key={r.key} className="race-slot" role="listitem" data-rank={rank.get(r.key)! + 1} style={{ transform: `translateY(${rank.get(r.key)! * ROW}px)` }}>
              {onPick && !r.muted ? <button type="button" className={cls} aria-pressed={selected === r.key} onClick={() => onPick(r.key)}>{body}</button> : <div className={cls}>{body}</div>}
            </div>
          );
        })}
      </div>
      {rows.length > limit && <button type="button" className="button more" onClick={() => setAll(!all)}>{all ? t('less') : t('show_all', { n: rows.length })}</button>}
    </>
  );
}
