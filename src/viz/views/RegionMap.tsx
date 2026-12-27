import { useState, type PointerEvent } from 'react';
import { useApp } from '../../app-context.ts';
import geo from '../../geo/regions.json';
import type { Colors } from '../colors.ts';
import { textWidth, useWidth } from '../hooks.ts';
import type { Num } from '../scale.ts';
import { Legend, Tooltip, type Tip } from '../tip.tsx';

interface Props { values: Map<string, number>; num: Num; colors: Colors; selected?: string; onPick?: (code: string) => void }

const TASHKENT_CITY = '1726';
const TASHKENT_REGION = '1727';
const BUBBLE = [548, 205] as const; // Toshkent shahri juda kichik: alohida doirada ko‘rsatiladi

/** Hududlar xaritasi. Davr almashsa, ranglar silliq o‘zgaradi. */
export function RegionMap({ values, num, colors, selected, onPick }: Props) {
  const { t, regionName } = useApp();
  const [ref, W] = useWidth<HTMLDivElement>();
  const [tip, setTip] = useState<Tip | null>(null);
  const shapes = geo.r.filter((r) => values.has(r.c));
  if (!shapes.length) return <p className="msg">{t('no_data')}</p>;
  const k = W / geo.w || 1;
  const placed: (readonly [number, number, number, number])[] = [];
  const order = [...shapes].sort((a, b) => values.get(b.c)! - values.get(a.c)!).map((r) => r.c);

  const events = (code: string) => {
    const show = (ev: PointerEvent) => {
      const box = ref.current!.getBoundingClientRect();
      setTip({
        x: ev.clientX - box.left, y: Math.max(76, ev.clientY - box.top), title: regionName(code),
        rows: [{ value: num.full(values.get(code)!) }, { name: t('rank'), value: `${order.indexOf(code) + 1} / ${order.length}` }],
      });
    };
    return { onPointerMove: show, onPointerDown: show, onPointerLeave: () => setTip(null), onClick: () => onPick?.(code) };
  };

  return (
    <div className="chart plot" ref={ref}>
      {W > 0 && (
        <svg viewBox={`0 0 ${geo.w} ${geo.h}`} width={W} height={geo.h * k} role="img" aria-label={order.map((c) => `${regionName(c)}: ${num.full(values.get(c)!)}`).join('; ')}>
          {[...shapes].sort((a, b) => Number(a.c === selected) - Number(b.c === selected)).map((r, i) => (
            <path key={r.c} d={r.d} className={`region${onPick ? ' pick' : ''}`} style={{ fill: colors.of(values.get(r.c)!).fill, '--i': i } as React.CSSProperties}
              stroke={r.c === selected ? 'var(--ink)' : 'var(--panel)'} strokeWidth={(r.c === selected ? 2.4 : 1.2) / k} {...events(r.c)} />
          ))}
          {[...shapes].sort((a, b) => Number(b.c === TASHKENT_CITY) - Number(a.c === TASHKENT_CITY) || b.bw - a.bw).map((r) => {
            const v = values.get(r.c)!;
            const { fill, ink } = colors.of(v);
            const label = num.short(v);
            const name = regionName(r.c).replace(/ обл\.$/, '');
            const city = r.c === TASHKENT_CITY;
            const w = r.bw * k;
            if (!city && w < textWidth(label, 12.5) + 9) return null;
            const [x, y] = city ? BUBBLE : [r.x + (r.c === TASHKENT_REGION && k > 0.6 ? 16 : 0), r.y];
            const canName = !city && k > 0.6 && w > textWidth(name, 11) + 12;
            const radius = (textWidth(label, 12.5) / 2 + 7) / k;
            // yozuvlar ustma-ust tushsa, kichikroq hududniki yozilmaydi (qiymati yonidagi reytingda va ustiga borganda chiqadi)
            const place = (named: boolean) => {
              const [bx, by] = [Math.max(textWidth(label, 12.5), named ? textWidth(name, 11) : 0) / 2 + 3, named ? 16 : 9];
              const box = [x * k - bx, y * k - by, x * k + bx, y * k + by] as const;
              if (placed.some((p) => p[0] < box[2] && p[2] > box[0] && p[1] < box[3] && p[3] > box[1])) return false;
              placed.push(box);
              return true;
            };
            const withName = canName && place(true);
            if (!withName && !place(false)) return null;
            return (
              <g key={r.c}>
                {city && (
                  <>
                    <line x1={x} y1={y} x2={r.x} y2={r.y} stroke="var(--ink)" strokeWidth={1 / k} pointerEvents="none" />
                    <circle cx={x} cy={y} r={radius} className={`region${onPick ? ' pick' : ''}`} style={{ fill }} stroke={selected === r.c ? 'var(--ink)' : 'var(--panel)'} strokeWidth={2 / k} {...events(r.c)} />
                    {k > 0.6 && <text className="map-name" transform={`translate(${x},${y - radius - 6 / k}) scale(${1 / k})`} textAnchor="middle" fill="var(--ink)">{name}</text>}
                  </>
                )}
                <g transform={`translate(${x},${y}) scale(${1 / k})`} className="map-label" fill={ink} stroke={fill}>
                  {withName && <text className="map-name" y={-4} textAnchor="middle">{name}</text>}
                  <text className="map-value" y={withName ? 11 : 4} textAnchor="middle">{label}</text>
                </g>
              </g>
            );
          })}
        </svg>
      )}
      <Legend items={colors.legend.map((x) => ({ name: x.label, color: x.color }))} />
      <Tooltip tip={tip} width={W} />
    </div>
  );
}
