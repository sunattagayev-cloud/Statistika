import type { L4 } from '../data/types.ts';
import { L } from '../i18n/cyr.ts';
import type { Item, Kpi, Spec, Widget } from '../viz/spec.ts';

/** Mavzu ekrani: menyudagi nomi, asosiy ko‘rsatkichlari va grafiklari. */
export interface Screen {
  slug: string;
  /** stat.uz dagi mavzu (config/topics.json) — "Barcha jadvallar" ro‘yxati shundan olinadi. */
  topic: string;
  name: L4;
  kpis: Kpi[];
  widgets: Widget[];
}

// ---- qisqa yozish uchun
const it = (id: number, name: L4, row?: string): Item => ({ id, name, row });
const regions = (id: number, title: L4, more: Partial<Spec> = {}): Spec => ({ kind: 'regions', id, title, wide: true, ...more });
const lines = (title: L4, items: Item[], more: Partial<Spec> = {}): Spec => ({ kind: 'lines', title, items, ...more });
const parts = (title: L4, items: Item[], more: Partial<Spec> = {}): Spec => ({ kind: 'parts', title, items, ...more });
const rows = (id: number, title: L4, more: Partial<Spec> = {}): Spec => ({ kind: 'rows', id, title, ...more });
const split = (id: number, title: L4, more: Partial<Spec> = {}): Spec => ({ kind: 'parts', id, title, ...more });
const world = (id: number, title: L4, more: Partial<Spec> = {}): Spec => ({ kind: 'world', id, title, wide: true, ...more });

const JAMI = L('Jami', 'Всего', 'Total');
const URBAN = L('Shahar', 'Город', 'Urban');
const RURAL = L('Qishloq', 'Село', 'Rural');
const WOMEN = L('Ayollar', 'Женщины', 'Women');
const MEN = L('Erkaklar', 'Мужчины', 'Men');
const PREV = L('O‘tgan yilga nisbatan o‘zgarish, %', 'Изменение к предыдущему году, %', 'Change on the previous year, %');
const PREV_PERIOD = L('O‘tgan yilning mos davriga nisbatan o‘zgarish, %', 'Изменение к соответствующему периоду прошлого года, %', 'Change on the same period a year earlier, %');
const YTD = L('Yil boshidan jamlangan', 'Нарастающим итогом с начала года', 'Cumulative from the start of the year');
const MONTHLY = L('Har oy alohida', 'По отдельным месяцам', 'Each month separately');

export const SCREENS: Screen[] = [
  {
    slug: 'milliy-hisoblar', topic: 'national-accounts-2', name: L('Milliy hisoblar', 'Национальные счета', 'National accounts'),
    kpis: [
      { id: 1857, name: L('YaIM (YHM) o‘sishi', 'Рост ВВП (ВРП)', 'GDP (GRP) growth'), tr: 'index', ytd: true, good: 1 },
      { id: 1299, name: L('YaIM (YHM) hajmi', 'Объём ВВП (ВРП)', 'GDP (GRP) volume'), good: 1 },
      { id: 660, name: L('Aholi jon boshiga YaIM (YHM)', 'ВВП (ВРП) на душу населения', 'GDP (GRP) per capita'), good: 1 },
      { id: 1794, name: L('YaIM deflyatori', 'Дефлятор ВВП', 'GDP deflator'), tr: 'index', ytd: true, good: -1 },
      { id: 3842, row: 'jami', name: L('Norasmiy va yashirin iqtisodiyot, YaIMga nisbatan', 'Неформальная и теневая экономика, к ВВП', 'Informal and shadow economy, share of GDP'), good: -1 },
      { id: 1840, name: L('Kichik biznesning YaIMdagi ulushi', 'Доля малого бизнеса в ВВП', 'Small business share of GDP'), good: 0 },
      { id: 615, name: L('Tovar va xizmatlar eksporti', 'Экспорт товаров и услуг', 'Exports of goods and services'), good: 1 },
      { id: 3344, name: L('Turizm tarmoqlarining YaIMdagi ulushi', 'Доля отраслей туризма в ВВП', 'Tourism industries, share of GDP'), good: 1 },
    ],
    widgets: [
      regions(660, L('Aholi jon boshiga YaIM (YHM)', 'ВВП (ВРП) на душу населения', 'GDP (GRP) per capita')),
      lines(L('YaIM (YHM) o‘sishi, yil boshidan', 'Рост ВВП (ВРП) с начала года', 'GDP (GRP) growth, year to date'), [it(1857, JAMI)], { tr: 'index', sub: PREV_PERIOD, view: 'area' }),
      lines(L('YaIM (YHM) o‘sishi, yillik', 'Рост ВВП (ВРП), годовой', 'GDP (GRP) growth, annual'), [it(658, JAMI)], { tr: 'index', sub: PREV, view: 'bar' }),
      {
        kind: 'parts', id: 548, title: L('YaIM tarkibi', 'Структура ВВП', 'GDP structure'), view: 'stack',
        groups: [
          { name: L('Xizmatlar', 'Услуги', 'Services'), rows: [...'GHIJKLMNOPQRS'] }, { name: L('Sanoat', 'Промышленность', 'Industry'), rows: [...'BCDE'] },
          { name: L('Qishloq xo‘jaligi', 'Сельское хозяйство', 'Agriculture'), rows: ['A'] }, { name: L('Qurilish', 'Строительство', 'Construction'), rows: ['F'] },
        ],
        rest: { id: 1299, row: '1700', name: L('Sof soliqlar', 'Чистые налоги', 'Net taxes') },
      },
      split(548, L('Tarmoqlar yaratgan qo‘shilgan qiymat', 'Добавленная стоимость по отраслям', 'Value added by industry'), { view: 'tree' }),
      rows(1211, L('Tarmoqlarning o‘sishi', 'Рост отраслей', 'Industry growth'), { tr: 'index', sub: PREV, view: 'heat', wide: true }),
      lines(L('YaIM qayerga sarflanadi', 'На что расходуется ВВП', 'How GDP is spent'), [
        it(593, L('Uy xo‘jaliklari iste’moli', 'Потребление домохозяйств', 'Household consumption')), it(595, L('Davlat iste’moli', 'Госпотребление', 'Government consumption')),
        it(601, L('Yalpi jamg‘arish', 'Валовое накопление', 'Capital formation')), it(615, L('Eksport', 'Экспорт', 'Exports')), it(620, L('Import', 'Импорт', 'Imports')),
      ], { view: 'line' }),
      parts(L('YaIM kimning daromadi', 'Кому достаётся ВВП', 'Who earns GDP'), [
        it(2759, L('Foyda va aralash daromad', 'Прибыль и смешанный доход', 'Profits and mixed income')), it(2757, L('Xodimlar ish haqi', 'Оплата труда', 'Wages')), it(2758, L('Sof soliqlar', 'Чистые налоги', 'Net taxes')),
      ], { view: 'stack' }),
      lines(L('Norasmiy va yashirin iqtisodiyot', 'Неформальная и теневая экономика', 'Informal and shadow economy'), [
        it(3840, L('Norasmiy', 'Неформальная', 'Informal'), 'jami'), it(3841, L('Yashirin', 'Теневая', 'Shadow'), 'jami'),
      ], { sub: L('YaIMga nisbatan, %', 'К ВВП, %', 'Share of GDP, %'), view: 'area' }),
      lines(L('Turizmning iqtisodiyotdagi o‘rni', 'Место туризма в экономике', 'Tourism in the economy'), [
        it(3344, L('Turizm tarmoqlari', 'Отрасли туризма', 'Tourism industries')), it(3348, L('To‘g‘ridan-to‘g‘ri turizm', 'Прямой вклад туризма', 'Direct tourism')),
      ], { sub: L('YaIMga nisbatan, %', 'К ВВП, %', 'Share of GDP, %') }),
      regions(3848, L('Norasmiy va yashirin iqtisodiyot ulushi', 'Доля неформальной и теневой экономики', 'Informal and shadow economy share')),
    ],
  },
  {
    slug: 'narxlar', topic: 'prices-and-indexes-2', name: L('Narx va indekslar', 'Цены и индексы', 'Prices and indices'),
    kpis: [
      { id: 1286, row: '1', tr: 'chain', name: L('Yillik inflyatsiya', 'Годовая инфляция', 'Annual inflation'), good: -1 },
      { id: 1286, row: '1.02', tr: 'chain', name: L('Oziq-ovqat narxlari', 'Цены на продовольствие', 'Food prices'), good: -1 },
      { id: 1286, row: '1.03', tr: 'chain', name: L('Nooziq-ovqat narxlari', 'Цены на непродовольственные товары', 'Non-food prices'), good: -1 },
      { id: 1286, row: '1.04', tr: 'chain', name: L('Xizmatlar narxi', 'Цены на услуги', 'Service prices'), good: -1 },
      { id: 1581, row: '1000', tr: 'chain', name: L('Ishlab chiqaruvchilar narxi', 'Цены производителей', 'Producer prices'), good: -1 },
      { id: 1306, tr: 'chain', name: L('Yangi uylar narxi', 'Цены на новостройки', 'New housing prices'), good: 0 },
      { id: 1307, tr: 'chain', name: L('Ikkilamchi uylar narxi', 'Цены на вторичное жильё', 'Resale housing prices'), good: 0 },
      { id: 1308, row: '017', name: L('Mol go‘shti narxi', 'Цена говядины', 'Beef price'), good: -1 },
    ],
    widgets: [
      lines(L('Narxlar bir yilda qancha oshdi', 'Насколько выросли цены за год', 'How much prices rose over a year'), [
        it(1286, JAMI, '1'), it(1286, L('Oziq-ovqat', 'Продовольствие', 'Food'), '1.02'), it(1286, L('Nooziq-ovqat', 'Непродовольственные', 'Non-food'), '1.03'), it(1286, L('Xizmatlar', 'Услуги', 'Services'), '1.04'),
      ], { tr: 'chain', wide: true, sub: L('O‘tgan yilning shu oyiga nisbatan, %', 'К тому же месяцу прошлого года, %', 'Vs the same month a year earlier, %') }),
      lines(L('Oylik inflyatsiya', 'Месячная инфляция', 'Monthly inflation'), [it(1286, JAMI, '1')], { tr: 'index', view: 'season', sub: L('O‘tgan oyga nisbatan, %', 'К предыдущему месяцу, %', 'Vs the previous month, %') }),
      { kind: 'calc', title: L('Inflyatsiya kalkulyatori', 'Калькулятор инфляции', 'Inflation calculator'), sub: L('O‘shandagi summaga olingan narsalar endi qancha turadi?', 'Сколько сейчас стоит то, что тогда стоило эту сумму?', 'What would the same basket cost now?') },
      { kind: 'market', title: L('Bozor narxlari hududlarda', 'Рыночные цены по регионам', 'Market prices by region'), wide: true },
      rows(1286, L('Qaysi guruh ko‘proq qimmatlashdi', 'Что подорожало сильнее', 'Which groups rose most'), { tr: 'chain', only: ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12', '13'], view: 'race', sub: L('Bir yillik o‘zgarish, %', 'Изменение за год, %', 'Change over a year, %') }),
      split(1288, L('Iste’mol savatchasi nimadan iborat', 'Из чего состоит потребительская корзина', 'What the consumer basket is made of'), { only: ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12', '13'], view: 'tree' }),
      rows(1308, L('Mahsulotlar narxi bir yilda qancha o‘zgardi', 'Как изменились цены продуктов за год', 'Product prices, change over a year'), { tr: 'change', view: 'race', sub: L('Bozor va do‘konlar, %', 'Рынки и магазины, %', 'Markets and shops, %') }),
      regions(1306, L('Yangi uylar narxi', 'Цены на новостройки', 'New housing prices'), { tr: 'chain', sub: L('Bir yillik o‘zgarish, %', 'Изменение за год, %', 'Change over a year, %') }),
      lines(L('Inflyatsiya 2000-yildan beri', 'Инфляция с 2000 года', 'Inflation since 2000'), [it(3003, JAMI)], { tr: 'index', view: 'bar', sub: L('Dekabr, o‘tgan yil dekabriga nisbatan, %', 'Декабрь к декабрю предыдущего года, %', 'December vs the previous December, %') }),
      lines(L('Narxlar zanjiri', 'Цепочка цен', 'Along the price chain'), [
        it(1577, L('Sanoat mahsulotlari', 'Промышленная продукция', 'Industrial goods')), it(1294, L('Tashish tariflari', 'Тарифы на перевозку', 'Transport tariffs')), it(1297, L('Aloqa tariflari', 'Тарифы связи', 'Communication tariffs')), it(1302, L('Qurilish ishlari', 'Строительные работы', 'Construction works')),
      ], { tr: 'index', sub: L('Dekabr, o‘tgan yil dekabriga nisbatan, %', 'Декабрь к декабрю предыдущего года, %', 'December vs the previous December, %') }),
      rows(2959, L('Sanoat narxlari tarmoqlar bo‘yicha', 'Цены в промышленности по отраслям', 'Industrial prices by sector'), { tr: 'index', view: 'heat', wide: true, sub: L('Yil yakunida, %', 'По итогам года, %', 'At the end of the year, %') }),
    ],
  },
  {
    slug: 'investitsiyalar', topic: 'investments', name: L('Investitsiyalar', 'Инвестиции', 'Investment'),
    kpis: [
      { id: 1561, name: L('Asosiy kapitalga investitsiyalar', 'Инвестиции в основной капитал', 'Fixed capital investment'), ytd: true, good: 1 },
      { id: 1331, name: L('Real o‘sish', 'Реальный рост', 'Real growth'), tr: 'index', ytd: true, good: 1 },
      { id: 1332, name: L('Aholi jon boshiga', 'На душу населения', 'Per capita'), ytd: true, good: 1 },
      { id: 1336, name: L('Chet el investitsiya va kreditlari ulushi', 'Доля иностранных инвестиций и кредитов', 'Foreign investment and loans, share'), good: 0 },
      { id: 1340, name: L('YaIMga nisbatan', 'К ВВП', 'Share of GDP'), good: 0 },
      { id: 1905, name: L('Ishga tushirilgan uy-joylar', 'Введено жилья', 'Housing completed'), good: 1 },
      { id: 1907, name: L('Yangi maktab o‘rinlari', 'Новые школьные места', 'New school places'), good: 1 },
      { id: 1910, name: L('Yangi shifoxona o‘rinlari', 'Новые больничные койки', 'New hospital beds'), good: 1 },
    ],
    widgets: [
      regions(1326, L('Investitsiyalar hajmi', 'Объём инвестиций', 'Investment volume')),
      lines(L('Investitsiyalarning real o‘sishi', 'Реальный рост инвестиций', 'Real investment growth'), [it(406, JAMI)], { tr: 'index', sub: PREV, view: 'bar' }),
      parts(L('Pul qayerdan keladi', 'Откуда приходят деньги', 'Where the money comes from'), [
        it(1336, L('Chet el investitsiya va kreditlari', 'Иностранные инвестиции и кредиты', 'Foreign investment and loans')), it(1337, L('Korxona va aholi mablag‘i', 'Средства предприятий и населения', 'Companies and households')),
        it(1334, L('Davlat budjeti', 'Госбюджет', 'State budget')), it(1338, L('Bank kreditlari', 'Банковские кредиты', 'Bank loans')),
      ], { view: 'stack', note: L('100 % gacha qolgani: jamg‘armalar va boshqa manbalar.', 'Остаток до 100 %: фонды и прочие источники.', 'The remainder up to 100% is funds and other sources.') }),
      rows(432, L('Investitsiya nimaga sarflandi', 'На что потрачены инвестиции', 'What was invested in'), { kind: 'parts', skip: ['F3'], view: 'tree' }),
      lines(L('Chorakma-chorak investitsiyalar', 'Инвестиции по кварталам', 'Investment by quarter'), [it(1561, JAMI)], { tr: 'flow', view: 'bar', sub: L('Har chorak alohida', 'По отдельным кварталам', 'Each quarter separately') }),
      regions(1328, L('Aholi jon boshiga investitsiyalar', 'Инвестиции на душу населения', 'Investment per capita')),
      regions(1905, L('Ishga tushirilgan uy-joylar', 'Ввод жилья', 'Housing completed')),
      lines(L('Yangi maktab o‘rinlari', 'Новые школьные места', 'New school places'), [it(1907, JAMI)], { view: 'bar' }),
      lines(L('Yangi shifoxona o‘rinlari', 'Новые больничные койки', 'New hospital beds'), [it(1910, JAMI)], { view: 'bar' }),
      regions(1336, L('Chet el investitsiya va kreditlari ulushi', 'Доля иностранных инвестиций и кредитов', 'Share of foreign investment and loans')),
      lines(L('Investitsiyalar YaIMga nisbatan', 'Инвестиции к ВВП', 'Investment to GDP'), [it(1340, JAMI)], { view: 'area' }),
      lines(L('Yangi poliklinikalar quvvati', 'Мощность новых поликлиник', 'New outpatient capacity'), [it(1913, JAMI)], { view: 'bar' }),
    ],
  },
  {
    slug: 'qurilish', topic: 'construction-2', name: L('Qurilish', 'Строительство', 'Construction'),
    kpis: [
      { id: 2403, name: L('Qurilish ishlari hajmi', 'Объём строительных работ', 'Construction output'), ytd: true, good: 1 },
      { id: 2406, name: L('Real o‘sish', 'Реальный рост', 'Real growth'), tr: 'index', ytd: true, good: 1 },
      { id: 1905, name: L('Ishga tushirilgan uy-joylar', 'Введено жилья', 'Housing completed'), good: 1 },
      { id: 1303, name: L('Qurilish narxlari', 'Цены в строительстве', 'Construction prices'), tr: 'index', good: -1 },
      { id: 2962, name: L('Qurilishda ish haqi', 'Зарплата в строительстве', 'Wages in construction'), good: 1 },
      { id: 357, name: L('Kichik biznes ulushi', 'Доля малого бизнеса', 'Small business share'), good: 0 },
    ],
    widgets: [
      regions(2402, L('Qurilish ishlari hajmi', 'Объём строительных работ', 'Construction output')),
      lines(L('Oyma-oy qurilish ishlari', 'Строительные работы по месяцам', 'Construction output by month'), [it(2403, JAMI)], { tr: 'flow', view: 'bar', sub: MONTHLY }),
      lines(L('Qurilishning mavsumiyligi', 'Сезонность строительства', 'Seasonality of construction'), [it(2403, JAMI)], { tr: 'flow', view: 'season', sub: MONTHLY }),
      lines(L('Real o‘sish, yillik', 'Реальный рост, годовой', 'Real growth, annual'), [it(2404, JAMI)], { tr: 'index', sub: PREV, view: 'bar' }),
      lines(L('Qurilish narxlari', 'Цены в строительстве', 'Construction prices'), [it(1303, JAMI)], { tr: 'index', sub: PREV, view: 'area' }),
      regions(2402, L('Aholi jon boshiga qurilish ishlari', 'Строительные работы на душу населения', 'Construction output per capita'), { per: { id: 246, scale: 1e-6, unit: L('mln so‘m', 'млн сум', 'mln soums') } }),
      regions(1905, L('1000 aholiga ishga tushirilgan uy-joy', 'Введено жилья на 1000 человек', 'Housing completed per 1,000 people'), { per: { id: 246, scale: 1000, unit: L('m²', 'м²', 'm²') } }),
      regions(2404, L('Real o‘sish hududlarda', 'Реальный рост по регионам', 'Real growth by region'), { tr: 'index', sub: PREV, view: 'heat' }),
      lines(L('Qurilishda oylik ish haqi', 'Месячная зарплата в строительстве', 'Monthly wage in construction'), [it(2962, JAMI)]),
      lines(L('Kichik biznesning qurilishdagi ulushi', 'Доля малого бизнеса в строительстве', 'Small business share in construction'), [it(357, JAMI)], { view: 'area' }),
    ],
  },
  {
    slug: 'tashqi-iqtisodiy-faoliyat', topic: 'merchandise-trade-2', name: L('Tashqi iqtisodiy faoliyat', 'Внешнеэкономическая деятельность', 'Foreign economic activity'),
    kpis: [
      { id: 2401, name: L('Tashqi savdo aylanmasi', 'Внешнеторговый оборот', 'Foreign trade turnover'), ytd: true, good: 1 },
      { id: 2407, name: L('Eksport', 'Экспорт', 'Exports'), ytd: true, good: 1 },
      { id: 2414, name: L('Import', 'Импорт', 'Imports'), ytd: true, good: 0 },
      { id: 1496, row: '9900', name: L('Xizmatlar eksporti', 'Экспорт услуг', 'Service exports'), ytd: true, good: 1 },
      { id: 1498, row: '9901', name: L('Xizmatlar importi', 'Импорт услуг', 'Service imports'), ytd: true, good: 0 },
      { id: 402, name: L('Kichik biznesning eksportdagi ulushi', 'Доля малого бизнеса в экспорте', 'Small business share of exports'), good: 0 },
    ],
    widgets: [
      lines(L('Eksport va import', 'Экспорт и импорт', 'Exports and imports'), [it(2407, L('Eksport', 'Экспорт', 'Exports')), it(2414, L('Import', 'Импорт', 'Imports'))], { tr: 'flow', wide: true, sub: MONTHLY, view: 'line' }),
      world(1105, L('Eksport: qaysi davlatlarga', 'Экспорт: в какие страны', 'Exports: destination countries')),
      world(1176, L('Import: qaysi davlatlardan', 'Импорт: из каких стран', 'Imports: origin countries')),
      split(2365, L('Eksport tarkibi', 'Структура экспорта', 'Export structure'), { view: 'tree' }),
      split(2366, L('Import tarkibi', 'Структура импорта', 'Import structure'), { view: 'tree' }),
      split(3078, L('Eksport qilingan tovarlar', 'Экспортируемые товары', 'Goods exported'), { view: 'race' }),
      split(3087, L('Import qilingan tovarlar', 'Импортируемые товары', 'Goods imported'), { view: 'race' }),
      split(1501, L('Xizmatlar eksporti', 'Экспорт услуг', 'Service exports'), { view: 'stack' }),
      split(1502, L('Xizmatlar importi', 'Импорт услуг', 'Service imports'), { view: 'stack' }),
      split(3165, L('Eksport qit’alar bo‘yicha', 'Экспорт по континентам', 'Exports by continent'), { view: 'stack' }),
      split(3166, L('Import qit’alar bo‘yicha', 'Импорт по континентам', 'Imports by continent'), { view: 'stack' }),
      regions(2358, L('Tashqi savdo aylanmasi hududlarda', 'Внешнеторговый оборот по регионам', 'Trade turnover by region')),
      regions(2358, L('Aholi jon boshiga tashqi savdo', 'Внешняя торговля на душу населения', 'Foreign trade per capita'), { per: { id: 246, scale: 1, unit: L('AQSH dollari', 'долл. США', 'US dollars') } }),
    ],
  },
  {
    slug: 'ichki-savdo', topic: 'internal-trade-2', name: L('Ichki savdo', 'Внутренняя торговля', 'Domestic trade'),
    kpis: [
      { id: 2699, name: L('Chakana savdo', 'Розничная торговля', 'Retail trade'), ytd: true, good: 1 },
      { id: 2700, name: L('Chakana savdoning real o‘sishi', 'Реальный рост розницы', 'Real retail growth'), tr: 'index', ytd: true, good: 1 },
      { id: 964, name: L('Ulgurji savdo', 'Оптовая торговля', 'Wholesale trade'), ytd: true, good: 1 },
      { id: 2827, name: L('Umumiy ovqatlanish', 'Общественное питание', 'Catering'), ytd: true, good: 1 },
      { id: 2830, name: L('Avtomobil va ehtiyot qismlar', 'Автомобили и запчасти', 'Cars and spare parts'), good: 1 },
      { id: 454, name: L('Kichik biznes chakana savdosi', 'Розница малого бизнеса', 'Small business retail'), ytd: true, good: 1 },
    ],
    widgets: [
      regions(2704, L('Aholi jon boshiga chakana savdo', 'Розничная торговля на душу населения', 'Retail trade per capita'), { per: { id: 246, scale: 1e-6, unit: L('mln so‘m', 'млн сум', 'mln soums') } }),
      lines(L('Oyma-oy chakana savdo', 'Розничная торговля по месяцам', 'Retail trade by month'), [it(2699, JAMI)], { tr: 'flow', view: 'bar', sub: MONTHLY }),
      lines(L('Savdoning mavsumiyligi', 'Сезонность торговли', 'Seasonality of retail'), [it(2699, JAMI)], { tr: 'flow', view: 'season', sub: MONTHLY }),
      lines(L('Chakana savdoning real o‘sishi', 'Реальный рост розницы', 'Real retail growth'), [it(2705, JAMI)], { tr: 'index', sub: PREV, view: 'bar' }),
      lines(L('Savdo turlari', 'Виды торговли', 'Types of trade'), [it(1494, L('Ulgurji', 'Оптовая', 'Wholesale')), it(2704, L('Chakana', 'Розничная', 'Retail')), it(2830, L('Avtomobil va ehtiyot qismlar', 'Автомобили и запчасти', 'Cars and spare parts')), it(2826, L('Umumiy ovqatlanish', 'Общепит', 'Catering'))], { view: 'line' }),
      regions(2704, L('Chakana savdo hajmi', 'Объём розничной торговли', 'Retail trade volume')),
      regions(1494, L('Ulgurji savdo hajmi', 'Объём оптовой торговли', 'Wholesale trade volume')),
      regions(2826, L('Umumiy ovqatlanish', 'Общественное питание', 'Catering')),
      regions(2830, L('Avtomobil va ehtiyot qismlar savdosi', 'Торговля автомобилями и запчастями', 'Car and spare part sales')),
      lines(L('Umumiy ovqatlanishning o‘sishi', 'Рост общественного питания', 'Catering growth'), [it(2828, JAMI)], { tr: 'index', sub: PREV, view: 'bar' }),
      lines(L('Ulgurji savdo, oylik', 'Оптовая торговля по месяцам', 'Wholesale by month'), [it(964, JAMI)], { tr: 'flow', view: 'area', sub: MONTHLY }),
    ],
  },
  {
    slug: 'sanoat', topic: 'industry-2', name: L('Sanoat', 'Промышленность', 'Industry'),
    kpis: [
      { id: 590, row: 'B, C, D, E', name: L('Sanoat mahsuloti', 'Промышленная продукция', 'Industrial output'), ytd: true, good: 1 },
      { id: 562, row: 'B, C, D, E', name: L('Real o‘sish', 'Реальный рост', 'Real growth'), tr: 'index', ytd: true, good: 1 },
      { id: 1178, name: L('Aholi jon boshiga sanoat mahsuloti', 'Промышленная продукция на душу населения', 'Industrial output per capita'), good: 1 },
      { id: 440, name: L('Elektr energiyasi ishlab chiqarish', 'Производство электроэнергии', 'Electricity output'), good: 1 },
      { id: 446, name: L('Quyosh elektr energiyasi', 'Солнечная электроэнергия', 'Solar electricity'), good: 1 },
      { id: 2680, name: L('Tabiiy gaz qazib olish', 'Добыча природного газа', 'Natural gas production'), good: 0 },
      { id: 474, name: L('Neft qazib chiqarish', 'Добыча нефти', 'Oil production'), good: 0 },
      { id: 2687, name: L('Aholi jon boshiga elektr iste’moli', 'Потребление электричества на душу', 'Electricity use per capita'), good: 0 },
    ],
    widgets: [
      regions(1178, L('Aholi jon boshiga sanoat mahsuloti', 'Промышленная продукция на душу населения', 'Industrial output per capita')),
      split(604, L('Sanoat nimadan iborat', 'Из чего состоит промышленность', 'What industry is made of'), { only: ['24', '10', 'B', '13', '29', 'D', '23', '20', '14', '19', '31', '11', '27', '22', '25', '32', '16', '28', '17', '33', 'E', '26', '21', '12', '15', '18', '30'], view: 'tree', wide: true }),
      lines(L('Oyma-oy sanoat mahsuloti', 'Промышленная продукция по месяцам', 'Industrial output by month'), [it(590, JAMI, 'B, C, D, E')], { tr: 'flow', view: 'bar', sub: MONTHLY }),
      lines(L('Sanoatning real o‘sishi', 'Реальный рост промышленности', 'Real industrial growth'), [it(569, JAMI)], { tr: 'index', sub: PREV, view: 'bar' }),
      rows(571, L('Tarmoqlarning o‘sishi', 'Рост отраслей', 'Growth by sector'), { tr: 'index', sub: PREV, view: 'heat', wide: true }),
      regions(552, L('Sanoat mahsuloti hajmi', 'Объём промышленной продукции', 'Industrial output')),
      lines(L('Qayta tiklanuvchi energiya', 'Возобновляемая энергия', 'Renewable energy'), [it(446, L('Quyosh', 'Солнце', 'Solar')), it(458, L('Shamol', 'Ветер', 'Wind'))], { view: 'area' }),
      parts(L('Elektr energiyasi kimga ketadi', 'Кто потребляет электричество', 'Who uses electricity'), [
        it(3169, L('Sanoat', 'Промышленность', 'Industry')), it(2686, L('Uy-joylar', 'Жильё', 'Households')), it(3171, L('Qishloq xo‘jaligi', 'Сельское хозяйство', 'Agriculture')), it(3172, L('Transport', 'Транспорт', 'Transport')), it(3170, L('Qurilish', 'Строительство', 'Construction')),
      ], { view: 'stack' }),
      lines(L('Tabiiy gaz: qazib olish va iste’mol', 'Природный газ: добыча и потребление', 'Natural gas: production and use'), [it(2680, L('Qazib olish', 'Добыча', 'Production')), it(2681, L('Iste’mol', 'Потребление', 'Consumption'))]),
      lines(L('Neft mahsulotlari', 'Нефтепродукты', 'Oil products'), [it(516, L('Benzin', 'Бензин', 'Petrol')), it(2676, L('Dizel', 'Дизель', 'Diesel')), it(2677, L('Aviakerosin', 'Авиакеросин', 'Jet fuel')), it(2679, L('Mazut', 'Мазут', 'Fuel oil'))]),
      lines(L('Neft va gaz kondensati', 'Нефть и газовый конденсат', 'Oil and gas condensate'), [it(474, L('Neft', 'Нефть', 'Oil')), it(510, L('Gaz kondensati', 'Газовый конденсат', 'Gas condensate'))], { view: 'area' }),
      lines(L('Elektr stansiyalar quvvati', 'Мощность электростанций', 'Power plant capacity'), [it(588, JAMI), it(376, L('Issiqlik', 'Тепловые', 'Thermal')), it(380, L('Gidro', 'Гидро', 'Hydro'))]),
      regions(2687, L('Aholi jon boshiga elektr iste’moli', 'Потребление электричества на душу', 'Electricity use per capita')),
      regions(440, L('Elektr energiyasi ishlab chiqarish', 'Производство электроэнергии', 'Electricity output')),
    ],
  },
  {
    slug: 'qishloq-xojaligi', topic: 'agriculture-2', name: L('Qishloq xo‘jaligi', 'Сельское хозяйство', 'Agriculture'),
    kpis: [
      { id: 2945, name: L('Qishloq xo‘jaligi mahsuloti', 'Продукция сельского хозяйства', 'Agricultural output'), ytd: true, good: 1 },
      { id: 2946, name: L('Real o‘sish', 'Реальный рост', 'Real growth'), tr: 'index', ytd: true, good: 1 },
      { id: 1458, name: L('Bug‘doy', 'Пшеница', 'Wheat'), good: 1 },
      { id: 324, name: L('Sabzavotlar', 'Овощи', 'Vegetables'), good: 1 },
      { id: 341, name: L('Mevalar', 'Фрукты', 'Fruit'), good: 1 },
      { id: 413, name: L('Go‘sht (tirik vaznda)', 'Мясо (в живом весе)', 'Meat (live weight)'), good: 1 },
      { id: 490, name: L('Sut', 'Молоко', 'Milk'), good: 1 },
      { id: 494, name: L('Tuxum', 'Яйца', 'Eggs'), good: 1 },
    ],
    widgets: [
      {
        kind: 'pick', wide: true, title: L('Hosil hududlar bo‘yicha', 'Урожай по регионам', 'Harvest by region'), label: L('Ekin', 'Культура', 'Crop'),
        options: [
          [1458, 'Bug‘doy', 'Пшеница', 'Wheat'], [294, 'Sholi', 'Рис', 'Rice'], [284, 'Makkajo‘xori', 'Кукуруза', 'Maize'], [310, 'Dukkaklilar', 'Зернобобовые', 'Pulses'], [323, 'Kartoshka', 'Картофель', 'Potatoes'], [324, 'Sabzavotlar', 'Овощи', 'Vegetables'],
          [326, 'Pomidor', 'Помидоры', 'Tomatoes'], [328, 'Bodring', 'Огурцы', 'Cucumbers'], [330, 'Sabzi', 'Морковь', 'Carrots'], [332, 'Piyoz', 'Лук', 'Onions'], [335, 'Sarimsoq', 'Чеснок', 'Garlic'], [337, 'Karam', 'Капуста', 'Cabbage'], [339, 'Poliz ekinlari', 'Бахчевые', 'Melons'],
          [344, 'Olma', 'Яблоки', 'Apples'], [346, 'Nok', 'Груши', 'Pears'], [354, 'Olcha', 'Вишня', 'Sour cherries'], [359, 'Gilos', 'Черешня', 'Sweet cherries'], [369, 'O‘rik', 'Абрикосы', 'Apricots'], [370, 'Shaftoli', 'Персики', 'Peaches'], [2958, 'Olxo‘ri', 'Слива', 'Plums'],
          [412, 'Uzum', 'Виноград', 'Grapes'], [398, 'Anor', 'Гранаты', 'Pomegranates'], [394, 'Xurmo', 'Хурма', 'Persimmons'], [401, 'Qulupnay', 'Клубника', 'Strawberries'], [409, 'Limon', 'Лимоны', 'Lemons'], [377, 'Yong‘oq', 'Грецкий орех', 'Walnuts'], [382, 'Bodom', 'Миндаль', 'Almonds'], [383, 'Pista', 'Фисташки', 'Pistachios'],
          [1473, 'Kungaboqar', 'Подсолнечник', 'Sunflower'], [1478, 'Kunjut', 'Кунжут', 'Sesame'],
        ].map(([id, uz, ru, en]) => ({ id: id as number, name: L(uz as string, ru as string, en as string) })),
      },
      parts(L('Yetishtirilgan hosil', 'Собранный урожай', 'Crops harvested'), [
        it(324, L('Sabzavotlar', 'Овощи', 'Vegetables')), it(275, L('Don', 'Зерно', 'Grain')), it(323, L('Kartoshka', 'Картофель', 'Potatoes')), it(341, L('Mevalar', 'Фрукты', 'Fruit')), it(339, L('Poliz ekinlari', 'Бахчевые', 'Melons')), it(412, L('Uzum', 'Виноград', 'Grapes')),
      ], { view: 'tree' }),
      parts(L('Dehqonchilik va chorvachilik', 'Растениеводство и животноводство', 'Crops and livestock'), [it(1451, L('Dehqonchilik', 'Растениеводство', 'Crops')), it(1453, L('Chorvachilik', 'Животноводство', 'Livestock'))], { view: 'stack' }),
      parts(L('Kim yetishtiradi', 'Кто выращивает', 'Who produces'), [
        it(1482, L('Dehqon va tomorqa xo‘jaliklari', 'Дехканские и личные хозяйства', 'Household plots')), it(1479, L('Fermer xo‘jaliklari', 'Фермерские хозяйства', 'Private farms')), it(1484, L('Tashkilotlar', 'Организации', 'Companies')),
      ], { view: 'stack' }),
      lines(L('Real o‘sish', 'Реальный рост', 'Real growth'), [it(1455, L('Dehqonchilik', 'Растениеводство', 'Crops')), it(1456, L('Chorvachilik', 'Животноводство', 'Livestock'))], { tr: 'index', sub: PREV, view: 'line' }),
      {
        kind: 'pick', wide: true, title: L('Chorvachilik mahsulotlari hududlar bo‘yicha', 'Продукция животноводства по регионам', 'Livestock products by region'), label: L('Mahsulot', 'Продукт', 'Product'),
        options: [
          { id: 413, name: L('Go‘sht (tirik vaznda)', 'Мясо (в живом весе)', 'Meat (live weight)') }, { id: 415, name: L('Mol go‘shti', 'Говядина', 'Beef') }, { id: 470, name: L('Qo‘y va echki go‘shti', 'Баранина и козлятина', 'Lamb and goat') }, { id: 482, name: L('Parranda go‘shti', 'Мясо птицы', 'Poultry') },
          { id: 490, name: L('Sut', 'Молоко', 'Milk') }, { id: 494, name: L('Tuxum', 'Яйца', 'Eggs') }, { id: 512, name: L('Baliq', 'Рыба', 'Fish') }, { id: 499, name: L('Asal', 'Мёд', 'Honey') }, { id: 501, name: L('Jun', 'Шерсть', 'Wool') }, { id: 505, name: L('Qorako‘l teri', 'Каракуль', 'Karakul pelts') }, { id: 509, name: L('Pilla', 'Коконы', 'Silk cocoons') },
        ],
      },
      parts(L('Go‘sht turlari', 'Виды мяса', 'Types of meat'), [it(415, L('Mol', 'Говядина', 'Beef')), it(470, L('Qo‘y va echki', 'Баранина', 'Lamb and goat')), it(482, L('Parranda', 'Птица', 'Poultry')), it(486, L('Boshqa', 'Прочее', 'Other')), it(477, L('Cho‘chqa', 'Свинина', 'Pork'))], { view: 'stack' }),
      lines(L('Qishloq xo‘jaligi, chorakma-chorak', 'Сельское хозяйство по кварталам', 'Agriculture by quarter'), [it(2945, JAMI)], { tr: 'flow', view: 'bar', sub: L('Har chorak alohida', 'По отдельным кварталам', 'Each quarter separately') }),
      regions(1439, L('Aholi jon boshiga qishloq xo‘jaligi mahsuloti', 'Продукция сельского хозяйства на душу', 'Agricultural output per capita'), { per: { id: 246, scale: 1e-6, unit: L('mln so‘m', 'млн сум', 'mln soums') } }),
      regions(1454, L('Real o‘sish hududlarda', 'Реальный рост по регионам', 'Real growth by region'), { tr: 'index', sub: PREV, view: 'heat' }),
      lines(L('Baliqchilik', 'Рыболовство', 'Fishery'), [it(512, JAMI)], { view: 'area' }),
      lines(L('Asal', 'Мёд', 'Honey'), [it(499, JAMI)], { view: 'area' }),
    ],
  },
  {
    slug: 'ekologiya', topic: 'ecology-2', name: L('Ekologiya', 'Экология', 'Ecology'),
    kpis: [
      { id: 1569, name: L('Havoga chiqarilgan ifloslantiruvchi moddalar', 'Выбросы загрязняющих веществ', 'Air pollutant emissions'), good: -1 },
      { id: 1570, name: L('Muhofaza qilinadigan hududlar', 'Охраняемые территории', 'Protected areas'), good: 1 },
      { id: 446, name: L('Quyosh elektr energiyasi', 'Солнечная электроэнергия', 'Solar electricity'), good: 1 },
      { id: 458, name: L('Shamol elektr energiyasi', 'Ветровая электроэнергия', 'Wind electricity'), good: 1 },
    ],
    widgets: [
      regions(1569, L('Kishi boshiga havoga chiqarilgan moddalar', 'Выбросы в атмосферу на человека', 'Air emissions per person'), { per: { id: 246, scale: 1000, unit: L('kg', 'кг', 'kg') } }),
      lines(L('Havoga chiqarilgan ifloslantiruvchi moddalar', 'Выбросы загрязняющих веществ', 'Air pollutant emissions'), [it(1569, JAMI)], { view: 'area' }),
      lines(L('Muhofaza qilinadigan tabiiy hududlar', 'Охраняемые природные территории', 'Protected natural areas'), [it(1570, JAMI)], { view: 'area' }),
      regions(1570, L('Muhofaza qilinadigan yer ulushi', 'Доля охраняемых земель', 'Share of land protected'), { per: { id: 2834, scale: 1, unit: L('', '', ''), pct: true } }),
      regions(1569, L('Ifloslantiruvchi moddalar hududlarda', 'Выбросы по регионам', 'Emissions by region'), { view: 'heat' }),
      lines(L('Qayta tiklanuvchi energiya', 'Возобновляемая энергия', 'Renewable energy'), [it(446, L('Quyosh', 'Солнце', 'Solar')), it(458, L('Shamol', 'Ветер', 'Wind'))], { view: 'bar' }),
      lines(L('Ko‘mir va tabiiy gaz iste’moli o‘zgarishi', 'Изменение потребления угля и газа', 'Change in coal and gas use'), [it(2682, L('Ko‘mir', 'Уголь', 'Coal')), it(2681, L('Tabiiy gaz', 'Природный газ', 'Natural gas'))], { tr: 'change', sub: PREV }),
    ],
  },
  {
    slug: 'xizmatlar', topic: 'services-2', name: L('Xizmatlar', 'Услуги', 'Services'),
    kpis: [
      { id: 3215, name: L('Bozor xizmatlari', 'Рыночные услуги', 'Market services'), ytd: true, good: 1 },
      { id: 3216, name: L('Real o‘sish', 'Реальный рост', 'Real growth'), tr: 'index', ytd: true, good: 1 },
      { id: 3247, name: L('Aholi jon boshiga xizmatlar', 'Услуги на душу населения', 'Services per capita'), ytd: true, good: 1 },
      { id: 618, name: L('Tashilgan yo‘lovchilar', 'Перевезено пассажиров', 'Passengers carried'), good: 1 },
      { id: 517, name: L('Tashilgan yuklar', 'Перевезено грузов', 'Freight carried'), good: 1 },
      { id: 622, name: L('Metro yo‘lovchilari', 'Пассажиры метро', 'Metro passengers'), good: 1 },
      { id: 1271, name: L('100 kishiga mobil abonentlar', 'Мобильных абонентов на 100 чел.', 'Mobile subscribers per 100 people'), good: 1 },
      { id: 1269, name: L('100 kishiga internet abonentlari', 'Интернет-абонентов на 100 чел.', 'Internet subscribers per 100 people'), good: 1 },
    ],
    widgets: [
      regions(1239, L('Aholi jon boshiga xizmatlar', 'Услуги на душу населения', 'Services per capita')),
      split(2522, L('Xizmatlar tarkibi', 'Структура услуг', 'Structure of services'), { view: 'tree' }),
      rows(1206, L('Qaysi xizmat tez o‘smoqda', 'Какие услуги растут быстрее', 'Which services grow fastest'), { tr: 'index', view: 'race', sub: PREV }),
      parts(L('Yo‘lovchilar qanday transportda yuradi', 'На чём ездят пассажиры', 'How passengers travel'), [
        it(599, L('Avtomobil', 'Автомобильный', 'Road')), it(622, L('Metro', 'Метро', 'Metro')), it(634, L('Temir yo‘l', 'Железная дорога', 'Rail')), it(614, L('Havo', 'Воздушный', 'Air')),
      ], { view: 'race' }),
      parts(L('Yuklar qanday transportda tashiladi', 'Чем перевозят грузы', 'How freight moves'), [
        it(479, L('Avtomobil', 'Автомобильный', 'Road')), it(525, L('Temir yo‘l', 'Железная дорога', 'Rail')), it(644, L('Quvur', 'Трубопроводный', 'Pipeline')), it(498, L('Havo', 'Воздушный', 'Air')),
      ], { view: 'stack' }),
      {
        kind: 'pick', wide: true, title: L('Xizmat turlari hududlarda', 'Виды услуг по регионам', 'Services by type and region'), label: L('Xizmat', 'Услуга', 'Service'),
        options: [
          { id: 1210, name: L('Barcha bozor xizmatlari', 'Все рыночные услуги', 'All market services') }, { id: 1222, name: L('Savdo', 'Торговля', 'Trade') }, { id: 1213, name: L('Transport', 'Транспорт', 'Transport') }, { id: 1212, name: L('Moliya', 'Финансы', 'Finance') },
          { id: 1223, name: L('Yashash va ovqatlanish', 'Проживание и питание', 'Accommodation and food') }, { id: 1208, name: L('Axborot va aloqa', 'Информация и связь', 'Information and communication') }, { id: 1221, name: L('Ko‘chmas mulk', 'Недвижимость', 'Real estate') }, { id: 1220, name: L('Ta’lim', 'Образование', 'Education') },
          { id: 1219, name: L('Sog‘liqni saqlash', 'Здравоохранение', 'Health care') }, { id: 1215, name: L('Ijara', 'Аренда', 'Rental') }, { id: 1218, name: L('Shaxsiy xizmatlar', 'Персональные услуги', 'Personal services') }, { id: 1216, name: L('Ta’mirlash', 'Ремонт', 'Repair') }, { id: 1217, name: L('Me’morchilik va muhandislik', 'Архитектура и инженерия', 'Architecture and engineering') },
        ],
      },
      lines(L('Metro yo‘lovchilari', 'Пассажиры метро', 'Metro passengers'), [it(622, JAMI)], { view: 'area' }),
      lines(L('Havo yo‘lovchilari', 'Авиапассажиры', 'Air passengers'), [it(614, JAMI)], { view: 'area' }),
      parts(L('Yuk aylanmasi', 'Грузооборот', 'Freight turnover'), [it(536, L('Temir yo‘l', 'Железная дорога', 'Rail')), it(648, L('Quvur', 'Трубопроводный', 'Pipeline')), it(472, L('Avtomobil', 'Автомобильный', 'Road')), it(487, L('Havo', 'Воздушный', 'Air'))], { view: 'stack' }),
      lines(L('Yo‘llar uzunligi', 'Протяжённость дорог', 'Length of roads and railways'), [it(668, L('Avtomobil yo‘llari', 'Автодороги', 'Paved roads')), it(683, L('Temir yo‘llar', 'Железные дороги', 'Railways'))]),
      lines(L('Oyma-oy bozor xizmatlari', 'Рыночные услуги по месяцам', 'Market services by month'), [it(3215, JAMI)], { tr: 'flow', view: 'bar', sub: MONTHLY }),
      regions(599, L('Avtomobilda tashilgan yo‘lovchilar', 'Пассажиры автотранспорта', 'Road passengers'), { per: { id: 246, scale: 1, unit: L('kishi boshiga safar', 'поездок на человека', 'trips per person') } }),
      lines(L('Pochta: xatlar va posilkalar', 'Почта: письма и посылки', 'Post: letters and parcels'), [it(379, L('Xatlar', 'Письма', 'Letters')), it(373, L('Jo‘natmalar', 'Посылки', 'Parcels'))]),
    ],
  },
  {
    slug: 'demografiya', topic: 'demography-2', name: L('Demografiya', 'Демография', 'Demography'),
    kpis: [
      { id: 246, name: L('Doimiy aholi', 'Постоянное население', 'Resident population'), good: 0 },
      { id: 223, name: L('Tug‘ilganlar', 'Родившиеся', 'Births'), good: 0 },
      { id: 226, name: L('Vafot etganlar', 'Умершие', 'Deaths'), good: -1 },
      { id: 295, name: L('Kutilayotgan umr', 'Ожидаемая продолжительность жизни', 'Life expectancy'), good: 1 },
      { id: 665, name: L('Bir ayolga bolalar', 'Детей на одну женщину', 'Children per woman'), good: 0 },
      { id: 243, name: L('Nikohlar', 'Браки', 'Marriages'), good: 0 },
      { id: 230, name: L('Ajralishlar', 'Разводы', 'Divorces'), good: -1 },
      { id: 236, name: L('Aholi zichligi', 'Плотность населения', 'Population density'), good: 0 },
    ],
    widgets: [
      { kind: 'pyramid', title: L('Aholi piramidasi', 'Возрастная пирамида', 'Population pyramid'), wide: true, sub: L('Ustundagi sonlar: ming kishi. Ustun kengligi: bitta yoshga to‘g‘ri keladigan odamlar', 'Числа в столбцах: тыс. человек. Ширина столбца: людей на один год возраста', 'Numbers in bars: thousand people. Bar width: people per single year of age') },
      regions(246, L('Doimiy aholi soni', 'Постоянное население', 'Resident population')),
      lines(L('Tug‘ilish va o‘lim', 'Рождаемость и смертность', 'Births and deaths'), [it(223, L('Tug‘ilganlar', 'Родившиеся', 'Births')), it(226, L('Vafot etganlar', 'Умершие', 'Deaths'))], { view: 'area' }),
      parts(L('Shahar va qishloq aholisi', 'Городское и сельское население', 'Urban and rural population'), [it(248, URBAN), it(247, RURAL)], { view: 'stack' }),
      lines(L('Kutilayotgan umr davomiyligi', 'Ожидаемая продолжительность жизни', 'Life expectancy'), [it(2839, WOMEN), it(2840, MEN)]),
      lines(L('Nikoh va ajralish', 'Браки и разводы', 'Marriages and divorces'), [it(243, L('Nikohlar', 'Браки', 'Marriages')), it(230, L('Ajralishlar', 'Разводы', 'Divorces'))]),
      regions(665, L('Bir ayolga to‘g‘ri keladigan bolalar', 'Детей на одну женщину', 'Children per woman')),
      regions(236, L('Aholi zichligi', 'Плотность населения', 'Population density')),
      lines(L('Bolalar o‘limi', 'Детская смертность', 'Child mortality'), [it(535, L('5 yoshgacha', 'До 5 лет', 'Under five')), it(586, L('1 yoshgacha', 'До 1 года', 'Under one'))], { sub: L('1000 tirik tug‘ilganga', 'На 1000 родившихся живыми', 'Per 1,000 live births') }),
      lines(L('Ichki va tashqi ko‘chish', 'Миграция', 'Migration'), [it(238, L('Ko‘chib kelganlar', 'Прибывшие', 'Arrivals')), it(239, L('Ko‘chib ketganlar', 'Выбывшие', 'Departures'))], { view: 'bar' }),
      regions(295, L('Kutilayotgan umr hududlarda', 'Ожидаемая продолжительность жизни по регионам', 'Life expectancy by region')),
      regions(241, L('Tug‘ilish koeffitsiyenti', 'Коэффициент рождаемости', 'Birth rate'), { view: 'heat' }),
      lines(L('Mehnatga layoqatli yoshdagilar ulushi', 'Доля населения трудоспособного возраста', 'Share of working-age population'), [it(3130, JAMI)], { view: 'area' }),
      lines(L('Onalar o‘limi', 'Материнская смертность', 'Maternal mortality'), [it(662, JAMI)], { view: 'bar' }),
    ],
  },
  {
    slug: 'mehnat-bozori', topic: 'labor-market-2', name: L('Mehnat bozori', 'Рынок труда', 'Labour market'),
    kpis: [
      { id: 522, name: L('O‘rtacha oylik ish haqi', 'Среднемесячная зарплата', 'Average monthly wage'), ytd: true, good: 1 },
      { id: 1875, name: L('Ishsizlik darajasi', 'Уровень безработицы', 'Unemployment rate'), good: -1 },
      { id: 1311, name: L('Bandlik darajasi', 'Уровень занятости', 'Employment rate'), good: 1 },
      { id: 567, name: L('Bandlar', 'Занятые', 'Employed'), good: 1 },
      { id: 1313, name: L('Ishsizlar', 'Безработные', 'Unemployed'), good: -1 },
      { id: 532, name: L('Iqtisodiy faollik', 'Экономическая активность', 'Economic activity rate'), good: 1 },
    ],
    widgets: [
      regions(500, L('O‘rtacha oylik ish haqi', 'Среднемесячная зарплата', 'Average monthly wage')),
      rows(506, L('Qaysi sohada ko‘proq to‘lanadi', 'Где платят больше', 'Which sectors pay most'), { view: 'race', sub: YTD }),
      split(1315, L('Odamlar qayerda ishlaydi', 'Где работают люди', 'Where people work'), { view: 'tree' }),
      regions(1875, L('Ishsizlik darajasi', 'Уровень безработицы', 'Unemployment rate')),
      lines(L('Ishsizlik: ayollar va erkaklar', 'Безработица: женщины и мужчины', 'Unemployment: women and men'), [it(2817, WOMEN), it(2818, MEN)]),
      parts(L('Mehnat resurslari', 'Трудовые ресурсы', 'Labour resources'), [it(567, L('Bandlar', 'Занятые', 'Employed')), it(1313, L('Ishsizlar', 'Безработные', 'Unemployed')), it(566, L('Iqtisodiy nofaol', 'Экономически неактивные', 'Economically inactive'))], { view: 'stack' }),
      parts(L('Davlat va nodavlat sektor', 'Государственный и частный сектор', 'State and non-state sector'), [it(1873, L('Nodavlat', 'Негосударственный', 'Non-state')), it(1872, L('Davlat', 'Государственный', 'State'))], { view: 'stack' }),
      lines(L('Ish haqining o‘sishi', 'Рост зарплаты', 'Wage growth'), [it(500, JAMI)], { tr: 'change', view: 'bar', sub: L('Nominal, o‘tgan yilga nisbatan, %', 'Номинальный, к предыдущему году, %', 'Nominal, vs the previous year, %') }),
      lines(L('Faollik va bandlik', 'Активность и занятость', 'Activity and employment'), [it(532, L('Iqtisodiy faollik', 'Экономическая активность', 'Economic activity')), it(1311, L('Bandlik', 'Занятость', 'Employment'))]),
      regions(1311, L('Bandlik darajasi', 'Уровень занятости', 'Employment rate'), { view: 'heat' }),
      lines(L('Ish haqi, chorakma-chorak', 'Зарплата по кварталам', 'Wages by quarter'), [it(522, JAMI)], { view: 'area', sub: YTD }),
    ],
  },
  {
    slug: 'turmush-darajasi', topic: 'living-standards-2', name: L('Aholi turmush darajasi', 'Уровень жизни населения', 'Living standards'),
    kpis: [
      { id: 329, name: L('Aholi jon boshiga daromad', 'Доход на душу населения', 'Income per capita'), good: 1 },
      { id: 434, name: L('Real daromad o‘sishi', 'Рост реальных доходов', 'Real income growth'), tr: 'index', good: 1 },
      { id: 3495, name: L('Kambag‘allik darajasi', 'Уровень бедности', 'Poverty rate'), good: -1 },
      { id: 624, name: L('Jini koeffitsiyenti', 'Коэффициент Джини', 'Gini coefficient'), good: -1 },
      { id: 1325, name: L('Uy xo‘jaligining o‘rtacha kattaligi', 'Средний размер домохозяйства', 'Average household size'), good: 0 },
      { id: 619, name: L('Xavfsiz ichimlik suvi', 'Безопасная питьевая вода', 'Safe drinking water'), good: 1 },
    ],
    widgets: [
      regions(329, L('Aholi jon boshiga daromad', 'Доход на душу населения', 'Income per capita')),
      regions(3495, L('Kambag‘allik darajasi', 'Уровень бедности', 'Poverty rate')),
      lines(L('Real daromadlar o‘sishi', 'Рост реальных доходов', 'Real income growth'), [it(434, JAMI)], { tr: 'index', sub: PREV, view: 'bar' }),
      parts(L('Daromad qayerdan keladi', 'Откуда берётся доход', 'Where income comes from'), [it(360, L('Mehnat va ishlab chiqarish', 'Труд и производство', 'Work and production')), it(372, L('Transfertlar', 'Трансферты', 'Transfers')), it(365, L('Mol-mulk', 'Собственность', 'Property'))], { view: 'stack' }),
      parts(L('Daromad qanday taqsimlanadi', 'Как распределяется доход', 'How income is distributed'), [
        it(3097, L('Eng boy 20 %', 'Самые богатые 20 %', 'Richest 20%')), it(3096, L('IV guruh', 'IV группа', 'Group IV')), it(3095, L('III guruh', 'III группа', 'Group III')), it(3094, L('II guruh', 'II группа', 'Group II')), it(3093, L('Eng kam 20 %', 'Беднейшие 20 %', 'Poorest 20%')),
      ], { view: 'stack', sub: L('Har 20 % aholining umumiy daromaddagi ulushi', 'Доля каждых 20 % населения в общем доходе', 'Share of total income by fifth of the population') }),
      lines(L('Daromadlar tengsizligi (Jini)', 'Неравенство доходов (Джини)', 'Income inequality (Gini)'), [it(624, JAMI)], { view: 'area' }),
      {
        kind: 'rows', title: L('100 ta oilada nimalar bor', 'Что есть у 100 семей', 'What 100 households own'), view: 'race',
        items: [
          it(568, L('Mobil telefon', 'Мобильный телефон', 'Mobile phone')), it(543, L('Televizor', 'Телевизор', 'Television')), it(545, L('Sovutgich', 'Холодильник', 'Refrigerator')), it(565, L('Kir yuvish mashinasi', 'Стиральная машина', 'Washing machine')),
          it(549, L('Konditsioner', 'Кондиционер', 'Air conditioner')), it(558, L('Changyutgich', 'Пылесос', 'Vacuum cleaner')), it(559, L('Kompyuter', 'Компьютер', 'Computer')), it(579, L('Yengil avtomobil', 'Легковой автомобиль', 'Car')),
        ],
      },
      parts(L('Oilalar necha kishidan iborat', 'Сколько человек в семье', 'How many people per household'), [
        it(467, L('5 va undan ko‘p', '5 и более', '5 or more')), it(463, L('4 kishi', '4 человека', '4 people')), it(460, L('3 kishi', '3 человека', '3 people')), it(457, L('2 kishi', '2 человека', '2 people')), it(449, L('1 kishi', '1 человек', '1 person')),
      ], { view: 'stack' }),
      lines(L('Xavfsiz ichimlik suvi', 'Безопасная питьевая вода', 'Safe drinking water'), [it(606, URBAN), it(612, RURAL)], { sub: L('Aholi ulushi, %', 'Доля населения, %', 'Share of population, %') }),
      regions(1325, L('Uy xo‘jaligining o‘rtacha kattaligi', 'Средний размер домохозяйства', 'Average household size')),
      regions(434, L('Real daromadlar o‘sishi hududlarda', 'Рост реальных доходов по регионам', 'Real income growth by region'), { tr: 'index', view: 'heat', sub: PREV }),
    ],
  },
  {
    slug: 'ijtimoiy-soha', topic: 'social-protection-2', name: L('Ijtimoiy soha', 'Социальная сфера', 'Social sphere'),
    kpis: [
      { id: 1440, name: L('Maktab o‘quvchilari', 'Школьники', 'School pupils'), good: 0 },
      { id: 1357, name: L('Oliy ta’lim talabalari', 'Студенты вузов', 'University students'), good: 1 },
      { id: 767, name: L('3–6 yoshlilarning bog‘chaga qamrovi', 'Охват детей 3–6 лет садами', 'Preschool enrolment, ages 3–6'), good: 1 },
      { id: 3193, name: L('10 000 aholiga shifokorlar', 'Врачей на 10 000 человек', 'Doctors per 10,000 people'), good: 1 },
      { id: 3194, name: L('10 000 aholiga shifoxona o‘rni', 'Больничных коек на 10 000 человек', 'Hospital beds per 10,000 people'), good: 1 },
      { id: 1386, name: L('O‘rtacha oylik pensiya', 'Средняя месячная пенсия', 'Average monthly pension'), good: 1 },
      { id: 1038, name: L('Kelgan sayyohlar', 'Прибывшие туристы', 'Foreign tourists'), good: 1 },
      { id: 3212, name: L('Muzeylarga tashriflar', 'Посещения музеев', 'Museum visits'), good: 1 },
    ],
    widgets: [
      regions(767, L('3–6 yoshlilarning bog‘chaga qamrovi', 'Охват детей 3–6 лет детскими садами', 'Preschool enrolment, ages 3–6')),
      lines(L('Talabalar: ayollar va erkaklar', 'Студенты: женщины и мужчины', 'Students: women and men'), [it(699, WOMEN), it(698, MEN)], { view: 'area' }),
      parts(L('Talabalar qanday shaklda o‘qiydi', 'Форма обучения студентов', 'How students study'), [it(3468, L('Kunduzgi', 'Очная', 'Full-time')), it(3470, L('Sirtqi', 'Заочная', 'Correspondence')), it(3469, L('Kechki', 'Вечерняя', 'Evening'))], { view: 'stack' }),
      world(1031, L('Sayyohlar qayerdan keladi', 'Откуда приезжают туристы', 'Where tourists come from')),
      parts(L('Chet elliklar nima uchun keladi', 'Зачем приезжают иностранцы', 'Why foreigners visit'), [
        it(1024, L('Qarindoshlarni ko‘rish', 'Навестить родных', 'Visiting relatives')), it(1012, L('Dam olish', 'Отдых', 'Leisure')), it(1066, L('Xizmat safari', 'Служебные поездки', 'Business trips')), it(1053, L('Tijorat', 'Коммерция', 'Commerce')), it(1018, L('Davolanish', 'Лечение', 'Medical treatment')), it(1044, L('O‘qish', 'Учёба', 'Study')),
      ], { view: 'tree' }),
      lines(L('Umumta’lim maktablari o‘quvchilari', 'Ученики школ', 'School pupils'), [it(1440, JAMI)], { view: 'area' }),
      regions(3193, L('10 000 aholiga shifokorlar', 'Врачей на 10 000 человек', 'Doctors per 10,000 people')),
      {
        kind: 'pick', wide: true, title: L('Kasalliklar bilan kasallanish', 'Заболеваемость', 'Disease incidence'), label: L('Kasallik', 'Болезнь', 'Disease'),
        options: [
          { id: 1878, name: L('Virusli gepatit', 'Вирусный гепатит', 'Viral hepatitis') }, { id: 758, name: L('O‘tkir ichak infeksiyalari', 'Острые кишечные инфекции', 'Acute intestinal infections') }, { id: 1370, name: L('Brutsellyoz', 'Бруцеллёз', 'Brucellosis') }, { id: 1948, name: L('Qizamiq', 'Корь', 'Measles') },
          { id: 1398, name: L('Ko‘kyo‘tal', 'Коклюш', 'Whooping cough') }, { id: 1950, name: L('Salmonellyoz', 'Сальмонеллёз', 'Salmonellosis') }, { id: 1951, name: L('Skarlatina', 'Скарлатина', 'Scarlet fever') }, { id: 1949, name: L('Meningokokk infeksiyasi', 'Менингококковая инфекция', 'Meningococcal infection') }, { id: 1369, name: L('Dizenteriya', 'Дизентерия', 'Dysentery') },
        ],
      },
      regions(1386, L('O‘rtacha oylik pensiya', 'Средняя месячная пенсия', 'Average monthly pension')),
      lines(L('Muzey va teatrlarga tashriflar', 'Посещения музеев и театров', 'Museum and theatre visits'), [it(3212, L('Muzeylar', 'Музеи', 'Museums')), it(825, L('Teatrlar', 'Театры', 'Theatres'))]),
      {
        kind: 'rows', title: L('Shifokorlar mutaxassisligi', 'Специальности врачей', 'Doctors by specialty'), view: 'race',
        items: [
          it(2858, L('Terapevtlar', 'Терапевты', 'Therapists')), it(2870, L('Pediatrlar', 'Педиатры', 'Paediatricians')), it(1435, L('Stomatologlar', 'Стоматологи', 'Dentists')), it(2866, L('Nevropatologlar', 'Невропатологи', 'Neurologists')), it(2872, L('Rentgenologlar', 'Рентгенологи', 'Radiologists')),
          it(2869, L('Otolaringologlar', 'Отоларингологи', 'ENT specialists')), it(2867, L('Oftalmologlar', 'Офтальмологи', 'Ophthalmologists')), it(2868, L('Onkologlar', 'Онкологи', 'Oncologists')), it(2871, L('Psixiatrlar', 'Психиатры', 'Psychiatrists')), it(2862, L('Ftiziatrlar', 'Фтизиатры', 'TB specialists')), it(2865, L('Narkologlar', 'Наркологи', 'Narcologists')),
        ],
      },
      lines(L('Oliy ta’lim tashkilotlari', 'Высшие учебные заведения', 'Higher education institutions'), [it(2732, JAMI), it(3182, L('Nodavlat', 'Негосударственные', 'Private')), it(3467, L('Xorijiy', 'Зарубежные', 'Foreign'))]),
      lines(L('Ilmiy-tadqiqot ishlari hajmi', 'Объём научно-исследовательских работ', 'Research and development output'), [it(1819, JAMI)], { view: 'bar' }),
      lines(L('Chet elga ketgan va kelgan sayyohlar', 'Выездной и въездной туризм', 'Outbound and inbound tourism'), [it(1038, L('Kelganlar', 'Прибывшие', 'Inbound')), it(974, L('Ketganlar', 'Выехавшие', 'Outbound'))], { view: 'bar' }),
      lines(L('Kitoblar nashri', 'Издание книг', 'Book publishing'), [it(852, L('Nashrlar soni', 'Число изданий', 'Titles'))], { view: 'area' }),
      regions(1357, L('Talabalar hududlarda', 'Студенты по регионам', 'Students by region')),
    ],
  },
  {
    slug: 'kichik-biznes', topic: 'small-business-and-entrepreneurship-2', name: L('Kichik biznes va tadbirkorlik', 'Малый бизнес и предпринимательство', 'Small business'),
    kpis: [
      { id: 420, name: L('YaIMdagi ulushi', 'Доля в ВВП', 'Share of GDP'), good: 0 },
      { id: 274, name: L('Bandlikdagi ulushi', 'Доля в занятости', 'Share of employment'), good: 0 },
      { id: 374, name: L('Sanoatdagi ulushi', 'Доля в промышленности', 'Share of industry'), good: 0 },
      { id: 402, name: L('Eksportdagi ulushi', 'Доля в экспорте', 'Share of exports'), good: 0 },
      { id: 425, name: L('Bandlar', 'Занятые', 'People employed'), good: 1 },
      { id: 466, name: L('Ko‘rsatilgan xizmatlar', 'Оказанные услуги', 'Services provided'), ytd: true, good: 1 },
    ],
    widgets: [
      {
        kind: 'rows', title: L('Kichik biznesning iqtisodiyotdagi ulushi', 'Доля малого бизнеса в экономике', 'Small business share of the economy'), view: 'race', wide: true,
        items: [it(274, L('Bandlik', 'Занятость', 'Employment')), it(357, L('Qurilish', 'Строительство', 'Construction')), it(420, L('YaIM', 'ВВП', 'GDP')), it(276, L('Import', 'Импорт', 'Imports')), it(374, L('Sanoat', 'Промышленность', 'Industry')), it(402, L('Eksport', 'Экспорт', 'Exports'))],
      },
      regions(420, L('YaIM (YHM)dagi ulushi', 'Доля в ВВП (ВРП)', 'Share of GDP (GRP)')),
      lines(L('Kichik biznesda bandlar', 'Занятые в малом бизнесе', 'People employed in small business'), [it(425, JAMI)], { view: 'area' }),
      lines(L('Kichik biznes eksporti va importi', 'Экспорт и импорт малого бизнеса', 'Small business exports and imports'), [it(469, L('Eksport', 'Экспорт', 'Exports')), it(430, L('Import', 'Импорт', 'Imports'))], { sub: YTD, view: 'line' }),
      {
        kind: 'pick', wide: true, title: L('Kichik biznes faoliyati hududlarda', 'Деятельность малого бизнеса по регионам', 'Small business activity by region'), label: L('Soha', 'Сфера', 'Area'),
        options: [
          { id: 456, name: L('Sanoat mahsuloti', 'Промышленная продукция', 'Industrial output') }, { id: 454, name: L('Chakana savdo', 'Розничная торговля', 'Retail trade') }, { id: 466, name: L('Xizmatlar', 'Услуги', 'Services') }, { id: 435, name: L('Qurilish ishlari', 'Строительные работы', 'Construction') },
          { id: 461, name: L('Qishloq xo‘jaligi', 'Сельское хозяйство', 'Agriculture') }, { id: 469, name: L('Eksport', 'Экспорт', 'Exports') }, { id: 430, name: L('Import', 'Импорт', 'Imports') }, { id: 491, name: L('Yuk tashish', 'Перевозка грузов', 'Freight') }, { id: 433, name: L('Yo‘lovchi tashish', 'Перевозка пассажиров', 'Passenger transport') },
        ],
      },
      regions(274, L('Bandlikdagi ulushi', 'Доля в занятости', 'Share of employment')),
      regions(402, L('Eksportdagi ulushi', 'Доля в экспорте', 'Share of exports')),
    ],
  },
  {
    slug: 'korxonalar', topic: 'usreo-2', name: L('Korxona va tashkilotlar demografiyasi', 'Демография предприятий и организаций', 'Business demography'),
    kpis: [
      { id: 256, name: L('Faoliyat ko‘rsatayotgan korxonalar', 'Действующие предприятия', 'Active enterprises'), good: 1 },
      { id: 259, name: L('Yangi tashkil etilgan', 'Созданные за год', 'Newly created'), good: 1 },
      { id: 3371, name: L('Tugatilgan', 'Ликвидированные', 'Closed down'), good: -1 },
      { id: 3370, name: L('Faoliyat ko‘rsatmayotgan', 'Недействующие', 'Inactive'), good: -1 },
      { id: 261, name: L('Faol kichik tadbirkorlik subyektlari', 'Действующие малые предприятия', 'Active small businesses'), good: 1 },
      { id: 264, name: L('Yangi kichik tadbirkorlik subyektlari', 'Новые малые предприятия', 'New small businesses'), good: 1 },
    ],
    widgets: [
      regions(256, L('1000 aholiga faol korxonalar', 'Действующих предприятий на 1000 человек', 'Active enterprises per 1,000 people'), { per: { id: 246, scale: 1000, unit: L('ta', 'ед.', '') } }),
      lines(L('Ochilgan va yopilgan korxonalar', 'Открытые и закрытые предприятия', 'Enterprises opened and closed'), [it(259, L('Ochilgan', 'Открытые', 'Opened')), it(3371, L('Yopilgan', 'Закрытые', 'Closed'))], { view: 'bar' }),
      parts(L('Faol va nofaol korxonalar', 'Действующие и недействующие', 'Active and inactive enterprises'), [it(256, L('Faol', 'Действующие', 'Active')), it(3370, L('Nofaol', 'Недействующие', 'Inactive'))], { view: 'stack' }),
      split(697, L('Korxonalar qaysi sohada', 'В каких отраслях предприятия', 'Enterprises by industry'), { view: 'tree' }),
      split(712, L('Yangi korxonalar qaysi sohada ochilmoqda', 'Где открываются новые предприятия', 'Where new enterprises open'), { view: 'race' }),
      split(3375, L('Qaysi sohada ko‘proq yopilmoqda', 'Где закрываются чаще', 'Where enterprises close'), { view: 'race' }),
      rows(697, L('Sohalar bo‘yicha o‘zgarish', 'Изменение по отраслям', 'Change by industry'), { tr: 'change', skip: ['T', 'U'], view: 'heat', sub: PREV }),
      regions(259, L('Yangi tashkil etilgan korxonalar', 'Созданные предприятия', 'Newly created enterprises')),
      regions(3371, L('Tugatilgan korxonalar', 'Ликвидированные предприятия', 'Enterprises closed down')),
      lines(L('Kichik tadbirkorlik subyektlari', 'Малые предприятия', 'Small businesses'), [it(264, L('Ochilgan', 'Открытые', 'Opened')), it(3373, L('Yopilgan', 'Закрытые', 'Closed'))], { view: 'bar' }),
    ],
  },
  {
    slug: 'huquqbuzarlik', topic: 'crime-and-justice-2', name: L('Huquqbuzarlik', 'Правонарушения', 'Crime'),
    kpis: [
      { id: 800, name: L('Ro‘yxatga olingan jinoyatlar', 'Зарегистрированные преступления', 'Recorded crimes'), good: -1 },
      { id: 888, name: L('O‘g‘riliklar', 'Кражи', 'Thefts'), good: -1 },
      { id: 901, name: L('Firibgarliklar', 'Мошенничества', 'Frauds'), good: -1 },
      { id: 896, name: L('Giyohvandlik bilan bog‘liq', 'Связанные с наркотиками', 'Drug-related'), good: -1 },
      { id: 1072, name: L('Jinoyat sodir etganlar', 'Лица, совершившие преступления', 'Offenders'), good: -1 },
      { id: 831, name: L('Ayollar ulushi', 'Доля женщин', 'Share of women'), good: 0 },
    ],
    widgets: [
      regions(800, L('100 000 aholiga jinoyatlar', 'Преступлений на 100 000 человек', 'Crimes per 100,000 people'), { per: { id: 246, scale: 100000, unit: L('ta', 'ед.', '') } }),
      lines(L('Ro‘yxatga olingan jinoyatlar', 'Зарегистрированные преступления', 'Recorded crimes'), [it(800, JAMI)], { view: 'area' }),
      {
        kind: 'rows', title: L('Jinoyat turlari', 'Виды преступлений', 'Types of crime'), view: 'race',
        items: [it(888, L('O‘g‘rilik', 'Кража', 'Theft')), it(901, L('Firibgarlik', 'Мошенничество', 'Fraud')), it(896, L('Giyohvandlik', 'Наркотики', 'Drugs')), it(904, L('Bezorilik', 'Хулиганство', 'Hooliganism')), it(908, L('Og‘ir jarohat yetkazish', 'Тяжкие телесные', 'Serious injury')), it(2752, L('Tovlamachilik', 'Вымогательство', 'Extortion')), it(880, L('Talonchilik va bosqinchilik', 'Грабёж и разбой', 'Robbery')), it(882, L('Qasddan odam o‘ldirish', 'Умышленное убийство', 'Homicide'))],
      },
      lines(L('O‘g‘rilik va firibgarlik', 'Кражи и мошенничества', 'Theft and fraud'), [it(888, L('O‘g‘rilik', 'Кражи', 'Theft')), it(901, L('Firibgarlik', 'Мошенничества', 'Fraud'))]),
      parts(L('Jinoyat sodir etganlar: ayollar va erkaklar', 'Кто совершает преступления', 'Offenders: women and men'), [it(933, MEN), it(889, WOMEN)], { view: 'stack' }),
      parts(L('Jinoyat sodir etganlar yoshi', 'Возраст совершивших преступления', 'Age of offenders'), [it(1068, L('31 va katta', '31 и старше', '31 and over')), it(1050, L('18–30 yosh', '18–30 лет', '18–30')), it(1040, L('15–17 yosh', '15–17 лет', '15–17')), it(960, L('13–14 yosh', '13–14 лет', '13–14'))], { view: 'stack' }),
      {
        kind: 'rows', title: L('Jinoyat turlari bo‘yicha ayollar ulushi', 'Доля женщин по видам преступлений', 'Share of women by type of crime'), view: 'race',
        items: [it(2927, L('Firibgarlik', 'Мошенничество', 'Fraud')), it(2931, L('Iqtisodiy jinoyatlar', 'Экономические', 'Economic crime')), it(2923, L('O‘g‘rilik', 'Кража', 'Theft')), it(2933, L('Tovlamachilik', 'Вымогательство', 'Extortion')), it(2941, L('Qasddan odam o‘ldirish', 'Умышленное убийство', 'Homicide')), it(2929, L('Bezorilik', 'Хулиганство', 'Hooliganism')), it(2935, L('Giyohvandlik', 'Наркотики', 'Drugs')), it(2925, L('Talonchilik', 'Грабёж', 'Robbery')), it(2939, L('Og‘ir jarohat yetkazish', 'Тяжкие телесные', 'Serious injury'))],
      },
      regions(888, L('100 000 aholiga o‘g‘riliklar', 'Краж на 100 000 человек', 'Thefts per 100,000 people'), { per: { id: 246, scale: 100000, unit: L('ta', 'ед.', '') } }),
      regions(800, L('Jinoyatlar soni hududlarda', 'Число преступлений по регионам', 'Crimes by region'), { view: 'heat' }),
      lines(L('Voyaga yetmaganlar jinoyatlari', 'Преступления несовершеннолетних', 'Juvenile offenders'), [it(1040, L('15–17 yosh', '15–17 лет', '15–17')), it(960, L('13–14 yosh', '13–14 лет', '13–14'))], { view: 'bar' }),
    ],
  },
  {
    slug: 'atrof-muhit', topic: 'environment-2', name: L('Atrof-muhit', 'Окружающая среда', 'Living environment'),
    kpis: [
      { id: 1244, name: L('Uy-joy fondi', 'Жилищный фонд', 'Housing stock'), good: 1 },
      { id: 1245, name: L('Kvartira va uylar', 'Квартиры и дома', 'Homes'), good: 1 },
      { id: 2631, name: L('Ichimlik suvi bilan ta’minlangan', 'Обеспечены питьевой водой', 'With drinking water'), good: 1 },
      { id: 1243, name: L('Tabiiy gaz bilan ta’minlangan', 'Обеспечены природным газом', 'With natural gas'), good: 0 },
      { id: 1242, name: L('Kanalizatsiya bilan ta’minlangan', 'Обеспечены канализацией', 'With sewerage'), good: 1 },
      { id: 2629, name: L('Ko‘p qavatli uylardagi kvartiralar', 'Квартиры в многоквартирных домах', 'Flats in apartment blocks'), good: 0 },
    ],
    widgets: [
      regions(1244, L('Bir kishiga uy-joy maydoni', 'Площадь жилья на человека', 'Housing space per person'), { per: { id: 246, scale: 1, unit: L('m²', 'м²', 'm²') } }),
      lines(L('Uylarning ta’minlanganligi', 'Обеспеченность жилья', 'Homes with utilities'), [it(2631, L('Ichimlik suvi', 'Питьевая вода', 'Drinking water')), it(1243, L('Tabiiy gaz', 'Природный газ', 'Natural gas')), it(1242, L('Kanalizatsiya', 'Канализация', 'Sewerage'))]),
      parts(L('Uylar nimadan qurilgan', 'Из чего построены дома', 'What homes are built of'), [it(1257, L('Xom g‘isht', 'Сырцовый кирпич', 'Mud brick')), it(1256, L('Pishiq g‘isht', 'Жжёный кирпич', 'Fired brick')), it(1260, L('Paxsa', 'Глинобитные (пахса)', 'Rammed earth')), it(1259, L('Boshqa', 'Прочее', 'Other')), it(1258, L('Panel va temir-beton', 'Панель и железобетон', 'Concrete panel'))], { view: 'tree' }),
      regions(2631, L('Ichimlik suvi bilan ta’minlanganlik', 'Обеспеченность питьевой водой', 'Homes with drinking water')),
      parts(L('Uylarda necha xona', 'Сколько комнат в домах', 'Rooms per home'), [it(1249, L('3 xona', '3 комнаты', '3 rooms')), it(1250, L('4 xona', '4 комнаты', '4 rooms')), it(1248, L('2 xona', '2 комнаты', '2 rooms')), it(1251, L('5 xona', '5 комнат', '5 rooms')), it(1252, L('6 va undan ko‘p', '6 и более', '6 or more')), it(1247, L('1 xona', '1 комната', '1 room'))], { view: 'tree' }),
      parts(L('Kvartira yoki hovli', 'Квартира или частный дом', 'Flat or house'), [it(2630, L('Yakka tartibdagi uylar', 'Частные дома', 'Houses')), it(2629, L('Kvartiralar', 'Квартиры', 'Flats'))], { view: 'stack' }),
      regions(1242, L('Kanalizatsiya bilan ta’minlanganlik', 'Обеспеченность канализацией', 'Homes with sewerage')),
      regions(1243, L('Tabiiy gaz bilan ta’minlanganlik', 'Обеспеченность природным газом', 'Homes with natural gas')),
      lines(L('Uy-joy fondi', 'Жилищный фонд', 'Housing stock'), [it(1244, JAMI)], { view: 'area' }),
    ],
  },
  {
    slug: 'raqamli-iqtisodiyot', topic: 'raqamli-iqtisodiyot', name: L('Raqamli iqtisodiyot', 'Цифровая экономика', 'Digital economy'),
    kpis: [
      { id: 3053, name: L('AKTning YaIMdagi ulushi', 'Доля ИКТ в ВВП', 'ICT share of GDP'), good: 1 },
      { id: 3046, name: L('AKT sektori qo‘shilgan qiymati', 'Добавленная стоимость ИКТ', 'ICT value added'), good: 1 },
      { id: 1269, name: L('100 kishiga internet abonentlari', 'Интернет-абонентов на 100 чел.', 'Internet subscribers per 100 people'), good: 1 },
      { id: 1271, name: L('100 kishiga mobil abonentlar', 'Мобильных абонентов на 100 чел.', 'Mobile subscribers per 100 people'), good: 1 },
      { id: 2963, name: L('Axborot va aloqada ish haqi', 'Зарплата в информации и связи', 'Wages in information and communication'), good: 1 },
      { id: 537, name: L('AKT xodimlari', 'Работники ИКТ', 'ICT employees'), good: 1 },
      { id: 3051, name: L('Elektron tijorat', 'Электронная коммерция', 'E-commerce'), good: 1 },
      { id: 1501, row: '9909', name: L('Telekommunikatsiya va kompyuter xizmatlari eksporti', 'Экспорт телеком- и компьютерных услуг', 'Telecom and computer service exports'), good: 1 },
    ],
    widgets: [
      regions(1269, L('100 kishiga internet abonentlari', 'Интернет-абонентов на 100 человек', 'Internet subscribers per 100 people')),
      parts(L('Raqamli iqtisodiyot nimadan iborat', 'Из чего состоит цифровая экономика', 'What the digital economy is made of'), [it(3049, L('AKT xizmatlari', 'ИКТ-услуги', 'ICT services')), it(3051, L('Elektron tijorat', 'Электронная коммерция', 'E-commerce')), it(3047, L('AKT ishlab chiqarish', 'Производство ИКТ', 'ICT manufacturing')), it(3050, L('Kontent va OAV', 'Контент и СМИ', 'Content and media')), it(3048, L('AKT savdosi', 'Торговля ИКТ', 'ICT trade'))], { view: 'tree' }),
      lines(L('Raqamli iqtisodiyotning YaIMdagi ulushi', 'Доля цифровой экономики в ВВП', 'Digital economy share of GDP'), [it(3052, L('Axborot iqtisodiyoti va e-tijorat', 'Информационная экономика и e-commerce', 'Information economy and e-commerce')), it(3053, L('AKT sektori', 'Сектор ИКТ', 'ICT sector'))]),
      parts(L('Axborot va aloqa xizmatlari', 'Услуги информации и связи', 'Information and communication services'), [it(1263, L('Telekommunikatsiya', 'Телекоммуникации', 'Telecoms')), it(1265, L('Dasturlash va maslahat', 'Программирование и консалтинг', 'Programming and consulting')), it(1262, L('Axborot xizmatlari', 'Информационные услуги', 'Information services')), it(1264, L('Teleradioeshittirish', 'Телерадиовещание', 'Broadcasting')), it(1267, L('Kino va musiqa', 'Кино и музыка', 'Film and music')), it(1266, L('Noshirlik', 'Издательство', 'Publishing'))], { view: 'stack' }),
      lines(L('Internetga ulanish', 'Подключение к интернету', 'Internet connections'), [it(3179, L('Mobil', 'Мобильный', 'Mobile')), it(3178, L('Keng polosali (simli)', 'Фиксированный широкополосный', 'Fixed broadband'))], { view: 'area' }),
      split(3253, L('AKT kompaniyalari nima qiladi', 'Чем занимаются ИКТ-компании', 'What ICT companies do'), { skip: ['J'], view: 'race' }),
      regions(537, L('10 000 aholiga AKT xodimlari', 'Работников ИКТ на 10 000 человек', 'ICT employees per 10,000 people'), { per: { id: 246, scale: 10000, unit: L('kishi', 'чел.', 'people') } }),
      regions(1271, L('100 kishiga mobil abonentlar', 'Мобильных абонентов на 100 человек', 'Mobile subscribers per 100 people')),
      {
        kind: 'rows', title: L('Uylarda internetga qanday ulaniladi', 'Как подключаются домохозяйства', 'How households connect'), view: 'race', sub: L('Uy xo‘jaliklari ulushi, %', 'Доля домохозяйств, %', 'Share of households, %'),
        items: [it(3101, L('Telefon orqali mobil internet', 'Мобильный интернет через телефон', 'Mobile broadband via handset')), it(3098, L('Simli keng polosali', 'Проводной широкополосный', 'Wired broadband')), it(3099, L('Simsiz keng polosali', 'Беспроводной широкополосный', 'Fixed wireless broadband')), it(3102, L('SIM-karta yoki USB modem', 'SIM-карта или USB-модем', 'SIM card or USB modem')), it(3103, L('Simli tor polosali', 'Проводной узкополосный', 'Wired narrowband')), it(3100, L('Sun’iy yo‘ldosh', 'Спутниковый', 'Satellite'))],
      },
      regions(2963, L('Axborot va aloqada ish haqi', 'Зарплата в информации и связи', 'Wages in information and communication')),
    ],
  },
  {
    slug: 'bolalar', topic: 'bolalarga-oid-statistika', name: L('Bolalarga oid statistika', 'Статистика детей', 'Statistics on children'),
    kpis: [
      { id: 223, name: L('Tug‘ilgan bolalar', 'Родившиеся дети', 'Children born'), good: 0 },
      { id: 1440, name: L('Maktab o‘quvchilari', 'Школьники', 'School pupils'), good: 0 },
      { id: 1413, name: L('Bog‘cha tarbiyalanuvchilari', 'Воспитанники детсадов', 'Kindergarten children'), good: 1 },
      { id: 767, name: L('3–6 yoshlilarning bog‘chaga qamrovi', 'Охват детей 3–6 лет садами', 'Preschool enrolment, ages 3–6'), good: 1 },
      { id: 586, name: L('Go‘daklar o‘limi, ‰', 'Младенческая смертность, ‰', 'Infant mortality, ‰'), good: -1 },
      { id: 535, name: L('5 yoshgacha o‘lim, ‰', 'Смертность до 5 лет, ‰', 'Under-five mortality, ‰'), good: -1 },
      { id: 1409, name: L('Bog‘chalar', 'Детские сады', 'Kindergartens'), good: 1 },
      { id: 564, name: L('Erta nikohlar', 'Ранние браки', 'Early marriages'), good: -1 },
    ],
    widgets: [
      parts(L('Bolalar yosh guruhlari bo‘yicha', 'Дети по возрастным группам', 'Children by age group'), [it(600, L('8–15 yosh', '8–15 лет', '8–15')), it(561, L('0–2 yosh', '0–2 года', '0–2')), it(2838, L('3–5 yosh', '3–5 лет', '3–5')), it(589, L('6–7 yosh', '6–7 лет', '6–7')), it(607, L('16–17 yosh', '16–17 лет', '16–17'))], { view: 'stack', wide: true }),
      regions(767, L('3–6 yoshlilarning bog‘chaga qamrovi', 'Охват детей 3–6 лет детскими садами', 'Preschool enrolment, ages 3–6')),
      lines(L('Tug‘ilgan o‘g‘il va qiz bolalar', 'Родившиеся мальчики и девочки', 'Boys and girls born'), [it(225, L('O‘g‘il bolalar', 'Мальчики', 'Boys')), it(224, L('Qiz bolalar', 'Девочки', 'Girls'))], { view: 'area' }),
      lines(L('Bolalar o‘limi', 'Детская смертность', 'Child mortality'), [it(535, L('5 yoshgacha', 'До 5 лет', 'Under five')), it(586, L('1 yoshgacha', 'До 1 года', 'Under one'))], { sub: L('1000 tirik tug‘ilganga', 'На 1000 родившихся живыми', 'Per 1,000 live births') }),
      parts(L('Maktab o‘quvchilari sinflar bo‘yicha', 'Школьники по классам', 'Pupils by grade'), [it(3465, L('5–9-sinf', '5–9 классы', 'Grades 5–9')), it(3464, L('1–4-sinf', '1–4 классы', 'Grades 1–4')), it(3466, L('10–11-sinf', '10–11 классы', 'Grades 10–11'))], { view: 'stack' }),
      lines(L('Bog‘chalar soni', 'Число детских садов', 'Number of kindergartens'), [it(1415, URBAN), it(1392, RURAL)], { view: 'area' }),
      regions(586, L('Go‘daklar o‘limi', 'Младенческая смертность', 'Infant mortality')),
      lines(L('Bolalarni emlash', 'Вакцинация детей', 'Child vaccination'), [it(2856, L('Qizamiq', 'Корь', 'Measles')), it(2855, L('Poliomiyelit', 'Полиомиелит', 'Polio')), it(2853, L('Difteriya', 'Дифтерия', 'Diphtheria')), it(1346, L('Qoqshol', 'Столбняк', 'Tetanus'))], { sub: L('1 yoshgacha bo‘lganlar ulushi, %', 'Доля детей до 1 года, %', 'Share of children under one, %') }),
      parts(L('Bolali oilalar', 'Семьи с детьми', 'Households with children'), [it(528, L('2 bolali', '2 ребёнка', '2 children')), it(523, L('1 bolali', '1 ребёнок', '1 child')), it(538, L('3 bolali', '3 ребёнка', '3 children')), it(540, L('4 va undan ko‘p', '4 и более', '4 or more'))], { view: 'stack' }),
      regions(1440, L('Maktab o‘quvchilari', 'Школьники', 'School pupils')),
      regions(564, L('Erta nikohlar', 'Ранние браки', 'Early marriages')),
      lines(L('Maktabni bitirganlar', 'Выпускники школ', 'School leavers'), [it(3494, L('9-sinf', '9 класс', 'Grade 9')), it(777, L('11-sinf', '11 класс', 'Grade 11'))]),
    ],
  },
];

export const screenBySlug = new Map(SCREENS.map((s) => [s.slug, s]));
