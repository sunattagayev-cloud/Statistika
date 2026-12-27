import { Menu, Moon, Settings as Gear, Sun } from 'lucide-react';
import { useApp } from '../app-context.ts';
import { COUNTRY, REGION_CODES } from '../data/ids.ts';
import type { Lang } from '../data/types.ts';
import { useSettings } from '../settings/store.ts';
import { SearchBox } from './SearchBox.tsx';
import { flipTheme } from './theme.ts';

export const LANG_NAMES: [Lang, string, string][] = [['uz', 'O‘zbekcha', 'uz-Latn'], ['uzc', 'Ўзбекча', 'uz-Cyrl'], ['ru', 'Русский', 'ru'], ['en', 'English', 'en']];

export function Topbar({ onMenu, onSettings, menuOpen }: { onMenu: () => void; onSettings: () => void; menuOpen: boolean }) {
  const { t, href, go, route, regionName } = useApp();
  useSettings();
  const dark = document.documentElement.dataset.theme === 'dark';
  return (
    <header className="topbar">
      <button type="button" className="icon menu-btn" aria-label={t('open_menu')} aria-expanded={menuOpen} aria-controls="menu" onClick={onMenu}><Menu size={20} /></button>
      <a className="brand" href={href({ page: 'umumiy' })}><Logo /><span>{t('title')}</span></a>
      <SearchBox />
      <div className="tools">
        <select id="region" aria-label={t('region')} title={t('region')} value={route.region} onChange={(e) => go({ query: { region: e.target.value } })}>
          {[COUNTRY, ...REGION_CODES].map((c) => <option key={c} value={c}>{c === COUNTRY ? t('republic') : regionName(c)}</option>)}
        </select>
        <select id="lang" aria-label={t('language')} title={t('language')} value={route.lang} onChange={(e) => go({ lang: e.target.value as Lang })}>
          {LANG_NAMES.map(([l, name, tag]) => <option key={l} value={l} lang={tag}>{name}</option>)}
        </select>
        <button type="button" className="icon theme-btn" aria-label={t(dark ? 'to_light' : 'to_dark')} title={t(dark ? 'to_light' : 'to_dark')} onClick={flipTheme}><Sun size={18} className="sun" /><Moon size={18} className="moon" /></button>
        <button type="button" className="icon gear" aria-label={t('settings')} title={t('settings')} onClick={onSettings}><Gear size={18} /></button>
      </div>
    </header>
  );
}

function Logo() {
  return (
    <svg width="26" height="26" viewBox="0 0 26 26" aria-hidden="true" className="logo">
      <rect x="2" y="13" width="5" height="11" rx="1.5" /><rect x="10.5" y="7" width="5" height="17" rx="1.5" /><rect x="19" y="2" width="5" height="22" rx="1.5" />
    </svg>
  );
}
