// What is sold. One place for the free games, the packs and the prices, used by the website now and by the
// in-app unlock later. Game ids are the file names in js/games.
//
// The plan Tom agreed on 28 Nov 2026: packs of six, each named for a kind of night and mixed inside (a headline game
// or two, something to write or draw, something to guess, something quick, and at least one that works with three).
// Three packs go out first; the other six are finished games held for later releases.
// NOTE: the prices below were agreed on 27 Nov for the old five packs of eight or nine and have NOT been re-agreed
// for packs of six. "everything" now costs more than the three launch packs together, so it needs a new number
// before the shop is switched on. The server (supabase/functions/party and party-stripe) still lists the old pack ids.
export const CLASSICS = ['bingo', 'gofish', 'blackjack', 'hearts', 'rps'];   // card and playground classics: free, on their own shelf
export const FREE = ['funny', 'ducks', 'quick', 'potato', ...CLASSICS];      // one headline game (Fill in the Funny), three light ones, and the classics
export const PACKS = [
  { id: 'gamenight', launch: true, name: 'Game Night', blurb: 'The all-rounder. A bit of everything for any group.', games: ['bluff', 'trivia', 'sketch', 'faker', 'fib', 'bowl'] },
  { id: 'family', launch: true, name: 'Family Night', blurb: 'Mixed ages around one TV. Little reading needed.', games: ['doodle', 'crowd', 'charades', 'clash', 'sound', 'shade'] },
  { id: 'bignight', launch: true, name: 'Big Night In', blurb: 'For a full room of grown-ups and teens.', games: ['whosaid', 'spin', 'bracket', 'werewolf', 'rebus', 'pindrop'] },
  { id: 'mystery', name: 'Mystery Night', blurb: 'Bluffing and suspicion. Someone at the table is lying.', games: ['imposter', 'agents', 'midnight', 'bluffcards', 'truths', 'survive'] },
  { id: 'showtime', name: 'Showtime', blurb: 'Big stage, big reveals.', games: ['ladder', 'deepcut', 'caption', 'taboo', 'mystery', 'lineup'] },
  { id: 'kids', name: "Kids' Table", blurb: 'Little kids, no reading.', games: ['memory', 'copycat', 'hunt', 'freeze', 'shake', 'dash'] },
  { id: 'quiet', name: 'Quiet Night', blurb: 'Words and wits for a calmer evening.', games: ['meld', 'oneword', 'crew', 'letters', 'grid', 'wordhunt'] },
  { id: 'stakes', name: 'High Stakes', blurb: 'Bets, bids and nerve.', games: ['cases', 'gold', 'auction', 'estimate', 'missions', 'bomb'] },
  { id: 'hottakes', name: 'Hot Takes', blurb: 'Opinions and silliness.', games: ['meter', 'split', 'story', 'dares', 'topspot', 'clock'] },
];
export const EXTRAS = ['haunted'];   // seasonal: Haunted Quiz is held for October
export const ON_SALE = PACKS.filter(p => p.launch);   // what the shop and the website offer today
// While true the launcher also shows the held-back packs (marked "later release"), so they can be tested.
// Set to false for the public release: the six later packs and the extras disappear from the launcher.
export const SHOW_LATER = true;
export const PRICES = { pack: 9.99, everything: 39.99, passMonth: 4.99, passYear: 29.99 };
export const packOf = id => (FREE.includes(id) ? { id: 'free', name: 'Free' } : PACKS.find(p => p.games.includes(id)) || (EXTRAS.includes(id) ? { id: 'extra', name: 'Seasonal extra', games: EXTRAS } : null));

// The shop switch. While false every game is open to everyone; add ?shop=1 to the TV page to try the locks.
export const SELLING = false;
