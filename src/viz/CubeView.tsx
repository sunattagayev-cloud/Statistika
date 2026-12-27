import { useMemo } from 'react';
import { useApp } from '../app-context.ts';
import { useSettings } from '../settings/store.ts';
import { colorScale, worldScale } from './colors.ts';
import type { Cube } from './cube.ts';
import { Player } from './Player.tsx';
import { lastYears, maxAbs, numbers } from './scale.ts';
import type { View } from './spec.ts';
import { Heat } from './views/Heat.tsx';
import { Race } from './views/Race.tsx';
import { RegionMap } from './views/RegionMap.tsx';
import { Stack } from './views/Stack.tsx';
import { TableView } from './views/TableView.tsx';
import { Tree } from './views/Tree.tsx';
import { Trend } from './views/Trend.tsx';
import { WorldMap } from './views/WorldMap.tsx';

/** Shu ma’lumotni qaysi ko‘rinishlarda chizish mumkin; birinchisi — odatdagisi. */
export function viewsOf(cube: Cube): View[] {
  const many = cube.periods.length > 1;
  const time: View[] = many ? ['line', 'heat'] : [];
  if (cube.kind === 'regions') return ['map', ...time, 'table'];
  if (cube.kind === 'world') return ['world', 'race', ...(many ? (['line'] as const) : []), 'table'];
  if (cube.kind === 'rows') return ['race', ...time, 'table'];
  if (cube.kind === 'parts') return many ? ['stack', 'tree', 'race', ...time, 'table'] : ['tree', 'race', 'table'];
  const seasonal = cube.lines.length === 1 && cube.periods.length > 7 && /-[MQ]/.test(cube.periods[0]!);
  return many ? ['line', 'area', 'bar', ...(seasonal ? (['season'] as const) : []), 'table'] : ['bar', 'table'];
}

/** Tanlangan davr: xarita, reyting va treemap birga harakatlanadi. */
export interface Play { index: number; setIndex: (i: number) => void; playing: boolean; setPlaying: (p: boolean) => void }

export function periodsOf(cube: Cube, years: number): string[] {
  return lastYears(cube.periods, years);
}
/** Eng so‘nggi "to‘liq" davr: qatorlarning ko‘pchiligida qiymat bor. */
export function lastFull(cube: Cube, periods: string[]): number {
  const count = periods.map((p) => cube.lines.filter((l) => l.values.has(p)).length);
  const max = Math.max(...count);
  const i = count.findLastIndex((n) => n >= max * 0.6);
  return i < 0 ? periods.length - 1 : i;
}

interface Props { cube: Cube; view: View; periods: string[]; play: Play; big?: boolean }

export function CubeView({ cube, view, periods, play, big }: Props) {
  const { t, f, route, go } = useApp();
  useSettings(); // yozuv o‘lchami o‘zgarsa, qayta chiziladi
  const num = useMemo(() => numbers(cube, maxAbs(cube, cube.kind === 'lines'), f, route.lang), [cube, f, route.lang]);
  const index = Math.min(play.index, periods.length - 1);
  const at = periods[index];
  const height = big ? Math.max(340, Math.min(620, innerHeight - 300)) : undefined;

  const cells = useMemo(() => cube.lines.flatMap((l) => periods.flatMap((p) => l.values.get(p) ?? [])), [cube, periods]);
  const colors = useMemo(
    // xaritada ranglar shu davrdagi hududlarni taqqoslaydi; o‘sish sur’atlarida va jadvalda — hamma davr uchun bitta shkala
    () => (view === 'world' ? worldScale(maxAbs(cube), num.brief) : colorScale(cube.signed || view === 'heat' ? cells : cube.lines.flatMap((l) => l.values.get(at ?? '') ?? []), cube.signed, num.short)),
    [cells, cube, at, view, num],
  );
  if (!at || !cube.lines.length) return <p className="msg">{t('no_data')}</p>;

  const pick = cube.kind === 'regions' ? (code: string) => go({ query: { region: code === route.region ? null : code } }) : undefined;
  const comparable = cube.total && (cube.signed || cube.unit.kind !== 'amount') ? cube.total : null;
  const player = <Player periods={periods} index={index} onIndex={play.setIndex} playing={play.playing} onPlaying={play.setPlaying} />;

  if (view === 'map') {
    const values = new Map(cube.lines.flatMap((l) => (l.values.has(at) ? [[l.key, l.values.get(at)!] as const] : [])));
    return (
      <>
        {player}
        <div className="map-pair">
          <RegionMap values={values} num={num} colors={colors} selected={route.region} onPick={pick} />
          <Race lines={cube.lines} total={comparable} num={num} at={at} limit={15} selected={route.region} onPick={pick} />
        </div>
      </>
    );
  }
  if (view === 'world') {
    return (
      <>
        {player}
        <div className="map-pair world">
          <WorldMap lines={cube.lines} at={at} num={num} colors={colors} />
          <Race lines={cube.lines} num={num} at={at} limit={12} />
        </div>
      </>
    );
  }
  if (view === 'race') return <>{player}<Race lines={cube.lines} total={cube.kind === 'rows' || cube.kind === 'regions' ? comparable : null} num={num} at={at} limit={big ? 24 : 12} selected={route.region} onPick={pick} /></>;
  if (view === 'tree') return <>{player}<Tree lines={cube.lines} at={at} num={num} pct={cube.unit.kind === 'pct'} height={height ?? 330} /></>;
  if (view === 'stack') return <Stack lines={cube.lines} periods={periods} num={num} pct={cube.unit.kind === 'pct'} height={height} />;
  if (view === 'heat') {
    const order = [...cube.lines].sort((a, b) => (b.values.get(at) ?? -Infinity) - (a.values.get(at) ?? -Infinity));
    const rows = [...(comparable ? [comparable] : []), ...order].map((l) => ({ key: l.key, name: l.name, bold: l === comparable || l.key === route.region, cells: periods.map((p) => l.values.get(p)) }));
    return <Heat rows={rows} cols={periods.map((p) => ({ key: p, name: f.short(p), full: f.period(p) }))} num={num} colors={colors} limit={big ? 40 : 15} onPick={pick} />;
  }
  if (view === 'season') {
    const line = cube.lines[0]!;
    const years = [...new Set(periods.map((p) => p.slice(0, 4)))].reverse().slice(0, big ? 30 : 12);
    const parts = [...new Set(periods.map((p) => p.slice(5)))].sort();
    return (
      <Heat rows={years.map((y) => ({ key: y, name: y, cells: parts.map((m) => line.values.get(`${y}-${m}`)) }))} num={num} limit={40}
        colors={cube.signed ? colors : colorScale(years.flatMap((y) => parts.flatMap((m) => line.values.get(`${y}-${m}`) ?? [])), false, num.short)}
        cols={parts.map((m) => ({ key: m, name: m.slice(1), full: f.part(m) }))} />
    );
  }
  if (view === 'table') return <TableView lines={[...(cube.total ? [cube.total] : []), ...cube.lines]} periods={periods} num={num} selected={route.region} />;
  return <Trend cube={cube} periods={periods} num={num} type={view} region={route.region} height={height} />;
}
