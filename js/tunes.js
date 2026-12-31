// Which music each game plays, and when it changes (22 Dec, Tom: "some games may need a bit more exciting music, or at
// least vary at times"). Until then most games looped one minute of one tune from start to finish.
//
// Each game has a short list of tunes. It opens on its own; a new round brings the next one, and the last round (or the
// game's own final) brings `big`, a livelier piece kept for that. It never speeds up at the end of a clock
// (Tom, 26 Dec: a faster tune sounds wrong). The music is a game's own theme, a theme from a game that was cut, the old family
// background tracks, and 16 tunes recorded for the thinnest lists on 22 Dec (`tune-…` in audio/SFX.md).
// `loud`: these three played through a louder path before 22 Dec and keep that level.
// Rule: two games in one pack never share a tune (test/tunes.test.js).
const T = n => 'theme-' + n, B = n => 'bed-think-' + n, N = n => 'tune-' + n;   // N: made for these lists on 22 Dec
const L = (list, big = '', loud = 1) => ({ list, big, loud });
export const TUNES = {
  // Game Night
  bluff: L([T('bluff'), T('bluff-2'), B('comic-3')], T('missions')),
  trivia: L([T('trivia'), T('trivia-2'), B('show-4')], T('control')),
  sketch: L([T('sketch'), T('sketch-2'), B('sketch')], T('caption')),
  faker: L([T('faker'), T('faker-2'), B('noir')], T('cases')),
  grid: L([T('grid'), N('grid'), T('topspot')], N('grid-final')),
  bowl: L([T('bowl'), T('bowl-2'), B('teams-2')], T('shake')),
  // Family Night
  funny: L([T('funny'), T('funny-2'), B('comic-4')], T('dontsay')),
  dash: L([T('dash'), N('dash'), B('comic-2')], N('dash-final')),
  crowd: L([T('crowd'), T('crowd-2'), B('show')], B('show-3')),
  control: L([T('control'), T('tower')], T('bomb')),
  straight: L([T('straight'), B('noir-2'), B('felt-2')], T('missions')),
  shade: L([T('shade'), T('shade-2'), B('paper-4')], B('show-4')),
  // Big Night In
  whosaid: L([T('whosaid'), T('whosaid-2'), B('paper-2')], B('show-3')),
  spin: L([T('spin'), T('spin-2'), T('bingo')], T('estimate')),
  bracket: L([T('bracket'), T('bracket-2'), B('teams-2')], B('teams')),
  werewolf: L([B('night'), B('night-2'), B('noir-2')], '', 1.7),
  auction: L([T('auction'), T('blackjack'), B('comic-2')], B('show-2')),
  pindrop: L([T('pindrop'), T('pindrop-2'), T('clash')], T('clash-2')),
  // Mystery Night
  imposter: L([T('imposter'), B('noir'), B('felt')], T('bomb')),
  bluffcards: L([T('bluffcards'), B('felt-2'), T('clash')], T('clash-2')),
  mystery: L([T('mystery'), B('noir-2')], T('cases')),
  wordhunt: L([T('wordhunt'), B('paper-4')], T('potato-2')),
  cookiejar: L([N('cookiejar'), T('missions'), B('show-4')], B('show-2')),
  // Showtime
  describe: L([T('describe'), B('sketch-2'), B('sketch')], T('caption')),
  monster: L([T('monster'), B('comic-3'), B('comic')], T('bowl')),
  debate: L([T('debate'), B('show')], T('estimate')),
  knockout: L([T('topspot'), B('teams'), T('quick-2')], N('knockout-final')),
  fairpoint: L([T('dontsay'), B('paper-3')], B('show-3')),
  alibi: L([T('shake'), T('cases'), T('missions')], T('bomb')),   // Tom, 26 Dec: the first ones were too passive
  // Quiet Night
  deepcut: L([T('deepcut'), T('blackjack')], T('control')),
  lineup: L([T('lineup'), T('fib')], T('fib-2')),
  letters: L([T('letters'), B('paper-2'), B('paper-3')], T('topspot')),
  tower: L([T('tower'), T('quick')], N('tower-final')),
  gold: L([T('gold'), T('gofish')], N('gold-final')),
  rebus: L([T('rebus'), T('rebus-2'), T('clock')], T('grid')),
  // Team Night (test pack)
  agents: L([T('agents'), T('straight'), B('noir')], T('missions')),
  crew: L([T('crew'), B('paper-3')], T('shake')),
  meld: L([T('meld'), B('paper-4'), T('shade-2')], B('show-4')),
  split: L([T('split'), T('debate')], B('teams')),
  estimate: L([T('estimate'), T('fib')], T('trivia-2')),
  boat: L([T('ducks-2'), T('charades')], B('teams-2')),
  // New Kinds (test pack)
  hide: L([T('caption'), B('sketch')], T('dash')),
  thinice: L([T('trapdoor'), B('kids-3')], T('clash-2')),
  medals: L([B('teams'), B('teams-2'), B('show-3')], '', 1.7),   // picks its own, one per event (`music` in js/games/medals.js)
  bumpoff: L([T('shake'), T('quick-2')], N('bumpoff-final')),
  stunt: L([T('bingo'), T('charades')], T('tower')),
  lob: L([T('ladder'), T('bowl-2')], N('lob-final')),
  flashlight: L([T('mystery'), B('noir-2'), T('imposter')], N('knockout-final')),
  groan: L([N('groan'), T('bomb'), T('haunted')], T('potato')),
  bridge: L([T('gofish'), B('paper-3')], T('ducks')),
  getaway: L([N('getaway'), T('cases'), T('missions')], T('potato-2')),
  // Free
  quick: L([T('quick'), T('quick-2'), N('quick')], B('show-2')),
  ducks: L([T('ducks'), T('ducks-2'), T('gofish')], T('dontsay')),
  potato: L([T('potato'), T('potato-2'), N('potato')], N('potato-final')),
  fib: L([T('fib'), T('fib-2'), B('show-4')], N('fib-final')),
  charades: L([T('charades'), T('charades-2'), B('comic')], B('teams-2')),
  rps: L([T('rps')], T('shake')),
  clock: L([T('clock'), T('rebus-2')]),
  hunt: L([T('hunt'), B('kids'), B('kids-4')], B('kids-3')),
  memory: L([T('memory'), B('kids-2')]),
  story: L([T('story'), B('comic-4')]),
  // The rest
  dares: L([B('comic'), B('comic-2'), B('comic-3'), B('comic-4')], '', 1.7),
  haunted: L([T('haunted'), B('night-2'), T('mystery')], T('bomb')),
  // Shelved games keep their own
  ...Object.fromEntries(['bingo', 'gofish', 'hearts', 'doodle', 'shake', 'blackjack', 'caption'].map(id => [id, L([T(id)])])),
};

// The last stretch of each game, when `big` plays. The shell's own "Final round!" (ROUNDS_OF in js/tv.js) counts too.
const LAST_SPOT = 30;   // js/games/getaway-rules.js
const at = s => s.i + 1 >= s.order.length;
const LAST = {
  bluff: s => /^lastCall/.test(s.phase), trivia: s => /^final/.test(s.phase), sketch: s => s.phase === 'reveal' && s.show?.c === s.chains?.length - 1, grid: s => s.n >= s.max,
  bowl: s => s.round === 2, funny: s => /^final/.test(s.phase), dash: at, crowd: s => s.r === s.qs.length - 1 || /^sweep/.test(s.phase),
  straight: s => s.i === s.rounds - 1, spin: s => /^final/.test(s.phase), bracket: s => s.r === s.prompts.length - 1 && /final/i.test(s.stage || '') && /vote|result|champ/.test(s.phase),
  auction: s => /^(duel|final)/.test(s.phase), imposter: s => s.rnd === s.rounds - 1, bluffcards: s => !!s.last, mystery: s => /accuse|reveal/.test(s.phase),
  monster: s => s.r === s.rounds - 1, debate: s => s.i === s.pairs.length - 1, knockout: s => !!s.duel, fairpoint: s => /^final/.test(s.phase), alibi: s => !!s.final,
  deepcut: at, lineup: s => /^final/.test(s.phase), letters: s => s.round === s.letters.length - 1, gold: s => /stake|drop/.test(s.phase),
  rebus: s => s.r === s.rounds?.length - 1, control: s => s.sh === s.shifts - 1, split: s => s.r === 1, estimate: s => s.q === s.qs.length - 1, wordhunt: s => s.r === s.rounds - 1,
  thinice: s => s.n >= s.max, bumpoff: s => s.rd === s.rounds - 1, lob: s => s.rd === s.rounds - 1, boat: s => s.rd === s.rounds - 1, stunt: s => s.rd === s.rounds - 1, groan: s => s.rd === s.rounds - 1, flashlight: s => s.rd === s.rounds - 1, bridge: s => s.r === s.rounds - 1,
  getaway: s => s.phase === 'escape' || Math.max(...Object.values(s.pos)) >= LAST_SPOT - 6, ducks: s => Object.values(s.scores || {}).some(x => x >= 90),
  crew: s => s.i === s.words.length - 1, whosaid: s => /^lie/.test(s.phase),
  fib: s => s.n >= s.max, rps: s => s.n >= s.max, haunted: s => s.q === s.qs.length - 1,
  agents: s => [0, 1].some(t => s.key.filter((k, i) => k === t && !s.revealed[i]).length <= 2),
};
export const lastStretch = (id, s) => { try { return !!LAST[id]?.(s); } catch { return false; } };
export const hasLast = id => !!LAST[id];

// How long a tune plays before the next round, or failing that any new step, may change it.
export const ROUND_MS = 60000, STEP_MS = 150000, LONG_MS = 280000;   // LONG: one step that goes on and on (Pull It Off is a single one)
// One game's music for one play: which tune is on and when the next is due. `has` says which recordings exist.
export function programme(id, has, rnd = Math.random) {
  const T0 = TUNES[id]; if (!T0) return null;
  const list = T0.list.filter(has); if (!list.length) return null;
  // The opening tune is one of the game's own takes, so a second game of it can start differently.
  const base = list[0].replace(/-\d$/, ''), own = list.filter(n => n.replace(/-\d$/, '') === base && n.startsWith('theme-')).length || 1;
  const k = Math.floor(rnd() * own);
  return { id, loud: T0.loud, list: [...list.slice(k), ...list.slice(0, k)], big: T0.big && has(T0.big) ? T0.big : '', i: 0, since: 0, step: '', round: '', last: false };
}
export const playing = p => (p.last && p.big) || p.list[p.i % p.list.length];
export const upNext = p => p.last ? [] : [p.list[(p.i + 1) % p.list.length], p.big].filter(n => n && n !== playing(p));
const roundOf = s => ['r', 'n', 'i', 'rd', 'q', 'k', 'sh', 'rnd', 'turn'].map(k => typeof s[k] === 'number' ? s[k] : '').join(',');
// Called about once a second with the game's state. Changes tune as the screen changes, not in the middle of a step unless it is a very long one.
export function advance(p, s, now, final = false) {
  if (!p.since) p.since = now;
  if (!p.last && p.big && (final || lastStretch(p.id, s))) { p.last = true; p.since = now; return playing(p); }
  const round = roundOf(s), step = `${s.phase}|${s.round ?? ''}|${round}`;
  if (step !== p.step) {
    const first = !p.step, newRound = round !== p.round; p.step = step; p.round = round;
    if (!first && !p.last && now - p.since >= (newRound ? ROUND_MS : STEP_MS)) { p.i++; p.since = now; }
  } else if (!p.last && now - p.since >= LONG_MS) { p.i++; p.since = now; }
  return playing(p);
}
