import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import morgan from 'morgan';
import path from 'node:path';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { config } from './config.js';
import { UPLOAD_DIR } from './middleware/upload.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import authRoutes from './routes/auth.routes.js';
import menuRoutes from './routes/menu.routes.js';
import tablesRoutes from './routes/tables.routes.js';
import ordersRoutes from './routes/orders.routes.js';
import paymentsRoutes from './routes/payments.routes.js';
import ratingsRoutes from './routes/ratings.routes.js';
import staffRoutes from './routes/staff.routes.js';
import pointsRoutes from './routes/points.routes.js';
import analyticsRoutes from './routes/analytics.routes.js';
import hiringRoutes from './routes/hiring.routes.js';
import notificationsRoutes from './routes/notifications.routes.js';
import auditRoutes from './routes/audit.routes.js';
import demoRoutes from './routes/demo.routes.js';
import reservationsRoutes from './routes/reservations.routes.js';
import inventoryRoutes from './routes/inventory.routes.js';
import settingsRoutes from './routes/settings.routes.js';
import promosRoutes from './routes/promos.routes.js';

export function createApp() {
  const app = express();
  // Behind one hosting proxy in production (real client IP for rate limits); loopback locally/tests.
  app.set('trust proxy', config.isProd ? 1 : 'loopback');
  app.use(helmet({ contentSecurityPolicy: false, crossOriginEmbedderPolicy: false }));
  app.use(cors({ origin: config.clientUrl, credentials: true }));
  app.use(express.json({ limit: '200kb' }));
  app.use(cookieParser());
  if (!config.isTest) {
    // Log path only — never query strings or bodies (card data, passwords).
    morgan.token('path', (req) => req.originalUrl.split('?')[0]);
    app.use(morgan(':method :path :status :response-time ms'));
  }

  app.use('/uploads', express.static(UPLOAD_DIR, {
    setHeaders: (res, file) => {
      res.setHeader('Content-Disposition', `inline; filename="${path.basename(file)}"`);
      res.setHeader('X-Content-Type-Options', 'nosniff');
    },
  }));

  app.get('/api/health', (_req, res) => res.json({ ok: true, serverNow: Date.now() }));
  app.use('/api/auth', authRoutes);
  app.use('/api', menuRoutes);
  app.use('/api/tables', tablesRoutes);
  app.use('/api/orders', ordersRoutes);
  app.use('/api/payments', paymentsRoutes);
  app.use('/api/ratings', ratingsRoutes);
  app.use('/api/staff', staffRoutes);
  app.use('/api/points', pointsRoutes);
  app.use('/api/analytics', analyticsRoutes);
  app.use('/api', hiringRoutes);
  app.use('/api/notifications', notificationsRoutes);
  app.use('/api/audit', auditRoutes);
  app.use('/api/demo', demoRoutes);
  app.use('/api/reservations', reservationsRoutes);
  app.use('/api/inventory', inventoryRoutes);
  app.use('/api/settings', settingsRoutes);
  app.use('/api/promos', promosRoutes);
  app.use('/api', notFoundHandler);

  // Production: serve the built client from the same origin.
  const dist = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../client/dist');
  if (existsSync(dist)) {
    app.use(express.static(dist));
    // A missing build file must 404 — serving index.html as JS breaks lazy pages after a deploy.
    app.get('/assets/*', (_req, res) => res.status(404).end());
    app.get('*', (_req, res) => res.sendFile(path.join(dist, 'index.html')));
  }

  app.use(errorHandler);
  return app;
}
