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
// Shelved (Tom, 8 Dec): finished games kept in the code (js/games and their tests) but off every shelf, the website,
// the game list and the free count. Take an id out of this list to bring the game back.
export const SHELVED = ['bingo', 'gofish', 'hearts'];
const onShelf = id => !SHELVED.includes(id);
export const CLASSICS = ['bingo', 'gofish', 'blackjack', 'hearts'].filter(onShelf);   // card classics: free, on their own shelf
// Quick games (5 Dec, Tom took review item 24): one-minute fillers, free, on their own shelf and not counted as games
// on the website ("N party games" counts real games only). Inner Clock left Hot Takes for it.
export const QUICK = ['rps', 'clock'];
// Kids' corner (5 Dec, Tom): four short no-reading games for little ones, free, on their own shelf.
export const KIDS_CORNER = ['freeze', 'hunt', 'copycat', 'memory'];
// One headline game (Fill in the Funny), light ones (Real or Rubbish joined 5 Dec), the classics and the Kids' corner.
export const FREE = ['funny', 'ducks', 'quick', 'potato', 'fib', ...CLASSICS, ...QUICK, ...KIDS_CORNER];
// What the website counts as a game: everything but the quick games and the Kids' corner fillers.
export const COUNTED = id => !QUICK.includes(id) && !KIDS_CORNER.includes(id);
export const PACKS = [
  { id: 'gamenight', launch: true, name: 'Game Night', blurb: 'The all-rounder. A bit of everything for any group.', games: ['bluff', 'trivia', 'sketch', 'faker', 'grid', 'bowl'] },
  { id: 'family', launch: true, name: 'Family Night', blurb: 'Mixed ages around one TV. Draw it, act it, hear it, guess it.', games: ['doodle', 'crowd', 'charades', 'straight', 'sound', 'shade'] },
  { id: 'bignight', launch: true, name: 'Big Night In', blurb: 'For a full room of grown-ups and teens.', games: ['whosaid', 'spin', 'bracket', 'werewolf', 'rebus', 'pindrop'] },
  { id: 'mystery', name: 'Mystery Night', blurb: 'Bluffing and suspicion. Someone at the table is lying.', games: ['imposter', 'agents', 'bluffcards', 'split', 'dares', 'missions'] },
  { id: 'showtime', name: 'Showtime', blurb: 'Big stage, big reveals.', games: ['ladder', 'deepcut', 'caption', 'dontsay', 'mystery', 'lineup'] },
  { id: 'quiet', name: 'Quiet Night', blurb: 'Words and wits for a calmer evening.', games: ['meld', 'crew', 'letters', 'wordhunt', 'story', 'topspot'] },
  { id: 'stakes', name: 'High Stakes', blurb: 'Bets, bids and nerve.', games: ['gold', 'auction', 'estimate', 'dash', 'bomb'] },
  { id: 'wild', name: 'Wild Night', blurb: 'Loud, fast and a little chaotic. Everyone plays at once.', games: ['shake', 'trapdoor', 'tower', 'debate', 'describe', 'monster', 'control'] },
];
export const EXTRAS = ['haunted'];   // seasonal: Haunted Quiz is held for October
export const ON_SALE = PACKS.filter(p => p.launch);   // what the shop and the website offer today
// While true every screen also shows the held-back packs (marked "later release"). Off for the public release (30 Nov):
// only screens linked to an admin account (party.admins) still show them, so the family can keep testing.
export const SHOW_LATER = false;
export const PRICES = { pack: 11.99, bundle: 29.99, passYear: 39.99, passYearFirst: 29.99, passNight: 4.99 };
export const NIGHT_DAYS = 3;   // how long a weekend pass lasts
// Modes: a game that lives inside another game's card. It belongs to that game's pack, has no card of its own in the
// launcher or on the website, and shares its free try. None now: Werewolf's Quick Night was removed (Tom, 8 Dec).
export const MODES = {};
export const baseOf = id => MODES[id] || id;
export const packOf = id => (id = baseOf(id), FREE.includes(id) ? { id: 'free', name: 'Free' } : PACKS.find(p => p.games.includes(id)) || (EXTRAS.includes(id) ? { id: 'extra', name: 'Seasonal extra', games: EXTRAS } : null));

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
