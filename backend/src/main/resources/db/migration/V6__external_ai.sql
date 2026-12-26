alter table classes add column external_ai_enabled boolean not null default false;
update classes set external_ai_enabled = true where privacy = 'PUBLIC';
alter table documents add column ai_status text not null default 'DISABLED'
    check (ai_status in ('DISABLED','PENDING','INDEXED','ERROR')),
    alter column embedding drop not null;
alter table document_chunks alter column embedding drop not null;
create table ai_jobs (
    document_id bigint primary key references documents on delete cascade,
    generation uuid not null default gen_random_uuid(),
    attempts int not null default 0,
    next_attempt timestamptz not null default now()
);
insert into ai_jobs(document_id) select id from documents;
