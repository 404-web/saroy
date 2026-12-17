import { z } from 'zod';
import { ORDER_TYPES, TABLE_STATUSES, ZONES, CANDIDATE_STATUSES } from '../config.js';

const phone = z.string().trim().regex(/^\+998\d{9}$/, "Telefon raqami +998XXXXXXXXX ko'rinishida bo'lsin");
const password = z.string().min(6, "Parol kamida 6 ta belgidan iborat bo'lsin").max(100);
const name = z.string().trim().min(2, 'Ismni kiriting').max(80);
const reason = z.string().trim().min(5, 'Sababni yozing (kamida 5 ta belgi)').max(200, 'Sabab juda uzun');
const id = z.coerce.number().int().positive();
const price = z.coerce.number().int().positive('Narx musbat bo\'lsin').max(10_000_000, 'Narx juda katta');
const boolish = z.preprocess((x) => (x === 'true' ? true : x === 'false' ? false : x), z.boolean());
const optStr = (max) => z.string().trim().max(max).optional().nullable().transform((v) => v || null);

// Tip: up to 1 000 000 so'm, optional (0 by default).
const tip = z.coerce.number().int().min(0, "Choy puli manfiy bo'lmaydi").max(1_000_000, 'Choy puli juda katta').default(0);

const promoSchema = z.object({
  code: z.string().trim().regex(/^[A-Za-z0-9_-]{3,20}$/, "Kod 3–20 ta lotin harf/raqam bo'lsin"),
  kind: z.enum(['PERCENT', 'FIXED']),
  value: z.coerce.number().int().positive('Qiymat musbat bo\'lsin'),
  minSubtotal: z.coerce.number().int().min(0).default(0),
  maxUses: z.coerce.number().int().min(1).nullable().optional(),
  validUntil: z.coerce.date().nullable().optional(),
}).refine((p) => p.kind !== 'PERCENT' || p.value <= 50, { message: 'Foiz 1–50 oralig\'ida', path: ['value'] })
  .refine((p) => p.kind !== 'FIXED' || p.value <= 1_000_000, { message: "Chegirma 1 000 000 so'mdan oshmasin", path: ['value'] });

export const v = {
  register: z.object({ fullName: name, phone, password }),
  login: z.object({ phone, password: z.string().min(1, 'Parolni kiriting') }),
  updateMe: z.object({ fullName: name.optional(), avatarUrl: optStr(300) }),
  changePassword: z.object({ oldPassword: z.string().min(1), newPassword: password }),

  menuQuery: z.object({ category: z.string().optional(), search: z.string().max(60).optional(), popular: z.string().optional() }),
  menuItem: z.object({
    categoryId: id,
    name: z.string().trim().min(2).max(80),
    description: z.string().trim().min(5, 'Tavsif yozing').max(400),
    price,
    unit: z.string().trim().max(20).default('porsiya'),
    weight: optStr(20),
    imageUrl: z.string().trim().min(1, 'Rasm kerak').max(300),
    prepMinutes: z.coerce.number().int().min(1).max(120),
    isAvailable: boolish.optional(),
    isPopular: boolish.optional(),
    isSpicy: boolish.optional(),
    isVegetarian: boolish.optional(),
  }),
  availability: z.object({ isAvailable: z.boolean() }),
  category: z.object({ name: z.string().trim().min(2).max(60), imageUrl: z.string().trim().min(1).max(300), sortOrder: z.coerce.number().int().optional() }),
  reorder: z.object({ ids: z.array(id).min(1) }),

  table: z.object({ number: z.coerce.number().int().min(1).max(999), seats: z.coerce.number().int().min(1).max(30), zone: z.enum(ZONES) }),
  tableStatus: z.object({ status: z.enum(TABLE_STATUSES) }),

  createOrder: z.object({
    type: z.enum(ORDER_TYPES),
    tableId: id.optional().nullable(),
    items: z.array(z.object({
      menuItemId: id,
      quantity: z.coerce.number().int().min(1, 'Miqdor 1 dan kam bo\'lmasin').max(50, 'Miqdor 50 dan oshmasin'),
      note: optStr(200),
    })).min(1, "Savat bo'sh"),
    note: optStr(200),
    guestName: optStr(60),
    fromQr: z.boolean().optional(),
    promoCode: z.string().trim().max(30).optional().nullable().transform((x) => x || null),
  }),
  orderItems: z.object({
    items: z.array(z.object({ menuItemId: id, quantity: z.coerce.number().int().min(1).max(50), note: optStr(200) })).min(1),
  }),
  waiter: z.object({ waiterId: id }),
  itemStatus: z.object({ itemStatus: z.enum(['WAITING', 'COOKING', 'READY']) }),
  cancel: z.object({ reason }),
  ordersQuery: z.object({
    status: z.string().optional(), from: z.string().optional(), to: z.string().optional(),
    waiterId: z.coerce.number().optional(), chefId: z.coerce.number().optional(),
    page: z.coerce.number().int().min(1).default(1), limit: z.coerce.number().int().min(1).max(100).default(20),
  }),

  cash: z.object({ orderId: id, cashGiven: z.coerce.number().int().min(0).max(100_000_000), tip }),
  card: z.object({
    orderId: id,
    cardNumber: z.string().trim().min(12).max(23),
    holder: z.string().trim().regex(/^[A-Za-z][A-Za-z .'-]{1,40}$/, 'Karta egasini lotin harflarida yozing'),
    expMonth: z.coerce.number().int(),
    expYear: z.coerce.number().int(),
    cvv: z.string().trim(),
    tip,
  }),

  settings: z.object({
    restaurantName: z.string().trim().min(2, 'Restoran nomini kiriting').max(40).optional(),
    slogan: z.string().trim().max(80).optional(),
    phone: z.string().trim().max(30).optional(),
    address: z.string().trim().max(120).optional(),
    serviceFeePercent: z.coerce.number().int().min(0, 'Xizmat haqi 0–25%').max(25, 'Xizmat haqi 0–25%').optional(),
  }),
  promoCheck: z.object({ code: z.string().trim().min(1, 'Promokodni kiriting').max(30), subtotal: z.coerce.number().int().min(0) }),
  promo: promoSchema,
  promoUpdate: z.object({ isActive: z.boolean().optional(), maxUses: z.coerce.number().int().min(1).nullable().optional(), validUntil: z.coerce.date().nullable().optional() }),
  paymentsQuery: z.object({
    from: z.string().optional(), to: z.string().optional(), method: z.enum(['CASH', 'CARD']).optional(),
    page: z.coerce.number().int().min(1).default(1), limit: z.coerce.number().int().min(1).max(200).default(50),
  }),

  rating: z.object({
    orderId: id, foodStars: z.coerce.number().int().min(1).max(5), serviceStars: z.coerce.number().int().min(1).max(5), comment: optStr(300),
  }),

  staffCreate: z.object({ fullName: name, phone, role: z.enum(['WAITER', 'CHEF', 'MANAGER', 'DIRECTOR']) }),
  staffUpdate: z.object({ fullName: name.optional(), phone: phone.optional(), role: z.enum(['WAITER', 'CHEF', 'MANAGER', 'DIRECTOR']).optional(), isActive: z.boolean().optional() }),

  manualPoints: z.object({
    userId: id, points: z.coerce.number().int().min(1, 'Ball 1 dan 50 gacha').max(50, 'Ball 1 dan 50 gacha'), type: z.enum(['BONUS', 'PENALTY']), reason,
  }),
  pointsQuery: z.object({ period: z.enum(['today', 'week', 'month', 'all']).default('month'), role: z.enum(['WAITER', 'CHEF', 'MANAGER']).optional() }),

  vacancy: z.object({
    title: z.string().trim().min(3).max(80), role: z.enum(['WAITER', 'CHEF', 'MANAGER', 'OTHER']),
    salaryFrom: price, salaryTo: price, schedule: z.string().trim().min(2).max(60),
    description: z.string().trim().min(10).max(1000), requirements: z.string().trim().min(3).max(1000),
    imageUrl: z.string().trim().min(1).max(300), isOpen: boolish.optional(),
  }),
  apply: z.object({
    fullName: name, phone, age: z.coerce.number().int().min(16, 'Yosh 16 dan katta bo\'lsin').max(70).optional(),
    experienceYears: z.coerce.number().int().min(0).max(50).default(0), about: optStr(1000),
  }),
  candidate: z.object({
    vacancyId: id, fullName: name, phone, age: z.coerce.number().int().min(16).max(70).optional().nullable(),
    experienceYears: z.coerce.number().int().min(0).max(50).default(0), about: optStr(1000),
    profileUrl: z.string().trim().url("Havola noto'g'ri").max(300).optional().or(z.literal('')).transform((v) => v || null),
    source: z.enum(['WEB_SEARCH', 'MANUAL']).default('MANUAL'),
  }),
  candidateUpdate: z.object({
    status: z.enum(CANDIDATE_STATUSES).optional(), directorNote: optStr(2000),
    interviewAt: z.string().datetime({ offset: true }).optional().nullable().or(z.string().regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/)),
  }),
  reservation: z.object({
    guestName: name, phone,
    guests: z.coerce.number().int().min(1, "Kamida 1 kishi").max(30, "Ko'pi bilan 30 kishi"),
    startsAt: z.string().datetime({ offset: true, message: "Sana noto'g'ri" }),
    note: optStr(200),
  }),
  slotsQuery: z.object({ date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Sana noto'g'ri"), guests: z.coerce.number().int().min(1).max(30).default(2) }),
  reservationsQuery: z.object({ date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(), status: z.string().optional() }),
  reservationConfirm: z.object({ tableId: id }),
  reservationStatus: z.object({ status: z.enum(["SEATED", "COMPLETED", "NO_SHOW", "CANCELLED"]), reason: optStr(200) }),

  ingredient: z.object({
    name: z.string().trim().min(2).max(60), unit: z.enum(["kg", "l", "dona"]),
    stock: z.coerce.number().min(0).max(100000), minStock: z.coerce.number().min(0).max(100000),
    costPerUnit: z.coerce.number().int().min(0).max(10_000_000),
  }),
  stockMove: z.object({
    type: z.enum(["IN", "WASTE", "ADJUST"]),
    amount: z.coerce.number().min(0, "Miqdor manfiy bo'lmasin").max(100000),
    note: optStr(200),
  }).refine((d) => d.type === "ADJUST" || d.amount > 0, { message: "Miqdorni kiriting", path: ["amount"] }),
  recipe: z.object({ items: z.array(z.object({ ingredientId: id, amount: z.coerce.number().positive().max(100) })).max(30) }),

  hire: z.object({ role: z.enum(['WAITER', 'CHEF', 'MANAGER']), phone: phone.optional() }),
};
