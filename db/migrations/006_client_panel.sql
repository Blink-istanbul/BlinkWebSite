-- Proposals and invoices are the studio's own records. The client panel shows projects, files, documents and contracts, nothing about money.
drop policy proposals_member on proposals;
drop policy invoices_member on invoices;

-- Folders for proposals and invoices were only connected to show their PDFs to clients. The connections go, the files in the drive stay where they are.
delete from folder_mappings where category in ('invoice', 'proposal');
alter table folder_mappings drop constraint folder_mappings_category_check;
alter table folder_mappings add constraint folder_mappings_category_check check (category in ('project', 'video', 'photo', 'document', 'contract'));

-- can_view_finance now means one thing: this person may see contracts.
drop policy folders_member on folder_mappings;
create policy folders_member on folder_mappings for select using (app.is_member(client_id) and (category <> 'contract' or app.sees_finance(client_id)));
