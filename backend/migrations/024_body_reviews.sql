-- Jack's review of a photo set: what the logs and photos show (facts), what he says about it (words), and the
-- person's yes or no to each suggestion (answers). One per set; a yes changes nothing by itself.
create table if not exists body_reviews (
  id       uuid primary key default gen_random_uuid(),
  user_id  uuid not null default auth.uid() references auth.users(id),
  set_date date not null,
  facts    jsonb not null,
  words    jsonb not null,
  answers  jsonb not null default '{}',
  runs     int not null default 1,
  made_at  timestamptz not null default now(),
  unique (user_id, set_date)
);
alter table body_reviews enable row level security;
drop policy if exists own_rows on body_reviews;
create policy own_rows on body_reviews to authenticated
  using (user_id = (select auth.uid()) and (select public.is_member()))
  with check (user_id = (select auth.uid()) and (select public.is_member()));
revoke all on body_reviews from anon;
grant select, insert, update, delete on body_reviews to authenticated;
