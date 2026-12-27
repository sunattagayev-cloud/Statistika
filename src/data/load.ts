import { useEffect, useState } from 'react';
import type { Catalog, Dataset, Status } from './types.ts';

const cache = new Map<string, Promise<unknown>>();

function getJson<T>(path: string): Promise<T> {
  let p = cache.get(path);
  if (!p) {
    p = fetch(`${import.meta.env.BASE_URL}data/${path}`).then((r) => {
      if (!r.ok) throw new Error(`${r.status} ${path}`);
      return r.json();
    });
    p.catch(() => cache.delete(path)); // xato eslab qolinmaydi, keyingi urinish qayta yuklaydi
    cache.set(path, p);
  }
  return p as Promise<T>;
}

export type Loaded<T> = { status: 'loading' } | { status: 'error' } | { status: 'ok'; data: T };

function useAsync<T>(key: string, load: () => Promise<T>): Loaded<T> {
  const [state, setState] = useState<{ key: string; value: Loaded<T> }>({ key, value: { status: 'loading' } });
  useEffect(() => {
    let live = true;
    load().then(
      (data) => live && setState({ key, value: { status: 'ok', data } }),
      () => live && setState({ key, value: { status: 'error' } }),
    );
    return () => {
      live = false;
    };
    // `load` faqat `key` ga bog‘liq
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return state.key === key ? state.value : { status: 'loading' };
}

/** Bir nechta jadvalni nomi bilan yuklaydi: `useDatasets({ grp: 1299 })`. */
export function useDatasets<K extends string>(ids: Record<K, number>): Loaded<Record<K, Dataset>> {
  const entries = Object.entries(ids) as [K, number][];
  return useAsync(entries.map((e) => e.join(':')).join(), async () => {
    const all = await Promise.all(entries.map(([, id]) => getJson<Dataset>(`datasets/${id}.json`)));
    return Object.fromEntries(entries.map(([k], i) => [k, all[i]!])) as Record<K, Dataset>;
  });
}
export const useCatalog = () => useAsync('catalog', () => getJson<Catalog>('catalog.json'));
export const useStatus = () => useAsync('status', () => getJson<Status>('status.json'));
