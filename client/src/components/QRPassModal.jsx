import React, { useEffect, useState } from 'react';
import { Download, FileText, QrCode, X } from 'lucide-react';
import { apiFetch, fmtMXN, getTicketPdfUrl } from '../services/api';

export default function QRPassModal({ appointmentId, initialQr = null, initialAppointment = null, onClose }) {
  const [qrUrl, setQrUrl] = useState(initialQr);
  const [apt, setApt] = useState(initialAppointment);
  const [loading, setLoading] = useState(!initialQr);

  useEffect(() => {
    if (!appointmentId || initialQr) return;
    setLoading(true);
    apiFetch(`/appointments/${appointmentId}/qr`)
      .then((res) => {
        setQrUrl(res.qr_data_url);
        setApt(res.appointment);
      })
      .finally(() => setLoading(false));
  }, [appointmentId, initialQr]);

  if (!appointmentId && !apt) return null;

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Pase de Acceso QR">
      <div className="modal-box">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <h2 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <QrCode size={22} /> Pase de Acceso Valmont
          </h2>
          <button type="button" className="btn btn-outline btn-sm" onClick={onClose}><X size={16} /></button>
        </div>

        {loading ? (
          <p>Generando código QR oficial...</p>
        ) : (
          <div style={{ textAlign: 'center' }}>
            <div style={{ background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: '16px', padding: '1.25rem', display: 'inline-block' }}>
              {qrUrl && <img src={qrUrl} alt={`Código QR ${apt?.qr_token}`} style={{ width: '220px', height: '220px', display: 'block', margin: '0 auto' }} />}
              <div style={{ marginTop: '0.6rem', fontWeight: 700, color: '#0B1F3A', fontSize: '0.9rem' }}>
                {apt?.qr_token}
              </div>
              <span className={`badge ${apt?.payment_status === 'pagado' ? 'badge-ok' : 'badge-warn'}`} style={{ marginTop: '0.4rem' }}>
                {apt?.payment_status === 'pagado' ? 'PAGADO EN LÍNEA' : 'PAGO PENDIENTE EN HOSPITAL'}
              </span>
            </div>

            {apt && (
              <div style={{ textAlign: 'left', marginTop: '1.2rem', background: '#FAF9F6', padding: '1rem', borderRadius: '12px', fontSize: '0.9rem' }}>
                <div><strong>Folio:</strong> {apt.code}</div>
                <div><strong>Paciente:</strong> {apt.patient_name}</div>
                <div><strong>Hospital:</strong> {apt.hospital?.name}</div>
                <div><strong>Especialidad:</strong> {apt.specialty?.name}</div>
                <div><strong>Médico:</strong> {apt.doctor?.full_name}</div>
                <div><strong>Fecha y hora:</strong> {apt.date} · {apt.time} hrs</div>
                <div><strong>Total:</strong> {fmtMXN(apt.total_mxn)}</div>
              </div>
            )}

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem', justifyContent: 'center', marginTop: '1.25rem' }}>
              {qrUrl && (
                <a href={qrUrl} download={`QR-Valmont-${apt?.code || 'pase'}.png`} className="btn btn-outline">
                  <Download size={16} /> Descargar QR (PNG)
                </a>
              )}
              {apt && (
                <a href={getTicketPdfUrl(apt.id)} target="_blank" rel="noreferrer" className="btn btn-primary">
                  <FileText size={16} /> Descargar Ticket PDF
                </a>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
