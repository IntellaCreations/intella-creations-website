-- Intella Jobs. Safe to run again: it only creates what is missing.
-- Its own schema, not "public", so hosts that expose "public" over a REST API (Supabase does) never expose payroll data.
create schema if not exists intella_jobs;
set search_path to intella_jobs;

create table if not exists users (
  id serial primary key,
  name text not null,
  username text not null unique,
  email text not null unique,
  role text not null check (role in ('admin', 'employee')),
  designation text not null default '',
  phone text not null default '',
  active boolean not null default true,
  password_hash text not null,
  created_at timestamptz not null default now()
);

create table if not exists sessions (
  token_hash text primary key,
  user_id int not null references users on delete cascade,
  expires_at timestamptz not null
);

create table if not exists login_failures (
  login text not null,
  ip text not null,
  at timestamptz not null default now()
);
create index if not exists login_failures_login on login_failures (login, at);

create table if not exists jobs (
  id serial primary key,
  title text not null,
  client text not null default '',
  project text not null default '',
  priority text not null check (priority in ('low', 'normal', 'high', 'urgent')),
  assigned_to int not null references users,
  status text not null default 'open' check (status in ('open', 'in_progress', 'close_requested', 'closed', 'cancelled')),
  start_date date,
  due_date date,
  rate numeric(12, 2),
  approved_on date,
  description text not null default '',
  links text not null default '',
  note text not null default '',
  created_by int references users,
  created_at timestamptz not null default now()
);
create index if not exists jobs_assigned on jobs (assigned_to);

create table if not exists comments (
  id serial primary key,
  job_id int not null references jobs on delete cascade,
  author int not null references users,
  body text not null,
  at timestamptz not null default now()
);
create index if not exists comments_job on comments (job_id);

create table if not exists adjustments (
  id serial primary key,
  user_id int not null references users,
  month text not null check (month ~ '^\d{4}-(0[1-9]|1[0-2])$'),
  kind text not null check (kind in ('bonus', 'deduction')),
  label text not null,
  amount numeric(12, 2) not null check (amount > 0),
  created_by int references users,
  created_at timestamptz not null default now()
);

create table if not exists notifications (
  id serial primary key,
  user_id int not null references users on delete cascade,
  title text not null,
  body text not null,
  job_id int references jobs on delete cascade,
  read boolean not null default false,
  at timestamptz not null default now()
);
create index if not exists notifications_user on notifications (user_id, id desc);

create table if not exists push_subscriptions (
  endpoint text primary key,
  user_id int not null references users on delete cascade,
  p256dh text not null,
  auth text not null
);

reset search_path;
