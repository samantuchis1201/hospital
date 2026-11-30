import React, { useEffect, useState } from 'react';
import { Building2, CalendarCheck, CheckCircle2, ClipboardPlus, QrCode, Users } from 'lucide-react';
import { apiFetch, fmtMXN } from '../services/api';
import QRScannerModal from '../components/QRScannerModal';

const DIAS = ['', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];

export default function DoctorPortal() {
  const [data, setData] = useState(null);
  const [showScanner, setShowScanner] = useState(false);
  const [showRecordForm, setShowRecordForm] = useState(false);
  const [recForm, setRecForm] = useState({ patient_name: '', patient_email: '', hospital_id: 1, reason: '', diagnosis: '', treatment: '', prescription: '' });
  const [msg, setMsg] = useState('');

  const load = () => apiFetch('/portal/doctor/dashboard').then(setData);
  useEffect(() => { load(); }, []);

  const handleSaveRecord = async (e) => {
    e.preventDefault();
    await apiFetch('/portal/doctor/records', {
      method: 'POST',
      body: JSON.stringify(recForm),
    });
    setMsg('Nota clínica y receta guardadas en el expediente del paciente.');
    setShowRecordForm(false);
    setRecForm({ patient_name: '', patient_email: '', hospital_id: 1, reason: '', diagnosis: '', treatment: '', prescription: '' });
    load();
  };

  if (!data) return <div className="container section">Cargando portal médico...</div>;

  return (
    <main className="container section">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem' }}>
        <div>
          <span className="badge badge-gold">PORTAL MÉDICO · {data.doctor.specialty_name.toUpperCase()}</span>
          <h1 style={{ margin: '0.35rem 0 0' }}>{data.doctor.full_name}</h1>
          <div style={{ color: '#64748B', fontSize: '0.9rem' }}>Cédula: {data.doctor.license_number} · ★ {data.doctor.rating}</div>
        </div>
        <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
          <button type="button" className="btn btn-gold" onClick={() => setShowScanner(true)}>
            <QrCode size={17} /> Escanear QR de Paciente
          </button>
          <button type="button" className="btn btn-primary" onClick={() => setShowRecordForm((v) => !v)}>
            <ClipboardPlus size={17} /> Nueva Nota Clínica
          </button>
        </div>
      </div>

      {msg && <div className="alert alert-ok" style={{ marginBottom: '1rem' }}>{msg}</div>}

      {/* KPIs del Doctor */}
      <div className="grid-4" style={{ marginBottom: '1.5rem' }}>
        <div className="card">
          <Users size={22} color="#C5A059" />
          <div style={{ fontSize: '0.82rem', color: '#64748B', marginTop: '0.4rem' }}>Total de Pacientes</div>
          <div style={{ fontSize: '1.8rem', fontWeight: 700, color: '#0B1F3A' }}>{data.stats.total_patients}</div>
        </div>
        <div className="card">
          <CalendarCheck size={22} color="#C5A059" />
          <div style={{ fontSize: '0.82rem', color: '#64748B', marginTop: '0.4rem' }}>Citas Programadas</div>
          <div style={{ fontSize: '1.8rem', fontWeight: 700, color: '#0B1F3A' }}>{data.stats.upcoming_appointments}</div>
        </div>
        <div className="card">
          <Building2 size={22} color="#C5A059" />
          <div style={{ fontSize: '0.82rem', color: '#64748B', marginTop: '0.4rem' }}>Hospitales Asignados</div>
          <div style={{ fontSize: '1.8rem', fontWeight: 700, color: '#0B1F3A' }}>{data.hospitals.length}</div>
        </div>
        <div className="card">
          <CheckCircle2 size={22} color="#15803D" />
          <div style={{ fontSize: '0.82rem', color: '#64748B', marginTop: '0.4rem' }}>Check-in QR Realizados</div>
          <div style={{ fontSize: '1.8rem', fontWeight: 700, color: '#0B1F3A' }}>{data.stats.checked_in_count}</div>
        </div>
      </div>

      {/* Hospitales y Horarios del Doctor */}
      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <h2 style={{ marginTop: 0, fontSize: '1.2rem' }}>Mis Hospitales y Horarios de Consulta</h2>
        <div className="grid-2">
          {data.hospitals.map((h) => {
            const hSch = data.schedules.filter((s) => s.hospital_id === h.id);
            return (
              <div key={h.id} style={{ background: '#FAF9F6', border: '1px solid #E5E7EB', borderRadius: '12px', padding: '1rem' }}>
                <strong>{h.name}</strong>
                <div style={{ fontSize: '0.82rem', color: '#64748B', marginBottom: '0.5rem' }}>{h.address}</div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem' }}>
                  {hSch.map((s) => (
                    <span key={s.id} className="badge badge-navy">
                      {DIAS[s.weekday]} {String(s.start_hour).padStart(2, '0')}:00–{String(s.end_hour).padStart(2, '0')}:00
                    </span>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {showRecordForm && (
        <form className="card" style={{ marginBottom: '1.5rem' }} onSubmit={handleSaveRecord}>
          <h3 style={{ marginTop: 0 }}>Registrar Consulta y Receta Médica</h3>
          <div className="grid-3">
            <div className="field">
              <label>Nombre del paciente</label>
              <input className="input" value={recForm.patient_name} onChange={(e) => setRecForm({ ...recForm, patient_name: e.target.value })} required />
            </div>
            <div className="field">
              <label>Correo del paciente</label>
              <input type="email" className="input" value={recForm.patient_email} onChange={(e) => setRecForm({ ...recForm, patient_email: e.target.value })} required />
            </div>
            <div className="field">
              <label>Hospital</label>
              <select className="select" value={recForm.hospital_id} onChange={(e) => setRecForm({ ...recForm, hospital_id: Number(e.target.value) })}>
                {data.hospitals.map((h) => <option key={h.id} value={h.id}>{h.name}</option>)}
              </select>
            </div>
          </div>
          <div className="grid-2">
            <div className="field"><label>Diagnóstico</label><input className="input" value={recForm.diagnosis} onChange={(e) => setRecForm({ ...recForm, diagnosis: e.target.value })} required /></div>
            <div className="field"><label>Tratamiento</label><input className="input" value={recForm.treatment} onChange={(e) => setRecForm({ ...recForm, treatment: e.target.value })} /></div>
          </div>
          <div className="field"><label>Receta / Indicaciones</label><textarea className="textarea" rows="2" value={recForm.prescription} onChange={(e) => setRecForm({ ...recForm, prescription: e.target.value })} /></div>
          <button type="submit" className="btn btn-primary btn-sm">Guardar en Expediente</button>
        </form>
      )}

      {/* Lista de Pacientes Agendados */}
      <div className="card">
        <h2 style={{ marginTop: 0, fontSize: '1.2rem' }}>Pacientes Agendados</h2>
        <div className="table-wrap">
          <table className="valmont-table">
            <thead>
              <tr>
                <th>Folio / QR</th>
                <th>Paciente</th>
                <th>Hospital</th>
                <th>Fecha y Hora</th>
                <th>Pago</th>
                <th>Check-in</th>
              </tr>
            </thead>
            <tbody>
              {data.appointments.map((a) => (
                <tr key={a.id}>
                  <td><strong>{a.code}</strong><div style={{ fontSize: '0.72rem', color: '#64748B' }}>{a.qr_token}</div></td>
                  <td><strong>{a.patient_name}</strong><div style={{ fontSize: '0.78rem', color: '#64748B' }}>{a.patient_phone}</div></td>
                  <td>{a.hospital?.zone}</td>
                  <td>{a.date} · {a.time}</td>
                  <td>
                    <span className={`badge ${a.payment_status === 'pagado' ? 'badge-ok' : 'badge-warn'}`}>{a.payment_status}</span>
                    <div style={{ fontSize: '0.76rem' }}>{fmtMXN(a.total_mxn)}</div>
                  </td>
                  <td>
                    <span className={`badge ${a.checked_in ? 'badge-ok' : 'badge-navy'}`}>
                      {a.checked_in ? 'En consultorio' : 'Pendiente'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showScanner && <QRScannerModal onClose={() => setShowScanner(false)} onCheckedIn={load} />}
    </main>
  );
}
