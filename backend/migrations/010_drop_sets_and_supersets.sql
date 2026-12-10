-- Drop sets: extra rows for a set, same set_number, kind = 'drop', drop_index 1..n
alter table workout_sets add column if not exists kind text not null default 'main' check (kind in ('main', 'drop'));
alter table workout_sets add column if not exists drop_index smallint;
-- Supersets: exercises sharing a letter were done back to back
alter table workout_sets add column if not exists superset_group text;
alter table workout_exercises add column if not exists superset_group text;
