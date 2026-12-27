import '@fontsource-variable/inter';
import '@fontsource-variable/source-serif-4';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App.tsx';
import { COUNTRY } from './data/ids.ts';
import './palette.css';
import { savedLang } from './router.ts';
import { applySettings, getSettings } from './settings/store.ts';
import './styles.css';

applySettings();
// manzil ko‘rsatilmagan bo‘lsa — sozlamadagi birinchi ekran va hudud
if (!location.hash.replace(/^#\/?/, '')) {
  const { start, region } = getSettings();
  history.replaceState(null, '', `#/${savedLang()}/${start}${region === COUNTRY ? '' : `?region=${region}`}`);
}
createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>);
