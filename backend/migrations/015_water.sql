-- Glasses of water per day. Just a count: no target.
create table if not exists water_logs (
  day        date primary key,
  glasses    smallint not null default 0 check (glasses between 0 and 40),
  updated_at timestamptz not null default now()
);
alter table water_logs enable row level security;
