// Restaurant settings (white-label): a buyer renames the restaurant, changes the slogan,
// contacts and service fee without touching code. Stored as key/value rows in `Setting`.
import { prisma } from '../db.js';

export const DEFAULT_SETTINGS = {
  restaurantName: 'Saroy',
  slogan: "Har bir taomda — saroy ta'mi",
  phone: '+998 71 200 00 00',
  address: "Toshkent sh., Amir Temur ko'chasi, 108",
  serviceFeePercent: 10,
  currency: "so'm",
};

const NUMERIC = new Set(['serviceFeePercent']);
let cache = null;

const parse = (key, value) => (NUMERIC.has(key) ? Number(value) : value);

export async function getSettings() {
  if (cache) return cache;
  const rows = await prisma.setting.findMany();
  const fromDb = Object.fromEntries(
    rows.filter((r) => r.key in DEFAULT_SETTINGS).map((r) => [r.key, parse(r.key, r.value)]),
  );
  cache = { ...DEFAULT_SETTINGS, ...fromDb };
  return cache;
}

export async function updateSettings(patch) {
  const entries = Object.entries(patch).filter(([k, v]) => k in DEFAULT_SETTINGS && v !== undefined);
  await prisma.$transaction(
    entries.map(([key, value]) =>
      prisma.setting.upsert({ where: { key }, create: { key, value: String(value) }, update: { value: String(value) } }),
    ),
  );
  cache = null;
  return getSettings();
}

// Seed and "reset data" rewrite the table directly — they call this so nobody reads stale values.
export const clearSettingsCache = () => {
  cache = null;
};
