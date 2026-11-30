const express = require('express');
const repo = require('../db/repository');
const { sortHospitalsByDistance } = require('../services/geo');
const { calculateQuote } = require('../services/pricing');

const router = express.Router();

router.get('/overview', async (req, res, next) => {
  try {
    const { lat, lng } = req.query;
    const cat = await repo.getCatalog();
    const sortedHospitals = sortHospitalsByDistance(cat.hospitals, lat, lng).map(h => ({
      ...h,
      specialty_ids: cat.hospital_specialties
        .filter(hs => hs.hospital_id === h.id)
        .map(hs => hs.specialty_id),
    }));

    const specialties = cat.specialties.map(s => ({
      ...s,
      hospital_ids: cat.hospital_specialties
        .filter(hs => hs.specialty_id === s.id)
        .map(hs => hs.hospital_id),
    }));

    const doctors = cat.doctors.map(d => {
      const schs = cat.doctor_schedules.filter(s => s.doctor_id === d.id);
      const hospitalIds = [...new Set(schs.map(s => s.hospital_id))];
      return { ...d, hospital_ids: hospitalIds, schedules: schs };
    });

    res.json({
      hospitals: sortedHospitals,
      specialties,
      doctors,
      online_discount_percent: 15,
    });
  } catch (err) {
    next(err);
  }
});

// Disponibilidad de horarios para un doctor, hospital y fecha
router.get('/availability', async (req, res, next) => {
  try {
    const { doctor_id, hospital_id, date } = req.query;
    if (!doctor_id || !hospital_id || !date) {
      return res.status(400).json({ error: 'Faltan parámetros doctor_id, hospital_id o date.' });
    }
    const cat = await repo.getCatalog();
    const wd = new Date(date + 'T00:00:00').getDay();
    const schedule = cat.doctor_schedules.find(
      s => s.doctor_id == doctor_id && s.hospital_id == hospital_id && s.weekday == wd
    );
    if (!schedule) {
      return res.json({ date, slots: [], attends: false });
    }
    const takenRows = await repo.listAppointments({ doctor_id, from: date, to: date });
    const taken = new Set(takenRows.filter(a => a.status !== 'cancelada').map(a => a.time));

    const slots = [];
    for (let h = schedule.start_hour; h < schedule.end_hour; h++) {
      const hh = String(h).padStart(2, '0') + ':00';
      slots.push({ time: hh, available: !taken.has(hh) });
    }
    res.json({ date, slots, attends: true });
  } catch (err) {
    next(err);
  }
});

// Cotizador con descuento en línea (15%) + validación de cupón en BD
router.post('/quote', async (req, res, next) => {
  try {
    const { specialty_id, payment_method = 'online', coupon_code } = req.body || {};
    const cat = await repo.getCatalog();
    const spec = cat.specialties.find(s => s.id == specialty_id);
    if (!spec) return res.status(404).json({ error: 'Especialidad no encontrada.' });

    let coupon = null;
    if (coupon_code && String(coupon_code).trim()) {
      coupon = await repo.findCouponByCode(coupon_code);
      if (!coupon) {
        const quote = calculateQuote({ basePriceMxn: spec.base_price_mxn, paymentMethod: payment_method });
        return res.json({ ...quote, coupon_error: 'Código de cupón no válido.' });
      }
    }

    const quote = calculateQuote({
      basePriceMxn: spec.base_price_mxn,
      paymentMethod: payment_method,
      coupon,
    });
    res.json(quote);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
