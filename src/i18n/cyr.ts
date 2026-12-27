import type { L4 } from '../data/types.ts';

// Qoidaga bo‘ysunmaydigan so‘zlar (yumshatish belgisi, qisqartmalar)
const WORDS: [string, string][] = [
  ['YaIM', 'ЯИМ'], ['YHM', 'ЯҲМ'], ['obyekt', 'объект'], ['subyekt', 'субъект'], ['yanvar', 'январь'], ['iyun', 'июнь'], ['iyul', 'июль'],
  ['sentyabr', 'сентябрь'], ['oktyabr', 'октябрь'], ['noyabr', 'ноябрь'], ['dekabr', 'декабрь'], ['koeffitsiyent', 'коэффициент'], ['Koeffitsiyent', 'Коэффициент'],
  ['kalkulyator', 'калькулятор'], ['Kalkulyator', 'Калькулятор'], ['muzey', 'музей'], ['Muzey', 'Музей'], ['teatr', 'театр'], ['Teatr', 'Театр'], ['neft', 'нефть'], ['Neft', 'Нефть'],
  ['deflyator', 'дефлятор'], ['Deflyator', 'Дефлятор'], ['aksiya', 'акция'], ['Jini', 'Жини'],
];
const PAIRS: [string, string][] = [['yo‘', 'йў'], ['o‘', 'ў'], ['g‘', 'ғ'], ['sh', 'ш'], ['ch', 'ч'], ['yo', 'ё'], ['ya', 'я'], ['yu', 'ю'], ['ye', 'е'], ['ts', 'ц']];
const LETTERS = new Map([...'abdefghijklmnopqrstuvxyz’'].map((c, i) => [c, [...'абдефгҳижклмнопқрстувхйзъ'][i]!]));

/** O‘zgarmaydigan bo‘laklar: {nom}lar va lotincha atalishlar. */
const KEEP = /\{\w+\}|PNG|CSV|Natural Earth|stat\.uz|GitHub/y;

/** O‘zbekcha lotin matnni kirillga o‘giradi. */
export function cyr(text: string): string {
  const s = text.replace(/(\d)-(?=(yil|kun|oy)|yanvar)/g, '$1 ');
  let out = '';
  for (let i = 0; i < s.length; ) {
    KEEP.lastIndex = i;
    const kept = KEEP.exec(s)?.[0];
    if (kept) {
      out += kept;
      i += kept.length;
      continue;
    }
    const word = WORDS.find(([w]) => s.startsWith(w, i));
    if (word) {
      out += word[1];
      i += word[0].length;
      continue;
    }
    const c = s[i]!;
    const low = s.slice(i, i + 3).toLowerCase();
    const pair = PAIRS.find(([p]) => low.startsWith(p));
    const upper = c !== c.toLowerCase();
    let r: string;
    if (pair) [r, i] = [pair[1], i + pair[0].length];
    else {
      // so‘z boshidagi "e" → "э"
      r = c.toLowerCase() === 'e' && !/[\p{L}‘’]/u.test(s[i - 1] ?? ' ') ? 'э' : (LETTERS.get(c.toLowerCase()) ?? c);
      i++;
    }
    out += upper ? r[0]!.toUpperCase() + r.slice(1) : r;
  }
  return out;
}

/** 4 tilli matn: kirillchasi lotinchadan olinadi. */
export const L = (uz: string, ru: string, en: string, uzc = cyr(uz)): L4 => ({ uz, uzc, ru, en });
