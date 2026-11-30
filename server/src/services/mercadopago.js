const env = require('../config/env');

/**
 * Crea una preferencia real en Mercado Pago si MP_ACCESS_TOKEN está configurado.
 * Si no hay token, genera una preferencia Sandbox integrada para demostración funcional.
 */
async function createPaymentPreference(appointment, { hospitalName, specialtyName, doctorName }) {
  const title = `Consulta ${specialtyName} - ${hospitalName} (${doctorName})`;
  const unitPrice = Number(appointment.total_mxn);

  if (env.MP_ACCESS_TOKEN) {
    try {
      const res = await fetch('https://api.mercadopago.com/checkout/preferences', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${env.MP_ACCESS_TOKEN}`,
        },
        body: JSON.stringify({
          items: [
            {
              id: appointment.code,
              title,
              quantity: 1,
              currency_id: 'MXN',
              unit_price: unitPrice,
            },
          ],
          payer: {
            name: appointment.patient_name,
            email: appointment.patient_email,
          },
          external_reference: appointment.id,
          back_urls: {
            success: `${env.CLIENT_URL}/agendar?payment=success&appointmentId=${appointment.id}`,
            failure: `${env.CLIENT_URL}/agendar?payment=failure&appointmentId=${appointment.id}`,
            pending: `${env.CLIENT_URL}/agendar?payment=pending&appointmentId=${appointment.id}`,
          },
          auto_return: 'approved',
        }),
      });

      if (res.ok) {
        const pref = await res.json();
        return {
          mode: 'mercadopago_live_sandbox',
          preference_id: pref.id,
          init_point: pref.sandbox_init_point || pref.init_point,
        };
      }
      const errBody = await res.text();
      console.warn('[Mercado Pago] Fallback sandbox por error API:', res.status, errBody);
    } catch (err) {
      console.warn('[Mercado Pago] Error de red, usando sandbox local:', err.message);
    }
  }

  return {
    mode: 'valmont_sandbox',
    preference_id: `MP-SANDBOX-${appointment.code}`,
    init_point: null,
  };
}

module.exports = { createPaymentPreference };
