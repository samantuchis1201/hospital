const dotenv = require('dotenv');
dotenv.config();

const env = {
  PORT: Number(process.env.PORT || 4000),
  NODE_ENV: process.env.NODE_ENV || 'development',
  JWT_SECRET: process.env.JWT_SECRET || 'valmont_dev_secret_key_2026_change_me',
  CLIENT_URL: process.env.CLIENT_URL || 'http://localhost:5173',
  SUPABASE_URL: (process.env.SUPABASE_URL || '').trim(),
  SUPABASE_SERVICE_ROLE_KEY: (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim(),
  GEMINI_API_KEY: (process.env.GEMINI_API_KEY || '').trim(),
  GEMINI_MODEL: (process.env.GEMINI_MODEL || 'gemini-2.5-flash').trim(),
  MP_ACCESS_TOKEN: (process.env.MP_ACCESS_TOKEN || '').trim(),
  RESEND_API_KEY: (process.env.RESEND_API_KEY || '').trim(),
  MAIL_FROM: process.env.MAIL_FROM || 'Hospitales Valmont <citas@valmont.mx>',
  ONLINE_DISCOUNT_PERCENT: 15,
};

env.USE_SUPABASE = Boolean(
  env.SUPABASE_URL &&
  env.SUPABASE_SERVICE_ROLE_KEY &&
  env.SUPABASE_URL.startsWith('https://')
);

module.exports = env;
