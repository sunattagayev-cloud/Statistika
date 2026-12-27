import { createContext, use } from 'react';
import type { L4 } from './data/types.ts';
import { formatter, type Format } from './i18n/format.ts';
import { REGION_NAMES } from './i18n/names.ts';
import { STRINGS, type StringKey } from './i18n/strings.ts';
import { hrefFor, type Route, type Target } from './router.ts';

export interface App {
  route: Route;
  f: Format;
  /** Interfeys matni; {nom} o‘rniga `vars.nom` qo‘yiladi. */
  t: (key: StringKey, vars?: Record<string, string | number>) => string;
  /** 4 tilli matndan joriy tildagisini oladi. */
  l: (text: L4 | undefined) => string;
  href: (to: Target) => string;
  go: (to: Target) => void;
  regionName: (code?: string) => string;
}

export function makeApp(route: Route): App {
  const l: App['l'] = (text) => text?.[route.lang] ?? '';
  const href: App['href'] = (to) => hrefFor(route, to);
  return {
    route, l, href,
    f: formatter(route.lang),
    t: (key, vars = {}) => STRINGS[key][route.lang].replace(/\{(\w+)\}/g, (_, k: string) => String(vars[k] ?? '')),
    go: (to) => {
      location.hash = href(to);
    },
    regionName: (code = route.region) => l(REGION_NAMES[code]),
  };
}

const Ctx = createContext<App | null>(null);
export const AppProvider = Ctx.Provider;
export const useApp = () => use(Ctx)!;
