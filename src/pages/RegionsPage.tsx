import { useApp } from '../app-context.ts';
import { RankBars } from '../charts/RankBars.tsx';
import { RegionMap } from '../charts/RegionMap.tsx';
import { COUNTRY, IDS, REGION_CODES } from '../data/ids.ts';
import type { Field } from '../data/indicators.ts';
import { useRegions } from '../data/use-regions.ts';
import { INDICATORS } from '../i18n/names.ts';
import { Card, Message } from '../ui/Card.tsx';
import { downloadCsv } from '../ui/csv.ts';

const SOURCES: Partial<Record<Field, number[]>> = {
  grp_pc: [IDS.grpPerCapita], grp: [IDS.grp], growth: [IDS.grpGrowth], inv: [IDS.investment], inv_share: [IDS.investment, IDS.grp],
  wage: [IDS.wages], unemp: [IDS.unemployed, IDS.labourForce], pop: [IDS.population], birth_rate: [IDS.births, IDS.population], death_rate: [IDS.deaths, IDS.population],
};
const PERCENT: Field[] = ['growth', 'inv_share', 'unemp'];

/** Istalgan ko‘rsatkich va yil bo‘yicha hududlar: xarita, tartib, jadval. */
export function RegionsPage() {
  const { t, l, f, go, route, regionName } = useApp();
  const regions = useRegions();
  if (regions.status !== 'ok') return <Message status={regions.status} />;
  const d = regions.data;

  const ind = INDICATORS.find((i) => i.field === route.query.get('ind')) ?? INDICATORS[0]!;
  const years = d.years(ind.field);
  const asked = Number(route.query.get('year'));
  const year = years.includes(asked) ? asked : years.at(-1)!;
  const values = d.byRegion(ind.field, year);
  const sorted = [...values].sort((a, b) => b[1] - a[1]);
  const short = (v: number) => (ind.field === 'growth' ? f.signed(v, ind.digits) : f.num(v, ind.digits));
  const full = (v: number) => (PERCENT.includes(ind.field) ? (ind.field === 'growth' ? f.spct(v) : f.pct(v)) : `${short(v)}\u00a0${l(ind.unit)}`);
  const pick = (code: string) => go({ query: { region: code === route.region ? null : code } });
  const newest = [...years].reverse();
  const codes = [COUNTRY, ...REGION_CODES];
  const lines = new Map(codes.map((c) => [c, d.line(c, ind.field)]));
  const sources = SOURCES[ind.field];
  const [top, bottom] = [sorted[0], sorted.at(-1)];

  return (
    <>
      <div className="controls">
        <label htmlFor="ind">{t('indicator')}</label>
        <select id="ind" value={ind.field} onChange={(e) => go({ query: { ind: e.target.value } })}>
          {INDICATORS.map((i) => <option key={i.field} value={i.field}>{l(i.name)}</option>)}
        </select>
        <label htmlFor="year">{t('year')}</label>
        <select id="year" value={year} onChange={(e) => go({ query: { year: e.target.value } })}>
          {newest.map((y) => <option key={y}>{y}</option>)}
        </select>
      </div>
      {top && bottom && <p className="lead">{t('extremes', { top: regionName(top[0]), topv: full(top[1]), bot: regionName(bottom[0]), botv: full(bottom[1]) })}</p>}
      <div className="grid map-grid">
        <Card title={`${l(ind.name)}, ${year}`} sub={l(ind.unit)} sources={sources}>
          <RegionMap values={values} short={short} format={full} selected={route.region} onPick={pick} />
        </Card>
        <Card title={t('rank_title')} sub={l(ind.unit)} sources={sources}>
          <RankBars format={short} onPick={pick} rows={sorted.map(([id, value]) => ({ id, value, name: regionName(id), selected: id === route.region }))} />
        </Card>
        <Card wide title={t('all_years')} sub={`${l(ind.name)}, ${l(ind.unit)}`} sources={sources}
          actions={
            <button type="button" className="button" onClick={() => downloadCsv(`uz_${ind.field}`, [['code', 'region', ...newest], ...codes.map((c) => [c, regionName(c), ...newest.map((y) => lines.get(c)!.get(String(y)) ?? null)])])}>
              {t('csv')}
            </button>
          }>
          <div className="scroll">
            <table>
              <thead><tr><th scope="col">{t('region')}</th>{newest.map((y) => <th scope="col" key={y}>{y}</th>)}</tr></thead>
              <tbody>
                {codes.map((c) => (
                  <tr key={c} className={c === route.region ? 'on' : undefined}>
                    <th scope="row">{regionName(c)}</th>
                    {newest.map((y) => <td key={y}>{f.num(lines.get(c)!.get(String(y)), ind.digits)}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </>
  );
}
