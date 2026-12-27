import { useApp } from '../app-context.ts';
import { color } from '../charts/common.tsx';
import { RankBars } from '../charts/RankBars.tsx';
import { XYChart } from '../charts/XYChart.tsx';
import { COUNTRY, IDS } from '../data/ids.ts';
import { series } from '../data/indicators.ts';
import { useDatasets } from '../data/load.ts';
import { useRegions } from '../data/use-regions.ts';
import { Card, Message } from '../ui/Card.tsx';
import { RegionChart } from './RegionChart.tsx';

const SOURCES = { real: IDS.investmentGrowth };

export function Investment() {
  const { t, f, go, route, regionName } = useApp();
  const regions = useRegions();
  const loaded = useDatasets(SOURCES);
  if (regions.status !== 'ok') return <Message status={regions.status} />;
  if (loaded.status !== 'ok') return <Message status={loaded.status} />;

  const real = series(loaded.data.real, COUNTRY, -100);
  const last = real.at(-1)!;
  const year = regions.data.years('inv').at(-1)!;
  const rows = [...regions.data.byRegion('inv', year)].sort((a, b) => b[1] - a[1]);
  return (
    <>
      <p className="lead">{t('inv_lead', { year: last.period, v: f.spct(last.value) })}</p>
      <div className="grid">
        <Card title={t('inv_title')} sub={`${regionName()}, ${t('trln_sub')}`} sources={[IDS.investment]}>
          <RegionChart data={regions.data} field="inv" bars format={(v) => f.num(v)} />
        </Card>
        <Card title={t('real_title')} sub={t('real_sub')} sources={[IDS.investmentGrowth]}>
          <XYChart x={real.map((p) => p.period)} format={f.spct} barLabel={(v) => f.num(v)}
            series={[{ name: t('republic'), color: color(0), type: 'bar', values: new Map(real.map((p) => [p.period, p.value])) }]} />
        </Card>
        <Card title={t('invshare_title')} sub={regionName()} note={t('invshare_note')} sources={[IDS.investment, IDS.grp]}>
          <RegionChart data={regions.data} field="inv_share" compare zero format={f.pct} />
        </Card>
        <Card title={t('invrank_title', { year })} sub={t('trln_sub')} sources={[IDS.investment]}>
          <RankBars format={(v) => f.num(v)} onPick={(code) => go({ query: { region: code === route.region ? null : code } })}
            rows={rows.map(([id, value]) => ({ id, value, name: regionName(id), selected: id === route.region }))} />
        </Card>
      </div>
    </>
  );
}
