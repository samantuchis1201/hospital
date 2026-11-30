const express = require('express');
const repo = require('../db/repository');
const { authenticate, authorizeRoles } = require('../middlewares/auth');

const router = express.Router();

// 1. PORTAL PACIENTE
router.get('/patient/dashboard', authenticate, authorizeRoles('paciente', 'admin'), async (req, res, next) => {
  try {
    const user = await repo.findUserById(req.user.sub);
    const allApts = await repo.listAppointments({ patient_email: req.user.email });
    const appointments = await repo.enrichAppointments(allApts);
    const records = await repo.listClinicalRecords({ patient_email: req.user.email });
    const cat = await repo.getCatalog();
    const dMap = Object.fromEntries(cat.doctors.map(d => [d.id, d.full_name]));
    const hMap = Object.fromEntries(cat.hospitals.map(h => [h.id, h.name]));

    res.json({
      profile: {
        full_name: user?.full_name || req.user.full_name,
        email: req.user.email,
        phone: user?.phone || '',
        allergies: user?.allergies || 'Ninguna registrada',
        medical_notes: user?.medical_notes || '',
      },
      appointments,
      clinical_records: records.map(r => ({
        ...r,
        doctor_name: dMap[r.doctor_id] || 'Médico Valmont',
        hospital_name: hMap[r.hospital_id] || 'Hospital Valmont',
      })),
    });
  } catch (err) {
    next(err);
  }
});

// 2. PORTAL DOCTOR
router.get('/doctor/dashboard', authenticate, authorizeRoles('doctor', 'admin'), async (req, res, next) => {
  try {
    const doctorId = req.user.doctor_id || 1;
    const cat = await repo.getCatalog();
    const doctor = cat.doctors.find(d => d.id == doctorId) || cat.doctors[0];
    const specialty = cat.specialties.find(s => s.id === doctor.specialty_id);
    const schedules = cat.doctor_schedules
      .filter(s => s.doctor_id === doctor.id)
      .map(s => ({
        ...s,
        hospital: cat.hospitals.find(h => h.id === s.hospital_id) || null,
      }));
    const hospitalIds = [...new Set(schedules.map(s => s.hospital_id))];
    const hospitals = cat.hospitals.filter(h => hospitalIds.includes(h.id));

    const apts = await repo.listAppointments({ doctor_id: doctor.id });
    const enrichedApts = await repo.enrichAppointments(apts);
    const records = await repo.listClinicalRecords({ doctor_id: doctor.id });

    const today = new Date().toISOString().slice(0, 10);
    const uniquePatients = new Set(enrichedApts.map(a => a.patient_email.toLowerCase()));

    res.json({
      doctor: { ...doctor, specialty_name: specialty?.name || '' },
      hospitals,
      schedules,
      stats: {
        total_patients: uniquePatients.size,
        today_appointments: enrichedApts.filter(a => a.date === today && a.status !== 'cancelada').length,
        upcoming_appointments: enrichedApts.filter(a => a.date >= today && a.status !== 'cancelada').length,
        checked_in_count: enrichedApts.filter(a => a.checked_in).length,
      },
      appointments: enrichedApts,
      clinical_records: records,
    });
  } catch (err) {
    next(err);
  }
});

router.post('/doctor/records', authenticate, authorizeRoles('doctor', 'admin'), async (req, res, next) => {
  try {
    const { patient_email, patient_name, hospital_id, reason, diagnosis, treatment, prescription, notes } = req.body || {};
    if (!patient_email || !patient_name || !diagnosis) {
      return res.status(400).json({ error: 'Nombre del paciente, correo y diagnóstico son obligatorios.' });
    }
    const created = await repo.createClinicalRecord({
      patient_email,
      patient_name,
      doctor_id: req.user.doctor_id || 1,
      hospital_id: Number(hospital_id || 1),
      reason: reason || '',
      diagnosis,
      treatment: treatment || '',
      prescription: prescription || '',
      notes: notes || '',
    });
    res.status(201).json({ record: created });
  } catch (err) {
    next(err);
  }
});

// 3. PORTAL PROVEEDOR
router.get('/supplier/inventory', authenticate, authorizeRoles('proveedor', 'admin'), async (req, res, next) => {
  try {
    const cat = await repo.getCatalog();
    const items = await repo.listInventory(req.query.hospital_id || null);
    res.json({ hospitals: cat.hospitals, inventory: items });
  } catch (err) {
    next(err);
  }
});

router.patch('/supplier/inventory/:id', authenticate, authorizeRoles('proveedor', 'admin'), async (req, res, next) => {
  try {
    const { quantity, min_stock } = req.body || {};
    const patch = {};
    if (quantity !== undefined) patch.quantity = Math.max(0, Number(quantity));
    if (min_stock !== undefined) patch.min_stock = Math.max(1, Number(min_stock));
    const updated = await repo.updateInventoryItem(req.params.id, patch);
    res.json({ item: updated });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
