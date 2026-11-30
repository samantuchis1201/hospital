import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Building2, Calendar, CloudSun, CreditCard, MapPin, QrCode, ShieldCheck, Sparkles, Stethoscope } from 'lucide-react';
import { apiFetch, fetchWeather, fmtMXN } from '../services/api';
import HospitalMap from '../components/HospitalMap';

export default function HomePage({ onOpenAI }) {
  const [catalog, setCatalog] = useState(null);
  const [weather, setWeather] = useState(null);
  const [symptomInput, setSymptomInput] = useState('');
  const [selectedHosp, setSelectedHosp] = useState(null);

  useEffect(() => {
    const load = (lat, lng) => {
      const qs = lat && lng ? `?lat=${lat}&lng=${lng}` : '';
      apiFetch(`/catalog/overview${qs}`).then(async (data) => {
        setCatalog(data);
        if (data.hospitals?.[0]) {
          setSelectedHosp(data.hospitals[0].id);
          const w = await fetchWeather(data.hospitals[0].lat, data.hospitals[0].lng);
          setWeather(w);
        }
      });
    };
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => load(pos.coords.latitude, pos.coords.longitude),
        () => load(),
        { timeout: 3000 }
      );
    } else {
      load();
    }
  }, []);

  const nearest = catalog?.hospitals?.[0];

  const handleQuickAI = (e) => {
    e.preventDefault();
    if (!symptomInput.trim()) return;
    onOpenAI(symptomInput.trim());
    setSymptomInput('');
  };

  return (
    <main>
      <section className="hero">
        <div className="container hero-grid">
          <div>
            <span className="badge badge-gold">RED HOSPITALARIA PRIVADA · MÉXICO</span>
            <h1>Medicina de Alta Especialidad a tu Alcance</h1>
            <p>
              8 hospitales de primer nivel, 15 especialidades médicas y 32 especialistas certificados.
              Agenda en minutos, ahorra <strong>15% pagando en línea en MXN</strong> y accede sin filas con tu pase QR.
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', marginTop: '1.5rem' }}>
              <Link to="/agendar" className="btn btn-gold">
                <Calendar size={18} /> Agendar Consulta (15% OFF)
              </Link>
              <Link to="/especialidades" className="btn btn-outline" style={{ background: 'rgba(255,255,255,0.1)', color: '#fff', borderColor: 'rgba(255,255,255,0.3)' }}>
                <Stethoscope size={18} /> Ver 15 Especialidades
              </Link>
            </div>

            <div style={{ display: 'flex', gap: '1.75rem', marginTop: '2rem', flexWrap: 'wrap' }}>
              <div><strong style={{ fontSize: '1.6rem', color: '#C5A059' }}>8</strong><div style={{ fontSize: '0.8rem', color: '#CBD5E1' }}>Hospitales</div></div>
              <div><strong style={{ fontSize: '1.6rem', color: '#C5A059' }}>15</strong><div style={{ fontSize: '0.8rem', color: '#CBD5E1' }}>Especialidades</div></div>
              <div><strong style={{ fontSize: '1.6rem', color: '#C5A059' }}>32+</strong><div style={{ fontSize: '0.8rem', color: '#CBD5E1' }}>Especialistas</div></div>
              <div><strong style={{ fontSize: '1.6rem', color: '#C5A059' }}>24/7</strong><div style={{ fontSize: '0.8rem', color: '#CBD5E1' }}>Urgencias</div></div>
            </div>
          </div>

          <div className="hero-panel">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.7rem', color: '#C5A059', fontWeight: 700 }}>
              <Sparkles size={18} /> Orientación Inteligente con Gemini AI
            </div>
            <p style={{ fontSize: '0.9rem', margin: '0 0 0.9rem', color: '#E2E8F0' }}>
              ¿No sabes qué especialista necesitas? Describe tus síntomas y te decimos la especialidad exacta, tu hospital más cercano y los médicos disponibles.
            </p>
            <form onSubmit={handleQuickAI} style={{ display: 'flex', gap: '0.5rem' }}>
              <input
                className="input"
                placeholder="Ej. Me duele el pecho o tengo tos persistente..."
                value={symptomInput}
                onChange={(e) => setSymptomInput(e.target.value)}
              />
              <button type="submit" className="btn btn-gold btn-sm">Consultar</button>
            </form>

            {nearest && (
              <div style={{ marginTop: '1.15rem', paddingTop: '1rem', borderTop: '1px solid rgba(255,255,255,0.15)', fontSize: '0.88rem' }}>
                <div style={{ color: '#C5A059', fontWeight: 700, fontSize: '0.76rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                  <MapPin size={14} /> TU SEDE VALMONT MÁS CERCANA ({nearest.distance_km} km)
                </div>
                <div style={{ fontWeight: 700, fontSize: '1rem', marginTop: '0.2rem' }}>{nearest.name}</div>
                <div style={{ color: '#CBD5E1', fontSize: '0.82rem' }}>{nearest.address}</div>
                {weather && (
                  <div style={{ marginTop: '0.45rem', display: 'inline-flex', alignItems: 'center', gap: '0.35rem', background: 'rgba(255,255,255,0.12)', padding: '0.25rem 0.65rem', borderRadius: '99px', fontSize: '0.8rem' }}>
                    <CloudSun size={14} color="#C5A059" /> Clima actual en sede: {weather.temp} °C · {weather.label}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="grid-4">
            <article className="card">
              <CreditCard size={28} color="#C5A059" />
              <h3 style={{ margin: '0.6rem 0 0.35rem', fontSize: '1.1rem' }}>15% OFF Pago en Línea</h3>
              <p style={{ margin: 0, fontSize: '0.88rem', color: '#64748B' }}>Paga con Mercado Pago en MXN y suma cupones como VALMONT10 o SALUD2026.</p>
            </article>
            <article className="card">
              <QrCode size={28} color="#C5A059" />
              <h3 style={{ margin: '0.6rem 0 0.35rem', fontSize: '1.1rem' }}>Pase QR Inteligente</h3>
              <p style={{ margin: 0, fontSize: '0.88rem', color: '#64748B' }}>Recibe tu ticket PDF y código QR validado en recepción con check-in instantáneo.</p>
            </article>
            <article className="card">
              <Sparkles size={28} color="#C5A059" />
              <h3 style={{ margin: '0.6rem 0 0.35rem', fontSize: '1.1rem' }}>Triaje con Gemini IA</h3>
              <p style={{ margin: 0, fontSize: '0.88rem', color: '#64748B' }}>Orientación médica instantánea conectada a disponibilidad real por hospital.</p>
            </article>
            <article className="card">
              <ShieldCheck size={28} color="#C5A059" />
              <h3 style={{ margin: '0.6rem 0 0.35rem', fontSize: '1.1rem' }}>4 Portales Integrados</h3>
              <p style={{ margin: 0, fontSize: '0.88rem', color: '#64748B' }}>Accesos con JWT para Pacientes, Doctores, Administración y Proveedores.</p>
            </article>
          </div>
        </div>
      </section>

      <section className="section section-alt">
        <div className="container">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'end', marginBottom: '1.4rem', flexWrap: 'wrap', gap: '1rem' }}>
            <div>
              <span className="badge badge-gold">ESPECIALIDADES DESTACADAS</span>
              <h2 style={{ margin: '0.35rem 0 0' }}>Atención Multidisciplinaria de Excelencia</h2>
            </div>
            <Link to="/especialidades" className="btn btn-outline btn-sm">Ver las 15 especialidades</Link>
          </div>

          <div className="grid-3">
            {(catalog?.specialties || []).slice(0, 6).map((sp) => (
              <article key={sp.id} className="card card-hover">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                  <h3 style={{ margin: 0, fontSize: '1.18rem' }}>{sp.name}</h3>
                  <span className="badge badge-navy">{sp.hospital_ids.length} sedes</span>
                </div>
                <p style={{ fontSize: '0.88rem', color: '#64748B', minHeight: '42px' }}>{sp.description}</p>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid #E5E7EB', paddingTop: '0.85rem' }}>
                  <div>
                    <div style={{ fontSize: '0.74rem', color: '#64748B', textDecoration: 'line-through' }}>{fmtMXN(sp.base_price_mxn)}</div>
                    <strong style={{ color: '#0B1F3A' }}>{fmtMXN(sp.base_price_mxn * 0.85)}</strong>
                    <span style={{ fontSize: '0.72rem', color: '#15803D', marginLeft: '0.35rem', fontWeight: 700 }}>online</span>
                  </div>
                  <Link to={`/agendar?specialty=${sp.id}`} className="btn btn-primary btn-sm">Agendar</Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'end', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '1rem' }}>
            <div>
              <span className="badge badge-gold">COBERTURA NACIONAL</span>
              <h2 style={{ margin: '0.35rem 0 0' }}>Nuestra Red de 8 Hospitales</h2>
            </div>
            <Link to="/hospitales" className="btn btn-outline btn-sm"><Building2 size={15} /> Explorar sedes y clima</Link>
          </div>
          {catalog?.hospitals && (
            <HospitalMap
              hospitals={catalog.hospitals}
              selectedId={selectedHosp}
              onSelect={(h) => setSelectedHosp(h.id)}
            />
          )}
        </div>
      </section>
    </main>
  );
}
