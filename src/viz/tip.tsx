import { useLayoutEffect, useRef, type ReactNode } from 'react';

export const color = (i: number) => `var(--series-${(i % 5) + 1})`;
export const MUTED = 'var(--muted-mark)';
export const REST = 'var(--rest-mark)';
/** Bitta rangning ochdan to‘qqa 5 pog‘onasi. */
export const seq = (i: number) => `var(--seq-${Math.max(1, Math.min(5, i + 1))})`;
export const seqInk = (i: number) => (i >= 3 ? 'var(--on-accent)' : 'var(--ink)');

export interface TipRow { name?: string; value: string; color?: string }
export interface Tip { x: number; y: number; title: string; rows: TipRow[] }

export function Tooltip({ tip, width }: { tip: Tip | null; width: number }) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || !tip) return;
    const w = el.offsetWidth;
    const right = tip.x + 14;
    el.style.left = `${Math.max(0, Math.min(width - w, right + w > width ? tip.x - w - 14 : right))}px`;
    el.style.top = `${Math.max(-20, tip.y - el.offsetHeight - 10)}px`;
  });
  if (!tip) return null;
  return (
    <div className="tip" ref={ref} aria-hidden="true">
      <div className="tip-title">{tip.title}</div>
      {tip.rows.map((r, i) => (
        <div className="tip-row" key={i}>
          {r.color && <i style={{ background: r.color }} />}
          {r.name && <span>{r.name}</span>}
          <b>{r.value}</b>
        </div>
      ))}
    </div>
  );
}

export function Legend({ items }: { items: { name: ReactNode; color: string }[] }) {
  return <div className="legend">{items.map((it, i) => <span key={i}><i style={{ background: it.color }} />{it.name}</span>)}</div>;
}
