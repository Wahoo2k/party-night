import { E } from '../kit.mjs';
export default { seed: 9, think: { 'throw:1': 5, 'throw:2': 3.4 }, edit: E(`
  throw:1 .7 2.5 full quiet
  throw:1 12.6 8.6 tv,2.4:both,4:phone | .1 Everyone picks rock, paper or scissors on their phone at the same time. | 5.1 Rock beats scissors, scissors beats paper, paper beats rock.
  result:1 0 8 tv,5.4:both | 2.3 You score 100 for every player your throw beats.
  throw:2 0 5 both,1:phone quiet | .2 So think about what the whole room will throw, and throw what beats it.
  result:2 0 8 tv,6:both
  throw:3 0 5 both quiet | .3 The hot throw pays double.
  result:3 0 8 tv
  throw:5 0 5 both,3:phone big
  result:5 0 8.6 tv
  over:1 .3 8 tv
`) };
