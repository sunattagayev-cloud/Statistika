import { useState } from 'react';
import { useApp } from '../../app-context.ts';
import { textWidth, useWidth } from '../hooks.ts';
import { Tooltip, type Tip } from '../tip.tsx';

export interface AgeGroup { from: number; to: number; women: number; men: number }
/** Oxirgi guruh (65+) ochiq: chizmada 20 yil deb olinadi. */
const TOP_AGE = 85;

/** Yosh piramidasi: ustun balandligi — necha yoshni qamragani, kengligi — bitta yoshga o‘rtacha kishi. Yuza = odamlar soni. */
export function Pyramid({ groups, max, big }: { groups: AgeGroup[]; max: number; big?: boolean }) {
  const { t, f } = useApp();
  const [ref, W] = useWidth<HTMLDivElement>();
  const [tip, setTip] = useState<Tip | null>(null);
  const H = big ? Math.max(380, innerHeight - 330) : 430;
  const [top, bottom, mid] = [26, H - 24, textWidth('60–64') + 12];
  const y = (age: number) => bottom - (age / TOP_AGE) * (bottom - top);
  const half = Math.max(1, (W - mid) / 2);
  const x = (v: number) => (v / max) * (half - 4);
  const total = groups.reduce((a, g) => a + g.women + g.men, 0);
  const name = (g: AgeGroup) => (g.to >= TOP_AGE ? `${g.from}+` : `${g.from}–${g.to - 1}`);
  const people = (v: number) => `${f.num(v, 1)}\u00a0${t('thousand_people')}`;
  const sides = [
    { key: 'women' as const, color: 'var(--series-2)', x0: half, dir: -1 },
    { key: 'men' as const, color: 'var(--series-1)', x0: half + mid, dir: 1 },
  ];
  return (
    <div className="chart">
      <div className="plot" ref={ref}>
        {W > 0 && (
          <svg width={W} height={H} role="img" aria-label={groups.map((g) => `${name(g)}: ${t('women')} ${people(g.women)}, ${t('men')} ${people(g.men)}`).join('; ')}>
            {sides.map((s) => {
              const sum = groups.reduce((a, g) => a + g[s.key], 0);
              return (
                <g key={s.key}>
                  <text className="value strong" x={s.dir < 0 ? half - 2 : half + mid + 2} y={14} textAnchor={s.dir < 0 ? 'end' : 'start'}>{[t(s.key), W > 560 && `${f.num(sum / 1000, 2)} ${t('mln')}`, f.pct((sum / total) * 100)].filter(Boolean).join(' · ')}</text>
                  {groups.map((g) => {
                    const w = x(g[s.key] / (g.to - g.from));
                    const h = y(g.from) - y(g.to);
                    const label = f.num(g[s.key], 0);
                    const show = () => setTip({ x: s.x0 + (s.dir * w) / 2, y: Math.max(90, y(g.to)), title: `${name(g)} ${t('years_old')}`, rows: [{ name: t(s.key), color: s.color, value: people(g[s.key]) }, { name: t('share'), value: f.pct(((g.women + g.men) / total) * 100) }] });
                    return (
                      <g key={g.from} onPointerEnter={show} onPointerDown={show} onPointerLeave={() => setTip(null)}>
                        <rect className="bar-x" style={{ transform: `scaleX(${w / half})`, transformOrigin: `${s.x0}px 0` }} x={s.dir < 0 ? 0 : s.x0} width={half} y={y(g.to) + 0.75} height={Math.max(1, h - 1.5)} fill={s.color} />
                        {h > 13 && w > textWidth(label, 11) + 14 && <text className="inside" x={s.x0 + s.dir * 7} y={(y(g.from) + y(g.to)) / 2} dy=".34em" textAnchor={s.dir < 0 ? 'end' : 'start'}>{label}</text>}
                      </g>
                    );
                  })}
                </g>
              );
            })}
            {groups.map((g) => y(g.from) - y(g.to) > 12 && <text key={g.from} className="tick" x={half + mid / 2} y={(y(g.from) + y(g.to)) / 2} dy=".34em" textAnchor="middle">{name(g)}</text>)}
            <text className="tick" x={half + mid / 2} y={H - 6} textAnchor="middle">{t('age')}</text>
          </svg>
        )}
        <Tooltip tip={tip} width={W} />
      </div>
    </div>
  );
}
