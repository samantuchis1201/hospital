const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { createClient } = require('@supabase/supabase-js');
const env = require('../config/env');
const { buildInitialState } = require('./seedData');

const DATA_FILE = path.join(__dirname, '../../data/valmont_db.json');
let sb = null;
if (env.USE_SUPABASE) {
  sb = createClient(env.SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, {
    auth: { persistSession: false }
  });
}

let memoryState = null;

function loadLocal() {
  if (memoryState) return memoryState;
  if (process.env.NODE_ENV === 'test') {
    memoryState = buildInitialState();
    return memoryState;
  }
  try {
    if (fs.existsSync(DATA_FILE)) {
      memoryState = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
      return memoryState;
    }
  } catch (err) {
    console.warn('Recreando base local:', err.message);
  }
  memoryState = buildInitialState();
  saveLocal();
  return memoryState;
}

function saveLocal() {
  if (process.env.NODE_ENV === 'test') return;
  fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true });
  fs.writeFileSync(DATA_FILE, JSON.stringify(memoryState, null, 2), 'utf8');
}

function resetTestState() {
  memoryState = buildInitialState();
}

async function getCatalog() {
  if (sb) {
    const [h, s, hs, d, sch] = await Promise.all([
      sb.from('hospitals').select('*').order('id'),
      sb.from('specialties').select('*').order('id'),
      sb.from('hospital_specialties').select('*'),
      sb.from('doctors').select('*').order('id'),
      sb.from('doctor_schedules').select('*').order('id'),
    ]);
    if (h.data?.length && s.data?.length) {
      return {
        hospitals: h.data,
        specialties: s.data,
        hospital_specialties: hs.data || [],
        doctors: d.data || [],
        doctor_schedules: sch.data || [],
      };
    }
  }
  const st = loadLocal();
  return {
    hospitals: st.hospitals,
    specialties: st.specialties,
    hospital_specialties: st.hospital_specialties,
    doctors: st.doctors,
    doctor_schedules: st.doctor_schedules,
  };
}

// Users
async function findUserByEmail(email) {
  const norm = String(email || '').trim().toLowerCase();
  if (sb) {
    const { data } = await sb.from('app_users').select('*').eq('email', norm).maybeSingle();
    if (data) return data;
  }
  const st = loadLocal();
  return st.users.find(u => u.email.toLowerCase() === norm) || null;
}

async function findUserById(id) {
  if (sb) {
    const { data } = await sb.from('app_users').select('*').eq('id', id).maybeSingle();
    if (data) return data;
  }
  const st = loadLocal();
  return st.users.find(u => u.id === id) || null;
}

async function createUser(userObj) {
  const rec = {
    id: crypto.randomUUID(),
    ...userObj,
    email: userObj.email.trim().toLowerCase(),
    created_at: new Date().toISOString()
  };
  if (sb) {
    const { data, error } = await sb.from('app_users').insert(rec).select('*').single();
    if (!error && data) return data;
    if (error && error.code === '23505') throw Object.assign(new Error('El correo ya está registrado.'), { status: 409 });
  }
  const st = loadLocal();
  if (st.users.some(u => u.email.toLowerCase() === rec.email)) {
    throw Object.assign(new Error('El correo ya está registrado.'), { status: 409 });
  }
  st.users.push(rec);
  saveLocal();
  return rec;
}

// Coupons
async function listCoupons() {
  if (sb) {
    const { data } = await sb.from('coupons').select('*').order('id', { ascending: false });
    if (data) return data;
  }
  return [...loadLocal().coupons].sort((a, b) => b.id - a.id);
}

async function findCouponByCode(code) {
  const norm = String(code || '').trim().toUpperCase();
  if (!norm) return null;
  if (sb) {
    const { data } = await sb.from('coupons').select('*').eq('code', norm).maybeSingle();
    if (data) return data;
  }
  return loadLocal().coupons.find(c => c.code.toUpperCase() === norm) || null;
}

async function createCoupon(payload) {
  const code = payload.code.trim().toUpperCase();
  if (sb) {
    const { data, error } = await sb.from('coupons').insert({ ...payload, code }).select('*').single();
    if (error) throw Object.assign(new Error(error.message), { status: 400 });
    return data;
  }
  const st = loadLocal();
  if (st.coupons.some(c => c.code.toUpperCase() === code)) {
    throw Object.assign(new Error('Ese código de cupón ya existe.'), { status: 409 });
  }
  const nextId = st.coupons.reduce((m, c) => Math.max(m, c.id), 0) + 1;
  const created = {
    id: nextId,
    code,
    description: payload.description || 'Cupón promocional Valmont',
    discount_type: payload.discount_type || 'percent',
    discount_value: Number(payload.discount_value),
    max_uses: Number(payload.max_uses || 100),
    current_uses: 0,
    active: true,
    expires_at: payload.expires_at || '2027-12-31T23:59:59Z'
  };
  st.coupons.push(created);
  saveLocal();
  return created;
}

async function updateCoupon(id, patch) {
  if (sb) {
    const { data, error } = await sb.from('coupons').update(patch).eq('id', id).select('*').single();
    if (error) throw Object.assign(new Error(error.message), { status: 400 });
    return data;
  }
  const st = loadLocal();
  const idx = st.coupons.findIndex(c => c.id == id);
  if (idx === -1) throw Object.assign(new Error('Cupón no encontrado.'), { status: 404 });
  st.coupons[idx] = { ...st.coupons[idx], ...patch };
  saveLocal();
  return st.coupons[idx];
}

async function deleteCoupon(id) {
  if (sb) {
    const { error } = await sb.from('coupons').delete().eq('id', id);
    if (error) throw Object.assign(new Error(error.message), { status: 400 });
    return true;
  }
  const st = loadLocal();
  st.coupons = st.coupons.filter(c => c.id != id);
  saveLocal();
  return true;
}

async function incrementCouponUse(code) {
  const coupon = await findCouponByCode(code);
  if (!coupon) return;
  await updateCoupon(coupon.id, { current_uses: Number(coupon.current_uses || 0) + 1 });
}

// Appointments
async function listAppointments(filters = {}) {
  let rows;
  if (sb) {
    let q = sb.from('appointments').select('*').order('date', { ascending: true }).order('time', { ascending: true });
    if (filters.doctor_id) q = q.eq('doctor_id', filters.doctor_id);
    if (filters.hospital_id) q = q.eq('hospital_id', filters.hospital_id);
    if (filters.patient_email) q = q.eq('patient_email', filters.patient_email.toLowerCase());
    if (filters.patient_phone) q = q.eq('patient_phone', filters.patient_phone);
    if (filters.from) q = q.gte('date', filters.from);
    if (filters.to) q = q.lte('date', filters.to);
    const { data } = await q;
    rows = data || [];
  } else {
    rows = [...loadLocal().appointments];
    if (filters.doctor_id) rows = rows.filter(a => a.doctor_id == filters.doctor_id);
    if (filters.hospital_id) rows = rows.filter(a => a.hospital_id == filters.hospital_id);
    if (filters.patient_email) rows = rows.filter(a => a.patient_email.toLowerCase() === filters.patient_email.toLowerCase());
    if (filters.patient_phone) rows = rows.filter(a => a.patient_phone === filters.patient_phone);
    if (filters.from) rows = rows.filter(a => a.date >= filters.from);
    if (filters.to) rows = rows.filter(a => a.date <= filters.to);
    rows.sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
  }
  return rows;
}

async function findAppointmentById(id) {
  if (sb) {
    const { data } = await sb.from('appointments').select('*').eq('id', id).maybeSingle();
    if (data) return data;
  }
  return loadLocal().appointments.find(a => a.id === id) || null;
}

async function findAppointmentByQR(tokenOrCode) {
  const norm = String(tokenOrCode || '').trim().toUpperCase();
  if (sb) {
    const { data } = await sb
      .from('appointments')
      .select('*')
      .or(`qr_token.eq.${norm},code.eq.${norm}`)
      .maybeSingle();
    if (data) return data;
  }
  return loadLocal().appointments.find(
    a => a.qr_token.toUpperCase() === norm || a.code.toUpperCase() === norm
  ) || null;
}

async function createAppointment(payload) {
  const existing = await listAppointments({ doctor_id: payload.doctor_id, from: payload.date, to: payload.date });
  if (existing.some(a => a.time === payload.time && a.status !== 'cancelada')) {
    throw Object.assign(new Error('Ese horario ya fue ocupado. Por favor elige otro.'), { status: 409 });
  }
  const code = 'VLM-' + crypto.randomBytes(3).toString('hex').toUpperCase().slice(0, 5);
  const qr_token = 'VLM-QR-' + crypto.randomBytes(5).toString('hex').toUpperCase();
  const rec = {
    id: crypto.randomUUID(),
    code,
    qr_token,
    checked_in: false,
    checked_in_at: null,
    created_at: new Date().toISOString(),
    ...payload,
    patient_email: payload.patient_email.trim().toLowerCase(),
  };

  if (sb) {
    const { data, error } = await sb.from('appointments').insert(rec).select('*').single();
    if (error) {
      if (error.code === '23505') throw Object.assign(new Error('Ese horario se acaba de ocupar.'), { status: 409 });
      throw Object.assign(new Error(error.message), { status: 400 });
    }
    return data;
  }

  const st = loadLocal();
  st.appointments.push(rec);
  saveLocal();
  return rec;
}

async function updateAppointment(id, patch) {
  if (sb) {
    const { data, error } = await sb.from('appointments').update(patch).eq('id', id).select('*').single();
    if (error) throw Object.assign(new Error(error.message), { status: 400 });
    return data;
  }
  const st = loadLocal();
  const idx = st.appointments.findIndex(a => a.id === id);
  if (idx === -1) throw Object.assign(new Error('Cita no encontrada.'), { status: 404 });
  st.appointments[idx] = { ...st.appointments[idx], ...patch };
  saveLocal();
  return st.appointments[idx];
}

// Clinical Records
async function listClinicalRecords(filters = {}) {
  if (sb) {
    let q = sb.from('clinical_records').select('*').order('visit_date', { ascending: false });
    if (filters.doctor_id) q = q.eq('doctor_id', filters.doctor_id);
    if (filters.patient_email) q = q.eq('patient_email', filters.patient_email.toLowerCase());
    const { data } = await q;
    return data || [];
  }
  let rows = [...loadLocal().clinical_records];
  if (filters.doctor_id) rows = rows.filter(r => r.doctor_id == filters.doctor_id);
  if (filters.patient_email) rows = rows.filter(r => r.patient_email.toLowerCase() === filters.patient_email.toLowerCase());
  rows.sort((a, b) => (b.visit_date || '').localeCompare(a.visit_date || ''));
  return rows;
}

async function createClinicalRecord(payload) {
  const rec = {
    id: crypto.randomUUID(),
    visit_date: new Date().toISOString().slice(0, 10),
    created_at: new Date().toISOString(),
    ...payload,
    patient_email: payload.patient_email.trim().toLowerCase(),
  };
  if (sb) {
    const { data, error } = await sb.from('clinical_records').insert(rec).select('*').single();
    if (error) throw Object.assign(new Error(error.message), { status: 400 });
    return data;
  }
  const st = loadLocal();
  st.clinical_records.unshift(rec);
  saveLocal();
  return rec;
}

// Inventory
async function listInventory(hospitalId = null) {
  if (sb) {
    let q = sb.from('inventory').select('*').order('item');
    if (hospitalId) q = q.eq('hospital_id', hospitalId);
    const { data } = await q;
    return data || [];
  }
  let rows = [...loadLocal().inventory];
  if (hospitalId) rows = rows.filter(i => i.hospital_id == hospitalId);
  return rows.sort((a, b) => a.item.localeCompare(b.item));
}

async function updateInventoryItem(id, patch) {
  if (sb) {
    const { data, error } = await sb.from('inventory').update({ ...patch, updated_at: new Date().toISOString() }).eq('id', id).select('*').single();
    if (error) throw Object.assign(new Error(error.message), { status: 400 });
    return data;
  }
  const st = loadLocal();
  const idx = st.inventory.findIndex(i => i.id == id);
  if (idx === -1) throw Object.assign(new Error('Artículo no encontrado.'), { status: 404 });
  st.inventory[idx] = { ...st.inventory[idx], ...patch, updated_at: new Date().toISOString() };
  saveLocal();
  return st.inventory[idx];
}

// Helper: enrich appointment with hospital, specialty, doctor names
async function enrichAppointments(appointments) {
  const cat = await getCatalog();
  const hMap = Object.fromEntries(cat.hospitals.map(h => [h.id, h]));
  const sMap = Object.fromEntries(cat.specialties.map(s => [s.id, s]));
  const dMap = Object.fromEntries(cat.doctors.map(d => [d.id, d]));
  return appointments.map(a => ({
    ...a,
    hospital: hMap[a.hospital_id] || null,
    specialty: sMap[a.specialty_id] || null,
    doctor: dMap[a.doctor_id] || null,
  }));
}

module.exports = {
  getCatalog,
  findUserByEmail,
  findUserById,
  createUser,
  listCoupons,
  findCouponByCode,
  createCoupon,
  updateCoupon,
  deleteCoupon,
  incrementCouponUse,
  listAppointments,
  findAppointmentById,
  findAppointmentByQR,
  createAppointment,
  updateAppointment,
  listClinicalRecords,
  createClinicalRecord,
  listInventory,
  updateInventoryItem,
  enrichAppointments,
  resetTestState,
};
