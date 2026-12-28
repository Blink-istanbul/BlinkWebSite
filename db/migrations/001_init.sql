-- BLINK core schema. Runs unchanged on Supabase and on the local development Postgres.
create extension if not exists pgcrypto;
create schema if not exists app;

-- ───────────────────────────── identities
create table profiles (
  id uuid primary key,
  email text not null unique check (email = lower(email)),
  full_name text not null default '',
  role text not null default 'client' check (role in ('super_admin','admin','editor','sales_manager','client')),
  locale text not null default 'en' check (locale in ('en','tr')),
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table clients (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  country text not null default '',
  notes text not null default '',
  is_demo boolean not null default false,
  created_at timestamptz not null default now()
);

create table client_members (
  client_id uuid not null references clients(id) on delete cascade,
  user_id uuid not null references profiles(id) on delete cascade,
  can_view_finance boolean not null default false,
  created_at timestamptz not null default now(),
  primary key (client_id, user_id)
);
create index client_members_user on client_members(user_id);

-- ───────────────────────────── client projects
create table projects (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references clients(id) on delete cascade,
  code text not null unique,
  title text not null,
  summary jsonb not null default '{"en":"","tr":""}',
  status text not null default 'proposal' check (status in ('proposal','approved','pre_production','in_production','post_production','completed','archived')),
  starts_on date,
  delivered_on date,
  cover_asset text,
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index projects_client on projects(client_id);

-- A client can only ever reach files that live under one of these mapped folders.
create table folder_mappings (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references clients(id) on delete cascade,
  project_id uuid references projects(id) on delete cascade,
  category text not null check (category in ('video','photo','document','contract','invoice','proposal')),
  label text not null default '',
  provider text not null default 'demo' check (provider in ('demo','google')),
  folder_ref text not null,
  created_at timestamptz not null default now(),
  unique (provider, folder_ref)
);
create index folder_mappings_client on folder_mappings(client_id);

create table proposals (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references clients(id) on delete cascade,
  project_id uuid references projects(id) on delete set null,
  number text not null unique,
  title text not null,
  status text not null default 'draft' check (status in ('draft','sent','approved','declined','expired')),
  amount numeric(12,2),
  currency text not null default 'USD' check (currency in ('USD','EUR','GBP','TRY')),
  valid_until date,
  file_ref text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index proposals_client on proposals(client_id);

create table invoices (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references clients(id) on delete cascade,
  project_id uuid references projects(id) on delete set null,
  number text not null unique,
  issued_on date not null default current_date,
  due_on date,
  amount numeric(12,2) not null,
  currency text not null default 'USD' check (currency in ('USD','EUR','GBP','TRY')),
  status text not null default 'draft' check (status in ('draft','sent','paid','overdue','void')),
  file_ref text,
  created_at timestamptz not null default now()
);
create index invoices_client on invoices(client_id);

-- ───────────────────────────── leads
create table leads (
  id uuid primary key default gen_random_uuid(),
  ref text not null unique,
  kind text not null check (kind in ('project','agency','meeting','contact')),
  stage text not null default 'new' check (stage in ('new','contacted','meeting_scheduled','brief_received','proposal_sent','negotiation','won','lost')),
  full_name text not null,
  email text not null,
  phone text,
  company text,
  website text,
  industry text,
  market text,
  needs text[] not null default '{}',
  description text,
  objectives text,
  budget text,
  budget_currency text,
  timeline text,
  reference_links text,
  notes text,
  extra jsonb not null default '{}',
  locale text not null default 'en',
  source text not null default 'direct',
  landing_path text,
  utm jsonb not null default '{}',
  privacy_ack_at timestamptz not null,
  assigned_to uuid references profiles(id) on delete set null,
  follow_up_on date,
  submission_key uuid unique, -- makes retries idempotent
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index leads_stage on leads(stage, created_at desc);

create table lead_files (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid not null references leads(id) on delete cascade,
  name text not null,
  mime text not null,
  size bigint not null,
  storage_key text not null unique,
  created_at timestamptz not null default now()
);

create table lead_notes (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid not null references leads(id) on delete cascade,
  author_id uuid references profiles(id) on delete set null,
  body text not null,
  created_at timestamptz not null default now()
);

-- ───────────────────────────── content
create table cms_entries (
  id uuid primary key default gen_random_uuid(),
  collection text not null check (collection in ('projects','lab','services','landings','articles','team','logos','legal','pages')),
  key text not null,
  status text not null default 'draft' check (status in ('draft','published')),
  is_demo boolean not null default false,
  sort integer not null default 0,
  data jsonb not null,
  updated_by uuid references profiles(id) on delete set null,
  updated_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  unique (collection, key)
);
create index cms_entries_lookup on cms_entries(collection, status, sort);

create table media_assets (
  id text primary key check (id ~ '^[a-z0-9][a-z0-9-]*$'),
  kind text not null check (kind in ('image','video')),
  data jsonb not null,
  is_demo boolean not null default false,
  updated_by uuid references profiles(id) on delete set null,
  updated_at timestamptz not null default now()
);

create table settings (
  key text primary key,
  value jsonb not null,
  is_public boolean not null default false,
  updated_at timestamptz not null default now()
);

-- ───────────────────────────── operations
create table audit_log (
  id bigint generated always as identity primary key,
  actor_id uuid,
  actor_email text,
  action text not null,
  entity text not null,
  entity_id text,
  meta jsonb not null default '{}',
  ip_hash text,
  created_at timestamptz not null default now()
);
create index audit_log_created on audit_log(created_at desc);

create table rate_limits (
  bucket text not null,
  window_start timestamptz not null,
  hits integer not null default 1,
  primary key (bucket, window_start)
);

create table email_log (
  id uuid primary key default gen_random_uuid(),
  template text not null,
  recipient_masked text not null,
  locale text not null,
  provider text not null,
  status text not null check (status in ('captured','sent','failed')),
  detail text,
  created_at timestamptz not null default now()
);
