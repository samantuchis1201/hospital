export const API_URL = import.meta.env.VITE_API_URL || '/api';

export function getStoredToken() {
  return localStorage.getItem('valmont_token');
}

export async function apiFetch(path, options = {}) {
  const token = getStoredToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Error de servidor (${res.status})`);
  }
  return data;
}

export function getTicketPdfUrl(appointmentId) {
  const token = getStoredToken();
  const base = `${API_URL}/appointments/${appointmentId}/ticket`;
  return token ? `${base}?token=${encodeURIComponent(token)}` : base;
}

export async function fetchWeather(lat, lng) {
  try {
    const res = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&current=temperature_2m,weather_code&timezone=auto`
    );
    if (!res.ok) return null;
    const data = await res.json();
    const code = data?.current?.weather_code;
    const temp = Math.round(data?.current?.temperature_2m);
    let label = 'Despejado';
    if (code > 0 && code <= 3) label = 'Parcialmente nublado';
    else if (code <= 48) label = 'Neblina';
    else if (code <= 67 || (code >= 80 && code <= 82)) label = 'Lluvia';
    else if (code >= 95) label = 'Tormenta';
    return { temp, label };
  } catch {
    return null;
  }
}

export const fmtMXN = (n) =>
  `$${Number(n || 0).toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} MXN`;
