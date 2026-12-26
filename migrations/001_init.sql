-- Portfolio 2.0 — initial schema.
-- One JSONB document per portfolio section, plus media, messages and
-- rate-limit bookkeeping. Applied idempotently by `npm run db:migrate`.

create table if not exists content (
  key        text primary key,
  value      jsonb not null,
  updated_at timestamptz not null default now()
);

create table if not exists media (
  id         uuid primary key default gen_random_uuid(),
  filename   text not null,
  mime       text not null,
  size       integer not null,
  bytes      bytea not null,
  created_at timestamptz not null default now()
);

create table if not exists messages (
  id         uuid primary key default gen_random_uuid(),
  name       text not null,
  email      text not null,
  message    text not null,
  ip         text,
  user_agent text,
  created_at timestamptz not null default now()
);

create table if not exists rate_events (
  id         bigserial primary key,
  bucket     text not null,
  created_at timestamptz not null default now()
);

create index if not exists rate_events_bucket_idx on rate_events (bucket, created_at);
create index if not exists messages_created_idx on messages (created_at desc);
