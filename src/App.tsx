import { useCallback, useEffect, useMemo, useState } from 'react';
import { AppProvider, makeApp, useApp } from './app-context.ts';
import { useStatus } from './data/load.ts';
import { SettingsPanel } from './layout/SettingsPanel.tsx';
import { Sidebar } from './layout/Sidebar.tsx';
import { LANG_NAMES, Topbar } from './layout/Topbar.tsx';
import { Catalog } from './pages/Catalog.tsx';
import { DatasetPage } from './pages/DatasetPage.tsx';
import { Home } from './pages/Home.tsx';
import { RegionsPage } from './pages/RegionsPage.tsx';
import { TopicPage } from './pages/TopicPage.tsx';
import { rememberLang, useRoute, type Route } from './router.ts';
import { useSettings } from './settings/store.ts';
import { screenBySlug } from './topics/screens.ts';

const REPO = 'https://github.com/sunattagayev-cloud/Statistika';

function Page({ route }: { route: Route }) {
  const { t } = useApp();
  switch (route.page) {
    case 'umumiy': return <Home />;
    case 'hududlar': return <RegionsPage />;
    case 'katalog': return <Catalog />;
    case 'mavzu': return <TopicPage slug={route.id} />;
    case 'jadval': return <DatasetPage id={route.id} />;
    default: return <p className="msg">{t('not_found')}</p>;
  }
}

export function App() {
  const route = useRoute();
  const { sidebar } = useSettings();
  const app = useMemo(() => makeApp(route), [route.lang, route.page, route.id, route.region, route.query.toString()]);
  const [menu, setMenu] = useState(false);
  const [settings, setSettingsOpen] = useState(false);
  const closeMenu = useCallback(() => setMenu(false), []);
  useEffect(() => {
    document.documentElement.lang = LANG_NAMES.find(([l]) => l === route.lang)![2];
    document.title = [route.page === 'mavzu' && app.l(screenBySlug.get(route.id)?.name), app.t('title')].filter(Boolean).join(' · ');
    rememberLang(route.lang);
  }, [app, route.lang, route.page, route.id]);
  useEffect(() => {
    scrollTo(0, 0); // yangi Chrome’da Promise qaytaradi, effektdan qaytarib bo‘lmaydi
  }, [route.page, route.id]);

  return (
    <AppProvider value={app}>
      <a className="skip" href="#main" onClick={(e) => { e.preventDefault(); document.getElementById('main')?.focus(); }}>{app.t('skip')}</a>
      <Topbar menuOpen={menu} onMenu={() => setMenu(true)} onSettings={() => setSettingsOpen(true)} />
      <div className={`shell${sidebar ? '' : ' folded'}`}>
        <Sidebar open={menu} onClose={closeMenu} />
        <div className="content">
          <main id="main" tabIndex={-1} key={`${route.page}/${route.id}`}><Page route={route} /></main>
          <Footer />
        </div>
      </div>
      {settings && <SettingsPanel onClose={() => setSettingsOpen(false)} />}
    </AppProvider>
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
        <ul>{(['term_1', 'term_2', 'term_3', 'term_4', 'term_5', 'term_6'] as const).map((k) => <li key={k}>{t(k)}</li>)}</ul>
      </details>
    </footer>
  );
}
