import { ChevronLeft, ChevronRight, Search } from 'lucide-react';
import { useDeferredValue, useState } from 'react';
import { useApp } from '../app-context.ts';
import { useTopicBriefs } from '../data/load.ts';
import { plain } from '../data/search.ts';
import { TOPIC_ICONS } from '../topics/icons.ts';
import { SCREENS, screenBySlug } from '../topics/screens.ts';
import { Delta, Value } from '../ui/Brief.tsx';
import { KpiCard } from '../ui/KpiCard.tsx';
import { Message } from '../ui/Message.tsx';
import { Spark } from '../ui/Spark.tsx';
import { WidgetCard } from '../viz/Custom.tsx';

const STEP = 24;

/** Bitta mavzu ekrani: asosiy ko‘rsatkichlar, grafiklar va shu mavzudagi barcha jadvallar. */
export function TopicPage({ slug }: { slug: string }) {
  const { t, l, f, href } = useApp();
  const s = screenBySlug.get(slug)!;
  const Icon = TOPIC_ICONS[slug]!;
  const briefs = useTopicBriefs(slug);
  const i = SCREENS.indexOf(s);
  // toq qolgan oxirgi karta butun qatorni egallaydi
  const narrow = s.widgets.filter((w) => !w.wide);
  const last = narrow.length % 2 ? narrow.at(-1) : undefined;
  const [prev, next] = [SCREENS[i - 1], SCREENS[i + 1]];
  return (
    <>
      <div className="topic-head">
        <span className="topic-icon big"><Icon size={26} strokeWidth={1.7} /></span>
        <div>
          <h1>{l(s.name)}</h1>
          <p className="lead">{briefs.status === 'ok' ? t('counts', { charts: s.widgets.length, tables: f.num(briefs.data.length, 0) }) : '\u00a0'}</p>
        </div>
      </div>
      <div className={`kpis${s.kpis.length % 4 ? ' three' : ''}`}>{s.kpis.map((k) => <KpiCard key={`${k.id}${k.row}`} kpi={k} />)}</div>
      <section>
        <h2>{t('main_charts')}</h2>
        <div className="grid">{s.widgets.map((w) => <WidgetCard key={w.title.uz} widget={w} star={`${slug}/${w.title.uz}`} wide={w.wide || w === last} />)}</div>
      </section>
      <section>
        <h2>{t('all_indicators')}</h2>
        <p className="sub">{t('all_indicators_sub')}</p>
        {briefs.status === 'ok' ? <Gallery briefs={briefs.data} /> : <Message status={briefs.status} />}
      </section>
      <nav className="pager" aria-label={t('topics')}>
        {prev ? <a href={href({ page: 'mavzu', id: prev.slug })}><ChevronLeft size={18} /><span><small>{t('prev_topic')}</small>{l(prev.name)}</span></a> : <span />}
        {next && <a href={href({ page: 'mavzu', id: next.slug })}><span><small>{t('next_topic')}</small>{l(next.name)}</span><ChevronRight size={18} /></a>}
      </nav>
    </>
  );
}

function Gallery({ briefs }: { briefs: import('../data/types.ts').Brief[] }) {
  const { t, l, f, href } = useApp();
  const [query, setQuery] = useState('');
  const [n, setN] = useState(STEP);
  const words = plain(useDeferredValue(query)).split(' ').filter(Boolean);
  const found = briefs.filter((b) => { const x = plain(`${b.id} ${Object.values(b.title).join(' ')}`); return words.every((w) => x.includes(w)); });
  return (
    <>
      {briefs.length > 8 && <label className="filter"><Search size={15} aria-hidden="true" /><input type="search" value={query} placeholder={t('filter')} aria-label={t('filter')} onChange={(e) => { setQuery(e.target.value); setN(STEP); }} /></label>}
      {!found.length && <p className="msg" role="status">{t('nothing')}</p>}
      <div className="tiles small">
        {found.slice(0, n).map((b, i) => (
          <a key={b.id} className="card mini" href={href({ page: 'jadval', id: String(b.id) })} style={{ '--i': i % STEP } as React.CSSProperties}>
            <h3>{l(b.title)}</h3>
            <p className="brief-value"><Value b={b} /><Delta b={b} /></p>
            <p className="sub">{[b.row && l(b.row), f.period(b.period)].filter(Boolean).join(' · ')}</p>
            <Spark values={b.trend} />
          </a>
        ))}
      </div>
      {found.length > n && <button type="button" className="button more" onClick={() => setN(n + STEP)}>{t('more')} ({f.num(found.length - n, 0)})</button>}
    </>
  );
}
