import { E } from '../kit.mjs';
export default { tunes: {"*": "bed-think-kids", "dance": "", "freeze": ""}, loud: {"dance": 5}, edit: E(`
  ready:1 .7 2.6 full quiet
  ready:1 17 6.8 tv | .2 Music plays on the TV. | 2.6 Everybody dance!
  dance:1 1 8.9 both quiet | .3 When the music stops, freeze and tap your phone as fast as you can. | 5.4 The fastest freezers score the most.
  freeze:1 0 5.6 both
  result:1 0 5.8 tv
  ready:2 4 3 tv quiet
  dance:2 0 6.9 both quiet | .4 Tap while the music is still playing and you sit that round out.
  freeze:2 0 5 both,.8:phone,3:both
  result:2 0 5.8 tv
  ready:5 3 4 tv big
  dance:5 1 5.9 tv
  freeze:5 0 5 both
  result:5 0 5.8 tv
  over:1 .3 8 tv
`) };
