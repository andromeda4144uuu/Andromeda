create table if not exists admin_session_secret (
  id smallint primary key default 1 check (id = 1),
  secret text not null
);
