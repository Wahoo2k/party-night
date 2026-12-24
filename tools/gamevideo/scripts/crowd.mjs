import { E } from '../kit.mjs';
export default { think: { open: 1.4, play: 1.2 }, edit: E(`
  open:1 .9 2.2 full quiet
  open:1 3.2 4.3 tv quiet | .1 Two teams. | 1.4 Each round is a sentence to finish.
  play:1 .3 12.4 tv quiet | .1 Its popular answers hide as bars on the board. | 3.9 The team with the better-ranked answer takes the board. | 7.6 That team keeps guessing, one player at a time.
  roundEnd:1 4.1 6.4 tv
  play:2 7.6 4.6 phone,2.6:both quiet
  play:2 15.4 5 both,2.2:tv quiet
  scramble:1 .3 3.6 tv
  roundEnd:2 4 4.6 tv
  open:3 .5 2.6 tv big
  play:3 7.2 3 tv quiet
  roundEnd:3 4.1 5.8 tv
  sweep:1 .8 9 tv,5:both
  sweepEnd:1 5.6 3.2 tv
  over:1 2.6 5.2 tv
`) };
