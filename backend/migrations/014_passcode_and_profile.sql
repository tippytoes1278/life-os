-- The app's single passcode. One row; only a salted hash is kept. To reset a forgotten passcode: delete from app_lock;
create table if not exists app_lock (
  id           int primary key default 1 check (id = 1),
  salt         text not null,
  pass_hash    text not null,
  failed       int not null default 0,
  locked_until timestamptz,
  created_at   timestamptz not null default now()
);
alter table app_lock enable row level security;

-- Answers to the get-to-know-you questions. One row. Question ids live in frontend/src/modules/get-to-know/questions.js
create table if not exists user_profile (
  id           int primary key default 1 check (id = 1),
  answers      jsonb not null default '{}',
  completed_at timestamptz,
  updated_at   timestamptz not null default now()
);
alter table user_profile enable row level security;
