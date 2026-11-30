-- ============================================================================
-- HOSPITALES VALMONT — ESQUEMA DE BASE DE DATOS (PostgreSQL / Supabase)
-- Ejecutar en Supabase > SQL Editor > Run
-- ============================================================================

create extension if not exists "pgcrypto";

-- 1. Hospitales (Red Nacional)
create table if not exists public.hospitals (
  id serial primary key,
  slug text unique not null,
  name text not null,
  city text not null,
  zone text not null,
  address text not null,
  phone text not null,
  lat double precision not null,
  lng double precision not null,
  emergency_24h boolean not null default true,
  parking boolean not null default true,
  image_url text,
  created_at timestamptz default now()
);

-- 2. Especialidades médicas
create table if not exists public.specialties (
  id serial primary key,
  slug text unique not null,
  name text not null,
  description text not null,
  base_price_mxn numeric(10,2) not null,
  duration_min int not null default 40,
  icon text not null default 'Stethoscope',
  keywords text[] not null default '{}'
);

-- 3. Relación Hospital <-> Especialidades disponibles en cada sede
create table if not exists public.hospital_specialties (
  hospital_id int not null references public.hospitals(id) on delete cascade,
  specialty_id int not null references public.specialties(id) on delete cascade,
  primary key (hospital_id, specialty_id)
);

-- 4. Médicos especialistas
create table if not exists public.doctors (
  id serial primary key,
  full_name text not null,
  specialty_id int not null references public.specialties(id) on delete restrict,
  license_number text not null,
  years_experience int not null default 10,
  bio text,
  rating numeric(2,1) not null default 4.9,
  email text unique
);

-- 5. Horarios por médico y hospital (weekday: 1=Lun ... 6=Sáb)
create table if not exists public.doctor_schedules (
  id serial primary key,
  doctor_id int not null references public.doctors(id) on delete cascade,
  hospital_id int not null references public.hospitals(id) on delete cascade,
  weekday smallint not null check (weekday between 1 and 6),
  start_hour smallint not null check (start_hour between 7 and 20),
  end_hour smallint not null check (end_hour between 8 and 21)
);

-- 6. Usuarios de la plataforma (Auth propio JWT compatible con Node/Express)
create table if not exists public.app_users (
  id uuid primary key default gen_random_uuid(),
  email text unique not null,
  password_hash text not null,
  full_name text not null,
  phone text,
  role text not null check (role in ('paciente', 'doctor', 'admin', 'proveedor')),
  doctor_id int references public.doctors(id) on delete set null,
  allergies text,
  medical_notes text,
  created_at timestamptz default now()
);

-- 7. Cupones de descuento
create table if not exists public.coupons (
  id serial primary key,
  code text unique not null,
  description text not null,
  discount_type text not null check (discount_type in ('percent', 'fixed')),
  discount_value numeric(10,2) not null,
  max_uses int not null default 100,
  current_uses int not null default 0,
  active boolean not null default true,
  expires_at timestamptz
);

-- 8. Citas médicas + Pagos + QR Check-in
create table if not exists public.appointments (
  id uuid primary key default gen_random_uuid(),
  code text unique not null,
  qr_token text unique not null,
  patient_user_id uuid references public.app_users(id) on delete set null,
  patient_name text not null,
  patient_email text not null,
  patient_phone text not null,
  hospital_id int not null references public.hospitals(id),
  specialty_id int not null references public.specialties(id),
  doctor_id int not null references public.doctors(id),
  date date not null,
  time text not null,
  notes text,
  status text not null default 'confirmada' check (status in ('pendiente', 'confirmada', 'atendida', 'cancelada')),
  payment_method text not null default 'online' check (payment_method in ('online', 'hospital')),
  payment_status text not null default 'pendiente' check (payment_status in ('pendiente', 'pagado', 'reembolsado')),
  mp_preference_id text,
  mp_payment_id text,
  base_price_mxn numeric(10,2) not null,
  online_discount_mxn numeric(10,2) not null default 0,
  coupon_code text,
  coupon_discount_mxn numeric(10,2) not null default 0,
  total_mxn numeric(10,2) not null,
  checked_in boolean not null default false,
  checked_in_at timestamptz,
  created_at timestamptz default now()
);

create unique index if not exists uniq_valmont_doctor_slot
  on public.appointments (doctor_id, date, time)
  where status <> 'cancelada';

-- 9. Historial clínico / Expedientes
create table if not exists public.clinical_records (
  id uuid primary key default gen_random_uuid(),
  patient_email text not null,
  patient_name text not null,
  doctor_id int references public.doctors(id),
  hospital_id int references public.hospitals(id),
  visit_date date not null default current_date,
  reason text,
  diagnosis text,
  treatment text,
  prescription text,
  notes text,
  created_at timestamptz default now()
);

-- 10. Inventario por hospital (Portal de Proveedores)
create table if not exists public.inventory (
  id serial primary key,
  hospital_id int not null references public.hospitals(id) on delete cascade,
  item text not null,
  category text not null,
  quantity int not null default 0,
  min_stock int not null default 10,
  unit text not null default 'piezas',
  updated_at timestamptz default now()
);

-- 11. Función RPC para reprogramar cita validando disponibilidad
create or replace function public.reprogramar_cita(
  p_id uuid,
  p_date date,
  p_time text
) returns void
language plpgsql
security definer
as $$
begin
  update public.appointments
  set date = p_date,
      time = p_time,
      status = 'confirmada'
  where id = p_id
    and status <> 'cancelada';
end;
$$;

-- 12. Seguridad básica RLS (el backend usa service_role; el acceso público solo lee catálogos)
alter table public.hospitals enable row level security;
alter table public.specialties enable row level security;
alter table public.hospital_specialties enable row level security;
alter table public.doctors enable row level security;
alter table public.doctor_schedules enable row level security;
alter table public.appointments enable row level security;
alter table public.clinical_records enable row level security;
alter table public.inventory enable row level security;
alter table public.coupons enable row level security;
alter table public.app_users enable row level security;

drop policy if exists "public_read_hospitals" on public.hospitals;
create policy "public_read_hospitals" on public.hospitals for select using (true);
drop policy if exists "public_read_specialties" on public.specialties;
create policy "public_read_specialties" on public.specialties for select using (true);
drop policy if exists "public_read_hs" on public.hospital_specialties;
create policy "public_read_hs" on public.hospital_specialties for select using (true);
drop policy if exists "public_read_doctors" on public.doctors;
create policy "public_read_doctors" on public.doctors for select using (true);
drop policy if exists "public_read_schedules" on public.doctor_schedules;
create policy "public_read_schedules" on public.doctor_schedules for select using (true);
