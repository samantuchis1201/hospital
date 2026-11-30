process.env.NODE_ENV = 'test';
const request = require('supertest');
const app = require('../src/app');
const repo = require('../src/db/repository');

beforeEach(() => {
  repo.resetTestState();
});

describe('Hospitales Valmont — API REST Full-Stack', () => {
  test('GET /api/health responde correctamente', async () => {
    const res = await request(app).get('/api/health');
    expect(res.statusCode).toBe(200);
    expect(res.body.status).toBe('ok');
  });

  test('GET /api/catalog/overview devuelve 8 hospitales, 15 especialidades y 32 doctores', async () => {
    const res = await request(app).get('/api/catalog/overview?lat=19.49&lng=-99.13');
    expect(res.statusCode).toBe(200);
    expect(res.body.hospitals).toHaveLength(8);
    expect(res.body.specialties).toHaveLength(15);
    expect(res.body.doctors.length).toBeGreaterThanOrEqual(30);
    // Lindavista debe aparecer más cerca de lat 19.49, lng -99.13
    expect(res.body.hospitals[0].slug).toBe('lindavista');
  });

  test('POST /api/catalog/quote aplica 15% por pago en línea + cupón VALMONT10', async () => {
    const res = await request(app).post('/api/catalog/quote').send({
      specialty_id: 1, // Cardiología $1800 MXN
      payment_method: 'online',
      coupon_code: 'VALMONT10',
    });
    expect(res.statusCode).toBe(200);
    expect(res.body.base_price_mxn).toBe(1800);
    expect(res.body.online_discount_mxn).toBe(270);
    expect(res.body.coupon_discount_mxn).toBe(153);
    expect(res.body.total_mxn).toBe(1377);
  });

  test('POST /api/ai/triage orienta especialidad y calcula sede más cercana disponible', async () => {
    const res = await request(app).post('/api/ai/triage').send({
      message: 'Tengo tos persistente y me falta el aire al subir escaleras',
      location: { lat: 19.493, lng: -99.133 },
    });
    expect(res.statusCode).toBe(200);
    expect(res.body.recommended_specialty.slug).toBe('neumologia');
    expect(res.body.nearest_hospital.slug).toBe('lindavista');
    expect(res.body.nearest_hospital.doctors.length).toBeGreaterThan(0);
  });

  test('Flujo completo: Agendar cita -> Confirmar pago -> Login Admin -> Verificar QR y Check-in -> Descargar PDF', async () => {
    // 1. Crear cita
    const createRes = await request(app).post('/api/appointments').send({
      patient_name: 'Prueba Valmont',
      patient_email: 'prueba@valmont.mx',
      patient_phone: '5511223344',
      hospital_id: 1,
      specialty_id: 1,
      doctor_id: 1,
      date: '2026-12-14',
      time: '11:00',
      payment_method: 'online',
      coupon_code: 'SALUD2026',
    });
    expect(createRes.statusCode).toBe(201);
    const { appointment } = createRes.body;
    expect(appointment.qr_token).toMatch(/^VLM-QR-/);
    expect(createRes.body.qr_data_url).toContain('data:image/png;base64');

    // 2. Confirmar pago
    const payRes = await request(app).post('/api/payments/confirm').send({
      appointment_id: appointment.id,
      card_last4: '4242',
    });
    expect(payRes.statusCode).toBe(200);
    expect(payRes.body.appointment.payment_status).toBe('pagado');

    // 3. Login como Admin
    const loginRes = await request(app).post('/api/auth/login').send({
      email: 'admin@valmont.mx',
      password: 'Valmont2026!',
    });
    expect(loginRes.statusCode).toBe(200);
    const adminToken = loginRes.body.token;

    // 4. Escanear y verificar QR
    const verifyRes = await request(app)
      .post('/api/qr/verify')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ qr_token: appointment.qr_token });
    expect(verifyRes.statusCode).toBe(200);
    expect(verifyRes.body.valid).toBe(true);
    expect(verifyRes.body.appointment.patient_name).toBe('Prueba Valmont');

    // 5. Check-in QR
    const checkRes = await request(app)
      .post('/api/qr/checkin')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ qr_token: appointment.qr_token });
    expect(checkRes.statusCode).toBe(200);
    expect(checkRes.body.checked_in).toBe(true);

    // 6. Descargar Ticket PDF
    const pdfRes = await request(app).get(`/api/appointments/${appointment.id}/ticket`);
    expect(pdfRes.statusCode).toBe(200);
    expect(pdfRes.headers['content-type']).toContain('application/pdf');
  });
});
