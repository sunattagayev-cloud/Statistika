import { ChartNoAxesColumn } from 'lucide-react';
import { useId, useMemo, useState } from 'react';
import { useApp } from '../app-context.ts';
import { COUNTRY, IDS, REGION_CODES } from '../data/ids.ts';
import { priceFactor, series } from '../data/indicators.ts';
import { useDatasets } from '../data/load.ts';
import { L } from '../i18n/cyr.ts';
import { AGE_IDS, AGES, MARKET } from '../topics/sets.ts';
import type { Cube, Line } from './cube.ts';
import { apply, rowName } from './cube.ts';
import { useSeen } from './hooks.ts';
import { Player } from './Player.tsx';
import { isCustom, type Custom, type Picker, type Widget } from './spec.ts';
import { parseUnit } from './unit.ts';
import { Pyramid, type AgeGroup } from './views/Pyramid.tsx';
import { CubeCard, Skeleton, SpecCard } from './VizCard.tsx';

/** Istalgan vidjet turini chizadi. */
export function WidgetCard({ widget, star, wide }: { widget: Widget; star?: string; wide?: boolean }) {
  if (widget.kind === 'pick') return <PickCard widget={widget} star={star} wide={wide} />;
  if (isCustom(widget)) return <Lazy widget={widget} star={star} wide={wide} />;
  return <SpecCard spec={widget} star={star} wide={wide} />;
}

/** Ro‘yxatdan mahsulot yoki xizmat tanlanadi, karta shu jadvalni hududlar bo‘yicha ko‘rsatadi. */
function PickCard({ widget, star, wide = widget.wide }: { widget: Picker; star?: string; wide?: boolean }) {
  const { l } = useApp();
  const id = useId();
  const [picked, setPicked] = useState(widget.options[0]!.id);
  const extra = (
    <div className="pick">
      <label htmlFor={id}>{l(widget.label)}</label>
      <select id={id} value={picked} onChange={(e) => setPicked(Number(e.target.value))}>
        {widget.options.map((o) => <option key={o.id} value={o.id}>{l(o.name)}</option>)}
      </select>
    </div>
  );
  return <SpecCard spec={{ kind: 'regions', id: picked, title: widget.title, tr: widget.tr, wide }} star={star} extra={extra} />;
}

function Lazy({ widget, star, wide = widget.wide }: { widget: Custom; star?: string; wide?: boolean }) {
  const { l } = useApp();
  const [ref, seen] = useSeen<HTMLDivElement>();
  const Body = { calc: Calculator, market: Market, pyramid: PyramidCard }[widget.kind];
  return <div ref={ref} className={`reveal${wide ? ' wide' : ''}${seen ? ' seen' : ''}`}>{seen ? <Body widget={widget} star={star} /> : <Skeleton title={l(widget.title)} />}</div>;
}
interface BodyProps { widget: Custom; star?: string }

function Calculator({ widget }: BodyProps) {
  const { t, f, l, href } = useApp();
  const id = useId();
  const loaded = useDatasets({ cpi: IDS.cpiMonthly });
  const [amount, setAmount] = useState('100000');
  const [from, setFrom] = useState('');
  if (loaded.status !== 'ok') return <Skeleton title={l(widget.title)} error={loaded.status === 'error'} />;
  const monthly = series(loaded.data.cpi, '1');
  const start = from || monthly[0]!.period;
  const k = priceFactor(monthly, start);
  return (
    <article className="card viz">
      <div className="card-head"><h3>{l(widget.title)}</h3></div>
      <p className="sub">{l(widget.sub)}</p>
      <div className="card-body">
        <div className="form">
          <label htmlFor={`${id}a`}>{t('calc_amount')}</label>
          <input id={`${id}a`} className="amount" type="number" min={0} step={10000} inputMode="numeric" value={amount} onChange={(e) => setAmount(e.target.value)} />
          <label htmlFor={`${id}m`}>{t('calc_month')}</label>
          <select id={`${id}m`} value={start} onChange={(e) => setFrom(e.target.value)}>
            {monthly.slice(0, -1).map((m) => <option key={m.period} value={m.period}>{f.period(m.period)}</option>)}
          </select>
        </div>
        <output className="result" htmlFor={`${id}a ${id}m`}>
          <b>{f.num(Number(amount) * k, 0)} {t('soum')}</b>
          <span>{f.period(monthly.at(-1)!.period)} · {f.spct((k - 1) * 100)}</span>
        </output>
      </div>
      <p className="note">{l(widget.note)}</p>
      <div className="card-foot"><p className="src">stat.uz: <a href={href({ page: 'jadval', id: String(IDS.cpiMonthly) })}>{IDS.cpiMonthly}</a></p></div>
    </article>
  );
}

function Market({ widget, star }: BodyProps) {
  const { t, l, route, regionName } = useApp();
  const id = useId();
  const loaded = useDatasets(MARKET);
  const [picked, setPicked] = useState('');
  const data = loaded.status === 'ok' ? loaded.data : null;
  const first = data?.['1726']!;
  const goods = data ? first.rows.map((r) => ({ code: r.c, name: rowName(first, r, route.lang) })).sort((a, b) => a.name.localeCompare(b.name)) : [];
  const code = picked || (goods.find((g) => /mol go‘shti|говядина|beef|мол гўшти/i.test(g.name)) ?? goods[0])?.code || '';
  const cube = useMemo<Cube | null>(() => {
    if (!data) return null;
    const lines: Line[] = REGION_CODES.map((c) => {
      const d = data[c]!;
      const r = d.rows.find((x) => x.c === code);
      return { key: c, name: regionName(c), values: new Map(d.periods.flatMap((p, j) => (r?.v[j] ? [[p, r.v[j]!] as const] : []))) };
    }).filter((x) => x.values.size);
    const periods = [...new Set(lines.flatMap((x) => [...x.values.keys()]))].sort();
    // respublika o‘rniga hududlarning oddiy o‘rtachasi
    const mean = new Map(periods.map((p) => {
      const vs = lines.flatMap((x) => x.values.get(p) ?? []);
      return [p, vs.reduce((a, v) => a + v, 0) / vs.length];
    }));
    return { kind: 'regions', periods, lines, total: { key: COUNTRY, name: t('mean'), values: mean }, unit: { ...parseUnit(data['1726']!), kind: 'rate' }, signed: false, regional: false, ids: Object.values(MARKET) };
  }, [data, code, route.lang]);
  if (!cube) return <Skeleton title={l(widget.title)} error={loaded.status === 'error'} />;
  const extra = (
    <div className="pick">
      <label htmlFor={id}>{t('product')}</label>
      <select id={id} value={code} onChange={(e) => setPicked(e.target.value)}>{goods.map((g) => <option key={g.code} value={g.code}>{g.name}</option>)}</select>
    </div>
  );
  return <CubeCard cube={cube} title={l(widget.title)} sub={l(widget.sub)} note={l(widget.note)} star={star} extra={extra} />;
}

const WOMEN = L('Ayollar', 'Женщины', 'Women');
const MEN = L('Erkaklar', 'Мужчины', 'Men');

function PyramidCard({ widget, star }: BodyProps) {
  const { l, route, t } = useApp();
  const loaded = useDatasets(AGE_IDS);
  const data = loaded.status === 'ok' ? loaded.data : null;
  const cube = useMemo<Cube | null>(() => {
    if (!data) return null;
    const lines = Object.keys(AGE_IDS).map((key): Line => {
      const d = data[key]!;
      const i = Number(key.slice(1));
      const { mult } = parseUnit(d);
      const r = d.rows.find((x) => x.c === route.region);
      const age = i === AGES.length - 2 ? '65+' : `${AGES[i]}–${AGES[i + 1]! - 1}`;
      return { key, name: `${l(key[0] === 'w' ? WOMEN : MEN)}, ${age}`, values: apply(new Map(d.periods.flatMap((p, j) => (r?.v[j] == null ? [] : [[p, r.v[j]! * mult] as const]))), undefined, d.periods) };
    });
    const periods = [...lines[0]!.values.keys()].filter((p) => lines.every((x) => x.values.has(p))).sort();
    return { kind: 'parts', periods, lines, total: null, unit: parseUnit(data['w0']!), signed: false, regional: true, ids: Object.values(AGE_IDS) };
  }, [data, route.region, route.lang]);
  if (!cube) return <Skeleton title={l(widget.title)} error={loaded.status === 'error'} />;
  const groups = (p: string): AgeGroup[] => AGES.slice(0, -1).map((from, i) => ({ from, to: AGES[i + 1]!, women: cube.lines.find((x) => x.key === `w${i}`)!.values.get(p)! / 1000, men: cube.lines.find((x) => x.key === `m${i}`)!.values.get(p)! / 1000 }));
  const max = Math.max(...cube.periods.flatMap((p) => groups(p).flatMap((g) => [g.women / (g.to - g.from), g.men / (g.to - g.from)])));
  return (
    <CubeCard cube={cube} title={l(widget.title)} sub={l(widget.sub)} note={l(widget.note)} star={star}
      custom={{
        icon: ChartNoAxesColumn, label: t('view_pyramid'),
        render: (at, big) => <Pyramid groups={groups(at)} max={max} big={big} />,
        player: (periods, p) => <Player periods={periods} index={p.index} onIndex={p.setIndex} playing={p.playing} onPlaying={p.setPlaying} />,
      }} />
  );
}
