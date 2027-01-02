-- Foods a person adds from a label when the search doesn't have them. Numbers are for one `size` of g or ml,
-- or for one portion when size is empty.
create table if not exists my_foods (
  id        uuid primary key default gen_random_uuid(),
  user_id   uuid not null default auth.uid() references auth.users(id),
  name      text not null,
  size      numeric,
  measure   text not null default 'g' check (measure in ('g', 'ml')),
  calories  numeric,
  protein_g numeric not null default 0,
  carbs_g   numeric not null default 0,
  fat_g     numeric not null default 0,
  made_at   timestamptz not null default now(),
  unique (user_id, name)
);
alter table my_foods enable row level security;
drop policy if exists own_rows on my_foods;
create policy own_rows on my_foods to authenticated
  using (user_id = (select auth.uid()) and (select public.is_member()))
  with check (user_id = (select auth.uid()) and (select public.is_member()));
revoke all on my_foods from anon;
grant select, insert, update, delete on my_foods to authenticated;
