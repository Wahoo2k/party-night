-- Free tries (supabase/functions/party, ticket.js). One row per screen and game: when that screen first started its
-- free try of that game. The screen is the random id the TV page made for itself; nothing about people.
-- Only the party function (service connection) reads or writes it.
create table if not exists party.tries (
  tv_id text not null check (length(tv_id) between 20 and 64),
  game text not null check (length(game) between 2 and 20),
  first_at timestamptz not null default now(),
  primary key (tv_id, game)
);
alter table party.tries enable row level security;   -- no policies: only the server function reads or writes it
-- To undo: drop table if exists party.tries;
