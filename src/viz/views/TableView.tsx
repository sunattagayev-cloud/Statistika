import { useState } from 'react';
import { useApp } from '../../app-context.ts';
import type { Line } from '../cube.ts';
import type { Num } from '../scale.ts';

const STEP = 60;

/** Aniq raqamlar: yangi davrlar chapda. */
export function TableView({ lines, periods, num, selected }: { lines: Line[]; periods: string[]; num: Num; selected?: string }) {
  const { t, f } = useApp();
  const [n, setN] = useState(STEP);
  const newest = [...periods].reverse();
  return (
    <>
      <div className="scroll tall">
        <table>
          <thead><tr><th scope="col"><span className="sr">{t('data')}</span></th>{newest.map((p) => <th scope="col" key={p}>{f.short(p)}</th>)}</tr></thead>
          <tbody>
            {lines.slice(0, n).map((l) => (
              <tr key={l.key} className={l.key === selected ? 'on' : undefined}>
                <th scope="row">{l.name}</th>
                {newest.map((p) => <td key={p}>{l.values.has(p) ? num.short(l.values.get(p)!) : '—'}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {lines.length > n && <button type="button" className="button more" onClick={() => setN(n + STEP)}>{t('more')}</button>}
    </>
  );
}
