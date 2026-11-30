const env = require('../config/env');
const { sortHospitalsByDistance } = require('./geo');

/**
 * Clasificación inteligente local de respaldo (si aún no se configura GEMINI_API_KEY
 * o la red falla, la experiencia interactiva sigue respondiendo sin errores).
 */
function fallbackTriage(message, catalog) {
  const text = String(message || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  let best = null;
  let bestScore = 0;

  for (const sp of catalog.specialties) {
    let score = 0;
    const spName = sp.name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    if (text.includes(spName)) score += 5;
    for (const kw of sp.keywords || []) {
      const k = kw.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
      if (text.includes(k)) score += 2;
    }
    if (score > bestScore) {
      bestScore = score;
      best = sp;
    }
  }

  const chosen = best || catalog.specialties.find(s => s.slug === 'medicina-interna') || catalog.specialties[0];
  const urgentWords = ['infarto', 'no puedo respirar', 'desmayo', 'sangrado abundante', 'dolor intenso pecho', 'convulsion'];
  const urgency = urgentWords.some(w => text.includes(w)) ? 'alta' : bestScore > 0 ? 'media' : 'baja';

  const reply = urgency === 'alta'
    ? `Por los síntomas que describes, te recomendamos acudir de inmediato a Urgencias 24/7 en tu Hospital Valmont más cercano o llamar al 911. Para seguimiento especializado, el área indicada es ${chosen.name}.`
    : `Con base en lo que nos compartes, la especialidad más adecuada para valorarte es ${chosen.name}. Te muestro tu sede Valmont más cercana que cuenta con esta especialidad y los médicos disponibles para agendar de inmediato. (Esta orientación es informativa y no sustituye una valoración médica presencial.)`;

  return {
    reply,
    recommended_specialty_slug: chosen.slug,
    urgency,
    tips: [
      'Lleva estudios previos o lista de medicamentos actuales si cuentas con ellos.',
      'Al pagar tu consulta en línea obtienes 15% de descuento automático y acceso ágil con QR.'
    ],
    provider: 'valmont-smart-fallback'
  };
}

async function runGeminiTriage({ message, history = [], userLocation = null, catalog }) {
  const specialtyList = catalog.specialties
    .map(s => `- ${s.slug}: ${s.name} ($${s.base_price_mxn} MXN) - ${s.description}`)
    .join('\n');

  let aiResult = null;

  if (env.GEMINI_API_KEY) {
    try {
      const systemPrompt = `Eres el Asistente Médico Virtual de Hospitales Valmont en México.
Tu trabajo es escuchar los síntomas o consultas del paciente, responder con calidez, claridad y profesionalismo en español, y recomendar UNA especialidad exacta de nuestro catálogo.
Reglas obligatorias:
1. Nunca des diagnósticos definitivos ni recetes medicamentos; incluye brevemente que es orientación informativa y no sustituye valoración médica.
2. Si hay señales de alarma grave (dolor opresivo de pecho, dificultad severa para respirar, pérdida de conciencia, sangrado abundante), marca urgency="alta" e indica acudir a Urgencias 24h o llamar al 911.
3. Responde ÚNICAMENTE con un objeto JSON válido con estas llaves:
{
  "reply": "Respuesta conversacional clara y empática (2-4 oraciones)",
  "recommended_specialty_slug": "slug exacto de la lista",
  "urgency": "baja" | "media" | "alta",
  "tips": ["consejo breve 1", "consejo breve 2"]
}

Especialidades disponibles en Hospitales Valmont:
${specialtyList}`;

      const contents = [
        ...history.slice(-6).map(m => ({
          role: m.role === 'assistant' ? 'model' : 'user',
          parts: [{ text: String(m.text || '') }]
        })),
        { role: 'user', parts: [{ text: String(message || '') }] }
      ];

      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${env.GEMINI_MODEL}:generateContent?key=${encodeURIComponent(env.GEMINI_API_KEY)}`;
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemPrompt }] },
          contents,
          generationConfig: {
            temperature: 0.35,
            responseMimeType: 'application/json'
          }
        })
      });

      if (response.ok) {
        const data = await response.json();
        const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
        const parsed = JSON.parse(rawText);
        if (parsed && parsed.reply) {
          aiResult = { ...parsed, provider: `gemini (${env.GEMINI_MODEL})` };
        }
      } else {
        console.warn('[Gemini API] HTTP', response.status);
      }
    } catch (err) {
      console.warn('[Gemini API] Fallback activado:', err.message);
    }
  }

  if (!aiResult) {
    aiResult = fallbackTriage(message, catalog);
  }

  // Enrich with real DB specialty, nearest hospital offering it, doctors, and alternative hospitals
  const specialty =
    catalog.specialties.find(s => s.slug === aiResult.recommended_specialty_slug) ||
    catalog.specialties.find(s => s.slug === 'medicina-interna') ||
    catalog.specialties[0];

  const validHospitalIds = new Set(
    catalog.hospital_specialties
      .filter(hs => hs.specialty_id === specialty.id)
      .map(hs => hs.hospital_id)
  );

  const matchingHospitals = catalog.hospitals.filter(h => validHospitalIds.has(h.id));
  const sortedHospitals = sortHospitalsByDistance(
    matchingHospitals,
    userLocation?.lat,
    userLocation?.lng
  );

  const hospitalsWithDoctors = sortedHospitals.map(h => {
    const docIdsAtHospital = new Set(
      catalog.doctor_schedules
        .filter(sch => sch.hospital_id === h.id)
        .map(sch => sch.doctor_id)
    );
    const docs = catalog.doctors.filter(
      d => d.specialty_id === specialty.id && docIdsAtHospital.has(d.id)
    );
    return {
      ...h,
      doctors: docs,
    };
  });

  return {
    reply: aiResult.reply,
    urgency: aiResult.urgency || 'baja',
    tips: Array.isArray(aiResult.tips) ? aiResult.tips : [],
    provider: aiResult.provider,
    recommended_specialty: specialty,
    nearest_hospital: hospitalsWithDoctors[0] || null,
    other_hospitals: hospitalsWithDoctors.slice(1),
    total_hospitals_with_specialty: hospitalsWithDoctors.length,
  };
}

module.exports = { runGeminiTriage };
