-- A to Boom's word bank (Tom, 2 Dec: "can we add [players' answers] to our bank?", chose: A to Boom words only).
-- Words the room let stand (nobody called them out) are saved per category, with no names and no game details.
-- Each TV is kept only as a one-way scrambled code, so a word counts once per TV. A word is trusted once two or more
-- TVs have used it; the TV then knows it and does not mark it as new.
create table if not exists party.word_seen (
  cat  text not null check (length(cat) <= 60),
  word text not null check (length(word) between 2 and 40),
  tv   text not null check (length(tv) = 16),
  at   timestamptz not null default now(),
  primary key (cat, word, tv)
);
alter table party.word_seen enable row level security;   -- only the server function reads or writes it
create index if not exists word_seen_cat on party.word_seen (cat);
