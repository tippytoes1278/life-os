-- Accounts, part 2. Run right after the version with accounts is live: lifts the "only one row in the whole database" rules.
alter table avatar_profile drop constraint if exists avatar_profile_pkey;
alter table user_profile   drop constraint if exists user_profile_pkey;
alter table personal_plan  drop constraint if exists personal_plan_pkey;
alter table water_logs     drop constraint if exists water_logs_pkey;
alter table story_chapters drop constraint if exists story_chapters_pkey;
alter table avatar_renders drop constraint if exists avatar_renders_kind_muscle_fat_key;
alter table body_checks    drop constraint if exists body_checks_check_date_key;
