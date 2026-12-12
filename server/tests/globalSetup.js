import { execSync } from 'node:child_process';

export default function setup() {
  const url = process.env.TEST_DATABASE_URL || 'file:./test.db';
  const pg = url.startsWith('postgres');
  if (pg) execSync('node scripts/pg-schema.js', { stdio: 'ignore' });
  execSync(`npx prisma db push --skip-generate${pg ? ' --schema prisma/schema.pg.prisma' : ''}`, {
    stdio: 'ignore',
    env: { ...process.env, DATABASE_URL: url },
  });
}
