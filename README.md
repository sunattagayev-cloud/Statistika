# O‘zbekiston raqamlarda

O‘zbekiston iqtisodiyoti, narxlari, investitsiyalari va aholisi bo‘yicha dashboardlar. Ma’lumot manbasi: [stat.uz](https://stat.uz/uz/) ochiq ma’lumotlari (CC BY 4.0). Loyiha norasmiy.

- **6 ta dashboard:** umumiy, YaIM, narxlar, investitsiyalar, aholi va mehnat, hududlar.
- **Barcha jadvallar:** stat.uz e’lon qilgan 1 200 dan ortiq jadvalni qidirish, grafik va xaritada ko‘rish, CSV qilib yuklab olish.
- **4 til:** o‘zbek (lotin, kirill), rus, ingliz.
- **O‘zi yangilanadi:** GitHub Actions har kuni soat 07:23 da (Toshkent) yangi ma’lumotni olib, saytni qayta yig‘adi.

Server va ma’lumotlar bazasi kerak emas: sayt statik fayllardan iborat, ma’lumot `public/data` ichidagi JSON fayllarda turadi va o‘zgarishlar tarixi git’da ko‘rinadi.

## Ishga tushirish

Node.js 22.18 yoki yangiroq kerak.

```bash
npm install
npm run dev      # http://localhost:5173
```

| Buyruq | Vazifasi |
| --- | --- |
| `npm run dev` | Ishlab chiqish rejimi |
| `npm run build` | Turlarni tekshirish va `dist/` ga yig‘ish |
| `npm test` | Testlar |
| `npm run smoke` | Yig‘ilgan saytni Chrome’da bosib tekshirish (`npm run build` dan keyin) |
| `npm run data` | stat.uz dan barcha mavzularni yangilash (2–3 daqiqa) |
| `npm run data -- --topics investments` | Bitta mavzu |
| `npm run data -- --ids 246,1299` | Alohida jadvallar |

## Saytni internetga chiqarish

**GitHub Pages (bepul).** Repozitoriyda **Settings → Pages → Source** ni **GitHub Actions** qiling, so‘ng **Actions → Sayt → Run workflow** ni bosing. Manzil: <https://sunattagayev-cloud.github.io/Statistika/>. Keyin har bir push va har kungi yangilanishdan so‘ng sayt o‘zi yangilanadi.

**O‘z serveringiz.** `npm run build` dan keyin `dist/` papkasini istalgan veb-serverga (nginx, Apache) qo‘ying. Qo‘shimcha sozlama kerak emas, sayt ichki papkada ham ishlaydi.

## Tuzilishi

```
config/topics.json        stat.uz mavzulari; "enabled": false mavzuni o‘chiradi
scripts/update-data.ts    yangilovchi: mavzu sahifasi → jadvallar → tozalash → tekshiruv → JSON
scripts/lib/siat.ts       stat.uz formatini o‘qish va matnlarni tozalash
scripts/lib/checks.ts     yangi nusxani qabul qilish shartlari
public/data/              katalog, holat va har bir jadval (datasets/<ID>.json)
src/data/ids.ts           dashboardlar tayanadigan jadval raqamlari
src/data/indicators.ts    barcha hisob-kitoblar (ulush, koeffitsiyent, inflyatsiya)
src/charts/               grafik, xarita, reyting
src/pages/                sahifalar
src/i18n/                 4 tildagi matnlar va qisqa nomlar
tests/                    testlar
```

### Ma’lumot qanday yangilanadi

1. Har bir mavzu sahifasidan jadval raqamlari topiladi, shuning uchun stat.uz ga qo‘shilgan yangi jadval katalogga o‘zi tushadi.
2. Jadvallar `api.siat.stat.uz` dan yuklanadi, davr nomlari va matnlar bir xillashtiriladi. Xodimlarning ismi va aloqa ma’lumotlari saqlanmaydi.
3. Yangi nusxa tekshiriladi: jadval bo‘sh yoki keskin qisqargan bo‘lmasligi, aholi, tug‘ilish, o‘lim, ishsizlik va iqtisodiy faol aholida hududlar yig‘indisi respublika jamiga mos bo‘lishi kerak.
4. Tekshiruvdan o‘tmasa, eski nusxa qoladi, sababi `public/data/status.json` ga yoziladi.

### Hududlar bo‘limiga ko‘rsatkich qo‘shish

1. Jadval raqamini `src/data/ids.ts` ga yozing (raqam jadval sahifasi manzilida: `#/uz/jadval/500`).
2. `src/data/indicators.ts` dagi `regionYears` ga hisobini qo‘shing.
3. `src/i18n/names.ts` dagi `INDICATORS` ga nomi va birligini 4 tilda yozing.

## Hisoblash haqida

- **Yillik inflyatsiya** so‘nggi 12 ta oylik indeks ko‘paytmasi; rasmiy raqamdan 0,1 atrofida farq qilishi mumkin.
- **Ishsizlik darajasi** = ishsizlar / iqtisodiy faol aholi.
- **Investitsiyalarning YaIMga nisbati** yangilangan YaIM bo‘yicha hisoblanadi.
- **YHM yig‘indisi** YaIMdan kichik, chunki YaIMning bir qismi hududlarga taqsimlanmagan.

Xarita chegaralari: [Natural Earth](https://www.naturalearthdata.com/), soddalashtirilgan.
