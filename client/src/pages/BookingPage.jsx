import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CheckCircle2, CreditCard, FileText, Lock, QrCode, Tag } from 'lucide-react';
import { apiFetch, fmtMXN, getTicketPdfUrl } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function BookingPage() {
  const [params] = useSearchParams();
  const { user } = useAuth();

  const [catalog, setCatalog] = useState(null);
  const [specialtyId, setSpecialtyId] = useState(params.get('specialty') || '');
  const [hospitalId, setHospitalId] = useState(params.get('hospital') || '');
  const [doctorId, setDoctorId] = useState(params.get('doctor') || '');
  const [date, setDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString().slice(0, 10);
  });
  const [slots, setSlots] = useState([]);
  const [attends, setAttends] = useState(true);
  const [selectedTime, setSelectedTime] = useState('');

  const [patientName, setPatientName] = useState(user?.full_name || '');
  const [patientEmail, setPatientEmail] = useState(user?.email || '');
  const [patientPhone, setPatientPhone] = useState(user?.phone || '');
  const [notes, setNotes] = useState('');

  const [paymentMethod, setPaymentMethod] = useState('online');
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState('');
  const [quote, setQuote] = useState(null);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  // Step 2: Mercado Pago Sandbox Modal / Confirmation
  const [createdOrder, setCreatedOrder] = useState(null);
  const [cardNumber, setCardNumber] = useState('4509 9535 6623 4242');
  const [cardExp, setCardExp] = useState('12/29');
  const [cardCvv, setCardCvv] = useState('789');
  const [confirmedData, setConfirmedData] = useState(null);

  useEffect(() => {
    apiFetch('/catalog/overview').then((res) => {
      setCatalog(res);
      const spInit = params.get('specialty') || String(res.specialties[0]?.id || 1);
      setSpecialtyId(spInit);
    });
  }, [params]);

  useEffect(() => {
    if (user) {
      if (!patientName) setPatientName(user.full_name || '');
      if (!patientEmail) setPatientEmail(user.email || '');
      if (!patientPhone) setPatientPhone(user.phone || '');
    }
  }, [user]);

  const availableHospitals = useMemo(() => {
    if (!catalog || !specialtyId) return [];
    const sp = catalog.specialties.find((s) => String(s.id) === String(specialtyId));
    if (!sp) return catalog.hospitals;
    return catalog.hospitals.filter((h) => sp.hospital_ids.includes(h.id));
  }, [catalog, specialtyId]);

  useEffect(() => {
    if (!availableHospitals.length) return;
    if (!availableHospitals.some((h) => String(h.id) === String(hospitalId))) {
      setHospitalId(String(availableHospitals[0].id));
    }
  }, [availableHospitals, hospitalId]);

  const availableDoctors = useMemo(() => {
    if (!catalog || !specialtyId || !hospitalId) return [];
    return catalog.doctors.filter(
      (d) => String(d.specialty_id) === String(specialtyId) && d.hospital_ids.includes(Number(hospitalId))
    );
  }, [catalog, specialtyId, hospitalId]);

  useEffect(() => {
    if (!availableDoctors.length) {
      setDoctorId('');
      return;
    }
    if (!availableDoctors.some((d) => String(d.id) === String(doctorId))) {
      setDoctorId(String(availableDoctors[0].id));
    }
  }, [availableDoctors, doctorId]);

  // Fetch availability when doctor/hospital/date changes
  useEffect(() => {
    if (!doctorId || !hospitalId || !date) return;
    setSelectedTime('');
    apiFetch(`/catalog/availability?doctor_id=${doctorId}&hospital_id=${hospitalId}&date=${date}`)
      .then((res) => {
        setSlots(res.slots || []);
        setAttends(res.attends);
      })
      .catch(() => setSlots([]));
  }, [doctorId, hospitalId, date]);

  // Recalculate quote (MXN, 15% online discount, coupon)
  useEffect(() => {
    if (!specialtyId) return;
    apiFetch('/catalog/quote', {
      method: 'POST',
      body: JSON.stringify({
        specialty_id: Number(specialtyId),
        payment_method: paymentMethod,
        coupon_code: appliedCoupon,
      }),
    })
      .then(setQuote)
      .catch(() => {});
  }, [specialtyId, paymentMethod, appliedCoupon]);

  const handleCreateAppointment = async (e) => {
    e.preventDefault();
    setError('');
    if (!selectedTime) {
      setError('Selecciona una fecha y un horario disponible del médico.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await apiFetch('/appointments', {
        method: 'POST',
        body: JSON.stringify({
          patient_name: patientName,
          patient_email: patientEmail,
          patient_phone: patientPhone,
          hospital_id: Number(hospitalId),
          specialty_id: Number(specialtyId),
          doctor_id: Number(doctorId),
          date,
          time: selectedTime,
          notes,
          payment_method: paymentMethod,
          coupon_code: appliedCoupon,
        }),
      });
      if (paymentMethod === 'hospital') {
        setConfirmedData({
          appointment: res.appointment,
          qr_data_url: res.qr_data_url,
          email_simulated: true,
        });
      } else {
        setCreatedOrder(res);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmSandboxPayment = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const digits = cardNumber.replace(/\D/g, '');
      const res = await apiFetch('/payments/confirm', {
        method: 'POST',
        body: JSON.stringify({
          appointment_id: createdOrder.appointment.id,
          card_last4: digits.slice(-4) || '4242',
        }),
      });
      setConfirmedData(res);
      setCreatedOrder(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (!catalog) return <div className="container section">Cargando módulo de citas...</div>;

  // STEP 3: CONFIRMED WITH QR & PDF TICKET
  if (confirmedData) {
    const { appointment, qr_data_url } = confirmedData;
    return (
      <main className="container section" style={{ maxWidth: '760px' }}>
        <div className="card" style={{ textAlign: 'center', padding: '2.2rem' }}>
          <CheckCircle2 size={54} color="#15803D" style={{ margin: '0 auto' }} />
          <h1 style={{ margin: '0.6rem 0 0.25rem' }}>¡Cita Confirmada en Hospitales Valmont!</h1>
          <p style={{ color: '#64748B', marginTop: 0 }}>
            Folio <strong>{appointment.code}</strong> · Hemos preparado tu Pase QR de acceso y tu Ticket PDF oficial.
          </p>

          <div style={{ display: 'inline-block', background: '#FAF9F6', border: '1px solid #E2E8F0', borderRadius: '18px', padding: '1.2rem', margin: '1rem 0' }}>
            <img src={qr_data_url} alt="Código QR de acceso" style={{ width: '210px', height: '210px', display: 'block', margin: '0 auto' }} />
            <div style={{ fontWeight: 700, marginTop: '0.5rem', color: '#0B1F3A' }}>{appointment.qr_token}</div>
            <div style={{ fontSize: '0.78rem', color: '#64748B' }}>Presenta este QR en recepción para Check-in inmediato</div>
          </div>

          <div className="grid-2" style={{ textAlign: 'left', background: '#F8FAFC', borderRadius: '14px', padding: '1.1rem', fontSize: '0.9rem', margin: '1rem 0' }}>
            <div><strong>Paciente:</strong> {appointment.patient_name}</div>
            <div><strong>Hospital:</strong> {appointment.hospital?.name}</div>
            <div><strong>Especialidad:</strong> {appointment.specialty?.name}</div>
            <div><strong>Médico:</strong> {appointment.doctor?.full_name}</div>
            <div><strong>Fecha y Hora:</strong> {appointment.date} · {appointment.time} hrs</div>
            <div><strong>Total ({appointment.payment_status.toUpperCase()}):</strong> {fmtMXN(appointment.total_mxn)}</div>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', justifyContent: 'center', marginTop: '1.25rem' }}>
            <a href={getTicketPdfUrl(appointment.id)} target="_blank" rel="noreferrer" className="btn btn-primary">
              <FileText size={16} /> Descargar Ticket PDF
            </a>
            <a href={qr_data_url} download={`QR-Valmont-${appointment.code}.png`} className="btn btn-gold">
              <QrCode size={16} /> Descargar Pase QR (PNG)
            </a>
            <button type="button" className="btn btn-outline" onClick={() => setConfirmedData(null)}>
              Agendar otra cita
            </button>
          </div>
        </div>
      </main>
    );
  }

  // STEP 2: MERCADO PAGO CHECKOUT (Live Sandbox link or Built-in Sandbox Card)
  if (createdOrder) {
    const apt = createdOrder.appointment;
    return (
      <main className="container section" style={{ maxWidth: '640px' }}>
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <span className="badge badge-navy"><Lock size={13} /> PASARELA MERCADO PAGO</span>
            <strong>{fmtMXN(apt.total_mxn)}</strong>
          </div>
          <h2 style={{ marginTop: 0 }}>Finaliza tu Pago en Línea (15% OFF aplicado)</h2>
          <p style={{ fontSize: '0.9rem', color: '#475569' }}>
            Cita <strong>{apt.code}</strong> · {apt.specialty?.name} con {apt.doctor?.full_name} en {apt.hospital?.name} ({apt.date} {apt.time} hrs).
          </p>

          {createdOrder.payment?.init_point && (
            <div className="alert alert-ok" style={{ marginBottom: '1rem' }}>
              Preferencia real creada en Mercado Pago ({createdOrder.payment.preference_id}).{' '}
              <a href={createdOrder.payment.init_point} target="_blank" rel="noreferrer" style={{ textDecoration: 'underline', fontWeight: 700 }}>
                Abrir Checkout de Mercado Pago
              </a>
            </div>
          )}

          <form onSubmit={handleConfirmSandboxPayment}>
            <div className="field">
              <label htmlFor="mpCard">Número de tarjeta (Prueba Mercado Pago Sandbox)</label>
              <input id="mpCard" className="input" value={cardNumber} onChange={(e) => setCardNumber(e.target.value)} required />
            </div>
            <div className="grid-2">
              <div className="field">
                <label htmlFor="mpExp">Vigencia</label>
                <input id="mpExp" className="input" value={cardExp} onChange={(e) => setCardExp(e.target.value)} required />
              </div>
              <div className="field">
                <label htmlFor="mpCvv">CVV</label>
                <input id="mpCvv" className="input" value={cardCvv} onChange={(e) => setCardCvv(e.target.value)} required />
              </div>
            </div>
            {error && <div className="alert alert-danger" style={{ marginBottom: '1rem' }}>{error}</div>}
            <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
              <button type="submit" className="btn btn-primary" disabled={submitting} style={{ flex: 1 }}>
                <CreditCard size={17} /> {submitting ? 'Procesando pago...' : `Pagar ${fmtMXN(apt.total_mxn)} y Generar QR`}
              </button>
              <button type="button" className="btn btn-outline" onClick={() => setCreatedOrder(null)}>Volver</button>
            </div>
          </form>
        </div>
      </main>
    );
  }

  // STEP 1: BOOKING & PRICING FORM
  const selectedSpec = catalog.specialties.find((s) => String(s.id) === String(specialtyId));

  return (
    <main className="container section">
      <span className="badge badge-gold">RESERVACIÓN INTELIGENTE EN MXN</span>
      <h1 style={{ margin: '0.4rem 0 0.4rem' }}>Agenda tu Consulta y Paga en Línea</h1>
      <p style={{ color: '#64748B', marginTop: 0, marginBottom: '1.5rem' }}>
        Obtén <strong>15% de descuento inmediato</strong> al pagar en línea y aplica cupones promocionales como <code>VALMONT10</code>, <code>BIENVENIDA15</code> o <code>SALUD2026</code>.
      </p>

      <div style={{ display: 'grid', gridTemplateColumns: '1.45fr 0.95fr', gap: '1.5rem', alignItems: 'start' }}>
        <form className="card" onSubmit={handleCreateAppointment}>
          <h2 style={{ marginTop: 0, fontSize: '1.25rem' }}>1. Elige Especialidad, Hospital y Médico</h2>

          <div className="grid-2">
            <div className="field">
              <label htmlFor="selSpec">Especialidad médica</label>
              <select id="selSpec" className="select" value={specialtyId} onChange={(e) => setSpecialtyId(e.target.value)}>
                {catalog.specialties.map((s) => (
                  <option key={s.id} value={s.id}>{s.name} ({fmtMXN(s.base_price_mxn)})</option>
                ))}
              </select>
            </div>

            <div className="field">
              <label htmlFor="selHosp">Hospital disponible ({availableHospitals.length} sedes)</label>
              <select id="selHosp" className="select" value={hospitalId} onChange={(e) => setHospitalId(e.target.value)}>
                {availableHospitals.map((h) => (
                  <option key={h.id} value={h.id}>{h.name} ({h.city})</option>
                ))}
              </select>
            </div>
          </div>

          {selectedSpec && availableHospitals.length < catalog.hospitals.length && (
            <div className="alert alert-warn" style={{ marginBottom: '1rem', fontSize: '0.84rem' }}>
              <strong>Disponibilidad de alta especialidad:</strong> {selectedSpec.name} se ofrece exclusivamente en:{' '}
              {availableHospitals.map((h) => h.zone).join(', ')}.
            </div>
          )}

          <div className="grid-2">
            <div className="field">
              <label htmlFor="selDoc">Médico especialista</label>
              <select id="selDoc" className="select" value={doctorId} onChange={(e) => setDoctorId(e.target.value)}>
                {availableDoctors.map((d) => (
                  <option key={d.id} value={d.id}>{d.full_name} · ★ {d.rating}</option>
                ))}
              </select>
            </div>

            <div className="field">
              <label htmlFor="selDate">Fecha de consulta</label>
              <input
                id="selDate"
                type="date"
                className="input"
                min={new Date().toISOString().slice(0, 10)}
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="field">
            <label>Horarios disponibles</label>
            {!attends ? (
              <div style={{ fontSize: '0.86rem', color: '#B45309' }}>
                El médico seleccionado no tiene turno en esta sede ese día. Prueba con otro día de la semana (Lun–Sáb).
              </div>
            ) : (
              <div className="slots-grid">
                {slots.map((s) => (
                  <button
                    key={s.time}
                    type="button"
                    disabled={!s.available}
                    className={`slot-btn ${selectedTime === s.time ? 'selected' : ''}`}
                    onClick={() => setSelectedTime(s.time)}
                  >
                    {s.time}
                  </button>
                ))}
              </div>
            )}
          </div>

          <h2 style={{ fontSize: '1.25rem', marginTop: '1.5rem' }}>2. Datos del Paciente</h2>
          <div className="grid-2">
            <div className="field">
              <label htmlFor="pName">Nombre completo</label>
              <input id="pName" className="input" value={patientName} onChange={(e) => setPatientName(e.target.value)} required />
            </div>
            <div className="field">
              <label htmlFor="pPhone">Teléfono (10 dígitos)</label>
              <input id="pPhone" className="input" value={patientPhone} onChange={(e) => setPatientPhone(e.target.value)} pattern="[0-9]{10}" required />
            </div>
          </div>
          <div className="grid-2">
            <div className="field">
              <label htmlFor="pEmail">Correo electrónico (para envío de Ticket PDF y QR)</label>
              <input id="pEmail" type="email" className="input" value={patientEmail} onChange={(e) => setPatientEmail(e.target.value)} required />
            </div>
            <div className="field">
              <label htmlFor="pNotes">Motivo / Notas médicas (opcional)</label>
              <input id="pNotes" className="input" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Síntomas o estudio previo..." />
            </div>
          </div>

          <h2 style={{ fontSize: '1.25rem', marginTop: '1.25rem' }}>3. Modalidad de Pago</h2>
          <div className="grid-2" style={{ marginBottom: '1rem' }}>
            <button
              type="button"
              className="card"
              style={{
                textAlign: 'left',
                boxShadow: 'none',
                borderColor: paymentMethod === 'online' ? '#0B1F3A' : '#E5E7EB',
                background: paymentMethod === 'online' ? '#FAF9F6' : '#fff',
              }}
              onClick={() => setPaymentMethod('online')}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <strong>Pagar en Línea (Mercado Pago)</strong>
                <span className="badge badge-ok">-15% OFF</span>
              </div>
              <small style={{ color: '#64748B' }}>Descuento automático, ticket PDF y acceso rápido con QR.</small>
            </button>

            <button
              type="button"
              className="card"
              style={{
                textAlign: 'left',
                boxShadow: 'none',
                borderColor: paymentMethod === 'hospital' ? '#0B1F3A' : '#E5E7EB',
                background: paymentMethod === 'hospital' ? '#FAF9F6' : '#fff',
              }}
              onClick={() => setPaymentMethod('hospital')}
            >
              <strong>Pagar en Recepción del Hospital</strong>
              <div><small style={{ color: '#64748B' }}>Tarifa regular sin descuento en línea.</small></div>
            </button>
          </div>

          {error && <div className="alert alert-danger" style={{ marginBottom: '1rem' }}>{error}</div>}

          <button type="submit" className="btn btn-primary" disabled={submitting} style={{ width: '100%' }}>
            {submitting
              ? 'Reservando...'
              : paymentMethod === 'online'
                ? `Continuar a Pago Seguro (${quote ? fmtMXN(quote.total_mxn) : ''})`
                : 'Confirmar Cita y Generar QR'}
          </button>
        </form>

        {/* Price Breakdown & Coupon Card */}
        <aside className="card" style={{ position: 'sticky', top: '95px' }}>
          <h3 style={{ marginTop: 0 }}>Resumen y Cupones (MXN)</h3>

          <div style={{ display: 'flex', gap: '0.45rem', marginBottom: '0.75rem' }}>
            <input
              className="input"
              placeholder="Cupón (ej. VALMONT10)"
              value={couponInput}
              onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
            />
            <button
              type="button"
              className="btn btn-gold btn-sm"
              onClick={() => setAppliedCoupon(couponInput.trim())}
            >
              <Tag size={15} /> Aplicar
            </button>
          </div>

          {quote?.coupon_error && <div className="alert alert-danger" style={{ marginBottom: '0.8rem', fontSize: '0.82rem' }}>{quote.coupon_error}</div>}
          {quote?.coupon_applied && (
            <div className="alert alert-ok" style={{ marginBottom: '0.8rem', fontSize: '0.82rem' }}>
              Cupón <strong>{quote.coupon_applied.code}</strong> aplicado: {quote.coupon_applied.description}
            </div>
          )}

          {quote && (
            <div style={{ fontSize: '0.92rem', display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Consulta base ({selectedSpec?.name})</span>
                <strong>{fmtMXN(quote.base_price_mxn)}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', color: '#15803D' }}>
                <span>Descuento pago en línea (15%)</span>
                <strong>- {fmtMXN(quote.online_discount_mxn)}</strong>
              </div>
              {quote.coupon_discount_mxn > 0 && (
                <div style={{ display: 'flex', justifyContent: 'space-between', color: '#15803D' }}>
                  <span>Cupón {quote.coupon_applied?.code}</span>
                  <strong>- {fmtMXN(quote.coupon_discount_mxn)}</strong>
                </div>
              )}
              <div style={{ borderTop: '2px solid #0B1F3A', paddingTop: '0.7rem', marginTop: '0.35rem', display: 'flex', justifyContent: 'space-between', fontSize: '1.15rem' }}>
                <strong>Total a pagar</strong>
                <strong style={{ color: '#0B1F3A' }}>{fmtMXN(quote.total_mxn)}</strong>
              </div>
            </div>
          )}

          <div style={{ marginTop: '1.15rem', padding: '0.85rem', background: '#FAF9F6', borderRadius: '12px', fontSize: '0.8rem', color: '#64748B' }}>
            <strong>Cupones activos de prueba:</strong><br />
            <code>VALMONT10</code> (10%) · <code>BIENVENIDA15</code> (15%) · <code>SALUD2026</code> ($250 MXN) · <code>VIP20</code> (20%)
          </div>
        </aside>
      </div>
    </main>
  );
}
