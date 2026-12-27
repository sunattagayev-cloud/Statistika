export const LANGS = ['uz', 'uzc', 'ru', 'en'] as const;
export type Lang = (typeof LANGS)[number];
/** Bitta matnning 4 tildagi varianti: o‘zbek lotin, o‘zbek kirill, rus, ingliz. */
export type L4 = Record<Lang, string>;

export interface DataRow {
  /** Tasniflagich kodi: hudud (MHOBT), tarmoq (IFUT-2), tovar guruhi (MIIT) va h.k. */
  c: string;
  n: L4;
  /** Qiymatlar `Dataset.periods` bilan bir xil tartibda; ma’lumot yo‘q bo‘lsa null. */
  v: (number | null)[];
}

export interface Dataset {
  id: number;
  code: string;
  title: L4;
  unit: L4;
  freq: L4;
  note: L4;
  method: L4;
  source: L4;
  dept: L4;
  published: string;
  modified: string;
  /** "2025", "2026-Q3" yoki "2026-M11"; eskidan yangiga. */
  periods: string[];
  rows: DataRow[];
}

export interface CatalogItem {
  id: number;
  topics: string[];
  title: L4;
  unit: L4;
  freq: L4;
  modified: string;
  rows: number;
  from: string;
  to: string;
  regions: boolean;
}

export interface Topic {
  slug: string;
  name: L4;
}

export interface Catalog {
  topics: Topic[];
  items: CatalogItem[];
}

export interface Status {
  checkedAt: string;
  total: number;
  changed: number[];
  problems: { id: number | null; topic?: string; message: string }[];
}

/** Jadvalning qisqacha ko‘rinishi (yig‘ish vaqtida hisoblanadi): kichik kartalar uchun. */
export interface Brief {
  id: number;
  title: L4;
  /** Jami qator bo‘lmasa — eng katta qator nomi. */
  row?: L4;
  value: number;
  period: string;
  delta: number | null;
  points: boolean;
  trend: number[];
  unit: { base: L4; kind: 'pct' | 'rate' | 'amount' };
  signed: boolean;
}
/** Hududlar taqqoslanadigan karta: `topic` ekranidagi `index`-vidjet. */
export interface RegionBrief {
  topic: string;
  index: number;
  period: string;
  values: Record<string, number>;
  unit: Brief['unit'];
  signed: boolean;
}
