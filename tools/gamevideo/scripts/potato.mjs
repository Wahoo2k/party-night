import { E } from '../kit.mjs';
// The phone's words come from the game's own list of what would fit (couldSay), typed by hand.
export default { tick: async (F, step, el) => { if (!step.startsWith('live') || el < 0.7) return false; const v = await F.ph.evaluate(() => { const v = __P.v; return v?.phase === 'live' && v.holding && document.querySelector('#pt') ? { cat: v.cat, letter: v.letter, li: v.li, round: v.round } : null; });
    if (!v) return false; if (F.stop?.(v)) return true;
    const w = await F.tv.evaluate(v => __game().couldSay(v.cat, v.letter, (__st().words || []).map(x => x.text)).filter(w => w.length < 16)[0], v); if (!w) return false;
    await F.run(0.6); await F.type('#pt', w, 3); await F.run(0.2); if (await F.ph.$('#pf button')) await F.tap('#pf button', 0.3); await F.run(0.3); F.hideFinger(); return true; }, edit: E(`
  ready:1 1.1 2.4 full quiet
  ready:1 24 4 tv quiet | .2 Each round has a category, like "Food & drink".
  live:1 0 5.8 tv quiet | .2 Whoever holds the bomb types something in the category starting with the next letter: A, then B, then C…
  live:2 0 6 tv,5:both quiet
  live:3 0 3.4 both,.2:phone quiet | .1 Type it on your phone and hand the bomb on before the fuse burns out.
  live:4 0 3 both,1.2:tv quiet
  live:6 9.6 4.4 tv quiet | .3 Miss it and you are out of the round.
  boom:1 0 4 tv quiet
  live:31 0 3 both,.2:phone big
  live:32 0 3 both,1:tv big
  live:36 0 3.3 both,.2:phone big | .2 The fuse gets shorter as you go.
  live:39 9.6 3.4 tv big
  boom:10 0 4 tv big
  live:41 0 3 both,.1:phone big
  live:42 11.5 3.5 tv big
  boom:12 0 4 tv big
  roundEnd:3 0 5 tv big quiet | 1.2 The last one standing gets a bonus.
  over:1 1.4 9.6 tv
`) };
