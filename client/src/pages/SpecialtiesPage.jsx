import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Building2, Calendar, Search, UserCheck } from 'lucide-react';
import { apiFetch, fmtMXN } from '../services/api';

export default function SpecialtiesPage() {
  const [data, setData] = useState(null);
  const [query, setQuery] = useState('');

  useEffect(() => {
    apiFetch('/catalog/overview').then(setData);
  }, []);

  if (!data) return <div className="container section">Cargando catálogo de especialidades...</div>;
  const hospMap = Object.fromEntries(data.hospitals.map((h) => [h.id, h]));

  const filtered = data.specialties.filter((s) => {
    const q = query.trim().toLowerCase();
    return !q || s.name.toLowerCase().includes(q) || s.description.toLowerCase().includes(q);
  });

  return (
    <main className="container section">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'end', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem' }}>
        <div>
          <span className="badge badge-gold">DIRECTORIO MÉDICO INTEGRAL</span>
          <h1 style={{ margin: '0.4rem 0 0.25rem' }}>15 Especialidades Médicas</h1>
          <p style={{ color: '#64748B', margin: 0 }}>
            Consulta precios en MXN (15% OFF pagando en línea) y exactamente en qué hospitales se ofrece cada especialidad.
          </p>
        </div>
        <div style={{ position: 'relative', minWidth: '280px' }}>
          <Search size={16} style={{ position: 'absolute', left: '12px', top: '13px', color: '#64748B' }} />
          <input
            className="input"
            style={{ paddingLeft: '2.2rem' }}
            placeholder="Buscar especialidad (ej. Nefrología, Neumología)..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
      </div>

      <div className="grid-2">
        {filtered.map((sp) => {
          const docs = data.doctors.filter((d) => d.specialty_id === sp.id);
          const isExclusive = sp.hospital_ids.length <= 5;
          return (
            <article key={sp.id} className="card card-hover">
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.75rem', alignItems: 'start' }}>
                <div>
                  <h2 style={{ margin: 0, fontSize: '1.25rem' }}>{sp.name}</h2>
                  {isExclusive && (
                    <span className="badge badge-warn" style={{ marginTop: '0.3rem' }}>
                      Alta Especialidad · Solo en {sp.hospital_ids.length} sedes seleccionadas
                    </span>
                  )}
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '0.76rem', color: '#64748B', textDecoration: 'line-through' }}>{fmtMXN(sp.base_price_mxn)}</div>
                  <strong style={{ fontSize: '1.05rem', color: '#0B1F3A' }}>{fmtMXN(sp.base_price_mxn * 0.85)}</strong>
                  <div style={{ fontSize: '0.72rem', color: '#15803D', fontWeight: 700 }}>Pagando en línea (-15%)</div>
                </div>
              </div>

              <p style={{ fontSize: '0.89rem', color: '#475569', margin: '0.7rem 0' }}>{sp.description}</p>

              <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#0B1F3A', display: 'flex', alignItems: 'center', gap: '0.35rem', marginBottom: '0.4rem' }}>
                <Building2 size={14} color="#9B7B3A" /> Disponible únicamente en:
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem', marginBottom: '0.9rem' }}>
                {sp.hospital_ids.map((hid) => (
                  <Link
                    key={hid}
                    to={`/agendar?hospital=${hid}&specialty=${sp.id}`}
                    className="badge badge-navy"
                    style={{ fontSize: '0.74rem' }}
                  >
                    {hospMap[hid]?.zone}
                  </Link>
                ))}
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid #E5E7EB', paddingTop: '0.85rem', flexWrap: 'wrap', gap: '0.5rem' }}>
                <span style={{ fontSize: '0.82rem', color: '#64748B', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                  <UserCheck size={15} /> {docs.length} especialistas · {sp.duration_min} min
                </span>
                <Link to={`/agendar?specialty=${sp.id}`} className="btn btn-primary btn-sm">
                  <Calendar size={14} /> Agendar {sp.name}
                </Link>
              </div>
            </article>
          );
        })}
      </div>
    </main>
  );
}
