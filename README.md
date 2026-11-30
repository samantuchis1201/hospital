# Hospitales Valmont — Plataforma Médica Full-Stack

Sistema integral de gestión hospitalaria y reservación multi-especialidad para **Grupo Hospitalario Valmont** (8 sedes nacionales, 15 especialidades médicas y 32 especialistas).

## Características Principales
- **Frontend moderno (React 18 + Vite + React Router):** SPA responsive, accesible, con diseño editorial médico, mapa interactivo (Leaflet + Geolocation API) y clima en tiempo real por sede (Open-Meteo API).
- **Backend propio (Node.js + Express + JWT):** API REST con autenticación JWT, control de acceso basado en roles (RBAC), rate limiting, validación y modo dual (PostgreSQL/Supabase o persistencia local automática para pruebas inmediatas).
- **Asistente Médico Interactivo con Gemini API:** Triaje inteligente con contexto de base de datos y geolocalización; detecta la especialidad recomendada, calcula el hospital más cercano que cuenta con esa especialidad y ofrece botones directos para agendar con médicos disponibles o cambiar de sede.
- **Pagos en Línea en MXN + Descuentos + Cupones:** Descuento automático del **15% por pagar en línea**, validación de códigos de cupón en base de datos e integración con **Mercado Pago** (con pasarela sandbox automática cuando no hay credenciales configuradas).
- **QR 100% Funcional (Generador + Escáner con Cámara):** Cada cita emite un código QR único verificable. El panel de Doctor y Administrador incluye un escáner QR en vivo (`html5-qrcode`) para consultar datos del paciente y registrar su ingreso (*Check-in*).
- **Ticket PDF y Envío por Correo:** Generación automática de comprobante en PDF (`pdfkit`) con QR incrustado y desglose de descuentos, descargable en cualquier momento y enviado por correo vía **Resend API**.
- **4 Portales Privados (botón único de Iniciar Sesión):**
  - **Paciente:** Citas, descarga de QR y Ticket PDF, reprogramación/cancelación e historial clínico.
  - **Doctor:** KPIs de pacientes, hospitales y horarios asignados, expedientes clínicos, consultas y escáner QR.
  - **Administrador:** Dashboard analítico con gráficas (`recharts`), escáner QR de recepción, gestión de citas y CRUD de cupones de descuento.
  - **Proveedor:** Inventario por hospital, alertas de stock bajo/agotado, actualización de existencias y exportación a CSV.

---

## Instalación Rápida (Local — Funciona en 2 minutos)

Requisitos: **Node.js 18+** instalado.

### 1. Instalar y correr el Backend
```bash
cd server
cp .env.example .env
npm install
npm run dev
```
El servidor iniciará en `http://localhost:4000`.
> **Modo inmediato:** Si todavía no pegas tus llaves de Supabase, Gemini o Mercado Pago en `.env`, la plataforma funciona al 100% usando la base de datos local autogenerada (`server/data/valmont_db.json`) y respuestas sandbox para que puedas probar todo de inmediato.

### 2. Instalar y correr el Frontend
En otra terminal:
```bash
cd client
cp .env.example .env
npm install
npm run dev
```
Abre `http://localhost:5173`.

---

## Configurar APIs Reales (Opcional / Producción)

Edita `server/.env`:
1. **Gemini API (Gratis en Google AI Studio):**
   - Crea tu API Key en https://aistudio.google.com/apikey
   - Pégala en `GEMINI_API_KEY=...`
2. **Supabase (PostgreSQL):**
   - Abre el **SQL Editor** de tu proyecto en Supabase y ejecuta `sql/01_schema.sql` y después `sql/02_seed.sql`.
   - En `Project Settings > API`, copia tu URL y tu `service_role` key en `SUPABASE_URL` y `SUPABASE_SERVICE_ROLE_KEY`.
3. **Mercado Pago (Sandbox):**
   - Crea una aplicación de prueba en https://www.mercadopago.com.mx/developers
   - Pega tu `TEST-...` Access Token en `MP_ACCESS_TOKEN=...`
4. **Resend (Envío real de correos con Ticket PDF):**
   - Crea una API Key en https://resend.com y pégala en `RESEND_API_KEY=...`

---

## Cuentas de Demostración (Roles)
Todas utilizan la contraseña **`Valmont2026!`** (también disponibles con 1 clic en la pantalla de Login):
- **Paciente:** `paciente@valmont.mx`
- **Doctor:** `dra.mendoza@valmont.mx`
- **Administrador:** `admin@valmont.mx`
- **Proveedor:** `proveedor@valmont.mx`

## Cupones de Descuento de Prueba
- `VALMONT10` (10% adicional)
- `BIENVENIDA15` (15% adicional)
- `SALUD2026` ($250 MXN de descuento fijo)
- `VIP20` (20% adicional)

---

## Pruebas Automatizadas
```bash
# Pruebas del backend (Jest + Supertest)
cd server && npm test

# Pruebas del frontend (Vitest + React Testing Library)
cd client && npm test
```

## Despliegue en Producción
- **Backend:** Sube la carpeta `server/` a **Render** o **Railway** con las variables de `.env`.
- **Frontend:** Sube la carpeta `client/` a **Vercel** configurando `VITE_API_URL=https://tu-backend.onrender.com/api`.
