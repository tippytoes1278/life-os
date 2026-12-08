-- Life OS 2.0: the Story (one chapter per IST day) + web push subscriptions
create table if not exists story_chapters (
  chapter_date date primary key,          -- IST calendar day the chapter is for
  season       int  not null default 1,
  episode      int  not null,
  title        text not null,
  body         text not null,
  mission      text,
  scores       jsonb not null default '{}', -- yesterday's process points that shaped it
  created_at   timestamptz not null default now(),
  user_id      uuid
);

create table if not exists push_subscriptions (
  endpoint   text primary key,
  keys       jsonb,
  created_at timestamptz not null default now(),
  user_id    uuid
);
