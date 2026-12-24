import { E } from '../kit.mjs';
export default { think: { 'turn:3': 4.2, 'ready:3': 1.6 }, nora: `(v, a) => (a && a.type === 'skip' && (window.__sk = (window.__sk || 0) + 1) > 1 ? { type: 'got', card: a.card, by: v.others[0].pid } : a)`, edit: E(`
  ready:1 .9 2.2 full quiet
  turn:1 0 6.4 tv quiet | .1 Act it out. | 1.5 No talking, no sounds, and no pointing at things in the room.
  turn:1 6.4 6.6 tv quiet | .6 Everyone else shouts guesses.
  turnEnd:1 1.3 5.8 tv
  turn:3 1.5 6.4 both,.2:phone quiet | .1 The actor's phone shows a picture, like a monkey or someone brushing their teeth.
  turn:3 8 6.2 phone quiet | .3 When someone gets it, the actor taps that player's name and both score a point.
  turn:3 33.8 6.4 tv
  turnEnd:3 1.3 6.2 tv
  turn:4 14.6 4.8 tv
  ready:5 .2 2.8 tv big
  turn:5 5 6 tv big
  turnEnd:5 1.3 5.2 tv big
  over:1 1.2 9.6 tv
`) };
