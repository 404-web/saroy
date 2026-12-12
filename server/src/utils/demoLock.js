// Public demo protection. The login page shows demo accounts with their passwords, so on a public
// deployment anyone can sign in as the director. With DEMO_LOCK=true those accounts cannot be
// broken for the next visitor (password, phone, role, active flag) and the "reset all data"
// button is disabled — real data that customers created is never wiped by a visitor.
import { staff } from '../../prisma/seed-data/staff.js';
import { forbidden } from './httpError.js';

const DEMO_PHONES = new Set(staff.map((s) => s.phone));
export const demoLockOn = () => process.env.DEMO_LOCK === 'true';
export const isDemoAccount = (user) => Boolean(user) && DEMO_PHONES.has(user.phone);

export function assertNotLockedDemo(user) {
  if (demoLockOn() && isDemoAccount(user)) {
    throw forbidden("Demo akkauntni o'zgartirib bo'lmaydi — o'z xodimingizni qo'shing va uni tahrirlang");
  }
}
