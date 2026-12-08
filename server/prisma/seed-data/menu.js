// 7 categories, 45 dishes. Image files live in client/public/media/food/<slug>.webp
export const categories = [
  { name: 'Milliy taomlar', slug: 'milliy-taomlar' },
  { name: "Sho'rvalar", slug: 'shorvalar' },
  { name: 'Kaboblar va grill', slug: 'kaboblar' },
  { name: 'Salatlar', slug: 'salatlar' },
  { name: 'Somsa va non', slug: 'somsa-va-non' },
  { name: 'Desertlar', slug: 'desertlar' },
  { name: 'Ichimliklar', slug: 'ichimliklar' },
];

// [category, slug, name, price, unit, weight, prepMinutes, flags, description]
const P = 'popular';
const S = 'spicy';
const V = 'vegetarian';

const rows = [
  ['milliy-taomlar', 'osh-toshkent', 'Toshkent oshi', 45000, 'porsiya', '350 g', 8, [P], "Qozonda damlangan devzira guruch, sariq sabzi va yumshoq qo'y go'shti. Bedana tuxumi va qazi bilan tortiladi."],
  ['milliy-taomlar', 'toy-oshi', "To'y oshi", 48000, 'porsiya', '350 g', 8, [P], "Katta to'ylardagidek mo'l go'shtli, no'xat va mayizli bayramona osh."],
  ['milliy-taomlar', 'samarqand-oshi', 'Samarqand oshi', 47000, 'porsiya', '350 g', 8, [], "Guruch ustida alohida pishgan go'sht va sabzi — Samarqandcha qatlamli usulda."],
  ['milliy-taomlar', 'lagmon', "Lag'mon", 38000, 'porsiya', '400 g', 15, [P], "Qo'lda cho'zilgan xamir, mol go'shti va sabzavotli quyuq sous bilan."],
  ['milliy-taomlar', 'qovurma-lagmon', "Qovurma lag'mon", 40000, 'porsiya', '350 g', 15, [S], "Vokda yuqori olovda qovurilgan lag'mon, achchiq qalampir va sarimsoq bilan."],
  ['milliy-taomlar', 'manti', 'Manti (5 dona)', 35000, 'dona', '5 dona', 20, [P], "Bug'da pishgan nozik xamir ichida qiyma go'sht va piyoz. Qatiq bilan tortiladi."],
  ['milliy-taomlar', 'chuchvara', 'Chuchvara', 32000, 'porsiya', '300 g', 15, [], "Mayda, qo'lda tugilgan chuchvara — qaynoq sho'rva va ko'katlar bilan."],
  ['milliy-taomlar', 'dimlama', 'Dimlama', 42000, 'porsiya', '400 g', 18, [], "O'z sharbatida sekin dimlangan go'sht, kartoshka, karam va mavsumiy sabzavotlar."],
  ['milliy-taomlar', 'norin', 'Norin', 40000, 'porsiya', '300 g', 10, [], "Ingichka kesilgan uy xamiri va qazi — sovuq holda, sho'rva bilan beriladi."],
  ['milliy-taomlar', 'qozon-kabob', 'Qozon kabob', 55000, 'porsiya', '350 g', 20, [], "Qozonda tillarang qovurilgan qo'y go'shti va kartoshka, ustidan piyoz halqalari."],

  ['shorvalar', 'qoy-shorva', "Qo'y go'shtli sho'rva", 30000, 'porsiya', '400 ml', 10, [P], "Tiniq sho'rva, katta bo'lak qo'y go'shti, kartoshka va sabzi. Ko'katlar bilan."],
  ['shorvalar', 'mastava', 'Mastava', 28000, 'porsiya', '400 ml', 10, [], "Guruchli quyuq sho'rva, qatiq va yangi ko'katlar bilan tortiladi."],
  ['shorvalar', 'moshxorda', "Moshxo'rda", 27000, 'porsiya', '400 ml', 10, [V], "Mosh va guruchdan tayyorlangan to'yimli, xushbo'y sho'rva."],
  ['shorvalar', 'chuchvara-shorva', "Chuchvara sho'rva", 30000, 'porsiya', '400 ml', 12, [], "Issiq sho'rvadagi mayda chuchvaralar, qatiq va ko'k piyoz bilan."],
  ['shorvalar', 'qoziqorin-krem-shorva', "Qo'ziqorinli krem-sho'rva", 34000, 'porsiya', '300 ml', 12, [V], "Qaymoqli qo'ziqorin sho'rvasi, qarsildoq krutonlar bilan."],

  ['kaboblar', 'qoy-shashlik', "Qo'y go'shti shashlik", 28000, 'six', '1 six', 15, [P], "Ko'mir olovida pishgan sersuv qo'y go'shti, marinadlangan piyoz bilan."],
  ['kaboblar', 'mol-shashlik', "Mol go'shti shashlik", 26000, 'six', '1 six', 15, [], "Yumshoq mol go'shti, ziravorli marinadda bir kecha saqlangan."],
  ['kaboblar', 'jigar-kabob', 'Jigar kabob', 22000, 'six', '1 six', 12, [], "Dumba bilan almashtirib tizilgan yangi jigar — olovda tez pishiriladi."],
  ['kaboblar', 'lula-kabob', 'Lula kabob', 25000, 'six', '1 six', 14, [S], "Qo'lda qiyma qilingan go'sht, zira va achchiq qalampir bilan."],
  ['kaboblar', 'tovuq-qanotlari', 'Tovuq qanotlari', 34000, 'dona', '6 dona', 16, [], "Grilda qizartirilgan qanotlar, asal-sarimsoqli sous bilan."],
  ['kaboblar', 'ribay-steyk', 'Ribay steyk', 145000, 'porsiya', '300 g', 22, [], "Marmar mol go'shtidan steyk, rozmarin moyi va grillangan sabzavotlar bilan."],

  ['salatlar', 'achchiq-chuchuk', 'Achchiq-chuchuk', 18000, 'porsiya', '250 g', 5, [V, S], "Yupqa to'g'ralgan pomidor, piyoz va achchiq qalampir — osh uchun eng yaxshi hamroh."],
  ['salatlar', 'toshkent-salati', 'Toshkent salati', 32000, 'porsiya', '250 g', 7, [], "Mol go'shti, ko'k turp, qovurilgan piyoz va tuxum — mayonezli klassika."],
  ['salatlar', 'sezar-salati', 'Sezar salati', 42000, 'porsiya', '280 g', 8, [], "Grillangan tovuq, romen bargi, parmezan va qarsildoq krutonlar."],
  ['salatlar', 'grek-salati', 'Grek salati', 38000, 'porsiya', '280 g', 7, [V], "Bodring, pomidor, zaytun, feta pishlog'i va zaytun moyi."],
  ['salatlar', 'olivye', 'Olivye', 30000, 'porsiya', '250 g', 6, [], "Bayramona olivye: kartoshka, tuxum, bodring, no'xat va go'sht."],

  ['somsa-va-non', 'tandir-somsa', 'Tandir somsa', 12000, 'dona', '1 dona', 12, [P], "Tandirda yopilgan varaqi xamir, ichida sersuv qiyma va piyoz."],
  ['somsa-va-non', 'qovoqli-somsa', 'Qovoqli somsa', 10000, 'dona', '1 dona', 12, [V], "Shirin qovoq va piyozli tandir somsa — kuz ta'mi."],
  ['somsa-va-non', 'patir-non', 'Patir non', 10000, 'dona', '1 dona', 3, [V], "Qaymoq qo'shib qorilgan, tandirdan endi uzilgan yumshoq patir."],
  ['somsa-va-non', 'obi-non', 'Obi non', 6000, 'dona', '1 dona', 2, [V], "An'anaviy tandir noni — har bir dasturxonning ko'rki."],

  ['desertlar', 'napoleon', 'Napoleon', 28000, 'dona', "1 bo'lak", 4, [], "Yupqa qatlamli xamir va vanilli qaymoq kremi."],
  ['desertlar', 'medovik', 'Medovik', 26000, 'dona', "1 bo'lak", 4, [P], "Asalli korjlar va smetana kremi — uy usulida."],
  ['desertlar', 'chak-chak', 'Chak-chak', 22000, 'porsiya', '150 g', 3, [], "Asal sharbatiga botirilgan qarsildoq xamir bo'laklari."],
  ['desertlar', 'paxlava', 'Paxlava', 24000, 'porsiya', '150 g', 3, [], "Yong'oq va asal bilan qatlamlangan yupqa xamir."],
  ['desertlar', 'muzqaymoq', 'Muzqaymoq (3 shar)', 20000, 'porsiya', '3 shar', 3, [], "Vanil, shokolad va pista ta'mli uch shar muzqaymoq."],

  ['ichimliklar', 'kok-choy', "Ko'k choy", 8000, 'choynak', 'choynak', 3, [P], "Xushbo'y ko'k choy, chinni choynakda."],
  ['ichimliklar', 'qora-choy-limon', 'Qora choy limon bilan', 10000, 'choynak', 'choynak', 3, [], "Kuchli qora choy, limon bo'laklari bilan."],
  ['ichimliklar', 'uy-kompoti', 'Uy kompoti', 15000, 'porsiya', '1 l', 2, [], "Quritilgan mevalardan uy usulida qaynatilgan kompot."],
  ['ichimliklar', 'ayron', 'Ayron', 12000, 'stakan', '0.4 l', 2, [], "Sovuq, ko'pikli ayron — kabob bilan ideal."],
  ['ichimliklar', 'limonad-yalpiz', 'Limonad (yalpizli)', 25000, 'stakan', '0.4 l', 4, [], "Yangi siqilgan limon, yalpiz va muz."],
  ['ichimliklar', 'espresso', 'Espresso', 18000, 'stakan', '30 ml', 3, [], "Quyuq va xushbo'y espresso."],
  ['ichimliklar', 'kapuchino', 'Kapuchino', 25000, 'stakan', '250 ml', 4, [], "Espresso, issiq sut va mayin sut ko'pigi."],
  ['ichimliklar', 'apelsin-fresh', 'Apelsin fresh', 30000, 'stakan', '0.3 l', 4, [], "Buyurtma bo'yicha siqiladigan apelsin sharbati."],
  ['ichimliklar', 'mineral-suv', 'Mineral suv', 8000, 'dona', '0.5 l', 1, [], 'Gazli yoki gazsiz mineral suv.'],
  ['ichimliklar', 'anor-sharbati', 'Anor sharbati', 28000, 'stakan', '0.3 l', 4, [], "Yangi siqilgan anor sharbati — vitaminlarga boy."],
];

export const dishes = rows.map(([category, slug, name, price, unit, weight, prepMinutes, flags, description]) => ({
  category,
  slug,
  name,
  price,
  unit,
  weight,
  prepMinutes,
  description,
  imageUrl: `/media/food/${slug}.webp`,
  isPopular: flags.includes(P),
  isSpicy: flags.includes(S),
  isVegetarian: flags.includes(V),
}));
