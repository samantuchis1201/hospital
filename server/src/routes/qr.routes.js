const express = require('express');
const repo = require('../db/repository');
const { authenticate, authorizeRoles } = require('../middlewares/auth');

const router = express.Router();

// Verificar QR escaneado (Doctor o Admin)
router.post('/verify', authenticate, authorizeRoles('admin', 'doctor'), async (req, res, next) => {
  try {
    const { qr_token } = req.body || {};
    if (!qr_token) return res.status(400).json({ error: 'Código QR vacío.' });

    const apt = await repo.findAppointmentByQR(qr_token);
    if (!apt) {
      return res.status(404).json({ valid: false, error: 'Código QR no reconocido en Hospitales Valmont.' });
    }

    const [enriched] = await repo.enrichAppointments([apt]);
    const patientUser = await repo.findUserByEmail(apt.patient_email);

    res.json({
      valid: true,
      appointment: enriched,
      patient_profile: patientUser
        ? {
            allergies: patientUser.allergies || 'Ninguna registrada',
            medical_notes: patientUser.medical_notes || 'Sin antecedentes registrados',
          }
        : {
            allergies: 'Sin alergias registradas',
            medical_notes: 'Paciente visitante',
          },
    });
  } catch (err) {
    next(err);
  }
});

// Registrar ingreso (Check-in en recepción o consultorio)
router.post('/checkin', authenticate, authorizeRoles('admin', 'doctor'), async (req, res, next) => {
  try {
    const { qr_token } = req.body || {};
    const apt = await repo.findAppointmentByQR(qr_token);
    if (!apt) return res.status(404).json({ error: 'Cita no encontrada.' });
    if (apt.status === 'cancelada') {
      return res.status(400).json({ error: 'No se puede hacer check-in a una cita cancelada.' });
    }
    const updated = await repo.updateAppointment(apt.id, {
      checked_in: true,
      checked_in_at: new Date().toISOString(),
    });
    const [enriched] = await repo.enrichAppointments([updated]);
    res.json({ checked_in: true, appointment: enriched });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
