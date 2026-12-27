import type { Field } from '../data/indicators.ts';
import type { L4 } from '../data/types.ts';

const n = (uz: string, uzc: string, ru: string, en: string): L4 => ({ uz, uzc, ru, en });

/** Hududlarning grafik uchun qisqa nomlari (kalit: MHOBT kodi). */
export const REGION_NAMES: Record<string, L4> = {
  "1700": n("O‘zbekiston Respublikasi", "Ўзбекистон Республикаси", "Республика Узбекистан", "Republic of Uzbekistan"),
  "1735": n("Qoraqalpog‘iston", "Қорақалпоғистон", "Каракалпакстан", "Karakalpakstan"),
  "1703": n("Andijon", "Андижон", "Андижанская обл.", "Andijan"),
  "1706": n("Buxoro", "Бухоро", "Бухарская обл.", "Bukhara"),
  "1708": n("Jizzax", "Жиззах", "Джизакская обл.", "Jizzakh"),
  "1710": n("Qashqadaryo", "Қашқадарё", "Кашкадарьинская обл.", "Kashkadarya"),
  "1712": n("Navoiy", "Навоий", "Навоийская обл.", "Navoi"),
  "1714": n("Namangan", "Наманган", "Наманганская обл.", "Namangan"),
  "1718": n("Samarqand", "Самарқанд", "Самаркандская обл.", "Samarkand"),
  "1722": n("Surxondaryo", "Сурхондарё", "Сурхандарьинская обл.", "Surkhandarya"),
  "1724": n("Sirdaryo", "Сирдарё", "Сырдарьинская обл.", "Syrdarya"),
  "1727": n("Toshkent viloyati", "Тошкент вилояти", "Ташкентская обл.", "Tashkent region"),
  "1730": n("Farg‘ona", "Фарғона", "Ферганская обл.", "Fergana"),
  "1733": n("Xorazm", "Хоразм", "Хорезмская обл.", "Khorezm"),
  "1726": n("Toshkent shahri", "Тошкент шаҳри", "г. Ташкент", "Tashkent city"),
};

/** Tarmoqlar (IFUT-2). */
export const SECTOR_NAMES: Record<string, L4> = {
  "A": n("Qishloq, o‘rmon, baliq xo‘jaligi", "Қишлоқ, ўрмон, балиқ хўжалиги", "Сельское, лесное, рыбное хоз-во", "Agriculture, forestry, fishing"),
  "B": n("Tog‘-kon sanoati", "Тоғ-кон саноати", "Горнодобывающая пром-сть", "Mining and quarrying"),
  "C": n("Ishlab chiqarish sanoati", "Ишлаб чиқариш саноати", "Обрабатывающая пром-сть", "Manufacturing"),
  "D": n("Elektr, gaz, bug‘", "Электр, газ, буғ", "Электричество, газ, пар", "Electricity, gas, steam"),
  "E": n("Suv ta’minoti, chiqindilar", "Сув таъминоти, чиқиндилар", "Водоснабжение, отходы", "Water supply, waste"),
  "F": n("Qurilish", "Қурилиш", "Строительство", "Construction"),
  "G": n("Savdo", "Савдо", "Торговля", "Trade"),
  "H": n("Tashish va saqlash", "Ташиш ва сақлаш", "Перевозка и хранение", "Transport and storage"),
  "I": n("Yashash va ovqatlanish", "Яшаш ва овқатланиш", "Проживание и питание", "Accommodation and food"),
  "J": n("Axborot va aloqa", "Ахборот ва алоқа", "Информация и связь", "Information and communication"),
  "K": n("Moliya va sug‘urta", "Молия ва суғурта", "Финансы и страхование", "Finance and insurance"),
  "L": n("Ko‘chmas mulk", "Кўчмас мулк", "Недвижимость", "Real estate"),
  "M": n("Ilmiy va texnik faoliyat", "Илмий ва техник фаолият", "Научная и техн. деятельность", "Professional and scientific"),
  "N": n("Yordamchi xizmatlar", "Ёрдамчи хизматлар", "Вспомогательные услуги", "Support services"),
  "O": n("Davlat boshqaruvi, mudofaa", "Давлат бошқаруви, мудофаа", "Госуправление, оборона", "Public administration, defence"),
  "P": n("Ta’lim", "Таълим", "Образование", "Education"),
  "Q": n("Sog‘liqni saqlash", "Соғлиқни сақлаш", "Здравоохранение", "Health and social work"),
  "R": n("San’at, dam olish", "Санъат, дам олиш", "Искусство, отдых", "Arts and recreation"),
  "S": n("Boshqa xizmatlar", "Бошқа хизматлар", "Прочие услуги", "Other services"),
};

/** Iste’mol guruhlari (MIIT-2018). */
export const CPI_NAMES: Record<string, L4> = {
  "1": n("Jami", "Жами", "Всего", "All items"),
  "1.02": n("Oziq-ovqat", "Озиқ-овқат", "Продовольственные", "Food"),
  "1.03": n("Nooziq-ovqat", "Ноозиқ-овқат", "Непродовольственные", "Non-food"),
  "1.04": n("Xizmatlar", "Хизматлар", "Услуги", "Services"),
  "01": n("Oziq-ovqat, ichimliklar", "Озиқ-овқат, ичимликлар", "Продукты и напитки", "Food and soft drinks"),
  "02": n("Spirtli ichimlik, tamaki", "Спиртли ичимлик, тамаки", "Алкоголь, табак", "Alcohol, tobacco"),
  "03": n("Kiyim va poyabzal", "Кийим ва пойабзал", "Одежда и обувь", "Clothing and footwear"),
  "04": n("Uy-joy, suv, elektr, gaz", "Уй-жой, сув, электр, газ", "Жильё, вода, свет, газ", "Housing, water, energy"),
  "05": n("Uy jihozlari, texnika", "Уй жиҳозлари, техника", "Товары для дома, техника", "Household goods"),
  "06": n("Sog‘liqni saqlash", "Соғлиқни сақлаш", "Здравоохранение", "Health"),
  "07": n("Transport", "Транспорт", "Транспорт", "Transport"),
  "08": n("Axborot va aloqa", "Ахборот ва алоқа", "Информация и связь", "Information and communication"),
  "09": n("Dam olish, sport, madaniyat", "Дам олиш, спорт, маданият", "Отдых, спорт, культура", "Recreation and culture"),
  "10": n("Ta’lim", "Таълим", "Образование", "Education"),
  "11": n("Restoran va mehmonxona", "Ресторан ва меҳмонхона", "Рестораны и гостиницы", "Restaurants and hotels"),
  "12": n("Sug‘urta va moliya", "Суғурта ва молия", "Страхование и финансы", "Insurance and finance"),
  "13": n("Boshqa tovar va xizmatlar", "Бошқа товар ва хизматлар", "Прочие товары и услуги", "Other goods and services"),
};

/** Hududlar bo‘limidagi ko‘rsatkichlar: nomi, birligi, kasr xonalari. */
export const INDICATORS: { field: Field; name: L4; unit: L4; digits: number }[] = [
  { field: "grp_pc", name: n("Aholi jon boshiga YaIM (YHM)", "Аҳоли жон бошига ЯИМ (ЯҲМ)", "ВВП (ВРП) на душу населения", "GDP (GRP) per capita"), unit: n("mln so‘m", "млн сўм", "млн сум", "mln soums"), digits: 1 },
  { field: "grp", name: n("YaIM (YHM) hajmi", "ЯИМ (ЯҲМ) ҳажми", "Объём ВВП (ВРП)", "GDP (GRP) volume"), unit: n("trln so‘m", "трлн сўм", "трлн сум", "trn soums"), digits: 1 },
  { field: "growth", name: n("YaIM (YHM) o‘sishi", "ЯИМ (ЯҲМ) ўсиши", "Рост ВВП (ВРП)", "GDP (GRP) growth"), unit: n("%", "%", "%", "%"), digits: 1 },
  { field: "inv", name: n("Asosiy kapitalga investitsiyalar", "Асосий капиталга инвестициялар", "Инвестиции в основной капитал", "Fixed capital investment"), unit: n("trln so‘m", "трлн сўм", "трлн сум", "trn soums"), digits: 1 },
  { field: "inv_share", name: n("Investitsiyalarning YaIM (YHM)ga nisbati", "Инвестицияларнинг ЯИМ (ЯҲМ)га нисбати", "Инвестиции к ВВП (ВРП)", "Investment to GDP (GRP)"), unit: n("%", "%", "%", "%"), digits: 1 },
  { field: "wage", name: n("O‘rtacha oylik ish haqi", "Ўртача ойлик иш ҳақи", "Среднемесячная зарплата", "Average monthly wage"), unit: n("mln so‘m", "млн сўм", "млн сум", "mln soums"), digits: 2 },
  { field: "unemp", name: n("Ishsizlik darajasi", "Ишсизлик даражаси", "Уровень безработицы", "Unemployment rate"), unit: n("%", "%", "%", "%"), digits: 1 },
  { field: "pop", name: n("Doimiy aholi soni (yil boshiga)", "Доимий аҳоли сони (йил бошига)", "Постоянное население (на начало года)", "Resident population (start of year)"), unit: n("ming kishi", "минг киши", "тыс. чел.", "thousand people"), digits: 1 },
  { field: "birth_rate", name: n("Tug‘ilish koeffitsiyenti", "Туғилиш коэффициенти", "Коэффициент рождаемости", "Birth rate"), unit: n("har 1000 aholiga", "ҳар 1000 аҳолига", "на 1000 чел.", "per 1,000 people"), digits: 1 },
  { field: "death_rate", name: n("O‘lim koeffitsiyenti", "Ўлим коэффициенти", "Коэффициент смертности", "Death rate"), unit: n("har 1000 aholiga", "ҳар 1000 аҳолига", "на 1000 чел.", "per 1,000 people"), digits: 1 },
];
