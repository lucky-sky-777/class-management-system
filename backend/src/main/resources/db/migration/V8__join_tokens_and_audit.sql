create table suggestion_tokens (
    token_hash text primary key,
    user_id bigint not null references users on delete cascade,
    class_id bigint not null references classes on delete cascade,
    expires_at timestamptz not null
);
create index suggestion_expiry on suggestion_tokens(expires_at);
create table security_audit (
    id bigint generated always as identity primary key,
    occurred_at timestamptz not null default now(),
    actor_id bigint not null,
    class_id bigint not null,
    external_ai_enabled boolean not null
);
revoke all on security_audit from public;
