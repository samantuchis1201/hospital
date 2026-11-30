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

app.use(helmet({ crossOriginResourcePolicy: false }));
app.use(cors({ origin: true, credentials: true }));
app.use(express.json({ limit: '2mb' }));

if (env.NODE_ENV !== 'test') {
  app.use('/api/', rateLimit({ windowMs: 15 * 60 * 1000, max: 400 }));
}

app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'Hospitales Valmont API',
    database_mode: env.USE_SUPABASE ? 'supabase-postgres' : 'local-json-storage',
    gemini_enabled: Boolean(env.GEMINI_API_KEY),
    mercadopago_live: Boolean(env.MP_ACCESS_TOKEN),
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/catalog', catalogRoutes);
app.use('/api/appointments', appointmentsRoutes);
app.use('/api/payments', paymentsRoutes);
app.use('/api/qr', qrRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/portal', portalRoutes);
app.use('/api/admin', adminRoutes);

app.use((_req, res) => res.status(404).json({ error: 'Endpoint no encontrado.' }));
app.use(errorHandler);

module.exports = app;
