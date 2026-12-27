import { useSyncExternalStore } from 'react';
import { COUNTRY, REGION_CODES } from './data/ids.ts';
import { LANGS, type Lang } from './data/types.ts';
import { screenBySlug } from './topics/screens.ts';

/** mavzu — 20 ta mavzudan biri (id — manzildagi nomi), jadval — bitta stat.uz jadvali. */
export type Page = 'umumiy' | 'hududlar' | 'katalog' | 'mavzu' | 'jadval';
const PLAIN = ['umumiy', 'hududlar', 'katalog'];
/** Saytning birinchi versiyasidagi manzillar: ulashilgan havolalar ishlayveradi. */
const OLD: Record<string, string> = { yaim: 'milliy-hisoblar', investitsiya: 'investitsiyalar', aholi: 'demografiya' };

/**
 * Manzil: #/til/sahifa?region=1718&… Mavzu: #/uz/sanoat, jadval: #/uz/jadval/660.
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
export const savedLang = (): Lang => {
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
  const name = OLD[parts[0] ?? ''] ?? parts[0] ?? 'umumiy';
  const page: Page | null = PLAIN.includes(name) || name === 'jadval' ? (name as Page) : screenBySlug.has(name) ? 'mavzu' : null;
  const query = new URLSearchParams(search);
  const region = query.get('region') ?? COUNTRY;
  return {
    lang,
    page,
    id: page === 'mavzu' ? name : (parts[1] ?? ''),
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
  const id = to.id ?? from.id;
  const path = page === 'mavzu' ? id : page === 'jadval' ? `jadval/${id}` : page;
  return `#/${to.lang ?? from.lang}/${path}${q.size ? `?${q}` : ''}`;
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
