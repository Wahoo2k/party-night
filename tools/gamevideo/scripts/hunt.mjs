import { E } from '../kit.mjs';
export default { edit: E(`
  get:1 .7 2.6 full quiet
  get:1 13.4 3.6 tv quiet | .2 The TV calls out something to find, like "Find something RED!"
  go:1 0 9 tv,1.8:both,3:phone,6.6:both quiet | 1.6 Run and touch something that matches, anywhere in the room. | 5.8 Tap your phone when you are touching it.
  go:1 10.4 3 tv
  done:1 0 4.6 tv quiet | .4 The first three back score the most.
  get:2 3 4 tv
  go:2 0 6.5 tv,1.4:both
  go:2 10 2.4 tv
  done:2 .6 3.4 tv
  go:3 0 7 both,2.4:phone,5.4:both
  done:3 .3 4 tv
  get:5 1 5 full,2.4:tv big
  go:5 0 7 tv,2:both big
  done:5 .4 4.2 tv big
  over:1 1.4 9.6 tv
`) };
