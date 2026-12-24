import { E } from '../kit.mjs';
// The facts we deal, everyone's fakes, and who falls for what.
const LIES = { dice: { Nora: 'dimples', Ben: 'freckles', Cleo: 'nubs', Eli: 'spotlets', Fay: 'blips' }, pugs: { Nora: 'snortle', Ben: 'wheeze', Cleo: 'loaf', Eli: 'pudding', Fay: 'squish' }, Japan: { Nora: 'vending machines', Ben: 'scarecrows', Cleo: 'crabs', Eli: 'sumo wrestlers', Fay: 'monkeys' }, Frisbie: { Nora: 'hat', Ben: 'plate', Cleo: 'shoe', Eli: 'tire', Fay: 'cheese' }, freeze: { Nora: 'grandma', Ben: 'polar bear', Cleo: 'kettle', Eli: 'thermos', Fay: 'Yeti' } };
const PICKS = { dice: { Nora: 'pips', Ben: 'dimples', Cleo: 'dimples', Eli: 'freckles', Fay: 'pips' }, pugs: { Nora: 'grumble', Ben: 'snortle', Cleo: 'snortle', Eli: 'wheeze', Fay: 'grumble' }, Japan: { Nora: 'scarecrows', Ben: 'monkeys', Cleo: 'scarecrows', Eli: 'scarecrows', Fay: 'vending machines' }, Frisbie: { Nora: 'pie', Ben: 'pie', Cleo: 'cheese', Eli: 'plate', Fay: 'plate' }, freeze: { Nora: 'kettle', Ben: 'kettle', Cleo: 'Yeti', Eli: 'kettle', Fay: 'grandma' } };
const choose = `(name, v, a) => { const L = ${JSON.stringify(LIES)}, P = ${JSON.stringify(PICKS)}, q = v.q || v.fact || v.question || '', k = Object.keys(L).find(k => q.includes(k)); if (!a || !k) return a; if (a.type === 'safety') return { type: 'lie', text: L[k][name] };
  if (a.type === 'pick' && v.options) { const o = v.options.find(o => o.text.toLowerCase() === P[k][name].toLowerCase()); return o ? { type: 'pick', id: o.id } : a; } return a; }`;
export default { think: { 'write:1': 3, pick: 3.4 }, typing: 4,
  bots: `(name, s, v, a) => (${choose})(name, v, a)`, nora: `(v, a) => (${choose})('Nora', v, a)`,
  patch: [['js/games/bluff.js', 'const picks = freshFirst(FACTS.map((f, i) => i), recent, rnd).slice(0, want);', "const picks = ['The dots on dice', 'In Japan', 'The Frisbee got', 'Hot water sometimes'].map(t => FACTS.findIndex(f => f.q.startsWith(t))).slice(0, want);"]], edit: E(`
  write:1 .9 2.4 full quiet
  write:1 3.4 3.9 tv quiet | .1 The TV shows a strange fact with a word missing.
  write:1 15.9 3.7 both,.4:phone quiet | .1 Make up a fake answer on your phone that sounds real.
  pick:1 .8 3.8 tv,2:both quiet | .1 All the fakes are shown with the truth mixed in. | 3.4 Pick the one you think is real.
  reveal:1 2.6 4.6 tv
  reveal:1 10.6 4.4 tv
  reveal:1 15.3 7 tv quiet | .4 Finding the truth scores 300, and every player your lie fools scores you 200.
  write:2 1.9 4.6 tv,1.4:phone
  reveal:2 15.6 4.6 tv
  reveal:2 22.6 5.6 tv
  write:4 .5 3.6 tv big
  pick:4 3.6 5.2 both,.4:phone big
  reveal:4 15.6 4.6 tv big
  lastCall:3 0 3 both,.4:phone big
  lastCallReveal:3 0 4.6 tv big
  over:1 1.2 9 tv
`) };
