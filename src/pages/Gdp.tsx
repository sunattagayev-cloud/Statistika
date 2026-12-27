import { useApp } from '../app-context.ts';
import { color, Legend } from '../charts/common.tsx';
import { RankBars } from '../charts/RankBars.tsx';
import { StackChart } from '../charts/StackChart.tsx';
import { XYChart } from '../charts/XYChart.tsx';
import { COUNTRY, IDS } from '../data/ids.ts';
import { sectorShares, series, structure } from '../data/indicators.ts';
import { useDatasets } from '../data/load.ts';
import { useRegions } from '../data/use-regions.ts';
import { SECTOR_NAMES } from '../i18n/names.ts';
import { Card, Message } from '../ui/Card.tsx';
import { RegionChart } from './RegionChart.tsx';

const SOURCES = { gdp: IDS.gdpQuarterly, gva: IDS.gva, grp: IDS.grp };

export function Gdp() {
  const { t, f, l, regionName } = useApp();
  const regions = useRegions();
  const loaded = useDatasets(SOURCES);
  if (regions.status !== 'ok') return <Message status={regions.status} />;
  if (loaded.status !== 'ok') return <Message status={loaded.status} />;

  const quarterly = series(loaded.data.gdp, COUNTRY, -100);
  const st = structure(loaded.data.gva, loaded.data.grp);
  const [first, last] = [st[0]!, st.at(-1)!];
  const parts = (['srv', 'ind', 'agr', 'con'] as const).map((id, i) => ({ id: id as string, name: t(id), color: color(i) }));
  parts.push({ id: 'tax', name: t('tax'), color: 'var(--rest-mark)' });

  return (
    <>
      <p className="lead">
        {t('gdp_lead', { year: last.year, year0: first.year, srv: f.pct(last.srv), srv0: f.pct(first.srv), agr: f.pct(last.agr), agr0: f.pct(first.agr) })}
      </p>
      <div className="grid">
        <Card title={t('gdpq_title')} sub={t('gdpq_sub')} sources={[IDS.gdpQuarterly]}>
          <XYChart x={quarterly.map((p) => p.period)} zero format={f.spct} title={f.yearToDate}
            series={[{ name: t('republic'), color: color(0), values: new Map(quarterly.map((p) => [p.period, p.value])) }]} />
        </Card>
        <Card title={t('growth_title')} sub={`${regionName()}. ${t('prev_year_sub')}`} sources={[IDS.grpGrowth]}>
          <RegionChart data={regions.data} field="growth" bars compare format={f.spct} barLabel={(v) => f.num(v)} />
        </Card>
        <Card title={t('kpi_grp')} sub={`${regionName()}, ${t('trln_sub')}`} note={t('grp_note')} sources={[IDS.grp]}>
          <RegionChart data={regions.data} field="grp" bars format={(v) => f.num(v)} />
        </Card>
        <Card title={t('struct_title')} sub={t('share_sub')} legend={<Legend items={parts} />} sources={[IDS.gva, IDS.grp]}>
          <StackChart parts={parts} rows={st.map(({ year, ...values }) => ({ key: String(year), values }))} />
        </Card>
        <Card wide title={t('sectors_title', { year: last.year })} sub={t('share_sub')} sources={[IDS.gva, IDS.grp]}>
          <RankBars format={f.pct} rows={sectorShares(loaded.data.gva, loaded.data.grp, last.year).map((s) => ({ id: s.code, value: s.value, name: l(SECTOR_NAMES[s.code]) }))} />
        </Card>
      </div>
    </>
  );
}
