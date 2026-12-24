import { E } from '../kit.mjs';
export default { think: { 'vote:1': 5.2, 'vote:3': 4.6 }, edit: E(`
  vote:1 .7 2.6 full quiet
  vote:1 9.8 8.6 tv,4:both,5:phone | .1 Every round is a quick question for the whole room. | 5.9 Vote for the one who fits best.
  reveal:1 0 8.9 tv,6:both | 5.6 You score for reading your friends and the room, not for being right.
  vote:3 0 7.4 both,4.8:phone
  reveal:3 0 8.6 tv
  vote:5 0 10.4 both,5.6:phone
  reveal:5 1.5 6.8 tv
  vote:6 0 13.4 tv,2.4:both,5.4:tv big
  over:1 .3 8 tv
`) };
