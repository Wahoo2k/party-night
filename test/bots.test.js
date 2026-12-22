// Bots that answer like people (Tom, 22 Dec): every question has believable wrong answers, none of them is really right,
// none is filler, and a bot says the same thing each time it is asked about the same question.
import assert from 'node:assert/strict';
import { GAMES } from '../js/games/index.js';
import * as A from '../js/games/bot-answers.js';
import { loadBots, botView, guessNumber, misread, captainClue, nearWord, linked, kindOf } from '../js/games/bot-brain.js';
import { isRude } from '../js/names.js';
import * as trivia from '../js/games/trivia-bank.js';
import * as crowd from '../js/games/crowd-bank.js';
import { LISTS } from '../js/games/tower-bank.js';
import { PROMPTS as DEEP } from '../js/games/deepcut-bank.js';
import { isRight } from '../js/games/trivia.js';
import { match } from '../js/games/crowd.js';
import { PROMPTS } from '../js/games/bracket.js';
import { TOPICS } from '../js/games/debate.js';
import { OPINIONS, FINALS } from '../js/games/fairpoint.js';
import { ready } from '../js/games/grid.js';
await Promise.all([loadBots(), ready()]);

const has = (bank, name, keys) => { const miss = keys.filter(k => !A[name][k]?.length); assert.deepEqual(miss.slice(0, 5), [], `${name}: ${miss.length} without an entry (add them to js/games/bot-answers.js)`); };
const clues = [...trivia.CATEGORIES.flatMap(c => c.clues), ...trivia.FINALS];
has(A, 'TRIVIA', clues.map(c => c.q));
has(A, 'CROWD', crowd.QUESTIONS.map(q => q.q));
has(A, 'BRACKET', PROMPTS);
has(A, 'DEBATE', TOPICS.map(t => t[0]));
has(A, 'FAIR', OPINIONS);
has(A, 'FAIR_FINAL', FINALS);
has(A, 'TOWER', LISTS.map(l => l.title));
has(A, 'DEEP', DEEP.map(p => p.q));
for (const c of clues) for (const w of A.TRIVIA[c.q]) assert(!isRight(w, c.a), `${c.q}: "${w}" is right`);
for (const q of crowd.QUESTIONS) for (const w of A.CROWD[q.q]) assert(match(w, q.a) < 0, `${q.q}: "${w}" is on the board`);
const said = [A.TRIVIA, A.CROWD, A.TOWER, A.DEEP, A.BRACKET, A.FAIR, A.FAIR_FINAL, A.DEBATE].flatMap(b => Object.values(b)).flat();
for (const t of said) { assert(typeof t === 'string' && t.trim(), 'an empty line'); assert(!isRude(t), `rude: ${t}`); }
Object.values(A.BRACKET).flat().forEach(t => assert(t.length <= 40, `too long for the bracket: ${t}`));

// Numbers a person might say.
for (let i = 0; i < 400; i++) { const y = guessNumber(1969, true); assert(y > 1930 && y <= 2025); const n = guessNumber(206, false); assert(n > 90 && n < 450); assert(guessNumber(4, false) > 0); }
// A misread phrase swaps in a real word that fits the letters showing, never one with a letter already on the board.
assert.equal(misread('_ARD SALE', 'YARD SALE', ['YARD', 'CARD', 'HOSE'], 'ARDSLE'), 'CARD SALE');
assert.equal(misread('_ARD SALE', 'YARD SALE', ['LARD'], 'ARDSLE'), null);
// Clues point at the captain's own words, and a wrong guess fits a clue.
const c = captainClue(['Acorn', 'Kite'], ['Ship'], () => true); assert(linked('Acorn', c.word) || linked('Kite', c.word), c.word);
const w = nearWord(['squirrel'], 'Acorn'); assert(w && w !== 'Acorn');

// Whole games: nobody types filler, every seat plays, and asking twice gives the same answer.
// A filler word is fine where it really answers the question ("Banana" for a vegetable, a clue of "banana" for Split).
const fits = (v, text) => {
  const t = text.toLowerCase(), same = x => String(x).toLowerCase() === t;
  if ([A.TRIVIA[v.q], A.CROWD[v.q], A.DEEP[v.q], A.TOWER[v.title], A.BRACKET[v.prompt]].some(l => l?.some(same))) return true;
  if ((v.clues || []).some(c => linked(text, c.text)) || (v._w && kindOf(text) && kindOf(text) === kindOf(v._w))) return true;   // Hint Squad: a guess that fits a clue
  return [v.word, ...(v.board || []).map(b => b.w)].some(w => w && linked(w, text)) || JSON.stringify(v).toLowerCase().includes(t);   // a clue for a word on show, or an answer the game holds
};
const FILLER = /^(banana phone|no idea|hmm|socks|a llama|thing|stuff|object|item|whatsit|banana|seven hundred)$/i;
for (const id of ['trivia', 'crowd', 'tower', 'deepcut', 'rebus', 'spin', 'crew', 'agents', 'bracket', 'split', 'fairpoint', 'debate', 'pindrop', 'grid', 'estimate']) {
  const G = GAMES[id], ps = Array.from({ length: Math.max(4, G.meta.min) }, (_, i) => ({ pid: `bot-${id}${i}`, name: 'Bot ' + i })), acted = new Set();
  let t = Date.now(); const real = Date.now; Date.now = () => t;
  const s = G.setup(ps, Math.random, null, {}); let k = 0, quiet = 0;
  try {
    for (; s.phase !== 'over' && k < 6000; k++) {
      G.tick?.(s, t, Math.random); let did = false;
      for (const p of ps) {
        if (Math.random() > 0.2) continue;
        const v = botView(G, s, p.pid, t), a = G.botAct(v, Math.random); if (!a) continue;
        const text = a.text ?? a.word; if (text !== undefined) assert(typeof text === 'string' && text && (!FILLER.test(text) || fits(v, text)), `${id}: a bot typed "${text}"`);
        if (a.type === 'guess' && a.n !== undefined) assert.deepEqual(G.botAct(v, Math.random), a, `${id}: changed its mind`);
        const { _now, ...x } = a; G.act(s, p.pid, x, t, Math.random); acted.add(p.pid); did = true;
      }
      quiet = did ? 0 : quiet + 1; if (quiet > 40 && !(s.deadline > t)) { G.hostAct(s, 'next', t); quiet = 0; }
      t += 1000;
    }
  } finally { Date.now = real; }
  assert.equal(s.phase, 'over', `${id} never finished`); assert.equal(acted.size, ps.length, `${id}: a bot sat out`);
}
// Games a bot has no place in say so.
for (const id of ['sketch', 'dash', 'monster', 'alibi', 'describe', 'bowl', 'charades', 'hunt', 'freeze', 'faker', 'control', 'wordhunt', 'werewolf', 'mystery', 'dares', 'whosaid', 'quick']) assert(GAMES[id].meta.noBots, id);
console.log('bots ok');
