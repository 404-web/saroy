// Uzbek labels + badge tones for reservation statuses.
export const RES_STATUS = {
  PENDING: { label: 'Tasdiq kutilmoqda', tone: 'amber' },
  CONFIRMED: { label: 'Tasdiqlangan', tone: 'olive' },
  SEATED: { label: "O'tirishibdi", tone: 'sky' },
  COMPLETED: { label: 'Yakunlangan', tone: 'muted' },
  NO_SHOW: { label: 'Kelmadi', tone: 'terra' },
  CANCELLED: { label: 'Bekor qilingan', tone: 'terra' },
};
export const RES_ACTIVE = ['PENDING', 'CONFIRMED', 'SEATED'];
