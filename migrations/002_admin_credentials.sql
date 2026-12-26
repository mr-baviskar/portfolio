-- Admin credentials stored in the database.
-- Lets the owner set/rotate the admin password with plain SQL (Neon SQL editor
-- or `npm run set-password -- "..."`) without redeploying.
-- Only the bcrypt hash is stored — never the plaintext password.
-- Single-row table: to set the password, upsert the row with id = 1.

create table if not exists admin_credentials (
  id            smallint primary key default 1,
  password_hash text not null,
  updated_at    timestamptz not null default now(),
  constraint admin_credentials_singleton check (id = 1)
);
