-- Messages sent from Help to the person who runs Life OS. Each person can add and read their own; the server shows
-- them to the owner and marks them as told (notified) and done.
create table if not exists support_messages (
  id      uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id),
  kind    text not null check (kind in ('broke', 'stuck', 'idea')),
  text    text not null check (char_length(text) between 1 and 1000),
  made_at timestamptz not null default now(),
  told_at timestamptz,
  done_at timestamptz
);
create index if not exists support_messages_open on support_messages (made_at) where done_at is null;
alter table support_messages enable row level security;
create policy own_rows on support_messages to authenticated
  using (user_id = (select auth.uid()) and (select public.is_member()))
  with check (user_id = (select auth.uid()) and (select public.is_member()));
revoke all on support_messages from anon, authenticated;
grant select, insert on support_messages to authenticated;
