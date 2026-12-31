// What is sold. One place for the free games, the packs and the prices, used by the website now and by the
// in-app unlock later. Game ids are the file names in js/games.
//
// The plan Tom agreed on 28 Nov 2026: packs of six, each named for a kind of night and mixed inside (a headline game
// or two, something to write or draw, something to guess, something quick, and at least one that works with three).
// Three packs go out first; the other six are finished games held for later releases.
// 5 Dec (Tom, polish review): Tile Trail into Game Night for Real or Rubbish (now free), Straight Face into Family Night for
// Color Clash (removed from the product). Held packs are short until Tom re-deals them.
// Prices (Tom, 5 Dec 2026, replacing the 29 Nov set): a pack 11.99, the launch bundle (the three launch packs) 29.99,
// the Party Pass 39.99 a year with the first year at 29.99 (launch offer, a one-time Stripe coupon), and a weekend
// pass 4.99 (every game for three days, one payment, no renewal). Keep supabase/functions/party and party-ops in step.
// Held packs re-dealt the same evening: Kids' Table and Hot Takes closed, Shake It to Wild Night (seven games),
// Mystery Night and Quiet Night back to six.
// 8 Dec (Tom, decision C135): Crooked Crew to Mystery Night (hidden traitors fit "someone is lying"), Sketch Sprint to
// High Stakes.
// 8 Dec (Tom, chopping block): Crack the Safe and Werewolf: Quick Night removed from the product; Bingo, Go Fish and
// Hearts shelved (SHELVED below). High Stakes is down to five.
// 9 Dec (Tom): Cold Feet moves from Wild Night to High Stakes (coins and nerve; it is Game Show Night's final). Both six.
// 11 Dec (Tom, attorney-list plan): Doodle Bluff shelved (too close to a known drawing-bluff game to change far
// enough); Sketch Sprint moves from High Stakes (held) to Family Night in its place. High Stakes is down to five.
// 11 Dec (Tom: "fix or pull any unreleased game with concerns"): Word Turf, Crooked Crew, Snip Snip, Control Room,
// Estimate & Bet, Hint Squad, Dial It In, House Divided, Top Floor, Cold Feet, Top Spot and Slip of the Tongue
// removed from the product (each too close to one product's own idea to change far enough). Held packs re-dealt the same
// day into three themed packs (Mystery Night 5, Showtime 5, Quiet Night 6); High Stakes and Wild Night closed; Shake
// Break shelved (needs motion permission on iPhone and fits no pack).
// Shelved (Tom, 8 Dec): finished games kept in the code (js/games and their tests) but off every shelf, the website,
// the game list and the free count. Take an id out of this list to bring the game back.
// 19 Dec (Tom: "I'm good cutting blackjack"): Blackjack shelved. A casino card game reads as gambling, which does not fit
// a family game, and store ratings count it as simulated gambling. The Classics row is empty now and drops off.
// 19 Dec evening (Tom: nothing sold outside his own test buys, so launch packs may change): Going Once (Quiet Night)
// and Brain Teasers (Big Night In) swap. Big Night In gets a top-fun original for grown-ups; Brain Teasers plays solo
// and calm, which suits Quiet Night. The server sells packs by id, so no server change.
// 22 Dec (Tom: "get rid of Pie panic"): Pie Panic, the thumb-steer test, shelved after his look.
export const SHELVED = ['bingo', 'gofish', 'hearts', 'doodle', 'shake', 'blackjack', 'caption', 'pie'];   // 19 Dec: Picture Punchline folded into Fill in the Funny (review pick 13)
const onShelf = id => !SHELVED.includes(id);
export const CLASSICS = ['bingo', 'gofish', 'blackjack', 'hearts'].filter(onShelf);   // card classics: free, on their own shelf
// Quick games (5 Dec, Tom took review item 24): one-minute fillers, free, on their own shelf and not counted as games
// on the website ("N party games" counts real games only). Inner Clock left Hot Takes for it.
export const QUICK = ['rps', 'clock'];
// Kids' corner (5 Dec, Tom): short games for little ones, free, on their own shelf. 19 Dec (Tom's review pick 23):
// Silly Story joins from Showtime (thin for a paid pack); it is the one that needs typing a word.
export const KIDS_CORNER = ['freeze', 'hunt', 'copycat', 'memory', 'story'];
// Light games (Real or Rubbish joined 5 Dec), the classics and the Kids' corner. 22 Dec (Tom: Fill in the Funny is "too
// good for a free game"): it moves to Family Night and Noise Complaint comes to the free shelf in its place. Every paid
// game still has one free try. Best first: the website's Free filter shows them in this order.
// 26 Dec (Tom: "relegate Picture Charades to the free section"): it leaves Family Night, and Control Room comes out of the
// Team Night test pack to take its place (his pick on the card). Six free games now.
export const FREE = ['quick', 'ducks', 'potato', 'fib', 'sound', 'charades', ...CLASSICS, ...QUICK, ...KIDS_CORNER];
// What the website counts as a game: everything but the quick games and the Kids' corner fillers.
export const COUNTED = id => !QUICK.includes(id) && !KIDS_CORNER.includes(id);
export const PACKS = [
  { id: 'gamenight', launch: true, name: 'Game Night', blurb: 'The all-rounder. A bit of everything for any group.', games: ['bluff', 'trivia', 'sketch', 'faker', 'grid', 'bowl'] },
  { id: 'family', launch: true, name: 'Family Night', blurb: 'Mixed ages around one TV. Write it, draw it, guess it, shout it.', games: ['funny', 'dash', 'crowd', 'control', 'straight', 'shade'] },
  { id: 'bignight', launch: true, name: 'Big Night In', blurb: 'For a full room of grown-ups and teens.', games: ['whosaid', 'spin', 'bracket', 'werewolf', 'auction', 'pindrop'] },
  // 19 Dec (Tom, "four packs of six"): The Cookie Jar into Mystery Night (broken promises fit "someone is hiding
  // something"), Out You Go (was Heckle Row) into Showtime (a stage show), the six games back for a look become Team Night, and Tucked
  // Away and Crowded Floe wait for a seventh pack. Launch packs untouched (already sold).
  { id: 'mystery', name: 'Mystery Night', blurb: 'Bluffing and suspicion. Someone at the table is hiding something.', games: ['imposter', 'bluffcards', 'mystery', 'wordhunt', 'cookiejar'] },   // 20 Dec: Pull It Off left for ANY_PACK
  { id: 'showtime', name: 'Showtime', blurb: 'Draw it, write it, argue it. Then the room votes.', games: ['describe', 'monster', 'debate', 'knockout', 'fairpoint', 'alibi'] },   // 19 Dec: Silly Story moved to the Kids' corner; Picture Punchline folded into Fill in the Funny
  { id: 'newkinds', name: 'New Kinds', blurb: 'Play with your eyes, nerve and planning.', lab: true, games: ['hide', 'thinice', 'medals', 'bumpoff', 'lob', 'groan', 'flashlight', 'bridge', 'getaway', 'stunt'] },
  // 18 Dec evening (Tom): Hint Squad, Dial It In, House Divided and Estimate & Bet follow, with the name, tagline and
  // box changes from the second look (knowledge doc 54).
  // 18 Dec (Tom): two of the games cut on 11 Dec come back for a look, admin-linked TVs only. Under his 17 Dec rule shared
  // rules are fine; what counts is name, look and wording, and both already had their own (knowledge doc 36).
  // Team Night (19 Dec, was the lab pack "Back for a Look"): still admin-linked TVs only until Tom clears it.
  { id: 'team', name: 'Team Night', blurb: 'Pull together, or split the room down the middle.', lab: true, games: ['agents', 'crew', 'meld', 'split', 'estimate', 'boat'] },
  { id: 'quiet', name: 'Quiet Night', blurb: 'Words and wits for a calmer evening.', games: ['deepcut', 'lineup', 'letters', 'tower', 'gold', 'rebus'] },
];
// Lab games inside a pack that is not lab: they sit in a held pack but stay off the website until Tom clears them
// (19 Dec repack). Out You Go cleared 19 Dec (Tom: "We can make it live"): it lists with Showtime, which is still held.
export const LAB_GAMES = ['fairpoint', 'alibi'];   // 20 Dec (Tom, review): The Cookie Jar keeps its name and is cleared   // 19 Dec: Fair Point and Sketchy Alibi (new Showtime games) until Tom plays them
// Free with any pack (20 Dec, Tom, game review): Pull It Off is an all-night side game, not a sit-down game, so it is a
// bonus that comes with any pack instead of taking a pack slot. Any owned pack (or a pass) opens it; others get the
// usual one free try. Held like a later pack (admin-linked screens only, "Coming later" on the website) until
// ANY_PACK_OUT is turned on.
export const ANY_PACK = ['dares'];
export const ANY_PACK_OUT = false;
export const EXTRAS = ['haunted'];   // seasonal: Haunted Quiz is held for October
// Releasing the held packs (Tom, 9 Dec): one pack a month (since 13 Dec straight on sale; was Party Pass first). Give a held pack `release: 'YYYY-MM-DD'`
// and on that day (midnight U.S. Eastern) it opens on every screen for anyone with a pass, with its free tries; SALE_DAYS
// later it goes on sale as a pack at PRICES.pack by itself. Before its release it shows only on admin-linked screens.
// Releasing one also needs the server to sell it from its sale day: add it to ITEMS in supabase/functions/party with
// that `from` date and deploy (Tom's okay). The launch bundle stays the three launch packs.
export const RELEASE = {};   // id -> 'YYYY-MM-DD'; none released yet. Tom picks the first after a TV night.
export const SALE_DAYS = 0;   // was 30 while the yearly Party Pass was sold (13 Dec, Tom: Pass off sale)
const DAY = 864e5;
const releaseAt = p => p.launch ? 0 : RELEASE[p.id] ? Date.parse(RELEASE[p.id] + 'T00:00:00-05:00') : Infinity;
// What a pack is on a given day: 'on sale' (buy it, or play it with a pass), 'pass' (pass only, on sale from saleDay),
// or 'held' (not out yet).
export const packState = (p, now = Date.now()) => now >= releaseAt(p) + (p.launch ? 0 : SALE_DAYS * DAY) ? 'sale' : now >= releaseAt(p) ? 'pass' : 'held';
export const saleDay = p => new Date(releaseAt(p) + SALE_DAYS * DAY);
export const LAUNCH_PACKS = PACKS.filter(p => p.launch);   // what the launch bundle holds
export const OUT = PACKS.filter(p => packState(p) !== 'held');   // on the launcher and the website for everyone
export const ON_SALE = PACKS.filter(p => packState(p) === 'sale');   // what the shop offers today
export const PASS_FIRST = OUT.filter(p => packState(p) === 'pass');   // out, but only with a pass until its sale day
// While true every screen also shows the held-back packs (marked "later release"). Off for the public release (30 Nov):
// only screens linked to an admin account (party.admins) still show them, so the family can keep testing.
export const SHOW_LATER = false;
// 13 Dec (Tom): the yearly Party Pass is off sale for launch, so the whole shop is "buy once and keep it": packs, the
// launch bundle and the weekend pass. It is kept working in the code, on the server and in Stripe so it can come back
// later with monthly new games as its reason; turn PASS_ON_SALE back on (and in supabase/functions/party) to sell it.
// With no yearly pass, a released pack goes on sale the day it comes out (SALE_DAYS 0); the 'pass' window below only
// matters again if the Pass returns.
export const PASS_ON_SALE = false;
export const PRICES = { pack: 11.99, bundle: 29.99, passYear: 39.99, passYearFirst: 29.99, passNight: 4.99 };
export const NIGHT_DAYS = 3;   // how long a weekend pass lasts
// Modes: a game that lives inside another game's card. It belongs to that game's pack, has no card of its own in the
// launcher or on the website, and shares its free try. None now: Werewolf's Quick Night was removed (Tom, 8 Dec).
export const MODES = {};
export const baseOf = id => MODES[id] || id;
export const packOf = id => (id = baseOf(id), FREE.includes(id) ? { id: 'free', name: 'Free' } : ANY_PACK.includes(id) ? { id: 'anypack', name: 'Free with any pack', games: ANY_PACK, out: ANY_PACK_OUT } : PACKS.find(p => p.games.includes(id)) || (EXTRAS.includes(id) ? { id: 'extra', name: 'Seasonal extra', games: EXTRAS } : null));

// The shop switch. While false every game is open to everyone; add ?shop=1 to the TV page to try the locks.
export const SELLING = true;
// Inside one of our store apps (Google Play, Amazon, the iPhone app) nothing is sold and nothing points to where it
// is sold: the stores require their own billing for anything bought in an app, or reached from one. The app only
// plays what an account already owns. Buying happens on the website, which people find outside the app.
export const IN_APP = typeof navigator !== 'undefined' && typeof location !== 'undefined'
  && (/PartyNightTV|CouchCommotionTV|CouchCommotionApp|PartyNightPhone/.test(navigator.userAgent || '') || /[?&]app=/.test(location.search));
// Left out of the store apps (Tom, 30 Nov 2026): casino-style games count as simulated gambling for the age ratings,
// which makes an app 18+ in Europe and Australia. They stay on the website.
export const STORE_HIDDEN = ['blackjack', 'bingo'];
export const hiddenHere = id => IN_APP && STORE_HIDDEN.includes(baseOf(id));
