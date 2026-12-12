// Separate database for tests; must run before any app module loads.
// Default: SQLite file. TEST_DATABASE_URL=postgresql://… runs the same suite on Postgres (production engine).
process.env.NODE_ENV = 'test';
process.env.DATABASE_URL = process.env.TEST_DATABASE_URL || 'file:./test.db';
process.env.SIMULATION_MODE = 'true';
