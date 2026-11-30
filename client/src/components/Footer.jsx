import React from 'react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container grid-3">
        <div>
          <h3 className="serif" style={{ marginTop: 0 }}>Hospitales Valmont</h3>
          <p style={{ fontSize: '0.9rem', color: '#CBD5E1' }}>
            Red nacional privada de medicina de alta especialidad con 8 hospitales en CDMX, Estado de México, Monterrey y Guadalajara.
          </p>
        </div>
        <div>
          <h3>Accesos Rápidos</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', fontSize: '0.9rem' }}>
            <Link to="/hospitales">Directorio de Hospitales y Mapa</Link>
            <Link to="/especialidades">Catálogo de 15 Especialidades</Link>
            <Link to="/agendar">Agendar con 15% OFF en línea</Link>
            <Link to="/login">Acceso a Portales (Paciente / Doctor / Admin / Proveedor)</Link>
          </div>
        </div>
        <div>
          <h3>Atención 24/7</h3>
          <p style={{ fontSize: '0.9rem', margin: '0.3rem 0' }}>Urgencias Nacional: <strong>800 VALMONT (825-6668)</strong></p>
          <p style={{ fontSize: '0.85rem', color: '#94A3B8' }}>
            Tecnología integrada: React + Node/Express + JWT + Gemini AI + Mercado Pago + QR Check-in + Open-Meteo.
          </p>
        </div>
      </div>
    </footer>
  );
}
