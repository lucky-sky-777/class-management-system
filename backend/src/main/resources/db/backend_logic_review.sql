-- Apply with writers stopped. Duplicates abort the transaction instead of discarding data.
BEGIN;

CREATE UNIQUE INDEX IF NOT EXISTS uq_directory_documents_document ON directory_documents(document_id);
CREATE UNIQUE INDEX IF NOT EXISTS uq_document_chunks_position ON document_chunks(document_id, "index");

ALTER TABLE documents ADD COLUMN IF NOT EXISTS storage_path text;
ALTER TABLE documents ADD COLUMN IF NOT EXISTS ingest_started_at timestamptz;

UPDATE documents d
SET storage_path = 'upload/class/' || dir.class_id || '/' || dir.slug || '/' || d.key || '.' || d.file_extension
FROM directory_documents dd JOIN directories dir ON dir.id = dd.directory_id
WHERE d.id = dd.document_id AND d.storage_path IS NULL AND d.key IS NOT NULL;

CREATE UNIQUE INDEX IF NOT EXISTS uq_documents_storage_path ON documents(storage_path);
CREATE INDEX IF NOT EXISTS idx_documents_upload_pending ON documents(created_at) WHERE status = 'UPLOADING';

CREATE TABLE IF NOT EXISTS document_outbox (
    id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    document_id bigint NOT NULL,
    storage_path text NOT NULL,
    operation text NOT NULL CHECK (operation IN ('UPLOAD', 'PUBLISH', 'DELETE')),
    class_id bigint,
    file_name text,
    mime_type text,
    file_size bigint,
    attempts int NOT NULL DEFAULT 0,
    next_attempt timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_document_outbox_due ON document_outbox(next_attempt, id);
CREATE INDEX IF NOT EXISTS idx_document_outbox_order ON document_outbox(document_id, id);

-- Durable multipart staging, released on upload or terminal failure.
CREATE TABLE IF NOT EXISTS document_upload_parts (
    job_id bigint REFERENCES document_outbox(id) ON DELETE CASCADE,
    part_number int NOT NULL,
    payload bytea NOT NULL,
    PRIMARY KEY (job_id, part_number)
);

-- Covers single deletes, bulk deletes and cascades. No S3 operations before commit.
CREATE OR REPLACE FUNCTION enqueue_document_delete() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
    INSERT INTO document_outbox(document_id, storage_path, operation)
    VALUES (OLD.id, OLD.storage_path, 'DELETE');
    RETURN OLD;
END;
$$;
DROP TRIGGER IF EXISTS document_delete_outbox ON documents;
CREATE TRIGGER document_delete_outbox AFTER DELETE ON documents
FOR EACH ROW WHEN (OLD.storage_path IS NOT NULL) EXECUTE FUNCTION enqueue_document_delete();

CREATE OR REPLACE FUNCTION normalize_document_search(value text) RETURNS text
LANGUAGE sql IMMUTABLE STRICT PARALLEL SAFE AS $$
    SELECT trim(regexp_replace(
        regexp_replace(lower(trim(value)), '[.](pdf|docx?|pptx?|xlsx?|txt|md|csv)$', ''),
        '[[:space:]_-]+', ' ', 'g'))
$$;

-- Resolve stale pending requests for existing members without inventing an actor.
UPDATE classuser_requests r SET status = 'APPROVED', acted_at = now()
WHERE status = 'PENDING' AND EXISTS (
    SELECT 1 FROM class_users cu WHERE cu.class_id = r.class_id AND cu.user_id = r.creator_user_id
);

COMMIT;
