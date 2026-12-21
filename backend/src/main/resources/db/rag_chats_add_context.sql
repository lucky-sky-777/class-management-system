ALTER TABLE rag_chats
  ADD COLUMN IF NOT EXISTS scope VARCHAR(20) NOT NULL DEFAULT 'GLOBAL',
  ADD COLUMN IF NOT EXISTS class_id BIGINT NULL,
  ADD COLUMN IF NOT EXISTS document_id BIGINT NULL;

CREATE INDEX IF NOT EXISTS idx_rag_chats_user_scope_ctx
  ON rag_chats (creator_user_id, scope, class_id, document_id, created_at DESC);
