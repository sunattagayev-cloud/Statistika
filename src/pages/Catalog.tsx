import { useDeferredValue, useEffect, useMemo, useState } from 'react';
import { useApp } from '../app-context.ts';
import { useCatalog } from '../data/load.ts';
import { buildIndex, search } from '../data/search.ts';
import { SCREENS } from '../topics/screens.ts';
import { Message } from '../ui/Message.tsx';

const STEP = 60;

export function Catalog() {
  const { t, l, f, href, go, route } = useApp();
  const catalog = useCatalog();
  const topic = route.query.get('mavzu') ?? '';
  const asked = route.query.get('q') ?? '';
  const [query, setQuery] = useState(asked);
  useEffect(() => setQuery(asked), [asked]); // yuqoridagi qidiruvdan kelgan so‘rov
  const [shown, setShown] = useState({ key: '', n: STEP });
  const deferred = useDeferredValue(query);
  const data = catalog.status === 'ok' ? catalog.data : null;
  const index = useMemo(() => buildIndex(data?.items ?? []), [data]);
  const found = useMemo(() => search(index, deferred, topic), [index, deferred, topic]);
  const key = `${deferred}|${topic}`;
  const n = shown.key === key ? shown.n : STEP;

  return (
    <>
      <div className="hero"><h1>{t('nav_katalog')}</h1><p className="lead">{t('cat_lead')}</p></div>
      <div className="controls">
        <label htmlFor="q">{t('search')}</label>
        <input id="q" type="search" value={query} placeholder={t('search_ph')} onChange={(e) => setQuery(e.target.value)} onBlur={() => query !== asked && go({ query: { q: query || null } })} />
        <label htmlFor="topic">{t('topic')}</label>
        <select id="topic" value={topic} onChange={(e) => go({ query: { mavzu: e.target.value || null, q: query || null } })}>
          <option value="">{t('all_topics')}</option>
          {SCREENS.map((s) => <option key={s.topic} value={s.topic}>{l(s.name)}</option>)}
        </select>
      </div>
      {catalog.status !== 'ok' ? <Message status={catalog.status} /> : (
        <>
          <p className="sub" role="status">{found.length ? t('found', { n: f.num(found.length, 0) }) : t('nothing')}</p>
          <ul className="catalog">
            {found.slice(0, n).map((i) => (
              <li key={i.id}>
                <a href={href({ page: 'jadval', id: String(i.id) })}>{l(i.title)}</a>
                <span>{[l(i.unit), i.from === i.to ? f.period(i.to) : `${f.period(i.from)} – ${f.period(i.to)}`].filter(Boolean).join(' · ')}</span>
              </li>
            ))}
          </ul>
          {found.length > n && <button type="button" className="button more" onClick={() => setShown({ key, n: n + STEP })}>{t('more')}</button>}
        </>
      )}
    </>
  );
}
