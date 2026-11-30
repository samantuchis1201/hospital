const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const env = require('./config/env');
const errorHandler = require('./middlewares/errorHandler');

const authRoutes = require('./routes/auth.routes');
const catalogRoutes = require('./routes/catalog.routes');
const appointmentsRoutes = require('./routes/appointments.routes');
const paymentsRoutes = require('./routes/payments.routes');
const qrRoutes = require('./routes/qr.routes');
const aiRoutes = require('./routes/ai.routes');
const portalRoutes = require('./routes/portal.routes');
const adminRoutes = require('./routes/admin.routes');

const app = express();

const allowedOrigins = [
  env.CLIENT_URL,
  'http://localhost:5173',
  'http://127.0.0.1:5173',
]
  .filter(Boolean)
  .map((url) => url.replace(/\/+$/, ''));

app.use(helmet({ crossOriginResourcePolicy: false }));
app.use(
  cors({
    origin(origin, callback) {
      if (!origin) return callback(null, true);
      const cleanOrigin = origin.replace(/\/+$/, '');
      if (allowedOrigins.includes(cleanOrigin)) {
        return callback(null, true);
      }
      return callback(new Error(`Origen no permitido por CORS: ${origin}`));
    },
    credentials: true,
  })
);
app.use(express.json({ limit: '2mb' }));

if (env.NODE_ENV !== 'test') {
  app.use('/api/', rateLimit({ windowMs: 15 * 60 * 1000, max: 400 }));
}

const healthHandler = (_req, res) => {
  res.json({
    status: 'ok',
    service: 'Hospitales Valmont API',
    database_mode: env.USE_SUPABASE ? 'supabase-postgres' : 'local-json-storage',
    gemini_enabled: Boolean(env.GEMINI_API_KEY),
    mercadopago_live: Boolean(env.MP_ACCESS_TOKEN),
  });
};

app.get('/api/health', healthHandler);
app.get('/health', healthHandler);

const mountRoutes = (prefix = '') => {
  app.use(`${prefix}/auth`, authRoutes);
  app.use(`${prefix}/catalog`, catalogRoutes);
  app.use(`${prefix}/appointments`, appointmentsRoutes);
  app.use(`${prefix}/payments`, paymentsRoutes);
  app.use(`${prefix}/qr`, qrRoutes);
  app.use(`${prefix}/ai`, aiRoutes);
  app.use(`${prefix}/portal`, portalRoutes);
  app.use(`${prefix}/admin`, adminRoutes);
};

mountRoutes('/api');
mountRoutes('');

app.use((_req, res) => res.status(404).json({ error: 'Endpoint no encontrado.' }));
app.use(errorHandler);

module.exports = app;
