import React, { useEffect, useState } from 'react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { AlertTriangle, Building2, DollarSign, Plus, QrCode, Tag, Trash2, Users } from 'lucide-react';
import { apiFetch, fmtMXN } from '../services/api';
import QRScannerModal from '../components/QRScannerModal';

export default function AdminPortal() {
  const [data, setData] = useState(null);
  const [showScanner, setShowScanner] = useState(false);
  const [couponForm, setCouponForm] = useState({ code: '', description: '', discount_type: 'percent', discount_value: 15, max_uses: 100 });
  const [err, setErr] = useState('');

  const load = () => apiFetch('/admin/analytics').then(setData);
  useEffect(() => { load(); }, []);

  const createCoupon = async (e) => {
    e.preventDefault();
    setErr('');
    try {
      await apiFetch('/admin/coupons', {
        method: 'POST',
        body: JSON.stringify(couponForm),
      });
      setCouponForm({ code: '', description: '', discount_type: 'percent', discount_value: 15, max_uses: 100 });
      load();
    } catch (e2) {
      setErr(e2.message);
    }
  };

  const toggleCoupon = async (c) => {
    await apiFetch(`/admin/coupons/${c.id}`, {
      method: 'PATCH',
      body: JSON.stringify({ active: !c.active }),
    });
    load();
  };

  const removeCoupon = async (id) => {
    await apiFetch(`/admin/coupons/${id}`, { method: 'DELETE' });
    load();
  };

  if (!data) return <div className="container section">Cargando dashboard ejecutivo...</div>;

  return (
    <main className="container section">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem' }}>
        <div>
          <span className="badge badge-gold">DIRECCIÓN EJECUTIVA · ADMIN</span>
          <h1 style={{ margin: '0.35rem 0 0' }}>Dashboard Analítico Valmont</h1>
        </div>
        <button type="button" className="btn btn-gold" onClick={() => setShowScanner(true)}>
          <QrCode size={18} /> Escáner QR de Recepción
        </button>
      </div>

      {/* KPIs */}
      <div className="grid-4" style={{ marginBottom: '1.5rem' }}>
        <div className="card">
          <DollarSign size={22} color="#15803D" />
          <div style={{ fontSize: '0.82rem', color: '#64748B', marginTop: '0.35rem' }}>Ingresos Cobrados (MXN)</div>
          <div style={{ fontSize: '1.45rem', fontWeight: 700, color: '#0B1F3A' }}>{fmtMXN(data.kpis.total_revenue_mxn)}</div>
        </div>
        <div className="card">
          <Users size={22} color="#C5A059" />
          <div style={{ fontSize: '0.82rem', color: '#64748B', marginTop: '0.35rem' }}>Citas Activas / Pagadas</div>
          <div style={{ fontSize: '1.45rem', fontWeight: 700, color: '#0B1F3A' }}>{data.kpis.total_appointments} / {data.kpis.paid_appointments}</div>
        </div>
        <div className="card">
          <Building2 size={22} color="#C5A059" />
          <div style={{ fontSize: '0.82rem', color: '#64748B', marginTop: '0.35rem' }}>Red Activa</div>
          <div style={{ fontSize: '1.45rem', fontWeight: 700, color: '#0B1F3A' }}>{data.kpis.total_hospitals} sedes · {data.kpis.total_doctors} médicos</div>
        </div>
        <div className="card">
          <AlertTriangle size={22} color="#B45309" />
          <div style={{ fontSize: '0.82rem', color: '#64748B', marginTop: '0.35rem' }}>Alertas de Stock Bajo</div>
          <div style={{ fontSize: '1.45rem', fontWeight: 700, color: '#B45309' }}>{data.kpis.low_stock_alerts} insumos</div>
        </div>
      </div>

      {/* Gráficas Recharts */}
      <div className="grid-2" style={{ marginBottom: '1.5rem' }}>
        <div className="card">
          <h3 style={{ marginTop: 0 }}>Ingresos por Hospital (MXN)</h3>
          <div style={{ width: '100%', height: 260 }}>
            <ResponsiveContainer>
              <BarChart data={data.charts.by_hospital}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" fontSize={11} />
                <YAxis fontSize={11} />
                <Tooltip formatter={(v) => fmtMXN(v)} />
                <Bar dataKey="ingresos" fill="#0B1F3A" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <h3 style={{ marginTop: 0 }}>Citas por Especialidad</h3>
          <div style={{ width: '100%', height: 260 }}>
            <ResponsiveContainer>
              <BarChart data={data.charts.by_specialty}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" fontSize={11} />
                <YAxis allowDecimals={false} fontSize={11} />
                <Tooltip />
                <Bar dataKey="citas" fill="#C5A059" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* CRUD de Cupones */}
      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <h2 style={{ marginTop: 0, fontSize: '1.2rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
          <Tag size={18} color="#C5A059" /> Gestión de Cupones de Descuento (CRUD)
        </h2>

        <form onSubmit={createCoupon} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '0.6rem', marginBottom: '1rem', alignItems: 'end' }}>
          <div className="field" style={{ margin: 0 }}>
            <label>Código</label>
            <input className="input" placeholder="PROMO25" value={couponForm.code} onChange={(e) => setCouponForm({ ...couponForm, code: e.target.value.toUpperCase() })} required />
          </div>
          <div className="field" style={{ margin: 0 }}>
            <label>Descripción</label>
            <input className="input" placeholder="Bono especial" value={couponForm.description} onChange={(e) => setCouponForm({ ...couponForm, description: e.target.value })} required />
          </div>
          <div className="field" style={{ margin: 0 }}>
            <label>Tipo</label>
            <select className="select" value={couponForm.discount_type} onChange={(e) => setCouponForm({ ...couponForm, discount_type: e.target.value })}>
              <option value="percent">Porcentaje (%)</option>
              <option value="fixed">Monto fijo (MXN)</option>
            </select>
          </div>
          <div className="field" style={{ margin: 0 }}>
            <label>Valor</label>
            <input type="number" className="input" value={couponForm.discount_value} onChange={(e) => setCouponForm({ ...couponForm, discount_value: Number(e.target.value) })} required />
          </div>
          <button type="submit" className="btn btn-primary"><Plus size={16} /> Crear</button>
        </form>
        {err && <div className="alert alert-danger" style={{ marginBottom: '0.8rem' }}>{err}</div>}

        <div className="table-wrap">
          <table className="valmont-table">
            <thead>
              <tr><th>Código</th><th>Descripción</th><th>Descuento</th><th>Usos</th><th>Estado</th><th>Acciones</th></tr>
            </thead>
            <tbody>
              {data.coupons.map((c) => (
                <tr key={c.id}>
                  <td><strong>{c.code}</strong></td>
                  <td>{c.description}</td>
                  <td>{c.discount_type === 'percent' ? `${c.discount_value}%` : fmtMXN(c.discount_value)}</td>
                  <td>{c.current_uses} / {c.max_uses}</td>
                  <td><span className={`badge ${c.active ? 'badge-ok' : 'badge-danger'}`}>{c.active ? 'Activo' : 'Pausado'}</span></td>
                  <td style={{ display: 'flex', gap: '0.4rem' }}>
                    <button type="button" className="btn btn-outline btn-sm" onClick={() => toggleCoupon(c)}>
                      {c.active ? 'Pausar' : 'Activar'}
                    </button>
                    <button type="button" className="btn btn-outline btn-sm" style={{ color: '#B91C1C' }} onClick={() => removeCoupon(c.id)}>
                      <Trash2 size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Últimas citas globales */}
      <div className="card">
        <h2 style={{ marginTop: 0, fontSize: '1.2rem' }}>Últimas Citas en la Red</h2>
        <div className="table-wrap">
          <table className="valmont-table">
            <thead>
              <tr><th>Folio / QR</th><th>Paciente</th><th>Hospital</th><th>Especialidad</th><th>Total MXN</th><th>Estado</th></tr>
            </thead>
            <tbody>
              {data.recent_appointments.map((a) => (
                <tr key={a.id}>
                  <td><strong>{a.code}</strong><div style={{ fontSize: '0.72rem', color: '#64748B' }}>{a.qr_token}</div></td>
                  <td>{a.patient_name}</td>
                  <td>{a.hospital?.zone}</td>
                  <td>{a.specialty?.name}</td>
                  <td><strong>{fmtMXN(a.total_mxn)}</strong></td>
                  <td>
                    <span className={`badge ${a.payment_status === 'pagado' ? 'badge-ok' : 'badge-warn'}`}>{a.payment_status}</span>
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
