import { useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from 'react';

export const color = (i: number) => `var(--series-${(i % 5) + 1})`;
export const MUTED = 'var(--muted-mark)';

export function useWidth<T extends HTMLElement>(): [RefObject<T | null>, number] {
  const ref = useRef<T>(null);
  const [w, setW] = useState(0);
  useLayoutEffect(() => {
    const el = ref.current!;
    setW(el.clientWidth);
    const ro = new ResizeObserver(() => setW(el.clientWidth));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, w];
}

let canvas: CanvasRenderingContext2D | null = null;
/** Matn kengligi (px): o‘q yozuvlariga joy ajratish uchun. */
export function textWidth(s: string, px = 12): number {
  canvas ??= document.createElement('canvas').getContext('2d')!;
  canvas.font = `${px}px "Inter Variable", sans-serif`;
  return canvas.measureText(s).width * 1.04;
}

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
    el.style.top = `${Math.max(0, tip.y - el.offsetHeight - 10)}px`;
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
  return (
    <div className="legend">
      {items.map((it, i) => (
        <span key={i}><i style={{ background: it.color }} />{it.name}</span>
      ))}
    </div>
  );
}
