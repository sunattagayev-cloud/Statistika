import type { CatalogItem } from './types.ts';

/** Qidiruv uchun: kichik harf, tutuq belgisi va ortiqcha bo‘shliqlarsiz ("o‘zbek" = "o'zbek" = "ozbek"). */
export const plain = (s: string) => s.toLowerCase().replace(/['`´ʻʼ‘’"«»]/g, '').replace(/ё/g, 'е').replace(/\s+/g, ' ').trim();

export type SearchIndex = { item: CatalogItem; text: string }[];
export const buildIndex = (items: CatalogItem[]): SearchIndex => items.map((item) => ({ item, text: plain(`${item.id} ${Object.values(item.title).join(' ')}`) }));

/** So‘rovdagi har bir so‘z nomda uchrashi kerak; til farqi yo‘q. */
export function search(index: SearchIndex, query: string, topic: string): CatalogItem[] {
  const words = plain(query).split(' ').filter(Boolean);
  return index.filter(({ item, text }) => (!topic || item.topics.includes(topic)) && words.every((w) => text.includes(w))).map((x) => x.item);
}
