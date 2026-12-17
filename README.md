# Saroy — restoran boshqaruv tizimi

> *Har bir taomda — saroy ta'mi*

Restoranning butun ish jarayonini bitta tizimda boshqaradigan veb-ilova: mijoz buyurtma beradi → menejer qabul qilib oshxonaga yuboradi va afitsant tayinlaydi → oshpaz tayyorlaydi → afitsant yetkazadi → mijoz soxta naqd yoki karta bilan to'laydi → to'lov menejerda ko'rinadi → xodimlarga avtomatik ball beriladi → direktor kim yaxshi ishlayotganini ko'radi.

**Jonli demo:** https://saroy.onrender.com (bepul server — birinchi ochilish ~50 s bo'lishi mumkin; ma'lumotlar Postgres'da saqlanadi)

**Muallif:** Firdavs Abdullayev — Mars IT School, frontend yo'nalishi.
**Eslatma:** bu o'quv loyihasi. To'lovlar simulyatsiya qilinadi, haqiqiy pul yechilmaydi.

![Bosh sahifa](screenshots/01-home.png)

## Imkoniyatlar

| Rol | Panel | Asosiy ish |
|---|---|---|
| Mijoz | `/menyu`, `/bron`, `/buyurtmalarim`, `/bronlarim` | menyu, savat, QR orqali stol, **stol bron qilish** (sana, kishi soni, bo'sh vaqtlar), buyurtma, karta bilan to'lash, kuzatish, baholash |
| Afitsant | `/afitsant` (telefon) | biriktirilgan buyurtmalar, "Tayyor" signali (ovoz + tebranish), stollar xaritasi, yangi buyurtma, naqd/karta to'lov, ballarim |
| Oshpaz | `/oshxona` (planshet/TV) | 3 ustunli navbat, taymerlar, taomlarni belgilash, stop-list, statistika |
| Menejer | `/menejer` | jonli kanban, afitsant tayinlash, to'lovlar (CSV, choy puli), **promokodlar**, menyu va kategoriyalar, stollar va QR chop etish, **bronlar** (stol biriktirish, keldi/kelmadi), **ombor** (qoldiq, kirim, isrof, inventarizatsiya, retseptlar, tannarx), xodimlar, smena hisoboti |
| Direktor | `/direktor` | tahlil grafiklari, oyning eng yaxshi xodimi, reyting va podium, qo'lda ball/jarima, xodim profili, vakansiyalar, nomzodlar kanbani, internetdan qidirish, **restoran sozlamalari**, audit jurnali, taqdimot rejimi |

- **Stol bron qilish**: 10:00–21:00 oralig'ida 30 daqiqalik vaqtlar, bron 2 soatga; bo'sh vaqtlar stollar sig'imi va boshqa bronlar bo'yicha hisoblanadi. Menejer mos stolni biriktiradi (bir stolga bir vaqtda ikki bron — 409), mijozga xabar boradi. 90 daqiqa ichida bron qilingan stol mijozning "bo'sh stollar" ro'yxatidan yashiriladi; stollar xaritasida "bron 19:00" belgisi chiqadi.
- **Ombor**: 41 mahsulot va 45 taom retsepti. Oshpaz "Boshlash"ni bosganda retsept × miqdor ombordan avtomatik ayriladi; minimal darajadan tushsa menejerga ogohlantirish; mahsulot tugasa taom **o'zi stop-listga tushadi** va kirim qilinganda o'zi qaytadi (qo'lda to'xtatilgan taomga tegmaydi). Qoldiqdan ko'p porsiya buyurtma qilinsa — "faqat N porsiya qoldi". Har harakat (kirim, sarf, isrof, inventarizatsiya) tarixda; har taomning tannarxi va food-cost foizi.
- **Restoran sozlamalari (white-label)** — `/direktor/sozlamalar`: restoran nomi, shior, telefon, manzil va xizmat haqi foizi (0–25%). Logo, sarlavha, footer, chek va savat bir zumda yangilanadi (Socket.io). Boshqa restoranga o'rnatish uchun kod o'zgartirish shart emas.
- **Promokodlar** — `/menejer/promokodlar`: foiz (1–50%) yoki summa, minimal buyurtma, necha marta ishlatish, muddat, yoqish/o'chirish. Mijoz savatda kiritadi; chegirmani faqat server hisoblaydi, xizmat haqi chegirmadan keyingi summaga olinadi; oxirgi foydalanishni ikki kishi bir vaqtda ola olmaydi (atomar hisoblagich). Demo kodlar: `SAROY10` (−10%), `OILA20` (150 000 so'mdan katta buyurtmaga −20 000).
- **Choy puli** — to'lovda (naqd va karta) 0 / 5 / 10 / 15 %. Restoran tushumidan alohida saqlanadi, afitsantga darhol xabar boradi, menejer «To'lovlar»da jami choy pulini ko'radi, chekda alohida qator.
- **Real vaqt** (Socket.io): buyurtma, to'lov va ballar barcha ekranlarda reload'siz yangilanadi; ovozlar Web Audio orqali (faylsiz).
- **Holatlar mashinasi** serverda: noto'g'ri o'tish → 400; narxlar faqat server tomonidan hisoblanadi.
- **Ball tizimi**: tezlik va baholar asosida avtomatik, darajalar ("Yangi" → "Saroy afsonasi") va nishonlar.
- **Soxta to'lov**: Luhn tekshiruvi, karta turi aniqlash, 3D karta (CVV'da aylanadi), rad etuvchi test kartalar, chek + QR, chop etish.
- 60 kunlik realistik tarix (≈475 buyurtma) — grafiklar birinchi ochilishdayoq to'la.

## Texnologiyalar

React 18 · Vite 5 · Redux Toolkit + RTK Query · React Router 6 · Tailwind CSS 3 · Framer Motion · Recharts · Socket.io · Node.js · Express 4 · Prisma 6 · SQLite · Zod · Vitest + Supertest · Playwright (smoke)

## O'rnatish va ishga tushirish

Talab: **Node.js 20+** (Docker, PostgreSQL kerak emas). Node versiyasi boshqacha bo'lsa:

```bash
nvm install 20 && nvm use 20
```

```bash
npm install        # server + client bog'liqliklari, Prisma client
npm run seed       # bazani yaratadi va to'ldiradi (~10 s)
npm run dev        # server :4000 + client :5173
```

Brauzerda: **http://localhost:5173**

Boshqa buyruqlar: `npm test` (backend testlari), `npm run build` (client build), `npm run reset` (= seed), `node scripts/smoke.mjs` (dev ishlab turganda brauzer smoke testi + skrinshotlar).

`.env` ixtiyoriy — bo'lmasa xavfsiz standart qiymatlar ishlatiladi (`server/.env.example` ga qarang; server porti `API_PORT`, standart 4000).

## Demo hisoblar

Kirish sahifasidagi **"Demo kirish"** qutisida bir bosishda kirish mumkin.

| Ism | Rol | Telefon | Parol |
|---|---|---|---|
| Bahodir Rahimov | Direktor | +998 90 000 00 01 | direktor123 |
| Dilnoza Yusupova | Menejer | +998 90 000 00 02 | menejer123 |
| Sardor Qodirov | Menejer | +998 90 000 00 08 | menejer123 |
| Rustam Karimov | Oshpaz (bosh) | +998 90 000 00 03 | oshpaz123 |
| Aziza Tursunova | Oshpaz | +998 90 000 00 04 | oshpaz123 |
| Otabek Nazarov | Oshpaz | +998 90 000 00 09 | oshpaz123 |
| Javohir Aliyev | Afitsant | +998 90 000 00 05 | afitsant123 |
| Madina Ergasheva | Afitsant | +998 90 000 00 06 | afitsant123 |
| Shohruh Islomov | Afitsant | +998 90 000 00 07 | afitsant123 |
| Nilufar Saidova | Afitsant | +998 90 000 00 11 | afitsant123 |
| Test Mijoz | Mijoz | +998 90 000 00 10 | mijoz123 |

## Test kartalar

| Karta | Natija |
|---|---|
| `8600 0000 0000 0007` | Muvaffaqiyatli (Uzcard) |
| `9860 0000 0000 0000` | Muvaffaqiyatli (Humo) |
| `4242 4242 4242 4242` | Muvaffaqiyatli (Visa) |
| `5555 5555 5555 4444` | Muvaffaqiyatli (Mastercard) |
| `4000 0000 0000 0002` | Rad etildi — "Kartada mablag' yetarli emas" |
| `4000 0000 0000 0069` | Rad etildi — "Karta bloklangan" |

Muddat — istalgan kelajak sana (masalan `12/29`), CVV — istalgan 3 raqam. Karta raqami va CVV hech qayerda saqlanmaydi (faqat oxirgi 4 raqam).

## Taqdimot ssenariysi

Direktor sifatida kiring → **Taqdimot rejimi** (`/direktor/taqdimot`):

1. **"Hamma panellarni ochish"** — 5 ta oyna, har biri boshqa rol bilan (`mijoz.localhost`, `menejer.localhost` …).
2. **"Simulyatsiyani boshlash"** (+ "Xodimlar harakatini avtomatlashtirish") — buyurtmalar o'z-o'zidan barcha panellardan oqib o'tadi, ballar jonli lentada chiqadi. 30 daqiqada o'zi to'xtaydi.
3. Qo'lda ssenariy:
   1. Mijoz sifatida `/menyu` dan 5-stol uchun buyurtma bering
   2. Menejer panelida afitsant tanlab "Oshxonaga yuborish"
   3. Oshpaz panelida "Boshlash" → taomlarni belgilash → "Tayyor"
   4. Afitsant telefonida banner chiqadi → "Yetkazildi"
   5. Mijoz `8600 0000 0000 0007` karta bilan to'laydi → chek
   6. Menejer "To'lovlar" sahifasida yangi qator oltin rangda yonadi
   7. Direktor "Reyting va ballar"da yangi ballarni ko'radi
   8. `/ish-orinlari` dan PDF bilan ariza → direktor nomzodlar kanbanida "Ishga olindi" ga suradi → yangi xodim akkaunti yaratiladi
4. **"Ma'lumotlarni qayta tiklash"** — hammasini boshlang'ich holatga qaytaradi.

## Internetga chiqarish (Render)

Loyiha bitta Node server sifatida ishlaydi: Express API + Socket.io + yig'ilgan React client bitta manzilda. Vercel serverless'da Socket.io va SQLite ishlamagani uchun doimiy Node xosting kerak.

[![Deploy to Render](https://render.com/images/deploy-to-render-button.svg)](https://render.com/deploy?repo=https://github.com/404-web/saroy)

1. Yuqoridagi tugma (yoki [render.com](https://render.com) → **New → Blueprint** → shu repo).
2. **Apply** — `render.yaml` hammasini o'zi sozlaydi (`JWT_SECRET` avtomatik yaratiladi).
3. Production bazasi — **Render Postgres** (doimiy). Demo ma'lumot faqat baza bo'sh bo'lganda bir marta yoziladi; keyin yangi mijozlar, buyurtmalar, bronlar va ombor harakatlari to'planib boradi.

Lokal production sinovi: `NODE_ENV=production PORT=4100 JWT_SECRET=<uzun-sir> npm start` (avval `npm run build`).

## Skrinshotlar

| | |
|---|---|
| ![Menyu](screenshots/02-menu.png) | ![Menejer](screenshots/40-manager-live.png) |
| ![Oshxona](screenshots/30-kitchen.png) | ![Direktor](screenshots/50-director-dashboard.png) |
| ![Reyting](screenshots/51-director-ranking.png) | ![Kuzatuv](screenshots/12-customer-tracker.png) |

Barcha rasmlar: [`screenshots/`](screenshots).

## Sifat tekshiruvi

- `npm test` — 59 ta backend test (SQLite; `TEST_DATABASE_URL=postgresql://…` bilan xuddi shu testlar Postgres'da ham o'tadi) (auth, ruxsatlar, buyurtma oqimi, to'lov, ballar, bronlar, ombor, sozlamalar, promokodlar, choy puli) — hammasi yashil.
- `node scripts/smoke.mjs` — 5 rol demo kirish orqali, 403 sahifalar, real-vaqt (mijoz buyurtmasi menejer ekranida reload'siz chiqishi), 25 skrinshot, console xatolari = 0.
- Lighthouse natijalari hali o'lchanmagan.

## Papka tuzilmasi

```
saroy/
├─ server/                 Express + Prisma + Socket.io
│  ├─ prisma/              schema.prisma, seed.js, seed-data/ (menyu, xodimlar, stollar, 60 kunlik tarix)
│  ├─ src/
│  │  ├─ routes/ controllers/   REST API
│  │  ├─ services/         orderService (holatlar mashinasi), paymentService, pointsService, analyticsService, demoSimulator …
│  │  ├─ socket/           xonalar va hodisalar
│  │  ├─ middleware/ validators/ utils/
│  └─ tests/               Vitest + Supertest
├─ client/                 React + Vite + Tailwind
│  ├─ public/media/        siqilgan foto/video + blur manifest
│  └─ src/
│     ├─ app/ features/    Redux store, RTK Query, socket middleware
│     ├─ components/       ui, layout, menu, orders, payment, points, charts, hiring
│     ├─ pages/            public, waiter, chef, manager, director
│     └─ locales/uz.js     barcha UI matnlari
├─ scripts/                process-media.mjs, smoke.mjs
├─ screenshots/
├─ SPEC.md  DECISIONS.md  DESIGN_NOTES.md  CREDITS.md
```

## Muallif

**Firdavs Abdullayev** — Mars IT School. © 2026 Saroy.
