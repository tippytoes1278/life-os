-- The rendered Jack set: one master (Day 1 look) plus body states on a muscle × body-fat grid.
-- Images live in the private 'avatar' storage bucket; the app serves them with short-lived signed URLs.
create table if not exists avatar_renders (
  id         uuid primary key default gen_random_uuid(),
  kind       text not null check (kind in ('master', 'body')),
  muscle     int not null,
  fat        int not null,
  path       text not null,
  model      text,
  created_at timestamptz not null default now(),
  unique (kind, muscle, fat)
);

insert into storage.buckets (id, name, public)
values ('avatar', 'avatar', false)
on conflict (id) do nothing;
