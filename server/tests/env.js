// Separate SQLite file for tests; must run before any app module loads.
process.env.NODE_ENV = 'test';
process.env.DATABASE_URL = 'file:./test.db';
process.env.SIMULATION_MODE = 'true';
