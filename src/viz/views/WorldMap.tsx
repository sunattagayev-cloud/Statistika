import { useEffect, useState, type PointerEvent } from 'react';
import { useApp } from '../../app-context.ts';
import type { Colors } from '../colors.ts';
import type { Line } from '../cube.ts';
import { useWidth } from '../hooks.ts';
import type { Num } from '../scale.ts';
import { Legend, Tooltip, type Tip } from '../tip.tsx';

interface Geo { w: number; h: number; r: { c: string; d: string }[]; x: string[] }
const UZ = '860';

/** Jahon xaritasi (davlatlar ISO raqamli kodi bilan); chizmasi keragida alohida yuklanadi. */
export function WorldMap({ lines, at, num, colors }: { lines: Line[]; at: string; num: Num; colors: Colors }) {
  const { t } = useApp();
  const [ref, W] = useWidth<HTMLDivElement>();
  const [geo, setGeo] = useState<Geo | null>(null);
  const [tip, setTip] = useState<Tip | null>(null);
  useEffect(() => {
    let live = true;
    void import('../../geo/world.json').then((m) => live && setGeo(m.default as Geo));
    return () => { live = false; };
  }, []);
  const by = new Map(lines.filter((l) => l.values.has(at)).map((l) => [l.key, l]));
  const show = (l: Line) => (ev: PointerEvent) => {
    const box = ref.current!.getBoundingClientRect();
    setTip({ x: ev.clientX - box.left, y: Math.max(60, ev.clientY - box.top), title: l.name, rows: [{ value: num.full(l.values.get(at)!) }] });
  };
  return (
    <div className="chart plot" ref={ref}>
      {!geo || !W ? <div style={{ height: (W || 600) * 0.4635 }} /> : (
        <svg viewBox={`0 0 ${geo.w} ${geo.h}`} width={W} height={(geo.h / geo.w) * W} role="img" aria-label={[...by.values()].sort((a, b) => b.values.get(at)! - a.values.get(at)!).slice(0, 10).map((l) => `${l.name}: ${num.full(l.values.get(at)!)}`).join('; ')}>
          {geo.x.map((d, i) => <path key={i} d={d} className="land" />)}
          {geo.r.map((r) => {
            const l = by.get(r.c);
            return l
              ? <path key={r.c} d={r.d} className="region country" style={{ fill: colors.of(l.values.get(at)!).fill }} onPointerMove={show(l)} onPointerDown={show(l)} onPointerLeave={() => setTip(null)} />
              : <path key={r.c} d={r.d} className={r.c === UZ ? 'land home' : 'land'} />;
          })}
        </svg>
      )}
      <Legend items={[...colors.legend.map((x) => ({ name: x.label, color: x.color })), { name: t('no_value'), color: 'var(--land)' }]} />
      <Tooltip tip={tip} width={W} />
    </div>
  );
}
