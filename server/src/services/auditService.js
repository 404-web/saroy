import { prisma } from '../db.js';

export const AUDIT_LABELS = {
  LOGIN: 'Tizimga kirdi',
  LOGOUT: 'Tizimdan chiqdi',
  REGISTER: "Ro'yxatdan o'tdi",
  ORDER_CREATED: 'Buyurtma yaratdi',
  ORDER_EDITED: 'Buyurtmani tahrirladi',
  ORDER_SENT_TO_KITCHEN: 'Oshxonaga yubordi',
  ORDER_WAITER_REASSIGNED: 'Afitsantni almashtirdi',
  ORDER_COOKING_STARTED: 'Tayyorlashni boshladi',
  ORDER_READY: 'Tayyor deb belgiladi',
  ORDER_SERVED: 'Yetkazildi deb belgiladi',
  ORDER_CANCELLED: 'Buyurtmani bekor qildi',
  PAYMENT_CASH: "Naqd to'lov qabul qildi",
  PAYMENT_CARD: "Karta to'lovi",
  MENU_CREATED: "Taom qo'shdi",
  MENU_UPDATED: 'Taomni tahrirladi',
  MENU_AVAILABILITY: "Taom mavjudligini o'zgartirdi",
  MENU_DELETED: "Taomni o'chirdi",
  CATEGORY_CHANGED: "Kategoriyani o'zgartirdi",
  TABLE_CHANGED: "Stolni o'zgartirdi",
  STAFF_CREATED: "Xodim qo'shdi",
  STAFF_UPDATED: 'Xodimni tahrirladi',
  STAFF_PASSWORD_RESET: 'Parolni tikladi',
  POINTS_MANUAL: 'Qo\'lda ball berdi',
  VACANCY_CHANGED: "Vakansiyani o'zgartirdi",
  CANDIDATE_CREATED: "Nomzod qo'shdi",
  CANDIDATE_STATUS: "Nomzod holatini o'zgartirdi",
  CANDIDATE_HIRED: 'Nomzodni ishga oldi',
  RESERVATION_CREATED: "Bron qo'shdi",
  RESERVATION_CONFIRMED: "Bronni tasdiqladi",
  RESERVATION_SEATED: "Bron mehmonlarini o'tqazdi",
  RESERVATION_COMPLETED: "Bronni yakunladi",
  RESERVATION_NO_SHOW: "Bron: mehmon kelmadi",
  RESERVATION_CANCELLED: "Bronni bekor qildi",
  STOCK_MOVEMENT: "Omborda harakat",
  INGREDIENT_CHANGED: "Mahsulotni o'zgartirdi",
  RECIPE_CHANGED: "Retseptni o'zgartirdi",
  DEMO_START: 'Simulyatsiyani boshladi',
  DEMO_STOP: "Simulyatsiyani to'xtatdi",
  DEMO_RESET: "Ma'lumotlarni qayta tikladi",
};

export function logAudit(userId, action, entity, entityId = null, meta = null, at) {
  return prisma.auditLog
    .create({
      data: {
        userId: userId ?? null,
        action,
        entity,
        entityId,
        meta: meta ? JSON.stringify(meta) : null,
        ...(at ? { createdAt: at } : {}),
      },
    })
    .catch((err) => console.error('[audit]', err.message)); // audit must never break the main action
}
