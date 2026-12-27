import { useSyncExternalStore } from 'react';
import { COUNTRY } from '../data/ids.ts';

export interface Settings {
  theme: 'auto' | 'light' | 'dark';
  accent: 'blue' | 'green' | 'violet' | 'orange';
  text: 's' | 'm' | 'l';
  density: 'cozy' | 'compact';
  /** Vaqt grafiklari turi; auto — har bir karta uchun tanlangani. */
  trend: 'auto' | 'line' | 'area' | 'bar';
  labels: boolean;
  /** Oxirgi necha yil ko‘rsatiladi; 0 — hammasi. */
  years: 0 | 5 | 10;
  motion: boolean;
  speed: 'slow' | 'normal' | 'fast';
  region: string;
  start: string;
  sidebar: boolean;
  /** Saralangan kartalar: "mavzu/karta nomi" yoki "jadval/500". */
  stars: string[];
}

export const DEFAULTS: Settings = {
  theme: 'auto', accent: 'blue', text: 'm', density: 'cozy', trend: 'auto', labels: true, years: 0,
  motion: true, speed: 'normal', region: COUNTRY, start: 'umumiy', sidebar: true, stars: [],
};
const KEY = 'statistika-sozlama';

function read(): Settings {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? '{}') as Partial<Settings>;
    const known = Object.fromEntries(Object.entries(saved).filter(([k, v]) => k in DEFAULTS && typeof v === typeof DEFAULTS[k as keyof Settings]));
    return { ...DEFAULTS, ...known };
  } catch {
    return DEFAULTS;
  }
}

let state: Settings = typeof localStorage === 'undefined' ? DEFAULTS : read();
const listeners = new Set<() => void>();

/** Sozlamalarni <html> atributlariga yozadi; uslublar shularga qaraydi. */
export function applySettings(s: Settings = state) {
  const r = document.documentElement;
  const dark = s.theme === 'dark' || (s.theme === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches);
  r.dataset.theme = dark ? 'dark' : 'light';
  r.dataset.accent = s.accent;
  r.dataset.text = s.text;
  r.dataset.density = s.density;
  r.dataset.motion = s.motion ? 'on' : 'off';
}

export function setSettings(patch: Partial<Settings>) {
  state = { ...state, ...patch };
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch { /* saqlanmasa ham joriy oynada ishlaydi */ }
  applySettings();
  listeners.forEach((f) => f());
}

export const getSettings = () => state;
export const useSettings = () =>
  useSyncExternalStore((f) => {
    listeners.add(f);
    return () => listeners.delete(f);
  }, getSettings, () => DEFAULTS);

export const toggleStar = (id: string) => setSettings({ stars: state.stars.includes(id) ? state.stars.filter((x) => x !== id) : [...state.stars, id] });

/** Animatsiya yoqilganmi: foydalanuvchi sozlamasi va tizim cheklovi birga. */
export const motionOn = () => state.motion && !matchMedia('(prefers-reduced-motion: reduce)').matches;
export const STEP_MS = { slow: 1500, normal: 900, fast: 450 } as const;
export const TEXT_SCALE = { s: 0.92, m: 1, l: 1.15 } as const;

if (typeof window !== 'undefined') {
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => applySettings());
  addEventListener('storage', (e) => {
    if (e.key !== KEY) return;
    state = read();
    applySettings();
    listeners.forEach((f) => f());
  });
}
