import { FREE, CLASSICS, KIDS_CORNER, QUICK, PACKS, OUT, EXTRAS, ANY_PACK, ANY_PACK_OUT, SHOW_LATER, SHELVED, packState, IN_APP } from '../packs.js';
// Game registry. Every game module exports:
//   meta {id, name, min, max, blurb}
//   setup(players) -> state          act(state, pid, action) -> state
//   hostAct(state, action) -> state  tick(state) -> state        narration(state) -> string
//   tvView(state) / phoneView(state, pid)   renderTV(view, el) / renderPhone(view, el, send)
// Later: an `owned` list from the player's account decides which games unlock.
import { HOW, FACTS, PITCH } from './guide.js';
import { NO_TV } from './notv.js';
import * as werewolf from './werewolf.js';
import * as imposter from './imposter.js';
import * as bluff from './bluff.js';
import * as whosaid from './whosaid.js';
import * as ducks from './ducks.js';
import * as trivia from './trivia.js';
import * as spin from './spin.js';
import * as crowd from './crowd.js';
import * as bingo from './bingo.js';
import * as quick from './quick.js';
import * as funny from './funny.js';
import * as letters from './letters.js';
import * as agents from './agents.js';
import * as control from './control.js';
import * as crew from './crew.js';
import * as meld from './meld.js';
import * as estimate from './estimate.js';
import * as split from './split.js';
import * as sketch from './sketch.js';
import * as bowl from './bowl.js';
import * as charades from './charades.js';
import * as blackjack from './blackjack.js';
import * as gofish from './gofish.js';
import * as bluffcards from './bluffcards.js';
import * as hearts from './hearts.js';
import * as shade from './shade.js';
import * as wordhunt from './wordhunt.js';
import * as dares from './dares.js';
import * as doodle from './doodle.js';
import * as memory from './memory.js';
import * as copycat from './copycat.js';
import * as hunt from './hunt.js';
import * as freeze from './freeze.js';
import * as haunted from './haunted.js';
import * as potato from './potato.js';
import * as mystery from './mystery.js';
import * as bracket from './bracket.js';
import * as faker from './faker.js';
import * as pindrop from './pindrop.js';
import * as lineup from './lineup.js';
import * as story from './story.js';
import * as shake from './shake.js';
import * as fib from './fib.js';
import * as deepcut from './deepcut.js';
import * as clock from './clock.js';
import * as knockout from './knockout.js';
import * as dash from './dash.js';
import * as gold from './gold.js';
import * as rps from './rps.js';
import * as auction from './auction.js';
import * as grid from './grid.js';
import * as sound from './sound.js';
import * as caption from './caption.js';
import * as rebus from './rebus.js';
import * as straight from './straight.js';
import * as monster from './monster.js';
import * as describe from './describe.js';
import * as debate from './debate.js';
import * as tower from './tower.js';
import * as thinice from './thinice.js';
import * as cookiejar from './cookiejar.js';
import * as hide from './hide.js';
import * as alibi from './alibi.js';
import * as fairpoint from './fairpoint.js';
import * as pie from './pie.js';
import * as medals from './medals.js';
import * as bridge from './bridge.js';
import * as bumpoff from './bumpoff.js';
import * as lob from './lob.js';
import * as boat from './boat.js';
import * as stunt from './stunt.js';
import * as groan from './groan.js';
import * as flashlight from './flashlight.js';
import * as getaway from './getaway.js';

const ALL = { stunt, getaway, flashlight, groan, boat, lob, bridge, bumpoff, pie, medals, alibi, agents, control, crew, meld, estimate, split, hide, knockout, thinice, deepcut, pindrop, lineup, story, shake, fib, clock, dash, gold, rps, auction, grid, sound, caption, werewolf, imposter, bluff, whosaid, ducks, trivia, spin, crowd, bingo, quick, funny, letters, sketch, bowl, charades, blackjack, gofish, bluffcards, hearts, shade, wordhunt, dares, doodle, memory, copycat, hunt, freeze, haunted, potato, mystery, bracket, faker, rebus, straight, tower, debate, describe, monster, cookiejar, fairpoint };
// Shelved games (js/packs.js SHELVED) keep their code but are left out of everything that lists games.
export const GAMES = Object.fromEntries(Object.entries(ALL).filter(([id]) => !SHELVED.includes(id)));

// Intro steps and card facts live in one file (guide.js) and are folded into each game's meta here.
for (const [id, G] of Object.entries(GAMES)) {
  if (!G.meta.how && HOW[id]) G.meta.how = HOW[id];
  if (PITCH[id]) G.meta.pitch = PITCH[id];
  if (FACTS[id]) Object.assign(G.meta, { ...(FACTS[id][0] ? { best: FACTS[id][0] } : {}), mins: FACTS[id][1], mood: FACTS[id][2] });
}

// Lobby shelves. A game can sit on more than one.
// The 24 games out front at launch. Everything else sits on the "More games" row at the bottom.
export const LAUNCH = ['funny', 'bluff', 'whosaid', 'ducks', 'faker', 'sketch', 'dash', 'werewolf', 'trivia', 'spin', 'potato', 'quick', 'bracket', 'crowd', 'rebus', 'bowl', 'imposter', 'memory'];
// Games that work with no TV at all: what you need to play is on your own phone, and the small picture of the
// board above it is enough for the rest.
export { NO_TV } from './notv.js';
// The launcher's rows: the free games, then one row per pack (Tom, 1 Dec: no "Good first games" row) (js/packs.js is the one place
// that says which game is in which pack).
const PACK_ICON = { gamenight: '🎲', family: '👨‍👩‍👧', bignight: '🎉', mystery: '🕵️', showtime: '🎬', kids: '🧒', quiet: '🤫', stakes: '💰', hottakes: '🔥', wild: '🌪️', newkinds: '🧪', team: '🤝' };
export const SHELVES = [
  { id: 'all', name: 'All games' },
  { id: 'free', name: '🆓 Free', games: FREE.filter(id => !CLASSICS.includes(id) && !KIDS_CORNER.includes(id) && !QUICK.includes(id)) },
  // Packs that are out: the launch packs, then any released one (a pack still in its Party Pass window says so, except
  // in a store app, which never points to what is sold).
  ...OUT.map(p => ({ id: p.id, name: (PACK_ICON[p.id] ? PACK_ICON[p.id] + ' ' : '') + p.name, sub: packState(p) === 'pass' && !IN_APP ? 'New: yours now with a Party Pass' : p.blurb, games: p.games })),
  ...(ANY_PACK_OUT ? [{ id: 'anypack', name: '🎁 Free with any pack', sub: 'Runs all night behind the other games', games: ANY_PACK }] : []),
  { id: 'classics', name: '🃏 Classics (free)', games: CLASSICS },
  { id: 'quickgames', name: '⚡ Quick games (free)', sub: 'A minute or two, between the big ones', games: QUICK },
  { id: 'kidscorner', name: "🧸 Kids' corner (free)", sub: 'Short, easy games for little ones', games: KIDS_CORNER },
  ...(SHOW_LATER ? LATER_ROWS() : []),
];
// The held-back packs as launcher rows: on every screen while SHOW_LATER is on, otherwise only on a screen linked to
// an admin account (js/tv.js adds them).
function LATER_ROWS() { return [...PACKS.filter(p => !OUT.includes(p)).map(p => ({ id: p.id, name: (PACK_ICON[p.id] ? PACK_ICON[p.id] + ' ' : '') + p.name, sub: 'Later release', later: true, games: p.games })), ...(ANY_PACK_OUT ? [] : [{ id: 'anypack', name: '🎁 Free with any pack', sub: 'Later release', later: true, games: ANY_PACK }]), { id: 'extra', name: '🎃 Seasonal', sub: 'Later release', later: true, games: EXTRAS }]; }
export const LATER_SHELVES = SHOW_LATER ? [] : LATER_ROWS();

export const COMING_SOON = [
];

// One-tap game nights: a short list of games played in order.
// Games that play well with exactly two people (Tom, 5 Dec): picked by hand, not everything that allows two. The TV
// shows them as a row of their own while two players are in the room; the website's Games page has a filter for them.
export const FOR_TWO = ['ducks', 'trivia', 'spin', 'grid', 'pindrop', 'shade', 'rebus', 'fib', 'gofish', 'blackjack'].filter(id => GAMES[id]);
export const NIGHTS = [
  // Game Show Night (5 Dec): three short rounds picked from these at random, rising stakes; biggest bank wins
  // (the Big Final game was removed 11 Dec). The TV picks the actual games (js/tv.js startShow); these are for the card.
  { id: 'show', name: 'Game Show Night', icon: '🎤', blurb: 'Three rounds, rising stakes', games: ['trivia', 'crowd', 'spin'] },
  // Night for Two (5 Dec): three head-to-head games, best of three; the TV keeps the games-won count (js/tv.js twoScore).
  { id: 'two', name: 'Night for Two', icon: '💞', blurb: 'Head to head, best of three', games: ['ducks', 'fib', 'trivia'] },
  { id: 'family', name: 'Family night', icon: '👨‍👩‍👧‍👦', blurb: 'All ages, about 40 minutes', games: ['ducks', 'charades', 'dash', 'crowd'] },   // Sketch Sprint in for Doodle Bluff (shelved 11 Dec)
  { id: 'party', name: 'Party', icon: '🎉', blurb: 'Teens and adults, about an hour', games: ['quick', 'funny', 'bluff', 'faker'] },
  { id: 'kids', name: 'Just the kids', icon: '👶', blurb: 'No reading needed, about 20 minutes', games: ['ducks', 'rps', 'freeze', 'copycat'] },   // Freeze Dance in for Bingo (shelved 8 Dec)
];
