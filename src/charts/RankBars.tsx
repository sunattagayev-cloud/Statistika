import { useApp } from '../app-context.ts';
import { color } from './common.tsx';

export interface RankRow { id: string; name: string; value: number; selected?: boolean }
interface Props { rows: RankRow[]; format: (v: number) => string; onPick?: (id: string) => void }

/** Gorizontal reyting. Qiymatlar yozib qo‘yilgan, `onPick` berilsa qatorlar tugmaga aylanadi. */
export function RankBars({ rows, format, onPick }: Props) {
  const { t } = useApp();
  if (!rows.length) return <p className="msg">{t('no_data')}</p>;
  const lo = Math.min(0, ...rows.map((r) => r.value));
  const hi = Math.max(0, ...rows.map((r) => r.value));
  const at = (v: number) => ((v - lo) / (hi - lo || 1)) * 100;
  return (
    <div className="rank">
      {rows.map((r) => {
        const from = at(Math.min(0, r.value));
        const body = (
          <>
            <span className="rank-name">{r.name}</span>
            <span className="rank-track"><i style={{ left: `${from}%`, width: `${Math.max(0.6, at(Math.max(0, r.value)) - from)}%`, background: color(0) }} /></span>
            <span className="rank-value">{format(r.value)}</span>
          </>
        );
        return onPick ? (
          <button type="button" key={r.id} className="rank-row" aria-pressed={!!r.selected} onClick={() => onPick(r.id)}>{body}</button>
        ) : (
          <div key={r.id} className="rank-row">{body}</div>
        );
      })}
    </div>
  );
}
