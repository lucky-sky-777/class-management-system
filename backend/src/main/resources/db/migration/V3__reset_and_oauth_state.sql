update password_reset_token set used = true where not used;
create unique index single_active_otp on password_reset_token(user_id) where not used;
create table oauth_states (
    state_hash text primary key,
    browser_hash text not null,
    provider text not null,
    origin text not null,
    verifier text,
    expires_at timestamptz not null
);
create index oauth_states_expiry on oauth_states(expires_at);
