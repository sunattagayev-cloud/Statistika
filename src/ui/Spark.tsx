import { useId } from 'react';

/** Kichik chiziq: oxirgi davrlar yo‘nalishi. */
export function Spark({ values, w = 220, h = 38 }: { values: number[]; w?: number; h?: number }) {
  const id = useId();
  if (values.length < 2) return <svg className="spark" viewBox={`0 0 ${w} ${h}`} aria-hidden="true" />;
  const [lo, hi] = [Math.min(...values), Math.max(...values)];
  const pts = values.map((v, i) => [2 + (i / (values.length - 1)) * (w - 7), h - 4 - ((v - lo) / (hi - lo || 1)) * (h - 8)] as const);
  const path = pts.map((p) => p.map((n) => n.toFixed(1)).join()).join('L');
  const [ex, ey] = pts.at(-1)!;
  return (
    <svg className="spark" viewBox={`0 0 ${w} ${h}`} aria-hidden="true">
      <defs><linearGradient id={id} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="var(--series-1)" stopOpacity={0.28} /><stop offset="1" stopColor="var(--series-1)" stopOpacity={0} /></linearGradient></defs>
      <path className="fade" d={`M${path}L${ex.toFixed(1)},${h}L2,${h}Z`} fill={`url(#${id})`} />
      <path className="draw" pathLength={1} d={`M${path}`} fill="none" stroke="var(--series-1)" strokeWidth={2} strokeLinejoin="round" />
      <circle className="pop" cx={ex} cy={ey} r={3} fill="var(--series-1)" />
    </svg>
  );
}
