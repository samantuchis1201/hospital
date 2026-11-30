const app = require('./app');
const env = require('./config/env');

app.listen(env.PORT, () => {
  console.log(`\n  Hospitales Valmont API corriendo en http://localhost:${env.PORT}`);
  console.log(`  Base de datos: ${env.USE_SUPABASE ? 'Supabase PostgreSQL' : 'Local JSON (listo sin configuración)'}`);
  console.log(`  Gemini AI:     ${env.GEMINI_API_KEY ? env.GEMINI_MODEL : 'Fallback inteligente activo (agrega GEMINI_API_KEY en .env)'}`);
  console.log(`  Mercado Pago:  ${env.MP_ACCESS_TOKEN ? 'API Live/Sandbox activa' : 'Pasarela Sandbox integrada'}\n`);
});
