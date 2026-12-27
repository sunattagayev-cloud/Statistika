import { useSyncExternalStore } from 'react';
import { COUNTRY, REGION_CODES } from './data/ids.ts';
import { LANGS, type Lang } from './data/types.ts';

export const PAGES = ['umumiy', 'yaim', 'narxlar', 'investitsiya', 'aholi', 'hududlar', 'katalog'] as const;
export type Page = (typeof PAGES)[number] | 'jadval';

/**
 * Manzil: #/til/sahifa[/id]?region=1718&…
 * Hash ishlatiladi, shuning uchun sayt sozlamasiz istalgan statik serverda ochiladi.
 */
export interface Route {
  lang: Lang;
  page: Page | null;
  id: string;
  region: string;
  query: URLSearchParams;
}

const KEY = 'statistika-til';
const savedLang = (): Lang => {
  try {
    const l = localStorage.getItem(KEY) as Lang;
    if (LANGS.includes(l)) return l;
  } catch { /* brauzer xotirani yopgan bo‘lishi mumkin */ }
  return 'uz';
};

export function parseHash(hash: string, fallback: Lang = 'uz'): Route {
  const [path = '', search = ''] = hash.replace(/^#\/?/, '').split('?');
  const parts = path.split('/').filter(Boolean);
  const lang = LANGS.includes(parts[0] as Lang) ? (parts.shift() as Lang) : fallback;
  const page = parts[0] ?? 'umumiy';
  const query = new URLSearchParams(search);
  const region = query.get('region') ?? COUNTRY;
  return {
    lang,
    page: [...PAGES, 'jadval'].includes(page) ? (page as Page) : null,
    id: parts[1] ?? '',
    region: REGION_CODES.includes(region) ? region : COUNTRY,
    query,
  };
}

export interface Target {
  lang?: Lang;
  page?: Page;
  id?: string;
  /** null — parametrni olib tashlaydi. Sahifa almashsa, faqat `region` saqlanadi. */
  query?: Record<string, string | number | null>;
}

export function hrefFor(from: Route, to: Target): string {
  const page = to.page ?? from.page ?? 'umumiy';
  const same = page === from.page && (to.id ?? from.id) === from.id;
  const q = new URLSearchParams(same ? from.query : from.region === COUNTRY ? {} : { region: from.region });
  for (const [k, v] of Object.entries(to.query ?? {})) if (v === null) q.delete(k); else q.set(k, String(v));
  if (q.get('region') === COUNTRY) q.delete('region');
  const id = page === 'jadval' ? `/${to.id ?? from.id}` : '';
  return `#/${to.lang ?? from.lang}/${page}${id}${q.size ? `?${q}` : ''}`;
}

const subscribe = (fn: () => void) => {
  addEventListener('hashchange', fn);
  return () => removeEventListener('hashchange', fn);
};

export function useRoute(): Route {
  return parseHash(useSyncExternalStore(subscribe, () => location.hash), savedLang());
}

export function rememberLang(lang: Lang) {
  try {
    localStorage.setItem(KEY, lang);
  } catch { /* saqlanmasa ham sayt ishlayveradi */ }
}
