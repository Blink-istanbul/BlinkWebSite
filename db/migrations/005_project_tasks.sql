-- The to-do list of a project and its planned delivery. The studio keeps the list, the client reads it.
alter table projects add column due_on date;

create table project_tasks (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references projects(id) on delete cascade,
  -- One language is enough. A client who reads the other one sees this text instead.
  title_en text check (title_en is null or length(title_en) between 1 and 200),
  title_tr text check (title_tr is null or length(title_tr) between 1 and 200),
  due_on date,
  done_at timestamptz,
  sort integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint project_tasks_title check (coalesce(title_en, title_tr) is not null)
);
create index project_tasks_project on project_tasks(project_id, sort);

alter table project_tasks enable row level security;
revoke all on project_tasks from anon, authenticated;
grant select, insert, update, delete on project_tasks to authenticated;
create policy project_tasks_member on project_tasks for select using (exists (select 1 from projects p where p.id = project_id and app.is_member(p.client_id)));
create policy project_tasks_sales on project_tasks for all using (app.is_sales()) with check (app.is_sales());

-- One folder for a whole project. The site puts films and photos into the archive and everything else into the documents.
alter table folder_mappings drop constraint folder_mappings_category_check;
alter table folder_mappings add constraint folder_mappings_category_check check (category in ('project','video','photo','document','contract','invoice','proposal'));
