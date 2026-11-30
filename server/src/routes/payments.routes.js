const express = require('express');
const crypto = require('crypto');
const repo = require('../db/repository');
const { generateQRDataUrl, generateTicketPdfBuffer } = require('../services/qrAndPdf');
const { sendTicketEmail } = require('../services/mailer');

const router = express.Router();

// Confirmación de pago (desde pasarela Sandbox o retorno aprobado de Mercado Pago)
router.post('/confirm', async (req, res, next) => {
  try {
    const { appointment_id, payment_id, card_last4 } = req.body || {};
    if (!appointment_id) return res.status(400).json({ error: 'Falta appointment_id.' });
    const apt = await repo.findAppointmentById(appointment_id);
    if (!apt) return res.status(404).json({ error: 'Cita no encontrada.' });

    const mpId = payment_id || `MP-${crypto.randomInt(10000000, 99999999)}`;
    const updated = await repo.updateAppointment(apt.id, {
      payment_status: 'pagado',
      status: 'confirmada',
      mp_payment_id: mpId,
      notes: card_last4 ? `${apt.notes ? apt.notes + ' | ' : ''}Pagado con tarjeta ****${card_last4}` : apt.notes,
    });

    const [enriched] = await repo.enrichAppointments([updated]);
    const qr_data_url = await generateQRDataUrl(enriched.qr_token);
    const pdfBuf = await generateTicketPdfBuffer(enriched);
    const emailResult = await sendTicketEmail({
      to: enriched.patient_email,
      appointment: enriched,
      pdfBuffer: pdfBuf,
    });

    res.json({
      success: true,
      appointment: enriched,
      qr_data_url,
      email_sent: emailResult.sent,
      email_simulated: Boolean(emailResult.simulated),
    });
  } catch (err) {
    next(err);
  }
});

// Webhook oficial de Mercado Pago
router.post('/webhook', async (req, res) => {
  try {
    const { external_reference, data } = req.body || {};
    const aptId = external_reference || data?.external_reference;
    if (aptId) {
      const apt = await repo.findAppointmentById(aptId);
      if (apt) {
        await repo.updateAppointment(apt.id, {
          payment_status: 'pagado',
          status: 'confirmada',
          mp_payment_id: String(data?.id || 'MP-WEBHOOK'),
        });
      }
    }
    res.sendStatus(200);
  } catch {
    res.sendStatus(200);
  }
});

module.exports = router;
