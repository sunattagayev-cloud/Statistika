import { describe, expect, it } from 'vitest';
import { rejectReason } from '../scripts/lib/checks.ts';
import { cleanCyr, cleanUz, idsFromPage, isoDate, normalise, parseValue, periodKey } from '../scripts/lib/siat.ts';
import { IDS, REGION_CODES } from '../src/data/ids.ts';

const meta = (en: string, v: string) => ({ name_en: en, value_uz: v, value_uzc: v, value_ru: v, value_en: v });
const raw = [{
  metadata: [
    { name_en: 'Indicator name', value_uz: "Asosiy kapitalga o'zlashtirilgan investitsiyalarning YaIMdagi ulushi", value_uzc: 'Улуш', value_ru: 'Доля', value_en: 'Share' },
    meta('Unit of measurement', 'foizda'),
    meta('Last modified date', '2026-08-06'),
    meta('Calculation methodology', 'https://lib.stat.uz/x.pdf'),
    meta('Calculation methodology', 'Qisqacha izoh'),
    meta('Name of department', 'Familiya Ism Sharif'),
    meta('Phone number :', '+99871 000 00 00'),
  ],
  data: [{ Code: '1700', Klassifikator: 'O‘zbekiston', Klassifikator_ru: 'Узбекистан', Klassifikator_en: 'Uzbekistan', Klassifikator_uzc: 'Ўзбекистон', '2024': 34.9, '2025': 32.6, '2026': null }],
}];

describe('normalise', () => {
  it('stat.uz JSON tuzilishini o‘qiydi', () => {
    const d = normalise(raw, 1340);
    expect(d.title.uz).toBe('Asosiy kapitalga o‘zlashtirilgan investitsiyalarning YaIMdagi ulushi');
    expect(d.modified).toBe('2026-08-06');
    expect(d.method.uz).toBe('Qisqacha izoh');
    expect(d.periods).toEqual(['2024', '2025']); // bo‘sh ustun tushib qoladi
    expect(d.rows[0]).toMatchObject({ c: '1700', v: [34.9, 32.6] });
    expect(JSON.stringify(d)).not.toMatch(/\+99871|Familiya/); // xodimlarning ismi va aloqa ma’lumoti saqlanmaydi
  });
  it('nom maydoni faqat o‘zbekcha tanilsa ham topadi', () => {
    const m = [{ name_en: 'Name', name_uz: "Ma'lumotlar to'plami nomi", value_uz: '', value_ru: 'Число умерших', value_en: '' }];
    expect(normalise([{ metadata: m, data: raw[0]!.data }], 226).title.ru).toBe('Число умерших');
  });
  it('noto‘g‘ri javobda xato beradi', () => expect(() => normalise({ detail: 'x' }, 1)).toThrow());
});

describe('matnni tozalash', () => {
  it('lotin so‘zdagi kirill harflarini almashtiradi', () => {
    expect(cleanUz('Аholi jon boshiga vа')).toBe('Aholi jon boshiga va');
    expect(cleanUz("Tog`-kon, bo'yicha, tа'lim")).toBe('Tog‘-kon, bo‘yicha, ta’lim');
  });
  it('juftsiz qo‘shtirnoqni olib tashlaydi', () => expect(['Matn oxiri. "', '"Matn"', 'A "B" d'].map(cleanUz)).toEqual(['Matn oxiri.', 'Matn', 'A "B" d']));
  it('kirill so‘zdagi lotin harflarini almashtiradi', () => expect(cleanCyr('Aндижон вилояти, API')).toBe('Андижон вилояти, API'));
});

it('davr nomlarini bir xillashtiradi', () =>
  expect(['2025', '2010\n', '2020-М12', '2024-M9', '2026-Q3*', '2022.1', 'Unnamed: 4', 'Klassifikator', '2024-M13'].map(periodKey)).toEqual(['2025', '2010', '2020-M12', '2024-M09', '2026-Q3', '2022', null, null, null]));
it('sanani ISO ko‘rinishga keltiradi', () => expect(['20.11.2026', '2026-11-20', ''].map(isoDate)).toEqual(['2026-11-20', '2026-11-20', '']));
it('sonlarni o‘qiydi', () => expect([1184336.1000000001, '1 234,5', '-', '', null].map(parseValue)).toEqual([1184336.1, 1234.5, null, null, null]));
it('sahifadan jadval raqamlarini topadi', () =>
  expect(idsFromPage('<a href="https://api.siat.stat.uz/media/uploads/sdmx/sdmx_data_246.xlsx"><a href="…/sdmx_data_246.json"><a href="…/sdmx_data_1299.csv">')).toEqual([246, 1299]));

describe('rejectReason', () => {
  const n = { uz: 'x', uzc: 'x', ru: 'x', en: 'x' };
  const make = (total: number) => ({ ...normalise(raw, IDS.population), periods: ['2025'], rows: [{ c: '1700', n, v: [total] }, ...REGION_CODES.map((c) => ({ c, n, v: [10] }))] });
  it('hududlar yig‘indisi mos kelsa qabul qiladi', () => expect(rejectReason(make(140), null)).toBeNull());
  it('mos kelmasa rad etadi', () => expect(rejectReason(make(150), null)).toMatch('mos emas'));
  it('keskin qisqargan jadvalni rad etadi', () => expect(rejectReason({ ...make(140), id: 1, rows: make(140).rows.slice(0, 3) }, make(140))).toMatch('qatorlar'));
});
