create table users (
  id uuid default gen_random_uuid() primary key,
  email text,
  name text,
  phone text,
  role text
);

create table services (
  id uuid default gen_random_uuid() primary key,
  provider_id uuid references users(id),
  name text,
  duration_minutes int,
  price_cents int
);

create table slots (
  id uuid default gen_random_uuid() primary key,
  provider_id uuid references users(id),
  service_id uuid references services(id),
  start timestamptz,
  end timestamptz,
  price_cents int default 0,
  status text
);

create table bookings (
  id uuid default gen_random_uuid() primary key,
  slot_id uuid references slots(id),
  patient_id uuid references users(id),
  status text,
  created_at timestamptz default now(),
  notes text,
  payment_intent_id text
);
