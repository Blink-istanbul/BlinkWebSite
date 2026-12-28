-- Row Level Security. Portal and admin requests run as role "authenticated" with the
-- user's id in request.jwt.claims, so these rules hold even if application code has a bug.
create or replace function app.uid() returns uuid language sql stable as
$$ select nullif(coalesce(nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'sub', ''), '')::uuid $$;

create or replace function app.role() returns text language sql stable security definer set search_path = public as
$$ select role from profiles where id = app.uid() and active $$;

create or replace function app.is_admin() returns boolean language sql stable as $$ select coalesce(app.role() in ('super_admin','admin'), false) $$;
create or replace function app.is_sales() returns boolean language sql stable as $$ select coalesce(app.role() in ('super_admin','admin','sales_manager'), false) $$;
create or replace function app.is_editor() returns boolean language sql stable as $$ select coalesce(app.role() in ('super_admin','admin','editor'), false) $$;
create or replace function app.is_staff() returns boolean language sql stable as $$ select coalesce(app.role() in ('super_admin','admin','editor','sales_manager'), false) $$;

create or replace function app.is_member(c uuid) returns boolean language sql stable security definer set search_path = public as
$$ select app.role() is not null and exists (select 1 from client_members where client_id = c and user_id = app.uid()) $$;
create or replace function app.sees_finance(c uuid) returns boolean language sql stable security definer set search_path = public as
$$ select app.role() is not null and exists (select 1 from client_members where client_id = c and user_id = app.uid() and can_view_finance) $$;

grant usage on schema app to authenticated, anon;
grant execute on all functions in schema app to authenticated, anon;
grant usage on schema public to authenticated, anon;
revoke all on all tables in schema public from anon, authenticated;
grant select, insert, update, delete on profiles, clients, client_members, projects, folder_mappings, proposals, invoices, leads, lead_files, lead_notes, cms_entries, media_assets, settings to authenticated;
grant select on audit_log, email_log to authenticated;

alter table profiles enable row level security;
alter table clients enable row level security;
alter table client_members enable row level security;
alter table projects enable row level security;
alter table folder_mappings enable row level security;
alter table proposals enable row level security;
alter table invoices enable row level security;
alter table leads enable row level security;
alter table lead_files enable row level security;
alter table lead_notes enable row level security;
alter table cms_entries enable row level security;
alter table media_assets enable row level security;
alter table settings enable row level security;
alter table audit_log enable row level security;
alter table rate_limits enable row level security;
alter table email_log enable row level security;

create policy profiles_self on profiles for select using (id = app.uid());
create policy profiles_staff_read on profiles for select using (app.is_staff());
-- Only a super admin may create, promote or edit staff; admins manage client accounts.
create policy profiles_super on profiles for all using (app.role() = 'super_admin') with check (app.role() = 'super_admin');
create policy profiles_admin_insert on profiles for insert with check (app.role() = 'admin' and role = 'client');
create policy profiles_admin_update on profiles for update using (app.role() = 'admin' and role = 'client') with check (role = 'client');

create policy clients_member on clients for select using (app.is_member(id));
create policy clients_sales on clients for all using (app.is_sales()) with check (app.is_sales());
create policy members_self on client_members for select using (user_id = app.uid());
create policy members_admin on client_members for all using (app.is_admin()) with check (app.is_admin());
create policy members_sales_read on client_members for select using (app.is_sales());

create policy projects_member on projects for select using (app.is_member(client_id));
create policy projects_sales on projects for all using (app.is_sales()) with check (app.is_sales());

create policy folders_member on folder_mappings for select using (
  app.is_member(client_id) and (category not in ('invoice','proposal','contract') or app.sees_finance(client_id)));
create policy folders_admin on folder_mappings for all using (app.is_admin()) with check (app.is_admin());
create policy folders_sales_read on folder_mappings for select using (app.is_sales());

create policy proposals_member on proposals for select using (status <> 'draft' and app.sees_finance(client_id));
create policy proposals_sales on proposals for all using (app.is_sales()) with check (app.is_sales());
create policy invoices_member on invoices for select using (status <> 'draft' and app.sees_finance(client_id));
create policy invoices_admin on invoices for all using (app.is_admin()) with check (app.is_admin());

create policy leads_sales on leads for all using (app.is_sales()) with check (app.is_sales());
create policy lead_files_sales on lead_files for all using (app.is_sales()) with check (app.is_sales());
create policy lead_notes_sales on lead_notes for all using (app.is_sales()) with check (app.is_sales());

create policy cms_editor on cms_entries for all using (app.is_editor()) with check (app.is_editor());
create policy media_editor on media_assets for all using (app.is_editor()) with check (app.is_editor());
create policy media_staff_read on media_assets for select using (app.is_staff());
create policy settings_staff_read on settings for select using (app.is_staff());
create policy settings_admin on settings for all using (app.is_admin()) with check (app.is_admin());
create policy audit_admin on audit_log for select using (app.is_admin());
create policy email_admin on email_log for select using (app.is_admin());
