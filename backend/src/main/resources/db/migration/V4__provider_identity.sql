alter table users drop constraint if exists users_provider_id_key;
alter table users add constraint provider_identity unique(provider, provider_id),
    add constraint valid_subject check (provider = 'INTERNAL' or (provider_id is not null and btrim(provider_id) <> ''));
delete from oauth_authorizations;
alter table oauth_authorizations drop column access_token, drop column refresh_token,
    add column user_id bigint not null references users on delete cascade;
create function invalidate_oauth_codes() returns trigger language plpgsql as $$
begin
    update oauth_authorizations set used = true where user_id = new.id and not used;
    return new;
end $$;
create trigger invalidate_oauth after update of status on users
for each row when (new.status = 'BANNED') execute function invalidate_oauth_codes();
