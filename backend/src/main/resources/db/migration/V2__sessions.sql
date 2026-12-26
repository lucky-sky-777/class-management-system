create table auth_sessions (
    id uuid primary key,
    user_id bigint not null references users on delete cascade,
    created_at timestamptz not null default now(),
    expires_at timestamptz not null,
    revoked_at timestamptz
);
create index auth_sessions_user on auth_sessions(user_id) where revoked_at is null;
delete from refresh_tokens;
alter table refresh_tokens add column session_id uuid not null references auth_sessions on delete cascade;
create index refresh_sessions on refresh_tokens(session_id);

-- Includes administrative bans made outside the application.
create function revoke_user_sessions() returns trigger language plpgsql as $$
begin
    update auth_sessions set revoked_at = now() where user_id = new.id and revoked_at is null;
    update password_reset_token set used = true where user_id = new.id and not used;
    return new;
end $$;
create trigger revoke_credentials after update of status, password_hash on users
for each row when (new.status = 'BANNED' or old.password_hash is distinct from new.password_hash)
execute function revoke_user_sessions();
