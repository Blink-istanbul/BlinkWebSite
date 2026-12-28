-- Internal notes about a client live in their own table. A client may read their own row in
-- "clients" (that is how the portal knows their company name), so nothing internal may sit in it.
create table client_notes (
  client_id uuid primary key references clients(id) on delete cascade,
  body text not null default '',
  updated_at timestamptz not null default now()
);
insert into client_notes(client_id, body) select id, notes from clients where notes <> '';
alter table clients drop column notes;

alter table client_notes enable row level security;
revoke all on client_notes from anon, authenticated;
grant select, insert, update, delete on client_notes to authenticated;
create policy client_notes_sales on client_notes for all using (app.is_sales()) with check (app.is_sales());
