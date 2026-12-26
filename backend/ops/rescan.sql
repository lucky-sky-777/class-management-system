-- Run in small batches after verifying scanner health and storage inventory.
-- Only the migration's quarantined files qualify. Rejected content requires replacement.
with batch as (
    select d.id from documents d
    where d.needs_rescan and d.status='ERROR' and d.scan_status='PENDING' and d.moderation_status='PENDING'
      and d.file_size is null and d.storage_path is not null
      and exists (select 1 from directory_documents dd where dd.document_id=d.id)
      and not exists (select 1 from document_outbox j where j.document_id=d.id)
    order by d.id limit 100 for update skip locked
), ready as (
    update documents set status='UPLOADING', needs_rescan=false, ingest_generation=gen_random_uuid(), ingest_started_at=null, upload_requested_at=now()
    where id in (select id from batch) returning id,storage_path,file_name
)
insert into document_outbox(document_id,storage_path,operation,class_id,file_name)
select d.id,d.storage_path,'PUBLISH',dir.class_id,d.file_name
from ready d join directory_documents dd on dd.document_id=d.id join directories dir on dir.id=dd.directory_id;
