// Demo reservations around "today". `at(dayOffset, 'HH:mm')` → Tashkent time; `soon` ≈ 1 h ahead.
export const reservations = ({ at, soon, mijozId }) => [
  { guestName: 'Azizbek Karimov', phone: '+998901234567', guests: 4, startsAt: soon, status: 'CONFIRMED', table: 10, note: "Tug'ilgan kun, tortni o'zimiz olib kelamiz" },
  { guestName: 'Test Mijoz', phone: '+998900000010', guests: 2, startsAt: at(1, '19:00'), status: 'PENDING', customerId: mijozId, note: "Deraza yonidan bo'lsa" },
  { guestName: 'Lola Abdullayeva', phone: '+998935551122', guests: 6, startsAt: at(1, '20:00'), status: 'PENDING' },
  { guestName: 'Sanjar Tursunov', phone: '+998977003344', guests: 2, startsAt: at(1, '13:00'), status: 'CONFIRMED', table: 2 },
  { guestName: 'Nodira Xasanova', phone: '+998909998877', guests: 8, startsAt: at(2, '19:30'), status: 'CONFIRMED', table: 9, note: 'Korporativ kechki ovqat' },
  { guestName: "Ulug'bek Sobirov", phone: '+998946667788', guests: 3, startsAt: at(3, '18:00'), status: 'PENDING' },
  { guestName: 'Kamola Rasulova', phone: '+998915554433', guests: 2, startsAt: at(-1, '20:00'), status: 'COMPLETED', table: 4 },
  { guestName: 'Jasur Mirzayev', phone: '+998931112244', guests: 5, startsAt: at(-1, '19:00'), status: 'NO_SHOW', table: 7 },
  { guestName: 'Test Mijoz', phone: '+998900000010', guests: 3, startsAt: at(-4, '18:30'), status: 'COMPLETED', table: 6, customerId: mijozId },
  { guestName: "Malika Yo'ldosheva", phone: '+998972221133', guests: 4, startsAt: at(-2, '14:00'), status: 'CANCELLED', cancelReason: "Rejalar o'zgardi" },
];
