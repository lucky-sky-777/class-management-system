-- Read-only checks. Investigate every nonzero result before baselining.
select count(*) as invalid_subjects from users where provider<>'INTERNAL' and nullif(btrim(provider_id),'') is null;
select count(*) as duplicate_identities from (
    select provider,provider_id from users where provider_id is not null group by provider,provider_id having count(*)>1
) duplicates;
select count(*) as multiple_unused_codes from (
    select user_id from password_reset_token where not used group by user_id having count(*)>1
) duplicates;
select count(*) as unsupported_files from documents
where file_extension not in ('doc','docx','ppt','pptx','pdf','txt','png','jpg','jpeg','webp')
   or length(file_name)>200;
select count(*) as missing_object_paths from documents where status='UPLOADED' and storage_path is null;
select count(*) as invalid_links from (
    select d.id from documents d left join directory_documents dd on dd.document_id=d.id group by d.id having count(dd.id)<>1
) invalid;
select conrelid::regclass,conname,pg_get_constraintdef(oid) from pg_constraint
where conrelid in ('users'::regclass,'documents'::regclass,'refresh_tokens'::regclass,'oauth_authorizations'::regclass);
select count(*) as pending_jobs from document_outbox;
select count(*) as active_uploads from documents where status='UPLOADING';
