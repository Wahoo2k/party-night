import { E } from '../kit.mjs';
export default { think: { 'claim:1': 1.8, 'call:1': 3.6 }, edit: E(`
  claim:1 .7 2.6 full quiet
  claim:1 3.4 9.4 tv,1.4:phone,5.8:both quiet | .1 Your phone shows your secret number, one to nine. | 4.2 Claim any number you like. | 6.5 A bigger claim scores more.
  claim:1 18 3.2 phone quiet
  call:1 0 6.2 both | .1 Now every claim is on the TV. | 2.9 Think someone is lying? | 4.9 Call them.
  reveal:1 0 10.4 tv | .1 The real numbers flip over.
  call:2 .4 4.8 both
  reveal:2 0 10 tv | .2 A liar who gets called scores nothing, and the callers get paid.
  claim:3 .3 4.7 both big
  call:3 0 5 tv
  reveal:3 0 10.8 tv
  over:1 .4 7.6 tv
`) };
