import { PrismaClient } from '@prisma/client';
import './config.js';

const globalForPrisma = globalThis;
export const prisma = globalForPrisma.__saroyPrisma ?? new PrismaClient();
if (!globalForPrisma.__saroyPrisma) globalForPrisma.__saroyPrisma = prisma;
