import { E } from '../kit.mjs';
// Everyone's answers, in the order the questions come; the lie game's three after that (the last one is the lie).
const A = {
  'Olympics': { Nora: 'Competitive napping', Ben: 'Shopping cart relay', Cleo: 'Hide and seek', Fay: 'Synchronized sneezing', Eli: 'Parallel parking' },
  'movie character': { Nora: 'The one with the terrible plan', Ben: 'First to trip in the chase', Cleo: 'The mysterious neighbor', Fay: 'The comic relief', Eli: 'The dog' },
  'at the beach': { Nora: 'Bury my brother', Ben: 'Guard the snacks', Cleo: 'Look for shells', Fay: 'Fight a seagull', Eli: 'Nap under a towel' },
  'animal': { Nora: 'An otter', Ben: 'A sloth', Cleo: 'A house cat', Fay: 'An eagle', Eli: 'My own dog' },
  'restaurant': { Nora: 'Only breakfast', Ben: 'Fancy grilled cheese', Cleo: 'Nothing but dips', Fay: 'Forty kinds of toast', Eli: 'Soup in a mug' },
};
const fn = (args, name) => `(${args}) => { const A = ${JSON.stringify(A)}; if (!a || !Array.isArray(a.list) || !v.questions) return a; return { ...a, list: a.list.map((t, i) => { const k = Object.keys(A).find(k => v.questions[i].includes(k)); return (k && A[k][${name}]) || t; }) }; }`;
export default { think: { guess: 3.2, lie: 3 }, typing: 2, bots: fn('name, s, v, a', 'name'), nora: fn('v, a', "'Nora'"), edit: E(`
  answer:1 .9 2.2 full quiet
  answer:1 3.2 4.6 tv quiet | .1 Everyone answers the same questions about themselves on their phone.
  answer:1 14.5 5.4 phone quiet
  guess:1 1.6 3.2 both quiet | .1 The TV shows one answer at a time, without a name.
  reveal:1 .9 12.4 tv quiet | .4 Guess who said it on your phone. | 7.3 It was…
  guess:4 1 3.9 both quiet
  reveal:4 2 10 tv quiet | .2 Score for each right guess, and for keeping the room guessing about yours. | 6.1 It was…
  liewrite:1 2.2 4.4 both
  lie:2 .5 4.4 tv,2.2:both
  liereveal:2 3.6 5 tv
  lie:4 .6 4.3 both
  liereveal:4 5.1 4.8 tv big
  over:1 2 8.4 tv
`) };
