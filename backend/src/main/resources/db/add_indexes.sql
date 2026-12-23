-- Idempotent index additions for existing databases (matches database.txt).
-- On large live production tables, run each statement outside a transaction using CREATE INDEX CONCURRENTLY.
-- Requires public.normalize_document_search(text) from backend_logic_review.sql.

-- classes
CREATE INDEX IF NOT EXISTS "idx_classes_owner_user_id" ON public."classes" ("owner_user_id");
CREATE INDEX IF NOT EXISTS "idx_classes_privacy_created_at" ON public."classes" ("privacy", "created_at" desc);

-- class_users
CREATE INDEX IF NOT EXISTS "idx_class_users_user_id_class_id" ON public."class_users" ("user_id", "class_id");
CREATE INDEX IF NOT EXISTS "idx_class_users_class_id_role" ON public."class_users" ("class_id", "role");

-- classuser_requests
CREATE INDEX IF NOT EXISTS "idx_classuser_requests_class_id_created_at" ON public."classuser_requests" ("class_id", "created_at" desc);
CREATE INDEX IF NOT EXISTS "idx_classuser_requests_creator_user_id_created_at" ON public."classuser_requests" ("creator_user_id", "created_at" desc);
CREATE INDEX IF NOT EXISTS "idx_classuser_requests_creator_pending" ON public."classuser_requests" ("creator_user_id", "class_id") WHERE "status" = 'PENDING';

-- directories
CREATE INDEX IF NOT EXISTS "idx_directories_class_id_slug" ON public."directories" ("class_id", "slug");
CREATE INDEX IF NOT EXISTS "idx_directories_slug" ON public."directories" ("slug");

-- documents
CREATE INDEX IF NOT EXISTS "idx_documents_key" ON public."documents" ("key");
CREATE INDEX IF NOT EXISTS "idx_documents_creator_status_created_at" ON public."documents" ("creator_user_id", "status", "created_at" desc, "id" desc);
CREATE INDEX IF NOT EXISTS "idx_documents_status_created_at" ON public."documents" ("status", "created_at" desc, "id" desc);
CREATE INDEX IF NOT EXISTS "idx_documents_norm_title" ON public."documents" (public.normalize_document_search ("title")) WHERE "status" = 'UPLOADED';
CREATE INDEX IF NOT EXISTS "idx_documents_norm_file_name" ON public."documents" (public.normalize_document_search ("file_name")) WHERE "status" = 'UPLOADED';

-- document_tags (verify no duplicate document_id rows before creating the unique index)
CREATE UNIQUE INDEX IF NOT EXISTS "unique_document_tags_document_id" ON public."document_tags" ("document_id");
CREATE INDEX IF NOT EXISTS "idx_document_tags_internal_tags" ON public."document_tags" USING gin ("internal_tags");

-- document_bookmarks / document_views / document_downloads
CREATE INDEX IF NOT EXISTS "idx_document_bookmarks_document_creator" ON public."document_bookmarks" ("document_id", "creator_user_id");
CREATE INDEX IF NOT EXISTS "idx_document_bookmarks_creator_created_at" ON public."document_bookmarks" ("creator_user_id", "created_at" desc);
CREATE INDEX IF NOT EXISTS "idx_document_views_document_creator" ON public."document_views" ("document_id", "creator_user_id");
CREATE INDEX IF NOT EXISTS "idx_document_views_creator_created_at" ON public."document_views" ("creator_user_id", "created_at" desc);
CREATE INDEX IF NOT EXISTS "idx_document_downloads_document_creator" ON public."document_downloads" ("document_id", "creator_user_id");
CREATE INDEX IF NOT EXISTS "idx_document_downloads_creator_created_at" ON public."document_downloads" ("creator_user_id", "created_at" desc);

-- followings / followers
CREATE INDEX IF NOT EXISTS "idx_followings_following_user_id_user_id" ON public."followings" ("following_user_id", "user_id");
CREATE INDEX IF NOT EXISTS "idx_followers_follower_user_id_user_id" ON public."followers" ("follower_user_id", "user_id");

-- search_histories
CREATE INDEX IF NOT EXISTS "idx_search_histories_user_searched_at" ON public."search_histories" ("user_id", "searched_at" desc, "id" desc);
CREATE INDEX IF NOT EXISTS "idx_search_histories_user_norm_query" ON public."search_histories" ("user_id", lower(trim("search_query")), "searched_at" desc, "id" desc);

-- interests
CREATE INDEX IF NOT EXISTS "idx_interests_user_id" ON public."interests" ("user_id");
CREATE INDEX IF NOT EXISTS "idx_interests_topic_ids_gin" ON public."interests" USING gin ((("topic_ids")::jsonb) jsonb_path_ops);

-- rag_chats
CREATE INDEX IF NOT EXISTS "idx_rag_chats_user_scope_created" ON public."rag_chats" ("creator_user_id", "scope", "created_at" desc, "id" desc);
CREATE INDEX IF NOT EXISTS "idx_rag_chats_doc_history" ON public."rag_chats" ("creator_user_id", "scope", "document_id", coalesce("class_id", 0), "created_at" desc, "id" desc) WHERE "scope" = 'DOCUMENT';

-- recommendation_models
CREATE INDEX IF NOT EXISTS "idx_recommendation_models_status_trained_at" ON public."recommendation_models" ("status", "trained_at" desc);

-- password_reset_token / refresh_tokens / oauth_authorizations
CREATE INDEX IF NOT EXISTS "idx_password_reset_token_user_unused_id" ON public."password_reset_token" ("user_id", "id" desc) WHERE "used" = false;
CREATE INDEX IF NOT EXISTS "idx_refresh_tokens_revoked" ON public."refresh_tokens" ("id") WHERE "revoked" = true;
CREATE INDEX IF NOT EXISTS "idx_oauth_authorizations_expiry_date" ON public."oauth_authorizations" ("expiry_date");
CREATE INDEX IF NOT EXISTS "idx_oauth_authorizations_used" ON public."oauth_authorizations" ("code") WHERE "used" = true;
