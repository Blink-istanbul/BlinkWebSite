-- DEVELOPMENT ONLY. Backing tables of the demo auth adapter. Never applied when AUTH_ADAPTER=supabase.
create schema if not exists demo_auth;
create table if not exists demo_auth.credentials (user_id uuid primary key references public.profiles(id) on delete cascade, password_hash text not null);
create table if not exists demo_auth.sessions (token_hash text primary key, user_id uuid not null references public.profiles(id) on delete cascade, expires_at timestamptz not null, created_at timestamptz not null default now());
create table if not exists demo_auth.reset_tokens (token_hash text primary key, user_id uuid not null references public.profiles(id) on delete cascade, expires_at timestamptz not null);
