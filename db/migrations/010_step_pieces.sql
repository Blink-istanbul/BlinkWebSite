-- A step can be made of pieces: fifteen designs, of which eight are ready. Then what is ready counts, also before the step is done.
alter table project_tasks
  add column total smallint check (total between 2 and 999),
  add column ready smallint not null default 0;
alter table project_tasks add constraint project_tasks_ready check (ready between 0 and coalesce(total, 0));
