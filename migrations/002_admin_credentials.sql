create table if not exists admin_credentials (
  id smallint primary key default 1 check (id = 1),
  username_hash text not null,
  password_salt text not null,
  password_hash text not null,
  updated_at timestamptz not null default now()
);
