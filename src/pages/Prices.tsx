import { useMemo, useState } from 'react';
import { useApp } from '../app-context.ts';
import { color } from '../charts/common.tsx';
import { RankBars } from '../charts/RankBars.tsx';
import { XYChart } from '../charts/XYChart.tsx';
import { IDS } from '../data/ids.ts';
import { priceFactor, series, yearOnYear, type Point } from '../data/indicators.ts';
import { useDatasets } from '../data/load.ts';
import { CPI_NAMES } from '../i18n/names.ts';
import { Card, Message } from '../ui/Card.tsx';

const SOURCES = { cpi: IDS.cpiMonthly };
const MAIN = ['1', '1.02', '1.03', '1.04']; // jami, oziq-ovqat, nooziq-ovqat, xizmatlar
const toMap = (points: Point[]) => new Map(points.map((p) => [p.period, p.value]));

function Calculator({ monthly }: { monthly: Point[] }) {
  const { t, f } = useApp();
  const [amount, setAmount] = useState('100000');
  const [from, setFrom] = useState(monthly[0]!.period);
  const k = priceFactor(monthly, from);
  return (
    <>
      <div className="form">
        <label htmlFor="amount">{t('calc_amount')}</label>
        <input id="amount" type="number" min={0} step={10000} inputMode="numeric" value={amount} onChange={(e) => setAmount(e.target.value)} />
        <label htmlFor="from">{t('calc_month')}</label>
        <select id="from" value={from} onChange={(e) => setFrom(e.target.value)}>
          {monthly.slice(0, -1).map((m) => <option key={m.period} value={m.period}>{f.period(m.period)}</option>)}
        </select>
      </div>
      <output className="result" htmlFor="amount from">
        <b>{f.num(Number(amount) * k, 0)} {t('soum')}</b>
        <span>{f.period(monthly.at(-1)!.period)} · {f.spct((k - 1) * 100)}</span>
      </output>
    </>
  );
}

export function Prices() {
  const { t, f, l } = useApp();
  const loaded = useDatasets(SOURCES);
  const [picked, setPicked] = useState(new Set<string>());
  const cpi = loaded.status === 'ok' ? loaded.data.cpi : null;
  const calc = useMemo(() => {
    if (!cpi) return null;
    const total = series(cpi, '1');
    const last = total.at(-1)!.period;
    const groups = cpi.rows
      .filter((r) => /^\d\d$/.test(r.c)) // 13 ta yirik guruh: "01" … "13"
      .flatMap((r) => {
        const p = yearOnYear(series(cpi, r.c)).at(-1);
        return p?.period === last ? [{ id: r.c, value: p.value }] : [];
      })
      .sort((a, b) => b.value - a.value);
    return { total, last, groups, main: MAIN.map((c) => ({ c, points: yearOnYear(series(cpi, c)) })) };
  }, [cpi]);
  if (loaded.status !== 'ok') return <Message status={loaded.status} />;
  const { total, last, groups, main } = calc!;
  const name = (c: string) => l(CPI_NAMES[c]);
  const toggle = (c: string) => setPicked((s) => new Set(s.has(c) ? [...s].filter((x) => x !== c) : [...s, c]));
  const [top, bottom] = [groups[0], groups.at(-1)];

  return (
    <>
      {top && bottom && <p className="lead">{t('prices_lead', { top: name(top.id), topv: f.spct(top.value), bot: name(bottom.id), botv: f.spct(bottom.value) })}</p>}
      <div className="grid">
        <Card wide title={t('cpi_title')} sub={t('cpi_sub')} sources={[IDS.cpiMonthly]}
          legend={
            <div className="legend">
              {MAIN.map((c, i) => (
                <button type="button" key={c} aria-pressed={picked.has(c)} onClick={() => toggle(c)}><i style={{ background: color(i) }} />{name(c)}</button>
              ))}
            </div>
          }>
          <XYChart height={300} zero picked={picked} format={f.pct} x={main[0]!.points.map((p) => p.period)}
            series={main.map(({ c, points }, i) => ({ id: c, name: name(c), color: color(i), values: toMap(points) }))} />
        </Card>
        <Card title={t('mom_title')} sub={t('mom_sub')} sources={[IDS.cpiMonthly]}>
          <XYChart x={total.slice(-24).map((p) => p.period)} format={(v) => f.spct(v, 2)}
            series={[{ name: name('1'), color: color(0), type: 'bar', values: new Map(total.map((p) => [p.period, p.value - 100])) }]} />
        </Card>
        <Card title={t('calc_title')} sub={t('calc_sub')} note={t('calc_note')} sources={[IDS.cpiMonthly]}>
          <Calculator monthly={total} />
        </Card>
        <Card wide title={t('groups_title', { period: f.period(last) })} sub={t('groups_sub')} sources={[IDS.cpiMonthly]}>
          <RankBars format={f.spct} rows={groups.map((g) => ({ ...g, name: name(g.id) }))} />
        </Card>
      </div>
    </>
  );
}
