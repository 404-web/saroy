import { customAlphabet } from 'nanoid';
// Readable temporary passwords (no 0/O/1/l confusion).
export const tempPassword = customAlphabet('abcdefghjkmnpqrstuvwxyz23456789', 8);
