-- Every table of the "party" schema as it stood in the live database on 27 Dec 2026 (structure only, read from the
-- catalog). Until now only some of them were in the repo, so there was nothing to rebuild or test from. test/server.test.js
-- runs the server functions against a throwaway database made from this file. Nothing to run on the live database.
create schema if not exists party;
revoke all on schema party from public;   -- the browser's roles (anon, authenticated) have no way in; only the functions do
create table party.admins (email text primary key);
create table party.members (user_id uuid primary key, first_at timestamptz not null default now(), seen_at timestamptz not null default now());
create table party.flags (key text primary key, value jsonb not null, updated_at timestamptz not null default now());
create table party.purchases (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  item text not null, status text not null default 'paid', livemode boolean not null default false,
  stripe_customer text, stripe_session text unique, stripe_subscription text unique, stripe_payment_intent text,
  period_end timestamptz, created_at timestamptz not null default now(), updated_at timestamptz not null default now(), gift_code text,
  constraint purchases_item_check check (item in ('gamenight', 'family', 'bignight', 'mystery', 'showtime', 'kids', 'quiet', 'stakes', 'hottakes', 'bundle', 'everything', 'pass_night', 'pass_year', 'pass_month', 'pass_gift')),
  constraint purchases_status_check check (status in ('paid', 'active', 'past_due', 'canceled', 'refunded'))
);
create index purchases_user on party.purchases (user_id);
create table party.stripe_events (id text primary key, type text not null, received_at timestamptz not null default now());
create table party.gift_codes (
  code text primary key, grants text not null, days integer check (days is null or (days >= 1 and days <= 3660)),
  max_uses integer not null default 1 check (max_uses >= 1 and max_uses <= 100000), uses integer not null default 0,
  expires_at timestamptz, note text, created_by text, created_at timestamptz not null default now(),
  constraint gift_codes_grants_check check (grants in ('pass', 'gamenight', 'family', 'bignight', 'mystery', 'showtime', 'kids', 'quiet', 'stakes', 'hottakes', 'bundle', 'everything')),
  check ((grants = 'pass') = (days is not null))
);
create table party.gift_redemptions (
  code text not null references party.gift_codes(code) on delete cascade, user_id uuid not null references auth.users(id) on delete cascade,
  redeemed_at timestamptz not null default now(), primary key (code, user_id)
);
create table party.screen_codes (code text primary key, days integer not null default 30, max_uses integer not null default 1, uses integer not null default 0, note text, expires_at timestamptz, created_at timestamptz not null default now());
create table party.code_tries (tv_id text not null, at timestamptz not null default now());
create index code_tries_tv_at on party.code_tries (tv_id, at);
create table party.tv_passes (tv_id text primary key, until timestamptz not null, code text, created_at timestamptz not null default now());
create table party.tvs (
  tv_id text primary key check (length(tv_id) >= 20 and length(tv_id) <= 64), user_id uuid not null references auth.users(id) on delete cascade,
  label text, linked_at timestamptz not null default now(), seen_at timestamptz, removed_at timestamptz, playing_at timestamptz
);
create index tvs_user on party.tvs (user_id);
create table party.events (
  id bigserial primary key, at timestamptz not null default now(), kind text not null, sid text, game text, n integer,
  dev text, os text, app text, page text, label text, data jsonb, team boolean not null default false
);
create index events_at on party.events (at);
create index events_kind_at on party.events (kind, at);
alter table party.admins enable row level security; alter table party.members enable row level security;
alter table party.flags enable row level security; alter table party.purchases enable row level security;
alter table party.stripe_events enable row level security; alter table party.gift_codes enable row level security;
alter table party.gift_redemptions enable row level security; alter table party.screen_codes enable row level security;
alter table party.code_tries enable row level security; alter table party.tv_passes enable row level security;
alter table party.tvs enable row level security; alter table party.events enable row level security;
-- The rest are in their own files: party-mail.sql, party-survey.sql, tester_flags.sql, word_seen.sql.
