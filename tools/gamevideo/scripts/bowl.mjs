import { E } from '../kit.mjs';
export default { think: { turn: 2.6 }, nora: `(v, a) => (a && a.type === 'names' ? { type: 'names', names: ['Abraham Lincoln', 'My dentist', 'Cleopatra'] } : a && a.type === 'skip' ? { type: 'got', card: a.card } : a)`, edit: E(`
  submit:1 .9 2.2 full quiet
  submit:1 16.2 7.1 both,1:phone quiet | .1 Everyone adds a few names to the bowl: people, places, characters, anything the room will know.
  ready:1 .6 4.8 tv
  turn:1 0 5.8 tv quiet | .1 The clue-giver gets names one at a time and their team guesses as many as they can.
  turn:2 2.6 6.4 both,.3:phone
  roundEnd:1 3 5.6 tv
  ready:3 .7 4.7 tv
  turn:3 14.6 4 tv
  turn:4 2.6 6 both,.3:phone
  roundEnd:2 3.3 5.6 tv
  ready:5 .5 5.3 tv big
  turn:6 1.6 6.2 both,.3:phone big
  roundEnd:3 2.4 5 tv big
  over:1 1.2 6.4 tv
`) };
