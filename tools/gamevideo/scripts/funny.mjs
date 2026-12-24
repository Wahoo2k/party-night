import { E } from '../kit.mjs';
// Nora's answer first, then the others' in the order they come.
const A = { 'camping trip': ['A snow globe collection', 'One single oar', 'Forty library books'], 'glove box': ['Soup', 'A second, smaller glove box', 'A live lobster'], 'law firm': ["We'll Google It, LLP", 'Oops & Sons', 'Guilty, Guilty & Bob'], 'soccer game': ['Which one is the ball?', 'Touchdown!', "Who's hungry?"], 'coffee mug': ['Please send help', "World's Okayest Boss", 'This is soup'] };
const say = n => `(v, a) => { const A = ${JSON.stringify(A)}; if (!a || a.type !== 'answer') return a; const m = v.mine && v.mine.find(x => x.i === a.m), q = (m && m.prompt) || v.prompt || '', k = Object.keys(A).find(k => q.includes(k)); if (!k) return a; const W = (window.__fa ||= {}), i = ${n}; return { ...a, text: A[k][i] || a.text }; }`;
export default { typing: 3, bots: `(name, s, v, a) => (${say("(W[k + name] ||= (W[k] = (W[k] || 0) + 1))")})(v, a)`, nora: say('0'), edit: E(`
  write:1 .9 2.2 full quiet
  write:1 13.3 5.9 both,.2:phone quiet | .1 Your phone gives you three silly prompts. | 3 Fill in the blank as funny as you can.
  write:1 20.8 4.2 phone quiet | .1 Feeling bold? | 1.5 Double down on one of your answers.
  vote:1 .5 7.7 tv quiet | .1 Three answers to the same prompt go up on the TV, and everyone votes for the funniest (never your own).
  result:1 4.6 8.9 tv | 6 Every vote is 100 points.
  vote:4 .4 4.6 tv
  result:4 4.4 7.6 tv
  result:5 6.8 4.8 tv
  write:2 .7 7.2 tv,3.4:phone big
  finalVote:1 1.2 5.4 tv,2.8:both big
  finalResult:1 2.8 6.2 tv big
  over:1 1.2 9.4 tv
`) };
