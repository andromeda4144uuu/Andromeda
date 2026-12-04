create table if not exists admin_throttle (
  actor_key text primary key,
  fails integer not null,
  reset_at timestamptz not null,
  locked_until timestamptz not null
);
