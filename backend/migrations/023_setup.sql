-- New people set themselves up: Jack drafts a plan, the person approves it, and every change can be undone.
-- Run after 022. People can read their own rows; only the server writes plans, after the fixed limits have passed.

-- One draft per person. It changes nothing until they approve it.
create table if not exists plan_drafts (
  user_id    uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  id         uuid not null default gen_random_uuid(), -- new for each draft, so an old screen can't approve a newer one
  content    jsonb not null default '{}',             -- meals, sessions and daily steps, before portions are worked out
  answers    jsonb not null default '{}',
  open       boolean not null default true,
  day        date,                                    -- written today, and how many times: each one costs money
  tries      int not null default 0,
  updated_at timestamptz not null default now()
);

-- What the plan was before each change
create table if not exists plan_history (
  id         bigint generated always as identity primary key,
  user_id    uuid not null default auth.uid() references auth.users(id) on delete cascade,
  plan       jsonb not null,
  answers    jsonb not null,
  created_at timestamptz not null default now()
);
create index if not exists plan_history_user_idx on plan_history (user_id, id desc);

-- The third area: which of today's three steps are done (0, 1, 2)
create table if not exists area_logs (
  user_id uuid not null default auth.uid() references auth.users(id),
  day     date not null,
  done    smallint[] not null default '{}' check (done <@ array[0, 1, 2]::smallint[]),
  primary key (user_id, day)
);

do $$
declare t text;
begin
  foreach t in array array['plan_drafts', 'plan_history', 'area_logs'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists own_rows on public.%I', t);
    execute format('create policy own_rows on public.%I to authenticated using (user_id = (select auth.uid()) and (select public.is_member())) with check (user_id = (select auth.uid()) and (select public.is_member()))', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
    execute format('grant select on public.%I to authenticated', t);
  end loop;
end $$;
grant insert, update, delete on area_logs to authenticated;

-- Puts a plan live, all of it or nothing. from_draft: the draft being approved, or null for a doctor's or parent's yes.
create or replace function save_plan(who uuid, new_plan jsonb, new_answers jsonb, from_draft uuid, habit text) returns boolean
language plpgsql security definer set search_path = '' as $$
declare was jsonb; said jsonb;
begin
  if from_draft is not null then
    update public.plan_drafts set open = false where user_id = who and id = from_draft and open;
    if not found then return false; end if;
  end if;
  select plan into was from public.personal_plan where user_id = who and id = 1;
  select answers into said from public.user_profile where user_id = who and id = 1;
  if was is not null and from_draft is not null then
    insert into public.plan_history (user_id, plan, answers) values (who, was, coalesce(said, '{}'));
    delete from public.plan_history where user_id = who and id not in (select id from public.plan_history where user_id = who order by id desc limit 20);
  end if;
  insert into public.personal_plan (user_id, id, plan) values (who, 1, new_plan)
    on conflict (user_id, id) do update set plan = excluded.plan, updated_at = now();
  insert into public.user_profile (user_id, id, answers, completed_at, updated_at) values (who, 1, new_answers, now(), now())
    on conflict (user_id, id) do update set answers = excluded.answers, completed_at = now(), updated_at = now();
  if habit is not null and not exists (select 1 from public.habits where user_id = who and name = habit) then
    insert into public.habits (user_id, name) values (who, habit);
  end if;
  return true;
end $$;

-- Puts the plan before the last change back. False when there is none.
create or replace function undo_plan(who uuid) returns boolean language plpgsql security definer set search_path = '' as $$
declare h public.plan_history;
begin
  select * into h from public.plan_history where user_id = who order by id desc limit 1 for update;
  if not found then return false; end if;
  update public.personal_plan set plan = h.plan, updated_at = now() where user_id = who and id = 1;
  update public.user_profile set answers = h.answers, updated_at = now() where user_id = who and id = 1;
  delete from public.plan_history where id = h.id;
  return true;
end $$;
revoke all on function save_plan(uuid, jsonb, jsonb, uuid, text), undo_plan(uuid) from public, anon, authenticated;
grant execute on function save_plan(uuid, jsonb, jsonb, uuid, text), undo_plan(uuid) to service_role;
