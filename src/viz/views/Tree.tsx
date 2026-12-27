import { hierarchy, treemap } from 'd3-hierarchy';
import { useState } from 'react';
import { useApp } from '../../app-context.ts';
import type { Line } from '../cube.ts';
import { textWidth, useWidth } from '../hooks.ts';
import type { Num } from '../scale.ts';
import { Tooltip, type Tip } from '../tip.tsx';

interface Node { key: string; name: string; value: number }

/** Tarkib: to‘rtburchak yuzasi — ulush. Davr almashsa, bo‘laklar silliq kattalashadi yoki kichrayadi. */
export function Tree({ lines, at, num, pct, height = 320 }: { lines: Line[]; at: string; num: Num; pct?: boolean; height?: number }) {
  const { t, f } = useApp();
  const [ref, W] = useWidth<HTMLDivElement>();
  const [tip, setTip] = useState<Tip | null>(null);
  const data: Node[] = lines.flatMap((l) => ((l.values.get(at) ?? 0) > 0 ? [{ key: l.key, name: l.name, value: l.values.get(at)! }] : []));
  const sum = data.reduce((a, d) => a + d.value, 0);
  const part = (v: number) => (pct ? num.full(v) : f.pct((v / sum) * 100));
  if (!sum) return <p className="msg">{t('no_data')}</p>;
  const root = treemap<{ children?: Node[] } | Node>().size([W || 1, height]).paddingInner(2).round(true)(
    hierarchy<{ children?: Node[] } | Node>({ children: data }, (d) => ('children' in d ? d.children : undefined)).sum((d) => ('value' in d ? d.value : 0)).sort((a, b) => b.value! - a.value!),
  );
  const leaves = root.leaves().map((n, i, all) => ({ ...(n.data as Node), x: n.x0, y: n.y0, w: n.x1 - n.x0, h: n.y1 - n.y0, tone: Math.max(1, 5 - Math.floor((i / Math.max(5, all.length)) * 5)) }));
  return (
    <div className="chart tree" ref={ref} style={{ height }} role="img" aria-label={leaves.map((n) => `${n.name}: ${part(n.value)}`).join('; ')}>
      {W > 0 && [...leaves].sort((a, b) => (a.key < b.key ? -1 : 1)).map((n) => {
        const share = part(n.value);
        const words = Math.max(...n.name.split(/[\s-]+/).map((x) => textWidth(x, 12)));
        const showName = n.w > Math.min(words, 90) + 14 && n.h > 40;
        const showShare = n.w > textWidth(share, 12) + 12 && n.h > 20;
        const at = (ev: React.PointerEvent) => {
          const box = ref.current!.getBoundingClientRect();
          setTip({ x: ev.clientX - box.left, y: Math.max(70, ev.clientY - box.top), title: n.name, rows: pct ? [{ value: share }] : [{ value: num.full(n.value) }, { name: t('share'), value: share }] });
        };
        return (
          <div key={n.key} className="tile" style={{ left: n.x, top: n.y, width: n.w, height: n.h, background: `var(--seq-${n.tone})`, color: `var(--seq-ink-${n.tone})` }} onPointerMove={at} onPointerDown={at} onPointerLeave={() => setTip(null)}>
            {showName && <span style={{ WebkitLineClamp: Math.max(1, Math.floor((n.h - 28) / 16)) }}>{n.name}</span>}
            {showShare && <b>{share}</b>}
          </div>
        );
      })}
      <Tooltip tip={tip} width={W} />
    </div>
  );
}
