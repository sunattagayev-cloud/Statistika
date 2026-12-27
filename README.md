# O‘zbekiston raqamlarda

O‘zbekiston statistikasi 20 ta mavzuda: xaritalar, grafiklar va jadvallar. Ma’lumot manbasi: [stat.uz](https://stat.uz/uz/) ochiq ma’lumotlari (CC BY 4.0). Loyiha norasmiy.

**Sayt:** <https://sunattagayev-cloud.github.io/Statistika/>

- **20 ta mavzu ekrani:** milliy hisoblar, narxlar, investitsiyalar, sanoat, demografiya va boshqalar. Har birida asosiy ko‘rsatkichlar, 7–16 ta tanlangan grafik va shu mavzudagi barcha jadvallar.
- **Grafik turlari:** hududlar va jahon xaritasi, harakatlanuvchi reyting, chiziq, maydon, ustun, tarkib, bloklar, issiqlik jadvali, aholi piramidasi. Har bir kartada ko‘rinishni almashtirish, yillar bo‘yicha o‘ynatish, katta ekran, PNG va CSV bor.
- **Hududlar:** 14 hududning 66 ta ko‘rsatkichdagi o‘rni.
- **Barcha jadvallar:** stat.uz e’lon qilgan 1 200 dan ortiq jadvalni qidirish va grafikda ko‘rish.
- **Sozlamalar:** kun, tun yoki avto rejim, 4 ta asosiy rang, matn o‘lchami, joylashuv, grafik turi, davr, animatsiya, birinchi ekran, saralangan kartalar.
- **4 til:** o‘zbek (lotin, kirill), rus, ingliz.
- **O‘zi yangilanadi:** GitHub Actions har kuni soat 07:23 da (Toshkent) yangi ma’lumotni olib, saytni qayta yig‘adi.

Server va ma’lumotlar bazasi kerak emas: sayt statik fayllardan iborat, ma’lumot `public/data` ichidagi JSON fayllarda turadi va o‘zgarishlar tarixi git’da ko‘rinadi. Foydalanuvchi sozlamalari uning o‘z brauzerida saqlanadi.

## Ishga tushirish

Node.js 22.18 yoki yangiroq kerak.

```bash
npm install
npm run dev      # http://localhost:5173
```

| Buyruq | Vazifasi |
| --- | --- |
| `npm run dev` | Ishlab chiqish rejimi |
| `npm run build` | Jamlanmalarni hisoblash, turlarni tekshirish va `dist/` ga yig‘ish |
| `npm test` | Testlar: hisoblar va har bir grafik haqiqiy ma’lumot bilan to‘lishi |
| `npm run smoke` | Yig‘ilgan saytni Chrome’da bosib tekshirish (`npm run build` dan keyin) |
| `npm run data` | stat.uz dan barcha mavzularni yangilash (2–3 daqiqa) |
| `npm run data -- --topics investments` | Bitta mavzu |
| `npm run data -- --ids 246,1299` | Alohida jadvallar |

## Saytni internetga chiqarish

**GitHub Pages (bepul).** Har bir push va har kungi yangilanishdan so‘ng sayt o‘zi yangilanadi. Qo‘lda ishga tushirish: **Actions → Sayt → Run workflow**.

**O‘z serveringiz.** `npm run build` dan keyin `dist/` papkasini istalgan veb-serverga (nginx, Apache) qo‘ying. Qo‘shimcha sozlama kerak emas, sayt ichki papkada ham ishlaydi.

## Tuzilishi

```
config/topics.json           stat.uz mavzulari; "enabled": false mavzuni o‘chiradi
scripts/update-data.ts       yangilovchi: mavzu sahifasi → jadvallar → tozalash → tekshiruv → JSON
scripts/build-summaries.ts   kichik kartalar uchun jamlanmalar (public/data/summary, git’ga kirmaydi)
public/data/                 katalog, holat va har bir jadval (datasets/<ID>.json)
src/topics/screens.ts        20 ta mavzu ekrani: ko‘rsatkichlar va grafiklar ro‘yxati
src/viz/                     grafiklar: cube.ts (hisob), unit.ts (birliklar), views/ (chizmalar), VizCard.tsx (karta)
src/pages/, src/layout/      sahifalar, menyu, qidiruv, sozlamalar oynasi
src/settings/store.ts        foydalanuvchi sozlamalari
src/i18n/                    4 tildagi matnlar; kirill yozuvi lotinchadan hosil qilinadi (cyr.ts)
src/palette.css              ranglar: kun va tun uchun 4 tadan to‘plam
tests/                       testlar
```

### Grafik qo‘shish yoki almashtirish

Hammasi `src/topics/screens.ts` da. Jadval raqami jadval sahifasi manzilida ko‘rinadi: `#/uz/jadval/500`.

```ts
// hududlar xaritasi va reytingi
regions(500, L('O‘rtacha oylik ish haqi', 'Средняя зарплата', 'Average wage')),
// bir nechta jadval bitta grafikda
lines(L('Tug‘ilish va o‘lim', 'Рождаемость и смертность', 'Births and deaths'), [it(223, …), it(226, …)], { view: 'area' }),
// "100 = o‘zgarishsiz" indeksini foizga o‘girish
regions(658, L('YaIM o‘sishi', 'Рост ВВП', 'GDP growth'), { tr: 'index' }),
```

`tr` qiymatlari: `index` (100 dan farq), `chain` (12 oylik yoki 4 choraklik indeks ko‘paytmasi), `change` (bir yil oldingiga nisbatan), `flow` (yil boshidan jamlangandan alohida davr). So‘ng `npm test` ni ishga tushiring: u bo‘sh chiqqan grafiklarni nomi bilan aytadi.

### Ma’lumot qanday yangilanadi

1. Har bir mavzu sahifasidan jadval raqamlari topiladi, shuning uchun stat.uz ga qo‘shilgan yangi jadval katalogga va mavzu ekraniga o‘zi tushadi.
2. Jadvallar `api.siat.stat.uz` dan yuklanadi, davr nomlari va matnlar bir xillashtiriladi. Xodimlarning ismi va aloqa ma’lumotlari saqlanmaydi.
3. Yangi nusxa tekshiriladi: jadval bo‘sh yoki keskin qisqargan bo‘lmasligi, aholi, tug‘ilish, o‘lim, ishsizlik va iqtisodiy faol aholida hududlar yig‘indisi respublika jamiga mos bo‘lishi kerak.
4. Tekshiruvdan o‘tmasa, eski nusxa qoladi, sababi `public/data/status.json` ga yoziladi.

## Hisoblash haqida

- **Yillik inflyatsiya** so‘nggi 12 ta oylik indeks ko‘paytmasi; rasmiy raqamdan 0,1 atrofida farq qilishi mumkin.
- **Aholi jon boshiga** ko‘rsatkichlar stat.uz da tayyor bo‘lmasa, yil boshidagi doimiy aholiga bo‘lib hisoblanadi.
- **Har oy alohida** grafiklari yil boshidan jamlangan sonlarning ayirmasi. Manba oldingi oylarni qayta hisoblagan bo‘lsa, manfiy chiqqan oy ko‘rsatilmaydi.
- **YHM yig‘indisi** YaIMdan kichik, chunki YaIMning bir qismi hududlarga taqsimlanmagan.
- **Aholi piramidasida** 65+ guruhi 20 yosh oralig‘i deb chizilgan.

Xaritalar: [Natural Earth](https://www.naturalearthdata.com/), soddalashtirilgan.
