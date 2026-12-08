# DESIGN_NOTES — dizayn kuzatuvlari va qarorlar

Premium restoran saytlari (fine dining, milliy oshxona restoranlari) va restoran POS / oshxona ekrani (KDS) interfeyslaridan olingan amaliy xulosalar va ular loyihada qanday qo'llangani.

## Restoran sayti
1. **Qorong'i, iliq fon + bitta aksent rang.** Premium saytlar deyarli qora, qahvarang tusli fon va bitta "metall" aksent (oltin/mis) ishlatadi. → `#0F0E0D` fon, `#C9A24A` oltin, qolgan hammasi neytral.
2. **Serif sarlavha + toza sans matn.** Klassik serif "an'ana va sifat" hissini beradi, sans esa interfeysni o'qishli qiladi. → Playfair Display + Inter.
3. **Birinchi ekran = atmosfera.** Hero'da to'liq ekranli sekin video va minimal matn (nom, shior, 2 tugma). → `VideoBackground`, gradient overlay, scroll indikatori.
4. **Taom fotolari qorong'i fonda, yaqin plan, 4:3.** Yorqin oq fonli stok rasmlar premium ko'rinishni buzadi. → Kontakt-varaqda tekshirib, qorong'i/iliq rasmlar tanlandi; hammasi 1200×900 ga "attention" kesimi bilan keltirildi.
5. **Ritm: matn bloklari orasida to'liq kenglikdagi vizual tanaffuslar.** → "Oshxonamiz" video lentasi, ish o'rinlari banneri.
6. **Ornament nozik bo'lishi kerak.** Milliy naqsh 4–6% shaffoflikda — sezilarli, lekin shovqin emas. → 8 qirrali yulduz SVG, sidebar va footer fonida.
7. **Menyuda kategoriya chiplari + qidiruv yopishqoq (sticky).** Uzun menyuda foydalanuvchi har doim filtrlarga qo'l uzatadi. → Navbar ostida sticky panel, URL'da holat saqlanadi.
8. **"Qanday ishlaydi" bo'limi** — tizim taqdimoti uchun 5 qadam, real fotolar doira ichida, oltin uzuq chiziq.

## POS / KDS (oshxona ekrani)
9. **Kanban ustunlari holat bo'yicha, eng eski chapda-tepada.** Oshpaz ko'zi doim bir joyga qaytadi. → `KitchenBoard` 3 ustun, eski buyurtmalar tepada.
10. **Taymer — kartaning eng katta raqami, rang orqali ogohlantirish.** Oddiy → 80% da sariq → kechikkanda qizil + sekin miltillash. Rang yagona signal emas: raqam va "Maqsad: N daq" matni bor.
11. **Katta teginish nishonlari.** Oshxona va afitsant tugmalari 64 px (`xl`), taomlar ro'yxati 20 px qalin — qo'lqop/nam qo'l va uzoqdan o'qish uchun.
12. **Har taomni alohida belgilash** (checkbox uslubi) va "Hamma taomlar tayyormi?" tasdig'i — xatoni kamaytiradi.
13. **Yangi buyurtma = ovoz + ustun "flash"i**, brauzer ovoz siyosati uchun "Ovozni yoqish" pill'i.
14. **Menejer kartasida dispatch taymeri** (2:00 da sariq, 5:00 da qizil) — ballar qoidasi bilan bir xil chegaralar, shuning uchun menejer o'z balliga ta'sirini ko'radi.
15. **Afitsant ekrani mobile-first**: pastki navigatsiya, markazda katta oltin "+" tugma, "Tayyor" bo'limida stol raqami juda katta shriftda.

## Texnik
- Barcha ro'yxat/jadval/grafiklarda skeleton, bo'sh holatda foto + matn, xatoda "Qayta urinish".
- `prefers-reduced-motion` da faqat opacity animatsiyasi qoladi; kichik ekranda video o'rniga poster.
- Ranglar kontrasti: cream (#F5EFE6) qorong'i fonda WCAG AA dan yuqori; muted matn foto ustiga overlay'siz qo'yilmaydi.
