import { E } from '../kit.mjs';
export default { key: s => (s.tg ? s.tg.round + '.' + s.tg.wave + '.' + s.tg.step : ''), think: { turn: 1.4 }, do: {
  // A swipe up on the pad.
  toss: async F => { if (!await F.ph.$('[data-pad]')) return false; const [x, y, , h] = await F.box('[data-pad]'); await F.to(x, y + h * 0.3, 0.4); await F.ph.evaluate(() => __finger(null, null, true)); await F.run(0.1); await F.to(x + 14, y - h * 0.75, 0.3); await F.ph.evaluate(() => { __finger(null, null, false); __P.send({ type: 'toss' }); }); await F.run(0.35); F.hideFinger(); } }, edit: E(`
  turn:1 .7 2.6 full quiet
  turn:1 21.9 4.1 both,1:phone quiet | .1 Swipe up on your phone to toss three goats onto the table.
  turn:2 0 5 tv quiet | .1 How they land scores points: hooves up 3, on all fours 6, a nose dive 12, a horn stand 25.
  turn:3 0 5 tv quiet
  turn:7 1 2.8 tv
  turn:8 .3 4.7 both,.8:phone quiet | .3 Keep tossing to build your turn, or bank your points to keep them.
  turn:9 0 5 tv,2.6:both
  turn:12 0 2.4 both,.2:phone
  turn:13 0 4.6 tv,2.6:both
  turn:14 0 2.2 both
  turn:15 0 3.8 tv | .1 First to 120 is the G.O.A.T.
  turn:32 0 3 both big
  turn:33 0 5 tv big
  turn:34 0 4 tv big
  over:1 5 11 tv
`) };
