import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, MapPin, Send, Sparkles, X } from 'lucide-react';
import { apiFetch } from '../services/api';

const QUICK_PROMPTS = [
  'Tengo tos persistente y me falta el aire',
  'Me duele la cabeza seguido y tengo migraña',
  'Necesito revisar mis riñones y presión alta',
  'Busco ortodoncia invisible o limpieza dental',
];

export default function AIChatWidget({ externalOpen, setExternalOpen, initialPrompt }) {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [userLoc, setUserLoc] = useState(null);
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      text: 'Hola, soy el Asistente Médico Valmont con Gemini AI. Cuéntame tus síntomas o qué especialidad buscas y te mostraré tu hospital más cercano y los médicos disponibles para agendar.',
    },
  ]);
  const endRef = useRef(null);
  const navigate = useNavigate();

  const isOpen = externalOpen !== undefined ? externalOpen : open;
  const toggleOpen = (val) => {
    setOpen(val);
    if (setExternalOpen) setExternalOpen(val);
  };

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => setUserLoc({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
        () => {}
      );
    }
  }, []);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading, isOpen]);

  useEffect(() => {
    if (initialPrompt && isOpen) {
      sendMessage(initialPrompt);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialPrompt]);

  const sendMessage = async (customText) => {
    const text = (customText ?? input).trim();
    if (!text || loading) return;
    setInput('');
    const nextHistory = [...messages, { role: 'user', text }];
    setMessages(nextHistory);
    setLoading(true);
    try {
      const res = await apiFetch('/ai/triage', {
        method: 'POST',
        body: JSON.stringify({
          message: text,
          history: nextHistory.map((m) => ({ role: m.role, text: m.text })),
          location: userLoc,
        }),
      });
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: res.reply,
          triage: res,
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', text: `No pude conectar con el asistente: ${err.message}` },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const goBook = (hospitalId, specialtyId, doctorId) => {
    toggleOpen(false);
    const params = new URLSearchParams();
    if (hospitalId) params.set('hospital', hospitalId);
    if (specialtyId) params.set('specialty', specialtyId);
    if (doctorId) params.set('doctor', doctorId);
    navigate(`/agendar?${params.toString()}`);
  };

  return (
    <>
      <button
        type="button"
        className="ai-fab"
        onClick={() => toggleOpen(!isOpen)}
        aria-label="Abrir Asistente Médico con Gemini IA"
      >
        <Sparkles size={19} color="#C5A059" />
        <span>Asistente IA Gemini</span>
      </button>

      {isOpen && (
        <aside className="ai-drawer" aria-label="Chat Asistente Médico Gemini">
          <div className="ai-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
              <Sparkles size={20} color="#C5A059" />
              <div>
                <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>Asistente Valmont IA</div>
                <div style={{ fontSize: '0.73rem', color: '#CBD5E1' }}>
                  Impulsado por Gemini · {userLoc ? 'Ubicación detectada' : 'Red Nacional'}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => toggleOpen(false)}
              style={{ background: 'transparent', border: 0, color: '#fff' }}
              aria-label="Cerrar asistente"
            >
              <X size={20} />
            </button>
          </div>

          <div className="ai-messages">
            {messages.map((m, idx) => (
              <div key={idx} className={`ai-bubble ${m.role}`}>
                <div>{m.text}</div>

                {m.triage && (
                  <div style={{ marginTop: '0.75rem', borderTop: '1px solid #E2E8F0', paddingTop: '0.7rem' }}>
                    <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', marginBottom: '0.5rem' }}>
                      <span className="badge badge-gold">
                        Especialidad: {m.triage.recommended_specialty?.name}
                      </span>
                      <span className={`badge ${m.triage.urgency === 'alta' ? 'badge-danger' : 'badge-navy'}`}>
                        Urgencia: {m.triage.urgency}
                      </span>
                    </div>

                    {m.triage.nearest_hospital && (
                      <div style={{ background: '#FAF9F6', border: '1px solid #E5E7EB', borderRadius: '12px', padding: '0.75rem', marginBottom: '0.55rem' }}>
                        <div style={{ fontSize: '0.76rem', fontWeight: 700, color: '#9B7B3A', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                          <MapPin size={13} /> TU SEDE MÁS CERCANA ({m.triage.nearest_hospital.distance_km} km)
                        </div>
                        <div style={{ fontWeight: 700, color: '#0B1F3A', marginTop: '0.15rem' }}>
                          {m.triage.nearest_hospital.name}
                        </div>

                        {m.triage.nearest_hospital.doctors?.length > 0 && (
                          <div style={{ marginTop: '0.55rem', display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                            {m.triage.nearest_hospital.doctors.map((doc) => (
                              <div key={doc.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', background: '#fff', padding: '0.45rem 0.6rem', borderRadius: '9px', border: '1px solid #E2E8F0' }}>
                                <div style={{ fontSize: '0.8rem' }}>
                                  <strong>{doc.full_name}</strong>
                                  <div style={{ color: '#64748B', fontSize: '0.72rem' }}>★ {doc.rating} · {doc.years_experience} años exp.</div>
                                </div>
                                <button
                                  type="button"
                                  className="btn btn-primary btn-sm"
                                  style={{ padding: '0.32rem 0.65rem', fontSize: '0.75rem' }}
                                  onClick={() => goBook(m.triage.nearest_hospital.id, m.triage.recommended_specialty.id, doc.id)}
                                >
                                  <Calendar size={12} /> Agendar
                                </button>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}

                    {m.triage.other_hospitals?.length > 0 && (
                      <div>
                        <div style={{ fontSize: '0.74rem', color: '#64748B', marginBottom: '0.35rem', fontWeight: 600 }}>
                          También disponible en otras sedes (elige para agendar ahí):
                        </div>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem' }}>
                          {m.triage.other_hospitals.slice(0, 4).map((oh) => (
                            <button
                              key={oh.id}
                              type="button"
                              className="btn btn-outline btn-sm"
                              style={{ padding: '0.28rem 0.55rem', fontSize: '0.74rem' }}
                              onClick={() => goBook(oh.id, m.triage.recommended_specialty.id, oh.doctors?.[0]?.id)}
                            >
                              {oh.zone} ({oh.distance_km} km)
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}

            {messages.length === 1 && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                {QUICK_PROMPTS.map((q) => (
                  <button
                    key={q}
                    type="button"
                    className="btn btn-outline btn-sm"
                    style={{ fontSize: '0.76rem', textAlign: 'left' }}
                    onClick={() => sendMessage(q)}
                  >
                    {q}
                  </button>
                ))}
              </div>
            )}

            {loading && <div className="ai-bubble assistant">Analizando síntomas y consultando sedes cercanas...</div>}
            <div ref={endRef} />
          </div>

          <form
            className="ai-input-bar"
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
          >
            <input
              className="input"
              placeholder="Describe tus síntomas o especialidad..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
            />
            <button type="submit" className="btn btn-primary btn-sm" disabled={loading} aria-label="Enviar mensaje">
              <Send size={16} />
            </button>
          </form>
        </aside>
      )}
    </>
  );
}
