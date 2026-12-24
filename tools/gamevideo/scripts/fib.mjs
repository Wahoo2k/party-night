import { E } from '../kit.mjs';
export default { think: { 'ask:1': 5.4 }, edit: E(`
  ask:1 .4 2.5 full quiet
  ask:1 17.4 8.3 tv,4.6:phone,7.6:both | .1 The TV shows a statement. | 2.5 Is it true or false? | 5 Tap TRUE or FALSE on your phone.
  reveal:1 0 10.4 tv,5.8:both | 7.5 A right answer scores 100.
  ask:2 0 5.6 both
  reveal:2 0 10.8 tv
  ask:4 0 6.4 both,2.6:phone quiet | .1 Two right in a row scores 200, and three or more in a row scores 300 each.
  ask:6 0 15 tv,2.6:both,6:tv big
  over:1 .4 7.8 tv
`) };
