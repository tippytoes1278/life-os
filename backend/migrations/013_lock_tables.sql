-- Lock every table: no public access. Only the backend (service role key) can read or write.
-- No policies on purpose. New tables need `enable row level security` too.
alter table avatar_profile     enable row level security;
alter table avatar_renders     enable row level security;
alter table checkins           enable row level security;
alter table diet_logs          enable row level security;
alter table fitness_logs       enable row level security;
alter table habit_completions  enable row level security;
alter table habits             enable row level security;
alter table progress_photos    enable row level security;
alter table push_subscriptions enable row level security;
alter table story_chapters     enable row level security;
alter table workout_exercises  enable row level security;
alter table workout_sets       enable row level security;
