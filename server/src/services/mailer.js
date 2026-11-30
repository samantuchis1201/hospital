const env = require('../config/env');

async function sendTicketEmail({ to, appointment, pdfBuffer }) {
  if (!env.RESEND_API_KEY) {
    console.info(`[Mailer Simulado] Ticket ${appointment.code} listo para ${to} (configura RESEND_API_KEY para envío real).`);
    return { sent: false, simulated: true };
  }

  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${env.RESEND_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: env.MAIL_FROM,
        to: [to],
        subject: `Tu Pase QR y Ticket de Cita ${appointment.code} — Hospitales Valmont`,
        html: `
          <div style="font-family:Arial,sans-serif;max-width:560px;margin:auto;color:#0B1F3A">
            <h2 style="color:#0B1F3A">Hospitales Valmont</h2>
            <p>Hola <strong>${appointment.patient_name}</strong>,</p>
            <p>Tu cita médica quedó confirmada con el folio <strong>${appointment.code}</strong>.</p>
            <ul>
              <li><strong>Hospital:</strong> ${appointment.hospital?.name || ''}</li>
              <li><strong>Especialidad:</strong> ${appointment.specialty?.name || ''}</li>
              <li><strong>Médico:</strong> ${appointment.doctor?.full_name || ''}</li>
              <li><strong>Fecha y hora:</strong> ${appointment.date} a las ${appointment.time} hrs</li>
              <li><strong>Total:</strong> $${Number(appointment.total_mxn).toLocaleString('es-MX')} MXN (${appointment.payment_status})</li>
            </ul>
            <p>Adjuntamos tu <strong>Ticket PDF con código QR</strong> para acceso ágil en recepción.</p>
          </div>
        `,
        attachments: [
          {
            filename: `Ticket-Valmont-${appointment.code}.pdf`,
            content: pdfBuffer.toString('base64'),
          },
        ],
      }),
    });
    return { sent: res.ok, simulated: false };
  } catch (err) {
    console.warn('[Mailer] Error enviando correo:', err.message);
    return { sent: false, error: err.message };
  }
}

module.exports = { sendTicketEmail };
