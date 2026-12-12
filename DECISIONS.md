# DECISIONS — spec'da yo'q yoki o'zgartirilgan qarorlar

Har qator: nima + nega.

1. **Prisma 6 (7 emas)** — spec'dagi `url = env("DATABASE_URL")` sxemasi Prisma 7 da ishlamaydi (u driver adapter va `prisma.config.ts` talab qiladi); 6-versiya SQLite bilan o'zgarishsiz ishlaydi.
2. **`.env` fayl ixtiyoriy** — `server/src/loadEnv.js` `.env` bo'lsa o'qiydi, bo'lmasa xavfsiz standart qiymatlarni qo'yadi. Toza klonda `npm install → npm run seed → npm run dev` qo'shimcha qadamsiz ishlaydi.
3. **Server porti `API_PORT` (4000)** — ko'p dev-vositalar (preview, hosting) frontend uchun `PORT`ni majburan beradi va server Vite bilan bir portga tushib qolardi. `.env.example` dagi `PORT` qatorini `API_PORT=4000` ga almashtirish tavsiya etiladi.
4. **Seed `prisma db push --force-reset` emas, `db push` + qatorlarni tozalash** — natija bir xil (bo'sh baza + to'liq seed), lekin buzuvchi bayroqsiz; `runSeed()` taqdimotdagi "qayta tiklash" tugmasida ham ishlatiladi.
5. **Humo test kartasi `9860 0000 0000 0005` → `9860 0000 0000 0000`** — spec'dagi raqam Luhn tekshiruvidan o'tmaydi (testda isbotlangan). Qolgan 5 ta karta o'zgarishsiz.
6. **Mavjud bo'lmagan taomlar mijoz menyusidan yashirilmaydi, kulrang ko'rinadi** — §6 "faqat mavjudlar" deydi, §11.3 va §20 esa kulrang + "Hozir mavjud emas" lentasini talab qiladi; ikkinchisi tanlandi (buyurtma baribir server tomonidan rad etiladi).
7. **Bo'sh stollar uchun ochiq endpoint `GET /api/tables/free`** — savatda mijoz stol tanlashi kerak, `/api/tables` esa faqat xodimlar uchun (buyurtma ma'lumotlari bor).
8. **Qo'shimcha endpointlar:** `GET /api/public-stats` (bosh sahifa raqamlari), `GET /api/orders/mine-staff` (oshpaz statistikasi), `POST /api/orders/:id/call-waiter` ("Naqd — afitsantni chaqirish"), `GET /api/analytics/warnings` (direktor ogohlantirishlari), `POST /api/demo/consume` (bir martalik kirish havolasi).
9. **"Hamma panellarni ochish" — har rol alohida `*.localhost` manzilda** (`menejer.localhost:5173` …) — bitta brauzerda cookie umumiy, shuning uchun bir domenda 5 xil rol bo'la olmaydi. Chrome/Edge `*.localhost` ni o'zi taniydi; Safari tanimasa, sahifa havolalar ro'yxatini ko'rsatadi.
10. **Xodim avatarlari — bosh harflar (initials)** — haqiqiy odamlarning rasmini xodim sifatida ko'rsatmaslik uchun (spec shunga ruxsat beradi). Seed `media/avatars/<ism>.webp` fayli bo'lsa o'zi ulaydi.
11. **Media manbasi: Unsplash (foto) + Pexels (video)**, sahifadagi rasmlar CDN'dan to'g'ridan-to'g'ri yuklandi; Unsplash "download" sahifasi bot-himoyasi bilan yopilgan, uni aylanib o'tishga urinilmadi. Har rasm kontakt-varaqda ko'z bilan tekshirildi, 2 tasi almashtirildi.
12. **Ba'zi taomlar uchun "eng yaqin" foto** — Unsplash'da norin, chak-chak, mastava kabi milliy taomlarning aniq rasmi kam; mazmunan eng yaqin, qorong'i fonli rasm olindi (CREDITS.md).
13. **Video formatlari** — vertikal videolar (menyu, login uchun topilganlari) o'rniga gorizontal muqobillari olindi; hammasi ffmpeg bilan 1280×720, ≤14 s, ovozsiz H.264 ga keltirildi (eng kattasi 3 MB).
14. **"Internetdan qidirish" kalit so'zlari ruscha** (`официант`, `повар` …) — tekshiruvda hh.uz lotincha "ofitsiant" bo'yicha 0 ta vakansiya qaytardi; hh.uz va OLX ruscha sarlavhalarni indekslaydi. Kalit so'z UI'da tahrirlanadi. Barcha 5 havola shabloni 2026-12-08 da ochib tekshirildi (hh.uz → tashkent.hh.uz ga yo'naltiradi — normal).
15. **Testlarda IP bo'yicha rate-limit** — supertest so'rovlari `X-Forwarded-For` bilan yuboriladi (`trust proxy: loopback`), shuning uchun testlar bir-birining limitiga urilmaydi, rate-limit testi esa haqiqiy 10/daqiqa chegarasini tekshiradi.
16. **`/api/points/leaderboard` xodimlar uchun** — o'z roli bo'yicha top 10 + o'zi (spec bo'yicha); direktor hammasini ko'radi.
17. **Seed tarixi bugungi kunni ham qamraydi** (90 daqiqa oldingacha), shunda "Bugun" davri va smena hisoboti bo'sh bo'lmaydi.
18. **DESIGN_NOTES manbasi** — xulosalar premium restoran va KDS interfeyslarining umumiy ma'lum naqshlariga asoslangan; alohida Dribbble/Behance tadqiqoti (spec §10) bu sessiyada o'tkazilmadi.
19. **Bron qilish (2026-12-12, spec'dan tashqari)** — bron 2 soatga, 30 daqiqalik vaqtlar, 10:00–21:00; sig'im = mos stollar soni − shu oraliqdagi faol bronlar (stolsiz kutayotgan bronlar ham hisobga olinadi). Holatlar: PENDING → CONFIRMED → SEATED → COMPLETED, yoki NO_SHOW / CANCELLED; noto'g'ri o'tish → 400. Mehmon akkauntsiz ham bron qila oladi (5/soat limit).
20. **Ombor: mahsulot oshpaz "Boshlash"ni bosganda ayriladi** (buyurtma yaratilganda emas) — real oshxonada mahsulot pishirishda sarflanadi; bekor qilingan yangi buyurtma omborga ta'sir qilmaydi. Qoldiq 0 dan pastga tushmaydi.
21. **Avtomatik stop-list faqat o'zi to'xtatgan taomni qaytaradi** (`autoStopped` bayrog'i) — oshpaz qo'lda to'xtatgan taomni kirim qaytarib yubormasligi uchun.
22. **Tannarx narxlari ulgurji bozor narxiga yaqin** olingan (o'rtacha food-cost ≈ 24%), restoranlar uchun odatiy 25–35% oralig'iga mos.
23. **60 kunlik tarix ombordan ayirmaydi** — tarix servislar orqali emas, to'g'ridan-to'g'ri yoziladi; ombor tarixdan keyin to'ldiriladi, shuning uchun boshlang'ich qoldiq realistik.
24. **Production: Render servisi + Render Postgres** — Vercel serverless'da Socket.io ulanishi va SQLite fayli saqlanmaydi; bepul Render diski ham vaqtinchalik, shuning uchun ma'lumot Postgres'da. `trust proxy = 1`, `JWT_SECRET` standart qiymat bilan production'da ishga tushmaydi.
25. **Noto'g'ri ID (masalan `/api/orders/abc`) → 400**, 500 emas — errorHandler Prisma validatsiya xatosini mijoz xatosi deb qaytaradi.
26. **Bitta sxema, ikki baza** — `schema.prisma` (SQLite: dev va testlar) yagona manba; `scripts/pg-schema.js` build vaqtida provider'ni `postgresql` ga almashtirib `schema.pg.prisma` yozadi. Kod ikkalasida bir xil: raw SQL identifikatorlari qo'shtirnoqda, menyu qidiruvi Postgres'da `mode: insensitive`.
27. **Production'da seed faqat bo'sh bazaga** (`seed.js --if-empty`) — haqiqiy ma'lumot hech qachon avtomatik o'chirilmaydi. Direktordagi "Ma'lumotlarni qayta tiklash" tugmasi qoladi (tasdiq dialogi bilan).
28. **Yangi mijoz** — ro'yxatdan o'tganda menejer va direktorga bildirishnoma + jonli lenta; direktor panelida "Mijozlar · jami N" kartasi (davr bo'yicha yangi mijozlar va o'zgarish %).

