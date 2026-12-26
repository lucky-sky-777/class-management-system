-- Minimal tables for repository/transaction tests. Vector similarity is outside this fixture.
CREATE DOMAIN vector AS text;
CREATE TABLE users (id bigint PRIMARY KEY, display_name text, avatar_url text, status text NOT NULL DEFAULT 'NORMAL');
INSERT INTO users(id, display_name) VALUES (1,'A'),(2,'B'),(3,'C'),(4,'D'),(5,'E'),(6,'F'),(99,'Blocked');
CREATE TABLE classes (id bigserial PRIMARY KEY, owner_user_id bigint, privacy text DEFAULT 'PRIVATE',
  name text, avatar_url text, code text, description text, created_at timestamptz DEFAULT now(), embedding vector);
INSERT INTO classes(owner_user_id, name, privacy) VALUES (1,'A','PUBLIC'), (1,'B','PRIVATE');
CREATE TABLE class_users (id bigserial PRIMARY KEY, user_id bigint CHECK(user_id <> 99), class_id bigint, role text,
  permissions json, joined_at timestamptz DEFAULT now(), UNIQUE(user_id, class_id));
INSERT INTO class_users(user_id,class_id,role) VALUES (1,1,'CLASS_ADMIN'), (1,2,'CLASS_ADMIN');
CREATE TABLE classuser_requests (id bigserial PRIMARY KEY, class_id bigint, creator_user_id bigint, message text,
  actor_user_id bigint, acted_at timestamptz, created_at timestamptz DEFAULT now(), status text DEFAULT 'PENDING');
CREATE TABLE directories (id bigint PRIMARY KEY, class_id bigint, slug text, name text, creator_user_id bigint, created_at timestamptz);
INSERT INTO directories VALUES (1,1,'a','A'),(2,2,'b','B');
CREATE TABLE documents (id bigserial PRIMARY KEY, key text, file_extension text, title text, description text, file_name text,
  storage_path text, upload_requested_at timestamptz, ingest_started_at timestamptz,
  creator_user_id bigint DEFAULT 1, status text DEFAULT 'UPLOADED', created_at timestamptz DEFAULT now(), embedding vector);
INSERT INTO documents(key,file_extension,title,file_name,storage_path) VALUES
  ('a','pdf','Bai-tap.pdf','a.pdf','upload/class/1/a/a.pdf'),
  ('b','pdf','Toan  roi rac','b.pdf','upload/class/1/a/b.pdf'),
  ('c','pdf','Muc 1.2','c.pdf','upload/class/2/b/c.pdf');
CREATE UNIQUE INDEX uq_documents_storage_path ON documents(storage_path);
CREATE TABLE directory_documents (id bigserial PRIMARY KEY, directory_id bigint, document_id bigint REFERENCES documents ON DELETE CASCADE, created_at timestamptz);
CREATE UNIQUE INDEX uq_directory_documents_document ON directory_documents(document_id);
INSERT INTO directory_documents(directory_id,document_id) VALUES (1,1),(1,2),(2,3);
CREATE TABLE document_chunks (id bigserial PRIMARY KEY, document_id bigint, "index" smallint, content text);
CREATE UNIQUE INDEX uq_document_chunks_position ON document_chunks(document_id, "index");
CREATE TABLE document_outbox (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  document_id bigint NOT NULL, storage_path text NOT NULL,
  operation text NOT NULL CHECK (operation IN ('UPLOAD', 'PUBLISH', 'DELETE')),
  class_id bigint, file_name text, mime_type text, file_size bigint,
  attempts int NOT NULL DEFAULT 0, next_attempt timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE document_upload_parts (
  job_id bigint REFERENCES document_outbox(id) ON DELETE CASCADE,
  part_number int NOT NULL, payload bytea NOT NULL, PRIMARY KEY (job_id, part_number)
);
CREATE FUNCTION enqueue_document_delete() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  INSERT INTO document_outbox(document_id, storage_path, operation)
  VALUES (OLD.id, OLD.storage_path, 'DELETE');
  RETURN OLD;
END;
$$;
CREATE TRIGGER document_delete_outbox AFTER DELETE ON documents
FOR EACH ROW WHEN (OLD.storage_path IS NOT NULL) EXECUTE FUNCTION enqueue_document_delete();

CREATE FUNCTION normalize_document_search(value text) RETURNS text
LANGUAGE sql IMMUTABLE STRICT PARALLEL SAFE AS $$
  SELECT trim(regexp_replace(
    regexp_replace(lower(trim(value)), '[.](pdf|docx?|pptx?|xlsx?|txt|md|csv)$', ''),
    '[[:space:]_-]+', ' ', 'g'))
$$;
CREATE TABLE document_bookmarks (id bigserial PRIMARY KEY, document_id bigint, creator_user_id bigint, created_at timestamptz DEFAULT now());
CREATE TABLE document_views (LIKE document_bookmarks);
CREATE TABLE document_downloads (LIKE document_bookmarks);
CREATE TABLE document_tags (document_id bigint, tag_ids bigint[]);
CREATE TABLE tags (id bigint, name text);
CREATE TABLE interests (id bigserial PRIMARY KEY, user_id bigint, topic_ids json);
CREATE TABLE topics (id bigint PRIMARY KEY, name text, slug text);
CREATE TABLE search_histories (id bigserial PRIMARY KEY, user_id bigint, search_query text, searched_at timestamptz DEFAULT now());
CREATE TABLE rag_chats (id bigserial PRIMARY KEY, creator_user_id bigint, scope text, class_id bigint, document_id bigint,
  question text, answer text, created_at timestamptz DEFAULT now());
CREATE TABLE followings (id bigserial PRIMARY KEY, user_id bigint, following_user_id bigint, sent_at timestamptz DEFAULT now(), UNIQUE(user_id,following_user_id));
CREATE TABLE followers (id bigserial PRIMARY KEY, user_id bigint, follower_user_id bigint, received_at timestamptz DEFAULT now(), UNIQUE(user_id,follower_user_id));
CREATE TABLE friends (id bigserial PRIMARY KEY, user_1_id bigint, user_2_id bigint, friended_at timestamptz DEFAULT now(), UNIQUE(user_1_id,user_2_id));
CREATE TABLE recommendation_clusters (id bigint PRIMARY KEY, model_id bigint, cluster_index int);
CREATE TABLE document_cluster_memberships (id bigint PRIMARY KEY, document_id bigint, cluster_id bigint, membership float8);
INSERT INTO recommendation_clusters VALUES (1,1,0);
INSERT INTO document_cluster_memberships VALUES (1,1,1,0.75);

ALTER TABLE classes ADD COLUMN external_ai_enabled boolean default true;
ALTER TABLE documents ADD COLUMN scan_status text default 'PASSED', ADD COLUMN moderation_status text default 'PASSED',
 add column needs_rescan boolean not null default false,
    add column ingest_generation uuid not null default gen_random_uuid(),
    add column file_size bigint, ADD COLUMN file_mime text, ADD COLUMN ai_status text default 'INDEXED';
CREATE TABLE rag_chat_sources(chat_id bigint,document_id bigint);
CREATE TABLE ai_jobs(document_id bigint primary key, generation uuid default gen_random_uuid(), attempts int default 0,next_attempt timestamptz default now());
CREATE TABLE security_audit(actor_id bigint,class_id bigint,external_ai_enabled boolean);
