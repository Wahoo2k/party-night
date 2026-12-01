-- Tester flags with a picture of the TV (party-testflags). Only the function (service connection) reads or writes it.
create table if not exists party.tester_flags (
  id bigserial primary key,
  at timestamptz not null default now(),
  game text, step text, tags text[] not null default '{}', note text,
  img text
);
alter table party.tester_flags enable row level security;
