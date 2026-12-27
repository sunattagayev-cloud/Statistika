import { Pause, Play } from 'lucide-react';
import { useEffect } from 'react';
import { useApp } from '../app-context.ts';
import { STEP_MS, useSettings } from '../settings/store.ts';

interface Props { periods: string[]; index: number; onIndex: (i: number) => void; playing: boolean; onPlaying: (p: boolean) => void }

/** Davrlarni surish va o‘ynatish: xarita va reyting yillar bo‘yicha harakatlanadi. */
export function Player({ periods, index, onIndex, playing, onPlaying }: Props) {
  const { t, f } = useApp();
  const { speed } = useSettings();
  useEffect(() => {
    if (!playing) return;
    if (index >= periods.length - 1) {
      onPlaying(false);
      return;
    }
    const id = setTimeout(() => onIndex(index + 1), STEP_MS[speed]);
    return () => clearTimeout(id);
  }, [playing, index, periods.length, speed, onIndex, onPlaying]);
  if (periods.length < 2) return <p className="player-label">{f.period(periods[0] ?? '')}</p>;
  const toggle = () => {
    if (!playing && index >= periods.length - 1) onIndex(0);
    onPlaying(!playing);
  };
  return (
    <div className="player">
      <button type="button" className="play" onClick={toggle} aria-label={t(playing ? 'pause' : 'play')} title={t(playing ? 'pause' : 'play')}>{playing ? <Pause size={15} /> : <Play size={15} />}</button>
      <input type="range" min={0} max={periods.length - 1} value={index} aria-label={t('period')} aria-valuetext={f.period(periods[index]!)}
        style={{ '--p': `${(index / (periods.length - 1)) * 100}%` } as React.CSSProperties} onChange={(e) => { onPlaying(false); onIndex(Number(e.target.value)); }} />
      <span className="player-label">{f.period(periods[index]!)}</span>
    </div>
  );
}
