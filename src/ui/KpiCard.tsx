import { ArrowDown, ArrowUp } from 'lucide-react';
import { useApp } from '../app-context.ts';
import { COUNTRY } from '../data/ids.ts';
import { useDatasets } from '../data/load.ts';
import { useCountUp } from '../viz/hooks.ts';
import { kpiValue, type KpiValue } from '../viz/kpi.ts';
import { numbers } from '../viz/scale.ts';
import type { Kpi } from '../viz/spec.ts';
import { Spark } from './Spark.tsx';

/** Asosiy ko‘rsatkich: son, bir yillik o‘zgarish va yo‘nalish. */
export function KpiCard({ kpi }: { kpi: Kpi }) {
  const { l, t, route, href } = useApp();
  const loaded = useDatasets({ d: kpi.id });
  const v = loaded.status === 'ok' ? kpiValue(kpi, loaded.data.d, route, kpi.name) : null;
  return (
    <article className="card kpi" aria-busy={loaded.status === 'loading'}>
      <h3><a href={href({ page: 'jadval', id: String(kpi.id) })}>{l(kpi.name)}</a></h3>
      {v ? <Body key={`${route.region}`} v={v} kpi={kpi} /> : loaded.status === 'loading' ? <div className="skeleton short" /> : <p className="msg">{t(loaded.status === 'error' ? 'error' : 'no_data')}</p>}
    </article>
  );
}

function Body({ v, kpi }: { v: KpiValue; kpi: Kpi }) {
  const { t, f, route, regionName } = useApp();
  const shown = useCountUp(v.value);
  const num = numbers({ unit: v.unit, signed: v.signed }, v.value, f, route.lang);
  const flat = v.delta === null || Math.abs(v.delta) < 0.05;
  const tone = flat || !kpi.good ? '' : v.delta! * kpi.good > 0 ? ' ok' : ' bad';
  const Arrow = (v.delta ?? 0) > 0 ? ArrowUp : ArrowDown;
  return (
    <>
      <p className="kpi-value"><b>{num.short(shown)}</b>{num.unit.length <= 18 && <span>{num.unit}</span>}</p>
      <p className="kpi-period">{[v.regional && route.region !== COUNTRY ? regionName() : t('republic'), kpi.ytd ? f.yearToDate(v.period) : f.period(v.period)].join(', ')}</p>
      {v.delta !== null && (
        <p className={`kpi-change${tone}`}>
          <b>{!flat && <Arrow size={13} strokeWidth={2.6} />}{v.points ? `${f.signed(v.delta)} ${t('pp')}` : f.spct(v.delta)}</b> {t('vs_year')}{v.nominal && `, ${t('nominal')}`}
        </p>
      )}
      <Spark values={v.trend} />
    </>
  );
}
