const express = require('express');
const repo = require('../db/repository');
const { optionalAuth, authenticate } = require('../middlewares/auth');
const { calculateQuote } = require('../services/pricing');
const { createPaymentPreference } = require('../services/mercadopago');
const { generateQRDataUrl, generateTicketPdfBuffer } = require('../services/qrAndPdf');
const { sendTicketEmail } = require('../services/mailer');

const router = express.Router();

// Crear cita + cotización + preferencia Mercado Pago + QR
router.post('/', optionalAuth, async (req, res, next) => {
  try {
    const {
      patient_name,
      patient_email,
      patient_phone,
      hospital_id,
      specialty_id,
      doctor_id,
      date,
      time,
      notes = '',
      payment_method = 'online',
      coupon_code = '',
    } = req.body || {};

    if (!patient_name || !patient_email || !patient_phone || !hospital_id || !specialty_id || !doctor_id || !date || !time) {
      return res.status(400).json({ error: 'Completa todos los campos obligatorios de la cita.' });
    }

    const cat = await repo.getCatalog();
    const hospital = cat.hospitals.find(h => h.id == hospital_id);
    const specialty = cat.specialties.find(s => s.id == specialty_id);
    const doctor = cat.doctors.find(d => d.id == doctor_id);
    if (!hospital || !specialty || !doctor) {
      return res.status(400).json({ error: 'Hospital, especialidad o médico inválido.' });
    }

    const validHS = cat.hospital_specialties.some(
      hs => hs.hospital_id == hospital.id && hs.specialty_id == specialty.id
    );
    if (!validHS) {
      return res.status(400).json({ error: `${specialty.name} no está disponible en ${hospital.name}.` });
    }

    let coupon = null;
    if (coupon_code && String(coupon_code).trim()) {
      coupon = await repo.findCouponByCode(coupon_code);
    }

    const quote = calculateQuote({
      basePriceMxn: specialty.base_price_mxn,
      paymentMethod: payment_method,
      coupon,
    });

    const created = await repo.createAppointment({
      patient_user_id: req.user?.sub || null,
      patient_name: patient_name.trim(),
      patient_email: patient_email.trim().toLowerCase(),
      patient_phone: String(patient_phone).replace(/\D/g, ''),
      hospital_id: Number(hospital.id),
      specialty_id: Number(specialty.id),
      doctor_id: Number(doctor.id),
      date,
      time,
      notes: String(notes || '').trim(),
      status: payment_method === 'online' ? 'pendiente' : 'confirmada',
      payment_method,
      payment_status: 'pendiente',
      base_price_mxn: quote.base_price_mxn,
      online_discount_mxn: quote.online_discount_mxn,
      coupon_code: quote.coupon_applied?.code || null,
      coupon_discount_mxn: quote.coupon_discount_mxn,
      total_mxn: quote.total_mxn,
    });

    if (quote.coupon_applied?.code) {
      await repo.incrementCouponUse(quote.coupon_applied.code);
    }

    let paymentInfo = null;
    if (payment_method === 'online') {
      paymentInfo = await createPaymentPreference(created, {
        hospitalName: hospital.name,
        specialtyName: specialty.name,
        doctorName: doctor.full_name,
      });
      await repo.updateAppointment(created.id, { mp_preference_id: paymentInfo.preference_id });
    }

    const [enriched] = await repo.enrichAppointments([created]);
    const qr_data_url = await generateQRDataUrl(enriched.qr_token);

    // Si paga en hospital, enviamos ticket inmediato
    if (payment_method === 'hospital') {
      const pdfBuf = await generateTicketPdfBuffer(enriched);
      sendTicketEmail({ to: enriched.patient_email, appointment: enriched, pdfBuffer: pdfBuf }).catch(() => {});
    }

    res.status(201).json({
      appointment: enriched,
      qr_data_url,
      payment: paymentInfo,
    });
  } catch (err) {
    next(err);
  }
});

// Buscar citas por teléfono o folio (acceso rápido público)
router.get('/lookup', async (req, res, next) => {
  try {
    const { phone, code } = req.query;
    if (!phone && !code) return res.status(400).json({ error: 'Proporciona teléfono o folio.' });
    let rows = [];
    if (code) {
      const found = await repo.findAppointmentByQR(code);
      if (found) rows = [found];
    } else {
      rows = await repo.listAppointments({ patient_phone: String(phone).replace(/\D/g, '') });
    }
    const enriched = await repo.enrichAppointments(rows);
    res.json({ appointments: enriched });
  } catch (err) {
    next(err);
  }
});

// Descargar QR en DataURL
router.get('/:id/qr', async (req, res, next) => {
  try {
    const apt = await repo.findAppointmentById(req.params.id);
    if (!apt) return res.status(404).json({ error: 'Cita no encontrada.' });
    const [enriched] = await repo.enrichAppointments([apt]);
    const qr_data_url = await generateQRDataUrl(enriched.qr_token);
    res.json({ qr_token: enriched.qr_token, code: enriched.code, qr_data_url, appointment: enriched });
  } catch (err) {
    next(err);
  }
});

// Descargar Ticket Oficial PDF con QR incrustado
router.get('/:id/ticket', async (req, res, next) => {
  try {
    const apt = await repo.findAppointmentById(req.params.id);
    if (!apt) return res.status(404).json({ error: 'Cita no encontrada.' });
    const [enriched] = await repo.enrichAppointments([apt]);
    const pdfBuf = await generateTicketPdfBuffer(enriched);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="Ticket-Valmont-${enriched.code}.pdf"`);
    res.send(pdfBuf);
  } catch (err) {
    next(err);
  }
});

// Reprogramar cita
router.patch('/:id/reschedule', authenticate, async (req, res, next) => {
  try {
    const { date, time } = req.body || {};
    if (!date || !time) return res.status(400).json({ error: 'Indica la nueva fecha y hora.' });
    const apt = await repo.findAppointmentById(req.params.id);
    if (!apt) return res.status(404).json({ error: 'Cita no encontrada.' });

    const taken = await repo.listAppointments({ doctor_id: apt.doctor_id, from: date, to: date });
    if (taken.some(x => x.id !== apt.id && x.time === time && x.status !== 'cancelada')) {
      return res.status(409).json({ error: 'Ese horario ya está ocupado.' });
    }

    const updated = await repo.updateAppointment(apt.id, { date, time, status: 'confirmada' });
    const [enriched] = await repo.enrichAppointments([updated]);
    res.json({ appointment: enriched });
  } catch (err) {
    next(err);
  }
});

// Cancelar cita
router.patch('/:id/cancel', authenticate, async (req, res, next) => {
  try {
    const apt = await repo.findAppointmentById(req.params.id);
    if (!apt) return res.status(404).json({ error: 'Cita no encontrada.' });
    const updated = await repo.updateAppointment(apt.id, { status: 'cancelada' });
    res.json({ appointment: updated });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
