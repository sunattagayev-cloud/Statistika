import { useMemo, useState } from 'react';
import { useApp } from '../app-context.ts';
import { color, Legend } from '../charts/common.tsx';
import { RegionMap } from '../charts/RegionMap.tsx';
import { XYChart } from '../charts/XYChart.tsx';
import { COUNTRY, REGION_CODES } from '../data/ids.ts';
import { useDatasets } from '../data/load.ts';
import { plain } from '../data/search.ts';
import type { DataRow, Dataset } from '../data/types.ts';
import { Card, Message } from '../ui/Card.tsx';
import { downloadCsv } from '../ui/csv.ts';

const MAX_LINES = 5;
const STEP = 100;
const FILES = 'https://api.siat.stat.uz/media/uploads/sdmx/sdmx_data_';

/** Istalgan stat.uz jadvali: nomi, grafik, xarita (hududiy bo‘lsa) va to‘liq qiymatlar. */
export function DatasetPage({ id }: { id: string }) {
  const { t, href } = useApp();
  const loaded = useDatasets({ d: Number(id) || 0 });
  return (
    <>
      <p><a href={href({ page: 'katalog' })}>← {t('back')}</a></p>
      {loaded.status === 'ok' ? <View key={id} d={loaded.data.d} /> : <Message status={loaded.status} />}
    </>
  );
}

/** Qiymatlarning kamida 95 foizini yaxlitlamasdan ko‘rsatadigan eng kam kasr xonasi (0–2). */
function decimals(rows: DataRow[]): number {
  const all = rows.flatMap((r) => r.v.filter((v) => v !== null));
  const exact = (n: number) => all.filter((v) => Math.abs(v * 10 ** n - Math.round(v * 10 ** n)) < 1e-6).length >= all.length * 0.95;
  return [0, 1].find(exact) ?? 2;
}

function View({ d }: { d: Dataset }) {
  const { t, l, f, go, route } = useApp();
  // Bitta kod bir necha qatorda uchrashi mumkin, shuning uchun qatorlar tartib raqami bilan ajratiladi
  const rows = useMemo(() => d.rows.map((r, key) => ({ ...r, key })), [d]);
  const isRegional = REGION_CODES.filter((c) => rows.some((r) => r.c === c)).length >= 12;
  const hasDistricts = isRegional && rows.some((r) => /^17\d{3,}$/.test(r.c));
  const [picked, setPicked] = useState(() => new Set([(rows.find((r) => r.c === route.region) ?? rows[0])?.key ?? 0]));
  const [onlyRegions, setOnlyRegions] = useState(true);
  const [filter, setFilter] = useState('');
  const [shown, setShown] = useState(STEP);
  const [mapPeriod, setMapPeriod] = useState(d.periods.at(-1) ?? '');

  const isRegion = (r: DataRow) => r.c === COUNTRY || REGION_CODES.includes(r.c);
  const inView = hasDistricts && onlyRegions ? rows.filter(isRegion) : rows;
  const digits = decimals(inView);
  const num = (v: number | null | undefined) => f.num(v, digits);
  const unit = l(d.unit);
  const visible = inView.filter((r) => plain(`${r.c} ${l(r.n)}`).includes(plain(filter)));
  const newest = [...d.periods].reverse();
  const chosen = rows.filter((r) => picked.has(r.key));
  const lines = chosen.map((r, i) => ({ id: String(r.key), name: l(r.n), color: color(i), values: new Map(d.periods.flatMap((p, j) => (r.v[j] == null ? [] : [[p, r.v[j]!] as const]))) }));
  const toggle = (key: number) => setPicked((s) => (s.has(key) ? new Set([...s].filter((k) => k !== key)) : s.size < MAX_LINES ? new Set([...s, key]) : s));
  const j = d.periods.indexOf(mapPeriod);
  const onMap = new Map(rows.flatMap((r) => (REGION_CODES.includes(r.c) && r.v[j] != null ? [[r.c, r.v[j]!] as const] : [])));
  const facts = [[t('updated'), d.modified], [t('dept'), l(d.dept)], [t('note'), l(d.note)], [t('method'), l(d.method)]].filter(([, v]) => v);

  return (
    <>
      <div className="dataset-head">
        <h2>{l(d.title)}</h2>
        <p className="sub">{[unit, l(d.freq), `stat.uz, ${d.id}`].filter(Boolean).join(' · ')}</p>
        <p className="links">
          {t('original')}: <a href={`${FILES}${d.id}.xlsx`}>XLSX</a> <a href={`${FILES}${d.id}.json`}>JSON</a>
        </p>
      </div>
      <div className={`grid${isRegional ? ' map-grid' : ''}`}>
        <Card wide={!isRegional} title={t('chart')} sub={unit} legend={lines.length > 1 && <Legend items={lines} />}>
          <XYChart height={300} x={d.periods} format={num} series={d.periods.length > 1 ? lines : lines.map((s) => ({ ...s, type: 'bar' as const }))} />
        </Card>
        {isRegional && (
          <Card title={t('map')} sub={unit}
            actions={
              <select aria-label={t('period')} value={mapPeriod} onChange={(e) => setMapPeriod(e.target.value)}>
                {newest.map((p) => <option key={p} value={p}>{f.period(p)}</option>)}
              </select>
            }>
            <RegionMap values={onMap} short={(v) => f.num(v, Math.max(...onMap.values()) >= 1000 ? 0 : digits)} format={num} selected={route.region} onPick={(c) => go({ query: { region: c === route.region ? null : c } })} />
          </Card>
        )}
        <Card wide title={t('data')} sub={t('choose_rows')}
          actions={
            <button type="button" className="button" onClick={() => downloadCsv(`stat-uz-${d.id}`, [['code', 'name', ...d.periods], ...rows.map((r) => [r.c, l(r.n), ...r.v])])}>{t('csv')}</button>
          }>
          {(rows.length > 15 || hasDistricts) && (
            <div className="controls">
              <label htmlFor="rows">{t('filter_rows')}</label>
              <input id="rows" type="search" value={filter} onChange={(e) => setFilter(e.target.value)} />
              {hasDistricts && <label className="check"><input type="checkbox" checked={onlyRegions} onChange={(e) => setOnlyRegions(e.target.checked)} />{t('regions_only')}</label>}
            </div>
          )}
          <div className="scroll">
            <table>
              <thead><tr><th scope="col" aria-label={t('chart')} />{newest.map((p) => <th scope="col" key={p}>{f.short(p)}</th>)}</tr></thead>
              <tbody>
                {visible.slice(0, shown).map((r) => (
                  <tr key={r.key} className={picked.has(r.key) ? 'on' : undefined}>
                    <th scope="row">
                      <label className="check"><input type="checkbox" checked={picked.has(r.key)} disabled={!picked.has(r.key) && picked.size >= MAX_LINES} onChange={() => toggle(r.key)} />{l(r.n)}</label>
                    </th>
                    {[...r.v].reverse().map((v, i) => <td key={i}>{num(v)}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {visible.length > shown && <button type="button" className="button" onClick={() => setShown(shown + STEP)}>{t('more')}</button>}
        </Card>
      </div>
      {facts.length > 0 && <dl className="facts">{facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>}
    </>
  );
}
