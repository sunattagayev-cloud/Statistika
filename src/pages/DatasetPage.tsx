import { ChevronRight, Download } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useApp } from '../app-context.ts';
import { COUNTRY, REGION_CODES } from '../data/ids.ts';
import { useDatasets, useTopicsOf } from '../data/load.ts';
import { plain } from '../data/search.ts';
import type { DataRow, Dataset } from '../data/types.ts';
import { screenBySlug } from '../topics/screens.ts';
import { downloadCsv } from '../ui/csv.ts';
import { Message } from '../ui/Message.tsx';
import { autoSpec, buildCube } from '../viz/cube.ts';
import { useSeen } from '../viz/hooks.ts';
import { CubeCard, Skeleton } from '../viz/VizCard.tsx';

const STEP = 100;
const FILES = 'https://api.siat.stat.uz/media/uploads/sdmx/sdmx_data_';

/** Istalgan stat.uz jadvali: grafiklari, to‘liq qiymatlari va izohlari. */
export function DatasetPage({ id }: { id: string }) {
  const { t, l, href } = useApp();
  const loaded = useDatasets({ d: Number(id) || 0 });
  const topics = useTopicsOf();
  return (
    <>
      <nav className="crumbs" aria-label={t('topics')}>
        <a href={href({ page: 'katalog' })}>{t('nav_katalog')}</a>
        {topics.status === 'ok' && topics.data[id]?.slice(0, 2).map((s) => <span key={s}><ChevronRight size={14} /><a href={href({ page: 'mavzu', id: s })}>{l(screenBySlug.get(s)?.name)}</a></span>)}
      </nav>
      {loaded.status === 'ok' ? <View key={id} d={loaded.data.d} /> : <Message status={loaded.status} />}
    </>
  );
}

/** Jadvalning avtomatik tanlangan grafigi. */
function AutoCard({ d, wide, title }: { d: Dataset; wide?: boolean; title?: string }) {
  const { l, route } = useApp();
  const spec = useMemo(() => autoSpec(d), [d]);
  const cube = useMemo(() => buildCube(spec, { [d.id]: d }, { lang: route.lang, region: route.region }), [spec, d, route.lang, route.region]);
  const { t } = useApp();
  return <CubeCard cube={cube} title={title ?? l(d.title)} sub={spec.tr ? t('index_sub') : undefined} star={`jadval/${d.id}`} wide={wide} />;
}
/** Saralanganlar uchun: jadvalni o‘zi yuklaydi. */
export function DatasetCard({ id }: { id: number }) {
  const [ref, seen] = useSeen<HTMLDivElement>();
  return <div ref={ref} className={`reveal${seen ? ' seen' : ''}`}>{seen ? <LoadedCard id={id} /> : <Skeleton title={`stat.uz, ${id}`} />}</div>;
}
function LoadedCard({ id }: { id: number }) {
  const loaded = useDatasets({ d: id });
  return loaded.status === 'ok' ? <AutoCard d={loaded.data.d} /> : <Skeleton title={`stat.uz, ${id}`} error={loaded.status === 'error'} />;
}

/** Qiymatlarning kamida 95 foizini yaxlitlamasdan ko‘rsatadigan eng kam kasr xonasi (0–2). */
function decimals(rows: DataRow[]): number {
  const all = rows.flatMap((r) => r.v.filter((v) => v !== null));
  const exact = (n: number) => all.filter((v) => Math.abs(v * 10 ** n - Math.round(v * 10 ** n)) < 1e-6).length >= all.length * 0.95;
  return [0, 1].find(exact) ?? 2;
}

function View({ d }: { d: Dataset }) {
  const { t, l, f, route } = useApp();
  // Bitta kod bir necha qatorda uchrashi mumkin, shuning uchun qatorlar tartib raqami bilan ajratiladi
  const rows = useMemo(() => d.rows.map((r, key) => ({ ...r, key })), [d]);
  const isRegional = REGION_CODES.filter((c) => rows.some((r) => r.c === c)).length >= 12;
  const hasDistricts = isRegional && rows.some((r) => /^17\d{3,}$/.test(r.c));
  const [onlyRegions, setOnlyRegions] = useState(true);
  const [filter, setFilter] = useState('');
  const [shown, setShown] = useState(STEP);

  const isRegion = (r: DataRow) => r.c === COUNTRY || REGION_CODES.includes(r.c);
  const inView = hasDistricts && onlyRegions ? rows.filter(isRegion) : rows;
  const digits = decimals(inView);
  const visible = inView.filter((r) => plain(`${r.c} ${l(r.n)}`).includes(plain(filter)));
  const newest = [...d.periods].reverse();
  const facts = [[t('updated'), d.modified], [t('dept'), l(d.dept)], [t('note'), l(d.note)], [t('method'), l(d.method)]].filter(([, v]) => v);

  return (
    <>
      <div className="dataset-head">
        <h1>{l(d.title)}</h1>
        <p className="sub">{[l(d.unit), l(d.freq), `stat.uz, ${d.id}`].filter(Boolean).join(' · ')}</p>
        <p className="links">{t('original')}: <a href={`${FILES}${d.id}.xlsx`}>XLSX</a> <a href={`${FILES}${d.id}.json`}>JSON</a></p>
      </div>
      <AutoCard d={d} title={t('chart')} wide />
      <article className="card">
        <div className="card-head">
          <h3>{t('data')}</h3>
          <button type="button" className="button" onClick={() => downloadCsv(`stat-uz-${d.id}-toliq`, [['code', 'name', ...d.periods], ...rows.map((r) => [r.c, l(r.n), ...r.v])])}><Download size={14} />{t('csv')}</button>
        </div>
        <p className="sub">{l(d.unit)}</p>
        {(rows.length > 15 || hasDistricts) && (
          <div className="controls">
            <label htmlFor="rows">{t('filter_rows')}</label>
            <input id="rows" type="search" value={filter} onChange={(e) => setFilter(e.target.value)} />
            {hasDistricts && <label className="check"><input type="checkbox" checked={onlyRegions} onChange={(e) => setOnlyRegions(e.target.checked)} />{t('regions_only')}</label>}
          </div>
        )}
        <div className="scroll">
          <table>
            <thead><tr><th scope="col"><span className="sr">{t('data')}</span></th>{newest.map((p) => <th scope="col" key={p}>{f.short(p)}</th>)}</tr></thead>
            <tbody>
              {visible.slice(0, shown).map((r) => (
                <tr key={r.key} className={r.c === route.region ? 'on' : undefined}><th scope="row">{l(r.n)}</th>{[...r.v].reverse().map((v, i) => <td key={i}>{f.num(v, digits)}</td>)}</tr>
              ))}
            </tbody>
          </table>
        </div>
        {visible.length > shown && <button type="button" className="button more" onClick={() => setShown(shown + STEP)}>{t('more')}</button>}
      </article>
      {facts.length > 0 && <dl className="facts">{facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>}
    </>
  );
}
