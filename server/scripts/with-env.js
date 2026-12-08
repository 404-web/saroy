// Runs a CLI (prisma) with the same env defaults as src/config.js,
// so `.env` is optional for local development.
import { spawnSync } from 'node:child_process';
import '../src/loadEnv.js';

const [cmd, ...args] = process.argv.slice(2);
const res = spawnSync(cmd, args, { stdio: 'inherit', shell: true, env: process.env });
process.exit(res.status ?? 1);
