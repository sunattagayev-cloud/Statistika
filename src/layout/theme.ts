import type { MouseEvent } from 'react';
import { flushSync } from 'react-dom';
import { motionOn, setSettings } from '../settings/store.ts';

/** Kun ↔ tun: yangi rejim tugmadan boshlab doira bo‘lib yoyiladi. */
export function flipTheme(ev: MouseEvent<HTMLElement>) {
  const root = document.documentElement;
  const theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  const run = () => flushSync(() => setSettings({ theme }));
  if (!motionOn() || !document.startViewTransition) return run();
  const box = ev.currentTarget.getBoundingClientRect();
  root.style.setProperty('--tx', `${box.left + box.width / 2}px`);
  root.style.setProperty('--ty', `${box.top + box.height / 2}px`);
  root.classList.add('flipping');
  // oyna ko‘rinmay turganda brauzer o‘tishni bekor qiladi; rejim baribir almashgan bo‘ladi
  document.startViewTransition(run).finished.catch(() => {}).finally(() => root.classList.remove('flipping'));
}
