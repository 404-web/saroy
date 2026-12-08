export const tables = [
  ...[2, 2, 4, 4, 4, 6, 6, 8].map((seats, i) => ({ number: i + 1, seats, zone: 'Asosiy zal' })),
  ...[8, 10, 12].map((seats, i) => ({ number: 9 + i, seats, zone: 'VIP xona' })),
  ...[2, 4, 4, 6].map((seats, i) => ({ number: 12 + i, seats, zone: 'Terrasa' })),
];
