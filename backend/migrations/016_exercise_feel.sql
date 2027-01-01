-- How an exercise felt: 1 Easy, 2 OK, 3 Solid, 4 Hard, 5 Max. Empty when he didn't say.
alter table workout_exercises add column if not exists feel smallint check (feel between 1 and 5);
