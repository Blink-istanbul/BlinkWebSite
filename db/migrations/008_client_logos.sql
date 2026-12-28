-- The logo of a client. It stands in the top left corner of that client's panel. The studio uploads it, the client reads it.
create table client_logos (
  client_id uuid primary key references clients(id) on delete cascade,
  -- One picture for each look, as WebP and cut to its edge: its colours with the black parts turned light, all of it in one light colour, and exactly as it is for a light plate.
  colour bytea not null check (octet_length(colour) between 1 and 2000000),
  white bytea not null check (octet_length(white) between 1 and 2000000),
  plate bytea not null check (octet_length(plate) between 1 and 2000000),
  width integer not null check (width > 0),
  height integer not null check (height > 0),
  look text not null default 'colour' check (look in ('colour', 'white', 'plate')),
  updated_at timestamptz not null default now()
);
alter table client_logos enable row level security;
revoke all on client_logos from anon, authenticated;
grant select, insert, update, delete on client_logos to authenticated;
create policy client_logos_member on client_logos for select using (app.is_member(client_id));
create policy client_logos_sales on client_logos for all using (app.is_sales()) with check (app.is_sales());
