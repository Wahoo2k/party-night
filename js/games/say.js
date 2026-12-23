// Shared game moments (Tom, 6 Dec: "use the entire pool that we have… get some more cross game usage"). The lines a
// game says every round ("Go!", "Answers are in.", "Correct!", "Next one.") used to be written into each game with one
// wording, so they were the lines a room heard over and over. Here each moment has one pool for every game, dealt like
// a deck across the whole night: a wording does not come back until the rest of its pool has been said, whichever
// games are played. Most of the pool is lines already recorded for some other game (a clip is found by its words and
// the voice, so a line recorded once plays anywhere).
// Host voice only: the night narrator's games (Werewolf, Midnight Wolves, Haunted Quiz) keep their own lines.
// Every line here is one sentence with no player's name and nothing tied to one game.
import { rec, clipId, sentences } from '../recorded.js';

export const LINES = {
  // The room starts doing something: writing, drawing, hunting, answering.
  go: ['Go!', 'Off you go!', 'Here we go.', 'Here we go!', 'Go go go!', 'Good luck!', 'Make it count.', 'And go!', 'Away you go.', 'Thumbs ready.', 'Clock is running.'],
  // Everyone has answered and the reveal is next.
  in: ['Answers are in.', "Let's see…", "Let's see how you did.", 'Here is how you did.', 'And the results!', 'All the answers are up.', 'That is everybody.', 'Locked in.', "Let's have a look.", 'Moment of truth.'],
  // One right answer.
  right: ['Correct!', 'Yes!', 'That is right!', 'Right on.', 'Nailed it!', 'Got it!', 'Well done!', 'Too easy.', 'Spot on!', 'That is the one.', 'Exactly right.'],
  // One wrong answer.
  wrong: ['Nope.', 'No.', 'Not quite!', 'Not quite.', 'Afraid not.', 'Not this time.', 'So close.', 'Ouch.', 'Sadly, no.', 'Good try.'],
  // On to the next question, picture or round.
  next: ['Next one.', 'Next one!', 'On we go.', 'On to the next.', 'Another one.', 'Next up.', 'How about this one?', 'Here it comes.', 'Moving on.', 'And another.'],
  // One player's turn.
  turn: ["You're up!", 'Your turn.', 'Your turn!', 'Your move.', 'Now you.', 'Over to you.', 'The floor is yours.'],
  // The room is told to look at its phones for something secret.
  secret: ['Check your phones.', 'Check your phones!', 'Keep it secret!', 'Eyes on your own phone.', 'Look at your phone, and say nothing.', 'Phones up, faces blank.'],
  // The room places a bet.
  bet: ['Place your bets.', 'Everyone, place your bet on your phone.', 'How much will you bet?', 'Now place your bets.', 'Bets, please.', 'Who do you trust?', 'Put your points where your mouth is.', 'Time to bet.'],
  // Something was found, spotted or solved.
  found: ['Found it!', 'Got it!', 'Good find.', 'Good eye!', 'There they are.', 'Well done!', 'That was quick.', 'Spotted.'],
  // A beat before the room has to move.
  ready: ['Get ready!', 'Ready?', 'Here we go again.', 'Deep breath.', 'Thumbs ready.', 'Brace yourselves.', 'Eyes up.', 'Stay sharp.'],
  // The clock ran out.
  time: ['Time!', "Time's up!", 'Pencils down.', 'And stop.', 'That is time.', 'Hands off.'],
};

const bags = {}, lastSaid = {};
// One person playing alone (23 Dec, Tom's pick): lines about a crowd ("That is everybody.", "Nobody saw that coming.") are left
// out whenever the pool has another one. js/tv.js says when the room is one player.
const CROWD = /\b(every(body|one)|nobody|some(body|one)|anyone|each other|(some|most|all|both|one|two|few) of you|you all|you two|everyone's|the room|friends|friendships?|rivals?|together|in the lead|last place|winners?|losers?|contestants|players|yourselves|bets?|slips)\b/i;
let alone = false;
export const setAlone = v => { alone = !!v; };
export const forRoom = pool => { if (!alone) return pool; const p = pool.filter(t => !CROWD.test(t)); return p.length ? p : pool; };
// The wordings of a pool that can be heard right now: every sentence has a clip. Before the manifest has loaded (and
// in the recording-list tool and the tests, which never load it) that is all of them.
const recorded = pool => (rec.loaded && rec.have.size ? pool.filter(t => sentences(t, []).every(s => rec.have.has(clipId('host', s)))) : pool);
// The next line of a pool, dealt without repeats. `key` names the pool (a shared moment, or a game's own, like
// 'dontsay:bust'). On the TV only wordings that have a recording are dealt, so a new line joins the deck the day it is
// recorded and never leaves the host silent; the recording-list tool (no manifest loaded) hears them all.
export function deal(key, pool, rnd = Math.random) {
  if (!pool?.length) return '';
  let use = pool = forRoom(pool);
  const got = recorded(pool); if (got.length) use = got;
  let bag = bags[key];
  if (!bag?.length) {
    bag = use.map(t => t).sort(() => rnd() - 0.5);
    // A fresh deck never opens with the line that closed the last one.
    if (bag.length > 1 && bag[bag.length - 1] === lastSaid[key]) bag.unshift(bag.pop());
    bags[key] = bag;
  }
  let t = bag.pop();
  if (!use.includes(t)) t = use[Math.floor(rnd() * use.length)];   // the manifest arrived after the deck was shuffled
  return (lastSaid[key] = t);
}
export const line = (moment, rnd) => deal(moment, LINES[moment], rnd);
// For lines that must come out the same however often they are asked for (a game's cueEvent is read on every redraw):
// the i-th wording of a pool, again only from those with a recording.
export function nth(pool, i) {
  let use = pool = forRoom(pool);
  const got = recorded(pool); if (got.length) use = got;
  return use[((Number(i) || 0) % use.length + use.length) % use.length];
}
// "Ana, your turn." from a name and a line: the recording is found without the name ("Your turn.").
export const toName = (name, t) => `${name}, ${t.charAt(0).toLowerCase()}${t.slice(1)}`;
// For tests: forget every deck.
export const resetLines = () => { for (const k of Object.keys(bags)) delete bags[k]; for (const k of Object.keys(lastSaid)) delete lastSaid[k]; };

// Who won, for a game's end screen, cue and narration (review 7 Dec: six games crowned whoever was listed first in a
// tie). list is best first; val reads the number that decides it (points by default).
export function topNames(list, val = p => p.score) {
  if (!list?.length) return [];
  const best = val(list[0]);
  return list.filter(p => val(p) === best).map(p => p.name);
}
const WAYS = ['', '', 'two', 'three', 'four', 'five', 'six'];
// "Ana wins!" (or the game's own wording, one(name)), "Ana and Ben tie!", "A three-way tie!", "A dead heat!".
export function winnerLine(list, val, one = n => `${n} wins!`) {
  const top = topNames(list, val);
  if (!top.length) return '';
  if (top.length === 1) return one(top[0]);
  if (top.length === list.length && list.length > 2) return 'A dead heat!';
  return top.length === 2 ? `${top[0]} and ${top[1]} tie!` : `A ${WAYS[top.length] || top.length}-way tie!`;
}
// Said aloud: a tie is "It's a tie!" (recorded); otherwise the game's own winner line.
export const winnerSay = (list, val, win = '') => (topNames(list, val).length > 1 ? "It's a tie!" : win);
