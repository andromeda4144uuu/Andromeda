create table if not exists site_content (
  id text primary key,
  payload jsonb not null,
  updated_at timestamptz not null default now()
);

create table if not exists site_uploads (
  name text primary key,
  content_type text not null,
  bytes bytea not null,
  updated_at timestamptz not null default now()
);
