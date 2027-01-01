-- The look chosen for Jack after comparing both; null until then
alter table avatar_profile add column if not exists style text check (style in ('real', 'cartoon'));
