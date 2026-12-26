import { E } from '../kit.mjs';
export default { think: { shift: 0.7 }, do: { set: async (F, a) => { const q = `[data-id="${a.id}"]`, b = await F.ph.$(`${q}[data-v="${a.v}"]`) ? `${q}[data-v="${a.v}"]` : q; if (!await F.ph.$(b)) return true; await F.press(b, 0.3); await F.run(0.2); return true; } }, edit: E(`
  brief:1 .7 2.6 full quiet
  brief:1 16 6.5 tv,4.4:phone quiet | .1 The show is live, and your phone is a panel of very important controls. | 5.4 You also get orders, but they are for controls on other people's phones.
  shift:1 .4 8 phone quiet | 2.6 Shout them out! | 4.8 If you hear your control, do it fast.
  shift:1 14 8 both quiet | .6 Every order done in time scores for you both.
  shift:1 30 8 tv quiet | .5 Too slow, and a blooper goes out live: the ratings drop.
  debrief:1 3 4.4 both
  brief:2 1 5.4 tv
  shift:2 .2 8 both
  shift:2 51.5 8.3 tv big
  debrief:2 2.8 3 tv
  over:1 2.5 4.6 tv
  over:1 10.4 8 tv
`) };
