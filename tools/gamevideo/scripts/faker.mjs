import { E } from '../kit.mjs';
let done = '';
export default { think: { vote: 1.6 }, tick: async (F, step, el) => { const at = { 'read:1': 15, 'read:2': 6, 'read:4': 9 }[step]; if (!at || done === step || el < at || !await F.ph.$('.fkpeek')) return false; done = step; await F.hold('.fkpeek', 3.4); return true; }, edit: E(`
  read:1 .9 2.2 full quiet
  read:1 15.2 8.5 both,.4:phone quiet | .1 Every phone shows the same instruction except one, which says something a little different. | 6.4 Nobody knows whose.
  go:1 .8 6.2 tv quiet | .1 On GO, everyone does what their phone says, at the same time, out in the open.
  talk:1 .2 8.6 tv
  vote:1 .6 3.2 phone quiet | .3 Talk it over and vote.
  result:1 3 9.2 tv
  read:2 6.4 4.4 phone quiet | .1 Play this one in the same room: you need to see each other.
  go:2 2.8 4.6 tv
  talk:2 .3 7.5 tv
  result:2 5.8 7.4 tv
  read:4 1.2 7.4 tv big
  over:1 1.2 9.4 tv
`) };
