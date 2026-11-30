import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, CloudSun, MapPin, Phone } from 'lucide-react';
import { apiFetch, fetchWeather } from '../services/api';
import HospitalMap from '../components/HospitalMap';

export default function HospitalsPage() {
  const [data, setData] = useState(null);
  const [selectedId, setSelectedId] = useState(null);
  const [weathers, setWeathers] = useState({});

  useEffect(() => {
    const load = (lat, lng) => {
      const qs = lat && lng ? `?lat=${lat}&lng=${lng}` : '';
      apiFetch(`/catalog/overview${qs}`).then((res) => {
        setData(res);
        setSelectedId(res.hospitals[0]?.id || null);
        res.hospitals.forEach(async (h) => {
          const w = await fetchWeather(h.lat, h.lng);
          if (w) setWeathers((prev) => ({ ...prev, [h.id]: w }));
        });
      });
    };
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (p) => load(p.coords.latitude, p.coords.longitude),
        () => load(),
        { timeout: 2500 }
      );
    } else load();
  }, []);

  if (!data) return <div className="container section">Cargando red de hospitales...</div>;
  const specMap = Object.fromEntries(data.specialties.map((s) => [s.id, s]));

  return (
    <main className="container section">
      <span className="badge badge-gold">8 SEDES DE ALTA ESPECIALIDAD</span>
      <h1 style={{ margin: '0.4rem 0 0.5rem' }}>Hospitales Valmont en México</h1>
      <p style={{ color: '#64748B', marginTop: 0, marginBottom: '1.5rem' }}>
        Ordenados automáticamente del más cercano a tu ubicación, con clima en vivo (Open-Meteo API) y especialidades disponibles por sede.
      </p>

      <HospitalMap hospitals={data.hospitals} selectedId={selectedId} onSelect={(h) => setSelectedId(h.id)} />

      <div className="grid-2" style={{ marginTop: '1.75rem' }}>
        {data.hospitals.map((h, idx) => (
          <article
            key={h.id}
            className="card card-hover"
            style={{ borderColor: selectedId === h.id ? '#C5A059' : undefined }}
            onClick={() => setSelectedId(h.id)}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', gap: '0.5rem' }}>
              <div>
                {idx === 0 && <span className="badge badge-ok" style={{ marginBottom: '0.35rem' }}>MÁS CERCANO A TI</span>}
                <h2 style={{ margin: 0, fontSize: '1.28rem' }}>{h.name}</h2>
                <div style={{ fontSize: '0.84rem', color: '#9B7B3A', fontWeight: 600 }}>{h.city} · {h.distance_km} km</div>
              </div>
              {weathers[h.id] && (
                <span className="badge badge-navy">
                  <CloudSun size={14} /> {weathers[h.id].temp} °C · {weathers[h.id].label}
                </span>
              )}
            </div>

            <p style={{ fontSize: '0.88rem', color: '#475569', margin: '0.7rem 0 0.4rem', display: 'flex', gap: '0.35rem' }}>
              <MapPin size={16} style={{ flexShrink: 0, marginTop: '2px' }} /> {h.address}
            </p>
            <p style={{ fontSize: '0.88rem', color: '#475569', margin: '0 0 0.9rem', display: 'flex', gap: '0.35rem' }}>
              <Phone size={15} /> {h.phone} · Urgencias 24h
            </p>

            <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#0B1F3A', marginBottom: '0.4rem' }}>
              Especialidades disponibles en esta sede ({h.specialty_ids.length}):
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem', marginBottom: '1rem' }}>
              {h.specialty_ids.map((sid) => (
                <span key={sid} className="badge badge-gold" style={{ fontSize: '0.72rem' }}>
                  {specMap[sid]?.name}
                </span>
              ))}
            </div>

            <Link to={`/agendar?hospital=${h.id}`} className="btn btn-primary btn-sm">
              <Calendar size={15} /> Agendar en {h.zone}
            </Link>
          </article>
        ))}
      </div>
    </main>
  );
}
