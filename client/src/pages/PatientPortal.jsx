import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, FileText, MapPin, QrCode, XCircle } from 'lucide-react';
import { apiFetch, fmtMXN, getTicketPdfUrl } from '../services/api';
import QRPassModal from '../components/QRPassModal';

export default function PatientPortal() {
  const [data, setData] = useState(null);
  const [qrAptId, setQrAptId] = useState(null);

  const load = () => apiFetch('/portal/patient/dashboard').then(setData);
  useEffect(() => { load(); }, []);

  const handleCancel = async (id) => {
    if (!window.confirm('¿Deseas cancelar esta cita médica?')) return;
    await apiFetch(`/appointments/${id}/cancel`, { method: 'PATCH' });
    load();
  };

  if (!data) return <div className="container section">Cargando tu portal de paciente...</div>;

  return (
    <main className="container section">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem' }}>
        <div>
          <span className="badge badge-gold">PORTAL DEL PACIENTE</span>
          <h1 style={{ margin: '0.35rem 0 0' }}>Hola, {data.profile.full_name}</h1>
          <div style={{ color: '#64748B', fontSize: '0.9rem' }}>
            {data.profile.email} · Alergias registradas: <strong>{data.profile.allergies}</strong>
          </div>
        </div>
        <Link to="/agendar" className="btn btn-gold"><Calendar size={16} /> Agendar Nueva Cita</Link>
      </div>

      <h2 style={{ fontSize: '1.35rem' }}>Mis Citas, Pases QR y Tickets de Pago</h2>
      <div className="grid-2" style={{ marginBottom: '2rem' }}>
        {data.appointments.map((a) => (
          <article key={a.id} className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem', flexWrap: 'wrap' }}>
              <span className="badge badge-navy">Folio {a.code}</span>
              <div style={{ display: 'flex', gap: '0.35rem' }}>
                <span className={`badge ${a.payment_status === 'pagado' ? 'badge-ok' : 'badge-warn'}`}>
                  {a.payment_status === 'pagado' ? 'PAGADO' : 'PAGO EN SEDE'}
                </span>
                <span className={`badge ${a.status === 'cancelada' ? 'badge-danger' : 'badge-gold'}`}>
                  {a.status.toUpperCase()}
                </span>
              </div>
            </div>

            <h3 style={{ margin: '0.7rem 0 0.25rem' }}>{a.specialty?.name} · {a.doctor?.full_name}</h3>
            <p style={{ margin: '0.2rem 0', fontSize: '0.88rem', color: '#475569', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
              <MapPin size={15} color="#9B7B3A" /> {a.hospital?.name} — {a.hospital?.address}
            </p>
            <div style={{ fontSize: '0.9rem', marginTop: '0.5rem' }}>
              <strong>Fecha:</strong> {a.date} a las {a.time} hrs · <strong>Total:</strong> {fmtMXN(a.total_mxn)}
            </div>

            {a.status !== 'cancelada' && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginTop: '1rem' }}>
                <button type="button" className="btn btn-primary btn-sm" onClick={() => setQrAptId(a.id)}>
                  <QrCode size={15} /> Ver / Descargar QR
                </button>
                <a href={getTicketPdfUrl(a.id)} target="_blank" rel="noreferrer" className="btn btn-outline btn-sm">
                  <FileText size={15} /> Ticket PDF
                </a>
                <button type="button" className="btn btn-outline btn-sm" style={{ color: '#B91C1C' }} onClick={() => handleCancel(a.id)}>
                  <XCircle size={15} /> Cancelar
                </button>
              </div>
            )}
          </article>
        ))}
        {!data.appointments.length && <p style={{ color: '#64748B' }}>Aún no tienes citas registradas.</p>}
      </div>

      <h2 style={{ fontSize: '1.35rem' }}>Mi Historial Clínico y Recetas</h2>
      <div className="grid-2">
        {data.clinical_records.map((r) => (
          <article key={r.id} className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <strong>{r.visit_date}</strong>
              <span className="badge badge-navy">{r.hospital_name}</span>
            </div>
            <div style={{ fontSize: '0.85rem', color: '#9B7B3A', fontWeight: 600, marginTop: '0.25rem' }}>{r.doctor_name}</div>
            <p style={{ margin: '0.5rem 0 0.3rem', fontSize: '0.9rem' }}><strong>Diagnóstico:</strong> {r.diagnosis}</p>
            <p style={{ margin: '0 0 0.3rem', fontSize: '0.88rem' }}><strong>Tratamiento:</strong> {r.treatment}</p>
            {r.prescription && (
              <div style={{ background: '#FAF9F6', padding: '0.65rem', borderRadius: '10px', fontSize: '0.85rem', marginTop: '0.5rem' }}>
                <strong>Receta:</strong> {r.prescription}
              </div>
            )}
          </article>
        ))}
      </div>

      {qrAptId && <QRPassModal appointmentId={qrAptId} onClose={() => setQrAptId(null)} />}
    </main>
  );
}
