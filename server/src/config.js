import './loadEnv.js';

export const config = {
  port: Number(process.env.API_PORT),
  clientUrl: process.env.CLIENT_URL,
  jwtSecret: process.env.JWT_SECRET,
  simulationMode: process.env.SIMULATION_MODE === 'true',
  isProd: process.env.NODE_ENV === 'production',
  isTest: process.env.NODE_ENV === 'test',
  cookieName: 'saroy_token',
  timezone: 'Asia/Tashkent',
  // Production uses Postgres (persistent); dev/tests use a SQLite file.
  isPostgres: /^postgres(ql)?:/.test(process.env.DATABASE_URL ?? ''),
};

export const ROLES = ['CUSTOMER', 'WAITER', 'CHEF', 'MANAGER', 'DIRECTOR'];
export const STAFF_ROLES = ['WAITER', 'CHEF', 'MANAGER', 'DIRECTOR'];
export const ORDER_STATUSES = ['NEW', 'CONFIRMED', 'IN_KITCHEN', 'COOKING', 'READY', 'SERVED', 'PAID', 'CANCELLED'];
export const ACTIVE_STATUSES = ['NEW', 'CONFIRMED', 'IN_KITCHEN', 'COOKING', 'READY', 'SERVED'];
export const ORDER_TYPES = ['DINE_IN', 'TAKEAWAY'];
export const TABLE_STATUSES = ['FREE', 'OCCUPIED', 'RESERVED'];
export const ZONES = ['Asosiy zal', 'VIP xona', 'Terrasa'];
export const CANDIDATE_STATUSES = ['NEW', 'REVIEWING', 'INTERVIEW', 'HIRED', 'REJECTED'];
export const SERVICE_FEE_PERCENT = 10;
