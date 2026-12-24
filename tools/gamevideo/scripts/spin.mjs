import { E } from '../kit.mjs';
// Nora calls letters that are mostly there, and types out the answer when she solves.
export default { think: { call: 3, spin: 1.6 }, nora: `(v, a) => { if (a && a.type === 'finalAnswer' && v._a) return { ...a, text: v._a }; if (!a || a.type !== 'letter' || !v._a) return a; const n = (window.__calls = (window.__calls || 0) + 1), l = [...new Set(v._a.toUpperCase().replace(/[^A-Z]|[AEIOU]/g, ''))].find(l => !v.guessed.includes(l)); return l && n % 3 ? { ...a, letter: l } : a; }`,
  tick: async (F, step) => { if (!step.startsWith('solving') || !await F.ph.$('#sol')) return false; const a = await F.tv.evaluate(() => __game().phoneView(__st(), 'bot-v0')._a); await F.run(0.8); await F.type('#sol', a, 4); await F.run(0.5); if (await F.ph.$('#sf button')) await F.press('#sf button', 0.4); F.hideFinger(); await F.run(0.3); return true; }, do: {
  finalBet: async F => { if (await F.ph.$('#bf')) { await F.tap('#bf [data-b]:nth-of-type(2)', 0.4); await F.run(0.4); await F.press('#bf [type=submit]', 0.4); F.hideFinger(); } return true; },
  // A swipe across the pad sends the light round.
  spin: async F => { const q = '#spinpad'; if (!await F.ph.$(q)) return false; const [x, y, w] = await F.box(q); const ev = (t, x) => F.ph.evaluate(([q, t, x, y]) => { __finger(x, y, t !== 'pointerup'); document.querySelector(q)?.dispatchEvent(new PointerEvent(t, { bubbles: true, pointerId: 1, isPrimary: true, clientX: x, clientY: y })); }, [q, t, x, y]);
    await F.to(x - w * 0.32, y, 0.45); await ev('pointerdown', x - w * 0.32); await F.run(0.08); for (let i = 1; i <= 7; i++) { await ev('pointermove', x - w * 0.32 + w * 0.64 * i / 7); await F.run(0.034); } await ev('pointerup', x + w * 0.32); F.pos = [x + w * 0.32, y]; await F.run(0.3); F.hideFinger(); } }, edit: E(`
  spin:1 .9 2.2 full quiet
  spin:1 3.3 4.7 tv quiet | .1 A hidden phrase is on the TV, an unlit neon sign.
  spinning:1 0 3.9 tv quiet | .1 Each turn one player swipes sideways to send the light around the value tiles.
  call:1 .5 4.2 both,.4:phone quiet | 1.9 Then everyone at once calls a consonant on their phone: you earn the points for each time your letter appears.
  reveal:1 3 10.4 tv quiet
  spin:4 .1 2.2 phone quiet
  spinning:4 0 3.3 both quiet
  reveal:4 8 6.6 tv quiet
  call:5 .3 2.6 both quiet | .1 Know it? | 1.1 Hit Solve it any time.
  solving:1 .1 3.8 tv quiet | .9 Everything stops and the room watches you type.
  roundEnd:1 1 5.2 tv
  solving:2 .3 4.4 both,1:phone quiet
  finalBet:1 1.2 2.6 tv
  finalSolve:1 .8 8.8 tv big
  finalReveal:5 .6 4.2 tv
  over:1 1.8 8.2 tv
`) };
