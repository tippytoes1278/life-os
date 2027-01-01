-- Accounts: every row belongs to one person, and the database itself refuses to show it to anyone else.
-- Part 1. Safe while the one-passcode version is still running: nothing it uses is removed here.

-- Who may use the app. Only the server writes here; a person can read their own row.
create table if not exists members (
  user_id       uuid primary key references auth.users(id) on delete cascade,
  email         text not null,
  is_owner      boolean not null default false,
  whatsapp      boolean not null default false,
  pictures_left int default 0 check (pictures_left >= 0), -- pictures of Jack they may still draw; null = no limit
  created_at    timestamptz not null default now()
);
create unique index if not exists members_one_owner on members (is_owner) where is_owner;
alter table members enable row level security;

-- One-time links: a new account, or a new password for the account in user_id. Only a hash of the code is kept.
create table if not exists invites (
  code_hash  text primary key,
  user_id    uuid references auth.users(id) on delete cascade,
  expires_at timestamptz not null default now() + interval '7 days',
  used_at    timestamptz,
  created_at timestamptz not null default now()
);
alter table invites enable row level security;

-- Wrong passwords per email, so nobody can keep guessing
create table if not exists sign_in_tries (
  email        text primary key,
  failed       int not null default 0,
  locked_until timestamptz
);
alter table sign_in_tries enable row level security;

-- An account made behind the app's back (straight at the sign-up address) is not a member and gets nothing
create or replace function is_member() returns boolean language sql stable security definer set search_path = '' as
  $$ select exists (select 1 from public.members where user_id = auth.uid()) $$;

drop policy if exists own_row on members;
create policy own_row on members for select to authenticated using (user_id = (select auth.uid()));
revoke all on members, invites, sign_in_tries from anon, authenticated;
grant select on members to authenticated;

do $$
declare t text;
begin
  foreach t in array array['avatar_profile','avatar_renders','body_checks','checkins','diet_logs','fitness_logs','habit_completions','habits',
    'personal_plan','progress_photos','push_subscriptions','story_chapters','user_profile','water_logs','workout_exercises','workout_sets'] loop
    execute format('alter table public.%I add column if not exists user_id uuid', t);
    execute format('alter table public.%I alter column user_id set default auth.uid()', t);
    execute format('alter table public.%I drop constraint if exists %I', t, t || '_user_id_fkey');
    execute format('alter table public.%I add constraint %I foreign key (user_id) references auth.users(id)', t, t || '_user_id_fkey'); -- no cascade: deleting an account can't take logs with it
    execute format('create index if not exists %I on public.%I (user_id)', t || '_user_idx', t);
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists own_rows on public.%I', t);
    execute format('create policy own_rows on public.%I to authenticated using (user_id = (select auth.uid()) and (select public.is_member())) with check (user_id = (select auth.uid()) and (select public.is_member()))', t);
    execute format('revoke all on public.%I from anon', t);
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
  end loop;
end $$;
-- The plan is written by hand, not by the app
revoke insert, update, delete on personal_plan from authenticated;

-- One per person, instead of one in the whole database
create unique index if not exists avatar_profile_one on avatar_profile (user_id, id);
create unique index if not exists user_profile_one on user_profile (user_id, id);
create unique index if not exists personal_plan_one on personal_plan (user_id, id);
create unique index if not exists water_logs_one on water_logs (user_id, day);
create unique index if not exists story_chapters_one on story_chapters (user_id, chapter_date);
create unique index if not exists body_checks_one on body_checks (user_id, check_date);
create unique index if not exists avatar_renders_one on avatar_renders (user_id, kind, muscle, fat);

-- Exercises, sets and ticked habits can only hang on your own workout or habit
create or replace function own_parent() returns trigger language plpgsql security definer set search_path = '' as $$
declare parent uuid;
begin
  if tg_table_name = 'habit_completions' then select user_id into parent from public.habits where id = new.habit_id;
  else select user_id into parent from public.fitness_logs where id = new.fitness_log_id; end if;
  if parent is distinct from new.user_id then raise exception 'That is not yours.'; end if;
  return new;
end $$;
do $$
declare t text;
begin
  foreach t in array array['habit_completions','workout_exercises','workout_sets'] loop
    execute format('drop trigger if exists own_parent on public.%I', t);
    execute format('create trigger own_parent before insert or update on public.%I for each row execute function public.own_parent()', t);
  end loop;
end $$;

-- Private files: each person's live in a folder named after their id
insert into storage.buckets (id, name, public) values ('progress', 'progress', false) on conflict (id) do nothing;
drop policy if exists own_files on storage.objects;
create policy own_files on storage.objects to authenticated
  using (bucket_id in ('avatar', 'progress') and (storage.foldername(name))[1] = (select auth.uid())::text and (select public.is_member()))
  with check (bucket_id in ('avatar', 'progress') and (storage.foldername(name))[1] = (select auth.uid())::text and (select public.is_member()));

-- Gives everything logged before accounts existed to the first account. Returns the number of rows in each table.
create or replace function claim_everything(owner uuid, owner_email text) returns jsonb language plpgsql security definer set search_path = '' as $$
-- fitness_logs and habits come first: own_parent() checks what hangs on them
declare t text; n bigint; total bigint; counts jsonb := '{}';
begin
  insert into public.members (user_id, email, is_owner, whatsapp, pictures_left) values (owner, owner_email, true, true, null);
  foreach t in array array['fitness_logs','habits','avatar_profile','avatar_renders','body_checks','checkins','diet_logs','habit_completions',
    'personal_plan','progress_photos','push_subscriptions','story_chapters','user_profile','water_logs','workout_exercises','workout_sets'] loop
    execute format('update public.%I set user_id = $1 where user_id is null', t) using owner;
    get diagnostics n = row_count;
    execute format('select count(*) from public.%I', t) into total;
    if n <> total then raise exception 'Only % of % rows in % could be labelled', n, total, t; end if;
    counts := counts || jsonb_build_object(t, n);
  end loop;
  return counts;
end $$;

-- Takes one picture from the allowance; false when there is none left
create or replace function take_picture(who uuid) returns boolean language sql security definer set search_path = '' as $$
  with one as (update public.members set pictures_left = pictures_left - 1 where user_id = who and (pictures_left is null or pictures_left > 0) returning 1)
  select exists (select 1 from one) $$;

revoke all on function claim_everything(uuid, text), take_picture(uuid), own_parent(), is_member() from public, anon, authenticated;
grant execute on function claim_everything(uuid, text), take_picture(uuid) to service_role;
grant execute on function is_member() to authenticated;
