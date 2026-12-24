import { E } from '../kit.mjs';
const A = { Nora: 'The password is a fart noise', Ben: 'Snacks are the rent', Cleo: 'What falls, stays fallen', Eli: 'No shoes, no shirt, no problem', Fay: 'Whoever naps, gets drawn on' };
const RANK = [A.Nora, A.Fay, A.Cleo, A.Ben, A.Eli];
// The better answer wins each match, with one voter seeing it the other way.
const pick = `(n, v) => { const R = ${JSON.stringify(RANK)}, r = t => (R.indexOf(t) + 9) % 9, best = r(v.a.text) <= r(v.b.text) ? v.a : v.b, odd = best === v.a ? v.b : v.a; return { type: 'vote', pick: ((v.a.text + v.b.text).length % 4 === ['Ben', 'Cleo', 'Eli', 'Fay'].indexOf(n) ? odd : best).id }; }`;
const call = `(n, v) => { const o = v.options.find(o => o.text === (n === 'Cleo' || n === 'Eli' ? ${JSON.stringify(A.Nora)} : ${JSON.stringify(A.Fay)})) || v.options[0]; return { type: 'pick', pick: o.id }; }`;
const mind = (n, arg) => `(${arg}) => { if (!a) return a; if (typeof a.text === 'string') return { ...a, text: ${JSON.stringify(A)}[${n}] }; return a.type === 'vote' ? (${pick})(${n}, v) : a.type === 'pick' ? (${call})(${n}, v) : a; }`;
export default { think: { vote: 3, predict: 3 }, typing: 3, nora: mind("'Nora'", 'v, a'), bots: mind('name', 'name, s, v, a'), edit: E(`
  write:1 .9 2.2 full quiet
  write:1 3.2 4.1 tv quiet | .1 Everyone answers the same prompt, like "The worst thing to say at a wedding."
  write:1 12 4 phone quiet
  predict:1 .6 5.9 tv,2.4:both quiet | .1 Predict which answer will win the whole bracket. | 3.6 You can't pick your own.
  vote:1 .4 4.6 tv,1.6:both quiet | .1 Answers face off two at a time and the room votes.
  result:1 1.2 6.4 tv quiet | 3.8 Winners move on.
  vote:4 .5 3.6 both
  result:4 1.2 7 tv,4.2:both quiet | .2 Score for every vote your answer gets.
  result:5 1 6.8 tv
  vote:7 .4 3.6 tv big
  result:7 1 7 tv
  champ:1 3.2 8.4 tv quiet | 1 A bonus for the champion, and a big bonus for predicting it.
  over:1 1.8 8.4 tv
`) };
