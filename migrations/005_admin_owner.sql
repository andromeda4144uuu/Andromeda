create table if not exists admin_owner (
  id smallint primary key default 1 check (id = 1),
  user_id bigint not null check (user_id > 0),
  claimed_at timestamptz not null default now()
);
