import { E } from '../kit.mjs';
// Nora is the wolf. The village blames the wrong neighbor.
const NIGHT = { 1: 'Fay', 2: 'Cleo' }, VOTE = { Nora: 'Ben', Ben: 'Eli', Cleo: 'Ben', Eli: 'Ben', Fay: 'Ben' };
let done = '';
export default { think: { 'roles:1': 5.4, night: 4, vote: 2.4 }, next: { 'day:1': 19, 'day:2': 14 }, patch: [['js/games/werewolf.js', "  for (let i = deck.length - 1; i > 0; i--) {", "  if (n === 5) deck.splice(0, 5, 'W', 'V', 'V', 'S', 'V'); else for (let i = deck.length - 1; i > 0; i--) {"]],
  bots: `(name, s, v, a) => { if (!a || a.type !== 'vote') return a; const o = v.options.find(o => o.name === ${JSON.stringify(VOTE)}[name]); return o ? { ...a, target: o.pid } : a; }`,
  nora: `(v, a) => { if (!a || !v.options) return a; const want = a.type === 'vote' ? 'Ben' : a.type === 'pick' ? (v.options.some(o => o.name === 'Fay') ? 'Fay' : 'Cleo') : '', o = v.options.find(o => o.name === want); return o ? { ...a, target: o.pid } : a; }`,
  tick: async (F, step, el) => { if (step !== 'roles:1' || done || await F.ph.evaluate(() => !__P.v || __P.v._listen)) return false; const q = '#card'; if (!await F.ph.$(q)) return false; done = 1; await F.run(0.5); await F.hold(q, 3); return true; }, edit: E(`
  roles:1 .9 2.3 full quiet
  roles:1 3.4 4.2 tv quiet | .1 Everyone gets a secret role on their phone. | 2.7 Most of you are villagers.
  roles:1 16.7 5 phone quiet | .6 A few are werewolves. | 2.9 Tell nobody.
  night:1 1.8 8.4 tv,2.4:both
  day:1 1.6 9.8 tv
  day:1 13 3.6 tv quiet | .1 Who is acting strange? | 2 Then everyone votes on their phone.
  vote:1 1.3 3.6 phone quiet | .9 Whoever gets the most votes leaves the village, wolf or not.
  verdict:1 1.6 6.4 tv
  night:2 1.8 6.8 tv,2:both
  over:1 1 10 tv quiet | .6 The village wins by voting out every wolf. | 5.6 The wolves win when they match the villagers in number.
  over:1 16 7.4 tv big
`) };
