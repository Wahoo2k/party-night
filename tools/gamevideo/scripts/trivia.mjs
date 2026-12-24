import { E } from '../kit.mjs';
export default { think: { pick: 1.4, buzz: 0.5, answer: 1 }, edit: E(`
  pick:1 .9 2.2 full quiet
  pick:1 3.2 2.7 tv quiet | .1 Question cards are pinned to the board.
  read:1 .2 5 tv
  buzz:1 .1 5.5 phone quiet | .4 Race to buzz in on your phone, then type your answer.
  reveal:1 1.6 4.9 tv
  every:1 1 8.8 tv,6.4:phone
  reveal:3 3 4.4 tv
  pick:4 .3 4.6 tv,1.8:phone quiet | .1 Pick a category and a point value. | 2.6 Harder questions are worth more.
  read:4 0 6.7 tv
  buzz:4 .3 5.4 phone
  reveal:5 2 4.6 tv big
  finalBet:1 .2 4.6 tv,2.9:phone big
  finalReveal:1 9.6 7.4 tv big
  over:1 1.2 9 tv
`) };
