create extension if not exists vector;

create table if not exists public."users" (
  "id" bigint not null generated always as identity primary key,
  "provider" text not null check ("provider" in ('GOOGLE', 'MEZON', 'INTERNAL')) default 'INTERNAL',
  "provider_id" text null unique,
  "username" text not null unique,
  "password_hash" text null,
  "display_name" text null,
  "avatar_url" text null,
  "phone" text null,
  "email" text null,
  -- mới thêm cái này
  "status" text not null check ("status" in ('NORMAL', 'WARNING', 'BANNED')) default 'NORMAL',
  -- Trường
  "school" text null,
  -- Ngành học
  "major" text null,
  -- mới thêm cái này
  "embedding" vector (1536) not null, -- name, description
  "joined_at" timestamptz not null default now()
);

create index "index_users_username" on public."users" ("username");

create index "index_users_phone" on public."users" ("phone");

create index "index_users_email" on public."users" ("email");

create table if not exists public."classes" (
  "id" bigint not null generated always as identity primary key,
  "owner_user_id" bigint not null references public."users" ("id") on delete cascade,
  "name" text not null,
  "description" text null,
  "code" varchar(10) not null unique,
  "avatar_url" text null,
  "privacy" text not null check ("privacy" in ('PUBLIC', 'PRIVATE')) default 'PRIVATE',
  -- mới thêm cái này
  "embedding" vector (1536) not null, -- name, description
  "created_at" timestamptz not null default now()
);

create index "index_classes_code" on public."classes" ("code");

create index "idx_classes_owner_user_id" on public."classes" ("owner_user_id");

create index "idx_classes_privacy_created_at" on public."classes" ("privacy", "created_at" desc);

create table if not exists public."class_users" (
  "id" bigint not null generated always as identity primary key,
  "class_id" bigint not null references public."classes" ("id") on delete cascade,
  "user_id" bigint not null references public."users" ("id") on delete cascade,
  unique ("class_id", "user_id"),
  "role" text not null check ("role" in ('CLASS_ADMIN', 'CLASS_MEMBER')) default 'CLASS_MEMBER',
  "permissions" json null,
  "joined_at" timestamptz not null default now()
);

create index "idx_class_users_user_id_class_id" on public."class_users" ("user_id", "class_id");

create index "idx_class_users_class_id_role" on public."class_users" ("class_id", "role");

create table if not exists public."classuser_requests" (
  "id" bigint not null generated always as identity primary key,
  "class_id" bigint not null references public."classes" ("id") on delete cascade,
  "message" text null,
  "creator_user_id" bigint not null references public."users" ("id") on delete set null,
  "created_at" timestamptz not null default now(),
  "status" text not null check (
    "status" in ('PENDING', 'APPROVED', 'REJECTED', 'CANCELLED')
  ) default 'PENDING',
  "actor_user_id" bigint null references public."users" ("id") on delete set null,
  "acted_at" timestamptz null
);

create unique index "unique_index_classuser_requests_class_id_creator_user_id" on public."classuser_requests" ("class_id", "creator_user_id")
where
  "status" = 'PENDING';

create index "idx_classuser_requests_class_id_created_at" on public."classuser_requests" ("class_id", "created_at" desc);

create index "idx_classuser_requests_creator_user_id_created_at" on public."classuser_requests" ("creator_user_id", "created_at" desc);

create index "idx_classuser_requests_creator_pending" on public."classuser_requests" ("creator_user_id", "class_id")
where
  "status" = 'PENDING';

create table if not exists public."directories" (
  "id" bigint not null generated always as identity primary key,
  "class_id" bigint not null references public."classes" ("id") on delete cascade,
  "name" text not null,
  "slug" text not null,
  --"privacy" text not null check("privacy" in ('PUBLIC', 'PRIVATE')) default 'PRIVATE',
  "creator_user_id" bigint null references public."users" ("id") on delete set null,
  "created_at" timestamptz not null default now()
);

create unique index "unique_index_directories_class_id_name" on public."directories" ("class_id", "name");

create index "idx_directories_class_id_slug" on public."directories" ("class_id", "slug");

create index "idx_directories_slug" on public."directories" ("slug");

create table if not exists public."documents" (
  "id" bigint not null generated always as identity primary key,
  "key" text null,
  "storage_path" text null,
  "title" text not null,
  "description" text null,
  "file_name" text not null,
  "file_extension" text not null check (
    "file_extension" in (
      'doc',
      'docx',
      'ppt',
      'pptx',
      'pdf',
      'png',
      'jpg',
      'jpeg'
    )
  ),

  "embedding" vector (1536) not null,
  "creator_user_id" bigint not null references public."users" ("id") on delete cascade,
  "created_at" timestamptz not null default now(),
  "upload_requested_at" timestamptz null, -- Thời điểm yêu cầu thử lại gần nhất
  "ingest_started_at" timestamptz null,
  "status" text not null check ("status" in ('UPLOADING', 'UPLOADED', 'ERROR'))
);

create index "index_documents_hnsw" on public."documents" using hnsw ("embedding" vector_cosine_ops)
with
  (m = 16, ef_construction = 64);

create index "index_documents_title" on public."documents" ("title");

create index "index_documents_file_name" on public."documents" ("file_name");

create index "index_documents_file_extension" on public."documents" ("file_extension");

create index "idx_documents_key" on public."documents" ("key");

create index "idx_documents_creator_status_created_at" on public."documents" (
  "creator_user_id",
  "status",
  "created_at" desc,
  "id" desc
);

create index "idx_documents_status_created_at" on public."documents" ("status", "created_at" desc, "id" desc);

create or replace function public.normalize_document_search (value text) returns text
language sql immutable strict parallel safe as $$
  select trim(regexp_replace(
    regexp_replace(lower(trim(value)), '[.](pdf|docx?|pptx?|xlsx?|txt|md|csv)$', ''),
    '[[:space:]_-]+', ' ', 'g'))
$$;

create index "idx_documents_norm_title" on public."documents" (public.normalize_document_search ("title"))
where
  "status" = 'UPLOADED';

create index "idx_documents_norm_file_name" on public."documents" (public.normalize_document_search ("file_name"))
where
  "status" = 'UPLOADED';

create unique index "uq_documents_storage_path" on public."documents" ("storage_path");

create index "idx_documents_upload_pending" on public."documents" ("created_at")
where
  "status" = 'UPLOADING';

create table if not exists public."document_outbox" (
  "id" bigint not null generated always as identity primary key,
  "document_id" bigint not null,
  "storage_path" text not null,
  "operation" text not null check ("operation" in ('UPLOAD', 'PUBLISH', 'DELETE')),
  "class_id" bigint null,
  "file_name" text null,
  "mime_type" text null,
  "file_size" bigint null,
  "attempts" integer not null default 0,
  "next_attempt" timestamptz not null default now()
);

create index "idx_document_outbox_due" on public."document_outbox" ("next_attempt", "id");

create index "idx_document_outbox_order" on public."document_outbox" ("document_id", "id");

create table if not exists public."document_upload_parts" (
  "job_id" bigint not null references public."document_outbox" ("id") on delete cascade,
  "part_number" integer not null,
  "payload" bytea not null,
  primary key ("job_id", "part_number")
);

create or replace function public.enqueue_document_delete () returns trigger
language plpgsql as $$
begin
  insert into public."document_outbox" ("document_id", "storage_path", "operation")
  values (old."id", old."storage_path", 'DELETE');
  return old;
end;
$$;

create trigger "document_delete_outbox"
after delete on public."documents"
for each row
when (old."storage_path" is not null)
execute function public.enqueue_document_delete ();

create table if not exists public."class_histories" (
  "id" bigint not null generated always as identity primary key,
  "user_id" bigint not null references public."users" ("id") on delete cascade,
  "class_id" bigint not null references public."classes" ("id") on delete cascade,
  "joined_at" timestamptz not null default now()
);

create table if not exists public."search_histories" (
  "id" bigint not null generated always as identity primary key,
  "user_id" bigint not null references public."users" ("id") on delete cascade,
  "search_query" text not null,
  "searched_at" timestamptz not null default now()
);

create index "idx_search_histories_user_searched_at" on public."search_histories" ("user_id", "searched_at" desc, "id" desc);

create index "idx_search_histories_user_norm_query" on public."search_histories" (
  "user_id",
  lower(trim("search_query")),
  "searched_at" desc,
  "id" desc
);

create table if not exists public."download_histories" (
  "id" bigint not null generated always as identity primary key,
  "user_id" bigint not null references public."users" ("id") on delete cascade,
  "document_id" bigint not null references public."documents" ("id") on delete cascade,
  "downloaded_at" timestamptz not null default now()
);

create table if not exists public."topics" (
  "id" bigint not null generated always as identity primary key,
  "name" text not null,
  "slug" text not null
);

create unique index "unique_index_topics_slug" on public."topics" ("slug");

create table if not exists public."interests" (
  "id" bigint not null generated always as identity primary key,
  "user_id" bigint not null references public."users" ("id") on delete cascade,
  "topic_ids" json null
);

create index "idx_interests_user_id" on public."interests" ("user_id");

create index "idx_interests_topic_ids_gin" on public."interests" using gin ((("topic_ids")::jsonb) jsonb_path_ops);

create table if not exists public."friends" (
  "id" bigint not null generated always as identity primary key,
  "user_1_id" bigint not null references public."users" ("id") on delete cascade,
  "user_2_id" bigint not null references public."users" ("id") on delete cascade,
  "friended_at" timestamptz not null default now()
);

create unique index "unique_index_friends_user_1_id_user_2_id" on public."friends" ("user_1_id", "user_2_id");

create unique index "unique_index_friends_user_2_id_user_1_id" on public."friends" ("user_2_id", "user_1_id");

create table if not exists public."followings" (
  "id" bigint not null generated always as identity primary key,
  "user_id" bigint not null references public."users" ("id") on delete cascade,
  "following_user_id" bigint not null references public."users" ("id") on delete cascade,
  "sent_at" timestamptz not null default now()
);

create unique index "unique_index_followings_user_id_following_user_id" on public."followings" ("user_id", "following_user_id");

create index "idx_followings_following_user_id_user_id" on public."followings" ("following_user_id", "user_id");

create table if not exists public."followers" (
  "id" bigint not null generated always as identity primary key,
  "user_id" bigint not null references public."users" ("id") on delete cascade,
  "follower_user_id" bigint not null references public."users" ("id") on delete cascade,
  "received_at" timestamptz not null default now()
);

create unique index "unique_index_followers_user_id_follower_user_id" on public."followers" ("user_id", "follower_user_id");

create index "idx_followers_follower_user_id_user_id" on public."followers" ("follower_user_id", "user_id");

create table if not exists public."report_categories" (
  "id" bigint not null generated always as identity primary key,
  "name" text not null,
  "slug" text not null
);

create unique index "unique_index_report_categories_slug" on public."report_categories" ("slug");

create table if not exists public."document_reports" (
  "id" bigint not null generated always as identity primary key,
  "document_id" bigint not null references public."documents" ("id") on delete cascade,
  "report_category_id" bigint null references public."report_categories" ("id") on delete set null,
  "description" text null,
  "creator_user_id" bigint null references public."users" ("id") on delete set null,
  "created_at" timestamptz not null default now(),
  "status" text not null check (
    "status" in ('PENDING', 'APPROVED', 'REJECTED', 'CANCELLED')
  ) default 'PENDING',
  "actor_user_id" bigint null references public."users" ("id") on delete set null,
  "acted_at" timestamptz null
);

create table if not exists public."document_moderations" (
  "id" bigint not null generated always as identity primary key,
  "document_id" bigint not null references public."documents" ("id") on delete cascade,
  "created_at" timestamptz not null default now(),
  "status" text not null check (
    "status" in (
      'PENDING',
      'APPROVED',
      'REJECTED' 
    )
  ) default 'PENDING',
  "actor_user_id" bigint null references public."users" ("id") on delete set null,
  "acted_at" timestamptz null
);

create table if not exists public."directory_documents" (
  "id" bigint not null generated always as identity primary key,
  "directory_id" bigint not null references public."directories" ("id") on delete cascade,
  "document_id" bigint not null references public."documents" ("id") on delete cascade,
  "created_at" timestamptz not null default now()
);

create unique index "unique_index_directory_documents_directory_id_document_id" on public."directory_documents" ("directory_id", "document_id");

create unique index "uq_directory_documents_document" on public."directory_documents" ("document_id");

create table if not exists public."document_chunks" (
  "id" bigint not null generated always as identity primary key,
  "document_id" bigint not null references public."documents" ("id") on delete cascade,
  "index" smallint not null,
  "content" text not null,
  "embedding" vector (1536) not null
);

create index "index_document_chunks_hnsw" on public."document_chunks" using hnsw ("embedding" vector_cosine_ops)
with
  (m = 16, ef_construction = 64);

create unique index "uq_document_chunks_position" on public."document_chunks" ("document_id", "index");

set
  hnsw.ef_search = 100;

create table if not exists public."tags" (
  "id" bigint not null generated always as identity primary key,
  "name" text not null,
  "slug" text not null,
  "embedding" vector (1536) not null,
  "created_at" timestamptz not null default now()
);

create unique index "unique_index_tags_slug" on public."tags" ("slug");

create table if not exists public."document_tags" (
  "id" bigint not null generated always as identity primary key,
  "document_id" bigint not null references public."documents" ("id") on delete cascade,
  "tag_ids" bigint[] null,
  "internal_tags" text[] null,
  "updated_at" timestamptz null
);

create index "index_document_tags_tag_ids" on public."document_tags" using gin ("tag_ids");

create unique index "unique_document_tags_document_id" on public."document_tags" ("document_id");

create index "idx_document_tags_internal_tags" on public."document_tags" using gin ("internal_tags");

create table if not exists public."document_images" (
  "id" bigint not null generated always as identity primary key,
  "document_id" bigint not null references public."documents" ("id") on delete cascade,
  "key" text not null,
  "content" text null,
  "embedding" vector (1536) not null,
  "created_at" timestamptz not null default now()
);

create unique index "unique_index_document_images_key" on public."document_images" ("key");

create table if not exists public."document_bookmarks" (
  "id" bigint not null generated always as identity primary key,
  "document_id" bigint not null references public."documents" ("id") on delete cascade,
  "creator_user_id" bigint not null references public."users" ("id") on delete cascade,
  "created_at" timestamptz not null default now()
);

create index "idx_document_bookmarks_document_creator" on public."document_bookmarks" ("document_id", "creator_user_id");

create index "idx_document_bookmarks_creator_created_at" on public."document_bookmarks" ("creator_user_id", "created_at" desc);

create table if not exists public."document_views" (
  "id" bigint not null generated always as identity primary key,
  "document_id" bigint not null references public."documents" ("id") on delete cascade,
  "creator_user_id" bigint not null references public."users" ("id") on delete cascade,
  "created_at" timestamptz not null default now()
);

create index "idx_document_views_document_creator" on public."document_views" ("document_id", "creator_user_id");

create index "idx_document_views_creator_created_at" on public."document_views" ("creator_user_id", "created_at" desc);

create table if not exists public."document_downloads" (
  "id" bigint not null generated always as identity primary key,
  "document_id" bigint not null references public."documents" ("id") on delete cascade,
  "creator_user_id" bigint not null references public."users" ("id") on delete cascade,
  "created_at" timestamptz not null default now()
);

create index "idx_document_downloads_document_creator" on public."document_downloads" ("document_id", "creator_user_id");

create index "idx_document_downloads_creator_created_at" on public."document_downloads" ("creator_user_id", "created_at" desc);

create table if not exists public."invalidated_access_tokens" (
  "id" bigint not null generated always as identity primary key,
  "jti" text not null unique,
  "expiry_date" timestamptz not null
);

create index "index_invalidated_access_tokens_jti" on public."invalidated_access_tokens" ("jti");

create index "index_invalidated_access_tokens_expiry_date" on public."invalidated_access_tokens" ("expiry_date");

create table if not exists public."refresh_tokens" (
  "id" bigint not null generated always as identity primary key,
  "jti" text not null unique,
  "expiry_date" timestamptz not null,
  "revoked" boolean not null default false
);

create index "index_refresh_tokens_jti" on public."refresh_tokens" ("jti");

create index "index_refresh_tokens_expiry_date" on public."refresh_tokens" ("expiry_date");

create index "idx_refresh_tokens_revoked" on public."refresh_tokens" ("id")
where
  "revoked" = true;

create table if not exists public."oauth_authorizations" (
  "code" text not null primary key,
  "origin" text not null,
  "provider" text not null check ("provider" in ('GOOGLE', 'MEZON')),
  "access_token" text not null,
  "refresh_token" text not null,
  "expiry_date" timestamptz not null,
  "used" boolean not null default false
);

create index "idx_oauth_authorizations_expiry_date" on public."oauth_authorizations" ("expiry_date");

create index "idx_oauth_authorizations_used" on public."oauth_authorizations" ("code")
where
  "used" = true;

create table if not exists public."api_keys" (
  "id" bigint not null generated always as identity primary key,
  "description" text null,
  "provider" text not null check ("provider" in ('GEMINI', 'OPENAI')),
  "key_encrypt" text not null
);

create table if not exists public."rag_chats" (
  "id" bigint not null generated always as identity primary key,
  "class_id" bigint null references public."classes" ("id") on delete set null,
  "document_id" bigint null references public."documents" ("id") on delete set null,
  "scope" varchar(20) not null check ("scope" in ('GLOBAL', 'CLASS', 'DOCUMENT')) default 'GLOBAL',
  "question" text not null,
  "answer" text not null,
  "creator_user_id" bigint not null references public."users" ("id") on delete cascade,
  "created_at" timestamptz not null default now()
);

create index "idx_rag_chats_user_scope_ctx" on public."rag_chats" (
  "creator_user_id",
  "scope",
  "class_id",
  "document_id",
  "created_at" desc
);

create index "idx_rag_chats_user_scope_created" on public."rag_chats" (
  "creator_user_id",
  "scope",
  "created_at" desc,
  "id" desc
);

create index "idx_rag_chats_doc_history" on public."rag_chats" (
  "creator_user_id",
  "scope",
  "document_id",
  coalesce("class_id", 0),
  "created_at" desc,
  "id" desc
)
where
  "scope" = 'DOCUMENT';

create table if not exists public."password_reset_token" (
  "id" bigint generated always as identity primary key, -- Khóa chính, tự tăng
  "user_id" bigint not null references public."users" ("id"), -- Tài khoản yêu cầu đặt lại mật khẩu
  "code_hash" text not null, -- Mã OTP đã băm (hash), không lưu mã gốc
  "expiry_date" timestamptz not null, -- Thời điểm mã OTP hết hạn (thường +10 phút)
  "attempts" integer not null default 0, -- Số lần người dùng nhập sai mã
  "used" boolean not null default false, -- Mã đã được dùng để đổi mật khẩu hay chưa
  "created_at" timestamptz not null default now() -- Thời điểm mã được tạo ra
);

create index if not exists "index_password_reset_token_user_id" on public."password_reset_token" ("user_id");

create index if not exists "index_password_reset_token_expiry_date" on public."password_reset_token" ("expiry_date");

create index if not exists "idx_password_reset_token_user_unused_id" on public."password_reset_token" ("user_id", "id" desc)
where
  "used" = false;

create table if not exists public."document_metadata" (
  "id" bigint not null generated always as identity primary key,
  "document_id" bigint not null references public."documents" ("id") on delete cascade,
  "metadata" jsonb not null default '{}'::jsonb,
  "created_at" timestamptz not null default now()
);

create unique index "unique_index_document_metadata_document_id" on public."document_metadata" ("document_id");

create table if not exists public."recommendation_models" (
  "id" bigint not null generated always as identity primary key,
  "embedding_model" text not null,
  "embedding_dimension" integer not null default 1536,
  "cluster_count" integer not null,
  "fuzziness" double precision not null default 2.0,
  "min_iterations" integer not null default 5,
  "max_iterations" integer not null default 100,
  "convergence_delta" double precision not null default 1e-6,
  "status" text not null check ("status" in ('TRAINING', 'READY', 'FAILED')) default 'TRAINING',
  "created_at" timestamptz not null default now(),
  "trained_at" timestamptz null,
  check ("embedding_dimension" = 1536),
  check ("cluster_count" > 0),
  check ("fuzziness" > 1),
  check ("min_iterations" >= 0),
  check ("max_iterations" >= "min_iterations"),
  check ("convergence_delta" > 0)
);

create index "idx_recommendation_models_status_trained_at" on public."recommendation_models" ("status", "trained_at" desc);

create table if not exists public."recommendation_clusters" (
  "id" bigint not null generated always as identity primary key,
  "model_id" bigint not null references public."recommendation_models" ("id") on delete cascade,
  "cluster_index" integer not null,
  "center_embedding" vector (1536) not null,
  unique ("model_id", "cluster_index"),
  check ("cluster_index" >= 0)
);

create table if not exists public."document_cluster_memberships" (
  "id" bigint not null generated always as identity primary key,
  "document_id" bigint not null references public."documents" ("id") on delete cascade,
  "cluster_id" bigint not null references public."recommendation_clusters" ("id") on delete cascade,
  "membership" double precision not null,
  unique ("document_id", "cluster_id"),
  check (
    "membership" >= 0
    and "membership" <= 1
  )
);

create index "index_document_cluster_memberships_cluster_id_membership" on public."document_cluster_memberships" ("cluster_id", "membership" desc);

create table if not exists public."groups" (
  "id" bigint not null generated always as identity primary key,
  "class_id" bigint not null references public."classes" ("id") on delete cascade,
  "name" text null,
  "created_at" timestamptz not null default now()
);

create table if not exists public."group_users" (
  "id" bigint not null generated always as identity primary key,
  "class_id" bigint not null references public."classes" ("id") on delete cascade,
  "group_id" bigint not null references public."groups" ("id") on delete cascade,
  "user_id" bigint not null references public."users" ("id") on delete cascade,
  unique ("class_id", "group_id", "user_id"),
  "role" text not null check ("role" in ('GROUP_LEADER', 'GROUP_MEMBER')) default 'GROUP_MEMBER',
  "desk" smallint null,
  "desk_position" smallint null,
  "attendance_status" text not null check (
    "attendance_status" in ('PRESENT', 'ABSENT_EXCUSED', 'ABSENT_UNEXCUSED')
  ) default 'ABSENT_UNEXCUSED',
  "joined_at" timestamptz not null default now()
);

create index "index_group_users_class_id_group_id_user_id" on public."group_users" ("class_id", "group_id", "user_id");

create table if not exists public."activities" (
  "id" bigint not null generated always as identity primary key,
  "class_id" bigint not null references public."classes" ("id") on delete cascade,
  "name" text not null,
  "description" text null,
  "start_at" timestamptz null,
  "end_at" timestamptz null,
  "registration_end_at" timestamptz null,
  "location" text null,
  "point" smallint null,
  "is_mandatory" boolean not null default false,
  "created_at" timestamptz not null default now()
);

create table if not exists public."activity_registrations" (
  "id" bigint not null generated always as identity primary key,
  "class_id" bigint not null references public."classes" ("id") on delete cascade,
  "activity_id" bigint not null references public."activities" ("id") on delete cascade,
  "proof_url" text null,
  "created_at" timestamptz not null default now(),
  "creator_user_id" bigint null references public."users" ("id") on delete set null,
  "status" text not null check (
    "status" in ('PENDING', 'APPROVED', 'REJECTED', 'CANCELLED')
  ) default 'PENDING',
  "actor_user_id" bigint null references public."users" ("id") on delete set null
);

create unique index "unique_index_activity_registrations_class_id_activity_id_creator_user_id" on public."activity_registrations" ("class_id", "activity_id", "creator_user_id")
where
  "status" = 'PENDING';

create table if not exists public."absence_requests" (
  "id" bigint not null generated always as identity primary key,
  "class_id" bigint not null references public."classes" ("id") on delete cascade,
  "reason" text not null,
  "from" timestamptz not null check ("from" >= now()),
  "to" timestamptz not null check ("to" > now()),
  "proof_url" text null,
  "creator_user_id" bigint not null references public."users" ("id") on delete set null,
  "created_at" timestamptz not null default now(),
  "status" text not null check (
    "status" in ('PENDING', 'APPROVED', 'REJECTED', 'CANCELLED')
  ) default 'PENDING',
  "actor_user_id" bigint null references public."users" ("id") on delete set null,
  "acted_at" timestamptz null
);

create unique index "unique_index_absence_requests_class_id_creator_user_id" on public."absence_requests" ("class_id", "creator_user_id")
where
  "status" = 'PENDING';

create table if not exists public."points" (
  "id" bigint not null generated always as identity primary key,
  "class_id" bigint not null references public."classes" ("id") on delete cascade,
  "group_id" bigint not null references public."groups" ("id") on delete cascade,
  "description" text not null,
  "point" smallint not null default 0,
  "actor_user_id" bigint null references public."users" ("id") on delete set null,
  "created_at" timestamptz not null default now()
);

create table if not exists public."funds" (
  "id" bigint not null generated always as identity primary key,
  "class_id" bigint not null references public."classes" ("id") on delete cascade,
  "type" text not null check ("type" in ('INCOME', 'EXPENSE')),
  "amount" bigint not null check ("amount" <> 0),
  "title" text not null,
  "description" text null,
  "created_at" timestamptz not null default now(),
  "creator_user_id" bigint null references public."users" ("id") on delete set null
);

create table if not exists public."fund_payments" (
  "id" bigint not null generated always as identity primary key,
  "class_id" bigint not null references public."classes" ("id") on delete cascade,
  "fund_id" bigint not null references public."funds" ("id") on delete cascade,
  "proof_url" text null,
  "created_at" timestamptz not null default now(),
  "creator_user_id" bigint null references public."users" ("id") on delete set null,
  "status" text not null check (
    "status" in ('PENDING', 'APPROVED', 'REJECTED', 'CANCELLED')
  ) default 'PENDING',
  "actor_user_id" bigint null references public."users" ("id") on delete set null
);

create unique index "unique_index_fund_payments_class_id_fund_id_creator_user_id" on public."fund_payments" ("class_id", "fund_id", "creator_user_id")
where
  "status" = 'PENDING';

create table if not exists public."payment_accounts" (
  "id" bigint not null generated always as identity primary key,
  "class_id" bigint not null references public."classes" ("id") on delete cascade,
  "bank_code" text not null,
  "number" text not null,
  "name" text not null,
  "qr_code_url" text not null,
  "creator_user_id" bigint null references public."users" ("id") on delete set null,
  "created_at" timestamptz not null default now()
);
