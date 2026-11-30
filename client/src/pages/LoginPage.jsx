import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { KeyRound, Shield, Stethoscope, Truck, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const DEMO_ACCOUNTS = [
  { role: 'Paciente', email: 'paciente@valmont.mx', icon: User, desc: 'Mis citas, QR, tickets PDF e historial' },
  { role: 'Doctor', email: 'dra.mendoza@valmont.mx', icon: Stethoscope, desc: 'Agenda, hospitales, pacientes y escáner QR' },
  { role: 'Admin', email: 'admin@valmont.mx', icon: Shield, desc: 'Gráficas MXN, escáner QR y cupones' },
  { role: 'Proveedor', email: 'proveedor@valmont.mx', icon: Truck, desc: 'Inventario por hospital y CSV' },
];

export default function LoginPage() {
  const { login, register, getPortalPath } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user =
        mode === 'login'
          ? await login(email, password)
          : await register({ full_name: fullName, email, phone, password });
      navigate(getPortalPath(user.role));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const quickLogin = async (demoEmail) => {
    setError('');
    setLoading(true);
    try {
      const user = await login(demoEmail, 'Valmont2026!');
      navigate(getPortalPath(user.role));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="container section" style={{ maxWidth: '920px' }}>
      <div className="grid-2" style={{ alignItems: 'start' }}>
        <div className="card">
          <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.25rem' }}>
            <button type="button" className={`btn btn-sm ${mode === 'login' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setMode('login')}>
              Iniciar Sesión
            </button>
            <button type="button" className={`btn btn-sm ${mode === 'register' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setMode('register')}>
              Registrarme como Paciente
            </button>
          </div>

          <h1 style={{ margin: '0 0 0.35rem', fontSize: '1.65rem' }}>
            {mode === 'login' ? 'Portal Único Valmont' : 'Crear Cuenta de Paciente'}
          </h1>
          <p style={{ color: '#64748B', fontSize: '0.88rem', marginTop: 0 }}>
            {mode === 'login'
              ? 'El sistema identifica automáticamente tu rol (Paciente, Doctor, Admin o Proveedor) vía JWT.'
              : 'Lleva el control de tus citas, tickets PDF, pases QR e historial médico.'}
          </p>

          <form onSubmit={handleSubmit}>
            {mode === 'register' && (
              <>
                <div className="field">
                  <label htmlFor="rName">Nombre completo</label>
                  <input id="rName" className="input" value={fullName} onChange={(e) => setFullName(e.target.value)} required />
                </div>
                <div className="field">
                  <label htmlFor="rPhone">Teléfono (10 dígitos)</label>
                  <input id="rPhone" className="input" value={phone} onChange={(e) => setPhone(e.target.value)} required />
                </div>
              </>
            )}

            <div className="field">
              <label htmlFor="lEmail">Correo electrónico</label>
              <input id="lEmail" type="email" className="input" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </div>
            <div className="field">
              <label htmlFor="lPass">Contraseña</label>
              <input id="lPass" type="password" className="input" value={password} onChange={(e) => setPassword(e.target.value)} required />
            </div>

            {error && <div className="alert alert-danger" style={{ marginBottom: '1rem' }}>{error}</div>}
            <button type="submit" className="btn btn-primary" disabled={loading} style={{ width: '100%' }}>
              <KeyRound size={16} /> {loading ? 'Validando JWT...' : mode === 'login' ? 'Entrar a mi Portal' : 'Crear Cuenta'}
            </button>
          </form>
        </div>

        <div className="card" style={{ background: '#FAF9F6' }}>
          <span className="badge badge-gold">ACCESO RÁPIDO DE DEMOSTRACIÓN</span>
          <h2 style={{ margin: '0.5rem 0 0.35rem', fontSize: '1.35rem' }}>Prueba los 4 Portales con 1 Clic</h2>
          <p style={{ color: '#64748B', fontSize: '0.86rem', marginTop: 0 }}>
            Contraseña universal de demostración: <code>Valmont2026!</code>
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
            {DEMO_ACCOUNTS.map((acc) => {
              const Icon = acc.icon;
              return (
                <button
                  key={acc.email}
                  type="button"
                  className="card card-hover"
                  style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', textAlign: 'left', padding: '0.9rem', boxShadow: 'none' }}
                  onClick={() => quickLogin(acc.email)}
                  disabled={loading}
                >
                  <div style={{ width: '40px', height: '40px', borderRadius: '11px', background: '#0B1F3A', color: '#C5A059', display: 'grid', placeItems: 'center', flexShrink: 0 }}>
                    <Icon size={20} />
                  </div>
                  <div style={{ flex: 1 }}>
                    <strong>Portal {acc.role}</strong>
                    <div style={{ fontSize: '0.78rem', color: '#64748B' }}>{acc.desc}</div>
                    <code style={{ fontSize: '0.74rem', color: '#9B7B3A' }}>{acc.email}</code>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </main>
  );
}
