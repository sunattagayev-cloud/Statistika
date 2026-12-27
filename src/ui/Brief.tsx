import { useApp } from '../app-context.ts';
import type { Brief } from '../data/types.ts';
import { numbers } from '../viz/scale.ts';

/** Qisqa ko‘rsatkich soni, birligi bilan. */
export function Value({ b, max = 24 }: { b: Pick<Brief, 'unit' | 'signed' | 'value'>; max?: number }) {
  const { f, route } = useApp();
  const num = numbers({ unit: { ...b.unit, mult: 1 }, signed: b.signed }, b.value, f, route.lang);
  return <span className="value-unit"><b>{num.short(b.value)}</b> {num.unit.length <= max && num.unit}</span>;
}
export function Delta({ b }: { b: Pick<Brief, 'delta' | 'points'> }) {
  const { t, f } = useApp();
  if (b.delta === null) return null;
  return <span className="delta" title={t('vs_year')}>{b.points ? `${f.signed(b.delta)} ${t('pp')}` : f.spct(b.delta)}</span>;
}
