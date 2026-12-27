import { CalendarDays, ChartArea, ChartBar, ChartColumn, ChartColumnStacked, ChartLine, Download, Globe, Grid3x3, ImageDown, LayoutDashboard, Map as MapIcon, Maximize2, Star, Table2, type LucideIcon } from 'lucide-react';
import { useMemo, useRef, useState, type ReactNode } from 'react';
import { useApp } from '../app-context.ts';
import { COUNTRY } from '../data/ids.ts';
import { useDatasets } from '../data/load.ts';
import type { L4 } from '../data/types.ts';
import { toggleStar, useSettings } from '../settings/store.ts';
import { downloadCsv } from '../ui/csv.ts';
import { Dialog } from '../ui/Dialog.tsx';
import { downloadPng } from '../ui/png.ts';
import { buildCube, type Cube } from './cube.ts';
import { CubeView, lastFull, periodsOf, viewsOf, type Play } from './CubeView.tsx';
import { useSeen } from './hooks.ts';
import { maxAbs, numbers } from './scale.ts';
import { datasetIds, type Spec, type View } from './spec.ts';

const ICONS: Record<View, LucideIcon> = {
  map: MapIcon, world: Globe, race: ChartBar, line: ChartLine, area: ChartArea, bar: ChartColumn, stack: ChartColumnStacked, tree: LayoutDashboard, heat: Grid3x3, season: CalendarDays, table: Table2,
};
const TREND: View[] = ['line', 'area', 'bar'];
const HTML_VIEWS: View[] = ['race', 'tree', 'table'];

interface CubeCardProps {
  cube: Cube;
  title: string;
  sub?: string;
  note?: string;
  wide?: boolean;
  view?: View;
  /** Saralanganlar kaliti. */
  star?: string;
  /** Sarlavha ostidagi qo‘shimcha boshqaruv (mahsulot tanlash va h.k.). */
  extra?: ReactNode;
  /** Maxsus chizma: birinchi ko‘rinish o‘rnida turadi. */
  custom?: { icon: LucideIcon; label: string; render: (at: string, big: boolean) => ReactNode; player: (periods: string[], play: Play) => ReactNode };
  sources?: boolean;
}

/** Bitta kub uchun karta: ko‘rinishni almashtirish, katta ekran, saralash, CSV va PNG. */
export function CubeCard({ cube, title, sub, note, wide, view: preferred, star, extra, custom, sources = true }: CubeCardProps) {
  const { t, f, href, route, regionName } = useApp();
  const settings = useSettings();
  const card = useRef<HTMLElement>(null);
  const [chosen, setChosen] = useState<View | 'custom' | null>(null);
  const [full, setFull] = useState(false);
  const [index, setIndex] = useState<number | null>(null);
  const [playing, setPlaying] = useState(false);

  const views = custom ? (['table'] as View[]) : viewsOf(cube);
  const base = preferred && views.includes(preferred) ? preferred : views[0]!;
  const auto = settings.trend !== 'auto' && TREND.includes(base) && views.includes(settings.trend) ? settings.trend : base;
  const view = chosen && chosen !== 'custom' && views.includes(chosen) ? chosen : custom ? 'custom' : auto;
  const periods = useMemo(() => periodsOf(cube, settings.years), [cube, settings.years]);
  const play: Play = { index: Math.min(index ?? lastFull(cube, periods), periods.length - 1), setIndex, playing, setPlaying };

  const num = numbers(cube, maxAbs(cube, cube.kind === 'lines'), f, route.lang);
  const where = cube.regional && route.region !== COUNTRY ? regionName() : cube.kind !== 'regions' && cube.kind !== 'world' ? t('republic') : '';
  const subtitle = [sub, !custom && num.unit && !(num.unit === '%' && sub?.includes('%')) ? num.unit : '', where].filter(Boolean).join(' · ');
  const starred = star ? settings.stars.includes(star) : false;
  const file = `stat-uz-${cube.ids.slice(0, 4).join('-')}`;

  const csv = () => {
    const lines = [...(cube.total ? [cube.total] : []), ...cube.lines];
    downloadCsv(file, [['code', [title, num.unit].filter(Boolean).join(', '), ...cube.periods], ...lines.map((l) => [l.key, l.name, ...cube.periods.map((p) => (l.values.has(p) ? Number((l.values.get(p)! / num.div).toPrecision(12)) : null))])]);
  };
  const body = (big: boolean) =>
    view === 'custom' ? <>{custom!.player(periods, play)}{custom!.render(periods[play.index]!, big)}</> : <CubeView cube={cube} view={view} periods={periods} play={play} big={big} />;
  const switcher = (views.length > 1 || custom) && (
    <div className="views" role="group" aria-label={t('show_as')}>
      {custom && <button type="button" aria-pressed={view === 'custom'} aria-label={custom.label} title={custom.label} onClick={() => setChosen('custom')}><custom.icon size={15} /></button>}
      {views.map((v) => {
        const Icon = ICONS[v];
        return <button type="button" key={v} data-view={v} aria-pressed={v === view} aria-label={t(`view_${v}`)} title={t(`view_${v}`)} onClick={() => setChosen(v)}><Icon size={15} /></button>;
      })}
    </div>
  );

  return (
    <article className={`card viz${wide ? ' wide' : ''}`} ref={card}>
      <div className="card-head"><h3>{title}</h3>{switcher}</div>
      {subtitle && <p className="sub">{subtitle}</p>}
      {extra}
      <div className="card-body" key={view}>{!full && body(false)}</div>
      {note && <p className="note">{note}</p>}
      <div className="card-foot">
        {sources && (
          <p className="src">
            stat.uz{cube.ids.length <= 6 && cube.ids.map((id, i) => <span key={id}>{i ? ', ' : ': '}<a href={href({ page: 'jadval', id: String(id) })}>{id}</a></span>)}
          </p>
        )}
        <div className="acts">
          {star && <button type="button" className={`icon${starred ? ' on' : ''}`} aria-pressed={starred} onClick={() => toggleStar(star)} aria-label={t(starred ? 'star_remove' : 'star_add')} title={t(starred ? 'star_remove' : 'star_add')}><Star size={15} /></button>}
          {!HTML_VIEWS.includes(view as View) && <button type="button" className="icon" onClick={() => void downloadPng(card.current!, file, title, [subtitle, (view === 'map' || view === 'world' || view === 'custom') && f.period(periods[play.index]!)].filter(Boolean).join(' · '), `${t('source')}: stat.uz (CC BY 4.0) · ${t('title')}`)} aria-label={t('png')} title={t('png')}><ImageDown size={15} /></button>}
          <button type="button" className="icon" onClick={csv} aria-label={t('csv')} title={t('csv')}><Download size={15} /></button>
          <button type="button" className="icon" onClick={() => setFull(true)} aria-label={t('expand')} title={t('expand')}><Maximize2 size={15} /></button>
        </div>
      </div>
      {full && (
        <Dialog title={title} className="full" onClose={() => setFull(false)}>
          <div className="full-sub"><p className="sub">{subtitle}</p>{switcher}</div>
          {extra}
          <div className="card-body">{body(true)}</div>
          {note && <p className="note">{note}</p>}
        </Dialog>
      )}
    </article>
  );
}

export function Skeleton({ title, wide, error }: { title: string; wide?: boolean; error?: boolean }) {
  const { t } = useApp();
  return (
    <article className={`card viz${wide ? ' wide' : ''}`} aria-busy={!error}>
      <div className="card-head"><h3>{title}</h3></div>
      {error ? <p className="msg" role="alert">{t('error')}</p> : <div className="skeleton" />}
    </article>
  );
}

/** Tavsif bo‘yicha karta: ekranga yaqinlashganda jadvallarini yuklaydi. */
export function SpecCard({ spec, star, extra, wide = spec.wide }: { spec: Spec; star?: string; extra?: ReactNode; wide?: boolean }) {
  const { l, route } = useApp();
  const [ref, seen] = useSeen<HTMLDivElement>();
  return (
    <div ref={ref} className={`reveal${wide ? ' wide' : ''}${seen ? ' seen' : ''}`}>
      {seen ? <Loaded spec={spec} star={star} extra={extra} region={route.region} /> : <Skeleton title={l(spec.title)} />}
    </div>
  );
}

function Loaded({ spec, star, extra, region }: { spec: Spec; star?: string; extra?: ReactNode; region: string }) {
  const { l, route } = useApp();
  const ids = datasetIds(spec);
  const loaded = useDatasets(Object.fromEntries(ids.map((id) => [id, id])) as Record<number, number>);
  const data = loaded.status === 'ok' ? loaded.data : null;
  const cube = useMemo(() => data && buildCube(spec, data, { lang: route.lang, region }), [data, spec, route.lang, region]);
  if (!cube) return <Skeleton title={l(spec.title)} error={loaded.status === 'error'} />;
  return <CubeCard cube={cube} title={l(spec.title)} sub={text(l, spec.sub)} note={text(l, spec.note)} view={spec.view} star={star} extra={extra} />;
}
const text = (l: (x: L4 | undefined) => string, x?: L4) => (x ? l(x) : undefined);
