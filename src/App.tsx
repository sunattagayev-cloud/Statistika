import { useEffect, useMemo } from 'react';
import { AppProvider, makeApp, useApp } from './app-context.ts';
import { COUNTRY, IDS, REGION_CODES } from './data/ids.ts';
import { series, yearOnYear } from './data/indicators.ts';
import { useDatasets, useStatus } from './data/load.ts';
import type { Lang } from './data/types.ts';
import { Catalog } from './pages/Catalog.tsx';
import { DatasetPage } from './pages/DatasetPage.tsx';
import { Gdp } from './pages/Gdp.tsx';
import { Investment } from './pages/Investment.tsx';
import { Overview } from './pages/Overview.tsx';
import { People } from './pages/People.tsx';
import { Prices } from './pages/Prices.tsx';
import { RegionsPage } from './pages/RegionsPage.tsx';
import { PAGES, rememberLang, useRoute, type Page } from './router.ts';

const LANG_BUTTONS: [Lang, string, string][] = [['uz', 'O‘zb', 'uz-Latn'], ['uzc', 'Ўзб', 'uz-Cyrl'], ['ru', 'Рус', 'ru'], ['en', 'Eng', 'en']];
const SUMMARY = { gdp: IDS.gdpQuarterly, cpi: IDS.cpiMonthly, pop: IDS.population };
const REPO = 'https://github.com/sunattagayev-cloud/Statistika';

const VIEWS: Record<Exclude<Page, 'jadval'>, () => React.ReactNode> = {
  umumiy: Overview, yaim: Gdp, narxlar: Prices, investitsiya: Investment, aholi: People, hududlar: RegionsPage, katalog: Catalog,
};

export function App() {
  const route = useRoute();
  const app = useMemo(() => makeApp(route), [route.lang, route.page, route.id, route.region, route.query.toString()]);
  useEffect(() => {
    document.documentElement.lang = LANG_BUTTONS.find(([l]) => l === route.lang)![2];
    document.title = app.t('title');
    rememberLang(route.lang);
  }, [app, route.lang]);
  useEffect(() => {
    scrollTo(0, 0); // yangi Chrome’da Promise qaytaradi, effektdan qaytarib bo‘lmaydi
  }, [route.page, route.id]);

  const View = route.page && route.page !== 'jadval' ? VIEWS[route.page] : null;
  return (
    <AppProvider value={app}>
      <a className="skip" href="#main" onClick={(e) => { e.preventDefault(); document.getElementById('main')?.focus(); }}>{app.t('skip')}</a>
      <Header />
      <main id="main" tabIndex={-1}>
        {route.page === 'jadval' ? <DatasetPage id={route.id} /> : View ? <View /> : <p className="msg">{app.t('not_found')}</p>}
      </main>
      <Footer />
    </AppProvider>
  );
}

function Header() {
  const { t, href, go, route, regionName } = useApp();
  const active = route.page === 'jadval' ? 'katalog' : route.page;
  return (
    <header>
      <div className="head">
        <div className="head-text">
          <h1><a href={href({ page: 'umumiy' })}>{t('title')}</a></h1>
          <Summary />
        </div>
        <div className="tools">
          <nav className="langs" aria-label={t('language')}>
            {LANG_BUTTONS.map(([l, name, tag]) => <a key={l} href={href({ lang: l })} lang={tag} aria-current={l === route.lang ? 'true' : undefined}>{name}</a>)}
          </nav>
          <div className="region-select">
            <label htmlFor="region">{t('region')}</label>
            <select id="region" value={route.region} onChange={(e) => go({ query: { region: e.target.value } })}>
              {[COUNTRY, ...REGION_CODES].map((c) => <option key={c} value={c}>{regionName(c)}</option>)}
            </select>
          </div>
        </div>
      </div>
      <nav className="tabs">
        {PAGES.map((p) => <a key={p} href={href({ page: p })} aria-current={p === active ? 'page' : undefined}>{t(`nav_${p}`)}</a>)}
      </nav>
    </header>
  );
}

/** Sarlavha ostidagi jumla: eng so‘nggi raqamlar, ma’lumotdan to‘ldiriladi. */
function Summary() {
  const { t, f } = useApp();
  const loaded = useDatasets(SUMMARY);
  if (loaded.status !== 'ok') return <p className="lead summary" />;
  const gdp = series(loaded.data.gdp, COUNTRY, -100).at(-1)!;
  const cpi = yearOnYear(series(loaded.data.cpi, '1')).at(-1)!;
  const pop = series(loaded.data.pop, COUNTRY).at(-1)!;
  return (
    <p className="lead summary">
      {t('summary', {
        gdp: f.spct(gdp.value), gdpPeriod: f.yearToDate(gdp.period), cpi: f.pct(cpi.value), cpiPeriod: f.period(cpi.period),
        pop: `${f.num(pop.value / 1000, 2)}\u00a0${t('mln')}`, popPeriod: f.firstJanuary(pop.period),
      })}
    </p>
  );
}

function Footer() {
  const { t } = useApp();
  const status = useStatus();
  return (
    <footer>
      <p>{t('foot_source')}</p>
      <p>
        {status.status === 'ok' && <>{t('foot_checked', { date: new Date(status.data.checkedAt).toLocaleDateString('sv-SE', { timeZone: 'Asia/Tashkent' }) })}. </>}
        <a href={REPO}>{t('code')}</a>
      </p>
      <details>
        <summary>{t('terms')}</summary>
        <ul>{(['term_1', 'term_2', 'term_3', 'term_4', 'term_5'] as const).map((k) => <li key={k}>{t(k)}</li>)}</ul>
      </details>
    </footer>
  );
}
