import type { L4 } from '../data/types.ts';

/** index: 100 dan farq; chain: oylik/choraklik indeksdan yillik o‘zgarish; change: bir yil oldingiga nisbatan; flow: jamlangandan alohida davr. */
export type Transform = 'index' | 'chain' | 'change' | 'flow';
export type View = 'map' | 'world' | 'race' | 'line' | 'area' | 'bar' | 'stack' | 'tree' | 'heat' | 'season' | 'table';

export interface Item { id: number; row?: string; name: L4 }

/** Bitta vizual karta tavsifi. */
export interface Spec {
  kind: 'regions' | 'world' | 'rows' | 'parts' | 'lines';
  title: L4;
  sub?: L4;
  note?: L4;
  /** Bitta jadvalli kartalar uchun. */
  id?: number;
  /** Bir nechta jadval yoki qatorni bitta grafikka birlashtirish uchun. */
  items?: Item[];
  tr?: Transform;
  view?: View;
  wide?: boolean;
  /** Faqat shu kodlar / shu kodlarsiz. */
  only?: string[];
  skip?: string[];
  /** Nisbat: qiymat / boshqa jadval × scale. */
  per?: { id: number; scale: number; unit: L4; pct?: boolean };
  /** Qatorlarni guruhlarga yig‘ish va qoldig‘i. */
  groups?: { name: L4; rows: string[] }[];
  rest?: { id: number; row: string; name: L4 };
}
export interface Picker { kind: 'pick'; title: L4; label: L4; options: { id: number; name: L4 }[]; tr?: Transform; wide?: boolean }
export interface Custom { kind: 'pyramid' | 'calc' | 'market'; title: L4; sub?: L4; note?: L4; wide?: boolean }
export type Widget = Spec | Picker | Custom;
export const isCustom = (w: Widget): w is Custom => w.kind === 'calc' || w.kind === 'market' || w.kind === 'pyramid';

export interface Kpi {
  id: number;
  row?: string;
  name: L4;
  tr?: Transform;
  /** O‘sish yaxshimi (1), yomonmi (−1) yoki betaraf (0). */
  good?: 1 | -1 | 0;
  /** Yil boshidan jamlangan ko‘rsatkich. */
  ytd?: boolean;
}

export const datasetIds = (w: Spec): number[] => [...new Set([...(w.id ? [w.id] : []), ...(w.items ?? []).map((i) => i.id), ...(w.per ? [w.per.id] : []), ...(w.rest ? [w.rest.id] : [])])];
