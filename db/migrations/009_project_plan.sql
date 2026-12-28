-- The to-do list becomes a plan: every step belongs to a stage, says where it stands and who does it, and has its days, a note and a link.

-- A project can also be in its last stage, the delivery. So the stages of a project and those of its steps are the same four.
alter table projects drop constraint projects_status_check;
alter table projects add constraint projects_status_check check (status in ('proposal','approved','pre_production','in_production','post_production','delivery','completed','archived'));

alter table project_tasks
  add column phase text not null default 'in_production' check (phase in ('pre_production','in_production','post_production','delivery')),
  -- "waiting": the client is next, with an approval, a file or an answer.
  add column status text not null default 'todo' check (status in ('todo','doing','waiting','done')),
  add column starts_on date,
  add column owner text check (length(owner) between 1 and 80),
  add column note_en text check (length(note_en) between 1 and 1000),
  add column note_tr text check (length(note_tr) between 1 and 1000),
  add column link text check (link ~ '^https://[^[:space:]]+$' and length(link) <= 500);

update project_tasks set status = 'done' where done_at is not null;
-- The usual steps know where they belong. Everything else starts in production and is moved from there.
update project_tasks set phase = case
  when title_en in ('Brief', 'Brief and schedule', 'Concept', 'Storyboard', 'Script and storyboard') then 'pre_production'
  when title_en in ('First cut', 'Color, sound and finishing', 'Edit, color and sound') then 'post_production'
  when title_en in ('Final approval', 'Delivery', 'Masters and delivery') then 'delivery' else phase end;
alter table project_tasks alter column phase drop default;
alter table project_tasks add constraint project_tasks_done check ((status = 'done') = (done_at is not null));
alter table project_tasks add constraint project_tasks_days check (starts_on <= due_on);

-- Short news about a project, from the studio to the client.
create table project_updates (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references projects(id) on delete cascade,
  lang text not null check (lang in ('en', 'tr')),
  body text not null check (length(body) between 1 and 2000),
  created_at timestamptz not null default now()
);
create index project_updates_project on project_updates(project_id, created_at desc);
alter table project_updates enable row level security;
revoke all on project_updates from anon, authenticated;
grant select, insert, update, delete on project_updates to authenticated;
create policy project_updates_member on project_updates for select using (exists (select 1 from projects p where p.id = project_id and app.is_member(p.client_id)));
create policy project_updates_sales on project_updates for all using (app.is_sales()) with check (app.is_sales());
