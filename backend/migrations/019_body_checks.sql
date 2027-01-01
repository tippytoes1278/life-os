-- The weekly check: tape measures, and body fat if he had it measured. One row a day. Photos stay in progress_photos.
create table if not exists body_checks (
  id         uuid primary key default gen_random_uuid(),
  check_date date not null unique,
  waist_cm   numeric(5,1),
  arm_cm     numeric(5,1),
  chest_cm   numeric(5,1),
  thigh_cm   numeric(5,1),
  body_fat   numeric(4,1),
  created_at timestamptz not null default now()
);
alter table body_checks enable row level security;

-- Body fat on the baseline date, as he estimates it. Null: worked out from fat_base.
alter table avatar_profile add column if not exists body_fat numeric(4,1);
