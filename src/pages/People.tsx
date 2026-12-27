import { useApp } from '../app-context.ts';
import { color, Legend } from '../charts/common.tsx';
import { XYChart } from '../charts/XYChart.tsx';
import { IDS } from '../data/ids.ts';
import { useRegions } from '../data/use-regions.ts';
import { Card, Message } from '../ui/Card.tsx';
import { RegionChart } from './RegionChart.tsx';

export function People() {
  const { t, f, route, regionName } = useApp();
  const regions = useRegions();
  if (regions.status !== 'ok') return <Message status={regions.status} />;
  const d = regions.data;
  const vital = (['births', 'deaths', 'natural'] as const).map((k, i) => ({ id: k, name: t(k), color: color(i), values: d.line(route.region, k) }));
  return (
    <div className="grid">
      <Card title={t('kpi_pop')} sub={`${regionName()}, ${t('pop_sub')}`} sources={[IDS.population]}>
        <RegionChart data={d} field="pop_mln" bars format={(v) => f.num(v, 2)} title={f.firstJanuary} />
      </Card>
      <Card title={t('vital_title')} sub={`${regionName()}, ${t('vital_sub')}`} legend={<Legend items={vital} />} sources={[IDS.births, IDS.deaths]}>
        <XYChart x={d.years('births').map(String)} series={vital} zero format={(v) => f.num(v)} />
      </Card>
      <Card title={t('kpi_wage')} sub={`${regionName()}, ${t('wage_sub')}`} sources={[IDS.wages]}>
        <RegionChart data={d} field="wage" compare zero format={(v) => f.num(v, 2)} />
      </Card>
      <Card title={t('kpi_unemp')} sub={`${regionName()}. ${t('unemp_sub')}`} sources={[IDS.unemployed, IDS.labourForce]}>
        <RegionChart data={d} field="unemp" compare zero format={f.pct} />
      </Card>
    </div>
  );
}
