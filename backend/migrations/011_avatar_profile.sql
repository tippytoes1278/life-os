-- Jack's starting body, read from the Day 1 photo. The physique engine moves from here using logs.
create table if not exists avatar_profile (
  id              int primary key default 1 check (id = 1),
  muscle_base     int not null default 50,   -- 0–100
  fat_base        int not null default 40,   -- 0–100
  baseline_date   date not null,
  baseline_weight numeric(5,2),
  goal            text not null default 'cut' check (goal in ('cut', 'gain', 'maintain')),
  photo_path      text,
  created_at      timestamptz not null default now()
);

-- Day 1: 11 Dec 2026 photo set (muscle ~50, body fat ~17–21% → 40), weight 67.8 kg, cutting
insert into avatar_profile (id, muscle_base, fat_base, baseline_date, baseline_weight, goal)
values (1, 50, 40, '2026-12-11', 67.8, 'cut')
on conflict (id) do nothing;
