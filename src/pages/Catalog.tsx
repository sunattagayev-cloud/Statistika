import { useDeferredValue, useMemo, useState } from 'react';
import { useApp } from '../app-context.ts';
import { useCatalog } from '../data/load.ts';
import { buildIndex, search } from '../data/search.ts';
import { Message } from '../ui/Card.tsx';

const STEP = 60;

export function Catalog() {
  const { t, l, f, href, go, route } = useApp();
  const catalog = useCatalog();
  const topic = route.query.get('mavzu') ?? '';
  const [query, setQuery] = useState(route.query.get('q') ?? '');
  const [shown, setShown] = useState({ key: '', n: STEP });
  const deferred = useDeferredValue(query);
  const data = catalog.status === 'ok' ? catalog.data : null;
  const index = useMemo(() => buildIndex(data?.items ?? []), [data]);
  const found = useMemo(() => search(index, deferred, topic), [index, deferred, topic]);
  const key = `${deferred}|${topic}`;
  const n = shown.key === key ? shown.n : STEP;
  if (catalog.status !== 'ok') return <Message status={catalog.status} />;
  const topics = catalog.data.topics.filter((x) => catalog.data.items.some((i) => i.topics.includes(x.slug)));

  return (
    <>
      <p className="lead">{t('cat_lead')}</p>
      <div className="controls">
        <label htmlFor="q">{t('search')}</label>
        <input id="q" type="search" value={query} placeholder={t('search_ph')} onChange={(e) => setQuery(e.target.value)} onBlur={() => go({ query: { q: query || null } })} />
        <label htmlFor="topic">{t('topic')}</label>
        <select id="topic" value={topic} onChange={(e) => go({ query: { mavzu: e.target.value || null, q: query || null } })}>
          <option value="">{t('all_topics')}</option>
          {topics.map((x) => <option key={x.slug} value={x.slug}>{l(x.name)}</option>)}
        </select>
      </div>
      <p className="sub" role="status">{found.length ? t('found', { n: f.num(found.length, 0) }) : t('nothing')}</p>
      <ul className="catalog">
        {found.slice(0, n).map((i) => (
          <li key={i.id}>
            <a href={href({ page: 'jadval', id: String(i.id) })}>{l(i.title)}</a>
            <span>{[l(i.unit), i.from === i.to ? f.period(i.to) : `${f.period(i.from)} – ${f.period(i.to)}`].filter(Boolean).join(' · ')}</span>
          </li>
        ))}
      </ul>
      {found.length > n && <button type="button" className="button" onClick={() => setShown({ key, n: n + STEP })}>{t('more')}</button>}
    </>
  );
}
