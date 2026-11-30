const QRCode = require('qrcode');
const PDFDocument = require('pdfkit');

async function generateQRDataUrl(qrToken) {
  return QRCode.toDataURL(qrToken, {
    width: 280,
    margin: 2,
    color: { dark: '#0B1F3A', light: '#FFFFFF' },
  });
}

async function generateQRBuffer(qrToken) {
  return QRCode.toBuffer(qrToken, {
    width: 220,
    margin: 1,
    color: { dark: '#0B1F3A', light: '#FFFFFF' },
  });
}

/**
 * Genera el Ticket / Pase de Acceso oficial de Hospitales Valmont en PDF (Buffer)
 */
async function generateTicketPdfBuffer(appointment) {
  const qrBuf = await generateQRBuffer(appointment.qr_token);

  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: 'A4', margin: 48 });
    const chunks = [];
    doc.on('data', c => chunks.push(c));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    // Header band
    doc.rect(0, 0, doc.page.width, 105).fill('#0B1F3A');
    doc.fillColor('#C5A059').fontSize(11).text('GRUPO HOSPITALARIO PRIVADO', 48, 28, { characterSpacing: 2 });
    doc.fillColor('#FFFFFF').fontSize(24).text('HOSPITALES VALMONT', 48, 46);
    doc.fillColor('#CBD5E1').fontSize(10).text('Comprobante Oficial de Cita y Pase de Acceso QR', 48, 76);

    // Folio badge
    doc.fillColor('#C5A059').fontSize(10).text('FOLIO', 430, 32, { align: 'right', width: 115 });
    doc.fillColor('#FFFFFF').fontSize(16).text(appointment.code, 430, 48, { align: 'right', width: 115 });

    // Patient & Appointment section
    let y = 132;
    doc.fillColor('#0B1F3A').fontSize(13).text('Datos de la Consulta', 48, y);
    doc.moveTo(48, y + 18).lineTo(360, y + 18).strokeColor('#C5A059').lineWidth(1.5).stroke();

    const rows = [
      ['Paciente:', appointment.patient_name],
      ['Correo:', appointment.patient_email],
      ['Teléfono:', appointment.patient_phone],
      ['Hospital:', appointment.hospital?.name || `Sede #${appointment.hospital_id}`],
      ['Dirección:', appointment.hospital?.address || ''],
      ['Especialidad:', appointment.specialty?.name || `Especialidad #${appointment.specialty_id}`],
      ['Médico:', appointment.doctor?.full_name || `Doctor #${appointment.doctor_id}`],
      ['Fecha y Hora:', `${appointment.date} a las ${appointment.time} hrs`],
      ['Estatus de Cita:', String(appointment.status || '').toUpperCase()],
    ];

    y += 28;
    rows.forEach(([label, val]) => {
      doc.fillColor('#64748B').fontSize(9.5).text(label, 48, y, { width: 95 });
      doc.fillColor('#0F172A').fontSize(10).text(String(val || '—'), 145, y, { width: 220 });
      y += 22;
    });

    // QR Code box on the right
    doc.roundedRect(385, 132, 162, 205, 10).strokeColor('#E2E8F0').lineWidth(1).stroke();
    doc.image(qrBuf, 401, 145, { width: 130, height: 130 });
    doc.fillColor('#0B1F3A').fontSize(9).text('PASE DE ACCESO QR', 390, 282, { width: 152, align: 'center' });
    doc.fillColor('#64748B').fontSize(7.5).text(appointment.qr_token, 390, 296, { width: 152, align: 'center' });
    doc.fillColor('#0F766E').fontSize(8).text('Presenta este QR en recepción', 390, 312, { width: 152, align: 'center' });

    // Payment Breakdown
    y = Math.max(y + 20, 365);
    doc.fillColor('#0B1F3A').fontSize(13).text('Desglose de Pago (MXN)', 48, y);
    doc.moveTo(48, y + 18).lineTo(547, y + 18).strokeColor('#C5A059').lineWidth(1.5).stroke();

    y += 30;
    const fmt = (n) => `$${Number(n || 0).toLocaleString('es-MX', { minimumFractionDigits: 2 })} MXN`;
    const payRows = [
      ['Precio base de consulta', fmt(appointment.base_price_mxn)],
      ['Descuento por pago en línea (15%)', Number(appointment.online_discount_mxn) > 0 ? `- ${fmt(appointment.online_discount_mxn)}` : '$0.00 MXN'],
      [`Cupón aplicado (${appointment.coupon_code || 'Ninguno'})`, Number(appointment.coupon_discount_mxn) > 0 ? `- ${fmt(appointment.coupon_discount_mxn)}` : '$0.00 MXN'],
    ];

    payRows.forEach(([label, val]) => {
      doc.fillColor('#334155').fontSize(10).text(label, 48, y);
      doc.fillColor('#0F172A').fontSize(10).text(val, 380, y, { width: 167, align: 'right' });
      y += 22;
    });

    doc.roundedRect(48, y + 6, 499, 44, 8).fill('#F8FAFC');
    doc.fillColor('#0B1F3A').fontSize(12).text('TOTAL', 64, y + 20);
    doc.fillColor('#0B1F3A').fontSize(15).text(fmt(appointment.total_mxn), 350, y + 18, { width: 180, align: 'right' });

    y += 66;
    const paid = appointment.payment_status === 'pagado';
    doc.fillColor(paid ? '#15803D' : '#B45309').fontSize(10.5).text(
      paid
        ? `ESTATUS DE PAGO: PAGADO EN LÍNEA (Ref: ${appointment.mp_payment_id || 'Mercado Pago'})`
        : 'ESTATUS DE PAGO: PENDIENTE DE PAGO EN RECEPCIÓN DEL HOSPITAL',
      48,
      y
    );

    // Footer
    doc.fillColor('#94A3B8').fontSize(8.5).text(
      'Hospitales Valmont · Red Nacional de Alta Especialidad · Llega 15 minutos antes de tu cita con una identificación oficial.',
      48,
      760,
      { width: 499, align: 'center' }
    );

    doc.end();
  });
}

module.exports = { generateQRDataUrl, generateTicketPdfBuffer };
