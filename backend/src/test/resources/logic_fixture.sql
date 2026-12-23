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
  creator_user_id bigint DEFAULT 1, status text DEFAULT 'UPLOADED', created_at timestamptz DEFAULT now(), embedding vector);
INSERT INTO documents(key,file_extension,title,file_name) VALUES ('a','pdf','Bai-tap.pdf','a.pdf'),
  ('b','pdf','Toan  roi rac','b.pdf'), ('c','pdf','Muc 1.2','c.pdf');
CREATE TABLE directory_documents (id bigserial PRIMARY KEY, directory_id bigint, document_id bigint REFERENCES documents ON DELETE CASCADE, created_at timestamptz);
INSERT INTO directory_documents(directory_id,document_id) VALUES (1,1),(1,2),(2,3);
CREATE TABLE document_chunks (id bigserial PRIMARY KEY, document_id bigint, "index" smallint, content text);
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
