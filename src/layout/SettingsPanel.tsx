import { Monitor, Moon, RotateCcw, Sun, type LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { useApp } from '../app-context.ts';
import { COUNTRY, REGION_CODES } from '../data/ids.ts';
import type { Lang } from '../data/types.ts';
import { DEFAULTS, setSettings, useSettings, type Settings } from '../settings/store.ts';
import { SCREENS } from '../topics/screens.ts';
import { Dialog } from '../ui/Dialog.tsx';
import { LANG_NAMES } from './Topbar.tsx';

const SWATCH = { blue: '#2a66b0', green: '#0a7f5a', violet: '#8a55b8', orange: '#d0702a' };

function Choice<T extends string | number>({ label, value, options, onChange }: { label: string; value: T; options: [T, ReactNode, LucideIcon?][]; onChange: (v: T) => void }) {
  return (
    <div className="set-row" role="group" aria-label={label}>
      <span>{label}</span>
      <div className="seg">
        {options.map(([v, name, Icon]) => <button type="button" key={v} aria-pressed={v === value} onClick={() => onChange(v)}>{Icon && <Icon size={14} />}{name}</button>)}
      </div>
    </div>
  );
}
function Switch({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return <label className="set-row switch"><span>{label}</span><input type="checkbox" role="switch" checked={checked} onChange={(e) => onChange(e.target.checked)} /></label>;
}

/** Foydalanuvchi sozlamalari; o‘zgarish darhol ko‘rinadi va brauzerda saqlanadi. */
export function SettingsPanel({ onClose }: { onClose: () => void }) {
  const { t, l, f, go, route, regionName } = useApp();
  const s = useSettings();
  const set = <K extends keyof Settings>(k: K) => (v: Settings[K]) => setSettings({ [k]: v });
  return (
    <Dialog title={t('settings')} className="drawer" onClose={onClose}>
      <section>
        <h3>{t('set_look')}</h3>
        <Choice label={t('set_theme')} value={s.theme} onChange={set('theme')} options={[['light', t('theme_light'), Sun], ['dark', t('theme_dark'), Moon], ['auto', t('theme_auto'), Monitor]]} />
        {s.theme === 'auto' && <p className="note">{t('theme_auto_hint')}</p>}
        <div className="set-row" role="group" aria-label={t('set_accent')}>
          <span>{t('set_accent')}</span>
          <div className="swatches">
            {(Object.keys(SWATCH) as Settings['accent'][]).map((a) => <button type="button" key={a} aria-pressed={s.accent === a} aria-label={t(`accent_${a}`)} title={t(`accent_${a}`)} style={{ background: SWATCH[a] }} onClick={() => setSettings({ accent: a })} />)}
          </div>
        </div>
        <Choice label={t('set_text')} value={s.text} onChange={set('text')} options={[['s', t('text_s')], ['m', t('text_m')], ['l', t('text_l')]]} />
        <Choice label={t('set_density')} value={s.density} onChange={set('density')} options={[['cozy', t('density_cozy')], ['compact', t('density_compact')]]} />
        <div className="set-row">
          <label htmlFor="set-lang">{t('language')}</label>
          <select id="set-lang" value={route.lang} onChange={(e) => go({ lang: e.target.value as Lang })}>{LANG_NAMES.map(([k, name]) => <option key={k} value={k}>{name}</option>)}</select>
        </div>
      </section>
      <section>
        <h3>{t('set_charts')}</h3>
        <div className="set-row">
          <label htmlFor="set-trend">{t('set_trend')}</label>
          <select id="set-trend" value={s.trend} onChange={(e) => setSettings({ trend: e.target.value as Settings['trend'] })}>{(['auto', 'line', 'area', 'bar'] as const).map((k) => <option key={k} value={k}>{t(`trend_${k}`)}</option>)}</select>
        </div>
        <div className="set-row">
          <label htmlFor="set-years">{t('set_years')}</label>
          <select id="set-years" value={s.years} onChange={(e) => setSettings({ years: Number(e.target.value) as Settings['years'] })}>{([0, 10, 5] as const).map((k) => <option key={k} value={k}>{t(`years_${k}`)}</option>)}</select>
        </div>
        <Switch label={t('set_labels')} checked={s.labels} onChange={set('labels')} />
      </section>
      <section>
        <h3>{t('set_motion_group')}</h3>
        <Switch label={t('set_motion')} checked={s.motion} onChange={set('motion')} />
        <Choice label={t('set_speed')} value={s.speed} onChange={set('speed')} options={[['slow', t('speed_slow')], ['normal', t('speed_normal')], ['fast', t('speed_fast')]]} />
      </section>
      <section>
        <h3>{t('set_start_group')}</h3>
        <div className="set-row">
          <label htmlFor="set-start">{t('set_start')}</label>
          <select id="set-start" value={s.start} onChange={(e) => setSettings({ start: e.target.value })}>
            <option value="umumiy">{t('nav_umumiy')}</option>
            <option value="hududlar">{t('nav_hududlar')}</option>
            {SCREENS.map((x) => <option key={x.slug} value={x.slug}>{l(x.name)}</option>)}
          </select>
        </div>
        <div className="set-row">
          <label htmlFor="set-region">{t('set_region')}</label>
          <select id="set-region" value={s.region} onChange={(e) => setSettings({ region: e.target.value })}>{[COUNTRY, ...REGION_CODES].map((c) => <option key={c} value={c}>{c === COUNTRY ? t('republic') : regionName(c)}</option>)}</select>
        </div>
      </section>
      <section>
        <h3>{t('starred')}</h3>
        <div className="set-row"><span>{t('stars_count', { n: f.num(s.stars.length, 0) })}</span><button type="button" className="button" disabled={!s.stars.length} onClick={() => setSettings({ stars: [] })}>{t('stars_clear')}</button></div>
      </section>
      <button type="button" className="button reset" onClick={() => setSettings({ ...DEFAULTS, stars: s.stars })}><RotateCcw size={14} />{t('reset')}</button>
      <p className="note">{t('settings_note')}</p>
    </Dialog>
  );
}
