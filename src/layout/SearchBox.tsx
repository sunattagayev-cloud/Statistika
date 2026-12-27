import { Search } from 'lucide-react';
import { useDeferredValue, useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { useApp } from '../app-context.ts';
import { useCatalog } from '../data/load.ts';
import { buildIndex, plain, search } from '../data/search.ts';
import { TOPIC_ICONS } from '../topics/icons.ts';
import { SCREENS } from '../topics/screens.ts';

const MAX = 8;

/** Yuqoridagi qidiruv: mavzular va barcha jadvallar, yozish bilan takliflar chiqadi. */
export function SearchBox() {
  const { t, l, href, go } = useApp();
  const id = useId();
  const box = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [used, setUsed] = useState(false);
  const [at, setAt] = useState(-1);
  const deferred = useDeferredValue(query);

  useEffect(() => {
    const away = (e: PointerEvent) => !box.current?.contains(e.target as Node) && setOpen(false);
    addEventListener('pointerdown', away);
    return () => removeEventListener('pointerdown', away);
  }, []);

  const q = plain(deferred);
  const topics = q ? SCREENS.filter((s) => Object.values(s.name).some((n) => plain(n).includes(q))).slice(0, 4) : [];
  const show = open && !!q;
  const leave = () => {
    setOpen(false);
    setQuery('');
    (document.activeElement as HTMLElement | null)?.blur();
  };
  const keys = (e: KeyboardEvent) => {
    const items = [...(box.current?.querySelectorAll<HTMLAnchorElement>('[role=option]') ?? [])];
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      setAt((i) => (items.length ? (i + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length : -1));
    }
    if (e.key === 'Enter' && query) {
      if (items[at]) items[at].click();
      else {
        go({ page: 'katalog', query: { q: query, mavzu: null } });
        leave();
      }
    }
    if (e.key === 'Escape') setOpen(false);
  };
  return (
    <div className="search" ref={box} onKeyDown={keys}>
      <Search size={16} aria-hidden="true" />
      <input type="search" role="combobox" aria-expanded={show} aria-controls={id} aria-label={t('search_site')} placeholder={t('search_site')} value={query} autoComplete="off"
        onFocus={() => { setUsed(true); setOpen(true); }} onChange={(e) => { setQuery(e.target.value); setOpen(true); setAt(-1); }} />
      {show && (
        <div className="found" id={id} role="listbox">
          {topics.map((s, i) => {
            const Icon = TOPIC_ICONS[s.slug]!;
            return <a key={s.slug} role="option" aria-selected={at === i} href={href({ page: 'mavzu', id: s.slug })} onClick={leave}><Icon size={16} /><b>{l(s.name)}</b></a>;
          })}
          {used && <Tables q={deferred} skip={topics.length} at={at} onPick={leave} />}
        </div>
      )}
    </div>
  );
}

function Tables({ q, skip, at, onPick }: { q: string; skip: number; at: number; onPick: () => void }) {
  const { t, l, f, href } = useApp();
  const catalog = useCatalog();
  const items = catalog.status === 'ok' ? catalog.data.items : null;
  const index = useMemo(() => buildIndex(items ?? []), [items]);
  const found = useMemo(() => search(index, q, ''), [index, q]);
  if (!items) return <p className="sub">{t(catalog.status === 'error' ? 'error' : 'loading')}</p>;
  if (!found.length && !skip) return <p className="sub">{t('nothing')}</p>;
  return (
    <>
      {found.slice(0, MAX).map((x, i) => <a key={x.id} role="option" aria-selected={at === skip + i} href={href({ page: 'jadval', id: String(x.id) })} onClick={onPick}><span>{l(x.title)}</span></a>)}
      {found.length > MAX && <a role="option" className="all" aria-selected={at === skip + MAX} href={href({ page: 'katalog', query: { q, mavzu: null } })} onClick={onPick}>{t('see_all')}: {f.num(found.length, 0)}</a>}
    </>
  );
}
