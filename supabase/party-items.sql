-- What the database lets a purchase and a gift code be for, as it stood on 23 Dec 2026 (read from the live database).
-- test/packs-server.test.js compares this with the packs we sell. When a pack is released, change the database first,
-- then this file, so the two stay the same.
alter table party.purchases drop constraint purchases_item_check;
alter table party.purchases add constraint purchases_item_check check (item in ('gamenight', 'family', 'bignight', 'mystery', 'showtime', 'kids', 'quiet', 'stakes', 'hottakes', 'bundle', 'everything', 'pass_night', 'pass_year', 'pass_month', 'pass_gift'));
alter table party.gift_codes drop constraint gift_codes_grants_check;
alter table party.gift_codes add constraint gift_codes_grants_check check (grants in ('pass', 'gamenight', 'family', 'bignight', 'mystery', 'showtime', 'kids', 'quiet', 'stakes', 'hottakes', 'bundle', 'everything'));
