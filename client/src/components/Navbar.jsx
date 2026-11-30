import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Calendar, LogIn, LogOut, Menu, UserCircle2, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout, getPortalPath } = useAuth();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    setOpen(false);
    navigate('/');
  };

  return (
    <>
      <div className="promo-strip">
        Beneficio Exclusivo: <strong>15% de descuento automático</strong> al pagar tu consulta en línea con Mercado Pago + cupones acumulables (ej. <code>VALMONT10</code>).
      </div>
      <header className="nav-wrap">
        <div className="container nav-inner">
          <Link to="/" className="brand-link" aria-label="Inicio Hospitales Valmont">
            <div className="brand-emblem">V</div>
            <div className="brand-name">
              <strong>Hospitales Valmont</strong>
              <span>Alta Especialidad · México</span>
            </div>
          </Link>

          <nav className={`nav-links ${open ? 'open' : ''}`} aria-label="Navegación principal">
            <NavLink to="/" className="nav-link" onClick={() => setOpen(false)}>Inicio</NavLink>
            <NavLink to="/hospitales" className="nav-link" onClick={() => setOpen(false)}>Hospitales (8)</NavLink>
            <NavLink to="/especialidades" className="nav-link" onClick={() => setOpen(false)}>Especialidades (15)</NavLink>
            <NavLink to="/agendar" className="nav-link" onClick={() => setOpen(false)}>Agendar y Pagar</NavLink>
          </nav>

          <div className="nav-actions">
            <Link to="/agendar" className="btn btn-gold btn-sm">
              <Calendar size={16} /> Agendar
            </Link>
            {user ? (
              <>
                <Link to={getPortalPath()} className="btn btn-primary btn-sm">
                  <UserCircle2 size={16} /> Portal {user.role}
                </Link>
                <button type="button" className="btn btn-outline btn-sm" onClick={handleLogout} aria-label="Cerrar sesión">
                  <LogOut size={16} />
                </button>
              </>
            ) : (
              <Link to="/login" className="btn btn-primary btn-sm">
                <LogIn size={16} /> Iniciar Sesión
              </Link>
            )}
            <button
              type="button"
              className="nav-mobile-btn"
              onClick={() => setOpen(v => !v)}
              aria-label="Abrir menú"
            >
              {open ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </header>
    </>
  );
}
