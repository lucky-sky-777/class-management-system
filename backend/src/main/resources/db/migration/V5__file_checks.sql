alter table documents drop constraint if exists documents_file_extension_check;
alter table documents add constraint supported_extension check
    (file_extension in ('doc','docx','ppt','pptx','pdf','txt','png','jpg','jpeg','webp')),
    add column file_mime text,
    add column needs_rescan boolean not null default false,
    add column ingest_generation uuid not null default gen_random_uuid(),
    add column file_size bigint check (file_size between 1 and 104857600),
    add column scan_status text not null default 'PENDING' check (scan_status in ('PENDING','PASSED','REJECTED')),
    add column moderation_status text not null default 'PENDING' check (moderation_status in ('PENDING','PASSED','REJECTED'));
-- Legacy objects require inspection before being made readable.
update documents set status = 'ERROR', needs_rescan = true where status = 'UPLOADED';
