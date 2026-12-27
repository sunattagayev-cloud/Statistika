import { useApp } from '../app-context.ts';
import { RankBars } from '../charts/RankBars.tsx';
import { RegionMap } from '../charts/RegionMap.tsx';
import { COUNTRY, IDS } from '../data/ids.ts';
import { series, yearOnYear, type Field } from '../data/indicators.ts';
import { useDatasets } from '../data/load.ts';
import type { Regions } from '../data/use-regions.ts';
import { useRegions } from '../data/use-regions.ts';
import { INDICATORS } from '../i18n/names.ts';
import type { StringKey } from '../i18n/strings.ts';
import { Card, Message } from '../ui/Card.tsx';

const NATIONAL = { gdp: IDS.gdpQuarterly, cpi: IDS.cpiMonthly };

function Spark({ values }: { values: number[] }) {
  if (values.length < 2) return null;
  const [w, h] = [120, 30];
  const [lo, hi] = [Math.min(...values), Math.max(...values)];
  const pt = (v: number, i: number) => [2 + (i / (values.length - 1)) * (w - 7), h - 4 - ((v - lo) / (hi - lo || 1)) * (h - 8)] as const;
  const [ex, ey] = pt(values.at(-1)!, values.length - 1);
  return (
    <svg className="spark" viewBox={`0 0 ${w} ${h}`} aria-hidden="true">
      <polyline points={values.map((v, i) => pt(v, i).join()).join(' ')} fill="none" stroke="var(--series-1)" strokeWidth={2} strokeLinejoin="round" />
      <circle cx={ex} cy={ey} r={3} fill="var(--series-1)" />
    </svg>
  );
}

interface KpiProps {
  label: StringKey;
  period: string;
  value: string;
  unit?: string;
  change: number;
  /** Foiz ko‘rsatkichlarda farq foiz punktda beriladi. */
  points?: boolean;
  nominal?: boolean;
  /** 1 — o‘sish yaxshi, −1 — o‘sish yomon, 0 — betaraf. */
  good: 1 | 0 | -1;
  trend: number[];
}

function Kpi({ label, period, value, unit, change, points, nominal, good, trend }: KpiProps) {
  const { t, f } = useApp();
  const flat = Math.abs(change) < 0.05;
  const tone = flat || !good ? '' : change * good > 0 ? ' ok' : ' bad';
  return (
    <article className="card kpi">
      <h2>{t(label)}</h2>
      <p className="kpi-period">{period}</p>
      <p className="kpi-value"><b>{value}</b>{unit && <span>{unit}</span>}</p>
      <p className={`kpi-change${tone}`}>
        <b>{points ? `${f.signed(change)} ${t('pp')}` : f.spct(change)}</b> {t('vs_year')}{nominal && `, ${t('nominal')}`}
      </p>
      <Spark values={trend} />
    </article>
  );
}

function RegionKpi({ data, field, label }: { data: Regions; field: Field; label: StringKey }) {
  const { t, l, f, route, regionName } = useApp();
  const src: Field = field === 'pop' ? 'pop_mln' : field;
  const values = data.line(route.region, src);
  const years = [...values.keys()];
  const last = years.at(-1);
  if (!last) return null;
  const now = values.get(last)!;
  const prev = values.get(String(Number(last) - 1)) ?? NaN;
  const rate = field === 'unemp';
  const ind = INDICATORS.find((i) => i.field === field)!;
  const when = field === 'pop' ? f.firstJanuary(last) : f.year(last);
  return (
    <Kpi label={label} period={route.region === COUNTRY ? when : `${regionName()}, ${when}`}
      value={rate ? f.pct(now) : f.num(now, field === 'pop' ? 2 : ind.digits)} unit={rate ? undefined : field === 'pop' ? t('mln_people') : l(ind.unit)}
      change={rate ? now - prev : (now / prev - 1) * 100} points={rate} nominal={!rate && field !== 'pop'} good={rate ? -1 : field === 'pop' ? 0 : 1} trend={[...values.values()]} />
  );
}

export function Overview() {
  const { t, f, go, route, regionName } = useApp();
  const regions = useRegions();
  const national = useDatasets(NATIONAL);
  if (regions.status !== 'ok') return <Message status={regions.status} />;
  if (national.status !== 'ok') return <Message status={national.status} />;

  const gdp = series(national.data.gdp, COUNTRY, -100);
  const g = gdp.at(-1)!;
  const sameQuarter = gdp.filter((p) => p.period.slice(4) === g.period.slice(4));
  const cpi = yearOnYear(series(national.data.cpi, '1'));
  const c = cpi.at(-1)!;
  const year = regions.data.years('grp_pc').at(-1)!;
  const values = regions.data.byRegion('grp_pc', year);
  const pick = (code: string) => go({ query: { region: code === route.region ? null : code } });
  const mln = (v: number) => `${f.num(v)}\u00a0${t('mln')} ${t('soum')}`;

  return (
    <>
      <div className="kpis">
        <Kpi label="kpi_gdpq" period={f.yearToDate(g.period)} value={f.spct(g.value)} change={g.value - (sameQuarter.at(-2)?.value ?? NaN)} points good={1} trend={sameQuarter.map((p) => p.value)} />
        <Kpi label="kpi_cpi" period={f.period(c.period)} value={f.pct(c.value)} change={c.value - (cpi.at(-13)?.value ?? NaN)} points good={-1} trend={cpi.map((p) => p.value)} />
        <RegionKpi data={regions.data} field="grp" label="kpi_grp" />
        <RegionKpi data={regions.data} field="grp_pc" label="kpi_grp_pc" />
        <RegionKpi data={regions.data} field="inv" label="kpi_inv" />
        <RegionKpi data={regions.data} field="wage" label="kpi_wage" />
        <RegionKpi data={regions.data} field="pop" label="kpi_pop" />
        <RegionKpi data={regions.data} field="unemp" label="kpi_unemp" />
      </div>
      <div className="grid map-grid">
        <Card title={t('map_title', { year })} sub={t('map_sub')} sources={[IDS.grpPerCapita]}>
          <RegionMap values={values} short={(v) => f.num(v)} format={mln} selected={route.region} onPick={pick} />
        </Card>
        <Card title={t('rank_title')} sub={t('rank_pc_sub')} sources={[IDS.grpPerCapita]}>
          <RankBars onPick={pick} format={(v) => f.num(v)}
            rows={[...values].sort((a, b) => b[1] - a[1]).map(([id, value]) => ({ id, value, name: regionName(id), selected: id === route.region }))} />
        </Card>
      </div>
    </>
  );
}
