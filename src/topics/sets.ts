import { IDS } from '../data/ids.ts';
import { datasetIds, isCustom, type Custom, type Widget } from '../viz/spec.ts';
import { SCREENS } from './screens.ts';

/** Hudud → bozor narxlari jadvali. */
export const MARKET: Record<string, number> = {
  1703: 3771, 1706: 3772, 1708: 3773, 1710: 3774, 1712: 3775, 1714: 3776, 1718: 3777, 1722: 3778, 1724: 3779, 1726: 3780, 1727: 3781, 1730: 3782, 1733: 3783, 1735: 3784,
};
/** Aholi piramidasi: yosh chegaralari va jadvallar (ayollar 3132–3145, erkaklar 3146–3159, bir xil tartibda). */
export const AGES = [0, 3, 6, 8, 16, 18, 20, 25, 30, 35, 40, 50, 60, 65, 85];
export const AGE_IDS = Object.fromEntries(AGES.slice(0, -1).flatMap((_, i) => [[`w${i}`, 3132 + i], [`m${i}`, 3146 + i]])) as Record<string, number>;

const CUSTOM: Record<Custom['kind'], number[]> = { calc: [IDS.cpiMonthly], market: Object.values(MARKET), pyramid: Object.values(AGE_IDS) };
export const widgetIds = (w: Widget): number[] => (w.kind === 'pick' ? w.options.map((o) => o.id) : isCustom(w) ? CUSTOM[w.kind] : datasetIds(w));
/** Ekranlarda ishlatiladigan barcha jadvallar: yangilovchi skript ularni har doim yuklaydi. */
export const USED_IDS: number[] = [...new Set([...Object.values(IDS), ...SCREENS.flatMap((s) => [...s.kpis.map((k) => k.id), ...s.widgets.flatMap(widgetIds)])])];
