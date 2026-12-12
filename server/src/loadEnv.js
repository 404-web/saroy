// Loads server/.env if present (Node >= 20.6 has process.loadEnvFile) and applies dev defaults.
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const envFile = path.join(root, '.env');
if (existsSync(envFile) && typeof process.loadEnvFile === 'function') process.loadEnvFile(envFile);

const defaults = {
  API_PORT: '4000',
  // Render sets RENDER_EXTERNAL_URL; client and API share that origin in production.
  CLIENT_URL: process.env.RENDER_EXTERNAL_URL || 'http://localhost:5173',
  JWT_SECRET: 'saroy-dev-only-secret-change-in-production-2026',
  DATABASE_URL: 'file:./dev.db',
  SIMULATION_MODE: 'true',
};
for (const [k, v] of Object.entries(defaults)) if (!process.env[k]) process.env[k] = v;

// Hosts (Render, Railway…) assign the public port via PORT.
if (process.env.NODE_ENV === 'production' && process.env.PORT) process.env.API_PORT = process.env.PORT;
if (process.env.NODE_ENV === 'production' && process.env.JWT_SECRET === defaults.JWT_SECRET) {
  throw new Error('JWT_SECRET must be set in production');
}
