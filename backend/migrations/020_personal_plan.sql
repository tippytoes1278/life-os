-- Everything that belongs to the person using this copy of the app: meals, sessions, lighter weeks, story background.
-- One row. Its contents are private and never committed. No row = an empty plan (backend/src/lib/plan.js).
create table if not exists personal_plan (
  id         int primary key default 1 check (id = 1),
  plan       jsonb not null default '{}',
  updated_at timestamptz not null default now()
);
alter table personal_plan enable row level security;
