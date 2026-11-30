-- "Email me the link" (js/invite.js, supabase/functions/party-mail). One row per address.
-- news = false: they only wanted the one email; the row is deleted 7 days after sending (kept that long so the same
-- address can't be sent again and again). news = true: they asked to hear about new games; kept until they unsubscribe.
create table if not exists party.mail_list (
  email text primary key,                 -- lower case
  news boolean not null default false,
  token uuid not null default gen_random_uuid(),   -- for the unsubscribe link
  source text,                            -- where they typed it: game, setup
  created_at timestamptz not null default now(),
  sent_at timestamptz,
  sends integer not null default 0
);
-- Abuse limits: a hashed internet address (never the address itself) and when it asked. Rows older than a day are deleted.
create table if not exists party.mail_tries (
  ip_hash text not null,
  at timestamptz not null default now()
);
create index if not exists mail_tries_at on party.mail_tries (at);
alter table party.mail_list enable row level security;    -- no policies: only the party-mail function reads or writes
alter table party.mail_tries enable row level security;
