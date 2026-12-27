import { Database, House, MapPinned, PanelLeft, type LucideIcon } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { useApp } from '../app-context.ts';
import type { Page } from '../router.ts';
import { setSettings, useSettings } from '../settings/store.ts';
import { TOPIC_ICONS } from '../topics/icons.ts';
import { SCREENS } from '../topics/screens.ts';

const MAIN: [Page, LucideIcon][] = [['umumiy', House], ['hududlar', MapPinned], ['katalog', Database]];

/** Chapdagi menyu: 20 ta mavzu. Telefonda ustki tugma bilan ochiladi. */
export function Sidebar({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { t, l, href, route } = useApp();
  const { sidebar } = useSettings();
  const ref = useRef<HTMLElement>(null);
  const active = route.page === 'jadval' ? 'katalog' : route.page;

  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    addEventListener('keydown', key);
    ref.current?.querySelector<HTMLElement>('a')?.focus();
    return () => removeEventListener('keydown', key);
  }, [open, onClose]);
  useEffect(() => {
    const a = ref.current?.querySelector<HTMLElement>('[aria-current]');
    a?.scrollIntoView({ block: 'nearest' });
  }, [route.page, route.id]);

  const link = (key: string, to: string, name: string, Icon: LucideIcon, current: boolean) => (
    <a key={key} href={to} className="nav-link" aria-current={current ? 'page' : undefined} title={sidebar ? undefined : name} onClick={onClose}><Icon size={18} strokeWidth={1.8} /><span>{name}</span></a>
  );
  return (
    <>
      <div className={`scrim${open ? ' open' : ''}`} onClick={onClose} />
      <aside ref={ref} className={`sidebar${open ? ' open' : ''}`} id="menu">
        <nav aria-label={t('menu')}>
          {MAIN.map(([page, Icon]) => link(page, href({ page }), t(`nav_${page}` as 'nav_umumiy'), Icon, page === active))}
          <p className="nav-title"><span>{t('topics')}</span></p>
          {SCREENS.map((s) => link(s.slug, href({ page: 'mavzu', id: s.slug }), l(s.name), TOPIC_ICONS[s.slug]!, route.page === 'mavzu' && route.id === s.slug))}
        </nav>
        <button type="button" className="nav-link fold" aria-expanded={sidebar} aria-label={t(sidebar ? 'collapse' : 'open_menu')} title={t(sidebar ? 'collapse' : 'open_menu')} onClick={() => setSettings({ sidebar: !sidebar })}><PanelLeft size={18} strokeWidth={1.8} /><span>{t('collapse')}</span></button>
      </aside>
    </>
  );
}
