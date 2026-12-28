-- One folder can be the archive of a whole client. Every folder inside it becomes a heading, and all of its files stay together in the archive.
alter table folder_mappings drop constraint folder_mappings_category_check;
alter table folder_mappings add constraint folder_mappings_category_check check (category in ('project', 'archive', 'video', 'photo', 'document', 'contract'));
